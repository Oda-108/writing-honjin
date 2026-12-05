/**
 * Obsidian Vault ナレッジベース連携 共通コア（Node.js & Cloudflare Workers 両対応 ESM）
 * - データの正本は Vault 内の Markdown (.md) ファイル
 * - DB (store / D1) は高速検索・Web参照用の軽量インデックスを保持
 * - プロンプト注入時は「型（構成・文体リズム 1本）」と「方向性（趣旨・移植ポイント 最大3件）」を分離
 */

export const DEFAULT_VAULT_KB_ROOT = "/Users/od/2nd-Brain/03_知識ベース/執筆本陣ナレッジ";

export const VAULT_KB_TYPES = ["バズポスト", "バズ記事", "集客記事", "販売記事", "型・考え方"];

export const VAULT_KB_PLATFORMS = ["X", "Threads", "note", "その他"];

function simpleHashHex(input = "") {
  let h1 = 0x811c9dc5;
  const s = String(input || "");
  for (let i = 0; i < s.length; i += 1) {
    h1 ^= s.charCodeAt(i);
    h1 = Math.imul(h1, 0x01000193);
  }
  return (h1 >>> 0).toString(16).padStart(8, "0");
}

export function deriveVaultKbId(relPath = "") {
  const norm = String(relPath || "")
    .replace(/\\/g, "/")
    .replace(/^\/+/, "")
    .trim();
  return `vkb_${simpleHashHex(norm || crypto.randomUUID())}`;
}

export function computeContentHash(text = "") {
  return simpleHashHex(String(text || "").replace(/\r\n/g, "\n").trim());
}

export function normalizeKbType(raw = "", fallbackFromPath = "") {
  const clean = String(raw || "").trim();
  if (VAULT_KB_TYPES.includes(clean)) return clean;
  for (const t of VAULT_KB_TYPES) {
    if (String(fallbackFromPath || "").includes(t)) return t;
  }
  if (/集客|リード|LINE|オプチャ/i.test(clean)) return "集客記事";
  if (/販売|セールス|成約|ローンチ|LP/i.test(clean)) return "販売記事";
  if (/記事|note|長文/i.test(clean)) return "バズ記事";
  if (/型|思考|考え|フレーム|ルール/i.test(clean)) return "型・考え方";
  return "バズポスト";
}

