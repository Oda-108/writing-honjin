/**
 * 執筆本陣 素材データベース・CSV/MD一括取込・多様性検索エンジン
 * （Node.js / Cloudflare Workers 両対応・Web標準APIのみ）
 */

import { normalizeItemVisibility, normalizeTwoAxisAnalysis } from "./group-knowledge-core.mjs";

export const CORPUS_CONTENT_TYPES = [
  { id: "short", label: "通常ポスト" },
  { id: "long", label: "長文ポスト" },
  { id: "thread", label: "スレッド" },
  { id: "quote", label: "引用ポスト" },
  { id: "article", label: "記事" },
];

export const CORPUS_FUNNEL_STAGES = [
  { id: "all", label: "全段階対応" },
  { id: "awareness", label: "認知・興味" },
  { id: "education", label: "教育・常識破壊" },
  { id: "trust", label: "信頼・比較" },
  { id: "conversion", label: "販売・オファー" },
];

const CONTENT_TYPE_SET = new Set(CORPUS_CONTENT_TYPES.map((t) => t.id));
const FUNNEL_STAGE_SET = new Set(CORPUS_FUNNEL_STAGES.map((f) => f.id));

function clipStr(str = "", maxChars = 1000) {
  const s = String(str ?? "").trim();
  if (s.length <= maxChars) return s;
  return s.slice(0, maxChars).trim();
}

