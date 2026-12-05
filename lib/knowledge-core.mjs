export const MODULE_JA_NAMES = {
  analysis: "現状分析・要素分解",
  cta: "行動誘導（CTA）",
  customer: "読者・ターゲット設定",
  desire: "欲しくなる理由づくり",
  education: "教育・納得の順序",
  ending: "締め方・余韻",
  hook: "1行目フック・興味づけ",
  incentive: "特典・受け取る理由",
  launch: "企画・ローンチ構成",
  line: "LINE・個別導線",
  logic: "論理・説得の組み立て",
  metaphor: "比喩・たとえ話",
  naming: "ネーミング・言葉の定義",
  objection: "迷い・反論の先回り",
  plain_language: "わかりやすい具体表現",
  position: "立ち位置・スタンス",
  price: "価格・価値の見せ方",
  problem: "悩み・痛みの場面描写",
  proof: "実績・根拠の示し方",
  quality: "推敲・品質チェック",
  read_reason: "今読む理由づくり",
  research: "リサーチ・材料集め",
  retention: "継続接触・リピート",
  sequence: "複数投稿の流れ",
  story: "ストーリー・実体験",
  visual: "図解・視覚の見せ方",
  word: "強い単語への言い換え",
};

export const LEXICON_JA_NAMES = {
  cta: "行動を促す言葉",
  curiosity: "続きが気になる言葉",
  desire: "欲求を刺激する言葉",
  effort: "手軽さ・負荷軽減の言葉",
  everyday: "日常のリアルな言葉",
  impact: "インパクトを作る言葉",
  logic: "納得感を作る接続・論理語",
  loss: "損・痛みを表す言葉",
  objection: "反論・疑問を受け止める言葉",
  speed: "スピード・即効性の言葉",
  subjects: "呼びかけ・対象の言葉",
  technical: "仕組み・具体化の言葉",
};

export function parseKnowledgeRawFiles({
  baseRulesRaw,
  routingRaw,
  techniquesRaw,
  lexiconRaw,
  micRaw,
  templateRaw,
}) {
  const routing = typeof routingRaw === "string" ? JSON.parse(routingRaw) : routingRaw;
  const techniqueModules = parseTechniqueMarkdown(techniquesRaw);
  const lexiconCategories = parseLexiconMarkdown(lexiconRaw);
  const micCases = parseMicCases(micRaw);

  return {
    baseRules: String(baseRulesRaw || "").trim(),
    routing,
    techniqueModules,
    lexiconCategories,
    micCases,
    micRaw: String(micRaw || "").trim(),
    requestTemplate: String(templateRaw || "").trim(),
    stats: {
      routeCount: routing.routes?.length || 0,
      techniqueModuleCount: Object.keys(techniqueModules).length,
      techniqueItemCount: Object.values(techniqueModules).reduce((sum, m) => sum + m.items.length, 0),
      lexiconCategoryCount: Object.keys(lexiconCategories).length,
      lexiconItemCount: Object.values(lexiconCategories).reduce((sum, c) => sum + c.items.length, 0),
      micCaseCount: micCases.length,
    },
  };
}

export function buildPublicKnowledgeView(kb) {
  return {
    stats: kb.stats,
    routes: kb.routing.routes,
    techniqueModules: Object.values(kb.techniqueModules).map((m) => ({
      key: m.id,
      title: m.title,
      count: m.items.length,
      items: m.items.map((it) => ({
        title: it.title,
        summary: it.cleanSummary,
        formula: it.cleanFormula,
        example: it.cleanExample,
      })),
    })),
    lexiconCategories: Object.values(kb.lexiconCategories).map((c) => ({
      key: c.id,
      title: c.title,
      count: c.items.length,
      words: c.items.map((it) => it.title),
    })),
    micCases: kb.micCases.map((m) => ({
      title: m.title,
      summary: m.summary,
      phrases: m.phrases,
    })),
  };
}