export function sanitizeKbFileName(title = "", fallback = "untitled") {
  const cleaned = String(title || "")
    .replace(/[\r\n\t]/g, " ")
    .replace(/[\\/:*?"<>|#^\[\]{}]/g, "")
    .replace(/\s+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 56);
  return cleaned || fallback;
}

export function computeSaveRatePct(views = 0, bookmarks = 0) {
  const v = Number(views) || 0;
  const b = Number(bookmarks) || 0;
  if (v <= 0 || b <= 0) return 0;
  return Math.round((b / v) * 10000) / 100; // 例: 1.45 (%)
}

function parseYamlScalar(val = "") {
  const s = String(val || "").trim();
  if (!s) return "";
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1).replace(/\\"/g, '"').replace(/\\n/g, "\n");
  }
  if (/^-?\d+$/.test(s)) return Number(s);
  if (/^-?\d+\.\d+$/.test(s)) return Number(s);
  if (s === "true") return true;
  if (s === "false") return false;
  return s;
}

function parseYamlTags(rawVal = "") {
  const s = String(rawVal || "").trim();
  if (!s) return [];
  if (s.startsWith("[") && s.endsWith("]")) {
    return s
      .slice(1, -1)
      .split(",")
      .map((x) => String(parseYamlScalar(x)).trim().replace(/^#+/, ""))
      .filter(Boolean);
  }
  return s
    .split(/[,、\s]+/)
    .map((x) => x.trim().replace(/^#+/, ""))
    .filter(Boolean);
}

/**
 * YAMLフロントマターを安全にパースする（外部ライブラリ不要）
 */
export function parseFrontmatterBlock(markdown = "") {
  const normalized = String(markdown || "").replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) {
    return { frontmatter: {}, body: normalized };
  }
  const endIdx = normalized.indexOf("\n---\n", 4);
  const altEndIdx = endIdx === -1 && normalized.endsWith("\n---") ? normalized.length - 4 : endIdx;
  if (altEndIdx === -1) {
    return { frontmatter: {}, body: normalized };
  }
  const yamlPart = normalized.slice(4, altEndIdx);
  const body = normalized.slice(altEndIdx + 5).replace(/^\n+/, "");
  const fm = {};
  let currentListKey = "";

  for (const rawLine of yamlPart.split("\n")) {
    const line = rawLine.replace(/\s+$/, "");
    if (!line.trim() || line.trim().startsWith("#")) continue;

    const listItemMatch = /^\s*-\s+(.+)$/.exec(line);
    if (listItemMatch && currentListKey) {
      if (!Array.isArray(fm[currentListKey])) fm[currentListKey] = [];
      const itemVal = String(parseYamlScalar(listItemMatch[1])).trim().replace(/^#+/, "");
      if (itemVal) fm[currentListKey].push(itemVal);
      continue;
    }

    const kvMatch = /^([A-Za-z0-9_-]+)\s*:\s*(.*)$/.exec(line);
    if (!kvMatch) continue;
    const key = kvMatch[1].trim();
    const rest = kvMatch[2].trim();
    if (!rest) {
      currentListKey = key;
      fm[key] = [];
    } else {
      currentListKey = "";
      if (key === "tags") {
        fm[key] = parseYamlTags(rest);
      } else {
        fm[key] = parseYamlScalar(rest);
      }
    }
  }
  return { frontmatter: fm, body };
}

function splitMarkdownH2Sections(body = "") {
  const text = String(body || "").replace(/\r\n/g, "\n");
  const h1Match = /^#\s+(.+)$/m.exec(text);
  const headingTitle = h1Match ? h1Match[1].trim() : "";

  const regex = /^##\s+(.+)$/gm;
  const matches = [...text.matchAll(regex)];
  if (!matches.length) {
    return {
      headingTitle,
      rawSource: text.replace(/^#\s+.+\n*/, "").trim(),
      verbalization: "",
      porting: "",
    };
  }

  let rawSource = "";
  let verbalization = "";
  let porting = "";
  const otherBlocks = [];

  for (let i = 0; i < matches.length; i += 1) {
    const label = matches[i][1].trim();
    const start = matches[i].index + matches[i][0].length;
    const end = i + 1 < matches.length ? matches[i + 1].index : text.length;
    const content = text.slice(start, end).trim();

    if (/原文|元投稿|ソース|本文/.test(label) && !rawSource) {
      rawSource = content;
    } else if (/言語化|趣旨|なぜ効いた|構造分析/.test(label) && !verbalization) {
      verbalization = content;
    } else if (/移植|転用|自分の発信|活用/.test(label) && !porting) {
      porting = content;
    } else {
      otherBlocks.push(`### ${label}\n${content}`);
    }
  }

  if (!rawSource && otherBlocks.length) {
    rawSource = otherBlocks.shift() || "";
  }
  if (otherBlocks.length) {
    verbalization = [verbalization, ...otherBlocks].filter(Boolean).join("\n\n");
  }

  return { headingTitle, rawSource, verbalization, porting };
}

/**
 * 「## 言語化」内から「趣旨（方向性）」と「型（構成・文体）」を抽出する
 */
export function extractDirectionAndStructure(verbalization = "", porting = "") {
  const v = String(verbalization || "").trim();
  const lines = v.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  let direction = "";
  let structure = "";
  let keyPhrases = "";
  let currentBucket = "";

  for (const line of lines) {
    if (/^(?:[-*・]\s*)?(?:\*\*|【|■|###\s*)?(?:趣旨|方向性|主張の核|なぜ効いた)/.test(line)) {
      currentBucket = "direction";
      const inline = line.replace(/^(?:[-*・]\s*)?(?:\*\*|【|■|###\s*)?(?:趣旨[^:：】*]*|方向性[^:：】*]*|主張の核[^:：】*]*|なぜ効いた[^:：】*]*)(?:\*\*|】)?\s*[:：]?\s*/, "").trim();
      if (inline) direction += (direction ? "\n" : "") + inline;
      continue;
    }
    if (/^(?:[-*・]\s*)?(?:\*\*|【|■|###\s*)?(?:型|構成|構造|リズム|文体)/.test(line)) {
      currentBucket = "structure";
      const inline = line.replace(/^(?:[-*・]\s*)?(?:\*\*|【|■|###\s*)?(?:型[^:：】*]*|構成[^:：】*]*|構造[^:：】*]*|リズム[^:：】*]*|文体[^:：】*]*)(?:\*\*|】)?\s*[:：]?\s*/, "").trim();
      if (inline) structure += (structure ? "\n" : "") + inline;
      continue;
    }
    if (/^(?:[-*・]\s*)?(?:\*\*|【|■|###\s*)?(?:効いた表現|キラー|語彙|言い回し)/.test(line)) {
      currentBucket = "phrases";
      const inline = line.replace(/^(?:[-*・]\s*)?(?:\*\*|【|■|###\s*)?(?:効いた表現[^:：】*]*|キラー[^:：】*]*|語彙[^:：】*]*|言い回し[^:：】*]*)(?:\*\*|】)?\s*[:：]?\s*/, "").trim();
      if (inline) keyPhrases += (keyPhrases ? "\n" : "") + inline;
      continue;
    }

    if (currentBucket === "direction") direction += (direction ? "\n" : "") + line;
    else if (currentBucket === "structure") structure += (structure ? "\n" : "") + line;
    else if (currentBucket === "phrases") keyPhrases += (keyPhrases ? "\n" : "") + line;
  }

  if (!direction && v) {
    direction = lines.slice(0, 3).join(" ").slice(0, 260);
  }
  if (!structure && v) {
    structure = v.slice(0, 420);
  }

  return {
    direction: direction.trim(),
    structure: structure.trim(),
    keyPhrases: keyPhrases.trim(),
    portingSummary: String(porting || "").trim().slice(0, 360),
  };
}

/**
 * Markdown 全文を構造化ナレッジレコードへ変換する
 */
export function parseVaultKbMarkdown(rawMarkdown = "", relPath = "", fileStat = {}) {
  const normRelPath = String(relPath || "").replace(/\\/g, "/").replace(/^\/+/, "");
  const { frontmatter: fm, body } = parseFrontmatterBlock(rawMarkdown);
  const { headingTitle, rawSource, verbalization, porting } = splitMarkdownH2Sections(body);
  const { direction, structure, keyPhrases, portingSummary } = extractDirectionAndStructure(verbalization, porting);

  const fileBaseName = normRelPath
    .split("/")
    .pop()
    ?.replace(/\.md$/i, "")
    .replace(/^\d{4}-\d{2}-\d{2}_?/, "") || "無題ナレッジ";

  const firstSourceLine = String(rawSource || "")
    .split(/\r?\n/)
    .map((l) => l.replace(/^#+\s*/, "").trim())
    .find(Boolean) || "";

  const title = String(fm.title || headingTitle || fileBaseName || firstSourceLine.slice(0, 34)).trim();
  const type = normalizeKbType(fm.type, normRelPath);
  const status = String(fm.status || "verified").trim().toLowerCase() === "draft" ? "draft" : "verified";
  const views = Math.max(0, Number(fm.views) || 0);
  const likes = Math.max(0, Number(fm.likes) || 0);
  const bookmarks = Math.max(0, Number(fm.bookmarks) || 0);
  const retweets = Math.max(0, Number(fm.retweets) || 0);
  const saveRate = computeSaveRatePct(views, bookmarks);
  const tags = Array.isArray(fm.tags)
    ? fm.tags.map((t) => String(t).trim().replace(/^#+/, "")).filter(Boolean)
    : parseYamlTags(fm.tags || "");

  const collectedAt = String(
    fm.collected_at ||
      (fileStat.mtimeIso ? fileStat.mtimeIso.slice(0, 10) : new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10))
  ).trim();

  const platform = String(fm.platform || (String(fm.source_url || "").includes("threads") ? "Threads" : String(fm.source_url || "").includes("note.com") ? "note" : "X")).trim();
  const visibility = String(fm.visibility || "group").trim().toLowerCase() === "private" ? "private" : "group";
  const authorName = String(fm.created_by || fm.author_name || "").trim();

  return {
    id: String(fm.id || deriveVaultKbId(normRelPath || title)),
    relPath: normRelPath || `${type}/${sanitizeKbFileName(title)}.md`,
    title,
    type,
    status,
    visibility,
    authorName,
    sourceUrl: String(fm.source_url || "").trim(),
    author: String(fm.author || "").trim(),
    platform,
    views,
    likes,
    bookmarks,
    retweets,
    saveRate,
    collectedAt,
    tags,
    rawSource,
    verbalization,
    porting,
    direction,
    structure,
    keyPhrases,
    portingSummary,
    excerpt: (firstSourceLine || direction || title).slice(0, 140),
    charCount: String(rawSource || "").replace(/\s+/g, "").length,
    contentHash: computeContentHash(rawMarkdown),
    mtimeMs: Number(fileStat.mtimeMs) || Date.now(),
    updatedAt: fileStat.mtimeIso || new Date().toISOString(),
  };
}

function escapeYamlStr(str = "") {
  const s = String(str ?? "").replace(/\r?\n/g, " ").trim();
  if (!s) return '""';
  if (/[:#\[\]{}&*!|>'"%@`,?]/.test(s) || /^\s|\s$/.test(s)) {
    return `"${s.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
  }
  return s;
}

/**
 * 構造化データから規定フォーマットのYAMLフロントマター＋3見出しMarkdownを生成する
 */
export function serializeVaultKbMarkdown(input = {}) {
  const type = normalizeKbType(input.type, input.relPath || "");
  const status = String(input.status || "draft").toLowerCase() === "verified" ? "verified" : "draft";
  const views = Math.max(0, Math.round(Number(input.views) || 0));
  const likes = Math.max(0, Math.round(Number(input.likes) || 0));
  const bookmarks = Math.max(0, Math.round(Number(input.bookmarks) || 0));
  const retweets = Math.max(0, Math.round(Number(input.retweets) || 0));
  const saveRate = computeSaveRatePct(views, bookmarks);
  const collectedAt =
    String(input.collectedAt || input.collected_at || "").trim() ||
    new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10);
  const tags = (Array.isArray(input.tags) ? input.tags : parseYamlTags(input.tags || ""))
    .map((t) => String(t).trim().replace(/^#+/, ""))
    .filter(Boolean);

  const title = String(input.title || "").trim() || "無題ナレッジ";
  const sourceUrl = String(input.sourceUrl ?? input.source_url ?? "").trim();
  const author = String(input.author || "").trim();
  const platform = String(input.platform || "X").trim() || "X";
  const visibility = String(input.visibility || "group").toLowerCase() === "private" ? "private" : "group";
  const authorName = String(input.authorName || input.created_by || "").trim();

  const rawSource = String(input.rawSource || "").trim();
  let verbalization = String(input.verbalization || "").trim();
  if (!verbalization && (input.direction || input.structure || input.keyPhrases)) {
    const parts = [];
    if (input.direction) parts.push(`- **趣旨（方向性）**: ${String(input.direction).trim()}`);
    if (input.structure) parts.push(`- **型（構成・リズム）**: ${String(input.structure).trim()}`);
    if (input.keyPhrases) parts.push(`- **効いた表現**: ${String(input.keyPhrases).trim()}`);
    verbalization = parts.join("\n");
  }
  const porting = String(input.porting || "").trim();

  const tagYaml = tags.length ? `[${tags.map((t) => escapeYamlStr(t)).join(", ")}]` : "[]";

  const lines = [
    "---",
    `title: ${escapeYamlStr(title)}`,
    `type: ${escapeYamlStr(type)}`,
    `status: ${status}`,
    `visibility: ${visibility}`,
    ...(authorName ? [`created_by: ${escapeYamlStr(authorName)}`] : []),
    `source_url: ${escapeYamlStr(sourceUrl)}`,
    `author: ${escapeYamlStr(author)}`,
    `platform: ${escapeYamlStr(platform)}`,
    `views: ${views}`,
    `likes: ${likes}`,
    `bookmarks: ${bookmarks}`,
    ...(retweets > 0 ? [`retweets: ${retweets}`] : []),
    ...(saveRate > 0 ? [`save_rate: ${saveRate}`] : []),
    `collected_at: ${escapeYamlStr(collectedAt)}`,
    `tags: ${tagYaml}`,
    "---",
    "",
    `# ${title}`,
    "",
    "## 原文",
    "",
    rawSource || "（原文未入力）",
    "",
    "## 言語化（趣旨・型・なぜ効いたか）",
    "",
    verbalization || "- **趣旨（方向性）**: \n- **型（構成・リズム）**: \n- **効いた表現**: ",
    "",
    "## 移植ポイント（自分の発信にどう使うか）",
    "",
    porting || "- ",
    "",
  ];

  return lines.join("\n");
}

/**
 * 一覧画面・API用のマルチ条件フィルタ＆ソート
 */
export function searchVaultKbIndex(items = [], filters = {}) {
  const type = String(filters.type || "all").trim();
  const status = String(filters.status || "all").trim();
  const platform = String(filters.platform || "all").trim();
  const member = String(filters.member || "all").trim();
  const visFilter = String(filters.visibility || "all").trim();
  const tag = String(filters.tag || "").trim().toLowerCase();
  const q = String(filters.q || "").trim().toLowerCase();
  const minLikes = Math.max(0, Number(filters.minLikes) || 0);
  const minViews = Math.max(0, Number(filters.minViews) || 0);
  const minBookmarks = Math.max(0, Number(filters.minBookmarks) || 0);
  const minSaveRate = Math.max(0, Number(filters.minSaveRate) || 0);
  const sort = String(filters.sort || "newest").trim();

  const filtered = (items || []).filter((it) => {
    if (!it) return false;
    if (type && type !== "all" && it.type !== type) return false;
    if (status && status !== "all" && it.status !== status) return false;
    if (member === "mine" && !it.isMine) return false;
    if (member !== "all" && member !== "mine" && it.memberKey !== member && it.authorName !== member) return false;
    if (visFilter === "private" && it.visibility !== "private") return false;
    if (visFilter === "group" && it.visibility === "private") return false;
    if (platform && platform !== "all" && String(it.platform || "").toLowerCase() !== platform.toLowerCase()) {
      return false;
    }
    if (tag) {
      const hasTag = (it.tags || []).some((t) => String(t).toLowerCase() === tag || String(t).toLowerCase().includes(tag));
      if (!hasTag) return false;
    }
    if (minLikes > 0 && (Number(it.likes) || 0) < minLikes) return false;
    if (minViews > 0 && (Number(it.views) || 0) < minViews) return false;
    if (minBookmarks > 0 && (Number(it.bookmarks) || 0) < minBookmarks) return false;
    if (minSaveRate > 0 && (Number(it.saveRate) || 0) < minSaveRate) return false;
    if (q) {
      const hay = [
        it.title,
        it.author,
        it.type,
        it.platform,
        ...(it.tags || []),
        it.direction,
        it.structure,
        it.porting,
        it.rawSource,
      ]
        .join(" ")
        .toLowerCase();
      const tokens = q.split(/\s+/).filter(Boolean);
      if (!tokens.every((tok) => hay.includes(tok))) return false;
    }
    return true;
  });

  filtered.sort((a, b) => {
    if (sort === "likes") return (Number(b.likes) || 0) - (Number(a.likes) || 0);
    if (sort === "views") return (Number(b.views) || 0) - (Number(a.views) || 0);
    if (sort === "bookmarks") return (Number(b.bookmarks) || 0) - (Number(a.bookmarks) || 0);
    if (sort === "save_rate") return (Number(b.saveRate) || 0) - (Number(a.saveRate) || 0);
    const da = String(a.collectedAt || a.updatedAt || "");
    const db = String(b.collectedAt || b.updatedAt || "");
    if (da !== db) return db.localeCompare(da);
    return (Number(b.mtimeMs) || 0) - (Number(a.mtimeMs) || 0);
  });

  return filtered;
}

/**
 * X URLから取得したテキスト・メトリクスから初期種別サブフォルダを推定
 */
export function inferVaultKbType({ text = "", isArticle = false, threadCount = 1 } = {}) {
  const s = String(text || "");
  const charLen = s.replace(/\s+/g, "").length;
  const hasSalesCue = /(申し込み|募集|講座|個別相談|限定\d+名|価格|円（税込）|購入は|販売開始)/.test(s);
  const hasLeadCue = /(LINE|オープンチャット|無料配布|特典|プレゼント|受け取りは|プロフのリンク)/.test(s);

  if (isArticle || charLen >= 900 || threadCount >= 5) {
    if (hasSalesCue) return "販売記事";
    if (hasLeadCue) return "集客記事";
    return "バズ記事";
  }
  return "バズポスト";
}

function extractQueryTerms(text = "") {
  const src = String(text || "").toLowerCase();
  const matches = src.match(/[一-龥々]{2,8}|[ァ-ヶー]{2,12}|[a-z0-9]{2,16}/g) || [];
  const stop = new Set(["これ", "それ", "ため", "こと", "もの", "よう", "さん", "ます", "です", "する", "いる"]);
  return [...new Set(matches.filter((w) => !stop.has(w)))].slice(0, 24);
}

/**
 * 投稿・記事の生成時に、Vaultナレッジから「型（最大1件）」と「方向性（最大3件）」を選定する
 */
export function selectVaultKbForGeneration(
  allItems = [],
  {
    enabled = true,
    mode = "post",
    subType = "",
    theme = "",
    patternKbId = "",
    directionKbIds = [],
    filterType = "",
    filterTags = [],
  } = {}
) {
  if (!enabled || !Array.isArray(allItems) || !allItems.length) {
    return { patternItem: null, directionItems: [], promptSection: "", usedVaultKnowledge: [] };
  }

  let patternItem = null;
  if (patternKbId) {
    patternItem = allItems.find((it) => it.id === patternKbId || it.relPath === patternKbId) || null;
  }

  const explicitDirIds = Array.isArray(directionKbIds) ? directionKbIds.filter(Boolean) : [];
  const wantTags = (Array.isArray(filterTags) ? filterTags : parseYamlTags(filterTags || ""))
    .map((t) => String(t).toLowerCase().trim())
    .filter(Boolean);

  const isArticleMode = mode === "article" || /記事|LP/.test(String(subType || ""));
  const isSalesSub = /セールス|LP|販売|告知|特典/.test(String(subType || ""));

  const preferredTypes = filterType && filterType !== "all"
    ? [filterType]
    : isArticleMode
    ? isSalesSub
      ? ["販売記事", "集客記事", "バズ記事", "型・考え方"]
      : ["バズ記事", "集客記事", "販売記事", "型・考え方"]
    : isSalesSub
    ? ["集客記事", "販売記事", "バズポスト", "型・考え方"]
    : ["バズポスト", "型・考え方"];

  const queryTerms = extractQueryTerms(theme);

  // 自動検索は人間確定済み (status === 'verified') のみを対象にしてAI下書きのノイズ混入を防ぐ
  const verifiedPool = allItems.filter((it) => it && it.status === "verified" && it.id !== patternItem?.id);

  let directionItems = [];
  if (explicitDirIds.length) {
    directionItems = explicitDirIds
      .map((id) => allItems.find((it) => (it.id === id || it.relPath === id) && it.id !== patternItem?.id))
      .filter(Boolean)
      .slice(0, 3);
  } else {
    const scored = verifiedPool
      .filter((it) => {
        if (filterType && filterType !== "all" && it.type !== filterType) return false;
        if (wantTags.length) {
          const itemTagsLower = (it.tags || []).map((t) => String(t).toLowerCase());
          if (!wantTags.some((wt) => itemTagsLower.some((itg) => itg.includes(wt)))) return false;
        }
        return true;
      })
      .map((it) => {
        let score = 0;
        const typeIdx = preferredTypes.indexOf(it.type);
        if (typeIdx === 0) score += 14;
        else if (typeIdx > 0) score += 9;

        const hay = `${it.title} ${(it.tags || []).join(" ")} ${it.direction} ${it.porting} ${it.keyPhrases}`.toLowerCase();
        for (const term of queryTerms) {
          if ((it.tags || []).some((t) => String(t).toLowerCase().includes(term))) score += 8;
          else if (hay.includes(term)) score += 3;
        }
        for (const wt of wantTags) {
          if ((it.tags || []).some((t) => String(t).toLowerCase().includes(wt))) score += 12;
        }
        if ((Number(it.saveRate) || 0) >= 1.0) score += 5;
        if ((Number(it.bookmarks) || 0) >= 100 || (Number(it.likes) || 0) >= 300) score += 4;
        if (it.porting) score += 3;
        if (it.direction) score += 2;
        const rotatedScore = score + Math.random() * 2.8;
        return { it, score: rotatedScore, rawScore: score };
      })
      .filter((x) => x.rawScore >= 8)
      .sort((a, b) => b.score - a.score);

    directionItems = scored.slice(0, 3).map((x) => x.it);
  }

  const promptSection = buildVaultKbPromptSection({ patternItem, directionItems });
  const usedVaultKnowledge = [];
  if (patternItem) {
    usedVaultKnowledge.push({
      id: patternItem.id,
      title: patternItem.title,
      type: patternItem.type,
      relPath: patternItem.relPath,
      role: "型",
      author: patternItem.author || "",
      sourceUrl: patternItem.sourceUrl || "",
      views: patternItem.views || 0,
      likes: patternItem.likes || 0,
      bookmarks: patternItem.bookmarks || 0,
    });
  }
  for (const d of directionItems) {
    usedVaultKnowledge.push({
      id: d.id,
      title: d.title,
      type: d.type,
      relPath: d.relPath,
      role: "方向性",
      author: d.author || "",
      sourceUrl: d.sourceUrl || "",
      views: d.views || 0,
      likes: d.likes || 0,
      bookmarks: d.bookmarks || 0,
    });
  }

  return { patternItem, directionItems, promptSection, usedVaultKnowledge };
}

export function buildVaultKbPromptSection({ patternItem = null, directionItems = [] } = {}) {
  const blocks = [];

  if (patternItem) {
    const rhythmSample = String(patternItem.rawSource || "").slice(0, 900);
    blocks.push(
      [
        "=== Vaultナレッジ指定【型・構成トレース（この構成と改行テンポを真似る）】 ===",
        `参照ファイル: ${patternItem.title} [${patternItem.type}]`,
        patternItem.structure
          ? `■ 型の設計図（段落構成・文体リズム）:\n${patternItem.structure}`
          : patternItem.verbalization
          ? `■ 言語化メモ:\n${String(patternItem.verbalization).slice(0, 500)}`
          : "",
        patternItem.keyPhrases ? `■ 効いていた表現構造:\n${patternItem.keyPhrases}` : "",
        rhythmSample
          ? `■ リズム・段落運びのお手本（注意：固有名詞や事実の丸写しは厳禁。1行目の入り・空行の間隔・展開の落差・締め方だけを忠実にトレースし、中身は今回のテーマで書くこと）:\n${rhythmSample}`
          : "",
      ]
        .filter(Boolean)
        .join("\n")
    );
  }

  if (Array.isArray(directionItems) && directionItems.length > 0) {
    const dirLines = directionItems.map((it, idx) => {
      const dirTxt = it.direction || String(it.verbalization || "").slice(0, 220);
      const portTxt = it.portingSummary || String(it.porting || "").slice(0, 220);
      const tagTxt = (it.tags || []).length ? ` (tags: ${it.tags.join(", ")})` : "";
      return [
        `${idx + 1}. 『${it.title}』[${it.type}]${tagTxt}`,
        dirTxt ? `   - 方向性・趣旨: ${dirTxt.replace(/\r?\n/g, " / ")}` : "",
        portTxt ? `   - 自分の発信への移植ポイント: ${portTxt.replace(/\r?\n/g, " / ")}` : "",
      ]
        .filter(Boolean)
        .join("\n");
    });

    blocks.push(
      [
        "=== Vaultナレッジ参照【方向性・切り口（主張の角度と移植ポイント）】 ===",
        "※以下は複数の原文を混ぜるためのものではなく、読者に刺さる『切り口（方向性）』と『自分の発信への転用視点』の参考です。",
        ...dirLines,
      ].join("\n")
    );
  }

  return blocks.join("\n\n");
}