export function normalizeCorpusContentType(raw = "", fallbackText = "") {
  const v = String(raw || "").trim().toLowerCase();
  if (CONTENT_TYPE_SET.has(v)) return v;
  if (/記事|article|note|コラム|lp|長文記事|解説記事|セールス/i.test(v)) return "article";
  if (/引用|quote|リポスト|rt/i.test(v)) return "quote";
  if (/スレッド|thread|ツリー|連投/i.test(v)) return "thread";
  if (/長文|long/i.test(v)) return "long";
  if (/短文|通常|short|post|ポスト/i.test(v)) return "short";

  const txt = String(fallbackText || "").trim();
  if (txt) {
    if (/^#\s+/m.test(txt) && txt.length >= 450) return "article";
    if (/\n\s*---\s*\n/.test(txt) && txt.split(/\n\s*---\s*\n/).length >= 2) return "thread";
    if (txt.length >= 260) return "long";
  }
  return "short";
}

export function normalizeCorpusFunnelFit(raw = "") {
  const v = String(raw || "").trim().toLowerCase();
  if (FUNNEL_STAGE_SET.has(v)) return v;
  if (/認知|興味|バズ|拡散|imp|awareness|hook|フック/i.test(v)) return "awareness";
  if (/教育|問題提起|常識|価値観|education/i.test(v)) return "education";
  if (/信頼|比較|事例|共感|実績|trust|authority/i.test(v)) return "trust";
  if (/販売|オファー|告知|誘導|セールス|line|メルマガ|conversion|offer|cta/i.test(v)) return "conversion";
  return "all";
}

function parseNullableNumber(val) {
  if (val === null || val === undefined || val === "") return null;
  if (typeof val === "number") return Number.isFinite(val) ? val : null;
  const cleaned = String(val)
    .trim()
    .replace(/,/g, "")
    .replace(/万$/, "0000")
    .replace(/[^\d.-]/g, "");
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

export function normalizeCorpusTags(raw) {
  let list = [];
  if (Array.isArray(raw)) {
    list = raw;
  } else if (typeof raw === "string") {
    list = raw.split(/[、,\s　#/|]+/);
  }
  const out = [];
  const seen = new Set();
  for (const t of list) {
    const clean = String(t || "").trim().replace(/^#+/, "");
    if (!clean || clean.length > 32) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
    if (out.length >= 15) break;
  }
  return out;
}

function extractTitleFromOriginal(originalText = "") {
  const lines = String(originalText || "")
    .split(/\r?\n/)
    .map((l) => l.replace(/^#+\s*/, "").trim())
    .filter((l) => l && !l.startsWith("![") && !l.startsWith("<!--"));
  return clipStr(lines[0] || "無題素材", 60);
}

function normalizeDerivatives(rawDerivatives, singleText = "", singleWhy = "", singleMetrics = "", now = "") {
  const ts = now || new Date().toISOString();
  const list = Array.isArray(rawDerivatives) ? [...rawDerivatives] : [];
  if (singleText && String(singleText).trim()) {
    list.push({
      text: String(singleText).trim(),
      whyWorked: String(singleWhy || "").trim(),
      metricsNote: String(singleMetrics || "").trim(),
      createdAt: ts,
    });
  }
  const out = [];
  const seenText = new Set();
  for (const d of list) {
    if (!d) continue;
    const text = clipStr(typeof d === "string" ? d : d.text || d.postText || "", 8000);
    if (!text) continue;
    const normKey = text.slice(0, 120);
    if (seenText.has(normKey)) continue;
    seenText.add(normKey);
    out.push({
      id: String(d.id || `drv_${crypto.randomUUID().slice(0, 8)}`),
      text,
      whyWorked: clipStr(d.whyWorked || d.why || d.note || "", 600),
      metricsNote: clipStr(d.metricsNote || d.metrics || "", 200),
      createdAt: String(d.createdAt || ts),
    });
    if (out.length >= 30) break;
  }
  return out;
}

export function normalizeCorpusItem(raw = {}, { ownerToken = "local", groupId = "" } = {}) {
  const now = new Date().toISOString();
  const originalText = clipStr(raw.originalText ?? raw.original_text ?? raw.text ?? raw.body ?? raw.content ?? "", 25000);
  const contentType = normalizeCorpusContentType(raw.contentType ?? raw.content_type ?? raw.type ?? "", originalText);
  const funnelFit = normalizeCorpusFunnelFit(raw.funnelFit ?? raw.funnel_fit ?? raw.funnel ?? raw.stage ?? "");

  let threadPosts = [];
  if (Array.isArray(raw.threadPosts) && raw.threadPosts.length) {
    threadPosts = raw.threadPosts.map((p) => clipStr(p, 2000)).filter(Boolean).slice(0, 20);
  } else if (contentType === "thread" && /\n\s*---\s*\n/.test(originalText)) {
    threadPosts = originalText
      .split(/\n\s*---\s*\n/)
      .map((p) => clipStr(p, 2000))
      .filter(Boolean)
      .slice(0, 20);
  }

  const rawAnalysis = raw.analysis && typeof raw.analysis === "object" ? raw.analysis : {};
  const twoAxisAnalysis = normalizeTwoAxisAnalysis(
    raw.twoAxisAnalysis || rawAnalysis.twoAxis || raw.two_axis_analysis || null
  );
  const analysis = {
    whatWorked: clipStr(rawAnalysis.whatWorked ?? raw.whatWorked ?? raw.what_worked ?? "", 2000),
    buzzFactor: clipStr(rawAnalysis.buzzFactor ?? raw.buzzFactor ?? raw.buzz_factor ?? "", 2000),
    growthPoint: clipStr(rawAnalysis.growthPoint ?? raw.growthPoint ?? raw.growth_point ?? "", 2000),
    hookType: clipStr(rawAnalysis.hookType ?? raw.hookType ?? raw.hook_type ?? "", 300),
    targetEmotion: clipStr(rawAnalysis.targetEmotion ?? raw.targetEmotion ?? raw.target_emotion ?? "", 200),
    ...(twoAxisAnalysis ? { twoAxis: twoAxisAnalysis } : {}),
  };

  const rawMetrics = raw.metrics && typeof raw.metrics === "object" ? raw.metrics : {};
  const metrics = {
    impressions: parseNullableNumber(rawMetrics.impressions ?? raw.impressions),
    likes: parseNullableNumber(rawMetrics.likes ?? raw.likes),
    reposts: parseNullableNumber(rawMetrics.reposts ?? raw.reposts),
    bookmarks: parseNullableNumber(rawMetrics.bookmarks ?? raw.bookmarks),
    note: clipStr(rawMetrics.note ?? raw.metricsNote ?? "", 300),
  };

  const derivatives = normalizeDerivatives(
    raw.derivatives,
    raw.derivativeText ?? raw.derivative_text ?? "",
    raw.derivativeWhy ?? raw.derivative_why ?? "",
    raw.derivativeMetrics ?? raw.derivative_metrics ?? "",
    now
  );

  const tags = normalizeCorpusTags(raw.tags ?? raw.keywords ?? []);
  const title = clipStr(raw.title || extractTitleFromOriginal(originalText), 60) || "無題素材";
  const sourceHandle = clipStr(raw.sourceHandle ?? raw.source_handle ?? "", 60);
  const sourceUrl = clipStr(raw.sourceUrl ?? raw.source_url ?? "", 300);
  const visibility = normalizeItemVisibility(raw.visibility, "group");
  const authorName = clipStr(raw.authorName ?? raw.author_name ?? "", 40);

  const twoAxisSearchParts = twoAxisAnalysis
    ? [
        twoAxisAnalysis.kokugo?.summary,
        twoAxisAnalysis.kokugo?.rhythmAndTempo,
        twoAxisAnalysis.kokugo?.wordChoice,
        twoAxisAnalysis.kokugo?.sentenceEnding,
        ...(twoAxisAnalysis.kokugo?.effectivePhrases || []),
        twoAxisAnalysis.buzz?.summary,
        twoAxisAnalysis.buzz?.hookMechanism,
        twoAxisAnalysis.buzz?.emotionalArc,
        twoAxisAnalysis.buzz?.saveShareTrigger,
        twoAxisAnalysis.buzz?.funnelRole,
      ]
    : [];

  const searchText = clipStr(
    [
      title,
      originalText,
      tags.join(" "),
      analysis.whatWorked,
      analysis.buzzFactor,
      analysis.growthPoint,
      analysis.hookType,
      analysis.targetEmotion,
      ...twoAxisSearchParts,
      sourceHandle,
      authorName,
      ...derivatives.map((d) => `${d.text} ${d.whyWorked} ${d.metricsNote}`),
    ]
      .filter(Boolean)
      .join("\n")
      .toLowerCase(),
    7000
  );

  return {
    id: String(raw.id || `corp_${crypto.randomUUID().slice(0, 10)}`),
    ownerToken: String(raw.ownerToken || ownerToken || "local"),
    groupId: visibility === "private" ? "" : String(raw.groupId ?? groupId ?? ""),
    visibility,
    authorName,
    contentType,
    funnelFit,
    title,
    originalText,
    threadPosts,
    sourceHandle,
    sourceUrl,
    tags,
    metrics,
    analysis,
    twoAxisAnalysis: twoAxisAnalysis || null,
    derivatives,
    searchText,
    useCount: Math.max(0, Number(raw.useCount || 0) || 0),
    createdAt: String(raw.createdAt || now),
    updatedAt: String(raw.updatedAt || now),
  };
}

/**
 * RFC4180準拠 CSV / TSV パーサー（UTF-8 BOM除去・クォート内改行対応）
 */
export function parseDelimitedText(rawText = "") {
  const cleanText = String(rawText || "").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  if (!cleanText.trim()) return { delimiter: ",", rows: [] };

  // 先頭行から区切り文字を自動判定
  const firstLine = cleanText.split("\n")[0] || "";
  const commaCount = (firstLine.match(/,/g) || []).length;
  const tabCount = (firstLine.match(/\t/g) || []).length;
  const delimiter = tabCount > commaCount ? "\t" : ",";

  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < cleanText.length; i += 1) {
    const ch = cleanText[i];
    const next = cleanText[i + 1];

    if (inQuotes) {
      if (ch === '"') {
        if (next === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      if (row.some((c) => String(c || "").trim() !== "")) {
        rows.push(row);
      }
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }

  row.push(field);
  if (row.some((c) => String(c || "").trim() !== "")) {
    rows.push(row);
  }

  return { delimiter, rows };
}

export function guessCsvColumnMapping(headers = []) {
  const mapping = {
    originalText: "",
    contentType: "",
    funnelFit: "",
    title: "",
    whatWorked: "",
    buzzFactor: "",
    growthPoint: "",
    hookType: "",
    targetEmotion: "",
    derivativeText: "",
    derivativeWhy: "",
    derivativeMetrics: "",
    impressions: "",
    likes: "",
    reposts: "",
    bookmarks: "",
    tags: "",
    sourceHandle: "",
    sourceUrl: "",
  };

  const normHeaders = headers.map((h, idx) => ({
    idx,
    raw: String(h ?? ""),
    low: String(h ?? "").trim().toLowerCase(),
  }));

  const findMatch = (patterns) => {
    for (const re of patterns) {
      const hit = normHeaders.find((h) => re.test(h.low));
      if (hit) return String(hit.idx);
    }
    return "";
  };

  mapping.originalText = findMatch([/^原文$/, /元投稿|投稿本文|元ポスト|original|text|body|content|本文/]);
  mapping.contentType = findMatch([/種別|タイプ|形式|type|format|media/]);
  mapping.funnelFit = findMatch([/ファネル|段階|目的|funnel|stage/]);
  mapping.title = findMatch([/タイトル|見出し|title|件名/]);
  mapping.whatWorked = findMatch([/何が良かった|良かった点|魅力|what.?worked|good/]);
  mapping.buzzFactor = findMatch([/バズ要因|バズった要因|バズ理由|buzz/]);
  mapping.growthPoint = findMatch([/伸びたポイント|伸びポイント|構成|growth|insight|分析/]);
  mapping.hookType = findMatch([/フック|1行目|hook/]);
  mapping.targetEmotion = findMatch([/感情|emotion|心理/]);
  mapping.derivativeText = findMatch([/派生.*投稿|派生.*本文|模倣.*投稿|derivative.*text|derived/]);
  mapping.derivativeWhy = findMatch([/派生.*理由|派生.*要因|derivative.*why/]);
  mapping.derivativeMetrics = findMatch([/派生.*実績|派生.*数値|derivative.*metric/]);
  mapping.impressions = findMatch([/インプ|imp|表示回数|view/]);
  mapping.likes = findMatch([/いいね|like|fav/]);
  mapping.reposts = findMatch([/リポスト|rt|repost|拡散/]);
  mapping.bookmarks = findMatch([/保存|ブックマーク|bookmark|save/]);
  mapping.tags = findMatch([/タグ|キーワード|tag|keyword|テーマ/]);
  mapping.sourceHandle = findMatch([/アカウント|handle|user|author|@id/]);
  mapping.sourceUrl = findMatch([/url|リンク|link/]);

  if (!mapping.originalText && normHeaders.length > 0) {
    // 列名が推測できない場合は、最初の「数値以外が多そうな列」をデフォルト推定
    mapping.originalText = String(normHeaders[0].idx);
  }
  return mapping;
}

export function mapRowsToCorpusItems(rows = [], mapping = {}, defaults = {}) {
  const out = [];
  for (const row of rows) {
    if (!Array.isArray(row)) continue;
    const pick = (key) => {
      const idxRaw = mapping[key];
      if (idxRaw === "" || idxRaw === null || idxRaw === undefined) return "";
      const idx = Number(idxRaw);
      if (!Number.isInteger(idx) || idx < 0 || idx >= row.length) return "";
      return String(row[idx] ?? "").trim();
    };

    const originalText = pick("originalText");
    if (!originalText) continue;

    out.push(
      normalizeCorpusItem(
        {
          originalText,
          contentType: pick("contentType") || defaults.defaultContentType || "",
          funnelFit: pick("funnelFit") || defaults.defaultFunnelFit || "",
          title: pick("title"),
          whatWorked: pick("whatWorked"),
          buzzFactor: pick("buzzFactor"),
          growthPoint: pick("growthPoint"),
          hookType: pick("hookType"),
          targetEmotion: pick("targetEmotion"),
          derivativeText: pick("derivativeText"),
          derivativeWhy: pick("derivativeWhy"),
          derivativeMetrics: pick("derivativeMetrics"),
          impressions: pick("impressions"),
          likes: pick("likes"),
          reposts: pick("reposts"),
          bookmarks: pick("bookmarks"),
          tags: [pick("tags"), defaults.extraTags || ""].filter(Boolean).join(","),
          sourceHandle: pick("sourceHandle"),
          sourceUrl: pick("sourceUrl"),
        },
        {
          ownerToken: defaults.ownerToken || "local",
          groupId: defaults.groupId || "",
        }
      )
    );
  }
  return out;
}

export function buildCorpusCsvTemplate() {
  const headers = [
    "種別",
    "ファネル段階",
    "原文",
    "何が良かったか",
    "バズった要因",
    "伸びたポイント",
    "フックの型",
    "派生バズ投稿",
    "派生で伸びた理由・実績",
    "インプ数",
    "いいね数",
    "保存数",
    "タグ",
    "元URL",
  ];
  const sampleRows = [
    [
      "通常ポスト",
      "認知・興味",
      "AIに毎回ゼロからプロンプトを打っている人、正直それ労働になっています。\n\n伸びた投稿の型と自分の口調を先に溜めておけば、朝10分で3本の質が揃う。\n\n道具を賢くするより、自分の勝ちパターンを貯める方が100倍早い。",
      "日常の非効率を『それ労働』と一撃で定義し、解決策をシンプルに言い切っている点",
      "比較対象（毎回ゼロ入力 vs 型の蓄積）が直感的で保存・共感リポストが連鎖した",
      "1行目で強い違和感を出し、2段落目で具体行動、3段落目で対比結論で締めている",
      "当たり前作業の否定＋対比結論",
      "「また今日もプロンプト考えて30分溶けた」これ、AIを使う順番が逆です。\n\n先に自分の伸びた型を5つ入れておけば、あとはテーマを投げるだけ。",
      "忙しい副業層に刺さりインプ12万・保存480件を記録",
      "185000",
      "1420",
      "890",
      "AI活用,時短,X運用",
      "",
    ],
    [
      "引用ポスト",
      "教育・常識破壊",
      "綺麗なノウハウを集めるほど手が止まる理由。インプット量じゃなく『今すぐ真似できる1行目の数』で決まります。",
      "ノウハウコレクターの痛みを責めずに原因を1点に絞っている",
      "保存数とリプでの共感が多く、引用先の文脈をうまく一般論へ昇華した",
      "120字前後で改行を詰めすぎずリズムよく読ませた点",
      "問題指摘→原因1点集中",
      "",
      "",
      "64000",
      "520",
      "310",
      "発信設計,教育",
      "https://x.com/example/status/1234567890",
    ],
  ];

  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const lines = [headers.map(esc).join(","), ...sampleRows.map((r) => r.map(esc).join(","))];
  return `\uFEFF${lines.join("\r\n")}`;
}

function extractLabeledSection(text = "", labels = []) {
  const escaped = labels.map((l) => l.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  const re = new RegExp(`(?:^|\\n)\\s*(?:【(?:${escaped})】|#+\\s*(?:${escaped})|(?:${escaped})[:：])\\s*\\n?([\\s\\S]*?)(?=\\n\\s*(?:【[^】]+】|#+\\s+)|$)`, "i");
  const m = re.exec(text);
  return m ? m[1].trim() : "";
}

export function parseMarkdownBatchToCorpusItems(files = [], defaults = {}) {
  const out = [];
  for (const file of files || []) {
    const fileName = String(file?.name || "").trim();
    const raw = String(file?.content || "").replace(/^\uFEFF/, "").trim();
    if (!raw) continue;

    // 明示的なファイル内区切り "===" があれば複数件へ分割
    const blocks = /\n\s*===\s*\n/.test(raw) ? raw.split(/\n\s*===\s*\n/) : [raw];
    for (const block of blocks) {
      const cleanBlock = block.trim();
      if (!cleanBlock) continue;

      const origSection = extractLabeledSection(cleanBlock, ["原文", "本文", "元投稿", "元ポスト"]);
      const whatWorked = extractLabeledSection(cleanBlock, ["何が良かったか", "良かった点", "良い点"]);
      const buzzFactor = extractLabeledSection(cleanBlock, ["バズ要因", "バズった要因", "伸びた理由"]);
      const growthPoint = extractLabeledSection(cleanBlock, ["伸びたポイント", "構成", "ポイント"]);
      const hookType = extractLabeledSection(cleanBlock, ["フック", "フック型", "1行目"]);
      const derivativeText = extractLabeledSection(cleanBlock, ["派生投稿", "派生バズ投稿", "模倣投稿"]);
      const typeLabel = extractLabeledSection(cleanBlock, ["種別", "形式", "タイプ"]);
      const funnelLabel = extractLabeledSection(cleanBlock, ["ファネル", "ファネル段階", "段階"]);
      const tagsLabel = extractLabeledSection(cleanBlock, ["タグ", "キーワード"]);

      const hasStructuredMeta = Boolean(origSection || whatWorked || buzzFactor || growthPoint || derivativeText);
      const originalText = origSection || (hasStructuredMeta ? cleanBlock.split(/\n\s*(?:【|##\s*(?:何が良かったか|バズ|伸びた|派生))/)[0].trim() : cleanBlock);
      if (!originalText) continue;

      const baseTitle = fileName && blocks.length === 1 && !origSection
        ? fileName.replace(/\.(md|txt)$/i, "")
        : "";

      out.push(
        normalizeCorpusItem(
          {
            title: baseTitle || undefined,
            originalText,
            contentType: typeLabel || defaults.defaultContentType || "",
            funnelFit: funnelLabel || defaults.defaultFunnelFit || "",
            whatWorked,
            buzzFactor,
            growthPoint,
            hookType,
            derivativeText,
            tags: [tagsLabel, defaults.extraTags || ""].filter(Boolean).join(","),
          },
          {
            ownerToken: defaults.ownerToken || "local",
            groupId: defaults.groupId || "",
          }
        )
      );
    }
  }
  return out;
}

export function filterCorpusItems(items = [], query = {}) {
  const list = Array.isArray(items) ? items : [];
  const countsByType = { all: list.length, short: 0, long: 0, thread: 0, quote: 0, article: 0 };
  for (const item of list) {
    if (countsByType[item.contentType] !== undefined) {
      countsByType[item.contentType] += 1;
    }
  }

  const type = String(query.type || "all").trim();
  const funnel = String(query.funnel || "all").trim();
  const member = String(query.member || "all").trim();
  const visibilityFilter = String(query.visibility || "all").trim();
  const hasDerivatives = query.hasDerivatives === true || query.hasDerivatives === "1" || query.hasDerivatives === "true";
  const tokens = String(query.q || "")
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  const filtered = list
    .filter((item) => {
      if (type !== "all" && item.contentType !== type) return false;
      if (funnel !== "all" && item.funnelFit !== "all" && item.funnelFit !== funnel) return false;
      if (member === "mine" && !item.isMine) return false;
      if (member !== "all" && member !== "mine" && item.memberKey !== member && item.authorName !== member) return false;
      if (visibilityFilter === "private" && item.visibility !== "private") return false;
      if (visibilityFilter === "group" && item.visibility === "private") return false;
      if (hasDerivatives && (!Array.isArray(item.derivatives) || item.derivatives.length === 0)) return false;
      if (tokens.length > 0) {
        const hay = item.searchText || `${item.title}\n${item.originalText}`.toLowerCase();
        if (!tokens.every((tok) => hay.includes(tok))) return false;
      }
      return true;
    })
    .sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")));

  const offset = Math.max(0, Number(query.offset || 0) || 0);
  const limit = Math.min(500, Math.max(1, Number(query.limit || 120) || 120));

  return {
    items: filtered.slice(offset, offset + limit),
    totalFiltered: filtered.length,
    totalAll: list.length,
    countsByType,
  };
}

function extractQueryKeywords(campaignInputs = {}) {
  const raw = [
    campaignInputs.keywordTheme,
    campaignInputs.trendOutlook,
    campaignInputs.targetPersona,
    campaignInputs.productOffer,
  ]
    .filter(Boolean)
    .join(" ");
  const parts = raw
    .split(/[\s　、,・/／「」『』()（）【】\n]+/)
    .map((s) => s.trim().toLowerCase())
    .filter((s) => s.length >= 2);
  return [...new Set(parts)].slice(0, 20);
}

function mapSlotTypeToCorpusCompat(itemType) {
  if (itemType === "short") return new Set(["short", "quote", "long"]);
  if (itemType === "long") return new Set(["long", "short", "thread"]);
  if (itemType === "thread") return new Set(["thread", "long", "article"]);
  if (itemType === "quote") return new Set(["quote", "short"]);
  if (itemType === "article") return new Set(["article", "long", "thread"]);
  return new Set(["short"]);
}

/**
 * 100枠の各スロットに対し、素材DBから個別勝ちパターンを多様性つき（ラウンドロビン分散）で割り当てる。
 * 同じ素材ばかりに偏らないよう、割当回数と直近使用に強いペナルティを与える。
 */
export function assignCorpusItemsToSlots(slots = [], corpusItems = [], sharedPatterns = [], campaignInputs = {}) {
  const keywords = extractQueryKeywords(campaignInputs);
  const assignedCount = new Map();
  const recentQueue = [];
  const patternCount = new Map();

  return (slots || []).map((slot) => {
    let chosenCorpus = null;
    if (Array.isArray(corpusItems) && corpusItems.length > 0) {
      const compat = mapSlotTypeToCorpusCompat(slot.itemType);
      let bestScore = -Infinity;

      for (const item of corpusItems) {
        let score = 0;
        if (item.contentType === slot.itemType) score += 10;
        else if (compat.has(item.contentType)) score += 4;

        if (item.funnelFit === slot.funnelStage) score += 6;
        else if (item.funnelFit === "all") score += 2;

        const hay = item.searchText || "";
        let kwHits = 0;
        for (const kw of keywords) {
          if (hay.includes(kw)) kwHits += 1;
        }
        score += Math.min(8, kwHits * 3);

        if (item.analysis?.whatWorked || item.analysis?.buzzFactor || item.analysis?.growthPoint) score += 2.5;
        if (Array.isArray(item.derivatives) && item.derivatives.length > 0) score += 3;

        const used = assignedCount.get(item.id) || 0;
        score -= used * 15;
        if (recentQueue.includes(item.id)) score -= 35;

        if (score > bestScore) {
          bestScore = score;
          chosenCorpus = item;
        }
      }

      if (chosenCorpus) {
        assignedCount.set(chosenCorpus.id, (assignedCount.get(chosenCorpus.id) || 0) + 1);
        recentQueue.push(chosenCorpus.id);
        if (recentQueue.length > 4) recentQueue.shift();
      }
    }

    let chosenPattern = null;
    if (!chosenCorpus && Array.isArray(sharedPatterns) && sharedPatterns.length > 0) {
      const wantTarget = slot.itemType === "article" ? "article" : "post";
      const candidates = sharedPatterns.filter((p) => (p.targetType || "post") === wantTarget);
      const pool = candidates.length ? candidates : sharedPatterns;
      let bestPatScore = -Infinity;
      for (const pat of pool) {
        const used = patternCount.get(pat.id) || 0;
        const sc = -used * 10;
        if (sc > bestPatScore) {
          bestPatScore = sc;
          chosenPattern = pat;
        }
      }
      if (chosenPattern) {
        patternCount.set(chosenPattern.id, (patternCount.get(chosenPattern.id) || 0) + 1);
      }
    }

    return {
      ...slot,
      corpusItemId: chosenCorpus ? chosenCorpus.id : "",
      corpusTitle: chosenCorpus ? chosenCorpus.title : chosenPattern ? chosenPattern.title || chosenPattern.firstLine : "",
      fallbackPatternId: !chosenCorpus && chosenPattern ? chosenPattern.id : "",
    };
  });
}

export function formatCorpusReferenceCard(corpusItem, fallbackPattern = null) {
  if (corpusItem) {
    const a = corpusItem.analysis || {};
    const drvList = Array.isArray(corpusItem.derivatives) ? corpusItem.derivatives.slice(0, 2) : [];
    const lines = [
      `【お手本素材: ${corpusItem.title}（種別:${corpusItem.contentType} / ID:${corpusItem.id}）】`,
      `- 原文:\n${clipStr(corpusItem.originalText, 900)}`,
      a.whatWorked ? `- 何が良かったか: ${clipStr(a.whatWorked, 300)}` : "",
      a.buzzFactor ? `- バズった要因: ${clipStr(a.buzzFactor, 300)}` : "",
      a.growthPoint ? `- 伸びたポイント: ${clipStr(a.growthPoint, 300)}` : "",
      a.hookType ? `- フックの型: ${clipStr(a.hookType, 160)}` : "",
    ];
    for (const d of drvList) {
      lines.push(
        `- 模倣して伸びた派生成功例:\n  「${clipStr(d.text, 420)}」${d.whyWorked ? `（伸びた理由: ${clipStr(d.whyWorked, 180)}）` : ""}${d.metricsNote ? `［実績: ${d.metricsNote}］` : ""}`
      );
    }
    lines.push("※ 固有の話題・実績数字の丸写しは厳禁。リズム・感情の動かし方・構成メカニズムだけを今回の企画テーマへ転用すること。");
    return lines.filter(Boolean).join("\n");
  }

  if (fallbackPattern) {
    return [
      `【お手本骨格: ${fallbackPattern.title || fallbackPattern.firstLine}】`,
      fallbackPattern.hookFormula ? `- 1行目フックの型: ${fallbackPattern.hookFormula}` : "",
      fallbackPattern.rhythmRule ? `- 文体リズム: ${fallbackPattern.rhythmRule}` : "",
      fallbackPattern.structure ? `- 構成: ${fallbackPattern.structure}` : "",
      fallbackPattern.whyItWorked ? `- 伸びる理由: ${fallbackPattern.whyItWorked}` : "",
      fallbackPattern.samplePost ? `- 見本:\n${clipStr(fallbackPattern.samplePost, 500)}` : "",
    ]
      .filter(Boolean)
      .join("\n");
  }

  return "【お手本素材なし】キャラクターのサンプル文体と1行目断言ルールのみを厳守して執筆すること。";
}