function parseTechniqueMarkdown(raw) {
  const sections = {};
  const headerRegex = /^MODULE:\s*([a-zA-Z0-9_-]+)\.md\s*$/gm;
  const matches = [...raw.matchAll(headerRegex)];

  for (let i = 0; i < matches.length; i += 1) {
    const match = matches[i];
    const key = match[1];
    const start = match.index + match[0].length;
    const end = i + 1 < matches.length ? matches[i + 1].index : raw.length;
    const body = raw
      .slice(start, end)
      .replace(/\n────────\s*$/g, "")
      .trim();

    const itemRegex = /^(V2-T-\d+)\s+(.+)$/gm;
    const itemMatches = [...body.matchAll(itemRegex)];
    const items = [];

    for (let j = 0; j < itemMatches.length; j += 1) {
      const im = itemMatches[j];
      const iStart = im.index;
      const iEnd = j + 1 < itemMatches.length ? itemMatches[j + 1].index : body.length;
      const rawBlock = body.slice(iStart, iEnd).trim();

      const patternMatch = /^応用の型：(.+)$/m.exec(rawBlock);
      const pointMatch = /^編集分析：(.+)$/m.exec(rawBlock);
      const quoteMatch = /^原文抜粋：(.+)$/m.exec(rawBlock);
      const cautionMatch = /^適用時の確認：(.+)$/m.exec(rawBlock);

      items.push({
        id: im[1],
        title: im[2].trim(),
        block: rawBlock,
        cleanSummary: pointMatch ? pointMatch[1].trim() : "",
        cleanFormula: patternMatch ? patternMatch[1].trim() : "",
        cleanExample: quoteMatch ? quoteMatch[1].trim() : "",
        cleanCaution: cautionMatch ? cautionMatch[1].trim() : "",
      });
    }

    sections[key] = {
      id: key,
      title: MODULE_JA_NAMES[key] || key,
      body,
      items,
    };
  }

  return sections;
}

function parseLexiconMarkdown(raw) {
  const sections = {};
  const headerRegex = /^CATEGORY:\s*([a-zA-Z0-9_-]+)\.md\s*$/gm;
  const matches = [...raw.matchAll(headerRegex)];

  for (let i = 0; i < matches.length; i += 1) {
    const match = matches[i];
    const key = match[1];
    const start = match.index + match[0].length;
    const end = i + 1 < matches.length ? matches[i + 1].index : raw.length;
    const body = raw
      .slice(start, end)
      .replace(/\n────────\s*$/g, "")
      .trim();

    const itemRegex = /^(V2-LX-\d+)\s+(.+)$/gm;
    const itemMatches = [...body.matchAll(itemRegex)];
    const items = [];

    for (let j = 0; j < itemMatches.length; j += 1) {
      const im = itemMatches[j];
      const iStart = im.index;
      const iEnd = j + 1 < itemMatches.length ? itemMatches[j + 1].index : body.length;
      const rawBlock = body.slice(iStart, iEnd).trim();
      const usageMatch = /^用途の解釈：(.+)$/m.exec(rawBlock);

      items.push({
        id: im[1],
        title: im[2].trim(),
        usage: usageMatch ? usageMatch[1].trim() : "",
        block: rawBlock,
      });
    }

    sections[key] = {
      id: key,
      title: LEXICON_JA_NAMES[key] || key,
      body,
      items,
    };
  }

  return sections;
}

function parseMicCases(raw) {
  const regex = /^(MIC-\d+)\s+(.+)$/gm;
  const matches = [...raw.matchAll(regex)];
  const cases = [];

  for (let i = 0; i < matches.length; i += 1) {
    const match = matches[i];
    const start = match.index;
    const end = i + 1 < matches.length ? matches[i + 1].index : raw.length;
    const rawBlock = raw.slice(start, end).trim();

    const lines = rawBlock
      .split(/\r?\n/)
      .slice(1)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("出典：") && !/^引用片\d+$/.test(l));

    const phrases = [...rawBlock.matchAll(/^引用片\d+\n(.+)\n働き：(.+)$/gm)].map((m) => ({
      phrase: m[1].trim(),
      role: m[2].trim(),
    }));

    cases.push({
      id: match[1],
      title: match[2].trim(),
      summary: lines[0] || "",
      phrases,
      block: rawBlock,
    });
  }
  return cases;
}

