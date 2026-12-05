const MODULE_JA_NAMES = {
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

const LEXICON_JA_NAMES = {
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

function parseKnowledgeRawFiles({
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

function buildPublicKnowledgeView(kb) {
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

function selectRoutedKnowledge(kb, routeId, queryText = "", options = {}) {
  const maxTechniques = options.maxTechniques || 12;
  const maxLexiconPerCategory = options.maxLexiconPerCategory || 28;
  const includeMic = options.includeMic !== false;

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
      const score = scoreText(item.block, queryTokens);
      candidateTechniques.push({ module: mod.title, ...item, score });
    }
  }

  const selectedTechniques = [];
  const usedIds = new Set();
  for (const modName of route.technique_modules || []) {
    const modTitle = kb.techniqueModules[modName]?.title || modName;
    const perMod = candidateTechniques
      .filter((t) => t.module === modTitle)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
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
    const words = cat.items.slice(0, maxLexiconPerCategory).map((item) => item.title);
    selectedLexicon.push({
      category: catName,
      title: cat.title,
      words,
    });
  }

  const selectedMic = includeMic
    ? [...kb.micCases]
        .map((c) => ({ ...c, score: scoreText(c.block, queryTokens) }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)
    : [];

  return {
    route,
    selectedTechniques,
    selectedLexicon,
    selectedMic,
  };
}

function tokenize(text) {
  if (!text) return [];
  return String(text)
    .toLowerCase()
    .replace(/[「」『』（）()【】\[\]、。,.!?！？\n\r\t]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2)
    .slice(0, 30);
}

function scoreText(text, tokens) {
  if (!tokens.length) return 0;
  const lower = text.toLowerCase();
  let score = 0;
  for (const token of tokens) {
    if (lower.includes(token)) score += 2;
  }
  return score;
}

const DEFAULT_GEMINI_MODEL = "gemini-4-carbon";
const DEFAULT_IMAGE_PROVIDER = "gemini";
const DEFAULT_GEMINI_IMAGE_MODEL = "gemini-3-pro-image";
const DEFAULT_OPENAI_IMAGE_MODEL = "gpt-image-2";

function normalizeGeminiModelId(raw) {
  const cleaned = String(raw || "")
    .trim()
    .replace(/^models\//i, "")
    .replace(/\s*\((?:high|medium|low)\)\s*$/i, "")
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-");
  return cleaned || DEFAULT_GEMINI_MODEL;
}

function normalizeAudioMimeType(mime) {
  const base = String(mime || "audio/webm").split(";")[0].trim().toLowerCase();
  if (base === "audio/x-m4a" || base === "audio/m4a") return "audio/mp4";
  if (base === "audio/mp3") return "audio/mpeg";
  return base || "audio/webm";
}

function parseImageDataUrl(rawUrl) {
  const match = /^data:(image\/[a-zA-Z0-9.+-]+)(?:;[^,]*)?;base64,([\s\S]+)$/i.exec(String(rawUrl || "").trim());
  if (!match) return null;
  return {
    mimeType: match[1].toLowerCase(),
    data: match[2].replace(/\s+/g, ""),
  };
}

function base64ToUint8Array(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function arrayBufferToBase64(buf) {
  const bytes = new Uint8Array(buf);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function buildGenerationPrompt({
  mode,
  character,
  memory,
  routed,
  sharedPatterns,
  selectedPatterns = [],
  input,
}) {
  const isArticle = mode === "article";
  const targetType = isArticle ? "article" : "post";
  const batchCount = isArticle ? 1 : Math.min(5, Math.max(1, Number(input.batchCount) || 1));
  const includeDerivativePosts = isArticle && input.includeDerivativePosts !== false;

  const systemLines = [
    "あなたは複数アカウント・クライアント運用のための専属ライティングAIエンジンです。",
    "『人間が毎回1本ずつ指示して型を整理する労働』をゼロにするため、以下の3層データと骨格・リズム指定に従い、即戦力の完成原稿と『次回以降も選べる抽象化バズ型（extractedPatterns）』を同時に出力してください。",
    "",
    "【絶対ルール】",
    "1. 出典内の他人の実績や、確認できない数字・経歴・体験を絶対に捏造・転用しない。",
    "2. キャラクターの『使える事実・実績』と、今回の入力に含まれる事実だけを使う。未確認の事実が必要なら『事実確認が必要』欄に明記する。",
    "3. キャラクターのNGワード・禁止事項を絶対に混ぜない。",
    "4. 技法モジュールは『全部盛り』にせず、各原稿ごとに明確な主型・骨格・改行リズムを適用する。",
    "5. AI臭い三連並列、体言止めの縦積み、抽象語の連呼（「本質」「設計」「価値提供」など）を避け、読者が見たことのある場面・動作・具体語で書く。",
    "6. 必ず指定されたJSON形式のみを返す（マークダウンのコードフェンスや前置きは不要）。",
  ];

  const charBlock = [
    `## ② キャラクター層（今回の書き手）`,
    `- 名前: ${character.name} (${character.handle || "ID未設定"})`,
    `- 一人称: ${character.firstPerson || "私"}`,
    `- 口調・文体: ${character.tone}`,
    `- 思想・スタンス: ${character.ideology}`,
    `- 使える確認済み事実・実績:\n${character.verifiedFacts || "（指定なし。捏造禁止）"}`,
    `- NGワード・避ける表現:\n${character.ngWords || "（指定なし）"}`,
    `- 固定ルール:\n${character.fixedRules || "（指定なし）"}`,
  ];
  if (character.sampleWriting) {
    charBlock.push(`- 本人の代表的な実文サンプル（語尾・改行の呼吸の基準）:\n${character.sampleWriting}`);
  }
  if (isArticle) {
    charBlock.push(
      `- 記事用図解・画像生成の標準仕様:\n${character.imageStyleRule || "手書きノートまとめ（グラレコ風）、2枚構成、不要な章番号を入れない"}`
    );
  }

  const memoryBlock = ["## ③ このキャラクターの蓄積メモリ（使うほど精度が上がる層）"];
  if (memory.buzzPosts.length) {
    memoryBlock.push("### バズった・手本にする過去ポスト");
    for (const p of memory.buzzPosts) {
      memoryBlock.push(
        `- [${p.category || p.subType || "ポスト"} / ${p.impressions || 0}imp / ${p.likes || 0}いいね] ${String(p.content || "").replace(/\n/g, " / ")}${p.memo ? ` (メモ: ${p.memo})` : ""}`
      );
    }
  }
  if (memory.flopPosts.length) {
    memoryBlock.push("### 伸びなかった過去ポスト（この傾向・文体は避ける）");
    for (const p of memory.flopPosts) {
      memoryBlock.push(
        `- [${p.category || p.subType || "ポスト"} / ${p.impressions || 0}imp] ${String(p.content || "").replace(/\n/g, " / ")}${p.memo ? ` (反省: ${p.memo})` : ""}`
      );
    }
  }
  if (memory.revisions.length) {
    memoryBlock.push("### 蓄積された学習メモ・修正ルール（過去の指摘を必ず先回りして守る）");
    for (const r of memory.revisions) {
      if (r.before) {
        memoryBlock.push(
          `- [${r.memoType || "修正"}] NG例: ${String(r.before).replace(/\n/g, " / ")} → 採用表現: ${String(r.after).replace(/\n/g, " / ")}${r.reason ? ` (${r.reason})` : ""}`
        );
      } else {
        memoryBlock.push(
          `- [${r.memoType || "ルール"}] ${r.title ? `${r.title}: ` : ""}${String(r.after).replace(/\n/g, " / ")}${r.reason ? ` (${r.reason})` : ""}`
        );
      }
    }
  }

  const relevantPool = (sharedPatterns || []).filter((p) => p.targetType === targetType);
  const postPool = (sharedPatterns || []).filter((p) => p.targetType === "post");

  const knowledgeBlock = [
    `## ① 共通ノウハウ層（自動ルーティング結果）`,
    `- 選択ルート: ${routed.route.id}（目的: ${routed.route.goal}）`,
    `- ルート指針: ${routed.route.selection_note}`,
    "",
    `### 抽出された技法モジュール`,
    ...routed.selectedTechniques.map((t) => `[${t.module}] ${t.block}`),
    "",
    `### 機能別語彙辞書（文脈に刺さる時だけ採用）`,
    ...routed.selectedLexicon.map((l) => `- ${l.category}（${l.title}）: ${l.words.join(" / ")}`),
  ];

  if (routed.selectedMic.length) {
    knowledgeBlock.push("", "### 原文精読・ミクロ分析（語順と呼吸の参考）");
    for (const m of routed.selectedMic) {
      knowledgeBlock.push(m.block);
    }
  }

  if (selectedPatterns.length) {
    knowledgeBlock.push("", "### ★今回ユーザーが指名した『骨格・リズムの型』（最優先でこの骨格とリズムを使って執筆すること）");
    for (const pat of selectedPatterns) {
      knowledgeBlock.push(
        `- 型名: ${pat.title}\n  1行目見本: ${pat.firstLine || ""}\n  フック法則: ${pat.hookFormula}\n  改行・呼吸リズム: ${pat.rhythmRule || ""}\n  構造: ${pat.structure}\n  テンプレ: ${pat.template}`
      );
    }
  } else if (relevantPool.length) {
    knowledgeBlock.push("", "### 蓄積された『骨格・リズムの型』候補（ここから相性の良い型を選ぶか、技法モジュールから新しい型を組む）");
    for (const pat of relevantPool.slice(0, 6)) {
      knowledgeBlock.push(
        `- [${pat.id}] ${pat.firstLine || pat.title}（フック: ${pat.hookFormula} ／ リズム: ${pat.rhythmRule || "短文改行"} ／ 構造: ${String(pat.structure || "").replace(/\n/g, " → ")}）`
      );
    }
  }

  const patternSchemaExample = {
    targetType,
    firstLine: "この型の特徴が一目でわかる実際の1行目フレーズ（そのまま一覧に表示される1行目）",
    samplePost: "そのままコピペして使える完成見本ポスト（個人名や固有実績は汎用化したもの）",
    title: "短い補足メモ名（18字以内）",
    hookFormula: "1行目で読者の足を止める仕掛け（1文）",
    rhythmRule: "文の長さ・改行位置・空行の間合い・語尾のリズム規則（1文）",
    structure: "1. ...\n2. ...\n3. ... の骨格ステップ",
    whyItWorked: "なぜこの骨格とリズムが刺さるのか（1〜2文）",
    template: "{変数}を使った穴埋めテンプレート",
  };

  let taskPrompt = "";
  if (mode === "post" || mode === "voice" || mode === "remodel") {
    const batchInstruction =
      batchCount > 1
        ? [
            `【一括量産モード：${batchCount}本同時執筆】`,
            `1回ずつ生成し直す労働をなくすため、今回の1つの入力ネタから、**互いに異なるバズ骨格・切り口・リズムを使った完成ポストを${batchCount}本まとめて** \`drafts\` 配列に出力してください。`,
            selectedPatterns.length
              ? `指名された型（${selectedPatterns.map((p) => p.firstLine || p.title).join(" / ")}）を優先的に各案へ割り当て、足りない分は他の蓄積型または新規の強い骨格を使ってください。`
              : `1本ごとに違うバズ型（例：前提否定型、主客反転型、労働認定→資産転換型、時間落差型、痛みの場面切り取り型など）を使い分け、どれか1本ではなく全部そのまま投稿できる品質にしてください。`,
          ].join("\n")
        : "完成度の高い本命ポストと別切り口の案を作成し、今回適用・発見した再利用可能な骨格とリズムを `extractedPatterns` に出力してください。";

    const modeSpecificLines = [];
    if (mode === "voice") {
      modeSpecificLines.push(
        "添付された音声（および補足メモ）から書き手の本音・熱量・具体エピソードを正確に拾い、投稿できる完成ポストに仕立ててください。",
        input.transcriptText ? `- 入力テキスト／補足メモ:\n${input.transcriptText}` : "- 添付音声を正確に文字起こししてから構成してください。"
      );
    } else if (mode === "remodel") {
      if (input.referencePost && String(input.referencePost).trim()) {
        modeSpecificLines.push(
          "以下の『参考バズ投稿』から骨格（フックの型・文長と改行のリズム・心理導線）だけを抽出し、元の表現の丸パクリや他人実績の転用を一切せず、『今回の新しいネタ』×『今回のキャラクター』で完全新作ポストを作ってください。",
          `### 参考バズ投稿（骨格とリズムの抽出元）\n${input.referencePost}`
        );
      } else {
        modeSpecificLines.push("指名された蓄積バズ型の骨格とリズムを使い、『今回の新しいネタ』×『今回のキャラクター』で完全新作ポストを作ってください。");
      }
      modeSpecificLines.push(`### 今回の新しい内容・ネタ\n${input.newTopic || input.draft || ""}`);
    } else {
      modeSpecificLines.push(`- 原稿・メモ・テーマ:\n${input.draft || ""}`);
    }

    taskPrompt = [
      `## 今回の制作依頼（${mode === "voice" ? "音声丸投げ" : mode === "remodel" ? "バズ型変換" : "ポスト作成"} ／ 出力本数: ${batchCount}本）`,
      ...modeSpecificLines,
      `- 相手と場面: ${input.audienceScene || "未指定（内容から自然な読者場面を推論）"}`,
      `- 今回使える追加事実: ${input.extraFacts || "キャラクターの基本実績のみ使用"}`,
      `- 読後の行動（CTA）: ${input.cta || "自然な保存・共感・興味残し"}`,
      `- 文字数・形式制約: ${input.constraints || "140〜380字目安、1行目で断言、作業メモは混ぜない"}`,
      "",
      batchInstruction,
      "",
      "【重要：型の自動ストック】",
      "今回使った（または参考投稿から抽出した）汎用的な『骨格・リズムの型』を `extractedPatterns` 配列に1〜3件必ず出力してください（個人名や個別実績は `{変数}` や一般表現に置き換え、誰でも次回ワンクリックで選べる形にする）。",
      "",
      "以下のJSONスキーマのみで返答してください:",
      JSON.stringify(
        {
          ...(mode === "voice"
            ? {
                transcript: "音声の文字起こし全文（テキスト入力時は要点整理）",
                coreMessage: "喋りの中から抽出した一番刺さる核メッセージ（1文）",
              }
            : {}),
          chosenMainPattern: "1本目に採用した主型名",
          usedTechniqueIds: ["V2-T-xxx"],
          hooks: ["1本目の冒頭フック差し替え案1", "差し替え案2", "差し替え案3"],
          mainDraft: "1本目の完成ポスト本文（コピペ用・作業メモなし）",
          altDraft: "切り口や長さを変えた別案1本",
          drafts: [
            {
              patternTitle: "この案で使ったバズ型・骨格名",
              rhythmNote: "適用した改行・テンポの特徴（短く）",
              hookAlternatives: ["冒頭差し替え案A", "冒頭差し替え案B"],
              content: "そのまま投稿できる完成ポスト本文（batchCount件分をこの配列に入れる）",
            },
          ],
          extractedPatterns: [patternSchemaExample],
          factCheckWarnings: ["事実確認が必要な箇所（なければ空配列）"],
          rationale: "どの骨格・リズムをどう適用したかの解説（2〜3行）",
        },
        null,
        2
      ),
    ].join("\n");
  } else if (isArticle) {
    const imageCount = Math.min(4, Math.max(1, Number(input.imageCount) || 3));
    taskPrompt = [
      "## 今回の制作依頼（記事一括制作 ＋ 図解プロンプト ＋ 派生𝕏ポスト同時生成）",
      "𝕏記事またはnote記事としてそのまま公開できる完成記事を執筆し、同時に画像生成用の図解プロンプト、" +
        (includeDerivativePosts ? "さらにこの記事から派生させた集客・告知用𝕏ポスト3本（それぞれ異なるバズ型を使用）を1回でまとめて作成してください。" : "を作成してください。"),
      input.referenceArticle && String(input.referenceArticle).trim()
        ? `\n### 骨格・リズムを借りる参考記事／構成見本（内容や他人実績は転用せず、見出し運びと改行リズムだけ抽出する）\n${input.referenceArticle}\n`
        : "",
      `- 記事のテーマ・素材メモ:\n${input.topic || ""}`,
      `- ターゲット読者と悩み: ${input.audienceScene || "未指定（テーマから設定）"}`,
      `- 媒体・長さ目安: ${input.articleFormat || "𝕏記事（2,500〜3,500字、スマホで読みやすい改行）"}`,
      `- 読後の行動（CTA）: ${input.cta || "キャラクターの固定導線に自然に接続"}`,
      `- 必要な図解枚数: ${imageCount}枚（1枚目はサムネイル、2枚目以降は本文中の図解）`,
      includeDerivativePosts && postPool.length
        ? `- 派生ポストに使える蓄積バズ型候補: ${postPool.slice(0, 4).map((p) => p.firstLine || p.title).join(" / ")}`
        : "",
      "",
      "【画像プロンプトのルール】",
      "- キャラクターの画像スタイル仕様を忠実に反映すること。",
      Array.isArray(input.referenceImageDataUrls) && input.referenceImageDataUrls.length
        ? "- 添付された『真似したい参考画像』のレイアウト・配色・手書き/図解テイスト・情報密度を観察し、そのデザイン雰囲気を再現できる具体的な画像プロンプトにすること（参考画像内の古い文字は写さず今回の記事内容に置き換える）。"
        : "",
      "- 日本語の図解テキストは短く視認性の高い見出し・キーワードに絞り、詰め込みすぎないこと。",
      "",
      "【重要：記事骨格の自動ストック】",
      "今回の記事で採用（または参考記事から抽出）した『記事の骨格・リズムの型』を `extractedPatterns`（`targetType: \"article\"`）に最低1件必ず含めてください。",
      "",
      "以下のJSONスキーマのみで返答してください:",
      JSON.stringify(
        {
          titles: ["記事タイトル案1（推奨）", "タイトル案2", "タイトル案3"],
          chosenMainPattern: "採用した記事骨格の名前",
          usedTechniqueIds: ["V2-T-xxx"],
          articleMarkdown: "見出しと本文を含む完成記事Markdown（画像挿入位置に <!-- IMAGE_1 --> 等のマーカーを入れる）",
          imagePrompts: [
            {
              slot: "IMAGE_1",
              role: "サムネイル",
              placement: "記事冒頭",
              size: "1536x1024",
              caption: "画像の説明",
              prompt: "図解画像生成プロンプト",
            },
          ],
          derivativePosts: includeDerivativePosts
            ? [
                {
                  patternTitle: "使ったポストバズ型名",
                  purpose: "記事への誘導フック投稿 / 核心切り出し投稿 / 保存用まとめ投稿",
                  content: "そのまま𝕏に投稿できる完成ポスト本文（3本分）",
                },
              ]
            : [],
          extractedPatterns: [patternSchemaExample],
          factCheckWarnings: ["事実確認が必要な箇所（なければ空配列）"],
          rationale: "記事の骨格・リズムと図解・派生ポストの設計意図",
        },
        null,
        2
      ),
    ].join("\n");
  }

  return {
    systemInstruction: systemLines.join("\n"),
    userPrompt: [charBlock.join("\n"), "", memoryBlock.join("\n"), "", knowledgeBlock.join("\n"), "", taskPrompt].join("\n"),
  };
}

async function callGeminiCore({
  apiKey,
  systemInstruction,
  userPrompt,
  audioBase64 = null,
  audioMimeType = null,
  referenceImages = [],
  model = null,
  temperature = 0.7,
}) {
  const cleanKey = String(apiKey || "").trim();
  if (!cleanKey) {
    throw new Error(
      "ご自身の Gemini APIキー が未設定です。画面右上の「APIキー設定」からご自身のキーを入力してください（Google AI Studioで1分で無料取得できます）。"
    );
  }

  const targetModel = normalizeGeminiModelId(model || DEFAULT_GEMINI_MODEL);
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(targetModel)}:generateContent?key=${encodeURIComponent(cleanKey)}`;

  const parts = [];
  if (audioBase64 && audioMimeType) {
    parts.push({
      inlineData: {
        mimeType: normalizeAudioMimeType(audioMimeType),
        data: audioBase64,
      },
    });
  }
  if (Array.isArray(referenceImages)) {
    for (const img of referenceImages.slice(0, 3)) {
      if (img?.mimeType && img?.data) {
        parts.push({
          inlineData: {
            mimeType: img.mimeType,
            data: img.data,
          },
        });
      }
    }
  }
  parts.push({ text: userPrompt });

  const body = {
    systemInstruction: {
      parts: [{ text: systemInstruction }],
    },
    contents: [
      {
        role: "user",
        parts,
      },
    ],
    generationConfig: {
      temperature,
      responseMimeType: "application/json",
    },
  };

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = payload?.error?.message || `Gemini APIエラー (HTTP ${res.status})`;
    throw new Error(msg);
  }

  const rawText =
    payload?.candidates?.[0]?.content?.parts
      ?.map((p) => p.text || "")
      .join("")
      .trim() || "";

  if (!rawText) {
    throw new Error("Gemini APIから空の応答が返りました。");
  }

  return {
    model: targetModel,
    parsed: safeParseJson(rawText),
    rawText,
    usage: payload?.usageMetadata || null,
  };
}

async function extractPatternsBulkCore({ apiKey, rawText, targetType = "post", memo = "", model = null }) {
  const systemInstruction = [
    "あなたはSNS投稿・記事の骨格とリズムを解剖する構造分析エンジンです。",
    "入力された1件または複数件のバズ投稿（または記事）から、個人の実績や固有の話題を完全に剥がし、誰でも別ネタ・別キャラでワンクリック再利用できる『骨格・リズムの型』を抽出してください。",
  ].join("\n");

  const userPrompt = [
    `## 抽出対象の種別: ${targetType === "article" ? "記事（𝕏記事・note）" : "ポスト（短文〜長文投稿）"}`,
    `## 分析対象テキスト（複数ある場合はそれぞれ別の型として抽出）\n${rawText}`,
    memo ? `\n## 補足メモ\n${memo}` : "",
    "\n以下のJSONスキーマのみで返答してください:",
    JSON.stringify(
      {
        patterns: [
          {
            targetType: targetType === "article" ? "article" : "post",
            firstLine: "元投稿・記事の雰囲気が一目で伝わる1行目フレーズ",
            samplePost: "参考として右プレビューに表示する見本本文（個人情報・固有実績は汎用表現へ置換）",
            title: "短い補足ラベル（18字以内）",
            routeId: "attention / pain_scene / desire / consideration / repeat_reply / save / launch のいずれか",
            hookFormula: "冒頭フックの仕掛け（1文）",
            rhythmRule: "文の長さ・改行・空行の間合い・テンポの特徴（1文）",
            structure: "1. ...\n2. ...\n3. ... の骨格ステップ",
            whyItWorked: "読者の足が止まり反応する理由（1〜2文）",
            template: "{変数}を使った穴埋めテンプレート",
          },
        ],
      },
      null,
      2
    ),
  ].join("\n");

  return callGeminiCore({
    apiKey,
    systemInstruction,
    userPrompt,
    model,
    temperature: 0.35,
  });
}

async function generateGeminiImageCore({
  apiKey,
  prompt,
  regenInstruction = "",
  referenceImages = [],
  size = "1536x1024",
  model = null,
}) {
  const cleanKey = String(apiKey || "").trim();
  if (!cleanKey) {
    throw new Error("ご自身の Gemini APIキー が未設定です。画面右上の「APIキー設定」から入力してください。");
  }

  const aspectMap = {
    "1536x1024": "3:2",
    "1024x1024": "1:1",
    "1024x1536": "2:3",
  };
  const safeSize = aspectMap[size] ? size : "1536x1024";
  const aspectRatio = aspectMap[safeSize];
  const targetModel = normalizeGeminiModelId(model || DEFAULT_GEMINI_IMAGE_MODEL);
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(targetModel)}:generateContent?key=${encodeURIComponent(cleanKey)}`;

  const validRefs = Array.isArray(referenceImages)
    ? referenceImages.filter((r) => r && r.mimeType && r.data).slice(0, 3)
    : [];

  let composedPrompt = String(prompt || "").trim();
  if (validRefs.length > 0) {
    composedPrompt =
      "【お手本・参考画像のスタイル模倣指示】\n" +
      "添付された参考画像のデザインテイスト・構図・配色・余白・手書き/図解の雰囲気を忠実に真似して作成してください（参考画像に書かれている古い文字は写さず、以下の新しい内容で描いてください）。\n\n" +
      composedPrompt;
  }
  if (regenInstruction && String(regenInstruction).trim()) {
    composedPrompt += `\n\n【今回の再生成・修正指定（最優先で反映してください）】\n${String(regenInstruction).trim()}`;
  }

  async function requestGeminiImage(withImageConfig) {
    const userParts = validRefs.map((r) => ({
      inlineData: {
        mimeType: r.mimeType,
        data: r.data,
      },
    }));
    userParts.push({
      text: withImageConfig
        ? composedPrompt
        : `${composedPrompt}\n\n（アスペクト比 ${aspectRatio} の1枚の画像として出力してください）`,
    });

    const body = {
      contents: [
        {
          role: "user",
          parts: userParts,
        },
      ],
      generationConfig: withImageConfig
        ? {
            responseModalities: ["TEXT", "IMAGE"],
            imageConfig: { aspectRatio },
          }
        : {
            responseModalities: ["TEXT", "IMAGE"],
          },
    };
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const payload = await res.json().catch(() => ({}));
    return { res, payload };
  }

  let { res, payload } = await requestGeminiImage(true);
  if (!res.ok && res.status === 400 && JSON.stringify(payload).includes("imageConfig")) {
    ({ res, payload } = await requestGeminiImage(false));
  }

  if (!res.ok) {
    const msg = payload?.error?.message || `Gemini画像生成エラー (HTTP ${res.status})`;
    throw new Error(msg);
  }

  const parts = payload?.candidates?.[0]?.content?.parts || [];
  const imgPart = parts.find((p) => (p.inlineData && p.inlineData.data) || (p.inline_data && p.inline_data.data));
  const inline = imgPart?.inlineData || imgPart?.inline_data;

  if (!inline?.data) {
    const textHint = parts.map((p) => p.text || "").join(" ").trim();
    throw new Error(
      textHint
        ? `画像データが返りませんでした（モデル応答: ${textHint.slice(0, 120)}）`
        : "Gemini画像APIから画像データが返りませんでした。"
    );
  }

  const mime = String(inline.mimeType || inline.mime_type || "image/png").toLowerCase();
  const ext = mime.includes("jpeg") || mime.includes("jpg") ? "jpg" : mime.includes("webp") ? "webp" : "png";
  const id = crypto.randomUUID().slice(0, 8);
  const filename = `${new Date().toISOString().replace(/[:.]/g, "-")}-${id}.${ext}`;

  return {
    id,
    provider: "gemini",
    model: targetModel,
    size: safeSize,
    mime,
    base64: inline.data,
    filename,
    dataUrl: `data:${mime};base64,${inline.data}`,
    createdAt: new Date().toISOString(),
  };
}

async function generateOpenAIImageCore({
  apiKey,
  prompt,
  regenInstruction = "",
  referenceImages = [],
  size = "1536x1024",
  quality = "medium",
  model = null,
}) {
  const cleanKey = String(apiKey || "").trim();
  if (!cleanKey) {
    throw new Error(
      "ご自身の OpenAI APIキー が未設定です。GPT画像を使う場合は右上の「APIキー設定」から入力するか、Gemini画像（GeminiキーのみでOK）に切り替えてください。"
    );
  }

  const allowedSizes = new Set(["1024x1024", "1536x1024", "1024x1536"]);
  const safeSize = allowedSizes.has(size) ? size : "1536x1024";
  const safeQuality = ["low", "medium", "high"].includes(quality) ? quality : "medium";
  const targetModel = String(model || DEFAULT_OPENAI_IMAGE_MODEL).trim() || DEFAULT_OPENAI_IMAGE_MODEL;

  const validRefs = Array.isArray(referenceImages)
    ? referenceImages.filter((r) => r && r.mimeType && r.data).slice(0, 2)
    : [];

  let composedPrompt = String(prompt || "").trim();
  if (validRefs.length > 0) {
    composedPrompt =
      "添付した参考画像のレイアウト・配色・デザインテイストをお手本にして（文字内容は今回の指定に置き換えて）、以下の図解を生成してください:\n\n" +
      composedPrompt;
  }
  if (regenInstruction && String(regenInstruction).trim()) {
    composedPrompt += `\n\n【今回の再生成・修正指定（最優先）】\n${String(regenInstruction).trim()}`;
  }

  let res;
  if (validRefs.length > 0 && typeof FormData !== "undefined" && typeof Blob !== "undefined") {
    const fd = new FormData();
    fd.append("model", targetModel);
    fd.append("prompt", composedPrompt);
    fd.append("size", safeSize);
    fd.append("quality", safeQuality);
    validRefs.forEach((ref, i) => {
      const ext = ref.mimeType.includes("jpeg") ? "jpg" : "png";
      fd.append("image[]", new Blob([base64ToUint8Array(ref.data)], { type: ref.mimeType }), `ref_${i}.${ext}`);
    });
    res = await fetch("https://api.openai.com/v1/images/edits", {
      method: "POST",
      headers: { Authorization: `Bearer ${cleanKey}` },
      body: fd,
    });
    if (!res.ok && res.status === 400) {
      // モデルが edits 未対応の場合は通常の generations に自動フォールバック
      res = await fetch("https://api.openai.com/v1/images/generations", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${cleanKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: targetModel,
          prompt: composedPrompt,
          size: safeSize,
          quality: safeQuality,
          output_format: "png",
          background: "opaque",
        }),
      });
    }
  } else {
    res = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cleanKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: targetModel,
        prompt: composedPrompt,
        size: safeSize,
        quality: safeQuality,
        output_format: "png",
        background: "opaque",
      }),
    });
  }

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = payload?.error?.message || `OpenAI画像APIエラー (HTTP ${res.status})`;
    throw new Error(msg);
  }

  const item = payload?.data?.[0];
  let b64 = item?.b64_json || null;
  if (!b64 && item?.url) {
    const imgRes = await fetch(item.url);
    b64 = arrayBufferToBase64(await imgRes.arrayBuffer());
  }
  if (!b64) {
    throw new Error("OpenAI画像APIから画像データが返りませんでした。");
  }

  const id = crypto.randomUUID().slice(0, 8);
  const filename = `${new Date().toISOString().replace(/[:.]/g, "-")}-${id}.png`;

  return {
    id,
    provider: "openai",
    model: targetModel,
    size: safeSize,
    quality: safeQuality,
    mime: "image/png",
    base64: b64,
    filename,
    dataUrl: `data:image/png;base64,${b64}`,
    revisedPrompt: item?.revised_prompt || null,
    createdAt: new Date().toISOString(),
  };
}

function safeParseJson(rawText) {
  const cleaned = String(rawText || "")
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const first = cleaned.indexOf("{");
    const last = cleaned.lastIndexOf("}");
    if (first !== -1 && last > first) {
      try {
        return JSON.parse(cleaned.slice(first, last + 1));
      } catch {
        // fallback below
      }
    }
    return { mainDraft: rawText, rawFallback: true };
  }
}

const SEED_BUNDLE = {"knowledge":{"routing":{"policy":"choose_do_not_merge","default_selected_techniques_max":6,"first_pass_candidates_max":12,"second_pass":"必要な引用の原文ページだけ追加で読む","note":"上限は運用用の目安であり、教材内の普遍則ではない。目的が複数でも最優先を一つ決める。","routes":[{"id":"word_only","goal":"構成・文字数を保って語だけを強める","technique_modules":["word"],"lexicon_modules":["impact","speed","curiosity","everyday"],"v1_references":["v1/03_techniques/05_word.jsonl","v1/03_techniques/07_rhythm.jsonl"],"default_mode":"lexical_replace","selection_note":"置換候補を局所的に選ぶ。新しい主張・数字・期間・人物は追加しない。"},{"id":"attention","goal":"初見の読者に興味を持ってもらう","technique_modules":["hook","subject","plain_language","read_reason"],"lexicon_modules":["curiosity","subjects","everyday"],"v1_references":["v1/03_techniques/01_subject.jsonl","v1/03_techniques/02_hook.jsonl"],"default_mode":"structural_rewrite","selection_note":"フックの対象・分かる事実・残す疑問を別々に指定する。"},{"id":"pain_scene","goal":"悩みの書き出しを具体化する","technique_modules":["problem","customer","research","subject"],"lexicon_modules":["loss","everyday","objection"],"v1_references":["v1/03_techniques/03_pain.jsonl"],"default_mode":"structural_rewrite","selection_note":"悩みを痛感する時点、今やっている行動、見ている結果から一場面を選ぶ。"},{"id":"desire","goal":"欲しくなる理由を深める","technique_modules":["desire","plain_language","customer","story"],"lexicon_modules":["desire","everyday","effort"],"v1_references":["v1/03_techniques/04_desire.jsonl","v1/03_techniques/13_expansion.jsonl"],"default_mode":"structural_rewrite","selection_note":"特徴→使う場面→できる行為→その先の意味。すべての段を必ず書くという指示ではない。"},{"id":"consideration","goal":"購入・相談に進まない理由を扱う","technique_modules":["objection","logic","proof","price"],"lexicon_modules":["objection","logic"],"v1_references":["v1/03_techniques/15_objection.jsonl"],"default_mode":"structural_rewrite","selection_note":"促進要素と障害を区別し、未回答の条件に答える。原因を商品に都合よく断定しない。"},{"id":"repeat_reply","goal":"継続して返信したくなる接点を作る","technique_modules":["cta","incentive","retention","story"],"lexicon_modules":["cta","everyday"],"v1_references":["v1/03_techniques/10_cta.jsonl"],"default_mode":"new_draft","selection_note":"答えやすい対象を一つ示し、次回に何を扱うかを具体化する。架空の特典や返信保証は加えない。"},{"id":"save","goal":"保存して使える具体性を増やす","technique_modules":["plain_language","line","analysis","research"],"lexicon_modules":["technical","logic","everyday"],"v1_references":["v1/03_techniques/13_expansion.jsonl","v1/03_techniques/14_line.jsonl"],"default_mode":"structural_rewrite","selection_note":"読者が次の判断で使う比較項目・手順・基準を具体語にする。"},{"id":"launch","goal":"複数接点の告知・販売の順番を考える","technique_modules":["launch","sequence","education","read_reason","naming"],"lexicon_modules":["curiosity","cta"],"v1_references":["v1/04_source_studies/S04_sequence.jsonl","v1/04_source_studies/S06_sequence.jsonl"],"default_mode":"new_draft","selection_note":"投稿・告知・説明・条件・読了後を別レコードのまま配分する。"},{"id":"source_audit","goal":"原文・主張の違い・失敗例を確認する","technique_modules":["quality","analysis","proof"],"lexicon_modules":[],"v1_references":["v1/06_evidence"],"default_mode":"analysis","selection_note":"原文と比較カードへ戻る。効果を独立検証した結果とは混ぜない。"}]},"techniqueModules":{"analysis":{"id":"analysis","title":"現状分析・要素分解","items":[{"id":"V2-T-014","title":"売上の不振を要素別の質問に分ける","block":"V2-T-014 売上の不振を要素別の質問に分ける\n\n出典：S10 p20\n\n原文抜粋：２、どこの要素が弱いのか調べる\n\n原文の説明：著者は売上・客数・客単価の式を示し、弱い要素を探してリサーチする。\n\n編集分析：式は著者独自の分解として保存。文章改善では人数不足、検討不足、提供数などを混ぜずに質問する。\n\n応用の型：{現状値}→不足する{要素}→その要素を変える{投稿の役割}\n\n適用時の確認：式を普遍的な会計定義と扱わず、集計期間や重複計上を別途確認する。","cleanSummary":"式は著者独自の分解として保存。文章改善では人数不足、検討不足、提供数などを混ぜずに質問する。","cleanFormula":"{現状値}→不足する{要素}→その要素を変える{投稿の役割}","cleanExample":"２、どこの要素が弱いのか調べる","cleanCaution":"式を普遍的な会計定義と扱わず、集計期間や重複計上を別途確認する。"},{"id":"V2-T-066","title":"本質・切り口・読ませ方を分ける","block":"V2-T-066 本質・切り口・読ませ方を分ける\n\n出典：S02F p212\n\n原文抜粋：要素・肉付け・テクニック\n\n原文の説明：著者は発信の本質的要素と切り口や肉付け、読ませる技術を分ける。\n\n編集分析：主張の採否、例の選択、語句の強度を別工程にし、語の勢いで論点を作らない。\n\n応用の型：主張{何を伝える}→切り口{何の経験で見せる}→語{どこを強める}\n\n原文の説明：六つの教育を知っていても具体的なメッセージが出ない問題を指摘する。\n\n編集分析：ナレッジに分類ラベルだけを増やさず、書く内容と原文例を対にする。\n\n応用の型：{役割名}→{読者の疑問}→{その疑問へ答える一文}\n\n適用時の確認：抽象ラベルを増やした件数を実用的な技法数として水増ししない。","cleanSummary":"主張の採否、例の選択、語句の強度を別工程にし、語の勢いで論点を作らない。","cleanFormula":"主張{何を伝える}→切り口{何の経験で見せる}→語{どこを強める}","cleanExample":"要素・肉付け・テクニック","cleanCaution":"抽象ラベルを増やした件数を実用的な技法数として水増ししない。"}]},"cta":{"id":"cta","title":"行動誘導（CTA）","items":[{"id":"V2-T-018","title":"読みたい内容と受け取り方を直結する","block":"V2-T-018 読みたい内容と受け取り方を直結する\n\n出典：S10 p23\n\n原文抜粋：↑これは最終的な行動の誘導です\n\n原文の説明：著者は知りたい人にRTを求め、DMで届ける一連の流れを説明する。\n\n編集分析：行動だけで終わらず、何がどこへ届くかまで文章で一致させる。\n\n応用の型：{資料名}を読む人は{窓口}へ{必要な一言}を送る。{受取方法}で届ける\n\n適用時の確認：提供していない特典や実装していない自動応答を約束しない。","cleanSummary":"行動だけで終わらず、何がどこへ届くかまで文章で一致させる。","cleanFormula":"{資料名}を読む人は{窓口}へ{必要な一言}を送る。{受取方法}で届ける","cleanExample":"↑これは最終的な行動の誘導です","cleanCaution":"提供していない特典や実装していない自動応答を約束しない。"},{"id":"V2-T-019","title":"DM・登録・受け取りの段階を区別する","block":"V2-T-019 DM・登録・受け取りの段階を区別する\n\n出典：S10 p24\n\n原文抜粋：公式LINEに〇〇というキーワードを打てば自動でプレゼントが送られてくるようなシス\n\n原文の説明：RT後のDMから公式LINEのキーワード応答へ移す方法を記載する。\n\n編集分析：一つのCTAに見えても、読者には複数操作がある。必要操作と登録条件を明示する。\n\n応用の型：{入口の行動}→{登録が必要か}→{入力語}→{届くもの}\n\n適用時の確認：後から登録が必要と判明する条件隠しを推奨するデータにはしない。","cleanSummary":"一つのCTAに見えても、読者には複数操作がある。必要操作と登録条件を明示する。","cleanFormula":"{入口の行動}→{登録が必要か}→{入力語}→{届くもの}","cleanExample":"公式LINEに〇〇というキーワードを打てば自動でプレゼントが送られてくるようなシス","cleanCaution":"後から登録が必要と判明する条件隠しを推奨するデータにはしない。"},{"id":"V2-T-020","title":"依頼の直後に読者側の理由を置く","block":"V2-T-020 依頼の直後に読者側の理由を置く\n\n出典：S10 p25\n\n原文抜粋：相手からしたら「何でそんな事しなくちゃいけないの？」と頭の中では思い浮かびます\n\n原文の説明：動画を見て、RTして、感想をという依頼には、相手にとってのメリットを加える。\n\n編集分析：発信者の都合から読者の動機へ主語を切り替える点が中核。\n\n応用の型：{行動}すると{読者が受け取れる具体物・整理できる判断}がある\n\n適用時の確認：感想を要求するだけ、熱量を要求するだけで終わらない。","cleanSummary":"発信者の都合から読者の動機へ主語を切り替える点が中核。","cleanFormula":"{行動}すると{読者が受け取れる具体物・整理できる判断}がある","cleanExample":"相手からしたら「何でそんな事しなくちゃいけないの？」と頭の中では思い浮かびます","cleanCaution":"感想を要求するだけ、熱量を要求するだけで終わらない。"},{"id":"V2-T-063","title":"小さな行動を次の接点につなげる","block":"V2-T-063 小さな行動を次の接点につなげる\n\n出典：S02F p200\n\n原文抜粋：超軽いところから行動を促します。\n\n原文の説明：著者は読者の反応を増やすコミットメントを関係深化の過程に置く。\n\n編集分析：いきなり購入だけを求めるのではなく、今の関心でできる操作を分ける。\n\n応用の型：{一つ答える}→{関連資料を読む}→{必要なら相談する}\n\n適用時の確認：前の小さな同意を、後の購入への同意とみなさない。","cleanSummary":"いきなり購入だけを求めるのではなく、今の関心でできる操作を分ける。","cleanFormula":"{一つ答える}→{関連資料を読む}→{必要なら相談する}","cleanExample":"超軽いところから行動を促します。","cleanCaution":"前の小さな同意を、後の購入への同意とみなさない。"},{"id":"V2-T-097","title":"読後の行動を一つ決める","block":"V2-T-097 読後の行動を一つ決める\n\n出典：S02F p364\n\n原文抜粋：必ず何かコミットメントを取ります。\n\n原文の説明：著者は長文を読ませた後に小さな行動を求めると説明する。\n\n編集分析：感動したまま終わる文章に、負担の少ない次の一動作を接続する。\n\n応用の型：今の{状況・原稿・迷い}を一つだけ{返信・メモ}に残す\n\n適用時の確認：感想、保存、拡散、購入を同時に要求しない。","cleanSummary":"感動したまま終わる文章に、負担の少ない次の一動作を接続する。","cleanFormula":"今の{状況・原稿・迷い}を一つだけ{返信・メモ}に残す","cleanExample":"必ず何かコミットメントを取ります。","cleanCaution":"感想、保存、拡散、購入を同時に要求しない。"},{"id":"V2-T-098","title":"単なる依頼と直接メリットを区別する","block":"V2-T-098 単なる依頼と直接メリットを区別する\n\n出典：S02F p365\n\n原文抜粋：❸直接的メリットを提示されたとき\n\n原文の説明：反応の依頼、興味づけ、直接メリットという異なる促進方法を挙げる。\n\n編集分析：フォローしてではなく、次に何を読めるのかが説明されているかを見る。\n\n応用の型：{次に扱う具体テーマ}を読む人は{行動}\n\n適用時の確認：資料の有無や配布条件が未確定のまま約束しない。","cleanSummary":"フォローしてではなく、次に何を読めるのかが説明されているかを見る。","cleanFormula":"{次に扱う具体テーマ}を読む人は{行動}","cleanExample":"❸直接的メリットを提示されたとき","cleanCaution":"資料の有無や配布条件が未確定のまま約束しない。"},{"id":"V2-T-099","title":"間接メリットと特典配布を混ぜない","block":"V2-T-099 間接メリットと特典配布を混ぜない\n\n出典：S02F p366\n\n原文抜粋：❹間接的なメリットの提示\n\n原文の説明：その場で物を渡す以外にも、追うことで伸びる等のメリットを示す。\n\n編集分析：直接の受取物と、将来期待する変化は証拠や約束の性質が違う。\n\n応用の型：{継続して扱う内容}を使って、{どの判断を練習するか}\n\n適用時の確認：継続フォローだけで成果が確定すると書かない。","cleanSummary":"直接の受取物と、将来期待する変化は証拠や約束の性質が違う。","cleanFormula":"{継続して扱う内容}を使って、{どの判断を練習するか}","cleanExample":"❹間接的なメリットの提示","cleanCaution":"継続フォローだけで成果が確定すると書かない。"},{"id":"V2-T-101","title":"行動の負担を段階で合わせる","block":"V2-T-101 行動の負担を段階で合わせる\n\n出典：S02F p367\n\n原文抜粋：まずは軽いところから始めて\n\n原文の説明：いいね、返信、登録、感想、参加、購入などの深さを分ける。\n\n編集分析：読者が今どこまで理解しているかに応じ、求める行動を一段だけ進める。\n\n応用の型：{今の関係}なら{次の低負担行動}を提示する\n\n適用時の確認：行動の順は全読者共通とは限らない。すでに相談したい人を遠回りさせない。","cleanSummary":"読者が今どこまで理解しているかに応じ、求める行動を一段だけ進める。","cleanFormula":"{今の関係}なら{次の低負担行動}を提示する","cleanExample":"まずは軽いところから始めて","cleanCaution":"行動の順は全読者共通とは限らない。すでに相談したい人を遠回りさせない。"},{"id":"V2-T-116","title":"結論で便益と次の行動を再接続する","block":"V2-T-116 結論で便益と次の行動を再接続する\n\n出典：S11 p85\n\n原文抜粋：4.結論でアクションを提示する\n\n原文の説明：手段を身につけると得られる便益を添えて、行動を提示すると説明する。\n\n編集分析：本文の欲求とCTAの行き先が同じ問題を扱っているかを確認する。\n\n応用の型：{便益}を確かめるため、まず{具体的な次の行動}\n\n適用時の確認：読んでいた話題と関係のない無料相談へ急に飛ばさない。","cleanSummary":"本文の欲求とCTAの行き先が同じ問題を扱っているかを確認する。","cleanFormula":"{便益}を確かめるため、まず{具体的な次の行動}","cleanExample":"4.結論でアクションを提示する","cleanCaution":"読んでいた話題と関係のない無料相談へ急に飛ばさない。"}]},"customer":{"id":"customer","title":"読者・ターゲット設定","items":[{"id":"V2-T-015","title":"プレゼントの欲しさで集める人を選ぶ","block":"V2-T-015 プレゼントの欲しさで集める人を選ぶ\n\n出典：S10 p21\n\n原文抜粋：４、ニーズがある人を集めよ\n\n原文の説明：著者はプレゼント企画をニーズのある人を集める方法として提示する。\n\n編集分析：景品自体の人気と、商品に関係する課題の需要を区別して特典を選ぶ。\n\n応用の型：{商品に関係する困り事}を解く{具体的な資料}を案内する\n\n適用時の確認：何でも欲しい人の反応数を、そのまま見込み客数としない。","cleanSummary":"景品自体の人気と、商品に関係する課題の需要を区別して特典を選ぶ。","cleanFormula":"{商品に関係する困り事}を解く{具体的な資料}を案内する","cleanExample":"４、ニーズがある人を集めよ","cleanCaution":"何でも欲しい人の反応数を、そのまま見込み客数としない。"},{"id":"V2-T-028","title":"顧客の目的を確認と仮定に分ける","block":"V2-T-028 顧客の目的を確認と仮定に分ける\n\n出典：S13 p65\n\n原文抜粋：相手の目的（達成したいこと）を確認・仮定する\n\n原文の説明：直接話せるなら質問し、商品ページではリサーチして目的を仮定すると明記する。\n\n編集分析：本人に聞いた欲求と、書き手が仮定した欲求を同じ確度にしない。\n\n応用の型：確認済み：{顧客の言葉}。仮説：{欲しい変化}。確認質問：{一問}\n\n適用時の確認：仮定から恋愛事情・病気・収入などを断定しない。","cleanSummary":"本人に聞いた欲求と、書き手が仮定した欲求を同じ確度にしない。","cleanFormula":"確認済み：{顧客の言葉}。仮説：{欲しい変化}。確認質問：{一問}","cleanExample":"相手の目的（達成したいこと）を確認・仮定する","cleanCaution":"仮定から恋愛事情・病気・収入などを断定しない。"},{"id":"V2-T-029","title":"同じ商品を違う達成目的から見せる","block":"V2-T-029 同じ商品を違う達成目的から見せる\n\n出典：S13 p66\n\n原文抜粋：・ラーメン大好きで、究極の一杯を求めている\n\n原文の説明：空腹で早く満腹になりたい人と、究極のラーメンを求める人を対比する。\n\n編集分析：商品名が同じでも速度とこだわりの優先順位は変わる。語の強さより先に目的を選ぶ。\n\n応用の型：急ぐ人には{待ち時間}、吟味する人には{選ぶ根拠・作り手の意図}\n\n適用時の確認：全読者に速度・高級感・安さを同時に押して焦点を消さない。","cleanSummary":"商品名が同じでも速度とこだわりの優先順位は変わる。語の強さより先に目的を選ぶ。","cleanFormula":"急ぐ人には{待ち時間}、吟味する人には{選ぶ根拠・作り手の意図}","cleanExample":"・ラーメン大好きで、究極の一杯を求めている","cleanCaution":"全読者に速度・高級感・安さを同時に押して焦点を消さない。"},{"id":"V2-T-030","title":"表面の質問から目的を即断しない","block":"V2-T-030 表面の質問から目的を即断しない\n\n出典：S13 p67\n\n原文抜粋：・彼と結婚できますか？\n\n原文の説明：彼と結婚したいという相談にも、結婚そのもの・彼との関係など違う目的があり得ると示す。\n\n編集分析：同じ悩みの文面から、同じ欲求を自動生成しないための分岐カード。\n\n応用の型：{表面の希望}の中で一番変えたいのは{選択肢・自由回答}ですか\n\n適用時の確認：例に挙げられた第三の動機を本人の隠れた本音だと決めつけない。","cleanSummary":"同じ悩みの文面から、同じ欲求を自動生成しないための分岐カード。","cleanFormula":"{表面の希望}の中で一番変えたいのは{選択肢・自由回答}ですか","cleanExample":"・彼と結婚できますか？","cleanCaution":"例に挙げられた第三の動機を本人の隠れた本音だと決めつけない。"},{"id":"V2-T-037","title":"特徴と便益の分類を固定しない","block":"V2-T-037 特徴と便益の分類を固定しない\n\n出典：S13 p76\n\n原文抜粋：※ある人にとっては\n\n原文の説明：ある人には単なる特徴でも別の人には十分なベネフィットになると留保する。\n\n編集分析：知識量や目的に応じて説明の段数を選ぶ。毎回長く翻訳する必要はない。\n\n応用の型：{読者が知っている前提}なら特徴を短く、未知なら{使用場面}まで説明\n\n適用時の確認：全読者を初心者と決めつけて冗長にしない。","cleanSummary":"知識量や目的に応じて説明の段数を選ぶ。毎回長く翻訳する必要はない。","cleanFormula":"{読者が知っている前提}なら特徴を短く、未知なら{使用場面}まで説明","cleanExample":"※ある人にとっては","cleanCaution":"全読者を初心者と決めつけて冗長にしない。"},{"id":"V2-T-056","title":"悩みと願いの二つの対象リストを持つ","block":"V2-T-056 悩みと願いの二つの対象リストを持つ\n\n出典：S13 p129\n\n原文抜粋：◆こんな方におすすめ\n\n原文の説明：現在の不安を表すおすすめ対象と、望む未来を表す対象を並べる。\n\n編集分析：属性名ではなく、今の場面と欲しい関係・仕事の状態で対象を選べる。\n\n応用の型：{今こう困っている人}／{こうできるようになりたい人}\n\n適用時の確認：悩みを書けば本人の事情が分かると断定しない。","cleanSummary":"属性名ではなく、今の場面と欲しい関係・仕事の状態で対象を選べる。","cleanFormula":"{今こう困っている人}／{こうできるようになりたい人}","cleanExample":"◆こんな方におすすめ","cleanCaution":"悩みを書けば本人の事情が分かると断定しない。"},{"id":"V2-T-151","title":"叶えたいことと避けたい作業を分ける","block":"V2-T-151 叶えたいことと避けたい作業を分ける\n\n出典：S11 p303\n\n原文抜粋：やりたくないことはなんですか？\n\n原文の説明：大量の作業、難しい理論、グレーな煽りなど避けたいことを書き出す。\n\n編集分析：欲しい成果だけを集めるより、提供方法に関する不一致を見つけられる。\n\n応用の型：{望む成果}を、{避けたいこと}なしでどこまで支援できるか\n\n適用時の確認：実際には必要な作業を不要と偽らない。","cleanSummary":"欲しい成果だけを集めるより、提供方法に関する不一致を見つけられる。","cleanFormula":"{望む成果}を、{避けたいこと}なしでどこまで支援できるか","cleanExample":"やりたくないことはなんですか？","cleanCaution":"実際には必要な作業を不要と偽らない。"},{"id":"V2-T-156","title":"まだ自分には関係ないへの橋を作る","block":"V2-T-156 まだ自分には関係ないへの橋を作る\n\n出典：S12 p31\n\n原文抜粋：みたいな「関係性の教育」を入れていました。\n\n原文の説明：初心者には教育が高度で無関係に見えるため、関係性を伝えたと説明する。\n\n編集分析：欲しいという以前に、今の作業にどう関係するかを分かるようにする。\n\n応用の型：{高度に見える名称}は、今の{具体的な一作業}にも関係する\n\n適用時の確認：初心者に必要ない支出まで今必要と断定しない。","cleanSummary":"欲しいという以前に、今の作業にどう関係するかを分かるようにする。","cleanFormula":"{高度に見える名称}は、今の{具体的な一作業}にも関係する","cleanExample":"みたいな「関係性の教育」を入れていました。","cleanCaution":"初心者に必要ない支出まで今必要と断定しない。"},{"id":"V2-T-173","title":"販売ページを初見でも分かる前提で点検する","block":"V2-T-173 販売ページを初見でも分かる前提で点検する\n\n出典：S12 p85\n\n原文抜粋：初見の読者が欲しくなるように書くこと\n\n原文の説明：著者や教育を知らない人も欲しくなる前提でレターを書くと説明する。\n\n編集分析：連続投稿をすべて読んだ人だけに通じる言葉を入口から外す。\n\n応用の型：初めて読む人にも{対象・問題・提供内容}が分かるか\n\n適用時の確認：文脈を省きすぎて、常連にも中身が薄い案内にしない。","cleanSummary":"連続投稿をすべて読んだ人だけに通じる言葉を入口から外す。","cleanFormula":"初めて読む人にも{対象・問題・提供内容}が分かるか","cleanExample":"初見の読者が欲しくなるように書くこと","cleanCaution":"文脈を省きすぎて、常連にも中身が薄い案内にしない。"}]},"desire":{"id":"desire","title":"欲しくなる理由づくり","items":[{"id":"V2-T-006","title":"教材の中身から習得後の場面へ進める","block":"V2-T-006 教材の中身から習得後の場面へ進める\n\n出典：S10 p13\n\n原文抜粋：（３）理想の未来を教える\n\n原文の説明：そのスキルを手に入れるとどうなるかを語る教育項目。\n\n編集分析：何を学ぶかだけでは読み手の生活が動かない。学習対象と変化する場面を対にする。\n\n応用の型：{学べる判断}によって、{困る場面}で{できる行動}が増える\n\n適用時の確認：結果の保証や架空の成果を追加しない。","cleanSummary":"何を学ぶかだけでは読み手の生活が動かない。学習対象と変化する場面を対にする。","cleanFormula":"{学べる判断}によって、{困る場面}で{できる行動}が増える","cleanExample":"（３）理想の未来を教える","cleanCaution":"結果の保証や架空の成果を追加しない。"},{"id":"V2-T-059","title":"恐怖の章だけで資料の結論を決めない","block":"V2-T-059 恐怖の章だけで資料の結論を決めない\n\n出典：S13 p135\n\n原文抜粋：最高の未来を見せて\n\n原文の説明：終盤で著者は、恐怖で煽るより最高の未来を見せることを理想として述べる。\n\n編集分析：強烈語の抽出だけでは見落とす、資料全体の方向性を保持する。\n\n応用の型：{困り事}を認めた後、{望める前進}と{提供品質}へ戻る\n\n適用時の確認：ネガティブな語だけを抽出して著者が恐怖一辺倒だと要約しない。","cleanSummary":"強烈語の抽出だけでは見落とす、資料全体の方向性を保持する。","cleanFormula":"{困り事}を認めた後、{望める前進}と{提供品質}へ戻る","cleanExample":"最高の未来を見せて","cleanCaution":"ネガティブな語だけを抽出して著者が恐怖一辺倒だと要約しない。"},{"id":"V2-T-070","title":"自由を一日の動作で見せる","block":"V2-T-070 自由を一日の動作で見せる\n\n出典：S02F p229\n\n原文抜粋：長野に山籠りしてます。朝２時間だけ外注さんに指示出して、昼からは山を散策。近くに小さな温泉もあって鳥の声が聞こえて\n\n原文の説明：山籠り、作業後の散歩や温泉などの場面で時間の自由を描く例。\n\n編集分析：自由という抽象語の代わりに、仕事が終わった後で何を選べるかを示す。\n\n応用の型：{必要な仕事を終える}→{空いた時間で選ぶ具体的行動}\n\n適用時の確認：原文中の例文を著者や利用者の実績だと扱わない。","cleanSummary":"自由という抽象語の代わりに、仕事が終わった後で何を選べるかを示す。","cleanFormula":"{必要な仕事を終える}→{空いた時間で選ぶ具体的行動}","cleanExample":"長野に山籠りしてます。朝２時間だけ外注さんに指示出して、昼からは山を散策。近くに小さな温泉もあって鳥の声が聞こえて","cleanCaution":"原文中の例文を著者や利用者の実績だと扱わない。"},{"id":"V2-T-071","title":"楽しさを誰と過ごすかで具体化する","block":"V2-T-071 楽しさを誰と過ごすかで具体化する\n\n出典：S02F p230\n\n原文抜粋：僕の場合はよく仲間や友達と\n\n原文の説明：旅行や友人との時間を使って、稼いだ後の魅力を描く。\n\n編集分析：金額だけでなく、関係を維持したままできる体験を欲求の対象にする。\n\n応用の型：{誰と}、{いつ}、{何を気にせずできるか}\n\n適用時の確認：全読者が旅行や大人数の遊びを望むと仮定しない。","cleanSummary":"金額だけでなく、関係を維持したままできる体験を欲求の対象にする。","cleanFormula":"{誰と}、{いつ}、{何を気にせずできるか}","cleanExample":"僕の場合はよく仲間や友達と","cleanCaution":"全読者が旅行や大人数の遊びを望むと仮定しない。"},{"id":"V2-T-072","title":"生活の欲求と業務上の欲求を分ける","block":"V2-T-072 生活の欲求と業務上の欲求を分ける\n\n出典：S02F p233\n\n原文抜粋：インプが伸びない\n\n原文の説明：金や時間だけでなく、インプやリストなど発信者が欲しがる近い成果を扱う。\n\n編集分析：入口で遠い理想を出すか、現在困っている一作業を出すかを選ぶ。\n\n応用の型：今の課題{手が止まる作業}→近い変化{改善点}→必要な場合だけ生活へ\n\n適用時の確認：近い悩みを飛ばして豪遊の未来だけを描かない。","cleanSummary":"入口で遠い理想を出すか、現在困っている一作業を出すかを選ぶ。","cleanFormula":"今の課題{手が止まる作業}→近い変化{改善点}→必要な場合だけ生活へ","cleanExample":"インプが伸びない","cleanCaution":"近い悩みを飛ばして豪遊の未来だけを描かない。"},{"id":"V2-T-074","title":"得たい自由と消したい不安を別の入口にする","block":"V2-T-074 得たい自由と消したい不安を別の入口にする\n\n出典：S02F p237\n\n原文抜粋：✔️ 自由にできる系 vs 不安がなくなる系\n\n原文の説明：お金を自由に使いたい欲求と、将来の不安をなくしたい欲求を区別する。\n\n編集分析：同じ稼ぐ話題でも快楽の獲得と安心の獲得を別候補として比較できる。\n\n応用の型：A案{増やしたい選択肢}／B案{減らしたい心配}\n\n適用時の確認：不安の入口を選んでも、実在しない危機や確実な貧困を予告しない。","cleanSummary":"同じ稼ぐ話題でも快楽の獲得と安心の獲得を別候補として比較できる。","cleanFormula":"A案{増やしたい選択肢}／B案{減らしたい心配}","cleanExample":"✔️ 自由にできる系 vs 不安がなくなる系","cleanCaution":"不安の入口を選んでも、実在しない危機や確実な貧困を予告しない。"},{"id":"V2-T-110","title":"直接メリットの一段先を描く","block":"V2-T-110 直接メリットの一段先を描く\n\n出典：S11 p80\n\n原文抜粋：直接的なメリットだけじゃなくて\n\n原文の説明：成約率や登録数などの直接メリットだけでなく、その先の未来を語ると説明する。\n\n適用時の確認：寝るだけで稼ぐなどを無条件の提供結果にしない。","cleanSummary":"","cleanFormula":"","cleanExample":"直接的なメリットだけじゃなくて","cleanCaution":"寝るだけで稼ぐなどを無条件の提供結果にしない。"}]},"education":{"id":"education","title":"教育・納得の順序","items":[{"id":"V2-T-003","title":"売る対象の重要性を先に伝える","block":"V2-T-003 売る対象の重要性を先に伝える\n\n出典：S10 p12\n\n原文抜粋：（１）知識投資こそ最強\n\n原文の説明：知識を売るなら知識の重要性を語る、という著者の教育項目。\n\n編集分析：商品の特徴を説明する前に、その種類の解決策が検討対象に入る理由を扱う。\n\n応用の型：{放置している判断}で{具体的な手戻り}が起きる→{学ぶ内容}が必要な場面を示す\n\n適用時の確認：知識購入そのものを成功条件にしない。提供内容との因果を省略しない。","cleanSummary":"商品の特徴を説明する前に、その種類の解決策が検討対象に入る理由を扱う。","cleanFormula":"{放置している判断}で{具体的な手戻り}が起きる→{学ぶ内容}が必要な場面を示す","cleanExample":"（１）知識投資こそ最強","cleanCaution":"知識購入そのものを成功条件にしない。提供内容との因果を省略しない。"},{"id":"V2-T-125","title":"六つの教育を原文の分類のまま保管する","block":"V2-T-125 六つの教育を原文の分類のまま保管する\n\n出典：S11 p110\n\n原文抜粋：それが「６つの教育」です。\n\n原文の説明：目的、信用、問題点、手段、投資、行動の六分類を提示する。\n\n編集分析：アサクラの六項目とは構成が違う。同じ六だからと統一・平均化しない。\n\n応用の型：必要な役割を{目的・信用・問題点・手段・投資・行動}から選ぶ\n\n適用時の確認：一投稿に六つ全てを必須として押し込まない。","cleanSummary":"アサクラの六項目とは構成が違う。同じ六だからと統一・平均化しない。","cleanFormula":"必要な役割を{目的・信用・問題点・手段・投資・行動}から選ぶ","cleanExample":"それが「６つの教育」です。","cleanCaution":"一投稿に六つ全てを必須として押し込まない。"},{"id":"V2-T-126","title":"目的の教育はゴールの具体化を担当する","block":"V2-T-126 目的の教育はゴールの具体化を担当する\n\n出典：S11 p110\n\n原文抜粋：1.目的の教育\n\n原文の説明：最初に理想の未来を見せ、読者にゴールを意識させると説明する。\n\n編集分析：方法の説明と、何のために取り組むかの説明を分ける。\n\n応用の型：{目指す状態}を{目で確かめられる場面}にする\n\n適用時の確認：目標設定を読者全員に押し付けない。","cleanSummary":"方法の説明と、何のために取り組むかの説明を分ける。","cleanFormula":"{目指す状態}を{目で確かめられる場面}にする","cleanExample":"1.目的の教育","cleanCaution":"目標設定を読者全員に押し付けない。"},{"id":"V2-T-127","title":"信用の教育は聞く理由を担当する","block":"V2-T-127 信用の教育は聞く理由を担当する\n\n出典：S11 p111\n\n原文抜粋：2.信用の教育\n\n原文の説明：過去のストーリーや実績、理念で発信への信頼を高める説明。\n\n編集分析：何を言うか以前に、どうしてその人の判断を参考にできるのかを示す。\n\n応用の型：{対応してきた場面}＋{判断の根拠}＋{言えない範囲}\n\n適用時の確認：著者の八割などの割合を一般的な不信率として転載しない。","cleanSummary":"何を言うか以前に、どうしてその人の判断を参考にできるのかを示す。","cleanFormula":"{対応してきた場面}＋{判断の根拠}＋{言えない範囲}","cleanExample":"2.信用の教育","cleanCaution":"著者の八割などの割合を一般的な不信率として転載しない。"},{"id":"V2-T-128","title":"問題点の教育は改善する対象を担当する","block":"V2-T-128 問題点の教育は改善する対象を担当する\n\n出典：S11 p111\n\n原文抜粋：3.問題点の教育\n\n原文の説明：理想の状態にない原因、読者が気づいていない問題を示すと説明する。\n\n編集分析：人格や努力不足の批判ではなく、修正対象となる行動・順番・不足情報へ落とす。\n\n応用の型：今の{やり方}では{ここ}が未確認。先に{確認する対象}\n\n適用時の確認：売るためだけの原因を診断済み事実として出さない。","cleanSummary":"人格や努力不足の批判ではなく、修正対象となる行動・順番・不足情報へ落とす。","cleanFormula":"今の{やり方}では{ここ}が未確認。先に{確認する対象}","cleanExample":"3.問題点の教育","cleanCaution":"売るためだけの原因を診断済み事実として出さない。"},{"id":"V2-T-129","title":"手段の教育はなぜこの方法かを担当する","block":"V2-T-129 手段の教育はなぜこの方法かを担当する\n\n出典：S11 p112\n\n原文抜粋：4.手段の教育\n\n原文の説明：他の手段ではなく推奨する手段がよい理由を組むと説明する。\n\n編集分析：特徴の羅列ではなく、解決したい問題との適合条件を説明する。\n\n応用の型：{目的・制約}なら{方法A}が合う。{別条件}なら{方法B}も比較する\n\n適用時の確認：競合を嘘で落としたり代替手段の存在を隠したりしない。","cleanSummary":"特徴の羅列ではなく、解決したい問題との適合条件を説明する。","cleanFormula":"{目的・制約}なら{方法A}が合う。{別条件}なら{方法B}も比較する","cleanExample":"4.手段の教育","cleanCaution":"競合を嘘で落としたり代替手段の存在を隠したりしない。"},{"id":"V2-T-130","title":"投資の教育は支払う費用と得る時間を扱う","block":"V2-T-130 投資の教育は支払う費用と得る時間を扱う\n\n出典：S11 p112\n\n原文抜粋：5.投資の教育\n\n原文の説明：知識や環境に費用をかけて時間や労力を短縮する考え方を伝える。\n\n編集分析：価格の印象だけでなく、何を自分で行い何を依頼するのかを具体化する。\n\n応用の型：料金{金額}に含む{作業}と含まない{作業}を比べる\n\n適用時の確認：投資回収や利益を無条件で保証せず、無理な支出を肯定しない。","cleanSummary":"価格の印象だけでなく、何を自分で行い何を依頼するのかを具体化する。","cleanFormula":"料金{金額}に含む{作業}と含まない{作業}を比べる","cleanExample":"5.投資の教育","cleanCaution":"投資回収や利益を無条件で保証せず、無理な支出を肯定しない。"},{"id":"V2-T-131","title":"行動の教育は読んだ後の実行を担当する","block":"V2-T-131 行動の教育は読んだ後の実行を担当する\n\n出典：S11 p113\n\n原文抜粋：6.行動の教育\n\n原文の説明：読むだけで満足する状態から実行へ進める重要性を語る。\n\n編集分析：購買をすべての行動の代わりにせず、学んだ判断を試す一作業を決める。\n\n応用の型：この記事を読んだら{一つの原稿・数字・返信}を{具体動作}する\n\n適用時の確認：今すぐ買うことだけを正しい行動として固定しない。","cleanSummary":"購買をすべての行動の代わりにせず、学んだ判断を試す一作業を決める。","cleanFormula":"この記事を読んだら{一つの原稿・数字・返信}を{具体動作}する","cleanExample":"6.行動の教育","cleanCaution":"今すぐ買うことだけを正しい行動として固定しない。"}]},"ending":{"id":"ending","title":"締め方・余韻","items":[{"id":"V2-T-102","title":"長文の最後を前向きな一言で閉じる","block":"V2-T-102 長文の最後を前向きな一言で閉じる\n\n出典：S02F p367\n\n原文抜粋：07. ポジティブなひと言\n\n原文の説明：著者は行動を促した後に前向きな一言を置く構成を勧める。\n\n編集分析：締めは常に命令という原則と混ぜず、別の終わり方として保持する。\n\n応用の型：{具体的な次の行動}。{一緒に目指す実行可能な前進}\n\n適用時の確認：根拠のない成功保証や空疎な応援だけにしない。","cleanSummary":"締めは常に命令という原則と混ぜず、別の終わり方として保持する。","cleanFormula":"{具体的な次の行動}。{一緒に目指す実行可能な前進}","cleanExample":"07. ポジティブなひと言","cleanCaution":"根拠のない成功保証や空疎な応援だけにしない。"}]},"hook":{"id":"hook","title":"1行目フック・興味づけ","items":[{"id":"V2-T-055","title":"検索される語と望む変化を同居させる","block":"V2-T-055 検索される語と望む変化を同居させる\n\n出典：S13 p126\n\n原文抜粋：検索キーワードを散りばめつつも\n\n原文の説明：タイトルには検索語を散りばめつつ、顧客の未来や良い変化が分かる言葉を用いる。\n\n編集分析：何のサービスか分かる名詞を残し、その後に使う目的を付ける。\n\n応用の型：{既知のサービス名}で{具体的な判断・行為}を支える\n\n適用時の確認：語の詰め込みでタイトルの主語述語を壊さない。古い文字数仕様は別途検証。","cleanSummary":"何のサービスか分かる名詞を残し、その後に使う目的を付ける。","cleanFormula":"{既知のサービス名}で{具体的な判断・行為}を支える","cleanExample":"検索キーワードを散りばめつつも","cleanCaution":"語の詰め込みでタイトルの主語述語を壊さない。古い文字数仕様は別途検証。"},{"id":"V2-T-084","title":"長文の一文目を独立した見出しとして扱う","block":"V2-T-084 長文の一文目を独立した見出しとして扱う\n\n出典：S02F p350\n\n原文抜粋：大見出しが一文目です。\n\n原文の説明：著者は長文ツイートの大見出しが一文目だと説明する。\n\n編集分析：本文の要約とは別に、誰が何を知りたくなる入口かを評価する。\n\n応用の型：{対象または具体的な異変}＋{本文で回収する疑問}\n\n適用時の確認：タイトルで煽って本文に対応する答えがない状態にしない。","cleanSummary":"本文の要約とは別に、誰が何を知りたくなる入口かを評価する。","cleanFormula":"{対象または具体的な異変}＋{本文で回収する疑問}","cleanExample":"大見出しが一文目です。","cleanCaution":"タイトルで煽って本文に対応する答えがない状態にしない。"},{"id":"V2-T-085","title":"失敗の結果と原因の空白で読ませる","block":"V2-T-085 失敗の結果と原因の空白で読ませる\n\n出典：S02F p351\n\n原文抜粋：✔️ 大きな損失\n\n原文の説明：大きな損失を示すと何が起きたのか知りたくなると説明する。\n\n編集分析：結果は示しつつ、原因を本文で解く役割を残す。\n\n応用の型：{実際の失敗・失った機会}。原因は{続きで検証する具体論点}\n\n適用時の確認：ありもしない被害・金銭損失を作らない。機会損失と実損を区別する。","cleanSummary":"結果は示しつつ、原因を本文で解く役割を残す。","cleanFormula":"{実際の失敗・失った機会}。原因は{続きで検証する具体論点}","cleanExample":"✔️ 大きな損失","cleanCaution":"ありもしない被害・金銭損失を作らない。機会損失と実損を区別する。"},{"id":"V2-T-086","title":"何が抜けているかを決めて疑問を作る","block":"V2-T-086 何が抜けているかを決めて疑問を作る\n\n出典：S02F p352\n\n原文抜粋：不完全情報を作れると\n\n原文の説明：論理の飛躍や大事な情報の欠落を不完全情報として説明する。\n\n編集分析：全体を曖昧にせず、結果・条件・理由のどれを後で示すかを選ぶ。\n\n応用の型：{分かる事実}＋ただ{意外な条件}がある→本文で{欠けた理由}を回収\n\n適用時の確認：重要な不利益を隠す、誤解させたまま売るためには使わない。","cleanSummary":"全体を曖昧にせず、結果・条件・理由のどれを後で示すかを選ぶ。","cleanFormula":"{分かる事実}＋ただ{意外な条件}がある→本文で{欠けた理由}を回収","cleanExample":"不完全情報を作れると","cleanCaution":"重要な不利益を隠す、誤解させたまま売るためには使わない。"},{"id":"V2-T-087","title":"常識との矛盾を比較対象付きで使う","block":"V2-T-087 常識との矛盾を比較対象付きで使う\n\n出典：S02F p352\n\n原文抜粋：✔️ 常識破壊（矛盾）\n\n原文の説明：常識的に結びつかない結果と属性を並べて関心を作る。\n\n編集分析：逆張りの結論を先に決めず、実際に例外が成立する条件があるかを確かめる。\n\n応用の型：通常は{A}。ただし{具体条件}では{B}を先にする\n\n適用時の確認：健康・法律などの一般論を根拠なく反転させない。","cleanSummary":"逆張りの結論を先に決めず、実際に例外が成立する条件があるかを確かめる。","cleanFormula":"通常は{A}。ただし{具体条件}では{B}を先にする","cleanExample":"✔️ 常識破壊（矛盾）","cleanCaution":"健康・法律などの一般論を根拠なく反転させない。"},{"id":"V2-T-089","title":"読むことで得るものを冒頭に置く","block":"V2-T-089 読むことで得るものを冒頭に置く\n\n出典：S02F p353\n\n原文抜粋：✔️ メリット\n\n原文の説明：読者が読むメリットの明確さを見出しの要素として挙げる。\n\n編集分析：商品を買う利益とは別に、今この文章を読む理由を示す。\n\n応用の型：{読後に判断できること}が分かる{具体的な比較・例}\n\n適用時の確認：読むだけで売上や人生が変わると保証しない。","cleanSummary":"商品を買う利益とは別に、今この文章を読む理由を示す。","cleanFormula":"{読後に判断できること}が分かる{具体的な比較・例}","cleanExample":"✔️ メリット","cleanCaution":"読むだけで売上や人生が変わると保証しない。"}]},"incentive":{"id":"incentive","title":"特典・受け取る理由","items":[{"id":"V2-T-124","title":"成果の大きさと負担の小ささを分解する","block":"V2-T-124 成果の大きさと負担の小ささを分解する\n\n出典：S11 p103\n\n原文抜粋：読者を望んだ行動に導く促進要素はコレだ！\n\n原文の説明：大成果、再現性、短期間、長期性、明確な道筋、低負担などを促進要素として挙げる。\n\n編集分析：大きい・早い・簡単を同じ強烈語として扱わず、違う期待を形成するものとする。\n\n応用の型：{得られるもの}、{いつ}、{必要なこと}、{残る制約}を分けて書く\n\n適用時の確認：全てゼロ負担と見せるために事実を落とさない。","cleanSummary":"大きい・早い・簡単を同じ強烈語として扱わず、違う期待を形成するものとする。","cleanFormula":"{得られるもの}、{いつ}、{必要なこと}、{残る制約}を分けて書く","cleanExample":"読者を望んだ行動に導く促進要素はコレだ！","cleanCaution":"全てゼロ負担と見せるために事実を落とさない。"},{"id":"V2-T-157","title":"購入理由を複数持ち、同じ一文に混ぜない","block":"V2-T-157 購入理由を複数持ち、同じ一文に混ぜない\n\n出典：S12 p34\n\n原文抜粋：別のものが刺さって購入したりするので\n\n原文の説明：一つの理由が刺さらなくても別の理由で買う場合があるため火種を複数用意すると述べる。\n\n編集分析：数多い訴求を一文に詰めるのではなく、異なる読者・段階に分配できる。\n\n応用の型：Aの疑問には{Aの理由}、Bの不安には{Bの説明}を別稿で示す\n\n適用時の確認：どんな理由でも買わせるための矛盾した約束を並べない。","cleanSummary":"数多い訴求を一文に詰めるのではなく、異なる読者・段階に分配できる。","cleanFormula":"Aの疑問には{Aの理由}、Bの不安には{Bの説明}を別稿で示す","cleanExample":"別のものが刺さって購入したりするので","cleanCaution":"どんな理由でも買わせるための矛盾した約束を並べない。"},{"id":"V2-T-166","title":"参加者が内容を読み込む理由を作る","block":"V2-T-166 参加者が内容を読み込む理由を作る\n\n出典：S12 p67\n\n原文抜粋：圧倒的なマインドシェアをとること。\n\n原文の説明：タイトル案を考えるために実績や強み、内容を読むことが目的の一つだと述べる。\n\n編集分析：読むことを依頼するだけでなく、読むと参加できる具体的な作業を用意する。\n\n応用の型：{内容の要点}を見たうえで{改善案・疑問}を一つ教えてもらう\n\n適用時の確認：労力や権利の扱いを曖昧にして無償作業を集めない。","cleanSummary":"読むことを依頼するだけでなく、読むと参加できる具体的な作業を用意する。","cleanFormula":"{内容の要点}を見たうえで{改善案・疑問}を一つ教えてもらう","cleanExample":"圧倒的なマインドシェアをとること。","cleanCaution":"労力や権利の扱いを曖昧にして無償作業を集めない。"}]},"launch":{"id":"launch","title":"企画・ローンチ構成","items":[{"id":"V2-T-164","title":"短文・長文・音声の役割を分ける","block":"V2-T-164 短文・長文・音声の役割を分ける\n\n出典：S12 p54\n\n原文抜粋：長文教育ポストを２～３本投下して\n\n原文の説明：ポストで反応を上げ、長文、Space、動画へとつなぐ流れを説明する。\n\n編集分析：どの媒体でも同じ全文を貼るのではなく、次の理解へ進む役割を割り当てる。\n\n応用の型：短文{入口}→長文{理由と具体}→対話{残る疑問}→案内{条件}\n\n適用時の確認：一つの過去のローンチ順を全案件の必勝手順にしない。","cleanSummary":"どの媒体でも同じ全文を貼るのではなく、次の理解へ進む役割を割り当てる。","cleanFormula":"短文{入口}→長文{理由と具体}→対話{残る疑問}→案内{条件}","cleanExample":"長文教育ポストを２～３本投下して","cleanCaution":"一つの過去のローンチ順を全案件の必勝手順にしない。"}]},"line":{"id":"line","title":"LINE・個別導線","items":[{"id":"V2-T-016","title":"一行ごとに興味・権威・希少性を割り当てる","block":"V2-T-016 一行ごとに興味・権威・希少性を割り当てる\n\n出典：S10 p22\n\n原文抜粋：↑ここは「興味づけ」と「権威性」の部分になります\n\n原文の説明：著者は実例ポストを引用し、数字と権威の導入、特別な裏技の希少性を分けて解説する。\n\n編集分析：強烈ワードを一括置換する前に、その行が証拠なのか期待なのかを識別できる。\n\n応用の型：一行目{検証済みの事実}、二行目{読める内容の差分}、三行目{使う場面}\n\n適用時の確認：全ての行を大げさな形容詞に変え、役割の違いを消さない。","cleanSummary":"強烈ワードを一括置換する前に、その行が証拠なのか期待なのかを識別できる。","cleanFormula":"一行目{検証済みの事実}、二行目{読める内容の差分}、三行目{使う場面}","cleanExample":"↑ここは「興味づけ」と「権威性」の部分になります","cleanCaution":"全ての行を大げさな形容詞に変え、役割の違いを消さない。"},{"id":"V2-T-034","title":"同じ素材のまま見せ方を比較する","block":"V2-T-034 同じ素材のまま見せ方を比較する\n\n出典：S13 p73\n\n原文抜粋：・売りにしているポイントは同じ\n\n原文の説明：二つのジム紹介に含まれる特徴は同じ五点だと比較する。\n\n編集分析：情報の追加ではなく、特徴と使用場面のつなぎ方の差を検証できる。\n\n応用の型：原稿AとBの{事実リスト}を一致させ、{説明の順番・接続}だけ比較する\n\n適用時の確認：書き換えで都合のよい設備やサービスを増やさない。","cleanSummary":"情報の追加ではなく、特徴と使用場面のつなぎ方の差を検証できる。","cleanFormula":"原稿AとBの{事実リスト}を一致させ、{説明の順番・接続}だけ比較する","cleanExample":"・売りにしているポイントは同じ","cleanCaution":"書き換えで都合のよい設備やサービスを増やさない。"},{"id":"V2-T-181","title":"商品内容の箇条書きを判断材料として磨く","block":"V2-T-181 商品内容の箇条書きを判断材料として磨く\n\n出典：S12 p97\n\n原文抜粋：商品内容のブレットです。\n\n原文の説明：購入を迷う読者は欲しい情報があるかをブレットで確認すると説明する。\n\n編集分析：内容名の羅列から、その項目を何に使えるかまで示す。\n\n応用の型：{収録内容}：{どの判断・場面に使えるか}\n\n適用時の確認：入っていない項目を追加しない。原文の売上損失割合は未検証の主張として扱う。","cleanSummary":"内容名の羅列から、その項目を何に使えるかまで示す。","cleanFormula":"{収録内容}：{どの判断・場面に使えるか}","cleanExample":"商品内容のブレットです。","cleanCaution":"入っていない項目を追加しない。原文の売上損失割合は未検証の主張として扱う。"}]},"logic":{"id":"logic","title":"論理・説得の組み立て","items":[{"id":"V2-T-103","title":"課題解決型と欲求喚起型を混ぜずに選ぶ","block":"V2-T-103 課題解決型と欲求喚起型を混ぜずに選ぶ\n\n出典：S11 p73\n\n原文抜粋：パターン１：課題解決型ロジック\n\n原文の説明：著者は二種類のロジックを独立したテンプレートとして紹介する。\n\n編集分析：どちらも全投稿へ投入するのではなく、読者が悩みから入るか理想から入るかで選択する。\n\n応用の型：課題解決型：問題→原因→解決策→未来／欲求喚起型：未来→要因→根拠→行動\n\n適用時の確認：両方の起点を一文に詰め込み、何の話か分からなくしない。","cleanSummary":"どちらも全投稿へ投入するのではなく、読者が悩みから入るか理想から入るかで選択する。","cleanFormula":"課題解決型：問題→原因→解決策→未来／欲求喚起型：未来→要因→根拠→行動","cleanExample":"パターン１：課題解決型ロジック","cleanCaution":"両方の起点を一文に詰め込み、何の話か分からなくしない。"},{"id":"V2-T-105","title":"都合のいい原因という原語を保持する","block":"V2-T-105 都合のいい原因という原語を保持する\n\n出典：S11 p75\n\n原文抜粋：“売りたい商品に都合よく♪”です。\n\n原文の説明：著者は売りたい商品に都合よく、理想の状態にない原因を指摘すると明言する。\n\n編集分析：販売者に有利な説明の作成と、問題の客観的診断は違う。両者を同じ事実ラベルにしない。\n\n応用の型：著者の選択：{売りたいもの}に接続する{原因}／適用前確認：{実際の根拠}\n\n適用時の確認：仮説の原因を唯一の原因として事実化しない。","cleanSummary":"販売者に有利な説明の作成と、問題の客観的診断は違う。両者を同じ事実ラベルにしない。","cleanFormula":"著者の選択：{売りたいもの}に接続する{原因}／適用前確認：{実際の根拠}","cleanExample":"“売りたい商品に都合よく♪”です。","cleanCaution":"仮説の原因を唯一の原因として事実化しない。"},{"id":"V2-T-107","title":"悩みから商品の間に原因の説明を置く","block":"V2-T-107 悩みから商品の間に原因の説明を置く\n\n出典：S11 p78\n\n原文抜粋：ロジック作りでは原因が最重要\n\n原文の説明：問題の次にいきなり商品を勧めると強引に感じられると説明する。\n\n編集分析：CTAへの接続を自然にするのは接続詞ではなく、商品が必要になる理由の中間段。\n\n応用の型：{悩み}→{具体的に起きていること}→{そこで必要な支援}→案内\n\n適用時の確認：原因を捏造して商品へこじつけない。","cleanSummary":"CTAへの接続を自然にするのは接続詞ではなく、商品が必要になる理由の中間段。","cleanFormula":"{悩み}→{具体的に起きていること}→{そこで必要な支援}→案内","cleanExample":"ロジック作りでは原因が最重要","cleanCaution":"原因を捏造して商品へこじつけない。"},{"id":"V2-T-112","title":"欲求喚起型は未来から理由へ戻る","block":"V2-T-112 欲求喚起型は未来から理由へ戻る\n\n出典：S11 p82\n\n原文抜粋：1.理想の未来を見せて欲求喚起\n\n原文の説明：理想の未来、要因、根拠、アクションという順番を提示する。\n\n編集分析：問題提起型と違い、先に望む状態を見せてから、その状態に至る要因へ関心を移す。\n\n応用の型：{望む状態}→それに関係する{手段}→{具体的な説明}→{小さな行動}\n\n適用時の確認：誰かの成功例の倍率を全読者へ比例計算して保証しない。","cleanSummary":"問題提起型と違い、先に望む状態を見せてから、その状態に至る要因へ関心を移す。","cleanFormula":"{望む状態}→それに関係する{手段}→{具体的な説明}→{小さな行動}","cleanExample":"1.理想の未来を見せて欲求喚起","cleanCaution":"誰かの成功例の倍率を全読者へ比例計算して保証しない。"},{"id":"V2-T-113","title":"手段名を結果の理由として置く","block":"V2-T-113 手段名を結果の理由として置く\n\n出典：S11 p83\n\n原文抜粋：2.要因(＝売りたいもの)を提示\n\n原文の説明：理想の未来を得たのは何のおかげかをシンプルに示すと説明する。\n\n編集分析：手段を紹介する場所を固定することで、未来の羅列だけで終わらせない。\n\n応用の型：この{変化}に関係したのは、{実際に変えた手順・判断}\n\n適用時の確認：他の条件が違うのに一つの手段だけの効果と断定しない。","cleanSummary":"手段を紹介する場所を固定することで、未来の羅列だけで終わらせない。","cleanFormula":"この{変化}に関係したのは、{実際に変えた手順・判断}","cleanExample":"2.要因(＝売りたいもの)を提示","cleanCaution":"他の条件が違うのに一つの手段だけの効果と断定しない。"},{"id":"V2-T-161","title":"自分を買えではなく選ぶ基準を示す","block":"V2-T-161 自分を買えではなく選ぶ基準を示す\n\n出典：S12 p48\n\n原文抜粋：11.判断基準を与える\n\n原文の説明：非稼ぐ系の実績がある人から学ぶなど、自分の強みに合う判断基準を示したと説明する。\n\n編集分析：名前を連呼せず、読者が比較の観点を持つようにする間接的な提案。\n\n応用の型：{依頼内容}を任せるなら{確認すべき具体項目}を見る\n\n適用時の確認：都合のよい基準だけを唯一の正解にしない。","cleanSummary":"名前を連呼せず、読者が比較の観点を持つようにする間接的な提案。","cleanFormula":"{依頼内容}を任せるなら{確認すべき具体項目}を見る","cleanExample":"11.判断基準を与える","cleanCaution":"都合のよい基準だけを唯一の正解にしない。"}]},"metaphor":{"id":"metaphor","title":"比喩・たとえ話","items":[]},"naming":{"id":"naming","title":"ネーミング・言葉の定義","items":[{"id":"V2-T-167","title":"短さ・分かる意味・中身の一致で名称を選ぶ","block":"V2-T-167 短さ・分かる意味・中身の一致で名称を選ぶ\n\n出典：S12 p69\n\n原文抜粋：誰でも意味がイメージできる\n\n原文の説明：短く呼びやすい、意味が分かる、内容と合う、語呂がよいという条件を挙げる。\n\n編集分析：耳に強いだけの造語を採らず、読者が何の話だと分かるかで比較する。\n\n応用の型：候補A/B/Cを{呼びやすさ・意味・内容一致・見た目}で比べる\n\n適用時の確認：数案を合体して長く意味不明な名称にしない。","cleanSummary":"耳に強いだけの造語を採らず、読者が何の話だと分かるかで比較する。","cleanFormula":"候補A/B/Cを{呼びやすさ・意味・内容一致・見た目}で比べる","cleanExample":"誰でも意味がイメージできる","cleanCaution":"数案を合体して長く意味不明な名称にしない。"}]},"objection":{"id":"objection","title":"迷い・反論の先回り","items":[{"id":"V2-T-005","title":"選択肢を狭める教育を独立して記録する","block":"V2-T-005 選択肢を狭める教育を独立して記録する\n\n出典：S10 p13\n\n原文抜粋：（２）選択肢を狭める\n\n原文の説明：著者は推したい手段以外を同時に勧めず、読者の選択肢をその手段へ絞る。\n\n編集分析：欲しい未来を作る工程と、比較候補を減らす工程は別の働き。出典の誘導意図を消さずに記録する。\n\n応用の型：{検討条件}を固定し、{候補A/B}を同じ条件で比べる\n\n適用時の確認：資料は選択肢の削除を勧めるが、実稿で有力な代替案や不利益を隠す根拠にはしない。","cleanSummary":"欲しい未来を作る工程と、比較候補を減らす工程は別の働き。出典の誘導意図を消さずに記録する。","cleanFormula":"{検討条件}を固定し、{候補A/B}を同じ条件で比べる","cleanExample":"（２）選択肢を狭める","cleanCaution":"資料は選択肢の削除を勧めるが、実稿で有力な代替案や不利益を隠す根拠にはしない。"},{"id":"V2-T-007","title":"欲しい未来と自分にもできそうを分ける","block":"V2-T-007 欲しい未来と自分にもできそうを分ける\n\n出典：S10 p14\n\n原文抜粋：（４）再現性を感じさせる\n\n原文の説明：著者は理想の未来と再現性を両方感じると行動したくなると説明する。\n\n編集分析：魅力度を上げる語と、参加条件への不安を減らす語は役割が違う。\n\n応用の型：{欲しい状態}→必要なのは{実際の前提条件}→最初に{実行可能な作業}\n\n適用時の確認：できそうという感覚を、全員が同じ結果になるという事実へ変換しない。","cleanSummary":"魅力度を上げる語と、参加条件への不安を減らす語は役割が違う。","cleanFormula":"{欲しい状態}→必要なのは{実際の前提条件}→最初に{実行可能な作業}","cleanExample":"（４）再現性を感じさせる","cleanCaution":"できそうという感覚を、全員が同じ結果になるという事実へ変換しない。"},{"id":"V2-T-009","title":"天才の自己紹介が作る距離を点検する","block":"V2-T-009 天才の自己紹介が作る距離を点検する\n\n出典：S10 p14\n\n原文抜粋：例えば「オレ天才なんですよね」とか「センスあって」とか\n\n原文の説明：天才やセンスを誇ると読者が再現性を感じにくくなると述べる。\n\n編集分析：権威の強化が、読者の自分には無理という反応を同時に強める場合を切り分ける。\n\n応用の型：{専門性}は示すが、読者側で必要なのは{別の具体条件}と説明する\n\n適用時の確認：専門的な訓練が本当に必要な分野で不要と偽らない。","cleanSummary":"権威の強化が、読者の自分には無理という反応を同時に強める場合を切り分ける。","cleanFormula":"{専門性}は示すが、読者側で必要なのは{別の具体条件}と説明する","cleanExample":"例えば「オレ天才なんですよね」とか「センスあって」とか","cleanCaution":"専門的な訓練が本当に必要な分野で不要と偽らない。"},{"id":"V2-T-010","title":"次に考える範囲を限定する","block":"V2-T-010 次に考える範囲を限定する\n\n出典：S10 p15\n\n原文抜粋：（５）これだけやっておけばとりあえず大丈夫教育\n\n原文の説明：著者のこれだけ大丈夫教育は、考える負担を引き受ける訴求。\n\n編集分析：選択疲れを扱う原文だが、実装するなら次の一作業に範囲を限定できる。\n\n応用の型：まず{一つの提出物}を用意する。{次の判断}はそれを見て決める\n\n適用時の確認：購入判断そのものを停止させる命令へ一般化しない。","cleanSummary":"選択疲れを扱う原文だが、実装するなら次の一作業に範囲を限定できる。","cleanFormula":"まず{一つの提出物}を用意する。{次の判断}はそれを見て決める","cleanExample":"（５）これだけやっておけばとりあえず大丈夫教育","cleanCaution":"購入判断そのものを停止させる命令へ一般化しない。"},{"id":"V2-T-046","title":"無料の理由と条件を説明する","block":"V2-T-046 無料の理由と条件を説明する\n\n出典：S13 p114\n\n原文抜粋：SNSでサクッと無料鑑定を募集して\n\n原文の説明：無料・格安の目的は感想を集めることだと事前に伝えると説明する。\n\n編集分析：安さ自体で生じる何か裏があるのではという疑問に具体的な理由で答える。\n\n応用の型：{テストしたい内容}のため{募集条件}で協力者を募集する\n\n適用時の確認：有料提案が予定されている場合、その可能性を隠さない。","cleanSummary":"安さ自体で生じる何か裏があるのではという疑問に具体的な理由で答える。","cleanFormula":"{テストしたい内容}のため{募集条件}で協力者を募集する","cleanExample":"SNSでサクッと無料鑑定を募集して","cleanCaution":"有料提案が予定されている場合、その可能性を隠さない。"},{"id":"V2-T-050","title":"不自然に見える提供条件には理由を添える","block":"V2-T-050 不自然に見える提供条件には理由を添える\n\n出典：S13 p119\n\n原文抜粋：・手放す理由（根拠）を示す\n\n原文の説明：高価・新品の物をなぜ売るのかという疑いに、手放す理由を示す。\n\n編集分析：値段や条件が魅力的であるほど、理由がないことが不安になる場面を扱う。\n\n応用の型：{提供条件}なのは{実際の理由}のため\n\n適用時の確認：架空の在庫処分・移転・限定理由を作らない。","cleanSummary":"値段や条件が魅力的であるほど、理由がないことが不安になる場面を扱う。","cleanFormula":"{提供条件}なのは{実際の理由}のため","cleanExample":"・手放す理由（根拠）を示す","cleanCaution":"架空の在庫処分・移転・限定理由を作らない。"},{"id":"V2-T-117","title":"動機と行動しない理由を二軸で持つ","block":"V2-T-117 動機と行動しない理由を二軸で持つ\n\n出典：S11 p93\n\n原文抜粋：“やらない理由”になりますよね。\n\n原文の説明：動機づけ要素があり、行動しない理由がなくなると行動すると説明する。\n\n編集分析：魅力を追加しても残る障害は消えないという、二種類の編集作業を区別する。\n\n応用の型：欲しい理由：{便益}／迷う理由：{費用・時間・適合・不明点}\n\n適用時の確認：正当な拒否や予算制約を単なる言い訳として扱わない。","cleanSummary":"魅力を追加しても残る障害は消えないという、二種類の編集作業を区別する。","cleanFormula":"欲しい理由：{便益}／迷う理由：{費用・時間・適合・不明点}","cleanExample":"“やらない理由”になりますよね。","cleanCaution":"正当な拒否や予算制約を単なる言い訳として扱わない。"},{"id":"V2-T-118","title":"加点ばかり増やす原稿を検出する","block":"V2-T-118 加点ばかり増やす原稿を検出する\n\n出典：S11 p95\n\n原文抜粋：良い要素ばかりを押し出します。\n\n原文の説明：商品の良い点ばかり押しても、手間や金銭、リスクへの疑問が残ると説明する。\n\n編集分析：魅力の弱さとは別に、検討条件の説明不足を見つける。\n\n応用の型：{良い点}を増やす前に、読者は何を{確認できずにいるか}\n\n適用時の確認：疑問への説明を、断れないよう追い込む手順にしない。","cleanSummary":"魅力の弱さとは別に、検討条件の説明不足を見つける。","cleanFormula":"{良い点}を増やす前に、読者は何を{確認できずにいるか}","cleanExample":"良い要素ばかりを押し出します。","cleanCaution":"疑問への説明を、断れないよう追い込む手順にしない。"},{"id":"V2-T-119","title":"ためらいの種類はジャンルごとに洗い出す","block":"V2-T-119 ためらいの種類はジャンルごとに洗い出す\n\n出典：S11 p98\n\n原文抜粋：グダ要素はジャンルによって違うので\n\n原文の説明：グダ要素はジャンルで変わるため自分で洗い出す必要があると説明する。\n\n編集分析：他市場の反論対応をコピーせず、今の読者の時間・費用・負担を具体的に調べる。\n\n応用の型：{ジャンル}で{いつ・何に迷うか}を実際の質問から集める\n\n適用時の確認：別分野の台詞を本人の悩みとして自動補完しない。","cleanSummary":"他市場の反論対応をコピーせず、今の読者の時間・費用・負担を具体的に調べる。","cleanFormula":"{ジャンル}で{いつ・何に迷うか}を実際の質問から集める","cleanExample":"グダ要素はジャンルによって違うので","cleanCaution":"別分野の台詞を本人の悩みとして自動補完しない。"},{"id":"V2-T-120","title":"資源不足の不安を独立して扱う","block":"V2-T-120 資源不足の不安を独立して扱う\n\n出典：S11 p99\n\n原文抜粋：お金がない、\n\n原文の説明：お金・時間・人脈がないという不参加理由を一群として分類する。\n\n編集分析：必要条件が足りないのか、条件が伝わっていないのかを分ける。\n\n応用の型：必要なのは{実際の費用・時間・準備}。現状で足りるかを確認する\n\n適用時の確認：資産売却や借金、生活費の削減を衝動的に促して購入させる実装にしない。","cleanSummary":"必要条件が足りないのか、条件が伝わっていないのかを分ける。","cleanFormula":"必要なのは{実際の費用・時間・準備}。現状で足りるかを確認する","cleanExample":"お金がない、","cleanCaution":"資産売却や借金、生活費の削減を衝動的に促して購入させる実装にしない。"},{"id":"V2-T-121","title":"自分には無理という懸念に前提条件で答える","block":"V2-T-121 自分には無理という懸念に前提条件で答える\n\n出典：S11 p100\n\n原文抜粋：「自分にもそれが再現できる」\n\n原文の説明：センスや学歴が必要だと感じると実践されにくいと説明する。\n\n編集分析：すごい人の結果と読者の第一歩の間に、必要な経験や支援条件を置く。\n\n応用の型：{必要な経験}がある人は{次の作業}。ない人は{先の準備}\n\n適用時の確認：全員に才能不要と保証し、実際の学習条件を消さない。","cleanSummary":"すごい人の結果と読者の第一歩の間に、必要な経験や支援条件を置く。","cleanFormula":"{必要な経験}がある人は{次の作業}。ない人は{先の準備}","cleanExample":"「自分にもそれが再現できる」","cleanCaution":"全員に才能不要と保証し、実際の学習条件を消さない。"},{"id":"V2-T-122","title":"リスク不安と面倒さを別回答にする","block":"V2-T-122 リスク不安と面倒さを別回答にする\n\n出典：S11 p101\n\n原文抜粋：■リスクが怖い系\n\n原文の説明：リスクが怖い系と、作業や勉強が面倒な系を分けて説明する。\n\n編集分析：怖いには安全条件、面倒には作業量の情報が必要で、同じ簡単ですでは答えにならない。\n\n応用の型：リスク：{残る可能性と対策}／負担：{必要時間と担当範囲}\n\n適用時の確認：原文のリスクなんてないという表現を、実際のリスク否定に転用しない。","cleanSummary":"怖いには安全条件、面倒には作業量の情報が必要で、同じ簡単ですでは答えにならない。","cleanFormula":"リスク：{残る可能性と対策}／負担：{必要時間と担当範囲}","cleanExample":"■リスクが怖い系","cleanCaution":"原文のリスクなんてないという表現を、実際のリスク否定に転用しない。"},{"id":"V2-T-123","title":"六つの不参加理由を別々に検索可能にする","block":"V2-T-123 六つの不参加理由を別々に検索可能にする\n\n出典：S11 p102\n\n原文抜粋：６つの本質的グダ要素から自分のジャンルの減点を知る\n\n原文の説明：資源、特殊条件、恐怖、手間、発信者への不信、他手段の六分類を提示する。\n\n編集分析：ひとつの反論処理というラベルでは粗いため、どの質問に答えるかを分岐する。\n\n応用の型：不足している回答は{資源・条件・危険・手間・信用・比較}のどれか\n\n適用時の確認：全分類を全ての原稿に挿入して長文化しない。","cleanSummary":"ひとつの反論処理というラベルでは粗いため、どの質問に答えるかを分岐する。","cleanFormula":"不足している回答は{資源・条件・危険・手間・信用・比較}のどれか","cleanExample":"６つの本質的グダ要素から自分のジャンルの減点を知る","cleanCaution":"全分類を全ての原稿に挿入して長文化しない。"},{"id":"V2-T-152","title":"情報量の多さ自体がためらいになる","block":"V2-T-152 情報量の多さ自体がためらいになる\n\n出典：S11 p304\n\n原文抜粋：・分量が多すぎて消化しきれない\n\n原文の説明：分量が多すぎて消化できない、理論を使いこなせない等をグダ要素として挙げる。\n\n編集分析：量を価値として見せる文章には、選び方や順番の説明が必要になる。\n\n応用の型：全体は{量}だが、今回読むのは{該当するモジュール}だけ\n\n適用時の確認：全員が全資料を一度に読む運用へしない。","cleanSummary":"量を価値として見せる文章には、選び方や順番の説明が必要になる。","cleanFormula":"全体は{量}だが、今回読むのは{該当するモジュール}だけ","cleanExample":"・分量が多すぎて消化しきれない","cleanCaution":"全員が全資料を一度に読む運用へしない。"}]},"plain_language":{"id":"plain_language","title":"わかりやすい具体表現","items":[{"id":"V2-T-031","title":"仕様を使用結果へ翻訳する","block":"V2-T-031 仕様を使用結果へ翻訳する\n\n出典：S13 p68\n\n原文抜粋：「このカメラは望遠端焦点距離400mm以上で\n\n原文の説明：カメラの数値説明だけではピンと来ない顧客の例を示す。\n\n編集分析：専門用語を消すのが目的ではなく、買う人が撮りたいものとの関係を作る。\n\n応用の型：{仕様}があるので、{使う場面}で{達成できる結果}を狙える\n\n適用時の確認：仕様から保証できない性能や結果を飛躍して付け足さない。","cleanSummary":"専門用語を消すのが目的ではなく、買う人が撮りたいものとの関係を作る。","cleanFormula":"{仕様}があるので、{使う場面}で{達成できる結果}を狙える","cleanExample":"「このカメラは望遠端焦点距離400mm以上で","cleanCaution":"仕様から保証できない性能や結果を飛躍して付け足さない。"},{"id":"V2-T-035","title":"だから何で特徴の先を一段掘る","block":"V2-T-035 だから何で特徴の先を一段掘る\n\n出典：S13 p74\n\n原文抜粋：・お客様の「だから何？？」に答える\n\n原文の説明：体育大学出身なら的確な助言、アットホームなら声をかけやすいと変換する。\n\n編集分析：抽象的に顧客目線を意識する代わりに、特徴ごとに一問で具体化する。\n\n応用の型：{特徴}。だから何？→{顧客が行える具体的な動作}\n\n適用時の確認：だから何の答えが便利・効率的だけなら場面まで掘り直す。","cleanSummary":"抽象的に顧客目線を意識する代わりに、特徴ごとに一問で具体化する。","cleanFormula":"{特徴}。だから何？→{顧客が行える具体的な動作}","cleanExample":"・お客様の「だから何？？」に答える","cleanCaution":"だから何の答えが便利・効率的だけなら場面まで掘り直す。"},{"id":"V2-T-036","title":"営業時間を人の一日に置く","block":"V2-T-036 営業時間を人の一日に置く\n\n出典：S13 p74\n\n原文抜粋：朝早くの出勤前でも、夜遅くの仕事帰りでもＯＫ\n\n原文の説明：24時間営業を朝の出勤前・夜の仕事帰りでも使えると説明する。\n\n編集分析：数値を時刻の情報にとどめず、その人の予定に入ることへ置き換える。\n\n応用の型：{利用できる条件}だから、{生活の前後}にも{行為}できる\n\n適用時の確認：営業時間・提供時間は確認済みの範囲に限定する。","cleanSummary":"数値を時刻の情報にとどめず、その人の予定に入ることへ置き換える。","cleanFormula":"{利用できる条件}だから、{生活の前後}にも{行為}できる","cleanExample":"朝早くの出勤前でも、夜遅くの仕事帰りでもＯＫ","cleanCaution":"営業時間・提供時間は確認済みの範囲に限定する。"},{"id":"V2-T-049","title":"商品名を使う場面・組合せ・感触へ分解する","block":"V2-T-049 商品名を使う場面・組合せ・感触へ分解する\n\n出典：S13 p119\n\n原文抜粋：・どんな服とコーディネートするといいのか\n\n原文の説明：服の説明では合う服、使える場所、生地の触り心地を加えるよう勧める。\n\n編集分析：誰でも知る物の名だけで、読者ごとの具体的な選び方を深められる。\n\n応用の型：{物}は{何と一緒に}、{どこで}、{どんな感じで}使えるか\n\n適用時の確認：見ていない実物の触感や品質を捏造しない。","cleanSummary":"誰でも知る物の名だけで、読者ごとの具体的な選び方を深められる。","cleanFormula":"{物}は{何と一緒に}、{どこで}、{どんな感じで}使えるか","cleanExample":"・どんな服とコーディネートするといいのか","cleanCaution":"見ていない実物の触感や品質を捏造しない。"},{"id":"V2-T-109","title":"解決策は実行単位に縮めて説明する","block":"V2-T-109 解決策は実行単位に縮めて説明する\n\n出典：S11 p80\n\n原文抜粋：なるべくシンプルに\n\n原文の説明：著者は簡単そうに、これだけやればよいと伝えることを勧める。\n\n編集分析：原文は考えさせない狙いだが、実装時は理解に必要な工程と負担を見えるようにする。\n\n応用の型：最初に{一つの作業}。次に{具体的な判断}。必要条件は{条件}\n\n原文抜粋：・思考停止させると何が嬉しいかわからない\n\n原文の説明：思考停止という強い語でも、読者にとっての利点が分からなければ刺さらないと述べる。\n\n編集分析：強烈語を削る必要はないが、その語が解決する具体的な状況を付ける。\n\n応用の型：{強い表現}とは、{読者のどの場面がどう変わるか}\n\n適用時の確認：語の強さを根拠や提供内容の代わりにしない。","cleanSummary":"原文は考えさせない狙いだが、実装時は理解に必要な工程と負担を見えるようにする。","cleanFormula":"最初に{一つの作業}。次に{具体的な判断}。必要条件は{条件}","cleanExample":"なるべくシンプルに","cleanCaution":"語の強さを根拠や提供内容の代わりにしない。"}]},"position":{"id":"position","title":"立ち位置・スタンス","items":[{"id":"V2-T-027","title":"分野への需要と人への指名を分ける","block":"V2-T-027 分野への需要と人への指名を分ける\n\n出典：S10 p37\n\n原文抜粋：「〇〇さんから学びたい」\n\n原文の説明：マーケティングを学びたいから、その人のマーケティングを学びたいへ変える説明。\n\n編集分析：分野の説明だけでなく、自分の判断過程や支援範囲が指名理由になるかを検討する。\n\n応用の型：同じ{分野}でも、自分は{具体的な判断・経験・対応}を提供する\n\n適用時の確認：ファンなら何でも売れるという断定を、満足や適合性の代わりにしない。","cleanSummary":"分野の説明だけでなく、自分の判断過程や支援範囲が指名理由になるかを検討する。","cleanFormula":"同じ{分野}でも、自分は{具体的な判断・経験・対応}を提供する","cleanExample":"「〇〇さんから学びたい」","cleanCaution":"ファンなら何でも売れるという断定を、満足や適合性の代わりにしない。"},{"id":"V2-T-048","title":"制作理由を同じ悩みへの応答として書く","block":"V2-T-048 制作理由を同じ悩みへの応答として書く\n\n出典：S13 p116\n\n原文抜粋：だからこの商品を作りました。\n\n原文の説明：自分の悩みが改善し、同じ悩みの人を助けたくて商品を作った流れを示す。\n\n編集分析：自己紹介の経歴を並べる代わりに、何の課題を引き受ける人かを説明する。\n\n応用の型：{経験した困難}から{提供する支援範囲}を作った\n\n適用時の確認：存在しない苦労や救済体験をドラマとして追加しない。","cleanSummary":"自己紹介の経歴を並べる代わりに、何の課題を引き受ける人かを説明する。","cleanFormula":"{経験した困難}から{提供する支援範囲}を作った","cleanExample":"だからこの商品を作りました。","cleanCaution":"存在しない苦労や救済体験をドラマとして追加しない。"},{"id":"V2-T-054","title":"プロフィールを読者の依頼判断に変える","block":"V2-T-054 プロフィールを読者の依頼判断に変える\n\n出典：S13 p125\n\n原文抜粋：「で、あなたは私に何をしてくれるの？」\n\n原文の説明：流派・修業歴より、得意な悩み、受けた後の変化、顧客の報告を示すと説明する。\n\n編集分析：自分の肩書を消すのではなく、相手が何を頼めるかの順番に置き直す。\n\n応用の型：{扱う悩み}→{対応内容}→{根拠}→{相談方法}\n\n適用時の確認：提供範囲を超える結果を約束しない。","cleanSummary":"自分の肩書を消すのではなく、相手が何を頼めるかの順番に置き直す。","cleanFormula":"{扱う悩み}→{対応内容}→{根拠}→{相談方法}","cleanExample":"「で、あなたは私に何をしてくれるの？」","cleanCaution":"提供範囲を超える結果を約束しない。"},{"id":"V2-T-069","title":"欲求の見せ方をアカウントの人物像に合わせる","block":"V2-T-069 欲求の見せ方をアカウントの人物像に合わせる\n\n出典：S02F p227\n\n原文抜粋：僕はキャラ的に\n\n原文の説明：自由な生活の見せ方や言い方を、キャラに合う形へ調整する説明。\n\n編集分析：同じ時間の自由でも、遊び・家族・一人の時間で読者の憧れが変わる。\n\n応用の型：{提供したい変化}を{普段の人物像と矛盾しない場面}で見せる\n\n適用時の確認：見せたい人物像のために生活や実績を捏造しない。","cleanSummary":"同じ時間の自由でも、遊び・家族・一人の時間で読者の憧れが変わる。","cleanFormula":"{提供したい変化}を{普段の人物像と矛盾しない場面}で見せる","cleanExample":"僕はキャラ的に","cleanCaution":"見せたい人物像のために生活や実績を捏造しない。"},{"id":"V2-T-159","title":"自分側と他方の対比を分析データとして扱う","block":"V2-T-159 自分側と他方の対比を分析データとして扱う\n\n出典：S12 p46\n\n原文抜粋：”差”を強調して教育しました。\n\n原文の説明：著者は成果を出す自分側の人間とその他の差を強調したと説明する。\n\n編集分析：所属先への憧れを作る語法。事実の比較と人格の格付けは別に記録する。\n\n応用の型：比較するのは{観察できる行動・条件・結果}に限定する\n\n適用時の確認：人を劣等視して所属や購入を強要する再利用はしない。","cleanSummary":"所属先への憧れを作る語法。事実の比較と人格の格付けは別に記録する。","cleanFormula":"比較するのは{観察できる行動・条件・結果}に限定する","cleanExample":"”差”を強調して教育しました。","cleanCaution":"人を劣等視して所属や購入を強要する再利用はしない。"},{"id":"V2-T-179","title":"商品を望む状態への手段として位置付ける","block":"V2-T-179 商品を望む状態への手段として位置付ける\n\n出典：S12 p94\n\n原文抜粋：掌握が楽園へのチケットです！\n\n原文の説明：理想の世界と現状を描き、掌握をそこへ行くチケットとして表現する。\n\n編集分析：商品名より先に何へ近づく手段かを示す比喩。ただし実際の提供範囲へ戻す。\n\n応用の型：{望む具体的状態}へ進むための{実際に提供する支援}\n\n適用時の確認：買うだけで理想へ到達すると保証しない。","cleanSummary":"商品名より先に何へ近づく手段かを示す比喩。ただし実際の提供範囲へ戻す。","cleanFormula":"{望む具体的状態}へ進むための{実際に提供する支援}","cleanExample":"掌握が楽園へのチケットです！","cleanCaution":"買うだけで理想へ到達すると保証しない。"}]},"price":{"id":"price","title":"価格・価値の見せ方","items":[{"id":"V2-T-160","title":"事前の価格基準づくりを別工程として保管する","block":"V2-T-160 事前の価格基準づくりを別工程として保管する\n\n出典：S12 p47\n\n原文抜粋：10.アンカリングをバグらせる\n\n原文の説明：事前に高い価格を想定させ、発売価格を安く感じさせたと説明する。\n\n編集分析：数字の強烈さとは別に、何を比較基準として置くかが価格の見え方を変える型。\n\n応用の型：{実在する比較対象}と{提供範囲の違い}を示して料金を説明する\n\n適用時の確認：架空の通常価格、誰も払っていない相場、回収保証を作らない。","cleanSummary":"数字の強烈さとは別に、何を比較基準として置くかが価格の見え方を変える型。","cleanFormula":"{実在する比較対象}と{提供範囲の違い}を示して料金を説明する","cleanExample":"10.アンカリングをバグらせる","cleanCaution":"架空の通常価格、誰も払っていない相場、回収保証を作らない。"}]},"problem":{"id":"problem","title":"悩み・痛みの場面描写","items":[{"id":"V2-T-002","title":"集まった人数と商品への関心を分ける","block":"V2-T-002 集まった人数と商品への関心を分ける\n\n出典：S10 p11\n\n原文抜粋：ただ人を集めたって興味がなければ商品購入には至りません\n\n原文の説明：興味のない人にダイエットや保険の利点を説明しても響かないという例を使う。\n\n編集分析：人数の問題に見える不振を、集まった人が何を欲しているかという問題に切り替える。","cleanSummary":"人数の問題に見える不振を、集まった人が何を欲しているかという問題に切り替える。","cleanFormula":"","cleanExample":"ただ人を集めたって興味がなければ商品購入には至りません","cleanCaution":""},{"id":"V2-T-108","title":"読者の現状と手段の関係を説明する","block":"V2-T-108 読者の現状と手段の関係を説明する\n\n出典：S11 p79\n\n原文抜粋：読者の気づいてない原因を\n\n原文の説明：商品が欲しくなる前に売っているなど、気づいていない原因を指摘する例。\n\n編集分析：単なるダメ出しではなく、何が起きる前に何をしていたのかという順番を示す。\n\n応用の型：{必要な前段}がないまま{後段}をしていた→先に{確認作業}\n\n適用時の確認：読者の行動ログなしに、その人の失敗原因だと断言しない。","cleanSummary":"単なるダメ出しではなく、何が起きる前に何をしていたのかという順番を示す。","cleanFormula":"{必要な前段}がないまま{後段}をしていた→先に{確認作業}","cleanExample":"読者の気づいてない原因を","cleanCaution":"読者の行動ログなしに、その人の失敗原因だと断言しない。"},{"id":"V2-T-148","title":"悩みを痛感するタイミングで書く","block":"V2-T-148 悩みを痛感するタイミングで書く\n\n出典：S11 p298\n\n原文抜粋：痛感するシーンはどこですか？\n\n原文の説明：稼げないなどの漠然とした悩みではなく、後発の成果や反応のない配布を見た瞬間を挙げる。\n\n編集分析：悩みの名詞を、目の前で起きる出来事と本人の行動へ変換する。\n\n応用の型：{期待してしたこと}の後、{見た表示・受けた反応}で{困り事}に気づく\n\n適用時の確認：感情を本人に聞いていない場合、仮説の場面として扱う。","cleanSummary":"悩みの名詞を、目の前で起きる出来事と本人の行動へ変換する。","cleanFormula":"{期待してしたこと}の後、{見た表示・受けた反応}で{困り事}に気づく","cleanExample":"痛感するシーンはどこですか？","cleanCaution":"感情を本人に聞いていない場合、仮説の場面として扱う。"},{"id":"V2-T-149","title":"解決しようとしている行動も悩みの材料にする","block":"V2-T-149 解決しようとしている行動も悩みの材料にする\n\n出典：S11 p300\n\n原文抜粋：読者が今解決のためにやってる行動を\n\n原文の説明：買い漁る、分析する、AIに書かせるなど、今している行動の列挙で共感を作る。\n\n編集分析：痛いだけの言葉にせず、その人がすでに努力している過程を認識する。\n\n応用の型：{試したこと}も{次に試したこと}もやった。それでも{残る課題}\n\n適用時の確認：既存の努力を全て無意味と断定して否定しない。","cleanSummary":"痛いだけの言葉にせず、その人がすでに努力している過程を認識する。","cleanFormula":"{試したこと}も{次に試したこと}もやった。それでも{残る課題}","cleanExample":"読者が今解決のためにやってる行動を","cleanCaution":"既存の努力を全て無意味と断定して否定しない。"}]},"proof":{"id":"proof","title":"実績・根拠の示し方","items":[{"id":"V2-T-012","title":"小さな実績を最初の証拠にする","block":"V2-T-012 小さな実績を最初の証拠にする\n\n出典：S10 p16\n\n原文抜粋：なのでまずは小さくてもいいから実績を作りましょう\n\n原文の説明：著者は実績ゼロでの発信より、小さくても実績を作ることを勧める。\n\n編集分析：証拠を大きく盛るのではなく、小さな前後差を記録できる課題を選ぶ。\n\n応用の型：{試した条件}で{変わった項目}を記録し、過程と一緒に見せる\n\n適用時の確認：規模の小さい一例を一般的な再現率にしない。","cleanSummary":"証拠を大きく盛るのではなく、小さな前後差を記録できる課題を選ぶ。","cleanFormula":"{試した条件}で{変わった項目}を記録し、過程と一緒に見せる","cleanExample":"なのでまずは小さくてもいいから実績を作りましょう","cleanCaution":"規模の小さい一例を一般的な再現率にしない。"},{"id":"V2-T-013","title":"第三者の実績の借用と帰属を分ける","block":"V2-T-013 第三者の実績の借用と帰属を分ける\n\n出典：S10 p16\n\n原文抜粋：実績が無けれりゃ人の実績を借りればいいし\n\n原文の説明：実績・影響力・商品がなければ他者のものを借りるという主張。\n\n編集分析：紹介対象の信頼を活用する型として保管する一方、誰の実績かを保持する必要がある。\n\n応用の型：{第三者名}の{確認できる結果}を、{自分が紹介する理由}と区別して示す\n\n適用時の確認：紹介実績を自分の実績として書かない。関係性や成果の帰属を捏造しない。","cleanSummary":"紹介対象の信頼を活用する型として保管する一方、誰の実績かを保持する必要がある。","cleanFormula":"{第三者名}の{確認できる結果}を、{自分が紹介する理由}と区別して示す","cleanExample":"実績が無けれりゃ人の実績を借りればいいし","cleanCaution":"紹介実績を自分の実績として書かない。関係性や成果の帰属を捏造しない。"},{"id":"V2-T-041","title":"口コミを変化の経路として読む","block":"V2-T-041 口コミを変化の経路として読む\n\n出典：S13 p107\n\n原文抜粋：・リアルなBEFORE / AFTER\n\n原文の説明：生の声が理想の未来や感情の上下を伝える方法として提示される。\n\n編集分析：感想を星の数だけでなく、購入前の不安・試行・変化の順に分解する。\n\n応用の型：{以前の状況}→{実施したこと}→{本人が感じた変化}\n\n適用時の確認：架空レビューを作らない。成果の真偽や典型性は別途確認する。","cleanSummary":"感想を星の数だけでなく、購入前の不安・試行・変化の順に分解する。","cleanFormula":"{以前の状況}→{実施したこと}→{本人が感じた変化}","cleanExample":"・リアルなBEFORE / AFTER","cleanCaution":"架空レビューを作らない。成果の真偽や典型性は別途確認する。"},{"id":"V2-T-043","title":"未完了の変化を消さずに残す","block":"V2-T-043 未完了の変化を消さずに残す\n\n出典：S13 p111\n\n原文抜粋：以前に比べ、まだ若干ウエストはきつめですが…苦笑\n\n原文の説明：掲載された口コミには、まだ若干きついという留保も含まれる。\n\n編集分析：完全成功だけでなく途中の具体的な違いが、読者の生活に近い判断材料になる。\n\n応用の型：{できるようになったこと}。ただし{まだ残っている課題}はある\n\n適用時の確認：留保を削って成果を誇張しない。","cleanSummary":"完全成功だけでなく途中の具体的な違いが、読者の生活に近い判断材料になる。","cleanFormula":"{できるようになったこと}。ただし{まだ残っている課題}はある","cleanExample":"以前に比べ、まだ若干ウエストはきつめですが…苦笑","cleanCaution":"留保を削って成果を誇張しない。"},{"id":"V2-T-044","title":"レビューを劇的に加工しない","block":"V2-T-044 レビューを劇的に加工しない\n\n出典：S13 p112\n\n原文抜粋：ごく普通のレビューでも\n\n原文の説明：普通のレビューでも共通の悩みや自分にもできそうという感情が動くと述べる。\n\n編集分析：読者に似た出発点と具体的変化があれば、過激な形容詞は必須ではない。\n\n応用の型：{利用者本人の言葉}から{出発点・行動・変化}を抜き出す\n\n適用時の確認：本人の言い方を勝手に感動物語へ作り替えない。","cleanSummary":"読者に似た出発点と具体的変化があれば、過激な形容詞は必須ではない。","cleanFormula":"{利用者本人の言葉}から{出発点・行動・変化}を抜き出す","cleanExample":"ごく普通のレビューでも","cleanCaution":"本人の言い方を勝手に感動物語へ作り替えない。"},{"id":"V2-T-045","title":"実際の利用から最初の声を集める","block":"V2-T-045 実際の利用から最初の声を集める\n\n出典：S13 p113\n\n原文抜粋：・１件でもレビューをGETせよ\n\n原文の説明：無料鑑定や格安モニターで実際の感想を集める方法を挙げる。\n\n編集分析：プロフィールの装飾より、何を提供するとどの反応が返るかを確認する工程。\n\n応用の型：{提供範囲}を試してもらい、{困った点・役立った点}を聞く\n\n適用時の確認：感想取得を購入や高評価の強制に変えない。","cleanSummary":"プロフィールの装飾より、何を提供するとどの反応が返るかを確認する工程。","cleanFormula":"{提供範囲}を試してもらい、{困った点・役立った点}を聞く","cleanExample":"・１件でもレビューをGETせよ","cleanCaution":"感想取得を購入や高評価の強制に変えない。"},{"id":"V2-T-073","title":"体感の倍率を実測結果と分ける","block":"V2-T-073 体感の倍率を実測結果と分ける\n\n出典：S02F p234\n\n原文抜粋：（体感です）\n\n原文の説明：著者は一部の訴求差を体感の大きさとして説明する。\n\n編集分析：同じ数字でも、測定値・仮例・比喩・体感を別ラベルにする。\n\n応用の型：{数値}の根拠は{実測・著者の体感・例示}のどれか明記\n\n適用時の確認：体感の5倍を実験済みの改善率として使わない。","cleanSummary":"同じ数字でも、測定値・仮例・比喩・体感を別ラベルにする。","cleanFormula":"{数値}の根拠は{実測・著者の体感・例示}のどれか明記","cleanExample":"（体感です）","cleanCaution":"体感の5倍を実験済みの改善率として使わない。"},{"id":"V2-T-075","title":"未来像に使う画像と実績証拠を分ける","block":"V2-T-075 未来像に使う画像と実績証拠を分ける\n\n出典：S02F p239\n\n原文抜粋：徹底的に画像と動画を使いましょう。\n\n原文の説明：画像を使って具体性や信用を補う説明。\n\n編集分析：理想を描くイメージ画像と、起きたことを示すスクリーンショットでは証拠能力が違う。\n\n応用の型：イメージ：{理想の場面}／記録：{日時・条件のある実データ}\n\n適用時の確認：AI画像や他者の画面を、自分の成果の証拠として提示しない。","cleanSummary":"理想を描くイメージ画像と、起きたことを示すスクリーンショットでは証拠能力が違う。","cleanFormula":"イメージ：{理想の場面}／記録：{日時・条件のある実データ}","cleanExample":"徹底的に画像と動画を使いましょう。","cleanCaution":"AI画像や他者の画面を、自分の成果の証拠として提示しない。"},{"id":"V2-T-114","title":"理由づけの素材を種類別に扱う","block":"V2-T-114 理由づけの素材を種類別に扱う\n\n出典：S11 p84\n\n原文抜粋：自分の体験談\n\n原文の説明：体験談、第三者事例、具体例、名言、歴史、理論を根拠に使う例として列挙する。\n\n編集分析：説明を分かりやすくする例と、因果を裏付ける証拠を分ける。\n\n応用の型：主張{何が言える}に対し、{体験・例・理論}の役割を明記する\n\n適用時の確認：名言やもっともらしい理論だけで効果を証明したことにしない。","cleanSummary":"説明を分かりやすくする例と、因果を裏付ける証拠を分ける。","cleanFormula":"主張{何が言える}に対し、{体験・例・理論}の役割を明記する","cleanExample":"自分の体験談","cleanCaution":"名言やもっともらしい理論だけで効果を証明したことにしない。"}]},"quality":{"id":"quality","title":"推敲・品質チェック","items":[{"id":"V2-T-033","title":"詳しい説明と欲しくなる説明を区別する","block":"V2-T-033 詳しい説明と欲しくなる説明を区別する\n\n出典：S13 p72\n\n原文抜粋：「長く詳しく説明しているから」\n\n原文の説明：ジムの長文が魅力的なのは長さではなく何が達成できるかに焦点があるからと説明する。\n\n編集分析：情報量を増やす前に、一文ずつ読者にとっての作用を確認する。\n\n応用の型：{説明文}→この一文で読者は{できること}を想像できるか\n\n適用時の確認：長文化そのものを深さや説得力の代理指標にしない。","cleanSummary":"情報量を増やす前に、一文ずつ読者にとっての作用を確認する。","cleanFormula":"{説明文}→この一文で読者は{できること}を想像できるか","cleanExample":"「長く詳しく説明しているから」","cleanCaution":"長文化そのものを深さや説得力の代理指標にしない。"},{"id":"V2-T-039","title":"感情振動の比喩と科学説明を分ける","block":"V2-T-039 感情振動の比喩と科学説明を分ける\n\n出典：S13 p87\n\n原文抜粋：ちょっと乱暴な説明でしたし\n\n原文の説明：著者自身が、厳密には合っていない部分があるかもしれないと説明を留保する。\n\n編集分析：麻薬・電気・快楽物質の強烈語は、機序の証明ではなく著者のイメージ説明として扱う。\n\n応用の型：著者の比喩：{原語}。文章上の働き：{緊張・解放の配列}\n\n適用時の確認：神経伝達物質が必ず出る、依存を起こせるなどの科学断定にしない。","cleanSummary":"麻薬・電気・快楽物質の強烈語は、機序の証明ではなく著者のイメージ説明として扱う。","cleanFormula":"著者の比喩：{原語}。文章上の働き：{緊張・解放の配列}","cleanExample":"ちょっと乱暴な説明でしたし","cleanCaution":"神経伝達物質が必ず出る、依存を起こせるなどの科学断定にしない。"},{"id":"V2-T-052","title":"重い事情が購入を妨げる反例を持つ","block":"V2-T-052 重い事情が購入を妨げる反例を持つ\n\n出典：S13 p121\n\n原文抜粋：逆に重くて\n\n原文の説明：祖父の形見を生活苦で売る例は、逆に重くて買いづらいと留保する。\n\n編集分析：感情の強さと欲しさを同じ指標にしないための反例。\n\n応用の型：{書き手の事情}を読んで、読み手は{使用場面}を想像できるか\n\n適用時の確認：同情・罪悪感だけで高額購入へ追い込む文章にしない。","cleanSummary":"感情の強さと欲しさを同じ指標にしないための反例。","cleanFormula":"{書き手の事情}を読んで、読み手は{使用場面}を想像できるか","cleanExample":"逆に重くて","cleanCaution":"同情・罪悪感だけで高額購入へ追い込む文章にしない。"},{"id":"V2-T-057","title":"願望の対象化と結果保証を区別する","block":"V2-T-057 願望の対象化と結果保証を区別する\n\n出典：S13 p130\n\n原文抜粋：約束しているわけではないので\n\n原文の説明：著者はプロポーズされたい人向けという表現を、必ずプロポーズされるという断定と区別する。\n\n編集分析：願望と提供結果を別フィールドにするためのカード。著者の問題ないという法的評価は継承しない。\n\n応用の型：対象の希望：{願い}。提供する内容：{実際の支援}\n\n適用時の確認：対象者の書き方でも暗黙の成果保証になる可能性を見落とさない。","cleanSummary":"願望と提供結果を別フィールドにするためのカード。著者の問題ないという法的評価は継承しない。","cleanFormula":"対象の希望：{願い}。提供する内容：{実際の支援}","cleanExample":"約束しているわけではないので","cleanCaution":"対象者の書き方でも暗黙の成果保証になる可能性を見落とさない。"},{"id":"V2-T-058","title":"型が同じでも言葉は相手に合わせる","block":"V2-T-058 型が同じでも言葉は相手に合わせる\n\n出典：S13 p133\n\n原文抜粋：相手に合わせて\n\n原文の説明：定型文が通用する例を認めつつ、それは望む未来に共通点が多いからだと説明する。\n\n編集分析：文型の再利用と独自文言の丸写しを区別する。対象の違いを埋めるのは具体語。\n\n応用の型：{元の役割・順番}を保ち、{対象の言葉・場面}を取り直す\n\n適用時の確認：成功文言を市場も対象も違う文章へ無条件でコピーしない。","cleanSummary":"文型の再利用と独自文言の丸写しを区別する。対象の違いを埋めるのは具体語。","cleanFormula":"{元の役割・順番}を保ち、{対象の言葉・場面}を取り直す","cleanExample":"相手に合わせて","cleanCaution":"成功文言を市場も対象も違う文章へ無条件でコピーしない。"},{"id":"V2-T-064","title":"当時のアルゴリズム解釈を隔離する","block":"V2-T-064 当時のアルゴリズム解釈を隔離する\n\n出典：S02F p205\n\n原文抜粋：＊自らコードをみて確認したものではなく、\n\n原文の説明：著者はアルゴリズムのコードを自分で確かめていない旨を留保しつつ解説している。\n\n編集分析：資料内の留保を失わず、文章技法と当時の運用仮説を別の参照先にする。\n\n応用の型：過去の運用仮説：{主張・時点・確認方法}／文章原理：{別の根拠}\n\n適用時の確認：2023年の評価係数や仕様を現在のXの事実として使わない。","cleanSummary":"資料内の留保を失わず、文章技法と当時の運用仮説を別の参照先にする。","cleanFormula":"過去の運用仮説：{主張・時点・確認方法}／文章原理：{別の根拠}","cleanExample":"＊自らコードをみて確認したものではなく、","cleanCaution":"2023年の評価係数や仕様を現在のXの事実として使わない。"},{"id":"V2-T-082","title":"他者の反応はその人の通常値と比べる","block":"V2-T-082 他者の反応はその人の通常値と比べる\n\n出典：S02F p338\n\n原文抜粋：普段の反応数を参考にしてみてください。\n\n原文の説明：いいねが多い基準はアカウントで異なり、普段の反応を参考にするという説明。\n\n編集分析：有名人の絶対数だけで型を選ばず、同じ発信者の中で相対的に伸びたものを見る。\n\n応用の型：同一アカウントで{通常反応}と{対象投稿の反応}を比較する\n\n適用時の確認：一件の大きな数字を語の因果効果とみなさない。","cleanSummary":"有名人の絶対数だけで型を選ばず、同じ発信者の中で相対的に伸びたものを見る。","cleanFormula":"同一アカウントで{通常反応}と{対象投稿の反応}を比較する","cleanExample":"普段の反応数を参考にしてみてください。","cleanCaution":"一件の大きな数字を語の因果効果とみなさない。"},{"id":"V2-T-106","title":"資料内で認められた複数原因を残す","block":"V2-T-106 資料内で認められた複数原因を残す\n\n出典：S11 p77\n\n原文抜粋：複数の要因が絡み合ってるのも多い。\n\n原文の説明：著者自身、稼げない原因は人それぞれで複数要因が絡む場合が多いと説明する。\n\n編集分析：単純な販売ロジックの引用時にも、同資料が認めた複雑さを削除しない。\n\n応用の型：{主因の仮説}を扱う。ただし{他に確認する条件}もある\n\n適用時の確認：これだけで全解決という販売文言を原因の証明として扱わない。","cleanSummary":"単純な販売ロジックの引用時にも、同資料が認めた複雑さを削除しない。","cleanFormula":"{主因の仮説}を扱う。ただし{他に確認する条件}もある","cleanExample":"複数の要因が絡み合ってるのも多い。","cleanCaution":"これだけで全解決という販売文言を原因の証明として扱わない。"},{"id":"V2-T-115","title":"納得感と理論の適用範囲を分離する","block":"V2-T-115 納得感と理論の適用範囲を分離する\n\n出典：S11 p85\n\n原文抜粋：本当に成立するかなんてわかりませんし\n\n原文の説明：著者は紹介した理論がその場面で成立するか分からないと述べ、納得感を重視する。\n\n編集分析：原文の販売論を保存しつつ、それを科学的に妥当というラベルに昇格させない。\n\n応用の型：理論の引用：{原文}／適用可否：{未検証}／文章上の役割：{理解補助}\n\n適用時の確認：理論名を見つけただけで文章生成の根拠として無条件に採用しない。","cleanSummary":"原文の販売論を保存しつつ、それを科学的に妥当というラベルに昇格させない。","cleanFormula":"理論の引用：{原文}／適用可否：{未検証}／文章上の役割：{理解補助}","cleanExample":"本当に成立するかなんてわかりませんし","cleanCaution":"理論名を見つけただけで文章生成の根拠として無条件に採用しない。"},{"id":"V2-T-136","title":"メモや保存の要求には中身を対応させる","block":"V2-T-136 メモや保存の要求には中身を対応させる\n\n出典：S11 p172\n\n原文抜粋：内容が薄すぎると信頼が削れて\n\n原文の説明：メモを促しても内容が薄いと信頼を削るという留保がある。\n\n編集分析：保存しての命令を強める前に、あとで使える具体物があるかを見る。\n\n応用の型：保存対象は{手順・判断基準・例文}。使うのは{具体的な場面}\n\n適用時の確認：保存必須と言うだけで保存価値を作ったことにしない。","cleanSummary":"保存しての命令を強める前に、あとで使える具体物があるかを見る。","cleanFormula":"保存対象は{手順・判断基準・例文}。使うのは{具体的な場面}","cleanExample":"内容が薄すぎると信頼が削れて","cleanCaution":"保存必須と言うだけで保存価値を作ったことにしない。"},{"id":"V2-T-137","title":"限定性は実際の提供条件と照合する","block":"V2-T-137 限定性は実際の提供条件と照合する\n\n出典：S11 p173\n\n原文抜粋：期限が来たら本当に消します。\n\n原文の説明：期間限定と告知したものは期限が来たら実際に消すと説明する。\n\n編集分析：今すぐの理由を語の強さではなく、実際の条件へ接続する。\n\n応用の型：{終了日時}に{何が終わり何が残るか}を示す\n\n適用時の確認：偽の残席や延々と繰り返す最終締切を生成しない。","cleanSummary":"今すぐの理由を語の強さではなく、実際の条件へ接続する。","cleanFormula":"{終了日時}に{何が終わり何が残るか}を示す","cleanExample":"期限が来たら本当に消します。","cleanCaution":"偽の残席や延々と繰り返す最終締切を生成しない。"},{"id":"V2-T-169","title":"書き手の満足と読者の関心を別評価にする","block":"V2-T-169 書き手の満足と読者の関心を別評価にする\n\n出典：S12 p70\n\n原文抜粋：読者がみてワクワクする内容は\n\n原文の説明：発信者が良いと思う言葉と、読者がワクワクする内容は一致しないと説明する。\n\n編集分析：同業者の高評価だけで決めず、読者に何の話と見えたかを確認する。\n\n応用の型：この一行は{誰向け・何が分かる話}だと思ったか聞く\n\n適用時の確認：褒め言葉の数だけを理解の証拠にしない。","cleanSummary":"同業者の高評価だけで決めず、読者に何の話と見えたかを確認する。","cleanFormula":"この一行は{誰向け・何が分かる話}だと思ったか聞く","cleanExample":"読者がみてワクワクする内容は","cleanCaution":"褒め言葉の数だけを理解の証拠にしない。"},{"id":"V2-T-171","title":"大きすぎる数字が刺さらない反例を保存する","block":"V2-T-171 大きすぎる数字が刺さらない反例を保存する\n\n出典：S12 p73\n\n原文抜粋：・1.4億という数字がデカすぎて現実味がない\n\n原文の説明：1.4億の数字が大きすぎ、思考停止の便益も伝わらず伸びにくかったと振り返る。\n\n編集分析：数字を大きくすれば必ず強いというルールへの反例。理解可能な場面が必要。\n\n応用の型：巨大な実績{数値}より、読者の{今変えたい作業}との接点を示す\n\n適用時の確認：著者の振り返りを実験で確定した因果と扱わない。","cleanSummary":"数字を大きくすれば必ず強いというルールへの反例。理解可能な場面が必要。","cleanFormula":"巨大な実績{数値}より、読者の{今変えたい作業}との接点を示す","cleanExample":"・1.4億という数字がデカすぎて現実味がない","cleanCaution":"著者の振り返りを実験で確定した因果と扱わない。"},{"id":"V2-T-180","title":"長いほど売れるという主張を条件付きで保管する","block":"V2-T-180 長いほど売れるという主張を条件付きで保管する\n\n出典：S12 p96\n\n原文抜粋：7.セールスレターは長くかけ。\n\n原文の説明：著者は迷って最後まで読む人へ必要な情報を入れるため長いレターにしていると説明する。\n\n編集分析：原文の長さ肯定を保持しながら、短文変換の文字数固定ルールとは別のモードで使う。\n\n応用の型：検討者がまだ聞きたい{質問}への回答を追加する\n\n適用時の確認：長いせいで売れないことはないという断定を普遍ルールにしない。","cleanSummary":"原文の長さ肯定を保持しながら、短文変換の文字数固定ルールとは別のモードで使う。","cleanFormula":"検討者がまだ聞きたい{質問}への回答を追加する","cleanExample":"7.セールスレターは長くかけ。","cleanCaution":"長いせいで売れないことはないという断定を普遍ルールにしない。"}]},"read_reason":{"id":"read_reason","title":"今読む理由づくり","items":[{"id":"V2-T-133","title":"何を説明するかの前に読む理由を置く","block":"V2-T-133 何を説明するかの前に読む理由を置く\n\n出典：S11 p167\n\n原文抜粋：1.なぜその記事を読むべきか\n\n原文の説明：なぜその記事を読むべきかを冒頭で説明するよう勧める。\n\n編集分析：初見の読者にとっての課題と、この文章の内容を接続する。\n\n応用の型：{今困る場面}の{判断}を整理するために{本文の内容}を読む\n\n適用時の確認：毎回長い前置きを義務化せず、すでに目的が明確な依頼では短くする。","cleanSummary":"初見の読者にとっての課題と、この文章の内容を接続する。","cleanFormula":"{今困る場面}の{判断}を整理するために{本文の内容}を読む","cleanExample":"1.なぜその記事を読むべきか","cleanCaution":"毎回長い前置きを義務化せず、すでに目的が明確な依頼では短くする。"},{"id":"V2-T-134","title":"読む理由の次に学べる範囲を明示する","block":"V2-T-134 読む理由の次に学べる範囲を明示する\n\n出典：S11 p170\n\n原文抜粋：2.その記事で学べる内容\n\n原文の説明：なぜの後に最後まで読むと何が分かるかを示すと説明する。\n\n編集分析：謎だけで引っ張らず、読了して得る具体的な判断を約束する。\n\n応用の型：ここでは{比較軸}と{使う場面}を、{具体例}で示す\n\n適用時の確認：本文に含まれない知識や配布物を予告しない。","cleanSummary":"謎だけで引っ張らず、読了して得る具体的な判断を約束する。","cleanFormula":"ここでは{比較軸}と{使う場面}を、{具体例}で示す","cleanExample":"2.その記事で学べる内容","cleanCaution":"本文に含まれない知識や配布物を予告しない。"},{"id":"V2-T-135","title":"読了のメリットと実践後の未来を分ける","block":"V2-T-135 読了のメリットと実践後の未来を分ける\n\n出典：S11 p171\n\n原文抜粋：その先の未来ですね。\n\n原文の説明：記事で学べる内容のさらに先に得られる未来を描くと説明する。\n\n編集分析：読むだけで得る理解と、実際に取り組んで変わる可能性を別段階にする。\n\n応用の型：読むと{判断が分かる}。実践では{確かめる変化}を目指す\n\n適用時の確認：読むだけと実践が必要な成果を同一視しない。","cleanSummary":"読むだけで得る理解と、実際に取り組んで変わる可能性を別段階にする。","cleanFormula":"読むと{判断が分かる}。実践では{確かめる変化}を目指す","cleanExample":"その先の未来ですね。","cleanCaution":"読むだけと実践が必要な成果を同一視しない。"},{"id":"V2-T-138","title":"後半の具体的な価値を導入で予告する","block":"V2-T-138 後半の具体的な価値を導入で予告する\n\n出典：S11 p173\n\n原文抜粋：必ず導入でも告知します。\n\n原文の説明：最後の特典や面白い内容を、導入や中盤でも告知する。\n\n編集分析：結末を隠すだけでなく、読むと何を受け取れるのかを明らかにする。\n\n応用の型：後半では{実例・手順・条件}まで見せる\n\n適用時の確認：最後まで読まないと重要条件が分からない構成にしない。","cleanSummary":"結末を隠すだけでなく、読むと何を受け取れるのかを明らかにする。","cleanFormula":"後半では{実例・手順・条件}まで見せる","cleanExample":"必ず導入でも告知します。","cleanCaution":"最後まで読まないと重要条件が分からない構成にしない。"}]},"research":{"id":"research","title":"リサーチ・材料集め","items":[{"id":"V2-T-141","title":"商品情報は一文のテーマから記録する","block":"V2-T-141 商品情報は一文のテーマから記録する\n\n出典：S11 p287\n\n原文抜粋：❶商品テーマはなんですか？\n\n原文の説明：商品分析の最初に何の商品かをひとことで説明するよう求める。\n\n編集分析：商品が何を扱うかと、その後の強み・販売理由を混ぜずに保管する。\n\n応用の型：この商品は{対象}が{作業・判断}を学ぶための{提供形態}\n\n適用時の確認：一文に全てのメリットを詰めない。","cleanSummary":"商品が何を扱うかと、その後の強み・販売理由を混ぜずに保管する。","cleanFormula":"この商品は{対象}が{作業・判断}を学ぶための{提供形態}","cleanExample":"❶商品テーマはなんですか？","cleanCaution":"一文に全てのメリットを詰めない。"},{"id":"V2-T-142","title":"テーマと提供内容の詳しさを分ける","block":"V2-T-142 テーマと提供内容の詳しさを分ける\n\n出典：S11 p288\n\n原文抜粋：❸どんな教材ですか？（コンセプト）\n\n原文の説明：テーマに続き、どんな教材を作ろうとしたのかを具体的に掘る。\n\n編集分析：同じ教育というテーマでも、理論・実践・実例・作業補助などの差を表に出す。\n\n応用の型：{テーマ}を{どの場面で使える内容}まで扱う\n\n適用時の確認：実際にない支援や実例を含むように見せない。","cleanSummary":"同じ教育というテーマでも、理論・実践・実例・作業補助などの差を表に出す。","cleanFormula":"{テーマ}を{どの場面で使える内容}まで扱う","cleanExample":"❸どんな教材ですか？（コンセプト）","cleanCaution":"実際にない支援や実例を含むように見せない。"},{"id":"V2-T-143","title":"素材の洗い出しと文章の組立てを分ける","block":"V2-T-143 素材の洗い出しと文章の組立てを分ける\n\n出典：S11 p289\n\n原文抜粋：ロジックを組む作業を分けるためです。\n\n原文の説明：著者はシートでアイデアを出す作業とロジックを組む作業を分けると説明する。\n\n編集分析：大量データは素材の保管、生成は目的に応じた選択という二工程にする根拠。\n\n応用の型：先に{事実・場面・疑問・語}を集める→次に{今回の型}を選ぶ\n\n適用時の確認：検索で見つけた素材を全部一つの文章へ融合しない。","cleanSummary":"大量データは素材の保管、生成は目的に応じた選択という二工程にする根拠。","cleanFormula":"先に{事実・場面・疑問・語}を集める→次に{今回の型}を選ぶ","cleanExample":"ロジックを組む作業を分けるためです。","cleanCaution":"検索で見つけた素材を全部一つの文章へ融合しない。"},{"id":"V2-T-144","title":"競合手段と競合商品を別に調べる","block":"V2-T-144 競合手段と競合商品を別に調べる\n\n出典：S11 p291\n\n原文抜粋：❹競合の手段は何がありますか？（仮想敵）\n\n原文の説明：商品分析で異なる解決手段と、同ジャンル商品の不満点を別項目にする。\n\n編集分析：何をするかの比較と、誰から買うかの比較は異なる検討段階。\n\n応用の型：手段比較{A/B}／同じ手段の商品比較{提供範囲・条件}\n\n適用時の確認：相手の選択肢を一括して劣ったものと決めつけない。","cleanSummary":"何をするかの比較と、誰から買うかの比較は異なる検討段階。","cleanFormula":"手段比較{A/B}／同じ手段の商品比較{提供範囲・条件}","cleanExample":"❹競合の手段は何がありますか？（仮想敵）","cleanCaution":"相手の選択肢を一括して劣ったものと決めつけない。"},{"id":"V2-T-145","title":"強みは問題提起の選択理由になる","block":"V2-T-145 強みは問題提起の選択理由になる\n\n出典：S11 p293\n\n原文抜粋：強みとして押し出せます。\n\n原文の説明：商品の強みが明確だと、どの原因や問題を押し出すかを考えやすいと説明する。\n\n編集分析：ただ強烈な悩みを選ぶのではなく、実際の支援で答えられる論点を選ぶ。\n\n応用の型：強み{何を具体的に提供する}→それが必要な{場面}\n\n適用時の確認：強みがあることだけで、顧客の原因もそれだと決めない。","cleanSummary":"ただ強烈な悩みを選ぶのではなく、実際の支援で答えられる論点を選ぶ。","cleanFormula":"強み{何を具体的に提供する}→それが必要な{場面}","cleanExample":"強みとして押し出せます。","cleanCaution":"強みがあることだけで、顧客の原因もそれだと決めない。"},{"id":"V2-T-146","title":"商品を作ったきっかけを問題提起の材料にする","block":"V2-T-146 商品を作ったきっかけを問題提起の材料にする\n\n出典：S11 p293\n\n原文抜粋：❼その商品を出そうと思ったきっかけはなんですか？\n\n原文の説明：制作のきっかけには既存の方法への不満や未解決の課題があると示す。\n\n編集分析：理念という抽象語を、見過ごせなかった具体的な不便や不足へ落とす。\n\n応用の型：{現場で見た困り事}に対して{何を用意したか}\n\n適用時の確認：競合の実際の提供内容を読まずに欠点を捏造しない。","cleanSummary":"理念という抽象語を、見過ごせなかった具体的な不便や不足へ落とす。","cleanFormula":"{現場で見た困り事}に対して{何を用意したか}","cleanExample":"❼その商品を出そうと思ったきっかけはなんですか？","cleanCaution":"競合の実際の提供内容を読まずに欠点を捏造しない。"},{"id":"V2-T-147","title":"提供後の着地点を先に決める","block":"V2-T-147 提供後の着地点を先に決める\n\n出典：S11 p295\n\n原文抜粋：ゴール地点ですね！\n\n原文の説明：どんな理想の未来へ連れていくかを商品分析の最後に置く。\n\n編集分析：語の強さを上げる前に、納品後に顧客がどんな判断・作業を行えるかを限定する。\n\n応用の型：終了時に{顧客が自分でできる具体的なこと}\n\n適用時の確認：支援範囲より遠い人生の成功まで約束を伸ばさない。","cleanSummary":"語の強さを上げる前に、納品後に顧客がどんな判断・作業を行えるかを限定する。","cleanFormula":"終了時に{顧客が自分でできる具体的なこと}","cleanExample":"ゴール地点ですね！","cleanCaution":"支援範囲より遠い人生の成功まで約束を伸ばさない。"},{"id":"V2-T-150","title":"原因の候補と読者の事実を別管理する","block":"V2-T-150 原因の候補と読者の事実を別管理する\n\n出典：S11 p301\n\n原文抜粋：根本原因はなんですか？\n\n原文の説明：読者がうまくいかない根本原因を分析し、問題提起へ使うと説明する。\n\n編集分析：資料の原因候補を検索辞書にしつつ、個別顧客で成立するかは別の確認にする。\n\n応用の型：候補{原因}に対し、確認する事実は{行動・数値・提供内容}\n\n適用時の確認：競合レターが主張する原因を、そのまま客観的真実にしない。","cleanSummary":"資料の原因候補を検索辞書にしつつ、個別顧客で成立するかは別の確認にする。","cleanFormula":"候補{原因}に対し、確認する事実は{行動・数値・提供内容}","cleanExample":"根本原因はなんですか？","cleanCaution":"競合レターが主張する原因を、そのまま客観的真実にしない。"},{"id":"V2-T-153","title":"買うと決めたときの理由を収集する","block":"V2-T-153 買うと決めたときの理由を収集する\n\n出典：S11 p305\n\n原文抜粋：6.読者が商品を買うきっかけになりそうな\n\n原文の説明：読者が何を理由に買い、どんな未来を想像したかを考える項目。\n\n編集分析：発信者が押したかった語と、実際に選ばれた理由が一致するかを確認する。\n\n応用の型：申し込む前に{どこで迷い}、{何が決め手}になったか聞く\n\n適用時の確認：購入者の一人の理由を全見込み客の動機へ一般化しない。","cleanSummary":"発信者が押したかった語と、実際に選ばれた理由が一致するかを確認する。","cleanFormula":"申し込む前に{どこで迷い}、{何が決め手}になったか聞く","cleanExample":"6.読者が商品を買うきっかけになりそうな","cleanCaution":"購入者の一人の理由を全見込み客の動機へ一般化しない。"}]},"retention":{"id":"retention","title":"継続接触・リピート","items":[{"id":"V2-T-025","title":"購入後の読了と感想を支える特典","block":"V2-T-025 購入後の読了と感想を支える特典\n\n出典：S10 p33\n\n原文抜粋：例えば僕の商品には「VIPメルマガ」という仕組みを導入している\n\n原文の説明：動画を全て見て感想を送るとVIPメルマガに登録できる仕組みを示す。\n\n編集分析：購入後の消費、実践、次の接点を別々に可視化する。販売直前だけのCTAではない。\n\n応用の型：{読了・実践}→{自由な感想}→{追加の学び}\n\n適用時の確認：高評価の強制や、実践前の成果報告要求にはしない。","cleanSummary":"購入後の消費、実践、次の接点を別々に可視化する。販売直前だけのCTAではない。","cleanFormula":"{読了・実践}→{自由な感想}→{追加の学び}","cleanExample":"例えば僕の商品には「VIPメルマガ」という仕組みを導入している","cleanCaution":"高評価の強制や、実践前の成果報告要求にはしない。"},{"id":"V2-T-060","title":"文章の約束と提供品質をつなぐ","block":"V2-T-060 文章の約束と提供品質をつなぐ\n\n出典：S13 p136\n\n原文抜粋：実際に満足いく品質のものを提供して\n\n原文の説明：良い未来を感じてもらい、実際に満足いく品質を提供する関係を述べる。\n\n編集分析：購入反応で文章の検証を終えず、買った後の期待との一致を確認する視点。\n\n応用の型：文章で期待させた{変化}と、納品した{支援・内容}を照合する\n\n適用時の確認：売れたことだけを満足の証拠にしない。","cleanSummary":"購入反応で文章の検証を終えず、買った後の期待との一致を確認する視点。","cleanFormula":"文章で期待させた{変化}と、納品した{支援・内容}を照合する","cleanExample":"実際に満足いく品質のものを提供して","cleanCaution":"売れたことだけを満足の証拠にしない。"},{"id":"V2-T-165","title":"共同制作への参加を関係の接点にする","block":"V2-T-165 共同制作への参加を関係の接点にする\n\n出典：S12 p67\n\n原文抜粋：読者に”一緒に作り上げてる感覚”に\n\n原文の説明：タイトル募集で、発信者と読者が一緒に作る感覚を目指したと説明する。\n\n編集分析：反応を集めるだけでなく、参加した意見が何へ使われるかを明らかにする。\n\n応用の型：{検討している二案}のうち{具体的な比較観点}を聞く\n\n適用時の確認：採用予定がないのに参加を装わない。報酬・選考条件は事前に示す。","cleanSummary":"反応を集めるだけでなく、参加した意見が何へ使われるかを明らかにする。","cleanFormula":"{検討している二案}のうち{具体的な比較観点}を聞く","cleanExample":"読者に”一緒に作り上げてる感覚”に","cleanCaution":"採用予定がないのに参加を装わない。報酬・選考条件は事前に示す。"}]},"sequence":{"id":"sequence","title":"複数投稿の流れ","items":[{"id":"V2-T-001","title":"集客後を教育一回で済ませない","block":"V2-T-001 集客後を教育一回で済ませない\n\n出典：S10 p10\n\n原文抜粋：集客→教育教育教育教育→販売にせよ\n\n原文の説明：著者は集客→教育→販売を、教育を繰り返す流れへ置き換える。\n\n編集分析：一つの投稿を長くする指示ではない。販売までの複数接点に必要性・未来・実行可能性を配分する考え方。\n\n応用の型：集客投稿→必要性の説明→使用場面→事例→案内\n\n適用時の確認：同じ煽り文句の連投を教育回数と数えない。","cleanSummary":"一つの投稿を長くする指示ではない。販売までの複数接点に必要性・未来・実行可能性を配分する考え方。","cleanFormula":"集客投稿→必要性の説明→使用場面→事例→案内","cleanExample":"集客→教育教育教育教育→販売にせよ","cleanCaution":"同じ煽り文句の連投を教育回数と数えない。"},{"id":"V2-T-040","title":"難しく感じた直後に別の実行手段を示す","block":"V2-T-040 難しく感じた直後に別の実行手段を示す\n\n出典：S13 p106\n\n原文抜粋：でも大丈夫！！\n\n原文の説明：難しそうと感じた読者へ、もっと簡単な方法として口コミを紹介する。\n\n編集分析：本文を読んだことで新しく生まれた不安に、次の段落で応答する構成。\n\n応用の型：ここまでで{難しさ}を感じた人へ→{別の具体的手段}\n\n適用時の確認：簡単と言うだけで、何をするかを先送りしない。","cleanSummary":"本文を読んだことで新しく生まれた不安に、次の段落で応答する構成。","cleanFormula":"ここまでで{難しさ}を感じた人へ→{別の具体的手段}","cleanExample":"でも大丈夫！！","cleanCaution":"簡単と言うだけで、何をするかを先送りしない。"},{"id":"V2-T-053","title":"体験談型記事の段階を別カードで保管する","block":"V2-T-053 体験談型記事の段階を別カードで保管する\n\n出典：S13 p121\n\n原文抜粋：鉄板構成の一例です。\n\n原文の説明：悩み、失敗した努力、解決策、特徴と便益、理想の未来、最後の理由の順を例示する。\n\n編集分析：手順だけを保存し、医療効果や家庭関係の具体例は別扱いにする。\n\n応用の型：悩み→試行→解決候補→使い方と便益→未来→判断条件\n\n適用時の確認：健康や恋愛の例文中の未検証効果を、別商材の事実として転用しない。","cleanSummary":"手順だけを保存し、医療効果や家庭関係の具体例は別扱いにする。","cleanFormula":"悩み→試行→解決候補→使い方と便益→未来→判断条件","cleanExample":"鉄板構成の一例です。","cleanCaution":"健康や恋愛の例文中の未検証効果を、別商材の事実として転用しない。"},{"id":"V2-T-061","title":"新規の興味と既存読者の関係を分ける","block":"V2-T-061 新規の興味と既存読者の関係を分ける\n\n出典：S02F p198\n\n原文抜粋：新規が入らなくなるとオワコン化します。\n\n原文の説明：著者はフォロワー増加後も新規の興味づけを続け、関係を深める発信も行う。\n\n編集分析：全投稿の目標を認知に固定せず、初見の理解と継続読者の次の行動を分ける。\n\n応用の型：初見向け{話題と利益}／継続読者向け{判断過程・次の課題}\n\n適用時の確認：フォロワー数だけで読者全員が同じ段階にいると考えない。","cleanSummary":"全投稿の目標を認知に固定せず、初見の理解と継続読者の次の行動を分ける。","cleanFormula":"初見向け{話題と利益}／継続読者向け{判断過程・次の課題}","cleanExample":"新規が入らなくなるとオワコン化します。","cleanCaution":"フォロワー数だけで読者全員が同じ段階にいると考えない。"},{"id":"V2-T-065","title":"投稿の役割を先に選ぶ","block":"V2-T-065 投稿の役割を先に選ぶ\n\n出典：S02F p211\n\n原文抜粋：圧倒的な興味づけ\n\n原文の説明：著者は興味づけ、ファン化・教育、価値提供を分けて説明する。\n\n編集分析：面白いだけ、有益なだけ、売るだけの一律評価を避け、求める反応を選択する。\n\n応用の型：この投稿の一番の役割は{認知・理解・保存・相談のどれか}\n\n適用時の確認：全ての技法を一投稿に積んで焦点を失わない。","cleanSummary":"面白いだけ、有益なだけ、売るだけの一律評価を避け、求める反応を選択する。","cleanFormula":"この投稿の一番の役割は{認知・理解・保存・相談のどれか}","cleanExample":"圧倒的な興味づけ","cleanCaution":"全ての技法を一投稿に積んで焦点を失わない。"},{"id":"V2-T-083","title":"ノウハウに判断の理由を添える","block":"V2-T-083 ノウハウに判断の理由を添える\n\n出典：S02F p339\n\n原文抜粋：ノウハウ＋考え方（ファン化）\n\n原文の説明：まとめだけでなく、考え方や具体例も含めた価値提供を勧める。\n\n編集分析：保存用の手順と、発信者を指名する理由になる判断過程を分けて考える。\n\n応用の型：{手順}→{その順にする理由}→{適用しない条件}\n\n適用時の確認：考え方という名目で抽象論を増やし、手順を消さない。","cleanSummary":"保存用の手順と、発信者を指名する理由になる判断過程を分けて考える。","cleanFormula":"{手順}→{その順にする理由}→{適用しない条件}","cleanExample":"ノウハウ＋考え方（ファン化）","cleanCaution":"考え方という名目で抽象論を増やし、手順を消さない。"},{"id":"V2-T-095","title":"教訓の前に受け止めた感情を置く","block":"V2-T-095 教訓の前に受け止めた感情を置く\n\n出典：S02F p361\n\n原文抜粋：ここで共感を得て\n\n原文の説明：出来事から教育ロジックへ移る前に感情を動かすという説明。\n\n編集分析：教える内容だけで進むより、なぜその結論に至ったかの当事者性を残す。\n\n応用の型：{出来事}→{悔しさや戸惑い}→{学んだ具体的判断}\n\n適用時の確認：感情を大きくするために実態と違う不幸や恨みを増やさない。","cleanSummary":"教える内容だけで進むより、なぜその結論に至ったかの当事者性を残す。","cleanFormula":"{出来事}→{悔しさや戸惑い}→{学んだ具体的判断}","cleanExample":"ここで共感を得て","cleanCaution":"感情を大きくするために実態と違う不幸や恨みを増やさない。"},{"id":"V2-T-096","title":"物語から読み取るべき教訓を最後に明示する","block":"V2-T-096 物語から読み取るべき教訓を最後に明示する\n\n出典：S02F p363\n\n原文抜粋：05. 気づき(教訓)\n\n原文の説明：読者が必ずしも物語内の教育に気づくとは限らないため、メッセージをまとめる。\n\n編集分析：余韻を残す文章と、判断を学ぶ文章を目的に応じて選ぶ。\n\n応用の型：この経験から変えたのは{一つの具体的判断}\n\n適用時の確認：物語から言えない大きな人生原則へ飛躍しない。","cleanSummary":"余韻を残す文章と、判断を学ぶ文章を目的に応じて選ぶ。","cleanFormula":"この経験から変えたのは{一つの具体的判断}","cleanExample":"05. 気づき(教訓)","cleanCaution":"物語から言えない大きな人生原則へ飛躍しない。"},{"id":"V2-T-155","title":"前の商品で生じる次の課題を見越す","block":"V2-T-155 前の商品で生じる次の課題を見越す\n\n出典：S12 p17\n\n原文抜粋：「商品が作れない」\n\n原文の説明：集客を学んだ人が商品を作れない段階へ進むことを予測したと説明する。\n\n編集分析：単発の投稿だけでなく、読者の進行に伴って必要になる次の内容を分ける。\n\n応用の型：{現在の課題}が進むと次は{新しい判断}が必要→別の記事で扱う\n\n適用時の確認：新しい商品を売るために不要な問題を作らない。","cleanSummary":"単発の投稿だけでなく、読者の進行に伴って必要になる次の内容を分ける。","cleanFormula":"{現在の課題}が進むと次は{新しい判断}が必要→別の記事で扱う","cleanExample":"「商品が作れない」","cleanCaution":"新しい商品を売るために不要な問題を作らない。"},{"id":"V2-T-158","title":"深い説明を受け取る前提を段階で作る","block":"V2-T-158 深い説明を受け取る前提を段階で作る\n\n出典：S12 p45\n\n原文抜粋：教育に興味を持ってきた中盤以降で\n\n原文の説明：序盤はすごさへの関心を作り、中盤以降でなぜ役立つかを詳しく説明したという振り返り。\n\n編集分析：同じ詳しい投稿でも、前に何を理解しているかで役割が変わる。\n\n応用の型：入口{読者にとっての違い}→次稿{なぜそうなるか}→実例{使い方}\n\n適用時の確認：読者に必要な判断材料を最後まで隠す根拠にはしない。","cleanSummary":"同じ詳しい投稿でも、前に何を理解しているかで役割が変わる。","cleanFormula":"入口{読者にとっての違い}→次稿{なぜそうなるか}→実例{使い方}","cleanExample":"教育に興味を持ってきた中盤以降で","cleanCaution":"読者に必要な判断材料を最後まで隠す根拠にはしない。"}]},"story":{"id":"story","title":"ストーリー・実体験","items":[{"id":"V2-T-004","title":"過去・学習・現在を一本の変化で示す","block":"V2-T-004 過去・学習・現在を一本の変化で示す\n\n出典：S10 p12\n\n原文抜粋：ダメダメだった自分→知識を身につける→成功した自分\n\n原文の説明：ダメだった自分→知識を身につける→成功した自分を違う角度から発信する。\n\n編集分析：成功金額の自慢より、変化の途中に学んだ判断や実践を置くことで読者の検討材料を作る。\n\n応用の型：以前は{具体的な失敗}→{学んだことと実践}→今は{観測できる違い}\n\n適用時の確認：第三者の経歴を自分の過去に置き換えない。学習以外の要因も隠さない。","cleanSummary":"成功金額の自慢より、変化の途中に学んだ判断や実践を置くことで読者の検討材料を作る。","cleanFormula":"以前は{具体的な失敗}→{学んだことと実践}→今は{観測できる違い}","cleanExample":"ダメダメだった自分→知識を身につける→成功した自分","cleanCaution":"第三者の経歴を自分の過去に置き換えない。学習以外の要因も隠さない。"},{"id":"V2-T-047","title":"自分の紹介にも試行錯誤の順番を残す","block":"V2-T-047 自分の紹介にも試行錯誤の順番を残す\n\n出典：S13 p115\n\n原文抜粋：自分自身の体験談も使えます。\n\n適用時の確認：条件を盛りすぎて一文が長くなり、誰の話か見えなくならないようにする。","cleanSummary":"","cleanFormula":"","cleanExample":"自分自身の体験談も使えます。","cleanCaution":"条件を盛りすぎて一文が長くなり、誰の話か見えなくならないようにする。"},{"id":"V2-T-177","title":"僕・あなたを第三者カテゴリーに変える","block":"V2-T-177 僕・あなたを第三者カテゴリーに変える\n\n出典：S12 p93\n\n原文抜粋：主語が「僕」でも「あなた」でもなく\n\n原文の説明：主語を僕やあなたではなく売れる人間にしたことを著者が明示する。\n\n編集分析：自慢と直接批判を避け、どの行動をする側へ進みたいかという比較にする。\n\n応用の型：{具体的な行動をする人}は{結果の違い}を確かめる\n\n適用時の確認：売れない人を人格全体の劣等カテゴリーにしない。","cleanSummary":"自慢と直接批判を避け、どの行動をする側へ進みたいかという比較にする。","cleanFormula":"{具体的な行動をする人}は{結果の違い}を確かめる","cleanExample":"主語が「僕」でも「あなた」でもなく","cleanCaution":"売れない人を人格全体の劣等カテゴリーにしない。"}]},"visual":{"id":"visual","title":"図解・視覚の見せ方","items":[{"id":"V2-T-032","title":"完成した場面を見せて理解させる","block":"V2-T-032 完成した場面を見せて理解させる\n\n出典：S13 p69\n\n原文抜粋：運動会で走る子どもの\n\n原文の説明：運動会の子どもや背景をぼかした花の写真を見せる例を挙げる。\n\n編集分析：読み手の既知の生活場面が、未知の性能説明の受け皿になる。\n\n応用の型：{誰でも想像できる場面}で{何がどう写る・終わる・伝わるか}\n\n適用時の確認：他商品の写真を当該商品の成果として見せない。\n\n編集分析：文字列だけの評価と、画像や画面上で何が残るかの評価を分ける。\n\n応用の型：{候補語}を実際の{サムネイル・一行幅}に置いて確認する\n\n適用時の確認：見た目の理由だけで内容と違う名前にしない。","cleanSummary":"読み手の既知の生活場面が、未知の性能説明の受け皿になる。","cleanFormula":"{誰でも想像できる場面}で{何がどう写る・終わる・伝わるか}","cleanExample":"運動会で走る子どもの","cleanCaution":"他商品の写真を当該商品の成果として見せない。"}]},"word":{"id":"word","title":"強い単語への言い換え","items":[{"id":"V2-T-008","title":"作業を小さく見せる語群を分類する","block":"V2-T-008 作業を小さく見せる語群を分類する\n\n出典：S10 p14\n\n原文抜粋：・暗記するだけです\n\n原文の説明：暗記するだけ、真似するだけ、0からでも出来るを再現性の表現として挙げる。\n\n編集分析：だけは負担を限定する語。強烈さより、実行に必要な努力の見積もりへ作用する。\n\n応用の型：{手順}を{実際に必要な回数}試す。準備は{必要物}まで\n\n適用時の確認：本当は営業・準備・継続が必要なのに、それらをだけで消さない。","cleanSummary":"だけは負担を限定する語。強烈さより、実行に必要な努力の見積もりへ作用する。","cleanFormula":"{手順}を{実際に必要な回数}試す。準備は{必要物}まで","cleanExample":"・暗記するだけです","cleanCaution":"本当は営業・準備・継続が必要なのに、それらをだけで消さない。"},{"id":"V2-T-017","title":"裏技・特別にの希少性機能を記録する","block":"V2-T-017 裏技・特別にの希少性機能を記録する\n\n出典：S10 p22\n\n原文抜粋：「希少性」や「特別感」というものを出しています\n\n原文の説明：エグい裏技と特別にを、他では知れない感じを出す単語として解説する。\n\n編集分析：語のインパクトと情報の入手制限は別。誰にでも公開済みなら非公開のようには書かない。\n\n応用の型：{実際に初めて公開する範囲}まで、今回は{内容}を載せる\n\n適用時の確認：独占情報でないものに門外不出・初公開を付けない。","cleanSummary":"語のインパクトと情報の入手制限は別。誰にでも公開済みなら非公開のようには書かない。","cleanFormula":"{実際に初めて公開する範囲}まで、今回は{内容}を載せる","cleanExample":"「希少性」や「特別感」というものを出しています","cleanCaution":"独占情報でないものに門外不出・初公開を付けない。"},{"id":"V2-T-023","title":"一生という期間語の圧力を区別する","block":"V2-T-023 一生という期間語の圧力を区別する\n\n出典：S10 p30\n\n原文抜粋：この機会を逃すと一生手に入れる事が出来ませんという\n\n原文の説明：著者は一生手に入らないという限定表現を強い訴求として説明する。\n\n編集分析：短い単語で選択の不可逆性を強める機能。期間の事実と感情効果を別フィールドにする。\n\n応用の型：{実際の受付期間}と{終了後の提供予定}を明記する\n\n適用時の確認：同資料の再販売戦略と同時に使うと矛盾する場合がある。永久終了を偽らない。","cleanSummary":"短い単語で選択の不可逆性を強める機能。期間の事実と感情効果を別フィールドにする。","cleanFormula":"{実際の受付期間}と{終了後の提供予定}を明記する","cleanExample":"この機会を逃すと一生手に入れる事が出来ませんという","cleanCaution":"同資料の再販売戦略と同時に使うと矛盾する場合がある。永久終了を偽らない。"},{"id":"V2-T-079","title":"通知音を変化が起きた合図にする","block":"V2-T-079 通知音を変化が起きた合図にする\n\n出典：S02F p265\n\n原文抜粋：・ピコンと売れるたびに出る脳汁\n\n原文の説明：初めて売れた場面を通知音などで描き、感情を具体化する。\n\n編集分析：感情の形容詞を連発せず、目や耳が捉えた変化を短い合図にする。\n\n応用の型：{音・表示}→{何が起きたか}→{そのときの反応}\n\n原文抜粋：「２２４革命」という言葉。\n\n原文の説明：発売日を224革命という言葉にまとめ、複数媒体で繰り返したと説明する。\n\n編集分析：造語の意味だけでなく、何がいつあるかという予定の記憶を担当させる。\n\n応用の型：{イベント名}＝{日時に何を公開するか}\n\n適用時の確認：実在しない催しや締切を作らない。数字が何を表すか説明する。","cleanSummary":"感情の形容詞を連発せず、目や耳が捉えた変化を短い合図にする。","cleanFormula":"{音・表示}→{何が起きたか}→{そのときの反応}","cleanExample":"・ピコンと売れるたびに出る脳汁","cleanCaution":"実在しない催しや締切を作らない。数字が何を表すか説明する。"},{"id":"V2-T-174","title":"入口の警告と適合条件を分ける","block":"V2-T-174 入口の警告と適合条件を分ける\n\n出典：S12 p86\n\n原文抜粋：1.強烈なスクリーニング\n\n原文の説明：刺激が苦手なら読まないでという警告で、怖いもの見たさを狙ったと説明する。\n\n編集分析：本当に必要な適合条件なのか、関心を作る演出なのかを別ラベルにする。\n\n応用の型：必要条件：{実際の対象外条件}／文章演出：{原文の警告表現}\n\n適用時の確認：買わない人を人格的に劣ると見せる排除表現を自動生成しない。","cleanSummary":"本当に必要な適合条件なのか、関心を作る演出なのかを別ラベルにする。","cleanFormula":"必要条件：{実際の対象外条件}／文章演出：{原文の警告表現}","cleanExample":"1.強烈なスクリーニング","cleanCaution":"買わない人を人格的に劣ると見せる排除表現を自動生成しない。"},{"id":"V2-T-175","title":"難しさの印象を下げる名詞を分類する","block":"V2-T-175 難しさの印象を下げる名詞を分類する\n\n出典：S12 p88\n\n原文抜粋：「パターンゲーム」\n\n原文の説明：パターン、シンプルなルール、知識ゲーなどを簡単そうに見せる語として使う。\n\n編集分析：桁違いなど成果を大きく見せる語とは別に、覚える範囲を想像させる名詞として持つ。","cleanSummary":"桁違いなど成果を大きく見せる語とは別に、覚える範囲を想像させる名詞として持つ。","cleanFormula":"","cleanExample":"「パターンゲーム」","cleanCaution":""}]}},"lexiconCategories":{"cta":{"id":"cta","title":"行動を促す言葉","items":[{"id":"V2-LX-0306","title":"保存"},{"id":"V2-LX-0307","title":"返信"},{"id":"V2-LX-0308","title":"リプ"},{"id":"V2-LX-0309","title":"感想"},{"id":"V2-LX-0310","title":"レビュー"},{"id":"V2-LX-0311","title":"口コミ"},{"id":"V2-LX-0312","title":"登録"},{"id":"V2-LX-0313","title":"参加"},{"id":"V2-LX-0314","title":"購入"},{"id":"V2-LX-0315","title":"受け取る"},{"id":"V2-LX-0316","title":"送る"},{"id":"V2-LX-0317","title":"見る"},{"id":"V2-LX-0318","title":"読む"},{"id":"V2-LX-0319","title":"見せる"},{"id":"V2-LX-0320","title":"聞く"},{"id":"V2-LX-0321","title":"学ぶ"},{"id":"V2-LX-0322","title":"相談"},{"id":"V2-LX-0323","title":"教えて"},{"id":"V2-LX-0324","title":"フォロー"},{"id":"V2-LX-0325","title":"DM"},{"id":"V2-LX-0326","title":"LINE"},{"id":"V2-LX-0327","title":"メルマガ"},{"id":"V2-LX-0328","title":"Space"},{"id":"V2-LX-0329","title":"引用"},{"id":"V2-LX-0330","title":"質問"},{"id":"V2-LX-0331","title":"特典"},{"id":"V2-LX-0332","title":"プレゼント"}]},"curiosity":{"id":"curiosity","title":"続きが気になる言葉","items":[{"id":"V2-LX-0091","title":"裏側"},{"id":"V2-LX-0092","title":"裏技"},{"id":"V2-LX-0093","title":"種明かし"},{"id":"V2-LX-0094","title":"秘密"},{"id":"V2-LX-0095","title":"裏ノウハウ"},{"id":"V2-LX-0096","title":"裏情報"},{"id":"V2-LX-0097","title":"特別"},{"id":"V2-LX-0098","title":"限定"},{"id":"V2-LX-0099","title":"先行"},{"id":"V2-LX-0100","title":"禁断"},{"id":"V2-LX-0101","title":"ブラックボックス"},{"id":"V2-LX-0102","title":"不完全情報"},{"id":"V2-LX-0103","title":"余白"},{"id":"V2-LX-0104","title":"ギャップ"},{"id":"V2-LX-0105","title":"落差"},{"id":"V2-LX-0106","title":"違い"},{"id":"V2-LX-0107","title":"変化"},{"id":"V2-LX-0108","title":"正体"},{"id":"V2-LX-0109","title":"脳内"},{"id":"V2-LX-0110","title":"タネ"},{"id":"V2-LX-0111","title":"仕掛け"},{"id":"V2-LX-0112","title":"本音"},{"id":"V2-LX-0113","title":"意図"},{"id":"V2-LX-0114","title":"伏線"},{"id":"V2-LX-0115","title":"ジャブ"},{"id":"V2-LX-0116","title":"後半"},{"id":"V2-LX-0117","title":"続き"},{"id":"V2-LX-0118","title":"知りたい"},{"id":"V2-LX-0119","title":"なぜ"},{"id":"V2-LX-0120","title":"何があった"}]},"desire":{"id":"desire","title":"欲求を刺激する言葉","items":[{"id":"V2-LX-0150","title":"自由"},{"id":"V2-LX-0151","title":"安心"},{"id":"V2-LX-0152","title":"余裕"},{"id":"V2-LX-0153","title":"幸せ"},{"id":"V2-LX-0154","title":"理想"},{"id":"V2-LX-0155","title":"憧れ"},{"id":"V2-LX-0156","title":"最高"},{"id":"V2-LX-0157","title":"楽園"},{"id":"V2-LX-0158","title":"チケット"},{"id":"V2-LX-0159","title":"勝手に売れる"},{"id":"V2-LX-0160","title":"売れる人間"},{"id":"V2-LX-0165","title":"子ども"},{"id":"V2-LX-0166","title":"友達"},{"id":"V2-LX-0167","title":"旅行"},{"id":"V2-LX-0168","title":"ご機嫌"},{"id":"V2-LX-0169","title":"笑顔"},{"id":"V2-LX-0174","title":"使命"},{"id":"V2-LX-0175","title":"快感"},{"id":"V2-LX-0176","title":"選べる"},{"id":"V2-LX-0177","title":"好き"},{"id":"V2-LX-0178","title":"成長"},{"id":"V2-LX-0179","title":"自分にも"},{"id":"V2-LX-0180","title":"変われる"},{"id":"V2-LX-0181","title":"大富豪"}]},"effort":{"id":"effort","title":"手軽さ・負荷軽減の言葉","items":[{"id":"V2-LX-0059","title":"暗記"},{"id":"V2-LX-0060","title":"真似"},{"id":"V2-LX-0061","title":"パターン"},{"id":"V2-LX-0062","title":"パターンゲーム"},{"id":"V2-LX-0063","title":"シンプル"},{"id":"V2-LX-0064","title":"ルール"},{"id":"V2-LX-0065","title":"テンプレート"},{"id":"V2-LX-0066","title":"知識ゲー"},{"id":"V2-LX-0067","title":"簡単"},{"id":"V2-LX-0068","title":"手っ取り早く"},{"id":"V2-LX-0069","title":"手間"},{"id":"V2-LX-0070","title":"労力"},{"id":"V2-LX-0071","title":"作業量"},{"id":"V2-LX-0072","title":"めんどくさい"},{"id":"V2-LX-0073","title":"考えなくていい"},{"id":"V2-LX-0074","title":"そのまま"},{"id":"V2-LX-0075","title":"自動化"},{"id":"V2-LX-0076","title":"仕組み"},{"id":"V2-LX-0077","title":"再現性"},{"id":"V2-LX-0078","title":"センス"},{"id":"V2-LX-0079","title":"才能"},{"id":"V2-LX-0080","title":"地頭"},{"id":"V2-LX-0085","title":"寝てる間"},{"id":"V2-LX-0086","title":"楽々"},{"id":"V2-LX-0087","title":"ちょろっと"},{"id":"V2-LX-0088","title":"気軽"},{"id":"V2-LX-0089","title":"準備"},{"id":"V2-LX-0090","title":"マニュアル"}]},"everyday":{"id":"everyday","title":"日常のリアルな言葉","items":[{"id":"V2-LX-0182","title":"スマホ"},{"id":"V2-LX-0183","title":"布団"},{"id":"V2-LX-0189","title":"洗濯"},{"id":"V2-LX-0190","title":"家事"},{"id":"V2-LX-0191","title":"通勤"},{"id":"V2-LX-0192","title":"出勤前"},{"id":"V2-LX-0193","title":"仕事帰り"},{"id":"V2-LX-0199","title":"散歩"},{"id":"V2-LX-0200","title":"焼肉"},{"id":"V2-LX-0201","title":"ラーメン"},{"id":"V2-LX-0202","title":"スシロー"},{"id":"V2-LX-0203","title":"鮨"},{"id":"V2-LX-0204","title":"タクシー"},{"id":"V2-LX-0205","title":"スープ"},{"id":"V2-LX-0206","title":"麺"},{"id":"V2-LX-0207","title":"カメラ"},{"id":"V2-LX-0208","title":"運動会"},{"id":"V2-LX-0219","title":"買い替え"},{"id":"V2-LX-0220","title":"生地"},{"id":"V2-LX-0221","title":"コーディネート"},{"id":"V2-LX-0222","title":"教科書"},{"id":"V2-LX-0223","title":"数学"},{"id":"V2-LX-0228","title":"ロレックス"},{"id":"V2-LX-0229","title":"映画"},{"id":"V2-LX-0230","title":"お化け屋敷"},{"id":"V2-LX-0231","title":"ジェットコースター"},{"id":"V2-LX-0232","title":"マリオ"},{"id":"V2-LX-0233","title":"コイン"},{"id":"V2-LX-0234","title":"バケツ"},{"id":"V2-LX-0235","title":"パズドラ"},{"id":"V2-LX-0236","title":"クリスマス"},{"id":"V2-LX-0237","title":"財布"},{"id":"V2-LX-0238","title":"メモ"},{"id":"V2-LX-0239","title":"声"},{"id":"V2-LX-0240","title":"画面"},{"id":"V2-LX-0241","title":"夜"},{"id":"V2-LX-0242","title":"朝"},{"id":"V2-LX-0243","title":"今日"},{"id":"V2-LX-0244","title":"明日"}]},"impact":{"id":"impact","title":"インパクトを作る言葉","items":[{"id":"V2-LX-0001","title":"エグい"},{"id":"V2-LX-0002","title":"バグ"},{"id":"V2-LX-0003","title":"チート"},{"id":"V2-LX-0004","title":"圧倒的"},{"id":"V2-LX-0005","title":"衝撃"},{"id":"V2-LX-0006","title":"爆発的"},{"id":"V2-LX-0007","title":"バカ売れ"},{"id":"V2-LX-0008","title":"爆売れ"},{"id":"V2-LX-0009","title":"爆伸び"},{"id":"V2-LX-0010","title":"無双"},{"id":"V2-LX-0016","title":"伝説"},{"id":"V2-LX-0017","title":"完全暴露"},{"id":"V2-LX-0018","title":"暴露"},{"id":"V2-LX-0019","title":"革命"},{"id":"V2-LX-0025","title":"マジ"},{"id":"V2-LX-0026","title":"ぶっちゃけ"},{"id":"V2-LX-0027","title":"クソ"},{"id":"V2-LX-0028","title":"ヤバい"},{"id":"V2-LX-0029","title":"凄腕"}]},"logic":{"id":"logic","title":"納得感を作る接続・論理語","items":[{"id":"V2-LX-0333","title":"だから何"},{"id":"V2-LX-0334","title":"何が達成できるか"},{"id":"V2-LX-0335","title":"その先"},{"id":"V2-LX-0336","title":"なぜなら"},{"id":"V2-LX-0345","title":"だからこそ"},{"id":"V2-LX-0346","title":"にもかかわらず"},{"id":"V2-LX-0347","title":"なのに"},{"id":"V2-LX-0348","title":"どうして"},{"id":"V2-LX-0349","title":"こんな方におすすめ"},{"id":"V2-LX-0350","title":"こんな悩み"},{"id":"V2-LX-0351","title":"こんな状態"},{"id":"V2-LX-0352","title":"そのために"},{"id":"V2-LX-0353","title":"それでも"},{"id":"V2-LX-0354","title":"そもそも"}]},"loss":{"id":"loss","title":"損・痛みを表す言葉","items":[{"id":"V2-LX-0121","title":"取りこぼし"},{"id":"V2-LX-0122","title":"損失"},{"id":"V2-LX-0123","title":"無駄"}]},"objection":{"id":"objection","title":"反論・疑問を受け止める言葉","items":[{"id":"V2-LX-0275","title":"お金がない"},{"id":"V2-LX-0276","title":"時間がない"},{"id":"V2-LX-0277","title":"人脈がない"},{"id":"V2-LX-0278","title":"実績がない"},{"id":"V2-LX-0279","title":"商品がない"},{"id":"V2-LX-0280","title":"自分にはできない"},{"id":"V2-LX-0281","title":"まだ早い"},{"id":"V2-LX-0282","title":"まだいらない"},{"id":"V2-LX-0283","title":"自分には関係ない"},{"id":"V2-LX-0284","title":"高すぎる"},{"id":"V2-LX-0285","title":"高い"},{"id":"V2-LX-0286","title":"消化しきれない"},{"id":"V2-LX-0287","title":"使いこなせない"},{"id":"V2-LX-0288","title":"理論"},{"id":"V2-LX-0289","title":"実例"},{"id":"V2-LX-0290","title":"信頼できない"},{"id":"V2-LX-0291","title":"詐欺"},{"id":"V2-LX-0292","title":"怖くて"},{"id":"V2-LX-0293","title":"現状のまま"},{"id":"V2-LX-0294","title":"何から"},{"id":"V2-LX-0295","title":"難しそう"},{"id":"V2-LX-0296","title":"複雑"},{"id":"V2-LX-0297","title":"気になる"},{"id":"V2-LX-0298","title":"何が嬉しい"},{"id":"V2-LX-0299","title":"現実味"},{"id":"V2-LX-0300","title":"無料"},{"id":"V2-LX-0301","title":"裏がある"},{"id":"V2-LX-0302","title":"リスク"},{"id":"V2-LX-0303","title":"手間がかかる"},{"id":"V2-LX-0304","title":"勉強するの"},{"id":"V2-LX-0305","title":"誰でも"}]},"speed":{"id":"speed","title":"スピード・即効性の言葉","items":[{"id":"V2-LX-0034","title":"一生"},{"id":"V2-LX-0035","title":"今すぐ"},{"id":"V2-LX-0036","title":"速攻"},{"id":"V2-LX-0037","title":"最速"},{"id":"V2-LX-0038","title":"爆速"},{"id":"V2-LX-0039","title":"その場"},{"id":"V2-LX-0040","title":"初日"},{"id":"V2-LX-0041","title":"初動"},{"id":"V2-LX-0042","title":"前日"},{"id":"V2-LX-0043","title":"毎日"},{"id":"V2-LX-0049","title":"１日"},{"id":"V2-LX-0050","title":"１週間"},{"id":"V2-LX-0051","title":"一回"},{"id":"V2-LX-0052","title":"初めて"},{"id":"V2-LX-0058","title":"再び"}]},"subjects":{"id":"subjects","title":"呼びかけ・対象の言葉","items":[{"id":"V2-LX-0245","title":"あなた"},{"id":"V2-LX-0246","title":"僕"},{"id":"V2-LX-0251","title":"フォロワー"},{"id":"V2-LX-0252","title":"中級者"},{"id":"V2-LX-0253","title":"上級者"},{"id":"V2-LX-0254","title":"会社員"},{"id":"V2-LX-0255","title":"学生"},{"id":"V2-LX-0256","title":"主婦"},{"id":"V2-LX-0257","title":"経営者"},{"id":"V2-LX-0258","title":"発信者"},{"id":"V2-LX-0259","title":"ライター"},{"id":"V2-LX-0260","title":"マーケター"},{"id":"V2-LX-0261","title":"コンサル"},{"id":"V2-LX-0262","title":"アフィリエイター"},{"id":"V2-LX-0268","title":"自分"},{"id":"V2-LX-0269","title":"他人"},{"id":"V2-LX-0270","title":"売れる側"},{"id":"V2-LX-0271","title":"売れない人間"},{"id":"V2-LX-0272","title":"こっち側の人間"},{"id":"V2-LX-0273","title":"無名"},{"id":"V2-LX-0274","title":"一般人"}]},"technical":{"id":"technical","title":"仕組み・具体化の言葉","items":[{"id":"V2-LX-0355","title":"課題解決型ロジック"},{"id":"V2-LX-0356","title":"欲求喚起型ロジック"},{"id":"V2-LX-0357","title":"目的の教育"},{"id":"V2-LX-0358","title":"信用の教育"},{"id":"V2-LX-0359","title":"問題点の教育"},{"id":"V2-LX-0360","title":"手段の教育"},{"id":"V2-LX-0361","title":"投資の教育"},{"id":"V2-LX-0362","title":"行動の教育"},{"id":"V2-LX-0363","title":"読む教育"},{"id":"V2-LX-0364","title":"見る教育"},{"id":"V2-LX-0365","title":"グダ要素"},{"id":"V2-LX-0366","title":"促進要素"},{"id":"V2-LX-0367","title":"絶望客"},{"id":"V2-LX-0368","title":"理想客"},{"id":"V2-LX-0369","title":"仮想敵"},{"id":"V2-LX-0370","title":"共通経験"},{"id":"V2-LX-0371","title":"事象"},{"id":"V2-LX-0372","title":"教訓"},{"id":"V2-LX-0373","title":"ベネフィット"},{"id":"V2-LX-0374","title":"メリット"},{"id":"V2-LX-0375","title":"合理化"},{"id":"V2-LX-0376","title":"心理操作"},{"id":"V2-LX-0377","title":"思考停止"},{"id":"V2-LX-0378","title":"アンカリング"},{"id":"V2-LX-0379","title":"ラベリング"},{"id":"V2-LX-0380","title":"スクリーニング"},{"id":"V2-LX-0381","title":"インセンティブ"},{"id":"V2-LX-0382","title":"コミットメント"},{"id":"V2-LX-0383","title":"突然性"},{"id":"V2-LX-0384","title":"ブレット"},{"id":"V2-LX-0385","title":"リピート戦略"},{"id":"V2-LX-0386","title":"ワンタイムオファー"},{"id":"V2-LX-0387","title":"マインドシェア"},{"id":"V2-LX-0388","title":"カリギュラ効果"},{"id":"V2-LX-0389","title":"USP"}]}},"micCases":[{"id":"MIC-001","title":"必要条件を外す四連打","summary":"実績だけを見ると自分には無理と思う読者に、何を使わなかったのかを示す。ただし条件の除外は他の能力まで不要という証明ではない。","phrases":[{"phrase":"「横の繋がり」なし","role":"成功に必要だと思われがちな支援条件を最初に外す"},{"phrase":"「別垢からのいいね」なし","role":"別のアカウントの資産が移されたという反論を先回りする"},{"phrase":"「X課金」なし","role":"金銭的な参入条件へ話を下げる"},{"phrase":"「アカウント購入」なし","role":"開始地点が同じという印象を作る"}],"block":"MIC-001 必要条件を外す四連打\n出典：S01 p.3\n実績だけを見ると自分には無理と思う読者に、何を使わなかったのかを示す。ただし条件の除外は他の能力まで不要という証明ではない。\n引用片1\n「横の繋がり」なし\n働き：成功に必要だと思われがちな支援条件を最初に外す\n読者に生じ得る問い：人脈がなくても成立したのか\n引用片2\n「別垢からのいいね」なし\n働き：別のアカウントの資産が移されたという反論を先回りする\n読者に生じ得る問い：見えない協力で伸ばしたのではないか\n引用片3\n「X課金」なし\n働き：金銭的な参入条件へ話を下げる\n読者に生じ得る問い：お金も必要だったのか\n引用片4\n「アカウント購入」なし\n働き：開始地点が同じという印象を作る\n読者に生じ得る問い：自分と同じゼロからなのか"},{"id":"MIC-002","title":"フォローの利益と自己像を同時に置く","summary":"権威・秘匿・読者の肯定・返礼を別々の働きとして保持する。本人の収入や返礼能力が確認できない書き手は、そのまま転用できない。","phrases":[{"phrase":"月収1000万","role":"書き手の能力を短い数量で表す。ただし著者の自己申告"},{"phrase":"裏側を全て暴露","role":"知らない情報が得られるという期待を作る"},{"phrase":"センス抜群","role":"早く見つけた自分を肯定する呼び名を付ける"},{"phrase":"恩返し","role":"フォロー後の関係を一方的な購読から返礼のある関係へ変える"}],"block":"MIC-002 フォローの利益と自己像を同時に置く\n出典：S01 p.11\n権威・秘匿・読者の肯定・返礼を別々の働きとして保持する。本人の収入や返礼能力が確認できない書き手は、そのまま転用できない。\n引用片1\n月収1000万\n働き：書き手の能力を短い数量で表す。ただし著者の自己申告\n読者に生じ得る問い：話を聞く資格のある人か\n引用片2\n裏側を全て暴露\n働き：知らない情報が得られるという期待を作る\n読者に生じ得る問い：普段は何が隠れているのか\n引用片3\nセンス抜群\n働き：早く見つけた自分を肯定する呼び名を付ける\n読者に生じ得る問い：自分の選択は良い判断なのか\n引用片4\n恩返し\n働き：フォロー後の関係を一方的な購読から返礼のある関係へ変える\n読者に生じ得る問い：ついていくと何を得られるのか"},{"id":"MIC-003","title":"抽象的な不満を捨てる動作へ変える","summary":"時間とお金を無駄にするという悩みをドブという具体物に寄せる。本文では教材・戦略・売れない投稿を挙げて対象を絞る。","phrases":[{"phrase":"いつまで時間とお金を","role":"続いている損失として時間軸を作る"},{"phrase":"ドブに捨て続けますか","role":"損失を手で捨てる動作に変える"},{"phrase":"中身はスカスカ","role":"購入後の落胆を密度のない物として評価する"},{"phrase":"強者の戦略","role":"教材と読み手の現在地が合わないという問題へ転じる"}],"block":"MIC-003 抽象的な不満を捨てる動作へ変える\n出典：S02 p.11\n時間とお金を無駄にするという悩みをドブという具体物に寄せる。本文では教材・戦略・売れない投稿を挙げて対象を絞る。\n引用片1\nいつまで時間とお金を\n働き：続いている損失として時間軸を作る\n読者に生じ得る問い：今も無駄を続けているのか\n引用片2\nドブに捨て続けますか\n働き：損失を手で捨てる動作に変える\n読者に生じ得る問い：自分が失っているものは何か\n引用片3\n中身はスカスカ\n働き：購入後の落胆を密度のない物として評価する\n読者に生じ得る問い：買ったのに何も残らない経験か\n引用片4\n強者の戦略\n働き：教材と読み手の現在地が合わないという問題へ転じる"},{"id":"MIC-007","title":"収入を自慢から責任へ言い換える","summary":"数字の提示だけで終わらず、支払った人の期待と家族の生活へ話を戻す。銃口という強い比喩は著者の演出であり、実際の危害の説明ではない。","phrases":[{"phrase":"3400万円","role":"最初に規模を提示する著者の実績主張"},{"phrase":"通知表","role":"売上を評価の結果として捉え直す"},{"phrase":"あなたのお金で私や家族は 飯が食えています","role":"金額と生活の関係を普通の言葉で示す"},{"phrase":"金額は期待の裏返し","role":"提示した数字を果たすべき責任へ回収する"}],"block":"MIC-007 収入を自慢から責任へ言い換える\n出典：S04 p.8\n数字の提示だけで終わらず、支払った人の期待と家族の生活へ話を戻す。銃口という強い比喩は著者の演出であり、実際の危害の説明ではない。\n引用片1\n3400万円\n働き：最初に規模を提示する著者の実績主張\n読者に生じ得る問い：何を積み上げた人なのか\n引用片2\n通知表\n働き：売上を評価の結果として捉え直す\n読者に生じ得る問い：お金は何の評価なのか\n引用片3\nあなたのお金で私や家族は 飯が食えています\n働き：金額と生活の関係を普通の言葉で示す\n読者に生じ得る問い：自分の支払いは誰の暮らしにつながるか\n引用片4\n金額は期待の裏返し\n働き：提示した数字を果たすべき責任へ回収する\n読者に生じ得る問い：この書き手は何を背負うつもりか"},{"id":"MIC-008","title":"知っているからできるまでの穴","summary":"知識への自己評価を、実際に作れるかという別の尺度へ変える。ここから、出来ない原因の説明と次の選択肢へ進む。","phrases":[{"phrase":"全てが委ねられてしまいます","role":"教える側から受け手へ作業が残る構造を示す"},{"phrase":"置いてけぼり","role":"理解や実践から取り残される状態を日常語で示す"},{"phrase":"「それ知っている」","role":"読み手が言いそうな自己評価を短い口語で再現する"},{"phrase":"知っていると出来るはまったく異なります","role":"評価基準を知識から実行へ分け直す"}],"block":"MIC-008 知っているからできるまでの穴\n出典：S05 p.4\n知識への自己評価を、実際に作れるかという別の尺度へ変える。ここから、出来ない原因の説明と次の選択肢へ進む。\n引用片1\n全てが委ねられてしまいます\n働き：教える側から受け手へ作業が残る構造を示す\n読者に生じ得る問い：聞いた後に何を自分で埋める必要があるか\n引用片2\n置いてけぼり\n働き：理解や実践から取り残される状態を日常語で示す\n読者に生じ得る問い：学んだのに進まない感覚を説明しているか\n引用片3\n「それ知っている」\n働き：読み手が言いそうな自己評価を短い口語で再現する\n読者に生じ得る問い：知識があるから十分だと思っていないか\n引用片4\n知っていると出来るはまったく異なります\n働き：評価基準を知識から実行へ分け直す\n読者に生じ得る問い：何ができれば理解したと呼べるか"},{"id":"MIC-009","title":"絶望を接続詞で反転する","summary":"困難を積み上げた後の短い逆接が、未公開の解決策への期待を作る。資料での宣言を、普遍的に解決された事実へ変えない。","phrases":[{"phrase":"「もう厳しい」","role":"従来の方法では難しいという評価を凝縮する"},{"phrase":"でしたが","role":"終わりそうな話を逆方向へ折り返す"},{"phrase":"前代未聞の方法","role":"従来の困難と違う種類の解決を予告する"},{"phrase":"10年間の全て","role":"新しい提案を過去の蓄積へ接続する"}],"block":"MIC-009 絶望を接続詞で反転する\n出典：S05 p.17\n困難を積み上げた後の短い逆接が、未公開の解決策への期待を作る。資料での宣言を、普遍的に解決された事実へ変えない。\n引用片1\n「もう厳しい」\n働き：従来の方法では難しいという評価を凝縮する\n読者に生じ得る問い：自分の選択肢は尽きたのか\n引用片2\nでしたが\n働き：終わりそうな話を逆方向へ折り返す\n読者に生じ得る問い：まだ続きがあるのか\n引用片3\n前代未聞の方法\n働き：従来の困難と違う種類の解決を予告する\n読者に生じ得る問い：今までと何が変わったのか\n引用片4\n10年間の全て\n働き：新しい提案を過去の蓄積へ接続する\n読者に生じ得る問い：突然の思いつきではないのか"},{"id":"MIC-010","title":"時間の落差を作る単位","summary":"長い習得時間と短い生成時間を対比する。読者は同じ工程の短縮だと受け取りやすいので、何の時間かを必ず分ける。","phrases":[{"phrase":"あなたが必要な時間は30秒","role":"短い時間を先に提示して読む理由を作る"},{"phrase":"3年間（26,304時間）","role":"比較側の長い蓄積を細かな単位で具体化する"},{"phrase":"普段使っている言葉","role":"高度な工程の後を身近な修正作業に置き換える"},{"phrase":"専用のプロダクトローンチレター","role":"得るものを具体的な成果物の名前で示す"}],"block":"MIC-010 時間の落差を作る単位\n出典：S06 p.19\n長い習得時間と短い生成時間を対比する。読者は同じ工程の短縮だと受け取りやすいので、何の時間かを必ず分ける。\n引用片1\nあなたが必要な時間は30秒\n働き：短い時間を先に提示して読む理由を作る\n読者に生じ得る問い：その短さで何ができるのか\n引用片2\n3年間（26,304時間）\n働き：比較側の長い蓄積を細かな単位で具体化する\n読者に生じ得る問い：これだけの時間を省けるのか\n引用片3\n普段使っている言葉\n働き：高度な工程の後を身近な修正作業に置き換える\n読者に生じ得る問い：自分も最後の仕上げに参加できるのか\n引用片4\n専用のプロダクトローンチレター\n働き：得るものを具体的な成果物の名前で示す\n読者に生じ得る問い：実際には何が手元に残るのか"},{"id":"MIC-011","title":"同じ語を使った主客の反転","summary":"SNSと人生を二度使い、働きかける側と左右される側を入れ替える。難しい用語なしで、意図と現在の状態の差を示す。","phrases":[{"phrase":"SNSで人生を変えるつもりが","role":"読み手が始めた目的を先に置く"},{"phrase":"SNSに人生を左右されてばかり","role":"同じ二語の関係を入れ替えて現状の問題を描く"},{"phrase":"違いますか？","role":"読み手へ一致・不一致の判断を返す"},{"phrase":"甘く、滑らかに","role":"穏やかな語を不穏な結末の直前へ置く"}],"block":"MIC-011 同じ語を使った主客の反転\n出典：S07 p.3\nSNSと人生を二度使い、働きかける側と左右される側を入れ替える。難しい用語なしで、意図と現在の状態の差を示す。\n引用片1\nSNSで人生を変えるつもりが\n働き：読み手が始めた目的を先に置く\n読者に生じ得る問い：何を目指して始めたのか\n引用片2\nSNSに人生を左右されてばかり\n働き：同じ二語の関係を入れ替えて現状の問題を描く\n読者に生じ得る問い：道具を使う側から使われる側へ変わっていないか\n引用片3\n違いますか？\n働き：読み手へ一致・不一致の判断を返す\n読者に生じ得る問い：自分には当てはまるのか\n引用片4\n甘く、滑らかに\n働き：穏やかな語を不穏な結末の直前へ置く\n読者に生じ得る問い：なぜ心地よさが危ういと言うのか"},{"id":"MIC-012","title":"次回予告の中身を限定する","summary":"次回の価値を何でも公開ではなく、分かるようになる問題と数で示す。ただし日付と無料の範囲は当時の企画条件である。","phrases":[{"phrase":"根本となる原因や論理","role":"テクニックを追加する前に理解する対象を置く"},{"phrase":"次回7月24日21時","role":"次の接触の時点を示す"},{"phrase":"3つの共通点","role":"未公開情報の範囲を小さく区切る"},{"phrase":"一度もこのポイントに言及したことはありません","role":"既存の発信と何が違うかを説明する"}],"block":"MIC-012 次回予告の中身を限定する\n出典：S07 p.26\n次回の価値を何でも公開ではなく、分かるようになる問題と数で示す。ただし日付と無料の範囲は当時の企画条件である。\n引用片1\n根本となる原因や論理\n働き：テクニックを追加する前に理解する対象を置く\n読者に生じ得る問い：何が分からないから使えないのか\n引用片2\n次回7月24日21時\n働き：次の接触の時点を示す\n読者に生じ得る問い：いつ続きを読めるか\n引用片3\n3つの共通点\n働き：未公開情報の範囲を小さく区切る\n読者に生じ得る問い：何を知れば問題が分かるのか\n引用片4\n一度もこのポイントに言及したことはありません\n働き：既存の発信と何が違うかを説明する\n読者に生じ得る問い：すでに知っている内容の繰り返しではないか"}],"stats":{"routeCount":9,"techniqueModuleCount":27,"techniqueItemCount":145,"lexiconCategoryCount":12,"lexiconItemCount":286,"micCaseCount":9}},"starterCharacters":[{"id":"char_starter_main","ownerToken":"public_seed","name":"自分のメインアカウント（編集して使えます）","handle":"@your_account","firstPerson":"私","tone":"結論を最初に短く言い切り、実体験や具体的な場面・数字でわかりやすく説明する。偉そうにせず、現場で試している等身大の温度感を大切にする。","ideology":"机上の空論ではなく、自分で実際に試して効果があったやり方だけを共有する。読者が読み終わった直後に1つ行動できる実用性を重視する。","verifiedFacts":"（ここに自分の実績・経験・数字を書いておくと、AIが嘘の数字を捏造せず事実だけを使って執筆します）","ngWords":"設計、本質、価値提供、圧倒的、〜かもしれません（1行目の曖昧表現）、——（全角ダッシュ）、存在しない実績の捏造","fixedRules":"1行目は断言から始める。\nAIっぽい三連箇条書きや体言止めの連発を避け、人間が話す自然な呼吸で改行する。","sampleWriting":"毎日ゼロから投稿を考えている人ほど、途中で手が止まります。\n\n私も以前は画面の前で30分悩んでいましたが、「反応が良かった1行目の型」を手元に溜めるようにしてから10分で書けるようになりました。\n\n気合いでひねり出すより、使える型を1つ決める方がずっと続きます。","imageStyleRule":"手書きノートまとめ（グラレコ風／白罫線ノート・手書き風マーカー・蛍光ペン・フロー図・赤チェック）。スマホで見やすい余白とコントラストを確保し、不要な章番号は入れない。","createdAt":"2026-11-28T05:09:14.571Z","updatedAt":"2026-11-28T05:09:14.571Z"},{"id":"char_starter_frank","ownerToken":"public_seed","name":"本音・ストレート発信キャラ（サンプル）","handle":"@frank_sample","firstPerson":"俺","tone":"フランクで熱量高め。読者が薄々思っている図星をズバッと言いつつ、最後は背中を押す兄貴分のトーン。","ideology":"遠回りなきれいごとを省き、個人や小規模事業者が最短で成果に繋がる現実的な手順だけを伝える。","verifiedFacts":"（自分の実績や得意分野をここに入力してください）","ngWords":"〜ですよね、〜ましょう（過度な丁寧語）、人それぞれ、たぶん、抽象的な精神論","fixedRules":"1文を短く切り、2〜3行ごとに空行を入れてスマホで一気に読ませる。","sampleWriting":"「いい商品を作れば勝手に売れる」\nこれ、昔の俺も信じてたけど一番危ない。\n\nどれだけ中身が良くても、最初の1行目で足を止めてもらえなければ存在しないのと同じなんよな。\n\nまずは今日出す1本の「1行目」だけ、徹底的に磨いてみてほしい。","imageStyleRule":"シンプルな黒板・メモ風図解。重要な比較や矢印を大きく配置し、スマホ画面でパッと見て要点が伝わるデザイン。","createdAt":"2026-11-28T05:09:14.571Z","updatedAt":"2026-11-28T05:09:14.571Z"}],"starterRevisions":[{"id":"rev_pub_1","ownerToken":"public_seed","characterId":"","memoType":"執筆ルール","targetScope":"共通","title":"1行目は曖昧にせず断言から入る","before":"〜だと思います / 〜かもしれません","after":"1行目で結論または場面を短く言い切る","reason":"タイムラインの最初の1秒で離脱されるのを防ぐため","tags":["1行目","フック"],"createdAt":"2026-11-28T00:00:00.000Z"},{"id":"rev_pub_2","ownerToken":"public_seed","characterId":"","memoType":"NG表現","targetScope":"共通","title":"AI特有の抽象語・三連並列を避ける","before":"本質・設計・価値提供が重要です","after":"読者が実際に画面の前で手が止まっている具体的な場面や動作に言い換える","reason":"誰が書いたか分からないAI臭を消すため","tags":["AI臭除去","具体化"],"createdAt":"2026-11-28T00:00:00.000Z"},{"id":"rev_pub_3","ownerToken":"public_seed","characterId":"","memoType":"執筆ルール","targetScope":"記事","title":"長文記事は比喩を1つ挟んでから手順に入る","before":"専門用語のまま機能や手順を並べる","after":"日常の身近な例え話（初対面のバイトとマニュアル棚のある事務所など）で全体像を見せてから具体手順へ入る","reason":"初心者でも途中で離脱せず最後まで読めるようにするため","tags":["記事構成","比喩"],"createdAt":"2026-11-28T00:00:00.000Z"},{"id":"rev_pub_4","ownerToken":"public_seed","characterId":"","memoType":"執筆ルール","targetScope":"ポスト","title":"1文に強い言葉は1つまでに絞る","before":"圧倒的で革命的な最強ノウハウを完全公開","after":"強い単語の前後には普通の話し言葉を置き、全体のリアリティを保つ","reason":"煽り口調になると信用が落ちるため","tags":["トーン","信頼感"],"createdAt":"2026-11-28T00:00:00.000Z"}],"starterPatterns":[{"id":"pat_pub_1","ownerToken":"public_seed","targetType":"post","firstLine":"「横の繋がり」なし / 「別垢からのいいね」なし / 「課金ブースト」なし","samplePost":"「横の繋がり」なし\n「別垢からのいいね」なし\n「課金ブースト」なし\n「特別な知名度」なし\n\nこの状態からでも、反応が取れる投稿は再現できた。\n\nやったのはセンス勝負じゃなくて、伸びた投稿の1行目と構成を分解して自分の言葉で回し続けただけ。","title":"「〇〇なし」の連続から結論を出す型","routeId":"attention","hookFormula":"当たり前だと思われている条件を『なし』で3〜4個連続で外す","rhythmRule":"冒頭3〜4行は短い『〇〇なし』を縦に並べ、1行空けて事実を1文で言い切る","structure":"1. 前提条件を『なし』で3〜4個並べる\n2. それでも出た結果を1行\n3. 実際にやった核心の行動1つ","whyItWorked":"『どうせ最初から強い人だけでしょ』という離脱を最初の3秒で止められる。","template":"「{常識の条件1}」なし\n「{常識の条件2}」なし\n「{常識の条件3}」なし\n\nこの状態でも{自分の確認済み実績・変化}。\n\nやったのは{核心の行動}だけ。","sourceNote":"初期ストック","useCount":3,"autoExtracted":false,"createdAt":"2026-11-28T00:00:00.000Z","lastUsedAt":"2026-11-28T00:00:00.000Z"},{"id":"pat_pub_2","ownerToken":"public_seed","targetType":"post","firstLine":"SNSで人生を変えるつもりが、SNSに人生を左右されてばかり。","samplePost":"SNSで人生を変えるつもりが、\n気づいたらSNSに人生を左右されてばかり。\n\n毎朝数字を見て落ち込んで、またゼロからネタを探して2時間溶ける。心当たりないですか？\n\n原因は気合い不足じゃなくて、毎回頭の中だけで書こうとしてること。型を1つ決めて溜めるだけで、この消耗は止まる。","title":"理想と現実の入れ替え1行目","routeId":"pain_scene","hookFormula":"1行目で『AでBを変えるつもりが、AにBを奪われてばかり』と逆転を描く","rhythmRule":"1〜2行目で対になる文を置き、空行のあとに日常のリアルな消耗場面を1つ挟む","structure":"1. 始めた目的と今の逆転状態\n2. 読者が思い当たる日常の1場面\n3. 本当の原因と抜け出す方法","whyItWorked":"専門用語ゼロで『自分のことだ』と手が止まる。","template":"{道具}で{理想}を手に入れるつもりが、\n気づいたら{道具}に{失っているもの}を奪われてばかり。\n\n{読者のリアルな消耗場面}。\n\n原因はシンプルで、{構造的な原因}。","sourceNote":"初期ストック","useCount":2,"autoExtracted":false,"createdAt":"2026-11-28T00:00:00.000Z","lastUsedAt":"2026-11-28T00:00:00.000Z"},{"id":"pat_pub_3","ownerToken":"public_seed","targetType":"post","firstLine":"「それもう知ってる」こう言ってる人ほど、手が止まってる。","samplePost":"「それもう知ってる」\n\nこう言ってる人ほど、いざ自分の投稿画面を開くと手が止まってる。\n\n知ってると、毎日自分の言葉で出せるはまったく別物。\n頭で覚えるのをやめて、すぐ引き出せる型として手元に置いた人から抜けていく。","title":"「それ知ってる」への図星カウンター","routeId":"consideration","hookFormula":"読者が心の中で言いそうなセリフを1行目のカギ括弧で先に出す","rhythmRule":"短いセリフ1行 → 空行 → 手が止まる具体場面 → 2行で結論","structure":"1. 口語セリフ『それ知ってる』\n2. 実際に手が止まっている場面\n3. 知っていると出来るの違い","whyItWorked":"情報収集ばかりで動けない層の図星を突いて保存される。","template":"「{読者が言いそうな言い訳}」\n\nこう言ってる人ほど、{実際に止まっている場面}で手が止まる。\n\n知ってると出来るはまったく別。\n{差がつく1ポイント}。","sourceNote":"初期ストック","useCount":2,"autoExtracted":false,"createdAt":"2026-11-28T00:00:00.000Z","lastUsedAt":"2026-11-28T00:00:00.000Z"},{"id":"pat_pub_4","ownerToken":"public_seed","targetType":"post","firstLine":"AIに1から毎回プロンプト打ってる人、正直それ労働になってる。","samplePost":"AIに1から毎回プロンプト打ってる人、正直それ労働になってる。\n\n「反応が良かった型」「避けたい表現」「手直しした履歴」を1つの場所に溜めておけば、テーマを入れるだけで自分の言葉になる。\n\n毎回プロンプトを工夫するより、AIに渡す自分の型を溜める方がずっとラク。","title":"当たり前作業への「それ労働になってる」断定","routeId":"save","hookFormula":"みんなが毎日やっている作業を1行目で『それ労働になってる』と言い切る","rhythmRule":"1行目断言 → 空行 → 自分がやっている仕組み → 1行の結論","structure":"1. 日常作業への違和感・労働認定\n2. 自分が回している具体的な仕組み\n3. 資産として残す結論","whyItWorked":"毎日時間を溶かしている発信者の実感に直撃し、ブックマークが伸びる。","template":"{みんなが毎回やっている作業}してる人、正直それ労働になってる。\n\n{溜めている資産}を1つの箱に集めておけば、{最小の操作}だけで回るようになる。\n\n{古いやり方}より、{新しいやり方}方がずっとラク。","sourceNote":"初期ストック","useCount":4,"autoExtracted":false,"createdAt":"2026-11-28T00:00:00.000Z","lastUsedAt":"2026-11-28T00:00:00.000Z"},{"id":"pat_pub_5","ownerToken":"public_seed","targetType":"post","firstLine":"本業後30分しかない人ほど、AIの入れ方で差がつく。","samplePost":"本業後30分しかない人ほど、AIの入れ方で差がつく。\n\n白紙の画面を開いて「今日なに書こう」から始めるから30分が溶ける。\n\n先に過去の伸びた型と自分の口調を置いておけば、座った瞬間に3本の下書きが出てる状態から始められる。ゼロから書かないだけで継続は一気に軽くなる。","title":"「本業後30分しかない人ほど〜」生活場面の切り取り","routeId":"desire","hookFormula":"時間がない読者のリアルな時間帯（本業後30分など）を1行目に置く","rhythmRule":"1行目25字以内で場面提示 → 時間が溶ける原因1行 → 軽くなる仕組み3行","structure":"1. 読者のリアルな時間制約の提示\n2. 今どこで時間が溶けているか\n3. 先回り準備でどれだけ軽くなるか","whyItWorked":"忙しい副業・個人事業主層が自分事として保存しやすい。","template":"{読者のリアルな時間制約}な人ほど、{テーマ}で差がつく。\n\n{毎回止まっている場面}から始めるから時間が溶ける。\n\n先に{準備しておく仕組み}を作っておけば、{軽くなった状態}から始められる。","sourceNote":"初期ストック","useCount":2,"autoExtracted":false,"createdAt":"2026-11-28T00:00:00.000Z","lastUsedAt":"2026-11-28T00:00:00.000Z"},{"id":"pat_pub_art_1","ownerToken":"public_seed","targetType":"article","firstLine":"AIで投稿を作っている人は、もう珍しくありません。","samplePost":"# ゼロから書く労働を卒業する。自分の型が溜まる発信ワークフロー\n\nAIで投稿を作っている人は、もう珍しくありません。\n\nタイムラインを見れば分かるはずです。綺麗に整った投稿が毎日流れてきて、どれも読みやすいのに、誰が書いたのか分からない。文章をAIで作れること自体には、もう差がつかなくなってきました。\n\nじゃあ、ここから差がつくのはどこか。答えはシンプルで、自分の型を覚えた仕組みに毎日の下書きを任せられるかどうかです。","title":"「もう珍しくありません」→ 本当に差がつく場所の定義","routeId":"save","hookFormula":"1行目で今の当たり前を静かに否定し、『じゃあどこで差がつくのか』で一気に引き込む","rhythmRule":"2〜3文ごとに自然な段落を作り、身近な比喩を挟んでから具体手順へ入る","structure":"1. 今の当たり前（AIで書くだけなら誰でもできる）\n2. ここから差がつく本当の分岐点\n3. 身近な比喩で仕組みの違いを伝える\n4. 今日から真似できる具体的ステップ\n5. まとめと案内","whyItWorked":"煽りなしで知的な納得感を作り、最後まで精読・保存される記事の勝ち骨格。","template":"# {具体的なメリットと対象が分かるタイトル}\n\n{今の当たり前}は、もう珍しくありません。\n\n{みんなが薄々感じている違和感}。\n\nじゃあ、ここから差がつくのはどこか。答えはシンプルで、{核心の結論}です。\n\n<!-- IMAGE_1 -->\n\n## いま多くの人が消耗している場所\n{具体場面}\n\n## 解決する仕組みの全体像\n<!-- IMAGE_2 -->\n{比喩と構造解説}\n\n## 今日から回す具体的な手順\n<!-- IMAGE_3 -->\n{手順}\n\n## まとめ\n{CTA}","sourceNote":"初期記事ストック","useCount":4,"autoExtracted":false,"createdAt":"2026-11-28T00:00:00.000Z","lastUsedAt":"2026-11-28T00:00:00.000Z"},{"id":"pat_pub_art_2","ownerToken":"public_seed","targetType":"article","firstLine":"いい商品を持っているのに売れない人は、説明が足りないのではなく順番が逆です。","samplePost":"# 自分のサービスを自然に選んでもらう一番シンプルな順番\n\nいい商品を持っているのに売れない人は、説明が足りないのではありません。伝える順番が逆になっています。\n\n多くの人は、機能やこだわりから話し始めます。でも読み手が最初に知りたいのは「それを使うと、自分のどの面倒が消えるのか」だけです。","title":"「売れないのは能力ではなく順番」現場課題からの解剖型","routeId":"consideration","hookFormula":"読者が悩んでいる原因を『能力不足ではなく順番の問題』と言い切って救いを作る","rhythmRule":"会話例と短い解説を交互に置き、中盤と末尾の2か所に自然な案内を置く","structure":"1. 現場でよくある失敗場面から入る\n2. 本当に詰まっていた原因の言語化（図解1）\n3. うまくいく人の具体例・言い換え比較（図解2）\n4. 自分の仕事に当てはめるチェック項目と案内","whyItWorked":"読者を責めずに改善点が明確になるため、相談や登録に繋がりやすい。","template":"# {読者の悩みを解くストレートなタイトル}\n\n{1行目の結論断言}\n\n{よくある失敗の具体場面}\n\n<!-- IMAGE_1 -->\n\n## 本当に詰まっていた原因\n{原因の解説}\n\n## うまくいく人の具体的なやり方\n<!-- IMAGE_2 -->\n{Before/Afterの具体例}\n\n## 今日から試す1ステップ\n{まとめとCTA}","sourceNote":"初期記事ストック","useCount":2,"autoExtracted":false,"createdAt":"2026-11-28T00:00:00.000Z","lastUsedAt":"2026-11-28T00:00:00.000Z"}]};
const PUBLIC_KNOWLEDGE_VIEW = buildPublicKnowledgeView(SEED_BUNDLE.knowledge);
const STATIC_FILES = {"/index.html":{"contentType":"text/html; charset=utf-8","body":"<!DOCTYPE html>\n<html lang=\"ja\">\n<head>\n<meta charset=\"UTF-8\" />\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\" />\n<title>執筆本陣 — AIライティングスタジオ</title>\n<link rel=\"stylesheet\" href=\"/styles.css\" />\n</head>\n<body>\n<header class=\"topbar\">\n<div class=\"topbar-left\">\n<div class=\"brand-logo\">\n<div class=\"brand-crest\" aria-hidden=\"true\">\n<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\">\n<circle cx=\"12\" cy=\"12\" r=\"9.5\"></circle>\n<circle cx=\"12\" cy=\"8.2\" r=\"2.5\"></circle>\n<circle cx=\"8.5\" cy=\"14.2\" r=\"2.5\"></circle>\n<circle cx=\"15.5\" cy=\"14.2\" r=\"2.5\"></circle>\n</svg>\n</div>\n<span class=\"brand-title\">執筆本陣</span>\n</div>\n<nav class=\"main-nav\" aria-label=\"メインナビゲーション\">\n<button class=\"nav-tab active\" data-view=\"studio\" type=\"button\">執筆本陣</button>\n<button class=\"nav-tab\" data-view=\"skeletons\" type=\"button\">\n骨格一覧 <span id=\"navSkeletonBadge\" class=\"nav-badge\">0</span>\n</button>\n<button class=\"nav-tab\" data-view=\"posts\" type=\"button\">\n過去のポスト・記事 <span id=\"navPostBadge\" class=\"nav-badge\">0</span>\n</button>\n<button class=\"nav-tab\" data-view=\"memos\" type=\"button\">\n学習メモ <span id=\"navMemoBadge\" class=\"nav-badge\">0</span>\n</button>\n<button class=\"nav-tab\" data-view=\"dictionary\" type=\"button\">ナレッジ辞書</button>\n<button class=\"nav-tab\" data-view=\"characters\" type=\"button\">\n自分のキャラ設定 <span id=\"navCharBadge\" class=\"nav-badge\">0</span>\n</button>\n</nav>\n</div>\n<div class=\"topbar-right\">\n<div class=\"persona-switcher\" id=\"personaSwitcher\" title=\"書き手のキャラクターを切り替え\"></div>\n<button id=\"btnOpenSettings\" class=\"api-status-btn\" type=\"button\">\n<span><i id=\"dotGemini\" class=\"status-dot\"></i>Gemini</span>\n<span><i id=\"dotOpenAI\" class=\"status-dot\"></i>GPT画像</span>\n</button>\n<button id=\"btnThemeToggle\" class=\"icon-btn\" type=\"button\" title=\"ライト / ダーク切替\">\n<svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\">\n<path d=\"M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z\"></path>\n</svg>\n</button>\n</div>\n</header>\n<main class=\"page-shell\">\n<section id=\"view-studio\" class=\"view active\">\n<div class=\"card card-accent-top studio-top-skeleton\">\n<div\nstyle=\"display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;flex-wrap:wrap;\">\n<div>\n<strong style=\"font-size:14px;\" id=\"studioSkeletonHeading\">使う骨格を「1行目」で選ぶ（左で止まると右に全文が出ます ／\nクリックで選択・解除すると次の投稿へ移ります）</strong>\n<span id=\"studioSelectedCountBadge\" class=\"tag tag-accent\" style=\"margin-left:6px;\">おまかせ自動選択</span>\n</div>\n<button id=\"btnToggleStudioSkeleton\" class=\"btn btn-secondary btn-sm\" type=\"button\">骨格パネルをたたむ</button>\n</div>\n<div id=\"studioSkeletonBody\" class=\"firstline-explorer compact\">\n<div id=\"studioFlList\" class=\"fl-list-pane\"></div>\n<div id=\"studioFlPreview\" class=\"fl-preview-pane\"></div>\n</div>\n</div>\n<div class=\"studio-layout\">\n<div class=\"composer-col\">\n<div class=\"mode-switch\" role=\"tablist\">\n<button class=\"mode-btn active\" data-mode=\"post\" type=\"button\">ポスト作成</button>\n<button class=\"mode-btn\" data-mode=\"remodel\" type=\"button\">バズ投稿から変換</button>\n<button class=\"mode-btn\" data-mode=\"article\" type=\"button\">記事 ＋ 図解 ＋ 派生</button>\n</div>\n<div class=\"card composer-card\">\n<div class=\"persona-banner\">\n<div class=\"persona-banner-info\">\n<div id=\"composerAvatar\" class=\"avatar-seal\" style=\"width:28px;height:28px;font-size:13px;\">書</div>\n<div>\n<div id=\"composerPersonaName\" class=\"persona-banner-name\">アカウント読込中...</div>\n<div id=\"composerPersonaSub\" class=\"sub-note\"></div>\n</div>\n</div>\n<div style=\"display:flex;align-items:center;gap:6px;\">\n<span id=\"composerMemoryBadge\" class=\"tag tag-jade\">学習メモ 0件</span>\n<button id=\"btnEditActiveChar\" class=\"btn btn-secondary btn-sm\" type=\"button\">キャラ編集</button>\n</div>\n</div>\n<div class=\"inline-grid-2\">\n<div class=\"field\">\n<label for=\"studioSubType\">作成する種類</label>\n<select id=\"studioSubType\"></select>\n</div>\n<div class=\"field\" id=\"batchFieldWrap\">\n<label>まとめて作る本数</label>\n<div class=\"batch-switch\" id=\"batchSwitch\">\n<button class=\"batch-btn\" data-batch=\"1\" type=\"button\">1本</button>\n<button class=\"batch-btn active\" data-batch=\"3\" type=\"button\">3本一括</button>\n<button class=\"batch-btn\" data-batch=\"5\" type=\"button\">5本一括</button>\n</div>\n</div>\n</div>\n<div id=\"composerPostPanel\">\n<div id=\"mainPromptBox\" class=\"prompt-box\">\n<div class=\"prompt-box-header\">\n<span>書きたい内容・メモ・音声</span>\n</div>\n<textarea id=\"postDraft\" class=\"prompt-textarea\"\nplaceholder=\"箇条書きメモ、喋った内容、または上の骨格プレビューから貼り付けた文章を入れてください。\"></textarea>\n<div id=\"audioAttachmentBar\" class=\"audio-attachment hidden\">\n<span id=\"audioAttachmentName\">録音データ</span>\n<audio id=\"audioPreview\" controls></audio>\n<button id=\"btnClearAudio\" class=\"link-btn\" type=\"button\">外す ✕</button>\n</div>\n<div class=\"prompt-toolbar\">\n<div class=\"voice-tools\">\n<button id=\"btnRecordToggle\" class=\"tool-chip\" type=\"button\">\n<span id=\"recordBtnLabel\">🎙️ 録音してそのまま作成</span>\n</button>\n<button id=\"btnWebSpeech\" class=\"tool-chip\" type=\"button\">音声で文字入力</button>\n<label class=\"tool-chip\" style=\"cursor:pointer;\">\n音声ファイル\n<input id=\"audioFileInput\" type=\"file\" accept=\"audio/*\" hidden />\n</label>\n</div>\n</div>\n</div>\n</div>\n<div id=\"composerRemodelPanel\" class=\"hidden\" style=\"display:flex;flex-direction:column;gap:10px;\">\n<div>\n<div class=\"section-label\">\n<span>新しく取り込みたいバズ投稿（上の1行目リストから選んだ場合は空欄でOK）</span>\n</div>\n<div class=\"prompt-box\">\n<textarea id=\"remodelReference\" class=\"prompt-textarea compact\"\nplaceholder=\"見つけたバズ投稿を貼ると、自動で上の1行目リストにも追加されます\"></textarea>\n</div>\n</div>\n<div>\n<div class=\"section-label\"><span>今回書きたい自分のネタ</span></div>\n<div class=\"prompt-box\">\n<textarea id=\"remodelTopic\" class=\"prompt-textarea compact\"\nplaceholder=\"例：クライアント全員で1つのライティングAIを育てて作業をなくす話\"></textarea>\n</div>\n</div>\n</div>\n<div id=\"composerArticlePanel\" class=\"hidden\" style=\"display:flex;flex-direction:column;gap:10px;\">\n<div class=\"prompt-box\">\n<div class=\"prompt-box-header\"><span>記事のテーマ・伝えたい内容</span></div>\n<textarea id=\"articleTopic\" class=\"prompt-textarea\" placeholder=\"記事にしたいテーマやメモを入力してください\"></textarea>\n</div>\n<details class=\"adv-details\" style=\"border-top:0;padding-top:0;\">\n<summary><span>＋ 参考にしたい記事の構成を取り込む（任意）</span></summary>\n<div class=\"adv-body\">\n<textarea id=\"referenceArticle\" class=\"std-input\" rows=\"3\"\nplaceholder=\"参考記事の本文や見出しを貼ると、骨格として自動ストックします\"></textarea>\n</div>\n</details>\n<div id=\"refImageDropzone\" class=\"ref-image-box\">\n<div style=\"display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;\">\n<div>\n<strong style=\"font-size:12.5px;\">🖼 真似したい見本・参考画像（任意）</strong>\n<div class=\"sub-note\">サムネや図解の見本画像を添付すると、構図・配色・手書き感を真似して作成します（ドラッグ＆ドロップ・⌘V貼り付け対応）</div>\n</div>\n<label class=\"btn btn-secondary btn-sm\" style=\"cursor:pointer;\">\n＋ 画像を選ぶ\n<input id=\"refImageUploadInput\" type=\"file\" accept=\"image/*\" multiple hidden />\n</label>\n</div>\n<div id=\"refImagesPreviewList\" class=\"ref-thumbs-row hidden\"></div>\n</div>\n<div class=\"inline-grid-2\">\n<div class=\"field\">\n<label for=\"articleFormat\">ボリューム目安</label>\n<select id=\"articleFormat\">\n<option value=\"𝕏記事（2,500〜3,500字・スマホで読みやすい改行）\">標準（2,500〜3,500字）</option>\n<option value=\"長編記事（3,500〜5,000字・見出しと具体例重視）\">長編（3,500〜5,000字）</option>\n<option value=\"ミニ解説記事（1,200〜1,800字）\">短め（1,200〜1,800字）</option>\n</select>\n</div>\n<div class=\"field\">\n<label for=\"articleImageCount\">図解画像の枚数</label>\n<select id=\"articleImageCount\">\n<option value=\"2\">2枚（サムネ1＋図解1）</option>\n<option value=\"3\" selected>3枚（サムネ1＋図解2）</option>\n<option value=\"4\">4枚（サムネ1＋図解3）</option>\n</select>\n</div>\n</div>\n<label class=\"anti-labor-check\">\n<input id=\"chkIncludeDerivativePosts\" type=\"checkbox\" checked />\n<span>告知・派生ポスト3本も同時に一括作成する</span>\n</label>\n</div>\n<div>\n<div class=\"section-label\"><span>文章の目的</span></div>\n<div id=\"routeChips\" class=\"route-chips\"></div>\n<div id=\"routeCaption\" class=\"sub-note\" style=\"margin-top:4px;\"></div>\n</div>\n<details class=\"adv-details\" id=\"advDetails\">\n<summary>\n<span>＋ 詳細条件（読者像・CTA・追加実績・文字数）</span>\n<span id=\"advActiveBadge\" class=\"tag tag-accent hidden\">指定中</span>\n</summary>\n<div class=\"adv-body\">\n<div class=\"field\">\n<label for=\"optAudience\">誰のどんな場面に向けるか</label>\n<input id=\"optAudience\" type=\"text\" placeholder=\"例：毎日投稿作成に時間がかかっている発信者\" />\n</div>\n<div class=\"inline-grid-2\">\n<div class=\"field\">\n<label for=\"optCta\">読後の行動（CTA）</label>\n<input id=\"optCta\" type=\"text\" placeholder=\"例：保存 / リプ / 固定ポスト誘導\" />\n</div>\n<div class=\"field\">\n<label for=\"optConstraints\">文字数・トーン指定</label>\n<input id=\"optConstraints\" type=\"text\" placeholder=\"例：140字以内で簡潔に\" />\n</div>\n</div>\n<div class=\"field\">\n<label for=\"optExtraFacts\">今回追加で使ってよい事実・数字</label>\n<input id=\"optExtraFacts\" type=\"text\" placeholder=\"例：制作時間が30分から3分に短縮\" />\n</div>\n</div>\n</details>\n<div style=\"display:flex;flex-direction:column;gap:6px;\">\n<button id=\"btnGenerate\" class=\"btn btn-primary btn-lg\" type=\"button\">\n<span id=\"btnGenerateLabel\">3本まとめて作成する</span>\n</button>\n<div style=\"display:flex;justify-content:space-between;align-items:center;\">\n<span class=\"sub-note\">ショートカット: ⌘ + Enter</span>\n<button id=\"btnPreviewPrompt\" class=\"link-btn\" type=\"button\">AIへの送信内容を確認</button>\n</div>\n</div>\n<div id=\"studioError\" class=\"alert-box alert-error hidden\"></div>\n</div>\n</div>\n<div class=\"canvas-col\">\n<div id=\"quickResumeBar\" class=\"resume-bar hidden\">\n<div style=\"display:flex;align-items:center;gap:8px;flex-wrap:wrap;flex:1;\">\n<span class=\"tag tag-jade\" id=\"autoSaveStatusBadge\">前回作業を保持中</span>\n<select id=\"quickResumePostSelect\" style=\"width:auto;max-width:210px;padding:4px 8px;font-size:12px;\"></select>\n<select id=\"quickResumeArticleSelect\" style=\"width:auto;max-width:210px;padding:4px 8px;font-size:12px;\"></select>\n</div>\n<div style=\"display:flex;align-items:center;gap:6px;\">\n<button id=\"btnOpenPastWorksTab\" class=\"btn btn-secondary btn-sm\" type=\"button\">過去作一覧を見る</button>\n<button id=\"btnNewBlankStudio\" class=\"btn btn-secondary btn-sm\" type=\"button\">＋ 新しく白紙で書く</button>\n</div>\n</div>\n<div id=\"autoSavedBanner\" class=\"auto-stock-banner hidden\"></div>\n<div id=\"canvasTopbar\" class=\"canvas-topbar hidden\">\n<div class=\"draft-tabs\" id=\"draftVariantTabs\"></div>\n<div style=\"display:flex;align-items:center;gap:8px;\">\n<span id=\"appliedSummaryBadge\" class=\"tag tag-accent\"></span>\n<select id=\"historySelect\" style=\"width:auto;max-width:230px;padding:4px 8px;font-size:12px;\"></select>\n</div>\n</div>\n<div id=\"starterState\" class=\"card starter-card\">\n<h2 style=\"margin:0 0 6px;font-size:18px;\">上の「1行目リスト」から骨格を選ぶか、左にメモを入れて作成できます</h2>\n<p class=\"sub-note\" style=\"max-width:520px;margin:0 auto;\">\n生成するたびに新しい1行目と骨格が自動で増えていきます。骨格のプレビューからそのまま本文をコピー＆貼り付けして使うことも可能です。\n</p>\n<div class=\"sample-grid\">\n<div class=\"sample-card\" data-sample=\"post\">\n<span class=\"tag tag-accent\" style=\"align-self:start;\">3本一括作成</span>\n<strong>メモ1つから3パターン同時に作る</strong>\n<span class=\"sub-note\">違う骨格3種類でまとめて出力します</span>\n</div>\n<div class=\"sample-card\" data-sample=\"remodel\">\n<span class=\"tag tag-accent\" style=\"align-self:start;\">バズ投稿から変換</span>\n<strong>伸びた投稿の骨格で自分のネタを書く</strong>\n<span class=\"sub-note\">使った骨格は1行目リストへ自動保存されます</span>\n</div>\n<div class=\"sample-card\" data-sample=\"article\">\n<span class=\"tag tag-accent\" style=\"align-self:start;\">記事＋図解＋派生</span>\n<strong>記事と図解と告知ポスト3本を一括作成</strong>\n<span class=\"sub-note\">Gemini画像 / GPT画像の両方に対応</span>\n</div>\n</div>\n</div>\n<div id=\"loadingState\" class=\"card loading-card hidden\">\n<div style=\"font-weight:700;margin-bottom:12px;\" id=\"loadingLabel\">原稿を作成しています...</div>\n<div class=\"shimmer-line\" style=\"width:68%;\"></div>\n<div class=\"shimmer-line\" style=\"width:92%;\"></div>\n<div class=\"shimmer-line\" style=\"width:84%;\"></div>\n<div class=\"shimmer-line\" style=\"width:50%;\"></div>\n</div>\n<div id=\"resultState\" class=\"hidden\" style=\"display:flex;flex-direction:column;gap:14px;\">\n<div id=\"hooksCard\" class=\"card hooks-card hidden\">\n<div class=\"section-label\">\n<span id=\"hooksTitle\">1行目の別候補（クリックすると1行目が差し替わります）</span>\n</div>\n<div id=\"hooksList\" class=\"hooks-grid\"></div>\n</div>\n<div class=\"card x-card\">\n<div class=\"x-card-header\">\n<div class=\"x-author\">\n<div id=\"previewAvatar\" class=\"x-avatar\">書</div>\n<div>\n<div id=\"previewName\" class=\"x-name\">アカウント</div>\n<div id=\"previewHandle\" class=\"x-handle\"></div>\n</div>\n</div>\n<div style=\"display:flex;align-items:center;gap:6px;\">\n<select id=\"saveStockSubType\" style=\"width:auto;padding:4px 8px;font-size:12px;\"></select>\n<button id=\"btnSaveToStock\" class=\"btn btn-secondary btn-sm\" type=\"button\">履歴ストックに保存</button>\n</div>\n</div>\n<textarea id=\"mainEditor\" class=\"x-editor\" spellcheck=\"false\"></textarea>\n<div class=\"x-card-footer\">\n<div class=\"char-meter\">\n<div class=\"meter-bar\">\n<div id=\"charMeterFill\" class=\"meter-fill\" style=\"width:0%\"></div>\n</div>\n<span id=\"charCountLabel\">0字</span>\n</div>\n<div style=\"display:flex;gap:8px;\">\n<button id=\"btnSaveEditorAsSkeleton\" class=\"btn btn-secondary btn-sm\"\ntype=\"button\">この文章を骨格リストに追加</button>\n<button id=\"btnCopyMain\" class=\"btn btn-dark btn-sm\" type=\"button\">本文をコピー</button>\n</div>\n</div>\n</div>\n<div id=\"learningBanner\" class=\"learning-banner\">\n<div style=\"flex:1;min-width:200px;\">\n<div id=\"learningBannerTitle\" style=\"font-size:13px;font-weight:700;\">文章を手直ししたら学習メモに残せます</div>\n<div class=\"sub-note\">保存すると、次回から同じ修正をAIが先回りして反映します</div>\n</div>\n<div style=\"display:flex;gap:8px;flex:1.5;min-width:250px;\">\n<input id=\"revisionReasonInput\" type=\"text\" placeholder=\"メモ（任意：抽象語を削った 等）\" />\n<button id=\"btnSaveRevision\" class=\"btn btn-jade btn-sm\" type=\"button\">学習メモに保存</button>\n</div>\n</div>\n<div id=\"batchOverviewCard\" class=\"card sub-info-card hidden\">\n<div\nstyle=\"display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px;\">\n<strong style=\"font-size:14.5px;\" id=\"batchOverviewTitle\">まとめて作成した全パターン</strong>\n<button id=\"btnCopyAllBatch\" class=\"btn btn-secondary btn-sm\" type=\"button\">全案まとめてコピー</button>\n</div>\n<div id=\"batchCardsList\" class=\"batch-cards-list\"></div>\n</div>\n<div id=\"storyboardCard\" class=\"card storyboard-card hidden\">\n<div style=\"display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;\">\n<div>\n<strong style=\"font-size:15px;\">記事の図解・サムネイル画像生成（再ダウンロード・修正再生成対応）</strong>\n<div class=\"sub-note\">GeminiのAPIキー1つだけで画像生成・参考画像の真似・修正指示つき再生成までそのまま使えます（別API不要）</div>\n</div>\n<div style=\"display:flex;gap:8px;flex-wrap:wrap;align-items:center;\">\n<select id=\"storyboardEngineSelect\"\nstyle=\"width:auto;padding:5px 10px;font-size:12px;font-weight:700;\">\n<option value=\"gemini:gemini-3-pro-image\">Gemini画像：gemini-3-pro-image（推奨・Geminiキーのみ）</option>\n<option value=\"gemini:gemini-3.1-flash-image\">Gemini画像（高速）：gemini-3.1-flash-image</option>\n<option value=\"openai:gpt-image-2\">GPT画像：gpt-image-2（OpenAIキー使用）</option>\n<option value=\"openai:gpt-image-1\">GPT画像：gpt-image-1（OpenAIキー使用）</option>\n</select>\n<button id=\"btnAddStoryboardSlot\" class=\"btn btn-secondary btn-sm\" type=\"button\">＋ 図解枠を追加</button>\n<button id=\"btnCopyArticleWithImages\" class=\"btn btn-secondary btn-sm\"\ntype=\"button\">画像入りMDをコピー</button>\n<button id=\"btnGenerateAllImages\" class=\"btn btn-primary btn-sm\" type=\"button\">全図解をまとめて生成</button>\n</div>\n</div>\n<div id=\"storyboardRefBar\" class=\"ref-image-box compact\" style=\"margin-top:10px;\">\n<div style=\"display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;\">\n<span style=\"font-size:12px;font-weight:700;\">🖼 全図解共通で真似したい参考画像（任意・各カード個別にも設定できます）</span>\n<label class=\"btn btn-secondary btn-sm\" style=\"cursor:pointer;\">\n＋ 参考画像を追加\n<input id=\"storyboardRefInput\" type=\"file\" accept=\"image/*\" multiple hidden />\n</label>\n</div>\n<div id=\"storyboardRefThumbs\" class=\"ref-thumbs-row hidden\"></div>\n</div>\n<div id=\"storyboardGrid\" class=\"storyboard-grid\"></div>\n</div>\n<div id=\"derivativePostsCard\" class=\"card sub-info-card hidden\">\n<strong style=\"font-size:14.5px;display:block;margin-bottom:8px;\">記事から同時作成した告知・派生ポスト</strong>\n<div id=\"derivativePostsList\" class=\"batch-cards-list\"></div>\n</div>\n<div id=\"transcriptCard\" class=\"card sub-info-card hidden\">\n<strong style=\"font-size:13.5px;display:block;margin-bottom:6px;\">音声の文字起こし・要点</strong>\n<div id=\"transcriptBody\" style=\"white-space:pre-wrap;font-size:13px;\"></div>\n</div>\n<div id=\"warningsBox\" class=\"alert-box alert-warn hidden\"></div>\n</div>\n</div>\n</div>\n</section>\n<section id=\"view-skeletons\" class=\"view\">\n<div class=\"toolbar-row\">\n<div class=\"pill-group\" id=\"skeletonTabFilter\">\n<button class=\"filter-pill active\" data-sktype=\"all\" type=\"button\">すべて</button>\n<button class=\"filter-pill\" data-sktype=\"post\" type=\"button\">ポストの骨格</button>\n<button class=\"filter-pill\" data-sktype=\"article\" type=\"button\">記事の骨格</button>\n</div>\n<div style=\"display:flex;gap:8px;flex-wrap:wrap;\">\n<button id=\"btnToggleBulkImport\" class=\"btn btn-primary btn-sm\" type=\"button\">＋ 複数のバズ投稿・記事からまとめて骨格抽出</button>\n<button id=\"btnToggleAddPattern\" class=\"btn btn-secondary btn-sm\" type=\"button\">＋ 1件手動で追加</button>\n</div>\n</div>\n<div id=\"bulkPatternDrawer\" class=\"card drawer-form hidden\">\n<h3 style=\"margin:0 0 6px;font-size:15px;\">バズ投稿・記事をまとめて貼り付けて骨格リストに追加</h3>\n<div class=\"inline-grid-2\" style=\"margin-bottom:10px;\">\n<div class=\"field\">\n<label for=\"bulkTargetType\">種類</label>\n<select id=\"bulkTargetType\">\n<option value=\"post\">ポストの骨格</option>\n<option value=\"article\">記事の骨格</option>\n</select>\n</div>\n<div class=\"field\">\n<label for=\"bulkMemo\">メモ（任意）</label>\n<input id=\"bulkMemo\" type=\"text\" placeholder=\"例：保存が多かった投稿群\" />\n</div>\n</div>\n<div class=\"field\" style=\"margin-bottom:10px;\">\n<label for=\"bulkContent\">本文（「---」で区切って何本でもまとめて貼れます）</label>\n<textarea id=\"bulkContent\" class=\"std-input\" rows=\"5\"></textarea>\n</div>\n<div style=\"display:flex;gap:8px;justify-content:flex-end;\">\n<button id=\"btnCancelBulkImport\" class=\"btn btn-secondary btn-sm\" type=\"button\">閉じる</button>\n<button id=\"btnSubmitBulkImport\" class=\"btn btn-primary btn-sm\" type=\"button\">一括抽出して追加する</button>\n</div>\n</div>\n<div id=\"addPatternDrawer\" class=\"card drawer-form hidden\">\n<h3 style=\"margin:0 0 10px;font-size:15px;\">骨格・見本ポストを手動追加</h3>\n<div class=\"inline-grid-2\" style=\"margin-bottom:10px;\">\n<div class=\"field\">\n<label for=\"patTargetType\">種類</label>\n<select id=\"patTargetType\">\n<option value=\"post\">ポストの骨格</option>\n<option value=\"article\">記事の骨格</option>\n</select>\n</div>\n<div class=\"field\">\n<label for=\"patFirstLine\">一覧に表示する「1行目」（空欄なら本文1行目を自動取得）</label>\n<input id=\"patFirstLine\" type=\"text\" placeholder=\"例：SNSで人生を変えるつもりが、SNSに人生を左右されてばかり。\" />\n</div>\n</div>\n<div class=\"inline-grid-2\" style=\"margin-bottom:10px;\">\n<div class=\"field\">\n<label for=\"patSamplePost\">右側に表示する完成見本ポスト（そのままコピー用）</label>\n<textarea id=\"patSamplePost\" class=\"std-input\" rows=\"4\" placeholder=\"見本となるポスト全文を貼り付け\"></textarea>\n</div>\n<div class=\"field\">\n<label for=\"patTemplate\">穴埋め骨格テンプレート（任意）</label>\n<textarea id=\"patTemplate\" class=\"std-input\" rows=\"4\" placeholder=\"{道具}で{理想}を変えるつもりが…\"></textarea>\n</div>\n</div>\n<div style=\"display:flex;gap:8px;justify-content:flex-end;\">\n<button id=\"btnCancelAddPattern\" class=\"btn btn-secondary btn-sm\" type=\"button\">閉じる</button>\n<button id=\"btnSubmitAddPattern\" class=\"btn btn-primary btn-sm\" type=\"button\">追加する</button>\n</div>\n</div>\n<div class=\"firstline-explorer tall\">\n<div id=\"fullSkeletonList\" class=\"fl-list-pane\"></div>\n<div id=\"fullSkeletonPreview\" class=\"fl-preview-pane\"></div>\n</div>\n</section>\n<section id=\"view-posts\" class=\"view\">\n<div class=\"toolbar-row\">\n<div class=\"pill-group\" id=\"postsMediaFilter\">\n<button class=\"filter-pill active\" data-mtype=\"all\" type=\"button\">すべて</button>\n<button class=\"filter-pill\" data-mtype=\"post\" type=\"button\">過去のポスト</button>\n<button class=\"filter-pill\" data-mtype=\"article\" type=\"button\">過去の記事</button>\n<button class=\"filter-pill\" data-mtype=\"stock_only\" type=\"button\">登録ストックのみ</button>\n</div>\n<div style=\"display:flex;gap:8px;align-items:center;flex-wrap:wrap;\">\n<select id=\"postsSubTypeFilter\" style=\"width:auto;padding:5px 10px;font-size:12.5px;\">\n<option value=\"all\">すべての種類</option>\n<option value=\"短文ポスト\">短文ポスト</option>\n<option value=\"長文ポスト\">長文ポスト</option>\n<option value=\"引用リポスト\">引用リポスト</option>\n<option value=\"スレッド\">スレッド</option>\n<option value=\"教育ポスト\">教育ポスト</option>\n<option value=\"特典・告知\">特典・告知</option>\n<option value=\"𝕏記事\">𝕏記事</option>\n<option value=\"note記事\">note記事</option>\n<option value=\"解説記事\">解説記事</option>\n</select>\n<select id=\"postsOutcomeFilter\" style=\"width:auto;padding:5px 10px;font-size:12.5px;\">\n<option value=\"all\">すべての評価</option>\n<option value=\"buzz\">伸びた・手本</option>\n<option value=\"normal\">公開済・通常</option>\n<option value=\"draft\">下書き</option>\n<option value=\"flop\">伸び悩み（反面教師）</option>\n</select>\n<label style=\"font-size:12.5px;display:flex;align-items:center;gap:5px;cursor:pointer;\">\n<input id=\"chkPostsCurrentChar\" type=\"checkbox\" /> 選択中キャラのみ\n</label>\n<button id=\"btnToggleAddPost\" class=\"btn btn-primary btn-sm\" type=\"button\">＋ 投稿・記事を追加</button>\n</div>\n</div>\n<div id=\"addPostDrawer\" class=\"card drawer-form hidden\">\n<h3 style=\"margin:0 0 10px;font-size:15px;\">投稿・記事をストックに追加</h3>\n<div class=\"inline-grid-4\" style=\"margin-bottom:10px;\">\n<div class=\"field\">\n<label for=\"newPostMediaType\">媒体</label>\n<select id=\"newPostMediaType\">\n<option value=\"post\">ポスト</option>\n<option value=\"article\">記事</option>\n</select>\n</div>\n<div class=\"field\">\n<label for=\"newPostSubType\">種類</label>\n<select id=\"newPostSubType\">\n<option value=\"短文ポスト\">短文ポスト</option>\n<option value=\"長文ポスト\">長文ポスト</option>\n<option value=\"引用リポスト\">引用リポスト</option>\n<option value=\"スレッド\">スレッド</option>\n<option value=\"教育ポスト\">教育ポスト</option>\n<option value=\"特典・告知\">特典・告知</option>\n<option value=\"𝕏記事\">𝕏記事</option>\n<option value=\"note記事\">note記事</option>\n<option value=\"解説記事\">解説記事</option>\n</select>\n</div>\n<div class=\"field\">\n<label for=\"newPostOutcome\">評価区分</label>\n<select id=\"newPostOutcome\">\n<option value=\"buzz\">伸びた・手本</option>\n<option value=\"normal\">公開済・通常</option>\n<option value=\"draft\">下書き</option>\n<option value=\"flop\">伸び悩み（反面教師）</option>\n</select>\n</div>\n<div class=\"field\">\n<label for=\"newPostImp\">インプレッション数</label>\n<input id=\"newPostImp\" type=\"number\" value=\"0\" min=\"0\" />\n</div>\n</div>\n<div class=\"field\" style=\"margin-bottom:10px;\">\n<label for=\"newPostContent\">本文</label>\n<textarea id=\"newPostContent\" class=\"std-input\" rows=\"5\" placeholder=\"ポストまたは記事の本文を貼り付け\"></textarea>\n</div>\n<div class=\"field\" style=\"margin-bottom:10px;\">\n<label for=\"newPostMemo\">メモ（任意）</label>\n<input id=\"newPostMemo\" type=\"text\" placeholder=\"例：保存率が高かった／見出し構成の手本\" />\n</div>\n<div style=\"display:flex;gap:8px;justify-content:flex-end;\">\n<button id=\"btnCancelAddPost\" class=\"btn btn-secondary btn-sm\" type=\"button\">閉じる</button>\n<button id=\"btnSubmitAddPost\" class=\"btn btn-primary btn-sm\" type=\"button\">保存する</button>\n</div>\n</div>\n<div class=\"firstline-explorer tall\">\n<div id=\"stockFlList\" class=\"fl-list-pane\"></div>\n<div id=\"stockFlDetail\" class=\"fl-preview-pane\"></div>\n</div>\n</section>\n<section id=\"view-memos\" class=\"view\">\n<div class=\"toolbar-row\">\n<div class=\"pill-group\" id=\"memoScopeFilter\">\n<button class=\"filter-pill active\" data-scope=\"all\" type=\"button\">すべて</button>\n<button class=\"filter-pill\" data-scope=\"共通\" type=\"button\">共通ルール</button>\n<button class=\"filter-pill\" data-scope=\"ポスト\" type=\"button\">ポスト</button>\n<button class=\"filter-pill\" data-scope=\"記事\" type=\"button\">記事</button>\n<button class=\"filter-pill\" data-scope=\"引用リポスト\" type=\"button\">引用リポスト</button>\n<button class=\"filter-pill\" data-scope=\"リプ\" type=\"button\">リプ</button>\n</div>\n<div style=\"display:flex;gap:8px;align-items:center;flex-wrap:wrap;\">\n<input id=\"memoSearch\" type=\"search\" placeholder=\"学習メモを検索…\" style=\"width:210px;\" />\n<label style=\"font-size:12.5px;display:flex;align-items:center;gap:5px;cursor:pointer;\">\n<input id=\"chkMemosCurrentChar\" type=\"checkbox\" checked /> 選択中キャラのみ\n</label>\n<button id=\"btnToggleAddMemo\" class=\"btn btn-primary btn-sm\" type=\"button\">＋ 学習メモを追加</button>\n</div>\n</div>\n<div id=\"addMemoDrawer\" class=\"card drawer-form hidden\">\n<h3 style=\"margin:0 0 10px;font-size:15px;\">学習メモを追加（次回のAI作成から自動で反映されます）</h3>\n<div class=\"inline-grid-3\" style=\"margin-bottom:10px;\">\n<div class=\"field\">\n<label for=\"newMemoScope\">適用する対象</label>\n<select id=\"newMemoScope\">\n<option value=\"共通\">共通（すべてに適用）</option>\n<option value=\"ポスト\">ポスト</option>\n<option value=\"記事\">記事</option>\n<option value=\"引用リポスト\">引用リポスト</option>\n<option value=\"リプ\">リプ</option>\n</select>\n</div>\n<div class=\"field\">\n<label for=\"newMemoType\">メモの種類</label>\n<select id=\"newMemoType\">\n<option value=\"執筆ルール\">執筆ルール・方針</option>\n<option value=\"修正履歴\">NG例 → 良い例の修正</option>\n<option value=\"言い換え辞書\">言葉の言い換え</option>\n</select>\n</div>\n<div class=\"field\">\n<label for=\"newMemoTitle\">見出し（任意）</label>\n<input id=\"newMemoTitle\" type=\"text\" placeholder=\"例：「まず、」から書き始めない\" />\n</div>\n</div>\n<div class=\"inline-grid-2\" style=\"margin-bottom:10px;\">\n<div class=\"field\">\n<label for=\"newMemoBefore\">避けたいNG文・修正前（空欄でもOK）</label>\n<textarea id=\"newMemoBefore\" class=\"std-input\" rows=\"3\" placeholder=\"例：まず、SNS運用で大切なのは…\"></textarea>\n</div>\n<div class=\"field\">\n<label for=\"newMemoAfter\">守らせたいルール・採用する表現（必須）</label>\n<textarea id=\"newMemoAfter\" class=\"std-input\" rows=\"3\"\nplaceholder=\"例：段落の入りに「まず、」を置かず、具体的な場面から直接書き始める\"></textarea>\n</div>\n</div>\n<div class=\"field\" style=\"margin-bottom:10px;\">\n<label for=\"newMemoReason\">補足・理由（任意）</label>\n<input id=\"newMemoReason\" type=\"text\" placeholder=\"例：AIっぽい説明調を消すため\" />\n</div>\n<div style=\"display:flex;gap:8px;justify-content:flex-end;\">\n<button id=\"btnCancelAddMemo\" class=\"btn btn-secondary btn-sm\" type=\"button\">閉じる</button>\n<button id=\"btnSubmitAddMemo\" class=\"btn btn-primary btn-sm\" type=\"button\">学習メモを保存する</button>\n</div>\n</div>\n<div id=\"memosGrid\" class=\"cards-grid\"></div>\n</section>\n<section id=\"view-dictionary\" class=\"view\">\n<div class=\"toolbar-row\">\n<div class=\"pill-group\" id=\"dictTypeTabs\">\n<button class=\"filter-pill active\" data-dtype=\"techniques\" type=\"button\">書き方の型・テクニック</button>\n<button class=\"filter-pill\" data-dtype=\"lexicon\" type=\"button\">強い語彙・言い回し集</button>\n<button class=\"filter-pill\" data-dtype=\"mic\" type=\"button\">伸びたフレーズの解剖</button>\n</div>\n<div style=\"display:flex;gap:8px;align-items:center;\">\n<select id=\"dictCategorySelect\" style=\"width:auto;padding:5px 10px;font-size:12.5px;\"></select>\n<input id=\"dictSearch\" type=\"search\" placeholder=\"キーワードで辞書を検索…\" style=\"width:230px;\" />\n</div>\n</div>\n<div id=\"dictGrid\" class=\"cards-grid\"></div>\n</section>\n<section id=\"view-characters\" class=\"view\">\n<div class=\"char-layout\">\n<div>\n<div style=\"display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;\">\n<strong style=\"font-size:15px;\">キャラクター一覧</strong>\n<button id=\"btnNewCharacter\" class=\"btn btn-primary btn-sm\" type=\"button\">＋ 新規キャラ作成</button>\n</div>\n<p class=\"sub-note\" style=\"margin:0 0 10px;\">自分用アカウントやクライアントごとに口調・実績・サンプル文を分けて保存できます。</p>\n<div id=\"charSidebarList\"></div>\n</div>\n<div>\n<input id=\"charId\" type=\"hidden\" />\n<div class=\"card card-accent-top form-section\">\n<h3 id=\"charEditorHeading\">キャラクターの基本設定</h3>\n<div class=\"inline-grid-3\" style=\"margin-bottom:12px;\">\n<div class=\"field\">\n<label for=\"charName\">表示名</label>\n<input id=\"charName\" type=\"text\" placeholder=\"例：自分のアカウント名\" />\n</div>\n<div class=\"field\">\n<label for=\"charHandle\">アカウントID</label>\n<input id=\"charHandle\" type=\"text\" placeholder=\"例：@your_account\" />\n</div>\n<div class=\"field\">\n<label for=\"charFirstPerson\">一人称</label>\n<input id=\"charFirstPerson\" type=\"text\" placeholder=\"例：俺 / 私 / 僕\" />\n</div>\n</div>\n<div class=\"field\" style=\"margin-bottom:12px;\">\n<label for=\"charTone\">話し方・口調・リズムの特徴</label>\n<textarea id=\"charTone\" class=\"std-input\" rows=\"3\"\nplaceholder=\"例：結論を短く言い切り、具体的な場面や数字で話す。丁寧すぎず人間味を混ぜる。\"></textarea>\n</div>\n<div class=\"field\">\n<label for=\"charSampleWriting\">自分の代表的な文章サンプル（語尾や改行の手本にしたい実文）</label>\n<textarea id=\"charSampleWriting\" class=\"std-input\" rows=\"4\"\nplaceholder=\"普段自分が書いているお気に入りの投稿を1〜2本貼っておくと、口調の再現度が高まります\"></textarea>\n</div>\n</div>\n<div class=\"card form-section\">\n<h3>発信の軸・使ってよい実績・NGワード</h3>\n<div class=\"field\" style=\"margin-bottom:12px;\">\n<label for=\"charIdeology\">発信の軸・価値観・スタンス</label>\n<textarea id=\"charIdeology\" class=\"std-input\" rows=\"3\"></textarea>\n</div>\n<div class=\"field\" style=\"margin-bottom:12px;\">\n<label for=\"charFacts\">使ってよい確認済み実績・数字（捏造防止用）</label>\n<textarea id=\"charFacts\" class=\"std-input\" rows=\"4\"></textarea>\n</div>\n<div class=\"inline-grid-2\">\n<div class=\"field\">\n<label for=\"charNgWords\">使わない言葉（NGワード）</label>\n<textarea id=\"charNgWords\" class=\"std-input\" rows=\"3\"></textarea>\n</div>\n<div class=\"field\">\n<label for=\"charFixedRules\">表記・案内導線の固定ルール</label>\n<textarea id=\"charFixedRules\" class=\"std-input\" rows=\"3\"></textarea>\n</div>\n</div>\n</div>\n<div class=\"card form-section\">\n<h3>記事の図解デザイン仕様</h3>\n<div class=\"field\" style=\"margin-bottom:14px;\">\n<label for=\"charImageStyle\">図解・サムネイル画像の標準スタイル指示</label>\n<textarea id=\"charImageStyle\" class=\"std-input\" rows=\"3\"></textarea>\n</div>\n<div style=\"display:flex;justify-content:space-between;align-items:center;\">\n<button id=\"btnDeleteCharacter\" class=\"btn btn-danger-ghost btn-sm\" type=\"button\">このキャラを削除</button>\n<button id=\"btnSaveCharacter\" class=\"btn btn-primary\" type=\"button\">キャラクター設定を保存する</button>\n</div>\n</div>\n</div>\n</div>\n</section>\n</main>\n<div id=\"settingsModal\" class=\"modal hidden\">\n<div class=\"modal-backdrop\" data-close=\"settingsModal\"></div>\n<div class=\"modal-panel\">\n<div style=\"display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;\">\n<h3 style=\"margin:0;\">ご自身のAPIキー・モデル設定</h3>\n<button class=\"icon-btn\" data-close=\"settingsModal\" type=\"button\">✕</button>\n</div>\n<div style=\"background:var(--accent-soft, rgba(184,59,43,0.07));border:1px solid var(--border);border-radius:10px;padding:10px 12px;margin-bottom:12px;font-size:12.5px;line-height:1.6;\">\n<strong>🔒 安全設計（他の人にキーは使われません）</strong><br />\n<span id=\"settingsStorageNotice\">入力したAPIキーは<strong>あなたの今開いているブラウザ内だけ</strong>に保存され、運営者や他の利用者には一切見えず共有もされません。AIの利用料も各自のキー分のみです。</span>\n</div>\n<details style=\"background:var(--surface-2, #f7f5f0);border:1px solid var(--border);border-radius:10px;padding:9px 12px;margin-bottom:14px;font-size:12.5px;line-height:1.65;\">\n<summary style=\"cursor:pointer;font-weight:700;\">💡 初めての方へ：自分のGemini APIキーを1分で取得する手順</summary>\n<ol style=\"margin:8px 0 4px 18px;padding:0;\">\n<li>Googleアカウントで <a href=\"https://aistudio.google.com/apikey\" target=\"_blank\" rel=\"noopener noreferrer\" style=\"color:var(--accent);font-weight:700;text-decoration:underline;\">Google AI Studio（APIキー発行ページ）</a> を開きます。</li>\n<li>画面右上の <strong>「APIキーを作成（Create API key）」</strong> を押します。</li>\n<li>表示された文字列（<code>AIza...</code> など）をコピーし、下の「Gemini APIキー」欄に貼り付けて「保存する」を押せば完了です。</li>\n</ol>\n</details>\n<div id=\"passcodeFieldWrap\" class=\"field hidden\" style=\"margin-bottom:12px;\">\n<label for=\"inputAccessPasscode\">招待合言葉（アクセスコード）</label>\n<input id=\"inputAccessPasscode\" type=\"password\" placeholder=\"案内された合言葉を入力\" autocomplete=\"off\" />\n</div>\n<div class=\"field\" style=\"margin-bottom:12px;\">\n<label for=\"inputGeminiKey\">Gemini APIキー（必須・文章＋音声＋画像すべて対応） <span id=\"hintGeminiKey\" class=\"sub-note\"></span></label>\n<input id=\"inputGeminiKey\" type=\"password\" placeholder=\"AIza...（空欄のまま保存すると現在のキーを維持）\" autocomplete=\"off\" />\n</div>\n<div class=\"field\" style=\"margin-bottom:16px;\">\n<label for=\"inputGeminiModel\">文章作成モデル</label>\n<input id=\"inputGeminiModel\" type=\"text\" list=\"geminiModels\" placeholder=\"gemini-2.5-pro\" />\n<datalist id=\"geminiModels\">\n<option value=\"gemini-2.5-pro\"></option>\n<option value=\"gemini-2.5-flash\"></option>\n<option value=\"gemini-4-carbon\"></option>\n<option value=\"gemini-3.8-flash\"></option>\n</datalist>\n</div>\n<div style=\"border-top:1px solid var(--border);margin:14px 0;\"></div>\n<div class=\"inline-grid-2\" style=\"margin-bottom:12px;\">\n<div class=\"field\">\n<label for=\"inputImageProvider\">既定の図解エンジン</label>\n<select id=\"inputImageProvider\">\n<option value=\"gemini\">Gemini画像（Geminiキーのみで完結）</option>\n<option value=\"openai\">GPT画像（OpenAIキーを使用）</option>\n</select>\n</div>\n<div class=\"field\">\n<label for=\"inputGeminiImageModel\">Gemini 画像モデル</label>\n<input id=\"inputGeminiImageModel\" type=\"text\" list=\"geminiImageModels\" placeholder=\"gemini-3-pro-image\" />\n<datalist id=\"geminiImageModels\">\n<option value=\"gemini-3-pro-image\"></option>\n<option value=\"gemini-3.1-flash-image\"></option>\n<option value=\"gemini-2.5-flash-image\"></option>\n</datalist>\n</div>\n</div>\n<div class=\"field\" style=\"margin-bottom:12px;\">\n<label for=\"inputOpenAIKey\">OpenAI APIキー（任意・GPT画像を使う場合のみ） <span id=\"hintOpenAIKey\" class=\"sub-note\"></span></label>\n<input id=\"inputOpenAIKey\" type=\"password\" placeholder=\"sk-...\" autocomplete=\"off\" />\n</div>\n<div class=\"field\" style=\"margin-bottom:18px;\">\n<label for=\"inputOpenAIImageModel\">GPT 画像モデル</label>\n<input id=\"inputOpenAIImageModel\" type=\"text\" list=\"openaiImageModels\" placeholder=\"gpt-image-2\" />\n<datalist id=\"openaiImageModels\">\n<option value=\"gpt-image-2\"></option>\n<option value=\"gpt-image-1\"></option>\n</datalist>\n</div>\n<div style=\"display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;\">\n<button id=\"btnClearBrowserKeys\" class=\"btn btn-danger-ghost btn-sm\" type=\"button\">このブラウザの保存キーを消去</button>\n<div style=\"display:flex;gap:8px;\">\n<button class=\"btn btn-secondary\" data-close=\"settingsModal\" type=\"button\">閉じる</button>\n<button id=\"btnSaveSettings\" class=\"btn btn-primary\" type=\"button\">保存する</button>\n</div>\n</div>\n</div>\n</div>\n<div id=\"promptModal\" class=\"modal hidden\">\n<div class=\"modal-backdrop\" data-close=\"promptModal\"></div>\n<div class=\"modal-panel wide\">\n<div style=\"display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;\">\n<h3 style=\"margin:0;\">AIに渡るプロンプト内容</h3>\n<button class=\"icon-btn\" data-close=\"promptModal\" type=\"button\">✕</button>\n</div>\n<div id=\"promptModalBadges\" class=\"pill-group\" style=\"margin-bottom:10px;\"></div>\n<pre id=\"promptModalText\" class=\"pre-scroll\"></pre>\n</div>\n</div>\n<div id=\"imageLightbox\" class=\"modal hidden\">\n<div class=\"modal-backdrop\" data-close=\"imageLightbox\"></div>\n<div class=\"modal-panel wide\" style=\"text-align:center;\">\n<img id=\"lightboxImg\" src=\"\" alt=\"拡大プレビュー\" style=\"max-width:100%;max-height:78vh;border-radius:10px;\" />\n</div>\n</div>\n<div id=\"toast\" class=\"toast hidden\"></div>\n<script src=\"/app.js\"></script>\n</body>\n</html>"},"/styles.css":{"contentType":"text/css; charset=utf-8","body":":root {\n--bg: #f6f3ec;\n--surface: #ffffff;\n--surface-subtle: #faf8f3;\n--surface-muted: #f0ebe0;\n--border: #e2dacb;\n--border-strong: #cbc0ad;\n--accent: #b83b2b;\n--accent-hover: #9e2f21;\n--accent-soft: rgba(184, 59, 43, 0.09);\n--accent-border: rgba(184, 59, 43, 0.32);\n--gold: #a97c24;\n--gold-soft: rgba(169, 124, 36, 0.11);\n--gold-border: rgba(169, 124, 36, 0.35);\n--ink: #1c1917;\n--text: #1c1917;\n--text-secondary: #44403c;\n--text-muted: #78716c;\n--jade: #166534;\n--jade-soft: rgba(22, 101, 52, 0.09);\n--jade-border: rgba(22, 101, 52, 0.28);\n--amber: #b45309;\n--amber-soft: #fef6e6;\n--amber-border: #f3d19c;\n--shadow-sm: 0 1px 2px rgba(28, 25, 23, 0.05);\n--shadow-md: 0 6px 20px rgba(28, 25, 23, 0.07);\n--shadow-lg: 0 20px 44px rgba(28, 25, 23, 0.16);\n--font-sans: -apple-system, BlinkMacSystemFont, \"Hiragino Sans\", \"Hiragino Kaku Gothic ProN\", \"Noto Sans JP\", sans-serif;\n--font-serif: \"Hiragino Mincho ProN\", \"Yu Mincho\", \"Noto Serif JP\", serif;\n--radius-sm: 7px;\n--radius-md: 10px;\n--radius-lg: 14px;\n}\n[data-theme=\"dark\"] {\n--bg: #11100e;\n--surface: #1a1815;\n--surface-subtle: #221f1b;\n--surface-muted: #2b2722;\n--border: #38322b;\n--border-strong: #4d453b;\n--accent: #e05241;\n--accent-hover: #c94232;\n--accent-soft: rgba(224, 82, 65, 0.15);\n--accent-border: rgba(224, 82, 65, 0.42);\n--gold: #d6ae58;\n--gold-soft: rgba(214, 174, 88, 0.14);\n--gold-border: rgba(214, 174, 88, 0.38);\n--ink: #f5efe6;\n--text: #f5efe6;\n--text-secondary: #d6cfc2;\n--text-muted: #9e9589;\n--jade: #4ade80;\n--jade-soft: rgba(74, 222, 128, 0.12);\n--jade-border: rgba(74, 222, 128, 0.34);\n--amber: #fbbf24;\n--amber-soft: rgba(251, 191, 36, 0.11);\n--amber-border: rgba(251, 191, 36, 0.32);\n--shadow-sm: 0 2px 6px rgba(0, 0, 0, 0.35);\n--shadow-md: 0 10px 28px rgba(0, 0, 0, 0.45);\n--shadow-lg: 0 24px 56px rgba(0, 0, 0, 0.7);\n}\n* { box-sizing: border-box; }\nhtml, body {\nmargin: 0;\npadding: 0;\nbackground: var(--bg);\ncolor: var(--text);\nfont-family: var(--font-sans);\nfont-size: 14px;\nline-height: 1.6;\n-webkit-font-smoothing: antialiased;\n}\nbutton, input, select, textarea {\nfont: inherit;\ncolor: inherit;\n}\n.topbar {\nposition: sticky;\ntop: 0;\nz-index: 40;\nmin-height: 62px;\nbackground: color-mix(in srgb, var(--surface) 92%, transparent);\nbackdrop-filter: blur(12px);\nborder-bottom: 1px solid var(--border);\npadding: 8px 22px;\ndisplay: flex;\nalign-items: center;\njustify-content: space-between;\ngap: 14px;\nflex-wrap: wrap;\n}\n.topbar-left {\ndisplay: flex;\nalign-items: center;\ngap: 18px;\nflex-wrap: wrap;\n}\n.brand-logo {\ndisplay: flex;\nalign-items: center;\ngap: 9px;\nwhite-space: nowrap;\n}\n.brand-crest {\nwidth: 32px;\nheight: 32px;\nborder-radius: 8px;\nbackground: #1c1917;\nborder: 1px solid var(--gold);\ncolor: #e6c167;\ndisplay: grid;\nplace-items: center;\n}\n.brand-title {\nfont-family: var(--font-serif);\nfont-weight: 800;\nfont-size: 16.5px;\nletter-spacing: 0.03em;\n}\n.main-nav {\ndisplay: flex;\nalign-items: center;\ngap: 3px;\nbackground: var(--surface-muted);\npadding: 3px;\nborder-radius: var(--radius-md);\nborder: 1px solid var(--border);\nflex-wrap: wrap;\n}\n.nav-tab {\nborder: 0;\nbackground: transparent;\ncolor: var(--text-secondary);\npadding: 6px 13px;\nborder-radius: 7px;\nfont-size: 13px;\nfont-weight: 700;\ncursor: pointer;\ndisplay: inline-flex;\nalign-items: center;\ngap: 6px;\ntransition: all 0.14s ease;\n}\n.nav-tab:hover { color: var(--text); }\n.nav-tab.active {\nbackground: var(--surface);\ncolor: var(--text);\nbox-shadow: var(--shadow-sm);\nborder-bottom: 2px solid var(--accent);\n}\n.nav-badge {\nfont-size: 11px;\npadding: 1px 6px;\nborder-radius: 999px;\nbackground: var(--accent-soft);\ncolor: var(--accent);\nfont-weight: 700;\nfont-variant-numeric: tabular-nums;\n}\n.topbar-right {\ndisplay: flex;\nalign-items: center;\ngap: 8px;\n}\n.persona-switcher {\ndisplay: flex;\nalign-items: center;\ngap: 4px;\nbackground: var(--surface-muted);\npadding: 3px;\nborder-radius: 999px;\nborder: 1px solid var(--border);\n}\n.persona-chip {\nborder: 1px solid transparent;\nbackground: transparent;\npadding: 4px 11px 4px 5px;\nborder-radius: 999px;\nfont-size: 12.5px;\nfont-weight: 700;\ncolor: var(--text-secondary);\ncursor: pointer;\ndisplay: inline-flex;\nalign-items: center;\ngap: 6px;\nwhite-space: nowrap;\n}\n.persona-chip.active {\nbackground: var(--surface);\ncolor: var(--text);\nborder-color: var(--gold-border);\nbox-shadow: var(--shadow-sm);\n}\n.avatar-seal {\nwidth: 21px;\nheight: 21px;\nborder-radius: 5px;\ndisplay: inline-grid;\nplace-items: center;\nfont-size: 11.5px;\nfont-weight: 800;\ncolor: #fff;\nflex-shrink: 0;\n}\n.api-status-btn {\nborder: 1px solid var(--border);\nbackground: var(--surface);\nborder-radius: 8px;\npadding: 6px 11px;\nfont-size: 12px;\nfont-weight: 600;\ncolor: var(--text-secondary);\ncursor: pointer;\ndisplay: inline-flex;\nalign-items: center;\ngap: 8px;\n}\n.status-dot {\nwidth: 7px;\nheight: 7px;\nborder-radius: 50%;\nbackground: #a8a29e;\ndisplay: inline-block;\nmargin-right: 3px;\n}\n.status-dot.on {\nbackground: var(--jade);\nbox-shadow: 0 0 0 3px var(--jade-soft);\n}\n.icon-btn {\nwidth: 34px;\nheight: 34px;\nborder-radius: 8px;\nborder: 1px solid var(--border);\nbackground: var(--surface);\ncolor: var(--text-secondary);\ncursor: pointer;\ndisplay: grid;\nplace-items: center;\n}\n.page-shell {\nmax-width: 1420px;\nmargin: 0 auto;\npadding: 20px 24px 36px;\n}\n.view { display: none; }\n.view.active { display: block; animation: fadeIn 0.15s ease-out; }\n@keyframes fadeIn {\nfrom { opacity: 0; transform: translateY(3px); }\nto { opacity: 1; transform: translateY(0); }\n}\n.card {\nbackground: var(--surface);\nborder: 1px solid var(--border);\nborder-radius: var(--radius-lg);\nbox-shadow: var(--shadow-sm);\n}\n.card-accent-top {\nborder-top: 2px solid var(--gold);\n}\n.firstline-explorer {\ndisplay: grid;\ngrid-template-columns: minmax(280px, 1fr) minmax(300px, 1.15fr);\nborder: 1px solid var(--border-strong);\nborder-radius: var(--radius-md);\nbackground: var(--surface);\noverflow: hidden;\n}\n.firstline-explorer.tall {\nmin-height: 540px;\nmax-height: 74vh;\n}\n.firstline-explorer.compact {\nmax-height: 270px;\n}\n.fl-list-pane {\nborder-right: 1px solid var(--border);\noverflow-y: auto;\nbackground: var(--surface-subtle);\ndisplay: flex;\nflex-direction: column;\n}\n.fl-row {\nborder: 0;\nborder-bottom: 1px solid var(--border);\nbackground: transparent;\npadding: 10px 12px;\ntext-align: left;\ncursor: pointer;\ndisplay: flex;\nalign-items: flex-start;\ngap: 9px;\ntransition: background 0.12s ease;\nwidth: 100%;\n}\n.fl-row:hover,\n.fl-row.previewing {\nbackground: var(--surface);\n}\n.fl-row.pinned {\nbackground: var(--accent-soft);\nbox-shadow: inset 3px 0 0 var(--accent);\n}\n.fl-check {\nwidth: 18px;\nheight: 18px;\nborder-radius: 5px;\nborder: 1.5px solid var(--border-strong);\nbackground: var(--surface);\ndisplay: grid;\nplace-items: center;\nfont-size: 11px;\nfont-weight: 800;\ncolor: transparent;\nflex-shrink: 0;\nmargin-top: 2px;\n}\n.fl-row.pinned .fl-check {\nbackground: var(--accent);\nborder-color: var(--accent);\ncolor: #fff;\n}\n.fl-text {\nfont-size: 13px;\nfont-weight: 600;\nline-height: 1.48;\ncolor: var(--text);\ndisplay: -webkit-box;\n-webkit-line-clamp: 2;\n-webkit-box-orient: vertical;\noverflow: hidden;\nflex: 1;\n}\n.fl-submeta {\ndisplay: flex;\ngap: 5px;\nalign-items: center;\nmargin-top: 3px;\nfont-size: 11px;\ncolor: var(--text-muted);\n}\n.fl-preview-pane {\npadding: 14px 16px;\noverflow-y: auto;\ndisplay: flex;\nflex-direction: column;\njustify-content: space-between;\ngap: 10px;\nbackground: var(--surface);\n}\n.fl-preview-body {\nwhite-space: pre-wrap;\nfont-size: 13.5px;\nline-height: 1.68;\ncolor: var(--text);\n}\n.fl-preview-template {\nmargin-top: 10px;\npadding: 10px 12px;\nborder-radius: 8px;\nbackground: var(--surface-subtle);\nborder: 1px dashed var(--border-strong);\nwhite-space: pre-wrap;\nfont-size: 12.5px;\ncolor: var(--text-secondary);\n}\n.fl-preview-actions {\ndisplay: flex;\nalign-items: center;\njustify-content: flex-end;\ngap: 6px;\npadding-top: 8px;\nborder-top: 1px solid var(--border);\nflex-wrap: wrap;\n}\n.studio-top-skeleton {\npadding: 16px 18px;\nmargin-bottom: 18px;\n}\n.studio-layout {\ndisplay: grid;\ngrid-template-columns: minmax(380px, 470px) minmax(420px, 1fr);\ngap: 22px;\nalign-items: start;\n}\n.composer-col {\ndisplay: flex;\nflex-direction: column;\ngap: 14px;\n}\n.mode-switch {\ndisplay: grid;\ngrid-template-columns: repeat(3, 1fr);\nbackground: var(--surface-muted);\npadding: 4px;\nborder-radius: var(--radius-md);\nborder: 1px solid var(--border);\n}\n.mode-btn {\nborder: 0;\nbackground: transparent;\npadding: 8px 10px;\nborder-radius: 7px;\nfont-size: 13px;\nfont-weight: 700;\ncolor: var(--text-muted);\ncursor: pointer;\n}\n.mode-btn.active {\nbackground: var(--surface);\ncolor: var(--accent);\nbox-shadow: var(--shadow-sm);\n}\n.composer-card {\npadding: 18px;\ndisplay: flex;\nflex-direction: column;\ngap: 14px;\n}\n.persona-banner {\ndisplay: flex;\nalign-items: center;\njustify-content: space-between;\ngap: 8px;\npadding-bottom: 12px;\nborder-bottom: 1px solid var(--border);\n}\n.persona-banner-info {\ndisplay: flex;\nalign-items: center;\ngap: 10px;\n}\n.persona-banner-name {\nfont-weight: 800;\nfont-size: 14.5px;\n}\n.sub-note {\nfont-size: 12px;\ncolor: var(--text-muted);\n}\n.prompt-box {\nborder: 1px solid var(--border-strong);\nborder-radius: var(--radius-md);\nbackground: var(--surface);\noverflow: hidden;\n}\n.prompt-box:focus-within {\nborder-color: var(--gold);\nbox-shadow: 0 0 0 3px var(--gold-soft);\n}\n.prompt-box-header {\ndisplay: flex;\nalign-items: center;\njustify-content: space-between;\npadding: 8px 12px 0;\nfont-size: 12px;\nfont-weight: 700;\ncolor: var(--text-muted);\n}\n.prompt-textarea {\nwidth: 100%;\nborder: 0;\nbackground: transparent;\npadding: 10px 12px;\nfont-size: 14.5px;\nline-height: 1.65;\nresize: vertical;\nmin-height: 124px;\noutline: none;\n}\n.prompt-textarea.compact { min-height: 86px; }\n.prompt-toolbar {\ndisplay: flex;\nalign-items: center;\njustify-content: space-between;\ngap: 8px;\npadding: 8px 10px;\nbackground: var(--surface-subtle);\nborder-top: 1px solid var(--border);\nflex-wrap: wrap;\n}\n.voice-tools { display: flex; gap: 6px; flex-wrap: wrap; }\n.tool-chip {\nborder: 1px solid var(--border-strong);\nbackground: var(--surface);\ncolor: var(--text-secondary);\nborder-radius: 6px;\npadding: 5px 10px;\nfont-size: 12px;\nfont-weight: 600;\ncursor: pointer;\ndisplay: inline-flex;\nalign-items: center;\ngap: 5px;\n}\n.tool-chip:hover { border-color: var(--gold); color: var(--text); }\n.tool-chip.recording {\nbackground: var(--accent-soft);\nborder-color: var(--accent);\ncolor: var(--accent);\n}\n.audio-attachment {\ndisplay: flex;\nalign-items: center;\njustify-content: space-between;\ngap: 8px;\npadding: 7px 11px;\nmargin: 0 10px 10px;\nbackground: var(--gold-soft);\nborder: 1px solid var(--gold-border);\nborder-radius: 8px;\nfont-size: 12px;\n}\n.audio-attachment audio { height: 28px; max-width: 210px; }\n.section-label {\nfont-size: 12px;\nfont-weight: 700;\ncolor: var(--text-secondary);\nmargin-bottom: 6px;\ndisplay: flex;\nalign-items: center;\njustify-content: space-between;\ngap: 8px;\n}\n.route-chips { display: flex; flex-wrap: wrap; gap: 6px; }\n.route-chip {\nborder: 1px solid var(--border);\nbackground: var(--surface-subtle);\ncolor: var(--text-secondary);\nborder-radius: 6px;\npadding: 5px 10px;\nfont-size: 12px;\nfont-weight: 600;\ncursor: pointer;\n}\n.route-chip.active {\nbackground: var(--accent-soft);\nborder-color: var(--accent);\ncolor: var(--accent);\nfont-weight: 700;\n}\n.batch-switch {\ndisplay: grid;\ngrid-template-columns: 76px 1fr 1fr;\ngap: 6px;\n}\n.batch-btn {\nborder: 1px solid var(--border-strong);\nbackground: var(--surface-subtle);\ncolor: var(--text-secondary);\nborder-radius: 7px;\npadding: 7px 10px;\nfont-size: 12.5px;\nfont-weight: 700;\ncursor: pointer;\n}\n.batch-btn.active {\nbackground: var(--accent-soft);\nborder-color: var(--accent);\ncolor: var(--accent);\n}\n.inline-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }\n.inline-grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; }\n.inline-grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }\n.field label {\ndisplay: block;\nfont-size: 12px;\nfont-weight: 700;\ncolor: var(--text-secondary);\nmargin-bottom: 4px;\n}\ninput[type=\"text\"],\ninput[type=\"password\"],\ninput[type=\"number\"],\ninput[type=\"search\"],\nselect,\ntextarea.std-input {\nwidth: 100%;\nbackground: var(--surface);\nborder: 1px solid var(--border-strong);\nborder-radius: var(--radius-sm);\npadding: 7px 10px;\nfont-size: 13.5px;\noutline: none;\n}\ninput:focus, select:focus, textarea.std-input:focus {\nborder-color: var(--gold);\nbox-shadow: 0 0 0 3px var(--gold-soft);\n}\n.adv-details {\nborder-top: 1px solid var(--border);\npadding-top: 10px;\n}\n.adv-details summary {\nlist-style: none;\ncursor: pointer;\nfont-size: 12.5px;\nfont-weight: 700;\ncolor: var(--text-muted);\ndisplay: flex;\njustify-content: space-between;\n}\n.adv-details summary::-webkit-details-marker { display: none; }\n.adv-body { margin-top: 10px; display: flex; flex-direction: column; gap: 10px; }\n.anti-labor-check {\ndisplay: flex;\nalign-items: center;\ngap: 8px;\npadding: 9px 12px;\nborder-radius: 8px;\nbackground: var(--jade-soft);\nborder: 1px solid var(--jade-border);\nfont-size: 12.5px;\nfont-weight: 700;\ncursor: pointer;\n}\n.btn {\nborder: 1px solid transparent;\nborder-radius: 8px;\npadding: 9px 15px;\nfont-size: 13px;\nfont-weight: 700;\ncursor: pointer;\ndisplay: inline-flex;\nalign-items: center;\njustify-content: center;\ngap: 7px;\nwhite-space: nowrap;\n}\n.btn:disabled { opacity: 0.55; cursor: not-allowed; }\n.btn-primary {\nbackground: var(--accent);\ncolor: #fff;\n}\n.btn-primary:hover:not(:disabled) { background: var(--accent-hover); }\n.btn-dark {\nbackground: #1c1917;\ncolor: #f7ebd2;\nborder-color: var(--gold);\n}\n[data-theme=\"dark\"] .btn-dark { background: #2c261f; }\n.btn-secondary {\nbackground: var(--surface);\ncolor: var(--text-secondary);\nborder-color: var(--border-strong);\n}\n.btn-secondary:hover:not(:disabled) { border-color: var(--gold); color: var(--text); }\n.btn-jade { background: var(--jade); color: #fff; }\n.btn-danger-ghost {\nbackground: transparent;\ncolor: var(--accent);\nborder-color: var(--accent-border);\n}\n.btn-lg { padding: 12px 18px; font-size: 14.5px; width: 100%; }\n.btn-sm { padding: 5px 11px; font-size: 12px; border-radius: 6px; }\n.link-btn {\nborder: 0;\nbackground: none;\ncolor: var(--text-muted);\nfont-size: 12px;\nfont-weight: 600;\ncursor: pointer;\npadding: 2px 4px;\n}\n.link-btn:hover { color: var(--accent); text-decoration: underline; }\n.tag {\nfont-size: 11px;\nfont-weight: 700;\npadding: 2px 7px;\nborder-radius: 5px;\nbackground: var(--surface-muted);\ncolor: var(--text-secondary);\ndisplay: inline-block;\n}\n.tag-accent { background: var(--accent-soft); color: var(--accent); border: 1px solid var(--accent-border); }\n.tag-jade { background: var(--jade-soft); color: var(--jade); border: 1px solid var(--jade-border); }\n.tag-amber { background: var(--amber-soft); color: var(--amber); border: 1px solid var(--amber-border); }\n.canvas-col { display: flex; flex-direction: column; gap: 14px; min-width: 0; }\n.canvas-topbar {\ndisplay: flex;\nalign-items: center;\njustify-content: space-between;\ngap: 10px;\nflex-wrap: wrap;\n}\n.draft-tabs {\ndisplay: inline-flex;\nbackground: var(--surface-muted);\npadding: 3px;\nborder-radius: 8px;\nborder: 1px solid var(--border);\nflex-wrap: wrap;\ngap: 2px;\n}\n.draft-tab {\nborder: 0;\nbackground: transparent;\npadding: 5px 12px;\nborder-radius: 6px;\nfont-size: 12px;\nfont-weight: 700;\ncolor: var(--text-muted);\ncursor: pointer;\n}\n.draft-tab.active {\nbackground: var(--surface);\ncolor: var(--accent);\nbox-shadow: var(--shadow-sm);\n}\n.starter-card { padding: 34px 26px; text-align: center; }\n.sample-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; text-align: left; margin-top: 20px; }\n.sample-card {\nborder: 1px solid var(--border);\nbackground: var(--surface-subtle);\nborder-radius: var(--radius-md);\npadding: 14px;\ncursor: pointer;\ndisplay: flex;\nflex-direction: column;\ngap: 5px;\n}\n.sample-card:hover { border-color: var(--gold); background: var(--surface); }\n.loading-card { padding: 26px; }\n.shimmer-line {\nheight: 14px;\nborder-radius: 6px;\nbackground: linear-gradient(90deg, var(--surface-muted) 25%, var(--border) 50%, var(--surface-muted) 75%);\nbackground-size: 200% 100%;\nanimation: shimmer 1.3s infinite;\nmargin-bottom: 11px;\n}\n@keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }\n.hooks-card { padding: 14px 16px; }\n.hooks-grid { display: grid; gap: 7px; }\n.hook-option {\nborder: 1px solid var(--border);\nbackground: var(--surface-subtle);\nborder-radius: 8px;\npadding: 8px 12px;\ntext-align: left;\ncursor: pointer;\ndisplay: flex;\ngap: 9px;\nfont-size: 13px;\n}\n.hook-option:hover { border-color: var(--gold); background: var(--surface); }\n.hook-option.selected { border-color: var(--accent); background: var(--accent-soft); }\n.x-card { padding: 20px 22px 16px; box-shadow: var(--shadow-md); }\n.x-card-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; flex-wrap: wrap; gap: 8px; }\n.x-author { display: flex; align-items: center; gap: 10px; }\n.x-avatar {\nwidth: 38px;\nheight: 38px;\nborder-radius: 9px;\ndisplay: grid;\nplace-items: center;\nfont-weight: 800;\nfont-size: 16px;\ncolor: #fff;\n}\n.x-name { font-weight: 700; font-size: 14.5px; }\n.x-handle { font-size: 12.5px; color: var(--text-muted); }\n.x-editor {\nwidth: 100%;\nborder: 1px solid transparent;\nborder-radius: 8px;\nbackground: transparent;\npadding: 8px 10px;\nmargin: 0 -10px;\nfont-size: 15px;\nline-height: 1.74;\nresize: vertical;\nmin-height: 180px;\noutline: none;\n}\n.x-editor:hover, .x-editor:focus { background: var(--surface-subtle); border-color: var(--border-strong); }\n.x-editor.article-mode { min-height: 350px; font-size: 14.5px; }\n.x-card-footer {\ndisplay: flex;\nalign-items: center;\njustify-content: space-between;\ngap: 10px;\npadding-top: 12px;\nmargin-top: 8px;\nborder-top: 1px solid var(--border);\nflex-wrap: wrap;\n}\n.char-meter { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--text-muted); font-variant-numeric: tabular-nums; }\n.meter-bar { width: 70px; height: 6px; border-radius: 999px; background: var(--surface-muted); overflow: hidden; }\n.meter-fill { height: 100%; background: var(--gold); border-radius: 999px; }\n.learning-banner {\npadding: 13px 16px;\nborder-radius: var(--radius-md);\nbackground: var(--surface);\nborder: 1px solid var(--border);\ndisplay: flex;\nalign-items: center;\njustify-content: space-between;\ngap: 10px;\nflex-wrap: wrap;\n}\n.learning-banner.edited { background: var(--jade-soft); border-color: var(--jade-border); }\n.batch-cards-list { display: flex; flex-direction: column; gap: 10px; }\n.batch-item-card {\nborder: 1px solid var(--border);\nbackground: var(--surface-subtle);\nborder-radius: var(--radius-md);\npadding: 12px 14px;\n}\n.batch-item-card.selected { border-color: var(--gold); background: var(--surface); }\n.storyboard-card { padding: 18px; }\n.storyboard-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 14px; margin-top: 12px; }\n.shot-card { border: 1px solid var(--border); border-radius: var(--radius-md); background: var(--surface-subtle); overflow: hidden; }\n.shot-preview {\nwidth: 100%;\naspect-ratio: 3 / 2;\nbackground: var(--surface-muted);\ndisplay: grid;\nplace-items: center;\nposition: relative;\nborder-bottom: 1px solid var(--border);\npadding: 10px;\nfont-size: 12px;\ncolor: var(--text-muted);\ntext-align: center;\n}\n.shot-preview img { width: 100%; height: 100%; object-fit: cover; cursor: zoom-in; }\n.shot-body { padding: 11px; display: flex; flex-direction: column; gap: 8px; }\n.toolbar-row {\ndisplay: flex;\nalign-items: center;\njustify-content: space-between;\ngap: 12px;\nmargin-bottom: 14px;\nflex-wrap: wrap;\n}\n.pill-group { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }\n.filter-pill {\nborder: 1px solid var(--border);\nbackground: var(--surface);\ncolor: var(--text-secondary);\nborder-radius: 999px;\npadding: 5px 12px;\nfont-size: 12.5px;\nfont-weight: 700;\ncursor: pointer;\n}\n.filter-pill.active {\nbackground: var(--accent-soft);\nborder-color: var(--accent);\ncolor: var(--accent);\n}\n.cards-grid {\ndisplay: grid;\ngrid-template-columns: repeat(auto-fill, minmax(330px, 1fr));\ngap: 12px;\n}\n.item-card {\nbackground: var(--surface);\nborder: 1px solid var(--border);\nborder-radius: var(--radius-md);\npadding: 15px;\ndisplay: flex;\nflex-direction: column;\ngap: 8px;\n}\n.diff-ng {\nbackground: var(--accent-soft);\nborder-left: 3px solid var(--accent);\npadding: 7px 10px;\nborder-radius: 6px;\nfont-size: 12.5px;\nwhite-space: pre-wrap;\n}\n.diff-ok {\nbackground: var(--jade-soft);\nborder-left: 3px solid var(--jade);\npadding: 7px 10px;\nborder-radius: 6px;\nfont-size: 13px;\nwhite-space: pre-wrap;\n}\n.drawer-form { padding: 18px 20px; margin-bottom: 16px; }\n.sub-info-card { padding: 15px 18px; }\n.auto-stock-banner {\npadding: 10px 15px;\nborder-radius: var(--radius-md);\nbackground: var(--jade-soft);\nborder: 1px solid var(--jade-border);\ncolor: var(--jade);\nfont-size: 13px;\nfont-weight: 700;\n}\n.alert-box { padding: 11px 14px; border-radius: var(--radius-md); font-size: 13px; white-space: pre-wrap; }\n.alert-error { background: var(--accent-soft); border: 1px solid var(--accent-border); color: var(--accent); }\n.alert-warn { background: var(--amber-soft); border: 1px solid var(--amber-border); color: var(--amber); }\n.char-layout { display: grid; grid-template-columns: 300px 1fr; gap: 20px; align-items: start; }\n.persona-list-card {\nborder: 1px solid var(--border);\nbackground: var(--surface);\nborder-radius: var(--radius-md);\npadding: 13px;\ncursor: pointer;\ndisplay: flex;\nalign-items: center;\ngap: 11px;\nmargin-bottom: 8px;\n}\n.persona-list-card.selected { border-color: var(--accent); background: var(--accent-soft); }\n.form-section { padding: 18px 20px; margin-bottom: 14px; }\n.form-section h3 { margin: 0 0 12px; font-size: 15px; }\n.modal { position: fixed; inset: 0; z-index: 100; display: grid; place-items: center; padding: 20px; }\n.modal-backdrop { position: absolute; inset: 0; background: rgba(15, 13, 11, 0.55); backdrop-filter: blur(3px); }\n.modal-panel {\nposition: relative;\nz-index: 1;\nwidth: min(560px, 100%);\nmax-height: 88vh;\noverflow-y: auto;\nbackground: var(--surface);\nborder: 1px solid var(--border-strong);\nborder-radius: var(--radius-lg);\npadding: 22px;\nbox-shadow: var(--shadow-lg);\n}\n.modal-panel.wide { width: min(860px, 100%); }\n.pre-scroll { background: var(--surface-subtle); border: 1px solid var(--border); border-radius: 8px; padding: 12px; max-height: 55vh; overflow: auto; white-space: pre-wrap; font-size: 12.5px; }\n.toast {\nposition: fixed;\nbottom: 20px;\nright: 20px;\nz-index: 200;\nbackground: #1c1917;\ncolor: #f7ebd2;\nborder: 1px solid var(--gold);\npadding: 10px 16px;\nborder-radius: 8px;\nfont-size: 13px;\nfont-weight: 700;\nbox-shadow: var(--shadow-lg);\n}\n.hidden { display: none !important; }\n.resume-bar {\ndisplay: flex;\njustify-content: space-between;\nalign-items: center;\ngap: 10px;\npadding: 10px 14px;\nmargin-bottom: 10px;\nbackground: var(--surface);\nborder: 1px solid var(--border-strong);\nborder-radius: var(--radius-md);\nflex-wrap: wrap;\n}\n.ref-image-box {\nborder: 1px dashed var(--border-strong);\nbackground: var(--surface-subtle);\nborder-radius: var(--radius-md);\npadding: 10px 12px;\n}\n.ref-image-box.dragover {\nborder-color: var(--accent);\nbackground: var(--accent-soft);\n}\n.ref-image-box.compact {\npadding: 8px 11px;\n}\n.ref-thumbs-row {\ndisplay: flex;\ngap: 8px;\nflex-wrap: wrap;\nmargin-top: 8px;\n}\n.ref-thumb-chip {\nposition: relative;\ndisplay: inline-flex;\nalign-items: center;\ngap: 6px;\nbackground: var(--surface);\nborder: 1px solid var(--border);\nborder-radius: 8px;\npadding: 4px 8px 4px 4px;\nfont-size: 11.5px;\n}\n.ref-thumb-chip img {\nwidth: 38px;\nheight: 38px;\nobject-fit: cover;\nborder-radius: 5px;\n}\n.shot-versions {\ndisplay: flex;\ngap: 5px;\nflex-wrap: wrap;\nalign-items: center;\nfont-size: 11px;\n}\n.ver-pill {\nborder: 1px solid var(--border-strong);\nbackground: var(--surface-subtle);\ncolor: var(--text-secondary);\nborder-radius: 999px;\npadding: 2px 8px;\nfont-size: 11px;\ncursor: pointer;\n}\n.ver-pill.active {\nbackground: var(--accent);\nborder-color: var(--accent);\ncolor: #fff;\nfont-weight: 700;\n}\n.past-img-strip {\ndisplay: grid;\ngrid-template-columns: repeat(auto-fill, minmax(150px, 1fr));\ngap: 10px;\nmargin-top: 8px;\n}\n.past-img-card {\nborder: 1px solid var(--border);\nborder-radius: 8px;\npadding: 6px;\nbackground: var(--surface-subtle);\ndisplay: flex;\nflex-direction: column;\ngap: 6px;\n}\n.past-img-card img {\nwidth: 100%;\nheight: 96px;\nobject-fit: cover;\nborder-radius: 6px;\ncursor: pointer;\n}\n@media (max-width: 980px) {\n.studio-layout, .firstline-explorer, .char-layout, .sample-grid, .inline-grid-2, .inline-grid-3, .inline-grid-4 {\ngrid-template-columns: 1fr;\n}\n}\n"},"/app.js":{"contentType":"text/javascript; charset=utf-8","body":"const ROUTE_META = {\n  attention: {\n    label: \"興味・認知\",\n    desc: \"1行目で足を止めさせ、続きが気になる導入を作ります。\",\n  },\n  pain_scene: {\n    label: \"悩み・共感\",\n    desc: \"読者が困っているリアルな場面から書き出します。\",\n  },\n  desire: {\n    label: \"欲しくなる理由\",\n    desc: \"使ったあとにどう楽になるか・何が変わるかを具体的に描きます。\",\n  },\n  save: {\n    label: \"保存される実用\",\n    desc: \"あとで見返せる手順・比較・判断基準を入れます。\",\n  },\n  consideration: {\n    label: \"迷い・不安の解消\",\n    desc: \"相談や購入の前に引っかかる疑問に先回りして答えます。\",\n  },\n  repeat_reply: {\n    label: \"リプ・会話を増やす\",\n    desc: \"読者が一言で答えやすい問いかけを入れます。\",\n  },\n  word_only: {\n    label: \"言葉だけ強める\",\n    desc: \"元の構成は変えず、弱い表現だけを強い具体語に直します。\",\n  },\n  launch: {\n    label: \"告知・企画誘導\",\n    desc: \"企画や特典・案内への流れを自然に組み立てます。\",\n  },\n  source_audit: {\n    label: \"事実・表現チェック\",\n    desc: \"誇張や根拠不足がないか点検します。\",\n  },\n};\n\nconst POST_SUBTYPES = [\"短文ポスト\", \"長文ポスト\", \"引用リポスト\", \"スレッド\", \"教育ポスト\", \"特典・告知\"];\nconst ARTICLE_SUBTYPES = [\"𝕏記事\", \"note記事\", \"解説記事\", \"セールス・LP\"];\nconst SEAL_COLORS = [\"#b83b2b\", \"#1e4d7b\", \"#166534\", \"#6b3a7d\", \"#a16207\", \"#374151\"];\n\nconst state = {\n  config: null,\n  knowledge: null,\n  data: null,\n  activeCharId: null,\n  activeMode: \"post\", // post | remodel | article\n  activeRouteId: \"attention\",\n  batchCount: 3,\n  selectedPatternIds: [],\n  studioPreviewPatId: null,\n  fullPreviewPatId: null,\n  skeletonTabFilter: \"all\",\n  studioSkeletonCollapsed: false,\n\n  // 生成出力\n  activeDraftIdx: 0,\n  draftItems: [],\n  lastGeneration: null,\n  generatedImageMap: {},\n  slotImageHistoryMap: {},\n  slotActiveVersionIdx: {},\n  globalRefImages: [],\n  slotRefImageMap: {},\n\n  // 音声\n  audioDataUrl: null,\n  audioFileName: \"\",\n  mediaRecorder: null,\n  audioChunks: [],\n  speechRecognition: null,\n\n  // 投稿・記事履歴整理\n  postsMediaFilter: \"all\", // all | post | article | generations\n  stockActiveId: null,\n  stockPinnedId: null,\n\n  // 学習メモ・辞書・キャラ\n  memoScopeFilter: \"all\",\n  dictType: \"techniques\", // techniques | lexicon | mic\n  dictCategory: \"all\",\n  editingCharId: null,\n};\n\nconst $ = (id) => document.getElementById(id);\n\nfunction escapeHtml(str) {\n  return String(str ?? \"\")\n    .replace(/&/g, \"&amp;\")\n    .replace(/</g, \"&lt;\")\n    .replace(/>/g, \"&gt;\")\n    .replace(/\"/g, \"&quot;\");\n}\n\nfunction sealColorFor(id = \"\") {\n  let hash = 0;\n  for (let i = 0; i < id.length; i += 1) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;\n  return SEAL_COLORS[hash % SEAL_COLORS.length];\n}\n\nfunction sealInitial(name = \"\") {\n  return String(name).replace(/^令和の/, \"\").trim().slice(0, 1) || \"書\";\n}\n\nfunction firstLineOf(text = \"\") {\n  const lines = String(text || \"\")\n    .split(/\\r?\\n/)\n    .map((l) => l.replace(/^#+\\s*/, \"\").trim())\n    .filter((l) => l && !l.startsWith(\"![\") && !l.startsWith(\"<!--\"));\n  return lines[0] || \"（本文なし）\";\n}\n\nfunction showToast(msg) {\n  const el = $(\"toast\");\n  el.textContent = msg;\n  el.classList.remove(\"hidden\");\n  clearTimeout(showToast._t);\n  showToast._t = setTimeout(() => el.classList.add(\"hidden\"), 2600);\n}\n\nconst BYOK_STORAGE_KEY = \"honjin_byok_v1\";\nconst OWNER_TOKEN_KEY = \"honjin_owner_token\";\nconst WORKSPACE_STORAGE_KEY = \"honjin_workspace_v1\";\n\nfunction loadWorkspaceDraft() {\n  try {\n    return JSON.parse(localStorage.getItem(WORKSPACE_STORAGE_KEY) || \"{}\") || {};\n  } catch {\n    return {};\n  }\n}\n\nfunction saveWorkspaceDraft(extra = {}) {\n  try {\n    const cur = loadWorkspaceDraft();\n    const next = {\n      ...cur,\n      activeMode: state.activeMode,\n      activeCharId: state.activeCharId,\n      lastGenerationId: state.lastGeneration?.id || cur.lastGenerationId || null,\n      postDraft: $(\"postDraft\")?.value ?? cur.postDraft ?? \"\",\n      remodelReference: $(\"remodelReference\")?.value ?? cur.remodelReference ?? \"\",\n      remodelTopic: $(\"remodelTopic\")?.value ?? cur.remodelTopic ?? \"\",\n      articleTopic: $(\"articleTopic\")?.value ?? cur.articleTopic ?? \"\",\n      referenceArticle: $(\"referenceArticle\")?.value ?? cur.referenceArticle ?? \"\",\n      optAudience: $(\"optAudience\")?.value ?? cur.optAudience ?? \"\",\n      optCta: $(\"optCta\")?.value ?? cur.optCta ?? \"\",\n      optConstraints: $(\"optConstraints\")?.value ?? cur.optConstraints ?? \"\",\n      optExtraFacts: $(\"optExtraFacts\")?.value ?? cur.optExtraFacts ?? \"\",\n      ...extra,\n    };\n    localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(next));\n  } catch {\n    // ignore storage quota errors\n  }\n}\n\nfunction scheduleGenerationAutoSave() {\n  const gen = state.lastGeneration;\n  if (!gen?.id) return;\n  const badge = $(\"autoSaveStatusBadge\");\n  if (badge) badge.textContent = \"変更を保存中...\";\n  clearTimeout(scheduleGenerationAutoSave._t);\n  scheduleGenerationAutoSave._t = setTimeout(async () => {\n    try {\n      saveCurrentEditorToDraftItem();\n      const isArticle = gen.mode === \"article\";\n      const body = isArticle\n        ? {\n            articleMarkdown: $(\"mainEditor\").value,\n            imagePrompts: gen.result?.imagePrompts || [],\n            subType: $(\"saveStockSubType\")?.value || gen.subType,\n          }\n        : {\n            drafts: state.draftItems.map((d) => ({\n              patternTitle: d.patternTitle || \"\",\n              rhythmNote: d.rhythmNote || \"\",\n              hookAlternatives: d.hooks || [],\n              content: d.content,\n            })),\n            subType: $(\"saveStockSubType\")?.value || gen.subType,\n          };\n      const res = await api(`/api/generations/${gen.id}`, {\n        method: \"PUT\",\n        body: JSON.stringify(body),\n      });\n      if (res.generation) state.lastGeneration = res.generation;\n      if (Array.isArray(res.generations)) state.data.generations = res.generations;\n      if (badge) badge.textContent = \"自動保存済\";\n      renderQuickResumeBar();\n    } catch {\n      if (badge) badge.textContent = \"一時保持中\";\n    }\n  }, 750);\n}\n\nasync function compressImageFileToDataUrl(file, maxEdge = 1280) {\n  const rawDataUrl = await new Promise((resolve, reject) => {\n    const reader = new FileReader();\n    reader.onload = () => resolve(String(reader.result || \"\"));\n    reader.onerror = () => reject(new Error(\"画像の読み込みに失敗しました。\"));\n    reader.readAsDataURL(file);\n  });\n\n  const img = await new Promise((resolve, reject) => {\n    const el = new Image();\n    el.onload = () => resolve(el);\n    el.onerror = () => reject(new Error(\"画像形式を読み込めませんでした。\"));\n    el.src = rawDataUrl;\n  });\n\n  const scale = Math.min(1, maxEdge / Math.max(img.width || 1, img.height || 1));\n  const w = Math.max(1, Math.round(img.width * scale));\n  const h = Math.max(1, Math.round(img.height * scale));\n  const canvas = document.createElement(\"canvas\");\n  canvas.width = w;\n  canvas.height = h;\n  const ctx = canvas.getContext(\"2d\");\n  ctx.drawImage(img, 0, 0, w, h);\n  return canvas.toDataURL(\"image/jpeg\", 0.86);\n}\n\nasync function addGlobalRefFiles(fileList) {\n  const files = [...(fileList || [])].filter((f) => f && f.type.startsWith(\"image/\"));\n  if (!files.length) return;\n  for (const f of files.slice(0, 3)) {\n    const dataUrl = await compressImageFileToDataUrl(f);\n    state.globalRefImages.push({\n      id: `ref_${Math.random().toString(36).slice(2, 8)}`,\n      name: f.name || \"参考画像\",\n      dataUrl,\n    });\n  }\n  state.globalRefImages = state.globalRefImages.slice(-3);\n  renderGlobalRefThumbs();\n  showToast(\"真似したい参考画像をセットしました\");\n}\n\nfunction renderGlobalRefThumbs() {\n  const html = state.globalRefImages\n    .map(\n      (img) => `\n      <div class=\"ref-thumb-chip\">\n        <img src=\"${escapeHtml(img.dataUrl)}\" alt=\"${escapeHtml(img.name)}\" data-zoom=\"${escapeHtml(img.dataUrl)}\" />\n        <span>${escapeHtml(img.name.slice(0, 14))}</span>\n        <button class=\"link-btn btn-rm-gref\" data-rid=\"${escapeHtml(img.id)}\" type=\"button\">✕</button>\n      </div>`\n    )\n    .join(\"\");\n\n  [\"refImagesPreviewList\", \"storyboardRefThumbs\"].forEach((id) => {\n    const el = $(id);\n    if (!el) return;\n    el.innerHTML = html;\n    el.classList.toggle(\"hidden\", state.globalRefImages.length === 0);\n    el.querySelectorAll(\".btn-rm-gref\").forEach((btn) => {\n      btn.addEventListener(\"click\", () => {\n        state.globalRefImages = state.globalRefImages.filter((x) => x.id !== btn.dataset.rid);\n        renderGlobalRefThumbs();\n      });\n    });\n    el.querySelectorAll(\"img[data-zoom]\").forEach((im) => {\n      im.addEventListener(\"click\", () => openLightbox(im.dataset.zoom));\n    });\n  });\n}\n\nasync function triggerImageDownload(imageUrl, filename = \"diagram.png\") {\n  try {\n    if (String(imageUrl).startsWith(\"data:\")) {\n      const a = document.createElement(\"a\");\n      a.href = imageUrl;\n      a.download = filename;\n      document.body.appendChild(a);\n      a.click();\n      a.remove();\n      return;\n    }\n    const resp = await fetch(imageUrl);\n    const blob = await resp.blob();\n    const objUrl = URL.createObjectURL(blob);\n    const a = document.createElement(\"a\");\n    a.href = objUrl;\n    a.download = filename;\n    document.body.appendChild(a);\n    a.click();\n    a.remove();\n    setTimeout(() => URL.revokeObjectURL(objUrl), 2000);\n  } catch {\n    window.open(imageUrl, \"_blank\");\n  }\n}\n\nfunction getOwnerToken() {\n  let token = localStorage.getItem(OWNER_TOKEN_KEY);\n  if (!token) {\n    const rand =\n      typeof crypto !== \"undefined\" && crypto.randomUUID\n        ? crypto.randomUUID().replace(/-/g, \"\").slice(0, 16)\n        : Math.random().toString(36).slice(2, 14);\n    token = `u_${rand}`;\n    localStorage.setItem(OWNER_TOKEN_KEY, token);\n  }\n  return token;\n}\n\nfunction loadBrowserPrefs() {\n  try {\n    return JSON.parse(localStorage.getItem(BYOK_STORAGE_KEY) || \"{}\") || {};\n  } catch {\n    return {};\n  }\n}\n\nfunction saveBrowserPrefs(patch = {}) {\n  const cur = loadBrowserPrefs();\n  const next = { ...cur };\n  if (typeof patch.geminiKey === \"string\" && patch.geminiKey.trim()) next.geminiKey = patch.geminiKey.trim();\n  if (typeof patch.openaiKey === \"string\" && patch.openaiKey.trim()) next.openaiKey = patch.openaiKey.trim();\n  if (typeof patch.geminiModel === \"string\" && patch.geminiModel.trim()) next.geminiModel = patch.geminiModel.trim();\n  if (typeof patch.imageProvider === \"string\" && patch.imageProvider.trim()) next.imageProvider = patch.imageProvider.trim();\n  if (typeof patch.geminiImageModel === \"string\" && patch.geminiImageModel.trim()) next.geminiImageModel = patch.geminiImageModel.trim();\n  if (typeof patch.openaiImageModel === \"string\" && patch.openaiImageModel.trim()) next.openaiImageModel = patch.openaiImageModel.trim();\n  if (typeof patch.passcode === \"string\") next.passcode = patch.passcode.trim();\n  localStorage.setItem(BYOK_STORAGE_KEY, JSON.stringify(next));\n  return next;\n}\n\nfunction clearBrowserKeys() {\n  const cur = loadBrowserPrefs();\n  delete cur.geminiKey;\n  delete cur.openaiKey;\n  localStorage.setItem(BYOK_STORAGE_KEY, JSON.stringify(cur));\n}\n\nasync function api(path, options = {}) {\n  const prefs = loadBrowserPrefs();\n  const extraHeaders = {\n    \"X-Owner-Token\": getOwnerToken(),\n  };\n  if (prefs.geminiKey) extraHeaders[\"X-User-Gemini-Key\"] = prefs.geminiKey;\n  if (prefs.openaiKey) extraHeaders[\"X-User-OpenAI-Key\"] = prefs.openaiKey;\n  if (prefs.passcode) extraHeaders[\"X-Access-Passcode\"] = prefs.passcode;\n\n  const res = await fetch(path, {\n    ...options,\n    headers: {\n      \"Content-Type\": \"application/json\",\n      ...extraHeaders,\n      ...(options.headers || {}),\n    },\n  });\n  const payload = await res.json().catch(() => ({}));\n  if (!res.ok) {\n    if (res.status === 401) {\n      $(\"passcodeFieldWrap\")?.classList.remove(\"hidden\");\n      $(\"settingsModal\")?.classList.remove(\"hidden\");\n    }\n    throw new Error(payload.error || `エラーが発生しました (HTTP ${res.status})`);\n  }\n  return payload;\n}\n\nfunction getActiveCharacter() {\n  return (\n    state.data?.characters.find((c) => c.id === state.activeCharId) ||\n    state.data?.characters[0] ||\n    null\n  );\n}\n\n/* ===== テーマ ===== */\nfunction initTheme() {\n  const saved = localStorage.getItem(\"honjin_theme\") || \"light\";\n  document.documentElement.setAttribute(\"data-theme\", saved);\n}\n\nfunction toggleTheme() {\n  const cur = document.documentElement.getAttribute(\"data-theme\") || \"light\";\n  const next = cur === \"dark\" ? \"light\" : \"dark\";\n  document.documentElement.setAttribute(\"data-theme\", next);\n  localStorage.setItem(\"honjin_theme\", next);\n}\n\n/* ===== 初期ロード ===== */\nasync function bootstrap() {\n  const res = await api(\"/api/bootstrap\");\n  state.config = res.config;\n  state.knowledge = res.knowledge;\n  state.data = res.data;\n\n  const ws = loadWorkspaceDraft();\n  if (ws.activeCharId && state.data.characters.some((c) => c.id === ws.activeCharId)) {\n    state.activeCharId = ws.activeCharId;\n  } else if (!state.activeCharId || !state.data.characters.some((c) => c.id === state.activeCharId)) {\n    state.activeCharId = state.data.characters[0]?.id || null;\n  }\n  if (!state.editingCharId) {\n    state.editingCharId = state.activeCharId;\n  }\n\n  // 前回入力していた途中テキストを自動復元\n  if (ws.postDraft && !$(\"postDraft\").value) $(\"postDraft\").value = ws.postDraft;\n  if (ws.remodelReference && !$(\"remodelReference\").value) $(\"remodelReference\").value = ws.remodelReference;\n  if (ws.remodelTopic && !$(\"remodelTopic\").value) $(\"remodelTopic\").value = ws.remodelTopic;\n  if (ws.articleTopic && !$(\"articleTopic\").value) $(\"articleTopic\").value = ws.articleTopic;\n  if (ws.referenceArticle && !$(\"referenceArticle\").value) $(\"referenceArticle\").value = ws.referenceArticle;\n  if (ws.optAudience && !$(\"optAudience\").value) $(\"optAudience\").value = ws.optAudience;\n  if (ws.optCta && !$(\"optCta\").value) $(\"optCta\").value = ws.optCta;\n  if (ws.optConstraints && !$(\"optConstraints\").value) $(\"optConstraints\").value = ws.optConstraints;\n  if (ws.optExtraFacts && !$(\"optExtraFacts\").value) $(\"optExtraFacts\").value = ws.optExtraFacts;\n\n  if ([\"post\", \"remodel\", \"article\"].includes(ws.activeMode)) {\n    switchMode(ws.activeMode);\n  } else {\n    populateSubTypeSelects();\n  }\n  populateDictCategories();\n  renderAll();\n  loadCharacterToEditor(state.data.characters.find((c) => c.id === state.editingCharId) || getActiveCharacter());\n\n  // ★前回の生成（ポストまたは記事＋生成済み画像）を消さずに自動復元する\n  const gens = state.data.generations || [];\n  const targetGen =\n    (ws.lastGenerationId && gens.find((g) => g.id === ws.lastGenerationId)) ||\n    gens[0] ||\n    null;\n  if (targetGen && !state.lastGeneration) {\n    state.lastGeneration = targetGen;\n    displayGeneration(targetGen);\n    renderHistorySelect();\n    renderQuickResumeBar();\n  }\n\n  // 公開モード（またはローカル未設定）で自分のGeminiキーが未入力なら、初回に案内モーダルを開く\n  const prefs = loadBrowserPrefs();\n  const hasGemini = Boolean(prefs.geminiKey || state.config?.serverGeminiFallback);\n  if (!hasGemini) {\n    $(\"settingsModal\")?.classList.remove(\"hidden\");\n  }\n}\n\nfunction populateSubTypeSelects() {\n  const isArt = state.activeMode === \"article\";\n  const opts = (isArt ? ARTICLE_SUBTYPES : POST_SUBTYPES)\n    .map((s) => `<option value=\"${escapeHtml(s)}\">${escapeHtml(s)}</option>`)\n    .join(\"\");\n  $(\"studioSubType\").innerHTML = opts;\n  $(\"saveStockSubType\").innerHTML = [...POST_SUBTYPES, ...ARTICLE_SUBTYPES]\n    .map((s) => `<option value=\"${escapeHtml(s)}\">${escapeHtml(s)}</option>`)\n    .join(\"\");\n  $(\"saveStockSubType\").value = isArt ? \"𝕏記事\" : \"短文ポスト\";\n}\n\nfunction renderAll() {\n  renderApiStatus();\n  renderNavBadges();\n  renderPersonaSwitcher();\n  renderComposerPersona();\n  renderStudioSkeletonExplorer();\n  renderFullSkeletonExplorer();\n  renderRouteChips();\n  renderBatchButtons();\n  updateGenerateButtonLabel();\n  renderHistorySelect();\n  renderQuickResumeBar();\n  renderGlobalRefThumbs();\n  renderStockExplorer();\n  renderMemosView();\n  renderDictionaryView();\n  renderCharactersView();\n}\n\nfunction renderApiStatus() {\n  const cfg = state.config || {};\n  const prefs = loadBrowserPrefs();\n  const browserGemini = String(prefs.geminiKey || \"\");\n  const browserOpenAI = String(prefs.openaiKey || \"\");\n  const hasGemini = Boolean(browserGemini || cfg.serverGeminiFallback);\n  const hasOpenAI = Boolean(browserOpenAI || cfg.serverOpenaiFallback);\n\n  $(\"dotGemini\").className = `status-dot ${hasGemini ? \"on\" : \"\"}`;\n  $(\"dotOpenAI\").className = `status-dot ${hasOpenAI ? \"on\" : \"\"}`;\n\n  $(\"hintGeminiKey\").textContent = browserGemini\n    ? `（このブラウザに保存済 ...${browserGemini.slice(-4)}）`\n    : cfg.serverGeminiFallback\n      ? `（このMacの.env.localを使用中 ${cfg.geminiKeyHint}）`\n      : \"（未設定 — ご自身のキーを入力してください）\";\n\n  $(\"hintOpenAIKey\").textContent = browserOpenAI\n    ? `（このブラウザに保存済 ...${browserOpenAI.slice(-4)}）`\n    : cfg.serverOpenaiFallback\n      ? `（このMacの.env.localを使用中 ${cfg.openaiKeyHint}）`\n      : \"（未設定でもGemini画像が使えます）\";\n\n  $(\"passcodeFieldWrap\")?.classList.toggle(\"hidden\", !cfg.passcodeRequired);\n  if ($(\"inputAccessPasscode\") && prefs.passcode) {\n    $(\"inputAccessPasscode\").value = prefs.passcode;\n  }\n  $(\"btnSyncVault\")?.classList.toggle(\"hidden\", Boolean(cfg.publicByokOnly));\n\n  const effectiveGeminiModel = prefs.geminiModel || cfg.geminiModel || (cfg.publicByokOnly ? \"gemini-2.5-pro\" : \"gemini-4-carbon\");\n  const effectiveProvider = prefs.imageProvider || cfg.imageProvider || \"gemini\";\n  const effectiveGemImg = prefs.geminiImageModel || cfg.geminiImageModel || \"gemini-3-pro-image\";\n  const effectiveOaiImg = prefs.openaiImageModel || cfg.openaiImageModel || \"gpt-image-2\";\n\n  $(\"inputGeminiModel\").value = effectiveGeminiModel;\n  $(\"inputImageProvider\").value = effectiveProvider;\n  $(\"inputGeminiImageModel\").value = effectiveGemImg;\n  $(\"inputOpenAIImageModel\").value = effectiveOaiImg;\n\n  const sel = $(\"storyboardEngineSelect\");\n  const targetVal =\n    effectiveProvider === \"openai\"\n      ? `openai:${effectiveOaiImg}`\n      : `gemini:${effectiveGemImg}`;\n  if (sel && [...sel.options].some((o) => o.value === targetVal)) {\n    sel.value = targetVal;\n  }\n}\n\nfunction renderNavBadges() {\n  $(\"navSkeletonBadge\").textContent = String(state.data.sharedPatterns.length);\n  const totalPast = (state.data.posts?.length || 0) + (state.data.generations?.length || 0);\n  $(\"navPostBadge\").textContent = String(totalPast);\n  $(\"navMemoBadge\").textContent = String(state.data.revisions.length);\n  $(\"navCharBadge\").textContent = String(state.data.characters.length);\n}\n\nfunction renderPersonaSwitcher() {\n  const wrap = $(\"personaSwitcher\");\n  wrap.innerHTML =\n    state.data.characters\n      .map((c) => {\n        const active = c.id === state.activeCharId ? \"active\" : \"\";\n        const bg = sealColorFor(c.id);\n        return `\n        <button class=\"persona-chip ${active}\" data-char-id=\"${escapeHtml(c.id)}\" type=\"button\">\n          <span class=\"avatar-seal\" style=\"background:${bg}\">${escapeHtml(sealInitial(c.name))}</span>\n          <span>${escapeHtml(c.name)}</span>\n        </button>`;\n      })\n      .join(\"\") +\n    `<button class=\"persona-chip\" id=\"btnTopAddChar\" title=\"新規キャラクター作成\" type=\"button\">＋新規</button>`;\n\n  wrap.querySelectorAll(\".persona-chip[data-char-id]\").forEach((btn) => {\n    btn.addEventListener(\"click\", () => {\n      state.activeCharId = btn.dataset.charId;\n      renderAll();\n      showToast(`キャラクターを「${getActiveCharacter()?.name}」に切り替えました`);\n    });\n  });\n\n  $(\"btnTopAddChar\").addEventListener(\"click\", () => {\n    switchMainView(\"characters\");\n    loadCharacterToEditor(null);\n  });\n}\n\nfunction renderComposerPersona() {\n  const c = getActiveCharacter();\n  if (!c) return;\n  const bg = sealColorFor(c.id);\n  const memoCount = state.data.revisions.filter((r) => r.characterId === c.id).length;\n\n  $(\"composerAvatar\").textContent = sealInitial(c.name);\n  $(\"composerAvatar\").style.background = bg;\n  $(\"composerPersonaName\").textContent = c.name;\n  $(\"composerPersonaSub\").textContent = `${c.handle || \"ID未設定\"} ・ 一人称「${c.firstPerson}」`;\n  $(\"composerMemoryBadge\").textContent = `学習メモ ${memoCount}件`;\n\n  $(\"previewAvatar\").textContent = sealInitial(c.name);\n  $(\"previewAvatar\").style.background = bg;\n  $(\"previewName\").textContent = c.name;\n  $(\"previewHandle\").textContent = c.handle || \"\";\n}\n\n/* ============================================================================\n * ★「左に1行目リスト × 右にそのポスト全文が出現」マスター・ディテール骨格エクスプローラー\n *  - 左の行にカーソルを止める（ホバー）→ 右側にそのポスト全文とテンプレが即座に出現\n *  - クリック（タップ）→ 作成で使う骨格として選択ロック\n *  - タップを外す（選択解除）→ ロックが外れ、自動的に「1つ下のポスト」が右側に出現！\n * ============================================================================ */\nfunction renderSkeletonExplorerCommon({\n  pool,\n  listEl,\n  previewEl,\n  previewIdKey,\n  allowDelete = false,\n}) {\n  if (!pool.length) {\n    listEl.innerHTML = `<div style=\"padding:16px;\" class=\"sub-note\">まだ骨格がありません。作成を実行すると自動でここに1行目が溜まります。</div>`;\n    previewEl.innerHTML = `<div class=\"sub-note\">骨格が追加されると、ここに全文プレビューが表示されます。</div>`;\n    return;\n  }\n\n  // 有効なプレビュー対象IDを確保\n  if (!state[previewIdKey] || !pool.some((p) => p.id === state[previewIdKey])) {\n    state[previewIdKey] = state.selectedPatternIds.find((id) => pool.some((p) => p.id === id)) || pool[0].id;\n  }\n\n  listEl.innerHTML = pool\n    .map((p, idx) => {\n      const isPinned = state.selectedPatternIds.includes(p.id);\n      const isPreviewing = p.id === state[previewIdKey];\n      const oneLine = p.firstLine || firstLineOf(p.samplePost || p.template || p.title);\n      const typeLabel = p.targetType === \"article\" ? \"記事骨格\" : \"ポスト骨格\";\n      return `\n      <button\n        class=\"fl-row ${isPinned ? \"pinned\" : \"\"} ${isPreviewing ? \"previewing\" : \"\"}\"\n        data-pat-id=\"${escapeHtml(p.id)}\"\n        data-idx=\"${idx}\"\n        type=\"button\"\n      >\n        <span class=\"fl-check\">${isPinned ? \"✓\" : \"\"}</span>\n        <div style=\"min-width:0;flex:1;\">\n          <div class=\"fl-text\">${escapeHtml(oneLine)}</div>\n          <div class=\"fl-submeta\">\n            <span>${typeLabel}</span>\n            ${isPinned ? `<span style=\"color:var(--accent);font-weight:700;\">・選択中（もう一度押すと解除して次へ）</span>` : \"\"}\n          </div>\n        </div>\n      </button>`;\n    })\n    .join(\"\");\n\n  const currentPat = pool.find((p) => p.id === state[previewIdKey]) || pool[0];\n  renderSkeletonRightPane(currentPat, previewEl, allowDelete);\n\n  listEl.querySelectorAll(\".fl-row\").forEach((row) => {\n    const id = row.dataset.patId;\n    const idx = Number(row.dataset.idx);\n\n    // カーソルを止めたら（ホバー）そのポストが右側に出現\n    row.addEventListener(\"mouseenter\", () => {\n      if (state[previewIdKey] === id) return;\n      state[previewIdKey] = id;\n      listEl.querySelectorAll(\".fl-row\").forEach((r) => r.classList.toggle(\"previewing\", r.dataset.patId === id));\n      const hoveredPat = pool.find((p) => p.id === id);\n      if (hoveredPat) renderSkeletonRightPane(hoveredPat, previewEl, allowDelete);\n    });\n\n    // クリック（タップ）で選択 ／ タップを外したら1つ下のポストが右側に出現！\n    row.addEventListener(\"click\", () => {\n      const wasPinned = state.selectedPatternIds.includes(id);\n      if (wasPinned) {\n        // タップ解除 → 1つ下のポストへ自動でフォーカス移動！\n        state.selectedPatternIds = state.selectedPatternIds.filter((x) => x !== id);\n        const nextItem = pool[idx + 1] || pool[0];\n        state[previewIdKey] = nextItem ? nextItem.id : null;\n      } else {\n        if (currentTargetType() === \"article\") {\n          state.selectedPatternIds = [id];\n        } else {\n          state.selectedPatternIds = [...state.selectedPatternIds, id].slice(0, 5);\n          if (state.selectedPatternIds.length > state.batchCount) {\n            state.batchCount = state.selectedPatternIds.length <= 3 ? 3 : 5;\n            renderBatchButtons();\n          }\n        }\n        state[previewIdKey] = id;\n      }\n      renderStudioSkeletonExplorer();\n      renderFullSkeletonExplorer();\n      updateGenerateButtonLabel();\n    });\n  });\n}\n\nfunction renderSkeletonRightPane(pat, previewEl, allowDelete) {\n  if (!pat) {\n    previewEl.innerHTML = \"\";\n    return;\n  }\n  const fullBody = pat.samplePost || pat.template || pat.structure || \"\";\n  const showTemplate = pat.template && pat.template.trim() !== fullBody.trim();\n  const isPinned = state.selectedPatternIds.includes(pat.id);\n\n  previewEl.innerHTML = `\n    <div>\n      <div style=\"display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;\">\n        <div class=\"pill-group\">\n          <span class=\"tag tag-accent\">${pat.targetType === \"article\" ? \"記事の見本・骨格\" : \"ポスト全文見本\"}</span>\n          ${pat.rhythmRule ? `<span class=\"tag\">${escapeHtml(pat.rhythmRule.slice(0, 32))}</span>` : \"\"}\n        </div>\n        ${allowDelete ? `<button class=\"link-btn btn-del-skel\" data-id=\"${escapeHtml(pat.id)}\" type=\"button\">この骨格を削除</button>` : \"\"}\n      </div>\n      <div class=\"fl-preview-body\">${escapeHtml(fullBody)}</div>\n      ${showTemplate ? `<div class=\"fl-preview-template\"><strong>穴埋めテンプレート：</strong>\\n${escapeHtml(pat.template)}</div>` : \"\"}\n    </div>\n    <div class=\"fl-preview-actions\">\n      <button class=\"btn btn-secondary btn-sm btn-copy-sample\" type=\"button\">全文をコピー</button>\n      ${pat.template ? `<button class=\"btn btn-secondary btn-sm btn-copy-tpl\" type=\"button\">穴埋め型をコピー</button>` : \"\"}\n      <button class=\"btn btn-secondary btn-sm btn-paste-to-input\" type=\"button\">入力欄にそのまま貼る</button>\n      <button class=\"btn ${isPinned ? \"btn-jade\" : \"btn-primary\"} btn-sm btn-toggle-use-skel\" type=\"button\">\n        ${isPinned ? \"✓ 作成に選択中（押すと解除）\" : \"この骨格でAI作成する\"}\n      </button>\n    </div>\n  `;\n\n  previewEl.querySelector(\".btn-copy-sample\")?.addEventListener(\"click\", async () => {\n    await navigator.clipboard.writeText(fullBody);\n    showToast(\"見本ポスト全文をコピーしました\");\n  });\n\n  previewEl.querySelector(\".btn-copy-tpl\")?.addEventListener(\"click\", async () => {\n    await navigator.clipboard.writeText(pat.template);\n    showToast(\"穴埋めテンプレートをコピーしました\");\n  });\n\n  previewEl.querySelector(\".btn-paste-to-input\")?.addEventListener(\"click\", () => {\n    switchMainView(\"studio\");\n    if (pat.targetType === \"article\") {\n      switchMode(\"article\");\n      $(\"articleTopic\").value = pat.template || fullBody;\n      $(\"articleTopic\").focus();\n    } else {\n      switchMode(\"post\");\n      $(\"postDraft\").value = fullBody;\n      $(\"postDraft\").focus();\n    }\n    showToast(\"入力欄に貼り付けました。自由に書き換えて使えます\");\n  });\n\n  previewEl.querySelector(\".btn-toggle-use-skel\")?.addEventListener(\"click\", () => {\n    if (isPinned) {\n      state.selectedPatternIds = state.selectedPatternIds.filter((x) => x !== pat.id);\n    } else {\n      switchMainView(\"studio\");\n      if (pat.targetType === \"article\") {\n        switchMode(\"article\");\n        state.selectedPatternIds = [pat.id];\n      } else {\n        if (state.activeMode === \"article\") switchMode(\"post\");\n        state.selectedPatternIds = [...new Set([...state.selectedPatternIds, pat.id])].slice(0, 5);\n      }\n    }\n    renderStudioSkeletonExplorer();\n    renderFullSkeletonExplorer();\n    updateGenerateButtonLabel();\n  });\n\n  previewEl.querySelector(\".btn-del-skel\")?.addEventListener(\"click\", async () => {\n    if (!confirm(\"この骨格を削除しますか？\")) return;\n    const res = await api(`/api/patterns/${pat.id}`, { method: \"DELETE\" });\n    state.data.sharedPatterns = res.sharedPatterns;\n    state.selectedPatternIds = state.selectedPatternIds.filter((x) => x !== pat.id);\n    renderAll();\n    showToast(\"削除しました\");\n  });\n}\n\nfunction currentTargetType() {\n  return state.activeMode === \"article\" ? \"article\" : \"post\";\n}\n\nfunction renderStudioSkeletonExplorer() {\n  const tType = currentTargetType();\n  const pool = (state.data?.sharedPatterns || []).filter((p) => (p.targetType || \"post\") === tType);\n  const validIds = new Set(pool.map((p) => p.id));\n  state.selectedPatternIds = state.selectedPatternIds.filter((id) => validIds.has(id));\n\n  $(\"studioSelectedCountBadge\").textContent =\n    state.selectedPatternIds.length > 0\n      ? `${state.selectedPatternIds.length}件の骨格を選択中（クリック解除で次の投稿へ）`\n      : \"おまかせ自動選択（未選択でもOK）\";\n\n  renderSkeletonExplorerCommon({\n    pool,\n    listEl: $(\"studioFlList\"),\n    previewEl: $(\"studioFlPreview\"),\n    previewIdKey: \"studioPreviewPatId\",\n    allowDelete: false,\n  });\n}\n\nfunction renderFullSkeletonExplorer() {\n  const all = state.data?.sharedPatterns || [];\n  const pool = all.filter((p) => {\n    if (state.skeletonTabFilter === \"all\") return true;\n    return (p.targetType || \"post\") === state.skeletonTabFilter;\n  });\n\n  renderSkeletonExplorerCommon({\n    pool,\n    listEl: $(\"fullSkeletonList\"),\n    previewEl: $(\"fullSkeletonPreview\"),\n    previewIdKey: \"fullPreviewPatId\",\n    allowDelete: true,\n  });\n}\n\n/* ===== Studio Controls ===== */\nfunction renderRouteChips() {\n  const routes = state.knowledge.routes || [];\n  const wrap = $(\"routeChips\");\n  wrap.innerHTML = routes\n    .map((r) => {\n      const meta = ROUTE_META[r.id] || { label: r.id, desc: r.goal };\n      const active = r.id === state.activeRouteId ? \"active\" : \"\";\n      return `<button class=\"route-chip ${active}\" data-route=\"${escapeHtml(r.id)}\" type=\"button\">${escapeHtml(meta.label)}</button>`;\n    })\n    .join(\"\");\n\n  $(\"routeCaption\").textContent = ROUTE_META[state.activeRouteId]?.desc || \"\";\n\n  wrap.querySelectorAll(\".route-chip\").forEach((btn) => {\n    btn.addEventListener(\"click\", () => {\n      state.activeRouteId = btn.dataset.route;\n      renderRouteChips();\n    });\n  });\n}\n\nfunction renderBatchButtons() {\n  $(\"batchFieldWrap\").classList.toggle(\"hidden\", state.activeMode === \"article\");\n  document.querySelectorAll(\".batch-btn\").forEach((btn) => {\n    btn.classList.toggle(\"active\", Number(btn.dataset.batch) === state.batchCount);\n  });\n}\n\nfunction renderHistorySelect() {\n  const gens = state.data.generations || [];\n  const sel = $(\"historySelect\");\n  if (!gens.length) {\n    sel.classList.add(\"hidden\");\n    return;\n  }\n  sel.classList.remove(\"hidden\");\n  sel.innerHTML =\n    `<option value=\"\">最近の制作履歴（${gens.length}件）</option>` +\n    gens\n      .map((g) => {\n        const label = `[${g.subType || g.mode}] ${firstLineOf(extractGenMainText(g)).slice(0, 22)}`;\n        return `<option value=\"${escapeHtml(g.id)}\" ${state.lastGeneration?.id === g.id ? \"selected\" : \"\"}>${escapeHtml(label)}</option>`;\n      })\n      .join(\"\");\n}\n\nfunction getUnifiedPastItems() {\n  const gens = (state.data?.generations || []).map((g) => ({\n    uid: `gen:${g.id}`,\n    sourceKind: \"generation\",\n    rawId: g.id,\n    mediaType: g.mode === \"article\" || g.mediaType === \"article\" ? \"article\" : \"post\",\n    subType: g.subType || (g.mode === \"article\" ? \"𝕏記事\" : \"短文ポスト\"),\n    outcome: \"normal\",\n    characterId: g.characterId || \"\",\n    characterName: g.characterName || state.data.characters.find((c) => c.id === g.characterId)?.name || \"\",\n    content: extractGenMainText(g),\n    images: Array.isArray(g.images) ? g.images : [],\n    createdAt: g.updatedAt || g.createdAt || \"\",\n    genRef: g,\n  }));\n\n  const stocks = (state.data?.posts || []).map((p) => ({\n    uid: `post:${p.id}`,\n    sourceKind: \"stock\",\n    rawId: p.id,\n    mediaType: p.mediaType === \"article\" ? \"article\" : \"post\",\n    subType: p.subType || p.category || (p.mediaType === \"article\" ? \"𝕏記事\" : \"短文ポスト\"),\n    outcome: p.outcome || \"normal\",\n    characterId: p.characterId || \"\",\n    characterName: state.data.characters.find((c) => c.id === p.characterId)?.name || \"\",\n    content: p.content || \"\",\n    images: [],\n    createdAt: p.updatedAt || p.createdAt || \"\",\n    postRef: p,\n  }));\n\n  return [...gens, ...stocks].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));\n}\n\nfunction renderQuickResumeBar() {\n  const bar = $(\"quickResumeBar\");\n  if (!bar) return;\n  const all = getUnifiedPastItems();\n  const pastPosts = all.filter((x) => x.mediaType === \"post\");\n  const pastArticles = all.filter((x) => x.mediaType === \"article\");\n\n  if (!all.length) {\n    bar.classList.add(\"hidden\");\n    return;\n  }\n  bar.classList.remove(\"hidden\");\n\n  const postSel = $(\"quickResumePostSelect\");\n  const artSel = $(\"quickResumeArticleSelect\");\n\n  postSel.innerHTML =\n    `<option value=\"\">過去のポストを開く（${pastPosts.length}件）</option>` +\n    pastPosts\n      .slice(0, 40)\n      .map((item) => {\n        const mark = state.lastGeneration && item.uid === `gen:${state.lastGeneration.id}` ? \"● \" : \"\";\n        return `<option value=\"${escapeHtml(item.uid)}\">${escapeHtml(`${mark}[${item.subType}] ${firstLineOf(item.content).slice(0, 22)}`)}</option>`;\n      })\n      .join(\"\");\n\n  artSel.innerHTML =\n    `<option value=\"\">過去の記事を開く（${pastArticles.length}件）</option>` +\n    pastArticles\n      .slice(0, 40)\n      .map((item) => {\n        const imgBadge = item.images.length ? `🖼${item.images.length} ` : \"\";\n        const mark = state.lastGeneration && item.uid === `gen:${state.lastGeneration.id}` ? \"● \" : \"\";\n        return `<option value=\"${escapeHtml(item.uid)}\">${escapeHtml(`${mark}${imgBadge}${firstLineOf(item.content).slice(0, 22)}`)}</option>`;\n      })\n      .join(\"\");\n}\n\nfunction buildDefaultArticleImagePrompts(articleText = \"\", char = null) {\n  const headline = firstLineOf(articleText);\n  const styleRule =\n    char?.imageStyleRule ||\n    \"手書きノートまとめ（グラレコ風／白罫線ノート・手書き風マーカー・蛍光ペン・フロー図・赤チェック）。スマホで見やすい余白とコントラスト。\";\n  return [\n    {\n      slot: \"IMAGE_1\",\n      role: \"サムネイル（記事冒頭）\",\n      placement: \"記事冒頭\",\n      size: \"1536x1024\",\n      prompt: `記事タイトル「${headline}」の内容が一目で伝わるサムネイル図解。${styleRule}`,\n    },\n    {\n      slot: \"IMAGE_2\",\n      role: \"本文図解1（課題と原因の比較）\",\n      placement: \"本文中盤\",\n      size: \"1536x1024\",\n      prompt: `「${headline}」におけるBefore（消耗・失敗パターン）とAfter（解決する仕組み）を左右対比でわかりやすく整理した図解。${styleRule}`,\n    },\n    {\n      slot: \"IMAGE_3\",\n      role: \"本文図解2（実践ステップまとめ）\",\n      placement: \"本文後半\",\n      size: \"1536x1024\",\n      prompt: `「${headline}」を今日から実践する3ステップのフロー図まとめ。${styleRule}`,\n    },\n  ];\n}\n\nasync function resumeWorkItemInStudio(uid) {\n  const all = getUnifiedPastItems();\n  const item = all.find((x) => x.uid === uid);\n  if (!item) return;\n\n  let targetGen = item.genRef || null;\n\n  // ストック記事・ポストでまだ制作セッションがない場合は、そのまま編集＆画像生成できる制作セッションを作る\n  if (!targetGen && item.postRef) {\n    const p = item.postRef;\n    const isArt = p.mediaType === \"article\";\n    const char = state.data.characters.find((c) => c.id === p.characterId) || getActiveCharacter();\n    const res = await api(\"/api/generations\", {\n      method: \"POST\",\n      body: JSON.stringify({\n        mode: isArt ? \"article\" : \"post\",\n        subType: p.subType || (isArt ? \"𝕏記事\" : \"短文ポスト\"),\n        characterId: char?.id || state.activeCharId,\n        characterName: char?.name || \"\",\n        inputSummary: firstLineOf(p.content).slice(0, 80),\n        inputs: isArt ? { topic: firstLineOf(p.content) } : { draft: p.content },\n        result: isArt\n          ? {\n              titles: [firstLineOf(p.content)],\n              articleMarkdown: p.content,\n              mainDraft: p.content,\n              imagePrompts: buildDefaultArticleImagePrompts(p.content, char),\n              derivativePosts: [],\n            }\n          : {\n              mainDraft: p.content,\n              drafts: [{ patternTitle: p.subType || \"ポスト\", content: p.content, hookAlternatives: [] }],\n            },\n      }),\n    });\n    targetGen = res.generation;\n    state.data.generations = res.generations;\n  }\n\n  if (!targetGen) return;\n\n  switchMainView(\"studio\");\n  const nextMode = targetGen.mode === \"article\" ? \"article\" : targetGen.mode === \"remodel\" ? \"remodel\" : \"post\";\n  switchMode(nextMode);\n\n  if (targetGen.characterId && state.data.characters.some((c) => c.id === targetGen.characterId)) {\n    state.activeCharId = targetGen.characterId;\n  }\n\n  // 左側の入力欄も当時の内容に戻す（追記・再生成しやすくする）\n  const inp = targetGen.inputs || {};\n  if (nextMode === \"article\") {\n    if (inp.topic) $(\"articleTopic\").value = inp.topic;\n    if (inp.referenceArticle !== undefined) $(\"referenceArticle\").value = inp.referenceArticle || \"\";\n  } else if (nextMode === \"remodel\") {\n    if (inp.referencePost !== undefined) $(\"remodelReference\").value = inp.referencePost || \"\";\n    if (inp.newTopic) $(\"remodelTopic\").value = inp.newTopic;\n  } else if (inp.draft) {\n    $(\"postDraft\").value = inp.draft;\n  }\n\n  state.lastGeneration = targetGen;\n  saveWorkspaceDraft({ lastGenerationId: targetGen.id, activeMode: nextMode, activeCharId: state.activeCharId });\n  renderAll();\n  displayGeneration(targetGen);\n  showToast(\n    targetGen.mode === \"article\"\n      ? \"過去の記事を復元しました（続きの編集・画像の再DL・再生成ができます）\"\n      : \"過去のポストを制作画面に復元しました\"\n  );\n}\n\nfunction switchMainView(viewName) {\n  document.querySelectorAll(\".nav-tab\").forEach((b) => b.classList.toggle(\"active\", b.dataset.view === viewName));\n  document.querySelectorAll(\".view\").forEach((v) => v.classList.toggle(\"active\", v.id === `view-${viewName}`));\n}\n\nfunction updateGenerateButtonLabel() {\n  if (state.activeMode === \"post\") {\n    if (state.mediaRecorder && state.mediaRecorder.state === \"recording\") {\n      $(\"btnGenerateLabel\").textContent = `録音を完了して${state.batchCount}本まとめて作成する`;\n      return;\n    }\n    if (state.audioDataUrl) {\n      $(\"btnGenerateLabel\").textContent = `録音した音声から${state.batchCount}本まとめて作成する`;\n      return;\n    }\n    $(\"btnGenerateLabel\").textContent =\n      state.batchCount > 1 ? `${state.batchCount}本まとめて作成する` : \"ポストを作成する\";\n    return;\n  }\n  if (state.activeMode === \"remodel\") {\n    $(\"btnGenerateLabel\").textContent =\n      state.batchCount > 1 ? `骨格を使って${state.batchCount}本まとめて作成する` : \"骨格を使って作成する\";\n    return;\n  }\n  $(\"btnGenerateLabel\").textContent = $(\"chkIncludeDerivativePosts\")?.checked\n    ? \"記事 ＋ 図解案 ＋ 派生ポスト3本を一括作成する\"\n    : \"記事と図解案を作成する\";\n}\n\nfunction switchMode(mode) {\n  state.activeMode = mode;\n  document.querySelectorAll(\".mode-btn\").forEach((b) => b.classList.toggle(\"active\", b.dataset.mode === mode));\n  $(\"composerPostPanel\").classList.toggle(\"hidden\", mode !== \"post\");\n  $(\"composerRemodelPanel\").classList.toggle(\"hidden\", mode !== \"remodel\");\n  $(\"composerArticlePanel\").classList.toggle(\"hidden\", mode !== \"article\");\n  populateSubTypeSelects();\n  renderStudioSkeletonExplorer();\n  renderBatchButtons();\n  updateGenerateButtonLabel();\n}\n\n/* ===== 生成処理 ===== */\nfunction buildStudioPayload() {\n  const audienceScene = $(\"optAudience\").value.trim();\n  const cta = $(\"optCta\").value.trim();\n  const constraints = $(\"optConstraints\").value.trim();\n  const extraFacts = $(\"optExtraFacts\").value.trim();\n  const subType = $(\"studioSubType\").value;\n  const effectiveBatch = Math.max(state.batchCount, state.selectedPatternIds.length || 1);\n\n  const subTypeHint =\n    subType === \"引用リポスト\"\n      ? \"140字前後の引用リポスト向け（元投稿に自分の判断を1段足す自然な長さ）\"\n      : subType === \"長文ポスト\"\n        ? \"400〜800字程度の読み応えある長文ポスト\"\n        : subType === \"スレッド\"\n          ? \"一続きの自然な文章として読めるスレッド構成\"\n          : \"140〜350字目安の読みやすいポスト。1行目で断言する。\";\n\n  if (state.activeMode === \"post\") {\n    const geminiModel = loadBrowserPrefs().geminiModel || state.config?.geminiModel || null;\n    if (state.audioDataUrl) {\n      return {\n        mode: \"voice\",\n        geminiModel,\n        subType,\n        characterId: state.activeCharId,\n        routeId: state.activeRouteId,\n        selectedPatternIds: state.selectedPatternIds,\n        batchCount: effectiveBatch,\n        transcriptText: $(\"postDraft\").value,\n        audioDataUrl: state.audioDataUrl,\n        cta,\n        constraints: constraints || subTypeHint,\n      };\n    }\n    return {\n      mode: \"post\",\n      geminiModel,\n      subType,\n      characterId: state.activeCharId,\n      routeId: state.activeRouteId,\n      selectedPatternIds: state.selectedPatternIds,\n      batchCount: effectiveBatch,\n      draft: $(\"postDraft\").value,\n      audienceScene,\n      cta,\n      extraFacts,\n      constraints: constraints || subTypeHint,\n    };\n  }\n\n  const geminiModel = loadBrowserPrefs().geminiModel || state.config?.geminiModel || null;\n  if (state.activeMode === \"remodel\") {\n    return {\n      mode: \"remodel\",\n      geminiModel,\n      subType,\n      characterId: state.activeCharId,\n      routeId: state.activeRouteId,\n      selectedPatternIds: state.selectedPatternIds,\n      batchCount: effectiveBatch,\n      referencePost: $(\"remodelReference\").value,\n      newTopic: $(\"remodelTopic\").value,\n      constraints: constraints || `${subTypeHint}（骨格とリズムだけ借りて自分の言葉にする）`,\n    };\n  }\n\n  return {\n    mode: \"article\",\n    geminiModel,\n    subType,\n    characterId: state.activeCharId,\n    routeId: state.activeRouteId,\n    selectedPatternIds: state.selectedPatternIds,\n    topic: $(\"articleTopic\").value,\n    referenceArticle: $(\"referenceArticle\").value,\n    referenceImageDataUrls: state.globalRefImages.map((x) => x.dataUrl),\n    articleFormat: `${subType} ／ ${$(\"articleFormat\").value}`,\n    imageCount: Number($(\"articleImageCount\").value) || 3,\n    includeDerivativePosts: $(\"chkIncludeDerivativePosts\").checked,\n    audienceScene,\n    cta,\n  };\n}\n\nfunction setStudioError(msg) {\n  const box = $(\"studioError\");\n  if (!msg) {\n    box.classList.add(\"hidden\");\n    box.textContent = \"\";\n    return;\n  }\n  box.textContent = msg;\n  box.classList.remove(\"hidden\");\n}\n\nasync function handleGenerate() {\n  setStudioError(\"\");\n\n  if (state.speechRecognition) {\n    state.speechRecognition.stop();\n    state.speechRecognition = null;\n    $(\"btnWebSpeech\").classList.remove(\"recording\");\n    $(\"btnWebSpeech\").textContent = \"音声で文字入力\";\n  }\n  if (state.mediaRecorder && state.mediaRecorder.state === \"recording\") {\n    await stopActiveRecording();\n  }\n\n  const payload = buildStudioPayload();\n\n  if (payload.mode === \"post\" && !payload.draft.trim()) {\n    return setStudioError(\"書きたい内容を入れるか、「録音してそのまま作成」を押してください。\");\n  }\n  if (payload.mode === \"remodel\" && !payload.newTopic.trim()) {\n    return setStudioError(\"「今回書きたい自分のネタ」を入力してください。\");\n  }\n  if (payload.mode === \"remodel\" && !payload.referencePost.trim() && payload.selectedPatternIds.length === 0) {\n    return setStudioError(\"上の「1行目リスト」から骨格を選ぶか、参考にしたいバズ投稿を貼ってください。\");\n  }\n  if (payload.mode === \"article\" && !payload.topic.trim()) {\n    return setStudioError(\"記事のテーマ・内容メモを入力してください。\");\n  }\n\n  const btn = $(\"btnGenerate\");\n  btn.disabled = true;\n  $(\"autoSavedBanner\").classList.add(\"hidden\");\n  $(\"starterState\").classList.add(\"hidden\");\n  $(\"resultState\").classList.add(\"hidden\");\n  $(\"loadingState\").classList.remove(\"hidden\");\n  $(\"loadingLabel\").textContent =\n    payload.mode === \"article\"\n      ? \"記事本文・図解プロンプト・派生ポストを作成しています...\"\n      : `${payload.batchCount}パターンの原稿をまとめて作成しています...`;\n\n  try {\n    const res = await api(\"/api/generate\", {\n      method: \"POST\",\n      body: JSON.stringify(payload),\n    });\n\n    if (Array.isArray(res.sharedPatterns)) state.data.sharedPatterns = res.sharedPatterns;\n    if (Array.isArray(res.generations)) state.data.generations = res.generations;\n    state.lastGeneration = res.generation;\n    state.generatedImageMap = {};\n    saveWorkspaceDraft({ lastGenerationId: res.generation.id });\n\n    renderAll();\n    displayGeneration(res.generation);\n\n    if (res.autoSavedPatterns?.length) {\n      const firstLines = res.autoSavedPatterns.map((p) => `「${(p.firstLine || p.title).slice(0, 26)}…」`).join(\" \");\n      const banner = $(\"autoSavedBanner\");\n      banner.textContent = `＋ 新しい1行目・骨格 ${firstLines} を骨格リストへ自動追加しました`;\n      banner.classList.remove(\"hidden\");\n    }\n    showToast(\"作成が完了しました\");\n  } catch (err) {\n    $(\"loadingState\").classList.add(\"hidden\");\n    if (state.lastGeneration) {\n      $(\"resultState\").classList.remove(\"hidden\");\n    } else {\n      $(\"starterState\").classList.remove(\"hidden\");\n    }\n    setStudioError(err.message);\n  } finally {\n    btn.disabled = false;\n  }\n}\n\nasync function handlePreviewPrompt() {\n  setStudioError(\"\");\n  const payload = buildStudioPayload();\n  try {\n    const res = await api(\"/api/preview-prompt\", {\n      method: \"POST\",\n      body: JSON.stringify(payload),\n    });\n    const badges = [\n      `キャラ：${res.meta.characterName}`,\n      `出力数：${res.meta.batchCount}本`,\n      `学習メモ参照：${res.meta.memoryUsed.revisions}件`,\n      `合計 ${res.promptLength.toLocaleString()}字`,\n    ];\n    $(\"promptModalBadges\").innerHTML = badges.map((t) => `<span class=\"tag tag-accent\">${escapeHtml(t)}</span>`).join(\"\");\n    $(\"promptModalText\").textContent = `【システム指示】\\n${res.systemInstruction}\\n\\n────────────────────\\n\\n【ユーザープロンプト】\\n${res.userPrompt}`;\n    $(\"promptModal\").classList.remove(\"hidden\");\n  } catch (err) {\n    setStudioError(err.message);\n  }\n}\n\n/* ===== 生成結果表示 ===== */\nfunction buildDraftItemsFromResult(gen) {\n  const r = gen.result || {};\n  if (gen.mode === \"article\") {\n    const text = r.articleMarkdown || r.mainDraft || \"\";\n    return [\n      {\n        label: \"完成記事\",\n        patternTitle: r.chosenMainPattern || \"記事\",\n        rhythmNote: \"\",\n        hooks: Array.isArray(r.titles) ? r.titles : [],\n        content: text,\n        originalContent: text,\n      },\n    ];\n  }\n\n  const items = [];\n  if (Array.isArray(r.drafts) && r.drafts.length > 0) {\n    r.drafts.forEach((d, idx) => {\n      if (!d || !d.content) return;\n      items.push({\n        label: `${idx + 1}本目`,\n        patternTitle: firstLineOf(d.content).slice(0, 20),\n        rhythmNote: d.rhythmNote || \"\",\n        hooks:\n          Array.isArray(d.hookAlternatives) && d.hookAlternatives.length\n            ? d.hookAlternatives\n            : idx === 0 && Array.isArray(r.hooks)\n              ? r.hooks\n              : [],\n        content: d.content,\n        originalContent: d.content,\n      });\n    });\n  }\n\n  if (!items.length && r.mainDraft) {\n    items.push({\n      label: \"案1\",\n      patternTitle: firstLineOf(r.mainDraft).slice(0, 20),\n      rhythmNote: \"\",\n      hooks: Array.isArray(r.hooks) ? r.hooks : [],\n      content: r.mainDraft,\n      originalContent: r.mainDraft,\n    });\n    if (r.altDraft) {\n      items.push({\n        label: \"別案\",\n        patternTitle: firstLineOf(r.altDraft).slice(0, 20),\n        rhythmNote: \"\",\n        hooks: [],\n        content: r.altDraft,\n        originalContent: r.altDraft,\n      });\n    }\n  }\n  return items;\n}\n\nfunction displayGeneration(gen) {\n  $(\"starterState\").classList.add(\"hidden\");\n  $(\"loadingState\").classList.add(\"hidden\");\n  $(\"canvasTopbar\").classList.remove(\"hidden\");\n  $(\"resultState\").classList.remove(\"hidden\");\n\n  const r = gen.result || {};\n  const isArticle = gen.mode === \"article\";\n  state.draftItems = buildDraftItemsFromResult(gen);\n  state.activeDraftIdx = 0;\n\n  if (gen.subType) {\n    $(\"saveStockSubType\").value = gen.subType;\n  }\n\n  const genChar = state.data.characters.find((c) => c.id === gen.characterId) || getActiveCharacter();\n  if (genChar) {\n    $(\"previewAvatar\").textContent = sealInitial(genChar.name);\n    $(\"previewAvatar\").style.background = sealColorFor(genChar.id);\n    $(\"previewName\").textContent = genChar.name;\n    $(\"previewHandle\").textContent = genChar.handle || \"\";\n  }\n\n  $(\"appliedSummaryBadge\").textContent = isArticle\n    ? `${gen.subType || \"記事\"}`\n    : `${gen.subType || \"ポスト\"} ・ ${state.draftItems.length}本作成`;\n\n  renderDraftTabs();\n  selectActiveDraft(0);\n  renderBatchOverview();\n\n  if (isArticle) {\n    if (!Array.isArray(r.imagePrompts) || !r.imagePrompts.length) {\n      r.imagePrompts = buildDefaultArticleImagePrompts(r.articleMarkdown || r.mainDraft || \"\", genChar);\n    }\n    $(\"storyboardCard\").classList.remove(\"hidden\");\n    renderStoryboard(r.imagePrompts, gen.images || []);\n  } else {\n    $(\"storyboardCard\").classList.add(\"hidden\");\n  }\n\n  if (isArticle && Array.isArray(r.derivativePosts) && r.derivativePosts.length) {\n    $(\"derivativePostsCard\").classList.remove(\"hidden\");\n    renderDerivativePosts(r.derivativePosts);\n  } else {\n    $(\"derivativePostsCard\").classList.add(\"hidden\");\n  }\n\n  if (r.transcript || r.coreMessage) {\n    $(\"transcriptCard\").classList.remove(\"hidden\");\n    $(\"transcriptBody\").textContent = `${r.coreMessage ? `【要点】\\n${r.coreMessage}\\n\\n` : \"\"}${r.transcript ? `【文字起こし】\\n${r.transcript}` : \"\"}`;\n  } else {\n    $(\"transcriptCard\").classList.add(\"hidden\");\n  }\n\n  if (Array.isArray(r.factCheckWarnings) && r.factCheckWarnings.length) {\n    $(\"warningsBox\").classList.remove(\"hidden\");\n    $(\"warningsBox\").textContent = `事実確認の注意：\\n・${r.factCheckWarnings.join(\"\\n・\")}`;\n  } else {\n    $(\"warningsBox\").classList.add(\"hidden\");\n  }\n}\n\nfunction renderDraftTabs() {\n  const tabsWrap = $(\"draftVariantTabs\");\n  tabsWrap.innerHTML = state.draftItems\n    .map((item, idx) => {\n      const active = idx === state.activeDraftIdx ? \"active\" : \"\";\n      return `<button class=\"draft-tab ${active}\" data-didx=\"${idx}\" type=\"button\">${escapeHtml(item.label)}</button>`;\n    })\n    .join(\"\");\n\n  tabsWrap.querySelectorAll(\".draft-tab\").forEach((btn) => {\n    btn.addEventListener(\"click\", () => {\n      saveCurrentEditorToDraftItem();\n      selectActiveDraft(Number(btn.dataset.didx));\n    });\n  });\n}\n\nfunction saveCurrentEditorToDraftItem() {\n  const cur = state.draftItems[state.activeDraftIdx];\n  if (cur) cur.content = $(\"mainEditor\").value;\n}\n\nfunction selectActiveDraft(idx) {\n  state.activeDraftIdx = idx;\n  const item = state.draftItems[idx];\n  if (!item) return;\n\n  document.querySelectorAll(\"#draftVariantTabs .draft-tab\").forEach((b, i) => b.classList.toggle(\"active\", i === idx));\n\n  const isArticle = state.lastGeneration?.mode === \"article\";\n  if (Array.isArray(item.hooks) && item.hooks.length) {\n    $(\"hooksCard\").classList.remove(\"hidden\");\n    $(\"hooksTitle\").textContent = isArticle\n      ? \"タイトル候補（クリックで冒頭に反映）\"\n      : `${item.label}の1行目別案（クリックで1行目を差し替え）`;\n    $(\"hooksList\").innerHTML = item.hooks\n      .map(\n        (h, i) => `\n      <button class=\"hook-option\" data-hidx=\"${i}\" type=\"button\">\n        <span class=\"tag tag-accent\">案${i + 1}</span>\n        <span>${escapeHtml(h)}</span>\n      </button>`\n      )\n      .join(\"\");\n\n    $(\"hooksList\").querySelectorAll(\".hook-option\").forEach((btn) => {\n      btn.addEventListener(\"click\", () => {\n        $(\"hooksList\").querySelectorAll(\".hook-option\").forEach((x) => x.classList.remove(\"selected\"));\n        btn.classList.add(\"selected\");\n        const chosen = item.hooks[Number(btn.dataset.hidx)];\n        const ed = $(\"mainEditor\");\n        if (isArticle) {\n          ed.value = `# ${chosen}\\n\\n${ed.value.replace(/^#\\s+.+\\n+/, \"\")}`;\n        } else {\n          const lines = ed.value.split(\"\\n\");\n          lines[0] = chosen;\n          ed.value = lines.join(\"\\n\");\n        }\n        item.content = ed.value;\n        updateEditorMeterAndDiff();\n        renderBatchOverview();\n        showToast(\"1行目を差し替えました\");\n      });\n    });\n  } else {\n    $(\"hooksCard\").classList.add(\"hidden\");\n  }\n\n  const ed = $(\"mainEditor\");\n  ed.classList.toggle(\"article-mode\", isArticle);\n  ed.value = item.content;\n  updateEditorMeterAndDiff();\n}\n\nfunction renderBatchOverview() {\n  const isArticle = state.lastGeneration?.mode === \"article\";\n  if (isArticle || state.draftItems.length <= 1) {\n    $(\"batchOverviewCard\").classList.add(\"hidden\");\n    return;\n  }\n\n  $(\"batchOverviewCard\").classList.remove(\"hidden\");\n  $(\"batchOverviewTitle\").textContent = `まとめて作成した全${state.draftItems.length}本（個別にそのままコピーできます）`;\n  const list = $(\"batchCardsList\");\n  list.innerHTML = state.draftItems\n    .map(\n      (d, idx) => `\n    <div class=\"batch-item-card ${idx === state.activeDraftIdx ? \"selected\" : \"\"}\">\n      <div style=\"display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;\">\n        <span class=\"tag tag-accent\">${escapeHtml(d.label)}</span>\n        <div style=\"display:flex;gap:6px;\">\n          <button class=\"btn btn-secondary btn-sm btn-focus-batch\" data-bidx=\"${idx}\" type=\"button\">上の枠で編集</button>\n          <button class=\"btn btn-dark btn-sm btn-copy-batch\" data-bidx=\"${idx}\" type=\"button\">コピー</button>\n        </div>\n      </div>\n      <div style=\"white-space:pre-wrap;font-size:13.5px;\">${escapeHtml(d.content)}</div>\n    </div>`\n    )\n    .join(\"\");\n\n  list.querySelectorAll(\".btn-focus-batch\").forEach((btn) => {\n    btn.addEventListener(\"click\", () => {\n      saveCurrentEditorToDraftItem();\n      selectActiveDraft(Number(btn.dataset.bidx));\n      $(\"mainEditor\").focus();\n      renderBatchOverview();\n    });\n  });\n\n  list.querySelectorAll(\".btn-copy-batch\").forEach((btn) => {\n    btn.addEventListener(\"click\", async () => {\n      const item = state.draftItems[Number(btn.dataset.bidx)];\n      if (!item) return;\n      await navigator.clipboard.writeText(item.content);\n      showToast(`${item.label}をコピーしました`);\n    });\n  });\n}\n\nfunction renderDerivativePosts(posts) {\n  const list = $(\"derivativePostsList\");\n  list.innerHTML = posts\n    .map(\n      (p, idx) => `\n    <div class=\"batch-item-card\">\n      <div style=\"display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;\">\n        <div class=\"pill-group\">\n          <span class=\"tag tag-accent\">派生ポスト ${idx + 1}</span>\n          ${p.purpose ? `<span class=\"tag\">${escapeHtml(p.purpose)}</span>` : \"\"}\n        </div>\n        <button class=\"btn btn-dark btn-sm btn-copy-deriv\" data-idx=\"${idx}\" type=\"button\">コピー</button>\n      </div>\n      <div style=\"white-space:pre-wrap;font-size:13.5px;\">${escapeHtml(p.content || \"\")}</div>\n    </div>`\n    )\n    .join(\"\");\n\n  list.querySelectorAll(\".btn-copy-deriv\").forEach((btn) => {\n    btn.addEventListener(\"click\", async () => {\n      const p = posts[Number(btn.dataset.idx)];\n      if (!p) return;\n      await navigator.clipboard.writeText(p.content || \"\");\n      showToast(\"派生ポストをコピーしました\");\n    });\n  });\n}\n\nfunction updateEditorMeterAndDiff() {\n  const val = $(\"mainEditor\").value;\n  const len = val.length;\n  const isArticle = state.lastGeneration?.mode === \"article\";\n  const targetMax = isArticle ? 3500 : 140;\n  const pct = Math.min(100, Math.round((len / targetMax) * 100));\n\n  $(\"charCountLabel\").textContent = isArticle ? `${len.toLocaleString()}字` : `${len}字（短文目安 140字）`;\n  const fill = $(\"charMeterFill\");\n  fill.style.width = `${pct}%`;\n  fill.style.background = !isArticle && len > 140 ? \"var(--accent)\" : \"var(--gold)\";\n\n  const curItem = state.draftItems[state.activeDraftIdx];\n  const edited = curItem && curItem.originalContent && val.trim() !== curItem.originalContent.trim();\n  $(\"learningBanner\").classList.toggle(\"edited\", Boolean(edited));\n  $(\"learningBannerTitle\").textContent = edited\n    ? `手直しを検知しました — 「${getActiveCharacter()?.name}」の学習メモに保存しますか？`\n    : \"文章を手直ししたら学習メモに残せます\";\n}\n\n/* ===== 図解画像生成（Gemini / GPT） ===== */\nfunction getSelectedImageEngine() {\n  const raw = $(\"storyboardEngineSelect\")?.value || \"gemini:gemini-3-pro-image\";\n  const [provider, imageModel] = raw.split(\":\");\n  const label = provider === \"openai\" ? `GPT (${imageModel})` : `Gemini (${imageModel})`;\n  return { provider, imageModel, label };\n}\n\nfunction renderStoryboard(imagePrompts, existingImages = []) {\n  state.generatedImageMap = {};\n  state.slotImageHistoryMap = {};\n\n  for (const img of existingImages) {\n    const sl = img.slot || \"IMAGE_1\";\n    if (!state.slotImageHistoryMap[sl]) state.slotImageHistoryMap[sl] = [];\n    state.slotImageHistoryMap[sl].push(img);\n    state.generatedImageMap[sl] = img;\n  }\n\n  for (const [sl, list] of Object.entries(state.slotImageHistoryMap)) {\n    const activeIdx =\n      state.slotActiveVersionIdx[sl] !== undefined && list[state.slotActiveVersionIdx[sl]]\n        ? state.slotActiveVersionIdx[sl]\n        : list.length - 1;\n    state.slotActiveVersionIdx[sl] = activeIdx;\n    state.generatedImageMap[sl] = list[activeIdx];\n  }\n\n  const grid = $(\"storyboardGrid\");\n  grid.innerHTML = imagePrompts\n    .map((item, idx) => {\n      const slot = item.slot || `IMAGE_${idx + 1}`;\n      const history = state.slotImageHistoryMap[slot] || [];\n      const activeIdx = state.slotActiveVersionIdx[slot] ?? history.length - 1;\n      const saved = history[activeIdx] || null;\n      const slotRef = state.slotRefImageMap[slot] || null;\n\n      const previewHtml = saved\n        ? `<img src=\"${escapeHtml(saved.imageUrl)}\" alt=\"${escapeHtml(item.role || slot)}\" data-zoom=\"${escapeHtml(saved.imageUrl)}\" title=\"クリックで拡大表示\" />`\n        : `<span>未生成（${escapeHtml(item.placement || \"本文挿入\")}）</span>`;\n\n      const versionBarHtml =\n        history.length > 0\n          ? `<div class=\"shot-versions\">\n               <span class=\"sub-note\">生成履歴:</span>\n               ${history\n                 .map(\n                   (ver, vIdx) =>\n                     `<button class=\"ver-pill ${vIdx === activeIdx ? \"active\" : \"\"}\" data-vidx=\"${vIdx}\" type=\"button\">v${vIdx + 1}${vIdx === history.length - 1 ? \" (最新)\" : \"\"}</button>`\n                 )\n                 .join(\"\")}\n             </div>`\n          : \"\";\n\n      const slotRefHtml = slotRef\n        ? `<div class=\"ref-thumb-chip\" style=\"margin-top:4px;\">\n             <img src=\"${escapeHtml(slotRef.dataUrl)}\" alt=\"お手本\" data-zoom=\"${escapeHtml(slotRef.dataUrl)}\" />\n             <span>この枠のお手本: ${escapeHtml(slotRef.name.slice(0, 12))}</span>\n             <button class=\"link-btn btn-clear-slot-ref\" type=\"button\">✕</button>\n           </div>`\n        : \"\";\n\n      return `\n      <div class=\"shot-card\" data-idx=\"${idx}\" data-slot=\"${escapeHtml(slot)}\">\n        <div class=\"shot-preview\">${previewHtml}</div>\n        <div class=\"shot-body\">\n          <div style=\"display:flex;justify-content:space-between;align-items:center;gap:6px;\">\n            <strong style=\"font-size:12.5px;\">${escapeHtml(item.role || `図解 ${idx + 1}`)}</strong>\n            <select class=\"shot-size\" style=\"width:auto;padding:3px 7px;font-size:11.5px;\">\n              <option value=\"1536x1024\" ${item.size === \"1536x1024\" ? \"selected\" : \"\"}>3:2 横長</option>\n              <option value=\"1024x1024\" ${item.size === \"1024x1024\" ? \"selected\" : \"\"}>1:1 正方形</option>\n              <option value=\"1024x1536\" ${item.size === \"1024x1536\" ? \"selected\" : \"\"}>2:3 縦長</option>\n            </select>\n          </div>\n\n          ${versionBarHtml}\n\n          <div class=\"field\" style=\"margin-top:4px;\">\n            <input class=\"shot-regen-note\" type=\"text\" placeholder=\"再生成・修正の指定（例：文字を大きく / 白ノート風に / 赤と紺に）\" style=\"font-size:12px;padding:6px 8px;\" />\n          </div>\n\n          <div style=\"display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;\">\n            <label class=\"tool-chip\" style=\"cursor:pointer;font-size:11.5px;padding:3px 8px;\">\n              🖼 真似したい画像を指定\n              <input class=\"shot-ref-input\" type=\"file\" accept=\"image/*\" hidden />\n            </label>\n            <details style=\"flex:1;min-width:120px;\">\n              <summary style=\"font-size:11.5px;color:var(--text-muted);cursor:pointer;text-align:right;\">基本プロンプトを編集</summary>\n              <textarea class=\"std-input shot-prompt\" rows=\"3\" style=\"margin-top:6px;font-size:12px;\">${escapeHtml(item.prompt || \"\")}</textarea>\n            </details>\n          </div>\n          <div class=\"shot-ref-holder\">${slotRefHtml}</div>\n\n          <div style=\"display:flex;justify-content:space-between;align-items:center;gap:6px;margin-top:4px;\">\n            <span class=\"shot-download-area\">\n              ${\n                saved\n                  ? `<button class=\"btn btn-secondary btn-sm btn-dl-shot\" type=\"button\">⬇ PNGダウンロード</button>`\n                  : \"\"\n              }\n            </span>\n            <button class=\"btn btn-primary btn-sm btn-gen-shot\" type=\"button\">${saved ? \"指定して再生成\" : \"画像を生成\"}</button>\n          </div>\n        </div>\n      </div>`;\n    })\n    .join(\"\");\n\n  grid.querySelectorAll(\".shot-card\").forEach((card) => {\n    const idx = Number(card.dataset.idx);\n    const slot = card.dataset.slot;\n    const item = imagePrompts[idx];\n\n    card.querySelector(\".btn-gen-shot\").addEventListener(\"click\", () => generateShot(card, item));\n    card.querySelector(\"img[data-zoom]\")?.addEventListener(\"click\", (e) => openLightbox(e.target.dataset.zoom));\n\n    card.querySelector(\".btn-dl-shot\")?.addEventListener(\"click\", () => {\n      const cur = state.generatedImageMap[slot];\n      if (cur) triggerImageDownload(cur.imageUrl, cur.filename || `${slot}.png`);\n    });\n\n    card.querySelectorAll(\".ver-pill\").forEach((pill) => {\n      pill.addEventListener(\"click\", () => {\n        state.slotActiveVersionIdx[slot] = Number(pill.dataset.vidx);\n        renderStoryboard(state.lastGeneration?.result?.imagePrompts || imagePrompts, state.lastGeneration?.images || existingImages);\n      });\n    });\n\n    card.querySelector(\".shot-prompt\")?.addEventListener(\"input\", (e) => {\n      if (item) item.prompt = e.target.value;\n      scheduleGenerationAutoSave();\n    });\n\n    card.querySelector(\".shot-ref-input\")?.addEventListener(\"change\", async (e) => {\n      const file = e.target.files?.[0];\n      if (!file) return;\n      const dataUrl = await compressImageFileToDataUrl(file);\n      state.slotRefImageMap[slot] = { name: file.name || \"お手本画像\", dataUrl };\n      renderStoryboard(state.lastGeneration?.result?.imagePrompts || imagePrompts, state.lastGeneration?.images || existingImages);\n      showToast(`${item.role || slot} に真似したい画像をセットしました`);\n    });\n\n    card.querySelector(\".btn-clear-slot-ref\")?.addEventListener(\"click\", () => {\n      delete state.slotRefImageMap[slot];\n      renderStoryboard(state.lastGeneration?.result?.imagePrompts || imagePrompts, state.lastGeneration?.images || existingImages);\n    });\n  });\n}\n\nasync function generateShot(card, item) {\n  const btn = card.querySelector(\".btn-gen-shot\");\n  const preview = card.querySelector(\".shot-preview\");\n  const promptEl = card.querySelector(\".shot-prompt\");\n  const regenEl = card.querySelector(\".shot-regen-note\");\n  const prompt = (promptEl ? promptEl.value : item?.prompt || \"\").trim();\n  const regenInstruction = (regenEl ? regenEl.value : \"\").trim();\n  const size = card.querySelector(\".shot-size\").value;\n  const slot = card.dataset.slot;\n  const engine = getSelectedImageEngine();\n\n  if (!prompt) return;\n\n  const slotRef = state.slotRefImageMap[slot];\n  const refUrls = [\n    ...(slotRef ? [slotRef.dataUrl] : []),\n    ...state.globalRefImages.map((x) => x.dataUrl),\n  ].slice(0, 3);\n\n  btn.disabled = true;\n  btn.textContent = \"生成中...\";\n  preview.innerHTML = `<span>${escapeHtml(engine.label)}${refUrls.length ? \"（参考画像の雰囲気を反映中）\" : \"\"} で描画中...</span>`;\n\n  try {\n    const res = await api(\"/api/images/generate\", {\n      method: \"POST\",\n      body: JSON.stringify({\n        provider: engine.provider,\n        imageModel: engine.imageModel,\n        prompt,\n        regenInstruction,\n        referenceImageDataUrls: refUrls,\n        size,\n        quality: \"medium\",\n        generationId: state.lastGeneration?.id || null,\n        slot,\n        role: item?.role || \"\",\n      }),\n    });\n    const img = res.image;\n    if (Array.isArray(res.generations)) {\n      state.data.generations = res.generations;\n      const updatedGen = res.generations.find((g) => g.id === state.lastGeneration?.id);\n      if (updatedGen) state.lastGeneration = updatedGen;\n    } else if (state.lastGeneration) {\n      state.lastGeneration.images = Array.isArray(state.lastGeneration.images) ? state.lastGeneration.images : [];\n      state.lastGeneration.images.push(img);\n    }\n\n    const histLen = (state.lastGeneration?.images || []).filter((x) => (x.slot || \"IMAGE_1\") === slot).length;\n    state.slotActiveVersionIdx[slot] = Math.max(0, histLen - 1);\n\n    renderStoryboard(state.lastGeneration?.result?.imagePrompts || [item], state.lastGeneration?.images || [img]);\n    renderQuickResumeBar();\n    showToast(\"画像を生成・保存しました（いつでも再ダウンロードできます）\");\n  } catch (err) {\n    preview.innerHTML = `<span style=\"color:var(--accent);padding:10px;text-align:center;\">${escapeHtml(err.message)}</span>`;\n    btn.textContent = \"再試行\";\n    btn.disabled = false;\n  }\n}\n\nfunction openLightbox(url) {\n  $(\"lightboxImg\").src = url;\n  $(\"imageLightbox\").classList.remove(\"hidden\");\n}\n\n/* ===== 音声録音 ===== */\nfunction attachAudioDataUrl(dataUrl, label) {\n  state.audioDataUrl = dataUrl;\n  state.audioFileName = label;\n  $(\"audioAttachmentName\").textContent = label;\n  $(\"audioPreview\").src = dataUrl;\n  $(\"audioAttachmentBar\").classList.remove(\"hidden\");\n  $(\"btnGenerate\").disabled = false;\n  updateGenerateButtonLabel();\n}\n\nfunction clearAudioAttachment() {\n  state.audioDataUrl = null;\n  state.audioFileName = \"\";\n  $(\"audioPreview\").removeAttribute(\"src\");\n  $(\"audioAttachmentBar\").classList.add(\"hidden\");\n  updateGenerateButtonLabel();\n}\n\nfunction stopActiveRecording() {\n  return new Promise((resolve) => {\n    const mr = state.mediaRecorder;\n    if (!mr || mr.state !== \"recording\") {\n      resolve();\n      return;\n    }\n    state._onRecordingReady = resolve;\n    mr.stop();\n    $(\"btnRecordToggle\").classList.remove(\"recording\");\n    clearInterval(state._recTimer);\n    $(\"recordBtnLabel\").textContent = \"🎙️ 録音してそのまま作成\";\n  });\n}\n\nasync function toggleRecording() {\n  const btn = $(\"btnRecordToggle\");\n  if (state.mediaRecorder && state.mediaRecorder.state === \"recording\") {\n    await stopActiveRecording();\n    return;\n  }\n\n  try {\n    setStudioError(\"\");\n    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });\n    state.audioChunks = [];\n    const mr = new MediaRecorder(stream);\n    state.mediaRecorder = mr;\n    mr.ondataavailable = (e) => {\n      if (e.data && e.data.size > 0) state.audioChunks.push(e.data);\n    };\n    mr.onstop = () => {\n      clearInterval(state._recTimer);\n      stream.getTracks().forEach((t) => t.stop());\n      const rawMime = (mr.mimeType || \"audio/webm\").split(\";\")[0];\n      const blob = new Blob(state.audioChunks, { type: rawMime || \"audio/webm\" });\n      const reader = new FileReader();\n      reader.onloadend = () => {\n        attachAudioDataUrl(reader.result, `録音データ（${Math.max(1, Math.round(blob.size / 1024))}KB）`);\n        showToast(\"録音が完了しました。そのまま作成ボタンを押せます\");\n        if (state._onRecordingReady) {\n          const done = state._onRecordingReady;\n          state._onRecordingReady = null;\n          done();\n        }\n      };\n      reader.readAsDataURL(blob);\n    };\n    mr.start(250);\n    btn.classList.add(\"recording\");\n    let sec = 0;\n    $(\"recordBtnLabel\").textContent = \"⏹️ 録音停止 (0:00)\";\n    clearInterval(state._recTimer);\n    state._recTimer = setInterval(() => {\n      sec += 1;\n      $(\"recordBtnLabel\").textContent = `⏹️ 録音停止 (${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, \"0\")})`;\n    }, 1000);\n    updateGenerateButtonLabel();\n  } catch (err) {\n    setStudioError(`マイクを起動できませんでした: ${err.message}`);\n  }\n}\n\nfunction toggleWebSpeech() {\n  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;\n  if (!SR) {\n    return setStudioError(\"このブラウザはリアルタイム文字入力に未対応です。左の「録音してそのまま作成」を使ってください。\");\n  }\n  const btn = $(\"btnWebSpeech\");\n  if (state.speechRecognition) {\n    state.speechRecognition.stop();\n    state.speechRecognition = null;\n    btn.classList.remove(\"recording\");\n    btn.textContent = \"音声で文字入力\";\n    return;\n  }\n  const rec = new SR();\n  rec.lang = \"ja-JP\";\n  rec.continuous = true;\n  rec.interimResults = false;\n  rec.onresult = (e) => {\n    for (let i = e.resultIndex; i < e.results.length; i += 1) {\n      if (e.results[i].isFinal) {\n        const ta = $(\"postDraft\");\n        ta.value += (ta.value ? \"\\n\" : \"\") + e.results[i][0].transcript;\n      }\n    }\n  };\n  rec.onend = () => {\n    state.speechRecognition = null;\n    btn.classList.remove(\"recording\");\n    btn.textContent = \"音声で文字入力\";\n  };\n  rec.start();\n  state.speechRecognition = rec;\n  btn.classList.add(\"recording\");\n  btn.textContent = \"停止\";\n}\n\n/* ============================================================================\n * VIEW 3: 過去のポスト・記事（AI生成作＋登録ストック統合・制作画面への1クリック復帰・画像再DL）\n * ============================================================================ */\nfunction renderStockExplorer() {\n  const listEl = $(\"stockFlList\");\n  const detailEl = $(\"stockFlDetail\");\n  const subFilter = $(\"postsSubTypeFilter\").value;\n  const outFilter = $(\"postsOutcomeFilter\").value;\n  const onlyCurrent = $(\"chkPostsCurrentChar\").checked;\n\n  const unified = getUnifiedPastItems().filter((item) => {\n    if (onlyCurrent && item.characterId !== state.activeCharId) return false;\n    if (state.postsMediaFilter === \"post\" && item.mediaType !== \"post\") return false;\n    if (state.postsMediaFilter === \"article\" && item.mediaType !== \"article\") return false;\n    if (state.postsMediaFilter === \"stock_only\" && item.sourceKind !== \"stock\") return false;\n    if (subFilter !== \"all\" && item.subType !== subFilter) return false;\n    if (outFilter !== \"all\" && item.outcome !== outFilter) return false;\n    return true;\n  });\n\n  if (!unified.length) {\n    listEl.innerHTML = `<div style=\"padding:16px;\" class=\"sub-note\">該当する過去のポスト・記事はまだありません。</div>`;\n    detailEl.innerHTML = `<div class=\"sub-note\">執筆本陣で作成すると自動でここに残り、いつでも続きの編集や画像の再生成に戻れます。</div>`;\n    return;\n  }\n\n  if (!state.stockActiveId || !unified.some((x) => x.uid === state.stockActiveId)) {\n    state.stockActiveId = unified[0].uid;\n  }\n\n  const outcomeLabels = {\n    buzz: \"伸びた・手本\",\n    normal: \"作成済\",\n    draft: \"下書き\",\n    flop: \"伸び悩み\",\n  };\n\n  listEl.innerHTML = unified\n    .map((item, idx) => {\n      const line1 = firstLineOf(item.content);\n      const isPinned = state.stockPinnedId === item.uid;\n      const isPrev = state.stockActiveId === item.uid;\n      const dateLabel = item.createdAt ? String(item.createdAt).slice(5, 16).replace(\"T\", \" \") : \"\";\n      const imgCount = item.images?.length || 0;\n      return `\n      <button class=\"fl-row ${isPinned ? \"pinned\" : \"\"} ${isPrev ? \"previewing\" : \"\"}\" data-uid=\"${escapeHtml(item.uid)}\" data-idx=\"${idx}\" type=\"button\">\n        <span class=\"fl-check\">${isPinned ? \"✓\" : \"\"}</span>\n        <div style=\"min-width:0;flex:1;\">\n          <div class=\"fl-text\">${escapeHtml(line1)}</div>\n          <div class=\"fl-submeta\">\n            <span class=\"tag ${item.mediaType === \"article\" ? \"tag-accent\" : \"\"}\">${escapeHtml(item.subType)}</span>\n            ${imgCount ? `<span class=\"tag tag-jade\">🖼 画像${imgCount}枚</span>` : \"\"}\n            <span>${escapeHtml(item.sourceKind === \"generation\" ? \"制作履歴\" : outcomeLabels[item.outcome] || \"ストック\")}</span>\n            ${item.characterName ? `<span>・${escapeHtml(item.characterName)}</span>` : \"\"}\n            ${dateLabel ? `<span>・${escapeHtml(dateLabel)}</span>` : \"\"}\n          </div>\n        </div>\n      </button>`;\n    })\n    .join(\"\");\n\n  const curItem = unified.find((x) => x.uid === state.stockActiveId) || unified[0];\n  if (curItem.sourceKind === \"generation\") {\n    renderGenerationOrganizeDetail(curItem.genRef, detailEl);\n  } else {\n    renderStockItemDetail(curItem.postRef, detailEl);\n  }\n\n  listEl.querySelectorAll(\".fl-row\").forEach((row) => {\n    const uid = row.dataset.uid;\n    const idx = Number(row.dataset.idx);\n\n    row.addEventListener(\"mouseenter\", () => {\n      if (state.stockPinnedId) return;\n      state.stockActiveId = uid;\n      listEl.querySelectorAll(\".fl-row\").forEach((r) => r.classList.toggle(\"previewing\", r.dataset.uid === uid));\n      const found = unified.find((x) => x.uid === uid);\n      if (!found) return;\n      if (found.sourceKind === \"generation\") renderGenerationOrganizeDetail(found.genRef, detailEl);\n      else renderStockItemDetail(found.postRef, detailEl);\n    });\n\n    row.addEventListener(\"click\", () => {\n      if (state.stockPinnedId === uid) {\n        state.stockPinnedId = null;\n        const next = unified[idx + 1] || unified[0];\n        state.stockActiveId = next ? next.uid : null;\n      } else {\n        state.stockPinnedId = uid;\n        state.stockActiveId = uid;\n      }\n      renderStockExplorer();\n    });\n  });\n}\n\nfunction extractGenMainText(gen) {\n  const r = gen.result || {};\n  if (gen.mode === \"article\") return r.articleMarkdown || r.mainDraft || \"\";\n  if (Array.isArray(r.drafts) && r.drafts[0]?.content) {\n    return r.drafts.map((d, i) => `【${i + 1}本目】\\n${d.content}`).join(\"\\n\\n\");\n  }\n  return r.mainDraft || \"\";\n}\n\nfunction renderGenerationOrganizeDetail(gen, detailEl) {\n  const text = extractGenMainText(gen);\n  const allSubTypes = [...POST_SUBTYPES, ...ARTICLE_SUBTYPES];\n  const imgs = Array.isArray(gen.images) ? gen.images : [];\n  const imgsHtml = imgs.length\n    ? `<div>\n         <strong style=\"font-size:12.5px;\">生成済みの画像（クリックで拡大・何度でも再ダウンロード可能）</strong>\n         <div class=\"past-img-strip\">\n           ${imgs\n             .map(\n               (im, i) => `\n             <div class=\"past-img-card\">\n               <img src=\"${escapeHtml(im.imageUrl)}\" alt=\"${escapeHtml(im.role || im.slot || \"\")}\" data-zoom=\"${escapeHtml(im.imageUrl)}\" />\n               <div style=\"font-size:11px;font-weight:700;\">${escapeHtml(im.role || im.slot || `画像${i + 1}`)}</div>\n               <button class=\"btn btn-secondary btn-sm btn-dl-past-img\" data-iidx=\"${i}\" type=\"button\">⬇ PNG保存</button>\n             </div>`\n             )\n             .join(\"\")}\n         </div>\n       </div>`\n    : \"\";\n\n  detailEl.innerHTML = `\n    <div style=\"display:flex;flex-direction:column;gap:10px;\">\n      <div style=\"display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;\">\n        <div>\n          <strong>${gen.mode === \"article\" ? \"過去の記事（本文・図解の再編集が可能）\" : \"過去のポスト\"}</strong>\n          <div class=\"sub-note\">「この制作画面に戻る」を押すと、執筆本陣で続きの編集や画像の再生成ができます</div>\n        </div>\n        <div style=\"display:flex;gap:8px;align-items:center;\">\n          <button class=\"btn btn-primary btn-sm\" id=\"btnResumeGenStudio\" type=\"button\">↩ この制作画面に戻る（編集・画像再生成）</button>\n          <button class=\"link-btn\" id=\"btnDelGenItem\" type=\"button\">削除</button>\n        </div>\n      </div>\n      ${imgsHtml}\n      <div class=\"inline-grid-3\">\n        <div class=\"field\">\n          <label>媒体</label>\n          <select id=\"orgGenMedia\">\n            <option value=\"post\" ${gen.mode !== \"article\" ? \"selected\" : \"\"}>ポスト</option>\n            <option value=\"article\" ${gen.mode === \"article\" ? \"selected\" : \"\"}>記事</option>\n          </select>\n        </div>\n        <div class=\"field\">\n          <label>種類</label>\n          <select id=\"orgGenSubType\">\n            ${allSubTypes.map((s) => `<option value=\"${escapeHtml(s)}\" ${s === gen.subType ? \"selected\" : \"\"}>${escapeHtml(s)}</option>`).join(\"\")}\n          </select>\n        </div>\n        <div class=\"field\">\n          <label>手本ストック評価</label>\n          <select id=\"orgGenOutcome\">\n            <option value=\"buzz\">伸びた・手本として登録</option>\n            <option value=\"normal\" selected>公開済・通常</option>\n            <option value=\"draft\">下書き</option>\n          </select>\n        </div>\n      </div>\n      <textarea id=\"orgGenContent\" class=\"std-input\" rows=\"11\">${escapeHtml(text)}</textarea>\n    </div>\n    <div class=\"fl-preview-actions\">\n      <button class=\"btn btn-secondary btn-sm\" id=\"btnCopyGenBody\" type=\"button\">全文をコピー</button>\n      <button class=\"btn btn-secondary btn-sm\" id=\"btnPromoteGenToStock\" type=\"button\">手本ストックにも登録する</button>\n    </div>\n  `;\n\n  $(\"btnResumeGenStudio\").addEventListener(\"click\", () => resumeWorkItemInStudio(`gen:${gen.id}`));\n\n  detailEl.querySelectorAll(\"img[data-zoom]\").forEach((im) => {\n    im.addEventListener(\"click\", () => openLightbox(im.dataset.zoom));\n  });\n  detailEl.querySelectorAll(\".btn-dl-past-img\").forEach((btn) => {\n    btn.addEventListener(\"click\", () => {\n      const im = imgs[Number(btn.dataset.iidx)];\n      if (im) triggerImageDownload(im.imageUrl, im.filename || \"diagram.png\");\n    });\n  });\n\n  $(\"btnCopyGenBody\").addEventListener(\"click\", async () => {\n    await navigator.clipboard.writeText($(\"orgGenContent\").value);\n    showToast(\"コピーしました\");\n  });\n\n  $(\"btnPromoteGenToStock\").addEventListener(\"click\", async () => {\n    const res = await api(\"/api/posts\", {\n      method: \"POST\",\n      body: JSON.stringify({\n        characterId: gen.characterId || state.activeCharId,\n        mediaType: $(\"orgGenMedia\").value,\n        subType: $(\"orgGenSubType\").value,\n        outcome: $(\"orgGenOutcome\").value,\n        content: $(\"orgGenContent\").value,\n        memo: \"制作履歴から手本登録\",\n      }),\n    });\n    state.data.posts = res.posts;\n    renderAll();\n    showToast(\"手本ストックに登録しました\");\n  });\n\n  $(\"btnDelGenItem\").addEventListener(\"click\", async () => {\n    if (!confirm(\"この制作履歴を削除しますか？\")) return;\n    const res = await api(`/api/generations/${gen.id}`, { method: \"DELETE\" });\n    state.data.generations = res.generations;\n    if (state.lastGeneration?.id === gen.id) {\n      state.lastGeneration = res.generations[0] || null;\n      if (state.lastGeneration) displayGeneration(state.lastGeneration);\n    }\n    state.stockActiveId = null;\n    state.stockPinnedId = null;\n    renderAll();\n    showToast(\"削除しました\");\n  });\n}\n\nfunction renderStockItemDetail(post, detailEl) {\n  const allSubTypes = [...POST_SUBTYPES, ...ARTICLE_SUBTYPES];\n  detailEl.innerHTML = `\n    <div style=\"display:flex;flex-direction:column;gap:10px;\">\n      <div style=\"display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;\">\n        <div>\n          <strong>過去の${post.mediaType === \"article\" ? \"記事\" : \"ポスト\"}（ストック）</strong>\n          <div class=\"sub-note\">制作画面で開くと、続きの編集や図解画像の生成・再生成ができます</div>\n        </div>\n        <div style=\"display:flex;gap:8px;align-items:center;\">\n          <button class=\"btn btn-primary btn-sm\" id=\"btnResumeStockStudio\" type=\"button\">↩ この制作画面で開く（編集・画像生成）</button>\n          <button class=\"link-btn\" id=\"btnDeleteStockPost\" type=\"button\">削除</button>\n        </div>\n      </div>\n      <div class=\"inline-grid-3\">\n        <div class=\"field\">\n          <label>媒体</label>\n          <select id=\"editPostMedia\">\n            <option value=\"post\" ${post.mediaType !== \"article\" ? \"selected\" : \"\"}>ポスト</option>\n            <option value=\"article\" ${post.mediaType === \"article\" ? \"selected\" : \"\"}>記事</option>\n          </select>\n        </div>\n        <div class=\"field\">\n          <label>種類</label>\n          <select id=\"editPostSubType\">\n            ${allSubTypes.map((s) => `<option value=\"${escapeHtml(s)}\" ${(post.subType || post.category) === s ? \"selected\" : \"\"}>${escapeHtml(s)}</option>`).join(\"\")}\n          </select>\n        </div>\n        <div class=\"field\">\n          <label>評価区分</label>\n          <select id=\"editPostOutcome\">\n            <option value=\"buzz\" ${post.outcome === \"buzz\" ? \"selected\" : \"\"}>伸びた・手本</option>\n            <option value=\"normal\" ${post.outcome === \"normal\" ? \"selected\" : \"\"}>公開済・通常</option>\n            <option value=\"draft\" ${post.outcome === \"draft\" ? \"selected\" : \"\"}>下書き</option>\n            <option value=\"flop\" ${post.outcome === \"flop\" ? \"selected\" : \"\"}>伸び悩み（反面教師）</option>\n          </select>\n        </div>\n      </div>\n      <textarea id=\"editPostContent\" class=\"std-input\" rows=\"10\">${escapeHtml(post.content)}</textarea>\n      <input id=\"editPostMemo\" type=\"text\" value=\"${escapeHtml(post.memo || \"\")}\" placeholder=\"メモ（勝因・用途など）\" />\n    </div>\n    <div class=\"fl-preview-actions\">\n      <button class=\"btn btn-secondary btn-sm\" id=\"btnCopyStockPost\" type=\"button\">全文をコピー</button>\n      <button class=\"btn btn-secondary btn-sm\" id=\"btnAddStockToSkeleton\" type=\"button\">骨格リスト（1行目選択肢）に追加</button>\n      <button class=\"btn btn-primary btn-sm\" id=\"btnUpdateStockPost\" type=\"button\">変更を保存</button>\n    </div>\n  `;\n\n  $(\"btnCopyStockPost\").addEventListener(\"click\", async () => {\n    await navigator.clipboard.writeText($(\"editPostContent\").value);\n    showToast(\"コピーしました\");\n  });\n\n  $(\"btnResumeStockStudio\")?.addEventListener(\"click\", () => {\n    resumeWorkItemInStudio(`post:${post.id}`);\n  });\n\n  $(\"btnAddStockToSkeleton\").addEventListener(\"click\", async () => {\n    const body = $(\"editPostContent\").value.trim();\n    if (!body) return;\n    const res = await api(\"/api/patterns\", {\n      method: \"POST\",\n      body: JSON.stringify({\n        targetType: $(\"editPostMedia\").value === \"article\" ? \"article\" : \"post\",\n        firstLine: firstLineOf(body),\n        samplePost: body,\n        template: body,\n        sourceNote: \"投稿・記事ストックから追加\",\n      }),\n    });\n    state.data.sharedPatterns = res.sharedPatterns;\n    renderAll();\n    showToast(\"骨格リスト（1行目選択肢）に追加しました\");\n  });\n\n  $(\"btnUpdateStockPost\").addEventListener(\"click\", async () => {\n    const res = await api(`/api/posts/${post.id}`, {\n      method: \"PUT\",\n      body: JSON.stringify({\n        mediaType: $(\"editPostMedia\").value,\n        subType: $(\"editPostSubType\").value,\n        outcome: $(\"editPostOutcome\").value,\n        content: $(\"editPostContent\").value,\n        memo: $(\"editPostMemo\").value,\n      }),\n    });\n    state.data.posts = res.posts;\n    renderAll();\n    showToast(\"分類と内容を更新しました\");\n  });\n\n  $(\"btnDeleteStockPost\").addEventListener(\"click\", async () => {\n    if (!confirm(\"この投稿・記事を削除しますか？\")) return;\n    const res = await api(`/api/posts/${post.id}`, { method: \"DELETE\" });\n    state.data.posts = res.posts;\n    state.stockActiveId = null;\n    state.stockPinnedId = null;\n    renderAll();\n    showToast(\"削除しました\");\n  });\n}\n\n/* ============================================================================\n * VIEW 4: 学習メモ（既存ルール全件収録 ＋ 自由追加・削除）\n * ============================================================================ */\nfunction renderMemosView() {\n  const onlyChar = $(\"chkMemosCurrentChar\").checked;\n  const q = ($(\"memoSearch\").value || \"\").trim().toLowerCase();\n\n  const list = (state.data.revisions || []).filter((r) => {\n    if (onlyChar && r.characterId !== state.activeCharId) return false;\n    if (state.memoScopeFilter !== \"all\" && (r.targetScope || \"共通\") !== state.memoScopeFilter) return false;\n    if (q && !`${r.title} ${r.before} ${r.after} ${r.reason}`.toLowerCase().includes(q)) return false;\n    return true;\n  });\n\n  const grid = $(\"memosGrid\");\n  if (!list.length) {\n    grid.innerHTML = `<div class=\"card sub-info-card\">一致する学習メモがありません。「＋ 学習メモを追加」からいつでも登録できます。</div>`;\n    return;\n  }\n\n  grid.innerHTML = list\n    .map((r) => {\n      const charName = state.data.characters.find((c) => c.id === r.characterId)?.name || \"\";\n      return `\n      <article class=\"item-card\">\n        <div style=\"display:flex;justify-content:space-between;align-items:center;gap:6px;\">\n          <div class=\"pill-group\">\n            <span class=\"tag tag-accent\">${escapeHtml(r.targetScope || \"共通\")}</span>\n            <span class=\"tag\">${escapeHtml(r.memoType || \"ルール\")}</span>\n            <span class=\"sub-note\">${escapeHtml(charName)}</span>\n          </div>\n          <button class=\"link-btn btn-del-memo\" data-id=\"${escapeHtml(r.id)}\" type=\"button\">削除</button>\n        </div>\n        ${r.title ? `<strong style=\"font-size:13.5px;\">${escapeHtml(r.title)}</strong>` : \"\"}\n        ${r.before ? `<div class=\"diff-ng\"><strong>NG・修正前：</strong>${escapeHtml(r.before)}</div>` : \"\"}\n        <div class=\"diff-ok\"><strong>採用ルール・表現：</strong>${escapeHtml(r.after)}</div>\n        ${r.reason ? `<div class=\"sub-note\">${escapeHtml(r.reason)}</div>` : \"\"}\n      </article>`;\n    })\n    .join(\"\");\n\n  grid.querySelectorAll(\".btn-del-memo\").forEach((btn) => {\n    btn.addEventListener(\"click\", async () => {\n      const res = await api(`/api/revisions/${btn.dataset.id}`, { method: \"DELETE\" });\n      state.data.revisions = res.revisions;\n      renderAll();\n      showToast(\"学習メモを削除しました\");\n    });\n  });\n}\n\n/* ============================================================================\n * VIEW 5: ナレッジ辞書（V2-T-018 等の管理IDなし・日本語クリーン表示）\n * ============================================================================ */\nfunction populateDictCategories() {\n  const sel = $(\"dictCategorySelect\");\n  if (state.dictType === \"techniques\") {\n    sel.classList.remove(\"hidden\");\n    sel.innerHTML =\n      `<option value=\"all\">すべての分野（${state.knowledge.techniqueModules.length}分野）</option>` +\n      state.knowledge.techniqueModules\n        .map((m) => `<option value=\"${escapeHtml(m.key)}\">${escapeHtml(m.title)}（${m.count}）</option>`)\n        .join(\"\");\n  } else if (state.dictType === \"lexicon\") {\n    sel.classList.remove(\"hidden\");\n    sel.innerHTML =\n      `<option value=\"all\">すべての語彙分類（${state.knowledge.lexiconCategories.length}分類）</option>` +\n      state.knowledge.lexiconCategories\n        .map((c) => `<option value=\"${escapeHtml(c.key)}\">${escapeHtml(c.title)}（${c.count}語）</option>`)\n        .join(\"\");\n  } else {\n    sel.classList.add(\"hidden\");\n  }\n  state.dictCategory = \"all\";\n}\n\nfunction renderDictionaryView() {\n  const q = ($(\"dictSearch\").value || \"\").trim().toLowerCase();\n  const cat = $(\"dictCategorySelect\").value || \"all\";\n  const grid = $(\"dictGrid\");\n  const cards = [];\n\n  if (state.dictType === \"techniques\") {\n    for (const m of state.knowledge.techniqueModules || []) {\n      if (cat !== \"all\" && m.key !== cat) continue;\n      for (const it of m.items) {\n        const hay = `${m.title} ${it.title} ${it.summary} ${it.formula} ${it.example}`.toLowerCase();\n        if (q && !hay.includes(q)) continue;\n        cards.push(`\n          <article class=\"item-card\">\n            <div style=\"display:flex;justify-content:space-between;align-items:center;\">\n              <span class=\"tag tag-accent\">${escapeHtml(m.title)}</span>\n              ${it.formula ? `<button class=\"link-btn btn-copy-dict\" data-copy=\"${escapeHtml(it.formula)}\" type=\"button\">型をコピー</button>` : \"\"}\n            </div>\n            <strong style=\"font-size:14px;\">${escapeHtml(it.title)}</strong>\n            ${it.summary ? `<div style=\"font-size:13px;color:var(--text-secondary);\">${escapeHtml(it.summary)}</div>` : \"\"}\n            ${it.formula ? `<div class=\"fl-preview-template\" style=\"margin-top:4px;\"><strong>使える型：</strong>${escapeHtml(it.formula)}</div>` : \"\"}\n          </article>`);\n      }\n    }\n  } else if (state.dictType === \"lexicon\") {\n    for (const c of state.knowledge.lexiconCategories || []) {\n      if (cat !== \"all\" && c.key !== cat) continue;\n      const filteredWords = q ? c.words.filter((w) => w.toLowerCase().includes(q)) : c.words;\n      if (!filteredWords.length) continue;\n      cards.push(`\n        <article class=\"item-card\">\n          <div style=\"display:flex;justify-content:space-between;align-items:center;\">\n            <strong style=\"font-size:14.5px;\">${escapeHtml(c.title)}</strong>\n            <span class=\"tag\">${filteredWords.length}語</span>\n          </div>\n          <div style=\"display:flex;flex-wrap:wrap;gap:6px;margin-top:4px;\">\n            ${filteredWords\n              .map(\n                (w) =>\n                  `<button class=\"tool-chip btn-copy-dict\" data-copy=\"${escapeHtml(w)}\" type=\"button\" title=\"クリックでコピー\">${escapeHtml(w)}</button>`\n              )\n              .join(\"\")}\n          </div>\n        </article>`);\n    }\n  } else {\n    for (const m of state.knowledge.micCases || []) {\n      const hay = `${m.title} ${m.summary} ${m.phrases.map((p) => p.phrase + p.role).join(\" \")}`.toLowerCase();\n      if (q && !hay.includes(q)) continue;\n      cards.push(`\n        <article class=\"item-card\">\n          <strong style=\"font-size:14.5px;\">${escapeHtml(m.title)}</strong>\n          <div class=\"sub-note\">${escapeHtml(m.summary)}</div>\n          <div style=\"display:flex;flex-direction:column;gap:6px;margin-top:4px;\">\n            ${m.phrases\n              .map(\n                (p) =>\n                  `<div class=\"fl-preview-template\" style=\"margin:0;\"><strong>「${escapeHtml(p.phrase)}」</strong><br/><span>${escapeHtml(p.role)}</span></div>`\n              )\n              .join(\"\")}\n          </div>\n        </article>`);\n    }\n  }\n\n  grid.innerHTML = cards.slice(0, 90).join(\"\") || `<div class=\"card sub-info-card\">一致する項目がありません。</div>`;\n\n  grid.querySelectorAll(\".btn-copy-dict\").forEach((btn) => {\n    btn.addEventListener(\"click\", async () => {\n      await navigator.clipboard.writeText(btn.dataset.copy || \"\");\n      showToast(`「${btn.dataset.copy}」をコピーしました`);\n    });\n  });\n}\n\n/* ============================================================================\n * VIEW 6: 自分のキャラ設定\n * ============================================================================ */\nfunction renderCharactersView() {\n  const list = $(\"charSidebarList\");\n  list.innerHTML = state.data.characters\n    .map((c) => {\n      const selected = c.id === state.editingCharId ? \"selected\" : \"\";\n      const bg = sealColorFor(c.id);\n      const memos = state.data.revisions.filter((r) => r.characterId === c.id).length;\n      return `\n      <div class=\"persona-list-card ${selected}\" data-id=\"${escapeHtml(c.id)}\">\n        <div class=\"avatar-seal\" style=\"width:34px;height:34px;font-size:14px;background:${bg}\">${escapeHtml(sealInitial(c.name))}</div>\n        <div style=\"min-width:0;flex:1;\">\n          <div style=\"font-weight:700;font-size:14px;\">${escapeHtml(c.name)}</div>\n          <div class=\"sub-note\">${escapeHtml(c.handle || \"ID未設定\")} ・ 学習メモ ${memos}件</div>\n        </div>\n      </div>`;\n    })\n    .join(\"\");\n\n  list.querySelectorAll(\".persona-list-card\").forEach((card) => {\n    card.addEventListener(\"click\", () => {\n      const c = state.data.characters.find((x) => x.id === card.dataset.id);\n      if (c) loadCharacterToEditor(c);\n    });\n  });\n}\n\nfunction loadCharacterToEditor(char) {\n  state.editingCharId = char?.id || null;\n  renderCharactersView();\n  $(\"charEditorHeading\").textContent = char ? `キャラクター設定：${char.name}` : \"新しいキャラクターの作成\";\n  $(\"charId\").value = char?.id || \"\";\n  $(\"charName\").value = char?.name || \"\";\n  $(\"charHandle\").value = char?.handle || \"\";\n  $(\"charFirstPerson\").value = char?.firstPerson || \"私\";\n  $(\"charTone\").value = char?.tone || \"\";\n  $(\"charSampleWriting\").value = char?.sampleWriting || \"\";\n  $(\"charIdeology\").value = char?.ideology || \"\";\n  $(\"charFacts\").value = char?.verifiedFacts || \"\";\n  $(\"charNgWords\").value = char?.ngWords || \"\";\n  $(\"charFixedRules\").value = char?.fixedRules || \"\";\n  $(\"charImageStyle\").value =\n    char?.imageStyleRule ||\n    \"手書きノートまとめ（グラレコ風／白罫線ノート・手書き風マーカー・蛍光ペン・フロー図・赤チェック）。スマホで見やすい余白とコントラスト。不要な章番号は入れない。\";\n  $(\"btnDeleteCharacter\").classList.toggle(\"hidden\", !char || state.data.characters.length <= 1);\n}\n\n/* ===== サンプル投入 ===== */\nfunction applySample(type) {\n  if (type === \"post\") {\n    switchMode(\"post\");\n    state.batchCount = 3;\n    renderBatchButtons();\n    updateGenerateButtonLabel();\n    $(\"postDraft\").value =\n      \"みんなChatGPTやClaudeに課金して毎回1から指示を打ってるけど、それ新しい労働になってる。1つのAIに過去バズ投稿と学習メモと骨格を溜めて、キャラだけ切り替えて一括で出せばいい。\";\n    $(\"postDraft\").focus();\n  } else if (type === \"remodel\") {\n    switchMode(\"remodel\");\n    state.batchCount = 3;\n    renderBatchButtons();\n    updateGenerateButtonLabel();\n    $(\"remodelReference\").value =\n      \"「プロンプト勉強」なし\\n「毎回1からの長文指示」なし\\n「外注ライター待ち」なし\\n\\nこれだけで毎日の発信時間が9割減った。\\n\\nやったのは『伸びた投稿の1行目と骨格』を1つの箱に自動で溜まるようにしただけ。\";\n    $(\"remodelTopic\").value =\n      \"クライアント全員で使える独自ライティングAIを作って、生成するたび骨格が勝手に溜まり、誰でもワンクリックで量産できる仕組み。\";\n    $(\"remodelTopic\").focus();\n  } else if (type === \"article\") {\n    switchMode(\"article\");\n    state.activeRouteId = \"save\";\n    renderRouteChips();\n    $(\"articleTopic\").value =\n      \"SNS運用で毎回1本ずつAIに指示を打つ『AI労働』から抜け出す方法。①1行目リストで骨格を選んで一括作成する仕組み、②キャラ切替、③記事1回で図解と告知ポスト3本まで同時作成する手順。\";\n    $(\"articleTopic\").focus();\n  }\n  showToast(\"入力欄にサンプルを入れました。そのまま作成ボタンで試せます\");\n}\n\n/* ===== イベント結線 ===== */\nfunction bindEvents() {\n  initTheme();\n  $(\"btnThemeToggle\").addEventListener(\"click\", toggleTheme);\n\n  document.querySelectorAll(\".nav-tab\").forEach((btn) => {\n    btn.addEventListener(\"click\", () => switchMainView(btn.dataset.view));\n  });\n\n  document.querySelectorAll(\".mode-btn\").forEach((btn) => {\n    btn.addEventListener(\"click\", () => switchMode(btn.dataset.mode));\n  });\n\n  $(\"btnToggleStudioSkeleton\").addEventListener(\"click\", () => {\n    state.studioSkeletonCollapsed = !state.studioSkeletonCollapsed;\n    $(\"studioSkeletonBody\").classList.toggle(\"hidden\", state.studioSkeletonCollapsed);\n    $(\"btnToggleStudioSkeleton\").textContent = state.studioSkeletonCollapsed\n      ? \"骨格パネルを開く\"\n      : \"骨格パネルをたたむ\";\n  });\n\n  $(\"btnEditActiveChar\").addEventListener(\"click\", () => {\n    switchMainView(\"characters\");\n    loadCharacterToEditor(getActiveCharacter());\n  });\n\n  document.querySelectorAll(\".batch-btn\").forEach((btn) => {\n    btn.addEventListener(\"click\", () => {\n      state.batchCount = Number(btn.dataset.batch) || 3;\n      renderBatchButtons();\n      updateGenerateButtonLabel();\n    });\n  });\n\n  $(\"chkIncludeDerivativePosts\").addEventListener(\"change\", updateGenerateButtonLabel);\n\n  document.querySelectorAll(\".sample-card\").forEach((card) => {\n    card.addEventListener(\"click\", () => applySample(card.dataset.sample));\n  });\n\n  [\"optAudience\", \"optCta\", \"optConstraints\", \"optExtraFacts\"].forEach((id) => {\n    $(id).addEventListener(\"input\", () => {\n      const hasAny = [\"optAudience\", \"optCta\", \"optConstraints\", \"optExtraFacts\"].some((k) => $(k).value.trim());\n      $(\"advActiveBadge\").classList.toggle(\"hidden\", !hasAny);\n    });\n  });\n\n  document.addEventListener(\"keydown\", (e) => {\n    if ((e.metaKey || e.ctrlKey) && e.key === \"Enter\") {\n      if ($(\"view-studio\").classList.contains(\"active\") && !$(\"btnGenerate\").disabled) {\n        e.preventDefault();\n        handleGenerate();\n      }\n    }\n  });\n\n  $(\"btnGenerate\").addEventListener(\"click\", handleGenerate);\n  $(\"btnPreviewPrompt\").addEventListener(\"click\", handlePreviewPrompt);\n\n  $(\"historySelect\").addEventListener(\"change\", (e) => {\n    if (!e.target.value) return;\n    resumeWorkItemInStudio(`gen:${e.target.value}`);\n  });\n\n  $(\"quickResumePostSelect\")?.addEventListener(\"change\", (e) => {\n    if (!e.target.value) return;\n    resumeWorkItemInStudio(e.target.value);\n    e.target.value = \"\";\n  });\n\n  $(\"quickResumeArticleSelect\")?.addEventListener(\"change\", (e) => {\n    if (!e.target.value) return;\n    resumeWorkItemInStudio(e.target.value);\n    e.target.value = \"\";\n  });\n\n  $(\"btnOpenPastWorksTab\")?.addEventListener(\"click\", () => {\n    switchMainView(\"posts\");\n  });\n\n  $(\"btnNewBlankStudio\")?.addEventListener(\"click\", () => {\n    $(\"postDraft\").value = \"\";\n    $(\"remodelReference\").value = \"\";\n    $(\"remodelTopic\").value = \"\";\n    $(\"articleTopic\").value = \"\";\n    $(\"referenceArticle\").value = \"\";\n    state.lastGeneration = null;\n    state.generatedImageMap = {};\n    saveWorkspaceDraft({\n      lastGenerationId: null,\n      postDraft: \"\",\n      remodelReference: \"\",\n      remodelTopic: \"\",\n      articleTopic: \"\",\n      referenceArticle: \"\",\n    });\n    $(\"resultState\").classList.add(\"hidden\");\n    $(\"canvasTopbar\").classList.add(\"hidden\");\n    $(\"starterState\").classList.remove(\"hidden\");\n    showToast(\"白紙の入力状態に切り替えました（過去作は上の履歴からいつでも戻せます）\");\n  });\n\n  [\n    \"postDraft\",\n    \"remodelReference\",\n    \"remodelTopic\",\n    \"articleTopic\",\n    \"referenceArticle\",\n    \"optAudience\",\n    \"optCta\",\n    \"optConstraints\",\n    \"optExtraFacts\",\n  ].forEach((id) => {\n    $(id)?.addEventListener(\"input\", () => saveWorkspaceDraft());\n  });\n\n  $(\"mainEditor\").addEventListener(\"input\", () => {\n    saveCurrentEditorToDraftItem();\n    updateEditorMeterAndDiff();\n    renderBatchOverview();\n    scheduleGenerationAutoSave();\n  });\n\n  $(\"btnCopyMain\").addEventListener(\"click\", async () => {\n    await navigator.clipboard.writeText($(\"mainEditor\").value);\n    showToast(\"本文をコピーしました\");\n  });\n\n  $(\"btnSaveEditorAsSkeleton\").addEventListener(\"click\", async () => {\n    const body = $(\"mainEditor\").value.trim();\n    if (!body) return;\n    const isArt = state.lastGeneration?.mode === \"article\";\n    const res = await api(\"/api/patterns\", {\n      method: \"POST\",\n      body: JSON.stringify({\n        targetType: isArt ? \"article\" : \"post\",\n        firstLine: firstLineOf(body),\n        samplePost: body,\n        template: body,\n        sourceNote: \"作成画面から登録\",\n      }),\n    });\n    state.data.sharedPatterns = res.sharedPatterns;\n    renderAll();\n    showToast(\"1行目骨格リストに追加しました\");\n  });\n\n  $(\"btnCopyAllBatch\").addEventListener(\"click\", async () => {\n    saveCurrentEditorToDraftItem();\n    const joined = state.draftItems.map((d) => `【${d.label}】\\n${d.content}`).join(\"\\n\\n──────────\\n\\n\");\n    await navigator.clipboard.writeText(joined);\n    showToast(`全${state.draftItems.length}本をまとめてコピーしました`);\n  });\n\n  $(\"btnSaveToStock\").addEventListener(\"click\", async () => {\n    const content = $(\"mainEditor\").value.trim();\n    if (!content) return;\n    const subType = $(\"saveStockSubType\").value;\n    const isArt = ARTICLE_SUBTYPES.includes(subType);\n    const res = await api(\"/api/posts\", {\n      method: \"POST\",\n      body: JSON.stringify({\n        characterId: state.activeCharId,\n        mediaType: isArt ? \"article\" : \"post\",\n        subType,\n        outcome: \"normal\",\n        content,\n        memo: \"作成画面からストック保存\",\n      }),\n    });\n    state.data.posts = res.posts;\n    renderAll();\n    showToast(`「${subType}」として履歴ストックに保存しました`);\n  });\n\n  $(\"btnSaveRevision\").addEventListener(\"click\", async () => {\n    const after = $(\"mainEditor\").value.trim();\n    if (!after) return;\n    const curItem = state.draftItems[state.activeDraftIdx];\n    const before = curItem?.originalContent && curItem.originalContent !== after ? curItem.originalContent : \"\";\n    const res = await api(\"/api/revisions\", {\n      method: \"POST\",\n      body: JSON.stringify({\n        characterId: state.activeCharId,\n        memoType: before ? \"修正履歴\" : \"執筆ルール\",\n        targetScope: state.lastGeneration?.mode === \"article\" ? \"記事\" : \"ポスト\",\n        before,\n        after,\n        reason: $(\"revisionReasonInput\").value.trim(),\n      }),\n    });\n    state.data.revisions = res.revisions;\n    if (curItem) curItem.originalContent = after;\n    $(\"revisionReasonInput\").value = \"\";\n    updateEditorMeterAndDiff();\n    renderAll();\n    showToast(\"学習メモに保存しました\");\n  });\n\n  // Images & Reference Image Uploads\n  $(\"refImageUploadInput\")?.addEventListener(\"change\", (e) => {\n    addGlobalRefFiles(e.target.files);\n    e.target.value = \"\";\n  });\n  $(\"storyboardRefInput\")?.addEventListener(\"change\", (e) => {\n    addGlobalRefFiles(e.target.files);\n    e.target.value = \"\";\n  });\n\n  [\"refImageDropzone\", \"storyboardRefBar\"].forEach((zoneId) => {\n    const zone = $(zoneId);\n    if (!zone) return;\n    zone.addEventListener(\"dragover\", (e) => {\n      e.preventDefault();\n      zone.classList.add(\"dragover\");\n    });\n    zone.addEventListener(\"dragleave\", () => zone.classList.remove(\"dragover\"));\n    zone.addEventListener(\"drop\", (e) => {\n      e.preventDefault();\n      zone.classList.remove(\"dragover\");\n      if (e.dataTransfer?.files?.length) addGlobalRefFiles(e.dataTransfer.files);\n    });\n  });\n\n  document.addEventListener(\"paste\", (e) => {\n    if (!$(\"view-studio\").classList.contains(\"active\")) return;\n    const items = [...(e.clipboardData?.items || [])];\n    const imgFiles = items.filter((it) => it.type.startsWith(\"image/\")).map((it) => it.getAsFile()).filter(Boolean);\n    if (imgFiles.length) {\n      addGlobalRefFiles(imgFiles);\n    }\n  });\n\n  $(\"btnAddStoryboardSlot\")?.addEventListener(\"click\", () => {\n    if (!state.lastGeneration) return;\n    state.lastGeneration.result = state.lastGeneration.result || {};\n    const prompts = state.lastGeneration.result.imagePrompts || [];\n    const nextNum = prompts.length + 1;\n    const char = getActiveCharacter();\n    prompts.push({\n      slot: `IMAGE_${nextNum}`,\n      role: `追加図解 ${nextNum}`,\n      placement: \"本文追加用\",\n      size: \"1536x1024\",\n      prompt: `「${firstLineOf($(\"mainEditor\").value)}」の要点をわかりやすく整理した手書きノートまとめ図解。${char?.imageStyleRule || \"\"}`,\n    });\n    state.lastGeneration.result.imagePrompts = prompts;\n    renderStoryboard(prompts, state.lastGeneration.images || []);\n    scheduleGenerationAutoSave();\n    showToast(\"図解枠を1枚追加しました\");\n  });\n\n  $(\"btnGenerateAllImages\").addEventListener(\"click\", async () => {\n    const cards = [...document.querySelectorAll(\"#storyboardGrid .shot-card\")];\n    const prompts = state.lastGeneration?.result?.imagePrompts || [];\n    await Promise.all(cards.map((card, i) => generateShot(card, prompts[i])));\n  });\n\n  $(\"btnCopyArticleWithImages\").addEventListener(\"click\", async () => {\n    let md = $(\"mainEditor\").value;\n    for (const [slot, img] of Object.entries(state.generatedImageMap)) {\n      const fullUrl = String(img.imageUrl || \"\").startsWith(\"data:\") || String(img.imageUrl || \"\").startsWith(\"http\")\n        ? img.imageUrl\n        : `${location.origin}${img.imageUrl}`;\n      const tag = `![${slot}](${fullUrl})`;\n      if (md.includes(`<!-- ${slot} -->`)) {\n        md = md.replace(`<!-- ${slot} -->`, tag);\n      } else {\n        md += `\\n\\n${tag}`;\n      }\n    }\n    await navigator.clipboard.writeText(md);\n    showToast(\"画像入りMarkdownをコピーしました\");\n  });\n\n  // Audio\n  $(\"btnRecordToggle\").addEventListener(\"click\", toggleRecording);\n  $(\"btnWebSpeech\").addEventListener(\"click\", toggleWebSpeech);\n  $(\"btnClearAudio\").addEventListener(\"click\", clearAudioAttachment);\n\n  $(\"audioFileInput\").addEventListener(\"change\", (e) => {\n    const file = e.target.files?.[0];\n    if (!file) return;\n    const reader = new FileReader();\n    reader.onloadend = () => attachAudioDataUrl(reader.result, `${file.name}（${Math.round(file.size / 1024)}KB）`);\n    reader.readAsDataURL(file);\n  });\n\n  // Skeletons View\n  $(\"skeletonTabFilter\").querySelectorAll(\".filter-pill\").forEach((pill) => {\n    pill.addEventListener(\"click\", () => {\n      $(\"skeletonTabFilter\").querySelectorAll(\".filter-pill\").forEach((p) => p.classList.toggle(\"active\", p === pill));\n      state.skeletonTabFilter = pill.dataset.sktype;\n      renderFullSkeletonExplorer();\n    });\n  });\n\n  $(\"btnToggleBulkImport\").addEventListener(\"click\", () => {\n    $(\"addPatternDrawer\").classList.add(\"hidden\");\n    $(\"bulkPatternDrawer\").classList.toggle(\"hidden\");\n  });\n  $(\"btnCancelBulkImport\").addEventListener(\"click\", () => $(\"bulkPatternDrawer\").classList.add(\"hidden\"));\n  $(\"btnSubmitBulkImport\").addEventListener(\"click\", async () => {\n    const btn = $(\"btnSubmitBulkImport\");\n    const content = $(\"bulkContent\").value.trim();\n    if (!content) return alert(\"本文を貼り付けてください。\");\n    btn.disabled = true;\n    btn.textContent = \"抽出中...\";\n    try {\n      const res = await api(\"/api/patterns/bulk-extract\", {\n        method: \"POST\",\n        body: JSON.stringify({\n          targetType: $(\"bulkTargetType\").value,\n          content,\n          memo: $(\"bulkMemo\").value,\n        }),\n      });\n      state.data.sharedPatterns = res.sharedPatterns;\n      $(\"bulkContent\").value = \"\";\n      $(\"bulkMemo\").value = \"\";\n      $(\"bulkPatternDrawer\").classList.add(\"hidden\");\n      renderAll();\n      showToast(`${res.createdCount}件の1行目骨格を追加しました`);\n    } catch (err) {\n      alert(err.message);\n    } finally {\n      btn.disabled = false;\n      btn.textContent = \"一括抽出して追加する\";\n    }\n  });\n\n  $(\"btnToggleAddPattern\").addEventListener(\"click\", () => {\n    $(\"bulkPatternDrawer\").classList.add(\"hidden\");\n    $(\"addPatternDrawer\").classList.toggle(\"hidden\");\n  });\n  $(\"btnCancelAddPattern\").addEventListener(\"click\", () => $(\"addPatternDrawer\").classList.add(\"hidden\"));\n  $(\"btnSubmitAddPattern\").addEventListener(\"click\", async () => {\n    try {\n      const res = await api(\"/api/patterns\", {\n        method: \"POST\",\n        body: JSON.stringify({\n          targetType: $(\"patTargetType\").value,\n          firstLine: $(\"patFirstLine\").value,\n          samplePost: $(\"patSamplePost\").value,\n          template: $(\"patTemplate\").value,\n        }),\n      });\n      state.data.sharedPatterns = res.sharedPatterns;\n      $(\"patFirstLine\").value = \"\";\n      $(\"patSamplePost\").value = \"\";\n      $(\"patTemplate\").value = \"\";\n      $(\"addPatternDrawer\").classList.add(\"hidden\");\n      renderAll();\n      showToast(\"骨格リストに追加しました\");\n    } catch (err) {\n      alert(err.message);\n    }\n  });\n\n  // Posts & Articles Stock View\n  $(\"postsMediaFilter\").querySelectorAll(\".filter-pill\").forEach((pill) => {\n    pill.addEventListener(\"click\", () => {\n      $(\"postsMediaFilter\").querySelectorAll(\".filter-pill\").forEach((p) => p.classList.toggle(\"active\", p === pill));\n      state.postsMediaFilter = pill.dataset.mtype;\n      state.stockActiveId = null;\n      state.stockPinnedId = null;\n      renderStockExplorer();\n    });\n  });\n  $(\"postsSubTypeFilter\").addEventListener(\"change\", renderStockExplorer);\n  $(\"postsOutcomeFilter\").addEventListener(\"change\", renderStockExplorer);\n  $(\"chkPostsCurrentChar\").addEventListener(\"change\", renderStockExplorer);\n\n  $(\"btnToggleAddPost\").addEventListener(\"click\", () => $(\"addPostDrawer\").classList.toggle(\"hidden\"));\n  $(\"btnCancelAddPost\").addEventListener(\"click\", () => $(\"addPostDrawer\").classList.add(\"hidden\"));\n  $(\"btnSubmitAddPost\").addEventListener(\"click\", async () => {\n    try {\n      const res = await api(\"/api/posts\", {\n        method: \"POST\",\n        body: JSON.stringify({\n          characterId: state.activeCharId,\n          mediaType: $(\"newPostMediaType\").value,\n          subType: $(\"newPostSubType\").value,\n          outcome: $(\"newPostOutcome\").value,\n          impressions: Number($(\"newPostImp\").value) || 0,\n          content: $(\"newPostContent\").value,\n          memo: $(\"newPostMemo\").value,\n        }),\n      });\n      state.data.posts = res.posts;\n      $(\"newPostContent\").value = \"\";\n      $(\"newPostMemo\").value = \"\";\n      $(\"addPostDrawer\").classList.add(\"hidden\");\n      renderAll();\n      showToast(\"保存しました\");\n    } catch (err) {\n      alert(err.message);\n    }\n  });\n\n  // Learning Memos View\n  $(\"memoScopeFilter\").querySelectorAll(\".filter-pill\").forEach((pill) => {\n    pill.addEventListener(\"click\", () => {\n      $(\"memoScopeFilter\").querySelectorAll(\".filter-pill\").forEach((p) => p.classList.toggle(\"active\", p === pill));\n      state.memoScopeFilter = pill.dataset.scope;\n      renderMemosView();\n    });\n  });\n  $(\"memoSearch\").addEventListener(\"input\", renderMemosView);\n  $(\"chkMemosCurrentChar\").addEventListener(\"change\", renderMemosView);\n\n  $(\"btnToggleAddMemo\").addEventListener(\"click\", () => $(\"addMemoDrawer\").classList.toggle(\"hidden\"));\n  $(\"btnCancelAddMemo\").addEventListener(\"click\", () => $(\"addMemoDrawer\").classList.add(\"hidden\"));\n  $(\"btnSubmitAddMemo\").addEventListener(\"click\", async () => {\n    try {\n      const res = await api(\"/api/revisions\", {\n        method: \"POST\",\n        body: JSON.stringify({\n          characterId: state.activeCharId,\n          targetScope: $(\"newMemoScope\").value,\n          memoType: $(\"newMemoType\").value,\n          title: $(\"newMemoTitle\").value,\n          before: $(\"newMemoBefore\").value,\n          after: $(\"newMemoAfter\").value,\n          reason: $(\"newMemoReason\").value,\n        }),\n      });\n      state.data.revisions = res.revisions;\n      $(\"newMemoTitle\").value = \"\";\n      $(\"newMemoBefore\").value = \"\";\n      $(\"newMemoAfter\").value = \"\";\n      $(\"newMemoReason\").value = \"\";\n      $(\"addMemoDrawer\").classList.add(\"hidden\");\n      renderAll();\n      showToast(\"学習メモを追加しました\");\n    } catch (err) {\n      alert(err.message);\n    }\n  });\n\n  // Dictionary View\n  $(\"dictTypeTabs\").querySelectorAll(\".filter-pill\").forEach((pill) => {\n    pill.addEventListener(\"click\", () => {\n      $(\"dictTypeTabs\").querySelectorAll(\".filter-pill\").forEach((p) => p.classList.toggle(\"active\", p === pill));\n      state.dictType = pill.dataset.dtype;\n      populateDictCategories();\n      renderDictionaryView();\n    });\n  });\n  $(\"dictCategorySelect\").addEventListener(\"change\", renderDictionaryView);\n  $(\"dictSearch\").addEventListener(\"input\", renderDictionaryView);\n\n  // Characters View\n  $(\"btnNewCharacter\").addEventListener(\"click\", () => loadCharacterToEditor(null));\n  $(\"btnSaveCharacter\").addEventListener(\"click\", async () => {\n    try {\n      const res = await api(\"/api/characters\", {\n        method: \"POST\",\n        body: JSON.stringify({\n          id: $(\"charId\").value || undefined,\n          name: $(\"charName\").value,\n          handle: $(\"charHandle\").value,\n          firstPerson: $(\"charFirstPerson\").value,\n          tone: $(\"charTone\").value,\n          sampleWriting: $(\"charSampleWriting\").value,\n          ideology: $(\"charIdeology\").value,\n          verifiedFacts: $(\"charFacts\").value,\n          ngWords: $(\"charNgWords\").value,\n          fixedRules: $(\"charFixedRules\").value,\n          imageStyleRule: $(\"charImageStyle\").value,\n        }),\n      });\n      state.data.characters = res.characters;\n      state.activeCharId = res.character.id;\n      loadCharacterToEditor(res.character);\n      renderAll();\n      showToast(\"キャラクター設定を保存しました\");\n    } catch (err) {\n      alert(err.message);\n    }\n  });\n\n  $(\"btnDeleteCharacter\").addEventListener(\"click\", async () => {\n    const id = $(\"charId\").value;\n    if (!id || !confirm(\"このキャラクターを削除しますか？\")) return;\n    try {\n      const res = await api(`/api/characters/${id}`, { method: \"DELETE\" });\n      state.data.characters = res.characters;\n      state.activeCharId = res.characters[0]?.id || null;\n      loadCharacterToEditor(getActiveCharacter());\n      renderAll();\n      showToast(\"削除しました\");\n    } catch (err) {\n      alert(err.message);\n    }\n  });\n\n  // Modals\n  $(\"btnOpenSettings\").addEventListener(\"click\", () => $(\"settingsModal\").classList.remove(\"hidden\"));\n  document.querySelectorAll(\"[data-close]\").forEach((el) => {\n    el.addEventListener(\"click\", () => $(el.dataset.close).classList.add(\"hidden\"));\n  });\n\n  $(\"btnClearBrowserKeys\")?.addEventListener(\"click\", () => {\n    clearBrowserKeys();\n    $(\"inputGeminiKey\").value = \"\";\n    $(\"inputOpenAIKey\").value = \"\";\n    renderApiStatus();\n    showToast(\"このブラウザに保存していたAPIキーを消去しました\");\n  });\n\n  $(\"btnSaveSettings\").addEventListener(\"click\", async () => {\n    try {\n      const patch = {\n        geminiKey: $(\"inputGeminiKey\").value,\n        openaiKey: $(\"inputOpenAIKey\").value,\n        geminiModel: $(\"inputGeminiModel\").value,\n        imageProvider: $(\"inputImageProvider\").value,\n        geminiImageModel: $(\"inputGeminiImageModel\").value,\n        openaiImageModel: $(\"inputOpenAIImageModel\").value,\n        passcode: $(\"inputAccessPasscode\") ? $(\"inputAccessPasscode\").value : \"\",\n      };\n      saveBrowserPrefs(patch);\n\n      if (!state.config?.publicByokOnly) {\n        const res = await api(\"/api/settings\", {\n          method: \"POST\",\n          body: JSON.stringify({\n            geminiApiKey: patch.geminiKey,\n            openaiApiKey: patch.openaiKey,\n            geminiModel: patch.geminiModel,\n            imageProvider: patch.imageProvider,\n            geminiImageModel: patch.geminiImageModel,\n            openaiImageModel: patch.openaiImageModel,\n          }),\n        });\n        state.config = res.config;\n      } else {\n        const boot = await api(\"/api/bootstrap\");\n        state.config = boot.config;\n        state.data = boot.data;\n      }\n\n      $(\"inputGeminiKey\").value = \"\";\n      $(\"inputOpenAIKey\").value = \"\";\n      renderAll();\n      $(\"settingsModal\").classList.add(\"hidden\");\n      showToast(\"ご自身のブラウザに設定を保存しました\");\n    } catch (err) {\n      alert(err.message);\n    }\n  });\n}\n\nbindEvents();\nswitchMode(\"post\");\nbootstrap().catch((err) => setStudioError(`データの読込に失敗しました: ${err.message}`));\n"}};




let schemaInitialized = false;

// D1未バインドのローカルプレビューでも動くインメモリフォールバック
const memFallback = {
  characters: [],
  posts: [],
  revisions: [...SEED_BUNDLE.starterRevisions],
  sharedPatterns: [...SEED_BUNDLE.starterPatterns],
  generations: [],
};

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function extractFirstHeadingOrLine(text = "") {
  const lines = String(text || "")
    .split(/\r?\n/)
    .map((l) => l.replace(/^#+\s*/, "").trim())
    .filter((l) => l && !l.startsWith("![") && !l.startsWith("<!--"));
  return (lines[0] || "無題").slice(0, 80);
}

function normalizePatternKey(str = "") {
  return String(str || "")
    .toLowerCase()
    .replace(/（.*?）|\(.*?\)/g, "")
    .replace(/[「」『』【】\[\]・→\-_\s　。、,.!?！？]/g, "")
    .slice(0, 60);
}

function getContext(request, env) {
  const rawOwner = String(request.headers.get("x-owner-token") || "anon").trim();
  const ownerToken = rawOwner.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64) || "anon";
  const userGeminiKey = String(request.headers.get("x-user-gemini-key") || "").trim();
  const userOpenaiKey = String(request.headers.get("x-user-openai-key") || "").trim();
  const passcode = String(request.headers.get("x-access-passcode") || "").trim();
  const requiredPasscode = String(env?.ACCESS_PASSCODE || "").trim();
  return {
    ownerToken,
    userGeminiKey,
    userOpenaiKey,
    passcode,
    requiredPasscode,
    passcodeOk: !requiredPasscode || passcode === requiredPasscode,
  };
}

function buildPublicConfig(env) {
  return {
    publicByokOnly: true,
    passcodeRequired: Boolean(env?.ACCESS_PASSCODE && String(env.ACCESS_PASSCODE).trim()),
    serverGeminiFallback: false,
    geminiConfigured: false,
    geminiKeyHint: "",
    geminiModel: normalizeGeminiModelId(env?.DEFAULT_GEMINI_MODEL || "gemini-2.5-pro"),
    imageProvider: "gemini",
    geminiImageModel: normalizeGeminiModelId(env?.DEFAULT_GEMINI_IMAGE_MODEL || DEFAULT_GEMINI_IMAGE_MODEL),
    serverOpenaiFallback: false,
    openaiConfigured: false,
    openaiKeyHint: "",
    openaiImageModel: env?.DEFAULT_OPENAI_IMAGE_MODEL || DEFAULT_OPENAI_IMAGE_MODEL,
  };
}

async function ensureD1Ready(db) {
  if (!db || schemaInitialized) return;
  await db.batch([
    db.prepare(
      `CREATE TABLE IF NOT EXISTS characters (id TEXT PRIMARY KEY, owner_token TEXT NOT NULL, data_json TEXT NOT NULL, updated_at TEXT NOT NULL)`
    ),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_characters_owner ON characters(owner_token)`),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS posts (id TEXT PRIMARY KEY, owner_token TEXT NOT NULL, character_id TEXT NOT NULL, data_json TEXT NOT NULL, created_at TEXT NOT NULL)`
    ),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_posts_owner ON posts(owner_token, created_at DESC)`),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS revisions (id TEXT PRIMARY KEY, owner_token TEXT NOT NULL, character_id TEXT NOT NULL, data_json TEXT NOT NULL, created_at TEXT NOT NULL)`
    ),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_revisions_owner ON revisions(owner_token, created_at DESC)`),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS shared_patterns (id TEXT PRIMARY KEY, owner_token TEXT NOT NULL, target_type TEXT NOT NULL, first_line_key TEXT NOT NULL, data_json TEXT NOT NULL, use_count INTEGER NOT NULL DEFAULT 1, last_used_at TEXT NOT NULL)`
    ),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_patterns_type ON shared_patterns(target_type, last_used_at DESC)`),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS generations (id TEXT PRIMARY KEY, owner_token TEXT NOT NULL, character_id TEXT NOT NULL, data_json TEXT NOT NULL, created_at TEXT NOT NULL)`
    ),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_generations_owner ON generations(owner_token, created_at DESC)`),
  ]);

  const countRow = await db.prepare(`SELECT COUNT(*) AS cnt FROM shared_patterns`).first();
  if (!countRow || Number(countRow.cnt) === 0) {
    const stmts = [];
    for (const pat of SEED_BUNDLE.starterPatterns) {
      stmts.push(
        db
          .prepare(
            `INSERT OR IGNORE INTO shared_patterns (id, owner_token, target_type, first_line_key, data_json, use_count, last_used_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)`
          )
          .bind(
            pat.id,
            "public_seed",
            pat.targetType,
            normalizePatternKey(pat.firstLine || pat.title),
            JSON.stringify(pat),
            pat.useCount || 1,
            pat.lastUsedAt || new Date().toISOString()
          )
      );
    }
    for (const rev of SEED_BUNDLE.starterRevisions) {
      stmts.push(
        db
          .prepare(
            `INSERT OR IGNORE INTO revisions (id, owner_token, character_id, data_json, created_at) VALUES (?1, ?2, ?3, ?4, ?5)`
          )
          .bind(rev.id, "public_seed", "", JSON.stringify(rev), rev.createdAt || new Date().toISOString())
      );
    }
    if (stmts.length) await db.batch(stmts);
  }
  schemaInitialized = true;
}

async function listCharacters(db, ownerToken) {
  if (!db) {
    const owned = memFallback.characters.filter((c) => c.ownerToken === ownerToken);
    return owned.length ? owned : SEED_BUNDLE.starterCharacters;
  }
  const rows = await db
    .prepare(`SELECT data_json FROM characters WHERE owner_token = ?1 ORDER BY updated_at ASC`)
    .bind(ownerToken)
    .all();
  const parsed = (rows.results || []).map((r) => JSON.parse(r.data_json));
  return parsed.length ? parsed : SEED_BUNDLE.starterCharacters;
}

async function listPosts(db, ownerToken) {
  if (!db) return memFallback.posts.filter((p) => p.ownerToken === ownerToken);
  const rows = await db
    .prepare(`SELECT data_json FROM posts WHERE owner_token = ?1 ORDER BY created_at DESC LIMIT 200`)
    .bind(ownerToken)
    .all();
  return (rows.results || []).map((r) => JSON.parse(r.data_json));
}

async function listRevisions(db, ownerToken) {
  if (!db) {
    return memFallback.revisions.filter((r) => r.ownerToken === ownerToken || r.ownerToken === "public_seed");
  }
  const rows = await db
    .prepare(
      `SELECT data_json FROM revisions WHERE owner_token = ?1 OR owner_token = 'public_seed' ORDER BY created_at DESC LIMIT 200`
    )
    .bind(ownerToken)
    .all();
  return (rows.results || []).map((r) => JSON.parse(r.data_json));
}

async function listSharedPatterns(db) {
  if (!db) return memFallback.sharedPatterns;
  const rows = await db
    .prepare(`SELECT data_json FROM shared_patterns ORDER BY last_used_at DESC LIMIT 300`)
    .all();
  return (rows.results || []).map((r) => JSON.parse(r.data_json));
}

async function listGenerations(db, ownerToken) {
  if (!db) return memFallback.generations.filter((g) => g.ownerToken === ownerToken).slice(0, 50);
  const rows = await db
    .prepare(`SELECT data_json FROM generations WHERE owner_token = ?1 ORDER BY created_at DESC LIMIT 50`)
    .bind(ownerToken)
    .all();
  return (rows.results || []).map((r) => JSON.parse(r.data_json));
}

async function ingestPatternsD1(db, ownerToken, candidates = [], options = {}) {
  const defaultTargetType = options.targetType === "article" ? "article" : "post";
  const defaultRouteId = options.routeId || "attention";
  const sourceNote = options.sourceNote || "生成時に自動ストック";
  const usedIds = Array.isArray(options.selectedPatternIds) ? options.selectedPatternIds : [];
  const fallbackDrafts = Array.isArray(options.generatedDrafts) ? options.generatedDrafts : [];
  const now = new Date().toISOString();

  const current = await listSharedPatterns(db);
  const created = [];
  const updated = [];

  for (const id of usedIds) {
    const found = current.find((p) => p.id === id);
    if (found) {
      found.useCount = (Number(found.useCount) || 1) + 1;
      found.lastUsedAt = now;
      if (db) {
        await db
          .prepare(`UPDATE shared_patterns SET data_json = ?1, use_count = ?2, last_used_at = ?3 WHERE id = ?4`)
          .bind(JSON.stringify(found), found.useCount, now, found.id)
          .run();
      }
    }
  }

  for (let idx = 0; idx < candidates.length; idx += 1) {
    const raw = candidates[idx];
    if (!raw || typeof raw !== "object") continue;
    const fallbackBody = String(fallbackDrafts[idx] || fallbackDrafts[0] || "").trim();
    const samplePost = String(raw.samplePost || fallbackBody || raw.template || "").trim();
    const firstLine = String(
      raw.firstLine || extractFirstHeadingOrLine(samplePost || raw.template || raw.title || "")
    ).trim();
    const structure = String(raw.structure || "").trim();
    const template = String(raw.template || samplePost).trim();
    const title = String(raw.title || firstLine.slice(0, 24)).trim();

    if (!firstLine || (!samplePost && !template && !structure)) continue;

    const targetType = raw.targetType === "article" ? "article" : defaultTargetType;
    const key = normalizePatternKey(firstLine);
    const existing = current.find(
      (p) => p.targetType === targetType && normalizePatternKey(p.firstLine || p.title) === key
    );

    if (existing) {
      existing.useCount = (Number(existing.useCount) || 1) + 1;
      existing.lastUsedAt = now;
      if (db) {
        await db
          .prepare(`UPDATE shared_patterns SET data_json = ?1, use_count = ?2, last_used_at = ?3 WHERE id = ?4`)
          .bind(JSON.stringify(existing), existing.useCount, now, existing.id)
          .run();
      }
      updated.push(existing);
    } else {
      const fresh = {
        id: `pat_${crypto.randomUUID().slice(0, 8)}`,
        ownerToken,
        targetType,
        firstLine,
        samplePost,
        title,
        routeId: String(raw.routeId || defaultRouteId).trim(),
        hookFormula: String(raw.hookFormula || "").trim(),
        rhythmRule: String(raw.rhythmRule || "1行目断言・2〜3行ごとに空行でテンポを作る").trim(),
        structure,
        whyItWorked: String(raw.whyItWorked || "").trim(),
        template,
        sourceNote,
        useCount: 1,
        autoExtracted: true,
        createdAt: now,
        lastUsedAt: now,
      };
      if (db) {
        await db
          .prepare(
            `INSERT INTO shared_patterns (id, owner_token, target_type, first_line_key, data_json, use_count, last_used_at) VALUES (?1, ?2, ?3, ?4, ?5, 1, ?6)`
          )
          .bind(fresh.id, ownerToken, targetType, key, JSON.stringify(fresh), now)
          .run();
      } else {
        memFallback.sharedPatterns.unshift(fresh);
      }
      current.unshift(fresh);
      created.push(fresh);
    }
  }

  return { created, updated };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const pathname = decodeURIComponent(url.pathname);
    const method = request.method.toUpperCase();

    if (!pathname.startsWith("/api/")) {
      if (env?.ASSETS) {
        return env.ASSETS.fetch(request);
      }
      const cleanPath = pathname === "/" ? "/index.html" : pathname;
      const staticEntry = STATIC_FILES[cleanPath];
      if (staticEntry) {
        return new Response(staticEntry.body, {
          status: 200,
          headers: {
            "Content-Type": staticEntry.contentType,
            "Cache-Control": "no-cache",
          },
        });
      }
      return new Response("Not found", { status: 404 });
    }

    const db = env?.DB || null;
    const ctx = getContext(request, env);

    try {
      await ensureD1Ready(db);

      if (method === "GET" && pathname === "/api/bootstrap") {
        const [characters, posts, revisions, sharedPatterns, generations] = await Promise.all([
          listCharacters(db, ctx.ownerToken),
          listPosts(db, ctx.ownerToken),
          listRevisions(db, ctx.ownerToken),
          listSharedPatterns(db),
          listGenerations(db, ctx.ownerToken),
        ]);
        return jsonResponse({
          config: buildPublicConfig(env),
          knowledge: PUBLIC_KNOWLEDGE_VIEW,
          data: { characters, posts, revisions, sharedPatterns, generations },
        });
      }

      if (!ctx.passcodeOk) {
        return jsonResponse(
          {
            error:
              "招待合言葉（アクセスコード）が一致しません。画面右上の「APIキー設定」から正しい合言葉を入力してください。",
          },
          401
        );
      }

      // 公開サーバー側には誰のAPIキーも保存しない（常にブラウザ内保存のみ）
      if (method === "POST" && pathname === "/api/settings") {
        return jsonResponse({ ok: true, config: buildPublicConfig(env) });
      }

      // キャラクター保存・編集（初期サンプル編集時は自動的にその人の専用キャラとして保存）
      if (method === "POST" && pathname === "/api/characters") {
        const body = await request.json();
        const now = new Date().toISOString();
        const isStarterId = String(body.id || "").startsWith("char_starter_");
        const id = body.id && !isStarterId ? String(body.id) : `char_${crypto.randomUUID().slice(0, 8)}`;

        const character = {
          id,
          ownerToken: ctx.ownerToken,
          name: String(body.name || "自分のアカウント").trim(),
          handle: String(body.handle || "").trim(),
          firstPerson: String(body.firstPerson || "私").trim(),
          tone: String(body.tone || "").trim(),
          ideology: String(body.ideology || "").trim(),
          verifiedFacts: String(body.verifiedFacts || "").trim(),
          ngWords: String(body.ngWords || "").trim(),
          fixedRules: String(body.fixedRules || "").trim(),
          sampleWriting: String(body.sampleWriting || "").trim(),
          imageStyleRule: String(
            body.imageStyleRule ||
              "手書きノートまとめ（グラレコ風／白罫線ノート・手書き風マーカー・蛍光ペン・フロー図・赤チェック）。スマホで見やすい余白とコントラスト。不要な章番号を入れない。"
          ).trim(),
          createdAt: now,
          updatedAt: now,
        };

        if (db) {
          await db
            .prepare(
              `INSERT INTO characters (id, owner_token, data_json, updated_at) VALUES (?1, ?2, ?3, ?4)
               ON CONFLICT(id) DO UPDATE SET data_json = excluded.data_json, updated_at = excluded.updated_at WHERE characters.owner_token = ?2`
            )
            .bind(character.id, ctx.ownerToken, JSON.stringify(character), now)
            .run();
        } else {
          const idx = memFallback.characters.findIndex((c) => c.id === character.id && c.ownerToken === ctx.ownerToken);
          if (idx >= 0) memFallback.characters[idx] = character;
          else memFallback.characters.push(character);
        }

        return jsonResponse({ character, characters: await listCharacters(db, ctx.ownerToken) });
      }

      if (method === "DELETE" && pathname.startsWith("/api/characters/")) {
        const id = pathname.slice("/api/characters/".length);
        if (db) {
          await db.prepare(`DELETE FROM characters WHERE id = ?1 AND owner_token = ?2`).bind(id, ctx.ownerToken).run();
        } else {
          memFallback.characters = memFallback.characters.filter(
            (c) => !(c.id === id && c.ownerToken === ctx.ownerToken)
          );
        }
        return jsonResponse({ ok: true, characters: await listCharacters(db, ctx.ownerToken) });
      }

      // 投稿・記事ストック CRUD
      if (method === "POST" && pathname === "/api/posts") {
        const body = await request.json();
        const content = String(body.content || "").trim();
        if (!content) return jsonResponse({ error: "本文を入力してください。" }, 400);
        const mediaType = body.mediaType === "article" ? "article" : "post";
        const subType = String(body.subType || body.category || (mediaType === "article" ? "𝕏記事" : "短文ポスト")).trim();
        const now = new Date().toISOString();
        const post = {
          id: `post_${crypto.randomUUID().slice(0, 8)}`,
          ownerToken: ctx.ownerToken,
          characterId: String(body.characterId || ""),
          mediaType,
          subType,
          outcome: ["buzz", "flop", "normal", "draft"].includes(body.outcome) ? body.outcome : "normal",
          category: subType,
          title: String(body.title || extractFirstHeadingOrLine(content)).trim(),
          content,
          impressions: Number(body.impressions) || 0,
          likes: Number(body.likes) || 0,
          bookmarks: Number(body.bookmarks) || 0,
          memo: String(body.memo || "").trim(),
          createdAt: now,
        };
        if (db) {
          await db
            .prepare(`INSERT INTO posts (id, owner_token, character_id, data_json, created_at) VALUES (?1, ?2, ?3, ?4, ?5)`)
            .bind(post.id, ctx.ownerToken, post.characterId, JSON.stringify(post), now)
            .run();
        } else {
          memFallback.posts.unshift(post);
        }
        return jsonResponse({ post, posts: await listPosts(db, ctx.ownerToken) }, 201);
      }

      if (method === "PUT" && pathname.startsWith("/api/posts/")) {
        const id = pathname.slice("/api/posts/".length);
        const body = await request.json();
        const currentPosts = await listPosts(db, ctx.ownerToken);
        const target = currentPosts.find((p) => p.id === id);
        if (!target) return jsonResponse({ error: "対象の投稿・記事が見つかりません。" }, 404);
        if (body.mediaType === "article" || body.mediaType === "post") target.mediaType = body.mediaType;
        if (typeof body.subType === "string" && body.subType.trim()) {
          target.subType = body.subType.trim();
          target.category = target.subType;
        }
        if (["buzz", "flop", "normal", "draft"].includes(body.outcome)) target.outcome = body.outcome;
        if (typeof body.content === "string" && body.content.trim()) {
          target.content = body.content.trim();
          target.title = extractFirstHeadingOrLine(target.content);
        }
        if (body.impressions !== undefined) target.impressions = Number(body.impressions) || 0;
        if (typeof body.memo === "string") target.memo = body.memo.trim();
        target.updatedAt = new Date().toISOString();

        if (db) {
          await db
            .prepare(`UPDATE posts SET data_json = ?1 WHERE id = ?2 AND owner_token = ?3`)
            .bind(JSON.stringify(target), id, ctx.ownerToken)
            .run();
        }
        return jsonResponse({ post: target, posts: await listPosts(db, ctx.ownerToken) });
      }

      if (method === "DELETE" && pathname.startsWith("/api/posts/")) {
        const id = pathname.slice("/api/posts/".length);
        if (db) {
          await db.prepare(`DELETE FROM posts WHERE id = ?1 AND owner_token = ?2`).bind(id, ctx.ownerToken).run();
        } else {
          memFallback.posts = memFallback.posts.filter((p) => !(p.id === id && p.ownerToken === ctx.ownerToken));
        }
        return jsonResponse({ ok: true, posts: await listPosts(db, ctx.ownerToken) });
      }

      // 学習メモ CRUD
      if (method === "POST" && pathname === "/api/revisions") {
        const body = await request.json();
        const after = String(body.after || "").trim();
        if (!after) return jsonResponse({ error: "覚えておきたいルール・修正後の表現を入力してください。" }, 400);
        const before = String(body.before || "").trim();
        const now = new Date().toISOString();
        const rev = {
          id: `rev_${crypto.randomUUID().slice(0, 8)}`,
          ownerToken: ctx.ownerToken,
          characterId: String(body.characterId || ""),
          memoType: String(body.memoType || (before ? "修正履歴" : "執筆ルール")).trim(),
          targetScope: String(body.targetScope || "共通").trim(),
          title: String(body.title || extractFirstHeadingOrLine(after)).trim(),
          before,
          after,
          reason: String(body.reason || "").trim(),
          tags: [],
          createdAt: now,
        };
        if (db) {
          await db
            .prepare(`INSERT INTO revisions (id, owner_token, character_id, data_json, created_at) VALUES (?1, ?2, ?3, ?4, ?5)`)
            .bind(rev.id, ctx.ownerToken, rev.characterId, JSON.stringify(rev), now)
            .run();
        } else {
          memFallback.revisions.unshift(rev);
        }
        return jsonResponse({ revision: rev, revisions: await listRevisions(db, ctx.ownerToken) }, 201);
      }

      if (method === "DELETE" && pathname.startsWith("/api/revisions/")) {
        const id = pathname.slice("/api/revisions/".length);
        if (db) {
          await db.prepare(`DELETE FROM revisions WHERE id = ?1 AND owner_token = ?2`).bind(id, ctx.ownerToken).run();
        } else {
          memFallback.revisions = memFallback.revisions.filter(
            (r) => !(r.id === id && r.ownerToken === ctx.ownerToken)
          );
        }
        return jsonResponse({ ok: true, revisions: await listRevisions(db, ctx.ownerToken) });
      }

      if (method === "POST" && pathname === "/api/generations") {
        const body = await request.json();
        const now = new Date().toISOString();
        const generation = {
          id: `gen_${crypto.randomUUID().slice(0, 8)}`,
          ownerToken: ctx.ownerToken,
          createdAt: now,
          mode: body.mode === "article" ? "article" : "post",
          mediaType: body.mode === "article" ? "article" : "post",
          subType: String(body.subType || (body.mode === "article" ? "𝕏記事" : "短文ポスト")),
          characterId: String(body.characterId || ""),
          characterName: String(body.characterName || ""),
          routeId: String(body.routeId || "attention"),
          model: "stock-open",
          inputSummary: String(body.inputSummary || "過去作から再開"),
          inputs: body.inputs || {},
          result: body.result || {},
          images: Array.isArray(body.images) ? body.images : [],
        };
        if (db) {
          await db
            .prepare(`INSERT INTO generations (id, owner_token, character_id, data_json, created_at) VALUES (?1, ?2, ?3, ?4, ?5)`)
            .bind(generation.id, ctx.ownerToken, generation.characterId, JSON.stringify(generation), now)
            .run();
        } else {
          memFallback.generations.unshift(generation);
        }
        return jsonResponse({ generation, generations: await listGenerations(db, ctx.ownerToken) }, 201);
      }

      if (method === "PUT" && pathname.startsWith("/api/generations/")) {
        const id = pathname.slice("/api/generations/".length);
        const body = await request.json();
        const gens = await listGenerations(db, ctx.ownerToken);
        const target = gens.find((g) => g.id === id);
        if (!target) return jsonResponse({ error: "対象の制作履歴が見つかりません。" }, 404);
        target.result = target.result || {};
        if (typeof body.articleMarkdown === "string") {
          target.result.articleMarkdown = body.articleMarkdown;
          target.result.mainDraft = body.articleMarkdown;
        }
        if (Array.isArray(body.drafts)) {
          target.result.drafts = body.drafts;
          if (body.drafts[0]?.content) target.result.mainDraft = body.drafts[0].content;
        }
        if (Array.isArray(body.imagePrompts)) {
          target.result.imagePrompts = body.imagePrompts;
        }
        if (typeof body.subType === "string" && body.subType.trim()) target.subType = body.subType.trim();
        target.updatedAt = new Date().toISOString();
        if (db) {
          await db
            .prepare(`UPDATE generations SET data_json = ?1 WHERE id = ?2 AND owner_token = ?3`)
            .bind(JSON.stringify(target), id, ctx.ownerToken)
            .run();
        }
        return jsonResponse({ generation: target, generations: await listGenerations(db, ctx.ownerToken) });
      }

      if (method === "DELETE" && pathname.startsWith("/api/generations/")) {
        const id = pathname.slice("/api/generations/".length);
        if (db) {
          await db.prepare(`DELETE FROM generations WHERE id = ?1 AND owner_token = ?2`).bind(id, ctx.ownerToken).run();
        } else {
          memFallback.generations = memFallback.generations.filter(
            (g) => !(g.id === id && g.ownerToken === ctx.ownerToken)
          );
        }
        return jsonResponse({ ok: true, generations: await listGenerations(db, ctx.ownerToken) });
      }

      // 骨格リスト CRUD（追加は全員で共有・削除は自分が追加したもののみ）
      if (method === "POST" && pathname === "/api/patterns") {
        const body = await request.json();
        const now = new Date().toISOString();
        const samplePost = String(body.samplePost || body.template || "").trim();
        const firstLine = String(
          body.firstLine || extractFirstHeadingOrLine(samplePost || body.hookFormula || body.title)
        ).trim();
        if (!samplePost && !body.template) {
          return jsonResponse({ error: "見本ポストまたは骨格テンプレートを入力してください。" }, 400);
        }
        const pattern = {
          id: `pat_${crypto.randomUUID().slice(0, 8)}`,
          ownerToken: ctx.ownerToken,
          targetType: body.targetType === "article" ? "article" : "post",
          firstLine,
          samplePost,
          title: String(body.title || firstLine.slice(0, 26)).trim(),
          routeId: String(body.routeId || "attention").trim(),
          hookFormula: String(body.hookFormula || "").trim(),
          rhythmRule: String(body.rhythmRule || "1行目断言・短文改行でテンポを作る").trim(),
          structure: String(body.structure || "").trim(),
          whyItWorked: String(body.whyItWorked || "").trim(),
          template: String(body.template || samplePost).trim(),
          sourceNote: "手動追加",
          useCount: 1,
          autoExtracted: false,
          createdAt: now,
          lastUsedAt: now,
        };
        if (db) {
          await db
            .prepare(
              `INSERT INTO shared_patterns (id, owner_token, target_type, first_line_key, data_json, use_count, last_used_at) VALUES (?1, ?2, ?3, ?4, ?5, 1, ?6)`
            )
            .bind(
              pattern.id,
              ctx.ownerToken,
              pattern.targetType,
              normalizePatternKey(firstLine),
              JSON.stringify(pattern),
              now
            )
            .run();
        } else {
          memFallback.sharedPatterns.unshift(pattern);
        }
        return jsonResponse({ pattern, sharedPatterns: await listSharedPatterns(db) }, 201);
      }

      if (method === "DELETE" && pathname.startsWith("/api/patterns/")) {
        const id = pathname.slice("/api/patterns/".length);
        if (db) {
          await db
            .prepare(`DELETE FROM shared_patterns WHERE id = ?1 AND owner_token = ?2`)
            .bind(id, ctx.ownerToken)
            .run();
        } else {
          memFallback.sharedPatterns = memFallback.sharedPatterns.filter(
            (p) => !(p.id === id && p.ownerToken === ctx.ownerToken)
          );
        }
        return jsonResponse({ ok: true, sharedPatterns: await listSharedPatterns(db) });
      }

      // 骨格抽出（必ず利用者本人の Gemini APIキーを使用）
      if (method === "POST" && (pathname === "/api/patterns/extract" || pathname === "/api/patterns/bulk-extract")) {
        const body = await request.json();
        const text = String(body.content || "").trim();
        if (!text) return jsonResponse({ error: "骨格を抽出したい本文を入力してください。" }, 400);
        const targetType = body.targetType === "article" ? "article" : "post";
        const aiRes = await extractPatternsBulkCore({
          apiKey: ctx.userGeminiKey,
          rawText: text,
          targetType,
          memo: String(body.memo || ""),
          model: body.geminiModel || "gemini-2.5-pro",
        });
        const list = Array.isArray(aiRes.parsed?.patterns) ? aiRes.parsed.patterns : [aiRes.parsed].filter(Boolean);
        const ingested = await ingestPatternsD1(db, ctx.ownerToken, list, {
          targetType,
          sourceNote: pathname.endsWith("bulk-extract") ? "一括インポート" : "ストックから骨格抽出",
        });
        return jsonResponse(
          {
            pattern: ingested.created[0] || ingested.updated[0] || null,
            createdCount: ingested.created.length,
            updatedCount: ingested.updated.length,
            sharedPatterns: await listSharedPatterns(db),
            model: aiRes.model,
          },
          201
        );
      }

      // プロンプト確認 & 本番生成（必ず利用者本人の Gemini APIキーを使用）
      if (method === "POST" && (pathname === "/api/generate" || pathname === "/api/preview-prompt")) {
        const body = await request.json();
        const mode = ["post", "voice", "remodel", "article"].includes(body.mode) ? body.mode : "post";
        const [characters, posts, revisions, sharedPatterns] = await Promise.all([
          listCharacters(db, ctx.ownerToken),
          listPosts(db, ctx.ownerToken),
          listRevisions(db, ctx.ownerToken),
          listSharedPatterns(db),
        ]);
        const character = characters.find((c) => c.id === body.characterId) || characters[0];
        if (!character) return jsonResponse({ error: "キャラクターが見つかりません。" }, 400);

        const selectedPatternIds = Array.isArray(body.selectedPatternIds) ? body.selectedPatternIds : [];
        const selectedSet = new Set(selectedPatternIds);
        const selectedPatterns = sharedPatterns.filter((p) => selectedSet.has(p.id));

        const queryText = [
          body.draft,
          body.topic,
          body.newTopic,
          body.referencePost,
          body.referenceArticle,
          body.transcriptText,
          body.audienceScene,
        ]
          .filter(Boolean)
          .join("\n");

        const routed = selectRoutedKnowledge(SEED_BUNDLE.knowledge, body.routeId || "attention", queryText, {
          maxTechniques: mode === "article" ? 12 : 10,
        });

        const charPosts = posts.filter((p) => p.characterId === character.id);
        const memory = {
          buzzPosts: charPosts.filter((p) => p.outcome === "buzz").slice(0, 4),
          flopPosts: charPosts.filter((p) => p.outcome === "flop").slice(0, 3),
          revisions: revisions.filter((r) => !r.characterId || r.characterId === character.id).slice(0, 14),
        };

        const promptBundle = buildGenerationPrompt({
          mode,
          character,
          memory,
          routed,
          sharedPatterns,
          selectedPatterns,
          input: body,
        });

        const meta = {
          mode,
          characterId: character.id,
          characterName: character.name,
          routeId: routed.route.id,
          routeGoal: routed.route.goal,
          batchCount: mode === "article" ? 1 : Math.min(5, Math.max(1, Number(body.batchCount) || 1)),
          selectedPatternTitles: selectedPatterns.map((p) => p.firstLine || p.title),
          memoryUsed: {
            buzzPosts: memory.buzzPosts.length,
            flopPosts: memory.flopPosts.length,
            revisions: memory.revisions.length,
          },
        };

        if (pathname === "/api/preview-prompt") {
          return jsonResponse({
            meta,
            systemInstruction: promptBundle.systemInstruction,
            userPrompt: promptBundle.userPrompt,
            promptLength: promptBundle.systemInstruction.length + promptBundle.userPrompt.length,
          });
        }

        let audioBase64 = null;
        let audioMimeType = null;
        if (body.audioDataUrl) {
          const rawUrl = String(body.audioDataUrl).trim();
          const match = /^data:([^;,]+)(?:;[^,]*)?;base64,([\s\S]+)$/i.exec(rawUrl);
          if (!match) return jsonResponse({ error: "音声データの形式が不正です。" }, 400);
          audioMimeType = match[1].trim();
          audioBase64 = match[2].replace(/\s+/g, "");
        }

        const referenceImages = Array.isArray(body.referenceImageDataUrls)
          ? body.referenceImageDataUrls.map(parseImageDataUrl).filter(Boolean).slice(0, 3)
          : [];

        const aiRes = await callGeminiCore({
          apiKey: ctx.userGeminiKey,
          systemInstruction: promptBundle.systemInstruction,
          userPrompt: promptBundle.userPrompt,
          audioBase64,
          audioMimeType,
          referenceImages,
          model: body.geminiModel || env?.DEFAULT_GEMINI_MODEL || "gemini-2.5-pro",
        });

        const rawExtracted = [];
        if (Array.isArray(aiRes.parsed?.extractedPatterns)) rawExtracted.push(...aiRes.parsed.extractedPatterns);
        else if (aiRes.parsed?.extractedPattern) rawExtracted.push(aiRes.parsed.extractedPattern);

        const generatedBodies =
          mode === "article"
            ? [aiRes.parsed?.articleMarkdown || aiRes.parsed?.mainDraft || ""]
            : Array.isArray(aiRes.parsed?.drafts) && aiRes.parsed.drafts.length
              ? aiRes.parsed.drafts.map((d) => d.content || "").filter(Boolean)
              : [aiRes.parsed?.mainDraft || ""].filter(Boolean);

        const ingested = await ingestPatternsD1(db, ctx.ownerToken, rawExtracted, {
          targetType: mode === "article" ? "article" : "post",
          routeId: routed.route.id,
          selectedPatternIds,
          generatedDrafts: generatedBodies,
          sourceNote: "生成時に自動保存",
        });

        const now = new Date().toISOString();
        const generation = {
          id: `gen_${crypto.randomUUID().slice(0, 8)}`,
          ownerToken: ctx.ownerToken,
          createdAt: now,
          mode,
          mediaType: mode === "article" ? "article" : "post",
          subType: String(body.subType || (mode === "article" ? "𝕏記事" : "短文ポスト")),
          characterId: character.id,
          characterName: character.name,
          routeId: routed.route.id,
          model: aiRes.model,
          inputSummary: queryText.slice(0, 140) || (audioBase64 ? "音声からの作成" : mode),
          inputs: {
            draft: body.draft || "",
            topic: body.topic || "",
            newTopic: body.newTopic || "",
            referencePost: body.referencePost || "",
            referenceArticle: body.referenceArticle || "",
            audienceScene: body.audienceScene || "",
            cta: body.cta || "",
            constraints: body.constraints || "",
            extraFacts: body.extraFacts || "",
            imageCount: body.imageCount || 3,
            includeDerivativePosts: body.includeDerivativePosts !== false,
          },
          result: aiRes.parsed,
          autoSavedPatterns: ingested.created.map((p) => p.firstLine || p.title),
          images: [],
        };

        if (db) {
          await db
            .prepare(`INSERT INTO generations (id, owner_token, character_id, data_json, created_at) VALUES (?1, ?2, ?3, ?4, ?5)`)
            .bind(generation.id, ctx.ownerToken, character.id, JSON.stringify(generation), now)
            .run();
        } else {
          memFallback.generations.unshift(generation);
        }

        return jsonResponse({
          generation,
          meta,
          autoSavedPatterns: ingested.created,
          updatedPatternsCount: ingested.updated.length,
          sharedPatterns: await listSharedPatterns(db),
          generations: await listGenerations(db, ctx.ownerToken),
          model: aiRes.model,
          usage: aiRes.usage,
        });
      }

      // 記事用図解生成（必ず利用者本人の Gemini または OpenAI APIキーを使用 ＋ 参考画像模倣・再生成指定・履歴保存対応）
      if (method === "POST" && pathname === "/api/images/generate") {
        const body = await request.json();
        const prompt = String(body.prompt || "").trim();
        if (!prompt) return jsonResponse({ error: "画像プロンプトを入力してください。" }, 400);

        const referenceImages = Array.isArray(body.referenceImageDataUrls)
          ? body.referenceImageDataUrls.map(parseImageDataUrl).filter(Boolean).slice(0, 3)
          : [];
        const regenInstruction = String(body.regenInstruction || "").trim();

        const provider = String(body.provider || "gemini").toLowerCase();
        const out =
          provider === "openai"
            ? await generateOpenAIImageCore({
                apiKey: ctx.userOpenaiKey,
                prompt,
                regenInstruction,
                referenceImages,
                size: body.size || "1536x1024",
                quality: body.quality || "medium",
                model: body.imageModel || DEFAULT_OPENAI_IMAGE_MODEL,
              })
            : await generateGeminiImageCore({
                apiKey: ctx.userGeminiKey,
                prompt,
                regenInstruction,
                referenceImages,
                size: body.size || "1536x1024",
                model: body.imageModel || DEFAULT_GEMINI_IMAGE_MODEL,
              });

        const enriched = {
          id: out.id,
          provider: out.provider,
          model: out.model,
          size: out.size,
          filename: out.filename,
          imageUrl: out.dataUrl,
          slot: body.slot || "",
          role: body.role || "",
          prompt,
          regenInstruction,
          createdAt: out.createdAt,
        };

        if (body.generationId) {
          const gens = await listGenerations(db, ctx.ownerToken);
          const gen = gens.find((g) => g.id === body.generationId);
          if (gen) {
            gen.images = Array.isArray(gen.images) ? gen.images : [];
            gen.images.push(enriched);
            if (db) {
              await db
                .prepare(`UPDATE generations SET data_json = ?1 WHERE id = ?2 AND owner_token = ?3`)
                .bind(JSON.stringify(gen), gen.id, ctx.ownerToken)
                .run();
            }
          }
        }

        return jsonResponse(
          {
            image: enriched,
            generations: await listGenerations(db, ctx.ownerToken),
          },
          201
        );
      }

      return jsonResponse({ error: "Not found" }, 404);
    } catch (err) {
      return jsonResponse({ error: err?.message || "エラーが発生しました。" }, 500);
    }
  },
};
