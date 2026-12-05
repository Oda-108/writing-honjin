/**
 * グループ閉域ナレッジ蓄積・引用モード・日次ミッション・Muse連携の共通コア
 * Node.js と Cloudflare Workers の両方で動作する純粋 ESM モジュール
 */

const INVITE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateInviteCode() {
  const bytes = new Uint8Array(10);
  crypto.getRandomValues(bytes);
  let raw = "";
  for (let i = 0; i < 10; i += 1) {
    raw += INVITE_ALPHABET[bytes[i] % INVITE_ALPHABET.length];
  }
  return `${raw.slice(0, 5)}-${raw.slice(5, 10)}`;
}

export function normalizeInviteCode(raw = "") {
  const clean = String(raw || "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
  if (clean.length === 10) {
    return `${clean.slice(0, 5)}-${clean.slice(5, 10)}`;
  }
  if (clean.length === 8) {
    return `${clean.slice(0, 4)}-${clean.slice(4, 8)}`;
  }
  return String(raw || "")
    .trim()
    .toUpperCase();
}

export function getJstDateKey(date = new Date()) {
  const ms = (date instanceof Date ? date.getTime() : Date.now()) + 9 * 60 * 60 * 1000;
  return new Date(ms).toISOString().slice(0, 10);
}

export function normalizeAssetKey(kind = "keyword", text = "") {
  const cleanKind = ["keyword", "expression", "knowledge_log", "watch_account"].includes(kind)
    ? kind
    : "keyword";
  let cleanText = String(text || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[「」『』"'`・、。,.!！?？:：]/g, "");
  if (cleanKind === "watch_account") {
    cleanText = cleanText.replace(/^@+/, "");
  }
  return `${cleanKind}::${cleanText}`;
}

function clip(text = "", max = 160) {
  const s = String(text || "").trim();
  return s.length > max ? `${s.slice(0, max)}…` : s;
}

function extractFallbackKeywordsFromText(text = "", limit = 6) {
  const src = String(text || "");
  const out = [];
  const seen = new Set();
  const push = (w) => {
    const clean = String(w || "")
      .trim()
      .replace(/^[@#]/, "");
    if (clean.length < 2 || clean.length > 20) return;
    if (/^(それ|これ|あれ|こと|もの|ため|よう|さん|ほど|だけ|から|まで|ので)$/.test(clean)) return;
    const key = clean.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    out.push(clean);
  };

  // カギ括弧内の強調語を最優先で抽出
  const bracketRe = /[「『]([^「」『』\n]{2,18})[」』]/g;
  let m;
  while ((m = bracketRe.exec(src)) !== null && out.length < limit) {
    push(m[1]);
  }

  // カタカナ語・英数字混じりの専門語・漢字複合語を補助抽出
  if (out.length < limit) {
    const tokenRe = /[一-龥々]{2,8}|[ァ-ヶー]{3,12}|[A-Za-z][A-Za-z0-9_-]{2,15}/g;
    const counts = new Map();
    while ((m = tokenRe.exec(src)) !== null) {
      const w = m[0];
      if (/^(https?|IMAGE|png|jpg|webp)$/i.test(w)) continue;
      counts.set(w, (counts.get(w) || 0) + 1);
    }
    const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1]);
    for (const [w] of ranked) {
      if (out.length >= limit) break;
      push(w);
    }
  }
  return out.slice(0, limit);
}

/**
 * AI生成結果とルーティング結果から、グループへ蓄積すべき
 * キーワード・国語力表現・ナレッジ実績を抽出する（追加API呼び出しゼロ）
 */
export function extractAssetsFromGeneration({
  parsed = {},
  routed = null,
  mode = "post",
  character = null,
  authorName = "",
  sourceTitle = "",
}) {
  const items = [];
  const seenKeys = new Set();
  const addItem = (item) => {
    const text = String(item.text || "").trim();
    if (!text) return;
    const kind = item.kind || "keyword";
    const key = normalizeAssetKey(kind, text);
    if (key.endsWith("::") || seenKeys.has(key)) return;
    seenKeys.add(key);
    items.push({
      kind,
      text: clip(text, 140),
      category: String(item.category || "").trim(),
      why: clip(item.why || "", 160),
      example: clip(item.example || "", 220),
      authorName: authorName || character?.name || "",
      sourceMode: mode,
      sourceTitle: clip(sourceTitle || "", 80),
    });
  };

  const sampleText =
    parsed?.articleMarkdown ||
    parsed?.mainDraft ||
    (Array.isArray(parsed?.drafts) ? parsed.drafts.map((d) => d?.content || "").join("\n") : "");

  // 1. キーワード
  const aiKeywords = Array.isArray(parsed?.usedKeywords) ? parsed.usedKeywords : [];
  for (const kw of aiKeywords.slice(0, 6)) {
    addItem({
      kind: "keyword",
      text: kw,
      category: mode === "quote" ? "引用キーワード" : mode === "article" ? "記事キーワード" : "投稿キーワード",
      example: clip(sampleText, 120),
    });
  }
  if (aiKeywords.length < 3 && sampleText) {
    for (const kw of extractFallbackKeywordsFromText(sampleText, 4)) {
      addItem({
        kind: "keyword",
        text: kw,
        category: "自動抽出語",
        example: clip(sampleText, 120),
      });
    }
  }

  // 2. 国語力・言い回し
  const highlights = Array.isArray(parsed?.languageHighlights) ? parsed.languageHighlights : [];
  for (const h of highlights.slice(0, 3)) {
    if (!h) continue;
    const phrase = typeof h === "string" ? h : h.phrase || h.text || "";
    addItem({
      kind: "expression",
      text: phrase,
      category: (typeof h === "object" && h.category) || "国語力・表現",
      why: (typeof h === "object" && h.why) || "",
      example: clip(sampleText, 140),
    });
  }

  // 3. 使われたナレッジ実績
  const techLogs = Array.isArray(routed?.selectedTechniques) ? routed.selectedTechniques : [];
  for (const t of techLogs.slice(0, 3)) {
    const label = t.title ? `${t.moduleName || "技法"}: ${t.title}` : t.moduleName || t.id || "";
    addItem({
      kind: "knowledge_log",
      text: label,
      category: routed?.route?.id || "技法",
      why: t.summary || "",
    });
  }
  const extraTags = Array.isArray(parsed?.usedKnowledgeTags) ? parsed.usedKnowledgeTags : [];
  for (const tag of extraTags.slice(0, 4)) {
    addItem({
      kind: "knowledge_log",
      text: tag,
      category: routed?.route?.id || mode,
    });
  }

  return items;
}

/**
 * 自由テキスト（Museリプ・伸びた投稿・手動保存ポスト）から
 * ルールベースでキーワードと国語力表現を抽出する
 */
export function extractAssetsFromFreeText({
  text = "",
  sourceType = "muse_reply",
  authorName = "",
  note = "",
}) {
  const src = String(text || "").trim();
  if (!src) return [];
  const items = [];
  const seen = new Set();
  const push = (item) => {
    const key = normalizeAssetKey(item.kind, item.text);
    if (key.endsWith("::") || seen.has(key)) return;
    seen.add(key);
    items.push({
      ...item,
      authorName,
      sourceMode: sourceType,
      why: item.why || clip(note, 140),
    });
  };

  // 1行目や断言文を国語力フレーズ候補として抽出
  const lines = src
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length >= 8 && l.length <= 75 && !l.startsWith("http") && !l.startsWith("#"));
  for (const line of lines.slice(0, 2)) {
    if (/[「」！？。]$/.test(line) || /(ほど|だけ|実は|結局|こそ|じゃない|ではなく)/.test(line)) {
      push({
        kind: "expression",
        text: line,
        category: sourceType === "muse_reply" ? "Muse反応フレーズ" : "言い切り・導入",
        example: clip(src, 140),
      });
    }
  }

  for (const kw of extractFallbackKeywordsFromText(src, 6)) {
    push({
      kind: "keyword",
      text: kw,
      category: sourceType === "muse_reply" ? "Muse反応語" : "本文キーワード",
      example: clip(src, 120),
    });
  }

  return items;
}

/**
 * 生成プロンプトへ注入するグループ蓄積ナレッジブロックを構築
 */
export function buildGroupKnowledgePromptBlock(assets = [], groupName = "") {
  if (!Array.isArray(assets) || !assets.length) return "";
  const sorted = [...assets].sort((a, b) => {
    const diff = (Number(b.useCount) || 1) - (Number(a.useCount) || 1);
    if (diff !== 0) return diff;
    return String(b.lastUsedAt || "").localeCompare(String(a.lastUsedAt || ""));
  });

  const keywords = sorted.filter((a) => a.kind === "keyword").slice(0, 15);
  const expressions = sorted.filter((a) => a.kind === "expression").slice(0, 10);
  const logs = sorted.filter((a) => a.kind === "knowledge_log").slice(0, 6);

  if (!keywords.length && !expressions.length && !logs.length) return "";

  const titleLabel = groupName ? `グループ「${groupName}」` : "個人蓄積";
  const lines = [`### ${titleLabel}の蓄積ナレッジ（日々の運用で反応・採用が積み上がった資産）`];

  if (keywords.length) {
    lines.push(
      `- よく使われ反応が取れているキーワード: ${keywords.map((k) => `${k.text}(${k.useCount || 1}回)`).join(" / ")}`
    );
  }
  if (expressions.length) {
    lines.push("- 蓄積された国語力・刺さる言い回し（文脈に合うものだけ参考にする）:");
    for (const ex of expressions) {
      lines.push(
        `  - [${ex.category || "表現"}] ${ex.text}${ex.why ? `（狙い: ${clip(ex.why, 60)}）` : ""}`
      );
    }
  }
  if (logs.length) {
    lines.push(
      `- 実績の高い適用ナレッジ・技法: ${logs.map((l) => `${l.text}(${l.useCount || 1}回)`).join(" / ")}`
    );
  }

  return lines.join("\n");
}

/**
 * Muse（朝昼晩30自動リプ）設定にそのまま貼れる辞書・指示テキストを生成
 */
export function buildMuseExportText({
  character = null,
  assets = [],
  revisions = [],
  groupName = "",
}) {
  const sorted = [...(assets || [])].sort((a, b) => (Number(b.useCount) || 1) - (Number(a.useCount) || 1));
  const keywords = sorted.filter((a) => a.kind === "keyword").slice(0, 20);
  const expressions = sorted.filter((a) => a.kind === "expression").slice(0, 15);
  const watchAccounts = sorted.filter((a) => a.kind === "watch_account").slice(0, 15);

  const lines = [
    `【Muse 自動リプ用 キャラクター＆グループ辞書（${groupName || "個人モード"}）】`,
    `更新日: ${getJstDateKey()}`,
    "",
    "■ リプ運用ルール（朝30・昼30・晩30）",
    "- 相手の投稿内容を具体的に1点拾い、「なるほど」「勉強になります」だけの定型文は使わない。",
    "- 1〜3文でテンポよく返し、会話が続く余白または共感＋現場のひとことを添える。",
    "",
  ];

  if (character) {
    lines.push(
      "■ 発信者キャラクター",
      `- 名前 / ID: ${character.name || "未設定"} (${character.handle || ""})`,
      `- 一人称: ${character.firstPerson || "私"}`,
      `- 口調・文体: ${character.tone || "自然で人間味のある言い切り"}`,
      `- NGワード・避ける表現: ${character.ngWords || "特になし"}`,
      ""
    );
  }

  if (keywords.length) {
    lines.push("■ グループ蓄積キーワード（文脈に合う語を自然に織り交ぜる）");
    lines.push(keywords.map((k) => `・${k.text}（${k.useCount || 1}回）`).join("\n"));
    lines.push("");
  }

  if (expressions.length) {
    lines.push("■ 蓄積された国語力・言い回しストック");
    for (const ex of expressions) {
      lines.push(`・${ex.text}${ex.why ? `  // ${ex.why}` : ""}`);
    }
    lines.push("");
  }

  if (watchAccounts.length) {
    lines.push("■ ウォッチ・交流対象アカウント");
    lines.push(watchAccounts.map((w) => `・${w.text.startsWith("@") ? w.text : `@${w.text}`}${w.why ? `（${w.why}）` : ""}`).join("\n"));
    lines.push("");
  }

  const charRevs = (revisions || [])
    .filter((r) => !character || !r.characterId || r.characterId === character.id)
    .slice(0, 6);
  if (charRevs.length) {
    lines.push("■ 学習メモ・禁止ルール");
    for (const r of charRevs) {
      lines.push(`・${r.before ? `NG「${clip(r.before, 50)}」→「${clip(r.after, 70)}」` : clip(r.after, 90)}`);
    }
  }

  return lines.join("\n").trim();
}

/**
 * 本日（JST）の日次進捗（ポスト3・引用3・記事1・Muse朝昼晩30）を集計
 */
export function computeDailySummary({
  posts = [],
  generations = [],
  dailyLog = null,
  dateKey = getJstDateKey(),
}) {
  const toJstKey = (iso) => {
    if (!iso) return "";
    const t = Date.parse(iso);
    if (Number.isNaN(t)) return "";
    return getJstDateKey(new Date(t));
  };

  let postCount = 0;
  let quoteCount = 0;
  let articleCount = 0;
  const countedGenIds = new Set();

  for (const p of posts || []) {
    if (toJstKey(p.createdAt) !== dateKey) continue;
    if (p.mediaType === "article") {
      articleCount += 1;
    } else if (p.subType === "引用リポスト" || p.mode === "quote") {
      quoteCount += 1;
    } else {
      postCount += 1;
    }
    if (p.generationId) countedGenIds.add(p.generationId);
  }

  for (const g of generations || []) {
    if (toJstKey(g.createdAt) !== dateKey) continue;
    if (countedGenIds.has(g.id)) continue;
    if (g.mediaType === "article" || g.mode === "article") {
      articleCount += 1;
    } else if (g.mode === "quote" || g.subType === "引用リポスト") {
      const n = Array.isArray(g.result?.drafts) && g.result.drafts.length ? 1 : 1;
      quoteCount += n;
    } else {
      postCount += 1;
    }
  }

  const museMorning = Math.max(0, Number(dailyLog?.museMorning) || 0);
  const museNoon = Math.max(0, Number(dailyLog?.museNoon) || 0);
  const museNight = Math.max(0, Number(dailyLog?.museNight) || 0);

  return {
    dateKey,
    posts: { count: postCount, target: 3 },
    quotes: { count: quoteCount, target: 3 },
    articles: { count: articleCount, target: 1 },
    muse: {
      morning: museMorning,
      noon: museNoon,
      night: museNight,
      targetEach: 30,
      total: museMorning + museNoon + museNight,
      totalTarget: 90,
    },
    note: String(dailyLog?.note || ""),
  };
}

/**
 * 日本の𝕏バズ投稿の「パクりたいスタイル（型・空気感・構造）」を自動判定する
 */
export const BUZZ_STYLE_CATEGORIES = [
  { id: "punch", label: "⚡ 1行目断言キラー" },
  { id: "contrarian", label: "🔥 逆張り・本音ぶった斬り" },
  { id: "bullet", label: "📊 箇条書き・保存ノウハウ" },
  { id: "contrast", label: "💡 対比・勝つ人の法則" },
  { id: "story", label: "📖 実体験・物語フック" },
];

export function classifyBuzzStyle(rawText = "") {
  const text = String(rawText || "").trim();
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const firstLine = lines[0] || "";
  const charLen = text.replace(/\s+/g, "").length;
  const bulletLines = lines.filter((l) => /^(?:[・•▪▸✅✔☑️🔥⚡💡👉]|(?:\d+|[①-⑩])[.．、)）])/.test(l));

  let styleId = "punch";
  let styleLabel = "⚡ 1行目断言キラー";

  if (bulletLines.length >= 3) {
    styleId = "bullet";
    styleLabel = "📊 箇条書き・保存ノウハウ";
  } else if (
    /(逆|嘘|間違い|やめろ|やめて|綺麗事|幻想|ぶっちゃけ|正直|残酷|誰も言わない|勘違い|無駄|意味ない|罠)/.test(text)
  ) {
    styleId = "contrarian";
    styleLabel = "🔥 逆張り・本音ぶった斬り";
  } else if (/(伸びる人|勝つ人|稼ぐ人|できる人|ダメな人|落ちる人|違いは|差は|一方で|逆に|二極化|[◯〇].*[×✕])/.test(text)) {
    styleId = "contrast";
    styleLabel = "💡 対比・勝つ人の法則";
  } else if (
    charLen >= 200 ||
    /(昔|当時|\d+年前|昨日|言われた|失敗し|地獄|悔し|泣い|現場で|クライアント)/.test(text)
  ) {
    styleId = "story";
    styleLabel = "📖 実体験・物語フック";
  }

  const rhythmSummary = `${charLen}字・${lines.length}行（冒頭${firstLine.length}字）`;
  return { styleId, styleLabel, rhythmSummary };
}

function toJstDateAndTime(iso = "") {
  if (!iso) return { dateKey: "", timeJst: "", ts: 0 };
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return { dateKey: "", timeJst: "", ts: 0 };
  const jstIso = new Date(ts + 9 * 60 * 60 * 1000).toISOString();
  return {
    dateKey: jstIso.slice(0, 10),
    timeJst: jstIso.slice(11, 16),
    ts,
  };
}

function buildRecentJstDateKeys(anchorDateKey, daysLimit = 14) {
  const count = Math.max(1, Math.min(31, Number(daysLimit) || 14));
  const baseMs = Date.parse(`${anchorDateKey}T00:00:00Z`);
  const startMs = Number.isNaN(baseMs) ? Date.parse(`${getJstDateKey()}T00:00:00Z`) : baseMs;
  const out = [];
  for (let i = 0; i < count; i += 1) {
    out.push(new Date(startMs - i * 86_400_000).toISOString().slice(0, 10));
  }
  return out;
}

/**
 * 招待コード参加メンバー別の1日ごとの蓄積レポート＋14日間マトリクスを構築する
 * 生の ownerToken はレスポンスへ一切含めず、安全な memberKey (m_0, m_1...) に変換する
 */
export function buildGroupMemberDailyReport({
  group = null,
  members = [],
  requesterOwner = "",
  targetDate = "",
  daysLimit = 14,
  generations = [],
  posts = [],
  sharedPatterns = [],
  revisions = [],
  corpusItems = [],
  knowledgeAssets = [],
  dailyLogs = [],
  dmLeads = [],
} = {}) {
  const todayKey = getJstDateKey();
  const selectedDate = /^\d{4}-\d{2}-\d{2}$/.test(String(targetDate || "").trim())
    ? String(targetDate).trim()
    : todayKey;
  const anchorKey = selectedDate > todayKey ? selectedDate : todayKey;
  const matrixDates = buildRecentJstDateKeys(anchorKey, daysLimit);
  if (!matrixDates.includes(selectedDate)) {
    matrixDates[matrixDates.length - 1] = selectedDate;
  }
  const matrixDateSet = new Set(matrixDates);

  const orderedMembers = [...(members || [])].sort((a, b) => {
    const ar = a.role === "owner" ? 0 : 1;
    const br = b.role === "owner" ? 0 : 1;
    if (ar !== br) return ar - br;
    return String(a.joinedAt || "").localeCompare(String(b.joinedAt || ""));
  });

  const tokenToMember = new Map();
  const nameToMember = new Map();
  const memberStates = orderedMembers.map((m, idx) => {
    const token = String(m.ownerToken || m.owner_token || "").trim();
    const displayName = String(m.displayName || m.display_name || "メンバー").trim() || "メンバー";
    const entry = {
      token,
      memberKey: `m_${idx}`,
      displayName,
      role: m.role === "owner" ? "owner" : "member",
      isMe: Boolean(requesterOwner && token === requesterOwner),
      joinedAt: m.joinedAt || m.joined_at || "",
      allTimeAccumCount: 0,
      dayNote: "",
      breakdown: {
        postCount: 0,
        quoteCount: 0,
        articleCount: 0,
        stockPostCount: 0,
        patternCount: 0,
        revisionCount: 0,
        corpusCount: 0,
        assetCount: 0,
        dmCount: 0,
        museMorning: 0,
        museNoon: 0,
        museNight: 0,
        museTotal: 0,
      },
      events: [],
      byDateAccum: Object.fromEntries(matrixDates.map((d) => [d, 0])),
      byDateMuse: Object.fromEntries(matrixDates.map((d) => [d, 0])),
    };
    if (token) tokenToMember.set(token, entry);
    if (!nameToMember.has(displayName)) nameToMember.set(displayName, entry);
    return entry;
  });

  const recordAccum = (memberEntry, isoStr, kind, label, text, bumpFn) => {
    if (!memberEntry) return;
    const { dateKey, timeJst, ts } = toJstDateAndTime(isoStr);
    if (!dateKey) return;
    memberEntry.allTimeAccumCount += 1;
    if (matrixDateSet.has(dateKey)) {
      memberEntry.byDateAccum[dateKey] = (memberEntry.byDateAccum[dateKey] || 0) + 1;
    }
    if (dateKey === selectedDate) {
      if (typeof bumpFn === "function") bumpFn(memberEntry.breakdown);
      const cleanPreview = clip(String(text || "").replace(/\s+/g, " ").trim(), 92);
      if (cleanPreview) {
        memberEntry.events.push({
          kind,
          label,
          text: cleanPreview,
          timeJst,
          ts,
        });
      }
    }
  };

  const countedGenIdsByToken = new Map();

  // 1. 完成・過去作ストック (posts)
  for (const p of posts || []) {
    const token = String(p?.ownerToken || "").trim();
    const m = tokenToMember.get(token);
    if (!m) continue;
    if (p.generationId) {
      if (!countedGenIdsByToken.has(token)) countedGenIdsByToken.set(token, new Set());
      countedGenIdsByToken.get(token).add(p.generationId);
    }
    const preview = p.title || p.content || p.subType || "保存投稿";
    if (p.mediaType === "article") {
      recordAccum(m, p.createdAt, "article", "記事", preview, (b) => {
        b.articleCount += 1;
        b.stockPostCount += 1;
      });
    } else if (p.subType === "引用リポスト" || p.mode === "quote") {
      recordAccum(m, p.createdAt, "quote", "引用RP", preview, (b) => {
        b.quoteCount += 1;
        b.stockPostCount += 1;
      });
    } else {
      recordAccum(m, p.createdAt, "post", "ポスト保存", preview, (b) => {
        b.postCount += 1;
        b.stockPostCount += 1;
      });
    }
  }

  // 2. AI執筆履歴 (generations: postsと重複するgenerationIdは二重計上しない)
  for (const g of generations || []) {
    const token = String(g?.ownerToken || "").trim();
    const m = tokenToMember.get(token);
    if (!m) continue;
    if (g.id && countedGenIdsByToken.get(token)?.has(g.id)) continue;
    const firstDraft =
      g.result?.articleTitle ||
      g.result?.mainDraft ||
      (Array.isArray(g.result?.drafts) && g.result.drafts[0]?.content) ||
      g.theme ||
      "AI生成";
    if (g.mediaType === "article" || g.mode === "article") {
      recordAccum(m, g.createdAt, "article", "記事生成", firstDraft, (b) => {
        b.articleCount += 1;
      });
    } else if (g.mode === "quote" || g.subType === "引用リポスト") {
      recordAccum(m, g.createdAt, "quote", "引用生成", firstDraft, (b) => {
        b.quoteCount += 1;
      });
    } else {
      recordAccum(m, g.createdAt, "post", "ポスト生成", firstDraft, (b) => {
        b.postCount += 1;
      });
    }
  }

  // 3. バズ骨格ストック (shared_patterns)
  for (const sp of sharedPatterns || []) {
    const token = String(sp?.ownerToken || "").trim();
    if (!token || token === "public_seed") continue;
    if (group?.id && sp.groupId && sp.groupId !== group.id) continue;
    const m = tokenToMember.get(token);
    if (!m) continue;
    const preview = sp.firstLine || sp.title || sp.samplePost || "バズ骨格";
    recordAccum(m, sp.createdAt || sp.lastUsedAt, "pattern", "バズ骨格", preview, (b) => {
      b.patternCount += 1;
    });
  }

  // 4. 手直し学習メモ (revisions)
  for (const rev of revisions || []) {
    const token = String(rev?.ownerToken || "").trim();
    if (group?.id && rev.groupId && rev.groupId !== group.id) continue;
    const m = tokenToMember.get(token);
    if (!m) continue;
    const preview = rev.title || rev.after || rev.reason || "手直しルール";
    recordAccum(m, rev.createdAt, "revision", "学習メモ", preview, (b) => {
      b.revisionCount += 1;
    });
  }

  // 5. コーパス素材庫 (corpus_items)
  for (const c of corpusItems || []) {
    const token = String(c?.ownerToken || "").trim();
    if (group?.id && c.groupId && c.groupId !== group.id) continue;
    const m = tokenToMember.get(token);
    if (!m) continue;
    const preview = c.title || c.summary || c.rawText || "素材登録";
    recordAccum(m, c.createdAt || c.updatedAt, "corpus", "素材庫", preview, (b) => {
      b.corpusCount += 1;
    });
  }

  // 6. グループ動的ナレッジ資産 (knowledge_assets: ownerToken優先、旧データはauthorNameフォールバック)
  for (const ka of knowledgeAssets || []) {
    if (group?.id && ka.scopeType === "group" && ka.scopeId && ka.scopeId !== group.id) continue;
    const token = String(ka?.ownerToken || "").trim();
    const m = (token && tokenToMember.get(token)) || nameToMember.get(String(ka?.authorName || "").trim());
    if (!m) continue;
    const kindLabel =
      ka.kind === "expression"
        ? "国語力・表現"
        : ka.kind === "watch_account"
        ? "引用元垢"
        : ka.kind === "knowledge_log"
        ? "ナレッジ実績"
        : "キーワード";
    recordAccum(m, ka.createdAt || ka.lastUsedAt, "asset", kindLabel, ka.text || "", (b) => {
      b.assetCount += 1;
    });
  }

  // 7. DM営業カルテ (dm_leads)
  for (const lead of dmLeads || []) {
    const token = String(lead?.ownerToken || "").trim();
    const m = tokenToMember.get(token);
    if (!m) continue;
    const preview = `${lead.handle || ""}${lead.displayName ? ` (${lead.displayName})` : ""}`.trim() || "DM分析";
    recordAccum(m, lead.createdAt || lead.updatedAt, "dm", "DM分析", preview, (b) => {
      b.dmCount += 1;
    });
  }

  // 8. 日次ログ・Muse朝昼晩カウント (daily_logs)
  for (const dlog of dailyLogs || []) {
    const token = String(dlog?.ownerToken || "").trim();
    const m = tokenToMember.get(token);
    if (!m) continue;
    const dKey = String(dlog?.dateKey || "").trim();
    const morning = Math.max(0, Number(dlog?.museMorning) || 0);
    const noon = Math.max(0, Number(dlog?.museNoon) || 0);
    const night = Math.max(0, Number(dlog?.museNight) || 0);
    const mTotal = morning + noon + night;
    if (matrixDateSet.has(dKey)) {
      m.byDateMuse[dKey] = mTotal;
    }
    if (dKey === selectedDate) {
      m.breakdown.museMorning = morning;
      m.breakdown.museNoon = noon;
      m.breakdown.museNight = night;
      m.breakdown.museTotal = mTotal;
      m.dayNote = clip(String(dlog?.note || "").trim(), 140);
    }
  }

  let groupDayAccumTotal = 0;
  let groupDayMuseTotal = 0;
  let activeMemberCountOnDate = 0;

  const publicMembers = memberStates.map((m) => {
    const b = m.breakdown;
    const dayAccumCount =
      b.postCount +
      b.quoteCount +
      b.articleCount +
      b.patternCount +
      b.revisionCount +
      b.corpusCount +
      b.assetCount +
      b.dmCount;
    groupDayAccumTotal += dayAccumCount;
    groupDayMuseTotal += b.museTotal;
    if (dayAccumCount > 0 || b.museTotal > 0) activeMemberCountOnDate += 1;

    const sortedEvents = m.events
      .sort((a, c) => c.ts - a.ts)
      .slice(0, 12)
      .map(({ kind, label, text, timeJst }) => ({ kind, label, text, timeJst }));

    return {
      memberKey: m.memberKey,
      displayName: m.displayName,
      role: m.role,
      isMe: m.isMe,
      joinedAt: m.joinedAt,
      dayAccumCount,
      dayMuseTotal: b.museTotal,
      allTimeAccumCount: m.allTimeAccumCount,
      dayNote: m.dayNote,
      breakdown: b,
      recentItems: sortedEvents,
    };
  });

  const dateMatrix = matrixDates.map((dateKey) => {
    let groupAccum = 0;
    let groupMuse = 0;
    const byMember = {};
    for (const m of memberStates) {
      const accum = m.byDateAccum[dateKey] || 0;
      const muse = m.byDateMuse[dateKey] || 0;
      groupAccum += accum;
      groupMuse += muse;
      byMember[m.memberKey] = { accum, muse };
    }
    return {
      dateKey,
      groupAccum,
      groupMuse,
      byMember,
    };
  });

  return {
    groupId: group?.id || "",
    groupName: group?.name || "グループ",
    selectedDate,
    todayKey,
    memberCount: publicMembers.length,
    activeMemberCountOnDate,
    groupDayAccumTotal,
    groupDayMuseTotal,
    members: publicMembers,
    dateMatrix,
  };
}

/**
 * チーム共有データの公開範囲正規化（"group" = チーム全員に共有 / "private" = 個人限定・非公開下書き）
 */
export function normalizeItemVisibility(rawVisibility = "", fallback = "group") {
  const v = String(rawVisibility || "").trim().toLowerCase();
  if (v === "private" || v === "personal" || v === "only_me") return "private";
  if (v === "group" || v === "team" || v === "shared" || v === "public") return "group";
  return fallback === "private" ? "private" : "group";
}

/**
 * 「国語表現面」×「バズ面」の2軸分析データを安全に正規化する
 */
export function normalizeTwoAxisAnalysis(raw = null) {
  if (!raw || typeof raw !== "object") return null;
  const k = raw.kokugo && typeof raw.kokugo === "object" ? raw.kokugo : {};
  const b = raw.buzz && typeof raw.buzz === "object" ? raw.buzz : {};

  const phrases = Array.isArray(k.effectivePhrases)
    ? k.effectivePhrases.map((p) => clip(String(p || ""), 120)).filter(Boolean).slice(0, 6)
    : [];

  const kokugo = {
    summary: clip(k.summary || "", 400),
    rhythmAndTempo: clip(k.rhythmAndTempo || k.rhythm || "", 500),
    wordChoice: clip(k.wordChoice || k.vocabulary || "", 500),
    sentenceEnding: clip(k.sentenceEnding || k.tone || "", 500),
    effectivePhrases: phrases,
  };

  const buzz = {
    summary: clip(b.summary || "", 400),
    hookMechanism: clip(b.hookMechanism || b.hook || "", 500),
    emotionalArc: clip(b.emotionalArc || b.emotion || "", 500),
    saveShareTrigger: clip(b.saveShareTrigger || b.trigger || "", 500),
    funnelRole: clip(b.funnelRole || b.funnel || "", 240),
  };

  const hasAny =
    kokugo.summary ||
    kokugo.rhythmAndTempo ||
    kokugo.wordChoice ||
    kokugo.sentenceEnding ||
    kokugo.effectivePhrases.length > 0 ||
    buzz.summary ||
    buzz.hookMechanism ||
    buzz.emotionalArc ||
    buzz.saveShareTrigger ||
    buzz.funnelRole;

  if (!hasAny) return null;

  return {
    kokugo,
    buzz,
    analyzedAt: String(raw.analyzedAt || new Date().toISOString()),
    model: clip(raw.model || "", 80),
  };
}

/**
 * グループ参加メンバー配列から、生の ownerToken を外部へ漏らさない安全な名簿マップを構築する
 */
export function buildGroupMemberDirectory(groupMembers = [], requesterOwner = "local") {
  const sorted = [...(Array.isArray(groupMembers) ? groupMembers : [])].sort((a, b) => {
    const aRole = (a.role || "member") === "owner" ? 0 : 1;
    const bRole = (b.role || "member") === "owner" ? 0 : 1;
    if (aRole !== bRole) return aRole - bRole;
    return String(a.joinedAt || a.joined_at || "").localeCompare(String(b.joinedAt || b.joined_at || ""));
  });

  const byToken = new Map();
  const publicRoster = [];
  const tokenSet = new Set();

  sorted.forEach((m, idx) => {
    const token = String(m.ownerToken || m.owner_token || "").trim();
    if (!token || byToken.has(token)) return;
    const memberKey = `m_${idx}`;
    const displayName = String(m.displayName || m.display_name || `メンバー${idx + 1}`).trim() || `メンバー${idx + 1}`;
    const role = m.role || "member";
    const isSelf = token === requesterOwner;
    const entry = {
      memberKey,
      displayName,
      role,
      joinedAt: m.joinedAt || m.joined_at || "",
      isSelf,
    };
    byToken.set(token, entry);
    tokenSet.add(token);
    publicRoster.push(entry);
  });

  return { byToken, publicRoster, tokenSet };
}

/**
 * 個人／グループの閲覧権限と「個人限定（非公開下書き）」設定を判定する
 */
export function canViewScopedRecord(record, opts = {}) {
  if (!record || typeof record !== "object") return false;
  const requesterOwner = opts.requesterOwner || opts.ownerToken || "local";
  const publicMode = opts.publicMode !== undefined ? Boolean(opts.publicMode) : Boolean(opts.ownerToken);
  const activeGroupId = String(opts.activeGroupId || "").trim();
  const dir = opts.memberDir || opts.memberDirectory || null;
  const memberTokenSet = opts.memberTokenSet || dir?.tokenSet || null;

  const recOwner = String(record.ownerToken || "").trim();
  if (recOwner === "public_seed") return true;

  const isMine = !publicMode
    ? !recOwner || recOwner === "local" || recOwner === requesterOwner
    : recOwner === requesterOwner;
  if (isMine) return true;

  // 他メンバーの「個人限定（非公開下書き）」は絶対に表示しない
  if (normalizeItemVisibility(record.visibility, "group") === "private") {
    return false;
  }

  const recGroup = String(record.groupId || "").trim();
  if (activeGroupId) {
    if (recGroup === activeGroupId) return true;
    if (!recGroup && memberTokenSet instanceof Set && memberTokenSet.has(recOwner)) {
      return true;
    }
    return false;
  }

  if (!publicMode && !recGroup) return true;
  return false;
}

/**
 * クライアント返却用に作成者表示名・memberKey・isMine・visibility を付与し、他者の生 ownerToken を秘匿する
 */
export function decorateSharedRecordForClient(record, opts = {}) {
  if (!record || typeof record !== "object") return record;
  const requesterOwner = opts.requesterOwner || opts.ownerToken || "local";
  const publicMode = opts.publicMode !== undefined ? Boolean(opts.publicMode) : Boolean(opts.ownerToken);
  const memberDir = opts.memberDir || opts.memberDirectory || null;
  const fallbackAuthorName = opts.fallbackAuthorName || "";

  const recOwner = String(record.ownerToken || "").trim();
  const isSeed = recOwner === "public_seed";
  const isMine =
    !isSeed &&
    (!publicMode ? !recOwner || recOwner === "local" || recOwner === requesterOwner : recOwner === requesterOwner);

  const memberEntry = memberDir?.byToken instanceof Map ? memberDir.byToken.get(recOwner) : null;
  const authorName = isSeed
    ? "公式テンプレ"
    : memberEntry?.displayName ||
      String(record.authorName || record.characterName || fallbackAuthorName || (isMine ? "自分" : "チームメンバー")).trim();
  const memberKey = isSeed ? "seed" : memberEntry?.memberKey || (isMine ? "self" : "member");
  const visibility = normalizeItemVisibility(record.visibility, "group");

  const out = {
    ...record,
    visibility,
    authorName,
    memberKey,
    isMine,
  };
  if (!isMine && !isSeed) {
    out.ownerToken = "group_shared";
  }
  return out;
}