export function selectRoutedKnowledge(kb, routeId, queryText = "", options = {}) {
  const maxTechniques = options.maxTechniques || 6;
  const maxLexiconPerCategory = options.maxLexiconPerCategory || 16;
  const maxMic = options.maxMic ?? 2;
  const includeMic = options.includeMic !== false && maxMic > 0;
  const jitterScale = options.deterministic ? 0 : 1.85;

  const route =
    kb.routing.routes.find((r) => r.id === routeId) ||
    kb.routing.routes.find((r) => r.id === "attention") ||
    kb.routing.routes[0];

  const queryTokens = tokenize(queryText);

  const candidateTechniques = [];
  for (const modName of route.technique_modules || []) {
    const mod = kb.techniqueModules[modName];
    if (!mod) continue;
    for (const item of mod.items) {
      const baseScore = scoreText(item.block || `${item.title} ${item.cleanSummary} ${item.cleanFormula}`, queryTokens);
      const score = baseScore + Math.random() * jitterScale;
      candidateTechniques.push({ module: mod.title, ...item, baseScore, score });
    }
  }

  const selectedTechniques = [];
  const usedIds = new Set();
  for (const modName of route.technique_modules || []) {
    const modTitle = kb.techniqueModules[modName]?.title || modName;
    const perMod = candidateTechniques
      .filter((t) => t.module === modTitle)
      .sort((a, b) => b.score - a.score)
      .slice(0, 2);
    for (const item of perMod) {
      if (!usedIds.has(item.id) && selectedTechniques.length < maxTechniques) {
        usedIds.add(item.id);
        selectedTechniques.push(item);
      }
    }
  }
  const rest = candidateTechniques
    .filter((t) => !usedIds.has(t.id))
    .sort((a, b) => b.score - a.score);
  for (const item of rest) {
    if (selectedTechniques.length >= maxTechniques) break;
    usedIds.add(item.id);
    selectedTechniques.push(item);
  }

  const selectedLexicon = [];
  for (const catName of route.lexicon_modules || []) {
    const cat = kb.lexiconCategories[catName];
    if (!cat) continue;
    const words = [...cat.items]
      .map((item) => ({
        item,
        score:
          scoreText(`${item.title} ${item.usage || ""}`, queryTokens) +
          (options.deterministic ? 0 : Math.random() * 2.4),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, maxLexiconPerCategory)
      .map((x) => x.item.title);
    selectedLexicon.push({
      category: catName,
      title: cat.title,
      words,
    });
  }

  const selectedMic = includeMic
    ? [...kb.micCases]
        .map((c) => ({
          ...c,
          score:
            scoreText(c.block || `${c.title} ${c.summary}`, queryTokens) +
            (options.deterministic ? 0 : Math.random() * 1.9),
        }))
        .sort((a, b) => b.score - a.score)
        .slice(0, maxMic)
    : [];

  return {
    route,
    selectedTechniques,
    selectedLexicon,
    selectedMic,
  };
}

/**
 * モード（post/voice/remodel/article）と今回のテーマに合わせて、
 * 余計な長文や無関係な「リプ用メモ」を混ぜずに最適な過去作・学習メモだけを選出する
 */
export function selectRelevantMemory({
  posts = [],
  revisions = [],
  characterId = "",
  mode = "post",
  queryText = "",
  deterministic = false,
}) {
  const isArticle = mode === "article";
  const targetMedia = isArticle ? "article" : "post";
  const queryTokens = tokenize(queryText);
  const jitter = () => (deterministic ? 0 : Math.random() * 1.6);

  const charPosts = posts.filter((p) => p.characterId === characterId);
  const sameMediaBuzz = charPosts.filter((p) => (p.mediaType || "post") === targetMedia && p.outcome === "buzz");
  const buzzCandidates = sameMediaBuzz.length ? sameMediaBuzz : charPosts.filter((p) => p.outcome === "buzz");
  const buzzPosts = [...buzzCandidates]
    .map((p, idx) => ({
      post: p,
      score:
        scoreText(`${p.title || ""} ${p.subType || ""} ${p.memo || ""} ${String(p.content || "").slice(0, 140)}`, queryTokens) -
        Math.min(0.8, idx * 0.05) +
        jitter(),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, isArticle ? 2 : 3)
    .map((x) => x.post);

  const flopPosts = charPosts.filter((p) => p.outcome === "flop").slice(0, 2);

  const allowedScopes = isArticle
    ? ["記事", "article", "共通", "common"]
    : ["ポスト", "post", "引用リポスト", "quote", "共通", "common"];
  const charRevs = revisions.filter((r) => !r.characterId || r.characterId === characterId);
  const scopedRevs = charRevs.filter((r) => {
    const scope = String(r.targetScope || "共通").trim();
    if (scope === "リプ" || scope === "reply" || scope === "DM" || scope === "dm") return false;
    return allowedScopes.includes(scope);
  });
  const revPool = scopedRevs.length ? scopedRevs : charRevs.filter((r) => r.targetScope !== "リプ" && r.targetScope !== "reply");
  const selectedRevs = [...revPool]
    .map((r, idx) => ({
      rev: r,
      score:
        scoreText(`${r.title || ""} ${(r.tags || []).join(" ")} ${r.before || ""} ${r.after || ""} ${r.reason || ""}`, queryTokens) +
        (idx < 4 ? 1.2 : 0) +
        jitter() * 0.75,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map((x) => x.rev);

  return {
    buzzPosts,
    flopPosts,
    revisions: selectedRevs,
  };
}

const JA_STOP_TOKENS = new Set([
  "これ", "それ", "あれ", "この", "その", "ため", "こと", "もの", "よう",
  "さん", "ます", "です", "する", "いる", "ある", "ない", "なる", "れる",
  "から", "まで", "だけ", "とか", "など", "という", "として", "について",
]);

export function tokenize(text) {
  if (!text) return [];
  const clean = String(text)
    .toLowerCase()
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/[「」『』（）()【】\[\]、。,.!?！？・:：;；\n\r\t]/g, " ");

  const out = [];
  const seen = new Set();
  const pushTok = (tok) => {
    const t = String(tok || "").trim();
    if (t.length < 2 || JA_STOP_TOKENS.has(t) || seen.has(t)) return;
    seen.add(t);
    out.push(t);
  };

  const chunks = clean.match(/[一-龥々〆ヵヶ]{2,8}|[ァ-ヶー]{2,12}|[a-z0-9]{2,18}|\d+[万億%％件名本円歳年ヶ月日]+/g) || [];
  for (const ch of chunks) {
    pushTok(ch);
    if (/^[一-龥々]{4,8}$/.test(ch)) {
      for (let i = 0; i <= ch.length - 2; i += 2) {
        pushTok(ch.slice(i, i + 2));
      }
    }
  }

  const mixed = clean.match(/[一-龥々][ぁ-ん]{1,3}|[ぁ-ん]{3,6}/g) || [];
  for (const m of mixed) pushTok(m);

  for (const ws of clean.split(/\s+/)) {
    if (ws.length >= 2 && ws.length <= 12) pushTok(ws);
  }

  return out.slice(0, 42);
}

function scoreText(text, tokens) {
  if (!tokens.length || !text) return 0;
  const lower = String(text).toLowerCase();
  let score = 0;
  for (const token of tokens) {
    if (lower.includes(token)) {
      score += token.length >= 3 ? 2.6 : 1.6;
    }
  }
  return score;
}
