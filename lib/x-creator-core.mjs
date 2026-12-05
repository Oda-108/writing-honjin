/**
 * X発信者特化コアロジック（ブラウザ / Node / Cloudflare Workers 共通利用可能な純粋モジュール）
 * 1. スマホTL「さらに表示（折り返し位置）」シミュレータ
 * 2. 投稿前・安全＆AI臭1秒スコアリング信号機 + 外部URLリプ欄分離
 * 3. 人間の手直し差分からの修正タグ・恒久ルール案の自動抽出（判断基準 R4・R5）
 * 4. XアナリティクスCSVからの「Sランク勝ち骨格」自動スコアリング抽出
 */

/**
 * X文字ウェイト計算（半角ASCII=1, 全角・絵文字=2、URLは23文字=23ウェイト近似）
 */
export function calcXWeightedLength(text = "") {
  const s = String(text || "");
  const withoutUrls = s.replace(/https?:\/\/\S+/gi, "x".repeat(23));
  let weight = 0;
  for (const ch of withoutUrls) {
    const code = ch.codePointAt(0) || 0;
    weight += code <= 0x00ff ? 1 : 2;
  }
  return {
    weight,
    xCharsApprox: Math.ceil(weight / 2),
  };
}

/**
 * Xスマホタイムラインでの「さらに表示」折り返し位置を算出
 * 目安: 5行超過 または 累計280ウェイト(全角140字相当)超過で「…さらに表示」に折りたたまれる
 */
export function computeXTimelineFold(text = "") {
  const raw = String(text || "").replace(/\r\n/g, "\n");
  if (!raw.trim()) {
    return {
      willFold: false,
      visiblePart: "",
      hiddenPart: "",
      firstLine: "",
      totalLines: 0,
      xCharsApprox: 0,
    };
  }

  const lines = raw.split("\n");
  const firstLine = (lines.find((l) => l.trim().length > 0) || "").trim();
  const { xCharsApprox } = calcXWeightedLength(raw);

  const MAX_VISIBLE_LINES = 5;
  const MAX_VISIBLE_WEIGHT = 280;

  let accWeight = 0;
  let visibleChars = 0;
  let folded = false;

  for (let lineIdx = 0; lineIdx < lines.length; lineIdx += 1) {
    if (lineIdx >= MAX_VISIBLE_LINES) {
      folded = true;
      break;
    }
    const line = lines[lineIdx];
    for (const ch of line) {
      const w = (ch.codePointAt(0) || 0) <= 0x00ff ? 1 : 2;
      if (accWeight + w > MAX_VISIBLE_WEIGHT) {
        folded = true;
        break;
      }
      accWeight += w;
      visibleChars += ch.length;
    }
    if (folded) break;
    if (lineIdx < lines.length - 1) {
      if (lineIdx + 1 >= MAX_VISIBLE_LINES) {
        // 次の行が存在するなら5行目末尾で折り返し
        folded = true;
        break;
      }
      visibleChars += 1; // '\n'
      accWeight += 2;
    }
  }

  const visiblePart = folded ? raw.slice(0, visibleChars).trimEnd() : raw;
  const hiddenPart = folded ? raw.slice(visibleChars).replace(/^\n+/, "") : "";

  return {
    willFold: folded && hiddenPart.trim().length > 0,
    visiblePart,
    hiddenPart,
    firstLine,
    totalLines: lines.length,
    xCharsApprox,
  };
}

const FIRST_LINE_HEDGE_RE = /(?:と思(?:う|います)|かもしれ(?:ない|ません)|ではないでしょうか|な気が(?:する|します)|かもしれん)/;
const AI_SMELL_WORDS = ["フィルタリング", "最適化", "ターゲット層", "シナジー", "パラダイム", "ソリューション"];

/**
 * 140字 / 5行の「…さらに表示」折り返し地点が、読者の指を止めて続きを開かせる切れ目になっているかを0〜100%で採点
 */
export function evaluateFoldCliffhanger(fold = {}, rawText = "") {
  const raw = String(rawText || "").replace(/\r\n/g, "\n").trim();
  if (!raw) {
    return {
      hasFold: false,
      pct: 0,
      label: "140字引き",
      status: "neutral",
      note: "",
    };
  }

  if (!fold.willFold) {
    const lines = raw.split("\n").map((l) => l.trim()).filter(Boolean);
    const lastLine = lines[lines.length - 1] || "";
    let shortPct = 84;
    if (FIRST_LINE_HEDGE_RE.test(lastLine)) shortPct -= 22;
    if (/[？?！!]$|(?:だ|る|ない|いい|しろ|してみて|してみてほしい|見てほしい|残しておく)。?$/.test(lastLine)) shortPct += 8;
    if (raw.length >= 45 && raw.length <= 138) shortPct += 4;
    shortPct = Math.max(35, Math.min(97, Math.round(shortPct)));
    return {
      hasFold: false,
      pct: shortPct,
      label: "短文キレ・余韻",
      status: shortPct >= 78 ? "excellent" : "good",
      note: "140字以内で折り畳まれず全文が一目で読める構成です",
    };
  }

  const visTrim = String(fold.visiblePart || "").trimEnd();
  const lastChar = visTrim.slice(-1);
  const tail28 = visTrim.slice(-28);
  const openQuotes = (visTrim.match(/[「『]/g) || []).length;
  const closeQuotes = (visTrim.match(/[」』]/g) || []).length;
  const endsSentenceClosed = /[。！？!?」』）)]$/.test(visTrim);
  const hasOpenLoopCue =
    /(?:実は|理由は|ただ、?|でも、?|しかし|問題は|結論から言うと|一番の沼|一番もったいない|多くの人が|真逆の|答えは|共通点は|決定的な差|これ、|なぜなら|次の\d|ここを間違)/.test(
      tail28
    );

  // 1. カギ括弧のセリフ途中で切れている（超強力）
  if (openQuotes > closeQuotes) {
    return {
      hasFold: true,
      pct: 96,
      label: "140字「さらに表示」引き",
      status: "excellent",
      note: "セリフ（「…」）の途中で折り返しており、続きを開かずにいられない強い引きです",
    };
  }

  // 2. 文の途中（助詞・読点・接続助詞・単語途中）で切れている
  if (!endsSentenceClosed) {
    const endsParticleOrComma =
      /[をはがにでともへのや、，・…〜ー]$|(?:から|まで|のに|けど|ても|たら|れば|ながら|つつ)$/.test(visTrim);
    const pct = endsParticleOrComma ? 95 : 91;
    return {
      hasFold: true,
      pct,
      label: "140字「さらに表示」引き",
      status: "excellent",
      note: endsParticleOrComma
        ? `「…${visTrim.slice(-10)}」と文途中の絶妙な位置で切れており、「さらに表示」が高確率で押されます`
        : `「…${visTrim.slice(-10)}」と文の途中で折り返しており、自然に続きへ視線が誘導されます`,
    };
  }

  // 3. 疑問符・コロン、または直前に未完の引きワードがある
  if (/[？?：:]$/.test(lastChar) || hasOpenLoopCue) {
    return {
      hasFold: true,
      pct: /[？?：:]$/.test(lastChar) ? 89 : 84,
      label: "140字「さらに表示」引き",
      status: "good",
      note: "折り返し直前に問いかけ・反転の引きがあり、続きへの興味が残っています",
    };
  }

  // 4. 折り返し手前で「。」で綺麗に完結してしまっている（離脱リスク）
  return {
    hasFold: true,
    pct: 54,
    label: "140字「さらに表示」引き",
    status: "weak",
    note: "140字手前で話が一度完結しています。折り返し直前を『実は〜、』や文途中切れにすると展開率が上がります",
  };
}

function extractDomainTermsFromProfile(text = "") {
  const src = String(text || "");
  if (!src) return [];
  const matches = src.match(/[一-龥々]{2,7}|[ァ-ヶー]{2,10}|[A-Za-z0-9]{2,12}/g) || [];
  const stop = new Set(["これ", "それ", "ため", "こと", "もの", "よう", "指定なし", "捏造禁止", "キャラクター", "アカウント", "ポスト"]);
  return [...new Set(matches.filter((w) => !stop.has(w)))].slice(0, 40);
}

/**
 * 界隈・市場マッチ度を0〜100%で採点（キャラ思想・導線ゴール・蓄積勝ち語彙・X界隈の反応4軸との噛み合い）
 */
export function evaluateMarketMatch(rawText = "", { character = {}, marketKeywords = [], kind = "post" } = {}) {
  const raw = String(rawText || "").replace(/\r\n/g, "\n").trim();
  if (!raw) {
    return { pct: 0, matchedTerms: [], note: "" };
  }

  const profileTerms = extractDomainTermsFromProfile(
    [
      character?.ideology || "",
      character?.dmOfferGoal || "",
      character?.bio || "",
      character?.verifiedFacts || "",
      ...(Array.isArray(marketKeywords) ? marketKeywords : []),
    ].join(" ")
  );

  const matchedProfileTerms = profileTerms.filter((term) => term.length >= 2 && raw.includes(term));

  // X発信・マーケティング・ビジネス界隈で反応が取れる4つの市場心理シグナル
  const painHits =
    raw.match(
      /悩み|詰ま|遠回り|沼|売れな|伸びな|疲|不安|止ま|迷|下書き|比較|消耗|ゼロ|反応|インプ|フォロワー|時間がない|続かない|失敗|営業|集客|単価|成約|相談|イライラ|もったいない/g
    ) || [];
  const contrastHits =
    raw.match(/実は|逆|勘違い|思い込|じゃない|と違う|ではなく|捨て|やめ|不要|なくても|のに|より先に|順番|本当は/g) || [];
  const mechanismHits =
    raw.match(
      /具体|手順|順番|仕組み|導線|固定ポスト|プロフ|1場面|言語化|一言|ステップ|理由|なぜなら|変える|置く|絞る|書く|作る|DM|LINE|オファー|コンセプト|フック|1行目|リプ|記事|スレッド/g
    ) || [];
  const benefitHits =
    raw.match(/売れる|届く|変わる|増える|入る|短縮|安定|再現|保存|高単価|成約率|\d+万|\d+%|\d+倍|\d+分|\d+件/g) || [];

  let pct = 52;
  if (painHits.length > 0) pct += Math.min(14, 8 + painHits.length * 2);
  if (contrastHits.length > 0) pct += Math.min(12, 7 + contrastHits.length * 2);
  if (mechanismHits.length > 0) pct += Math.min(13, 7 + mechanismHits.length * 2);
  if (benefitHits.length > 0) pct += Math.min(8, 4 + benefitHits.length * 2);
  if (matchedProfileTerms.length > 0) pct += Math.min(12, matchedProfileTerms.length * 3);

  // 極端に短い抽象ポエム（「今日も頑張ろう」系）は市場マッチ度を下げる
  if (painHits.length === 0 && mechanismHits.length === 0 && matchedProfileTerms.length === 0) {
    pct = Math.min(pct, 44);
  }
  if (kind === "article" && raw.length >= 800) {
    pct += 4;
  }

  pct = Math.max(32, Math.min(98, Math.round(pct)));

  const topMatched = [...new Set([...matchedProfileTerms.slice(0, 3), ...mechanismHits.slice(0, 2)])].slice(0, 3);
  let note = "";
  if (pct >= 85) {
    note = topMatched.length
      ? `界隈の悩み×反転×解決導線が強く噛み合っています（軸: ${topMatched.join("・")}）`
      : "界隈読者の痛みと解決の順番が明確で、プロフ遷移・保存を狙える内容です";
  } else if (pct >= 70) {
    const missing = !painHits.length
      ? "読者が日常で詰まる具体場面"
      : !contrastHits.length
        ? "常識との対比（〜は逆）"
        : "今日試せる具体手順ワード";
    note = `市場テーマと合致しています（＋「${missing}」を1つ足すとさらに刺さります）`;
  } else {
    note = "抽象的な表現が多めです。界隈の読者が抱える具体的な悩み場面や導線ワードを入れると反応率が上がります";
  }

  return {
    pct,
    matchedTerms: topMatched,
    note,
  };
}

/**
 * 投稿前・安全＆4軸パーセンテージ診断（1行目フック% / 140字さらに表示引き% / 界隈・市場マッチ% / 人間味・AI臭ゼロ%）
 */
export function evaluatePostSafetyAndAiSmell(
  text = "",
  { character = {}, kind = "post", marketKeywords = [] } = {}
) {
  const raw = String(text || "").replace(/\r\n/g, "\n").trim();
  if (!raw) {
    return {
      level: "neutral",
      score: 100,
      summary: "原稿を入力すると1行目フック・140字引き・市場マッチ度・AI臭を％診断します",
      issues: [],
      extractedUrls: [],
      metrics: {
        hookPct: 0,
        foldPullPct: 0,
        foldPullLabel: "140字引き",
        foldPullStatus: "neutral",
        foldPullNote: "",
        marketMatchPct: 0,
        marketMatchNote: "",
        humanPct: 0,
      },
    };
  }

  const issues = [];
  let humanPct = 98;
  let safetyPenalty = 0;

  const nonEmptyLines = raw.split("\n").map((l) => l.trim()).filter(Boolean);
  const firstLine = nonEmptyLines[0] || "";

  // 1行目フック力（%）算出
  let hookPct = 76;
  if (FIRST_LINE_HEDGE_RE.test(firstLine)) {
    hookPct -= 30;
    safetyPenalty += 16;
    issues.push({
      severity: "yellow",
      code: "first_line_hedge",
      label: "1行目に弱い語尾（〜と思う／〜かも）があります。断言に変えると指止め率が上がります",
    });
  } else if (/(?:だ。?$|る。?$|ない。?$|しろ|結論|断言|実は|正直|[！!？?]$)/.test(firstLine)) {
    hookPct += 10;
  }
  if (/\d+|「.+?」|実は|逆|勘違い|もったいない|共通点|理由|罠|差/.test(firstLine)) {
    hookPct += 9;
  }
  if (firstLine.length >= 15 && firstLine.length <= 44) {
    hookPct += 4;
  } else if (firstLine.length < 8 || firstLine.length > 62) {
    hookPct -= 8;
  }
  hookPct = Math.max(25, Math.min(98, Math.round(hookPct)));

  // 2. AIダッシュ（—— / ――）検査
  if (/——|――|──|--/.test(raw)) {
    humanPct -= 32;
    safetyPenalty += 22;
    issues.push({
      severity: "red",
      code: "ai_dash",
      label: "AI特有のダッシュ記号（——）が含まれています",
    });
  }

  // 3. 三連箇条書き・AI構文検査
  const bulletLines = raw.split("\n").filter((l) => /^\s*(?:[・･•\-*]|①|②|③|④|1\.|2\.|3\.)/.test(l));
  if (bulletLines.length >= 4 && kind !== "article") {
    humanPct -= 18;
    safetyPenalty += 10;
    issues.push({
      severity: "yellow",
      code: "bullet_stack",
      label: `箇条書きが${bulletLines.length}行連続しています。会話の呼吸を挟むとAI臭が消えます`,
    });
  }

  // 4. 裏側用語・キャラNGワード検査
  const charNgRaw = String(character?.ngWords || character?.forbiddenWords || "");
  const charNgList = charNgRaw
    .split(/[,、\n/／]+/)
    .map((x) => x.replace(/（.*?）/g, "").trim())
    .filter((x) => x.length >= 2 && !x.includes("捏造") && !x.includes("表現"));
  const hitAiWords = AI_SMELL_WORDS.filter((w) => raw.includes(w));
  const hitCharNg = charNgList.filter((w) => raw.includes(w));
  if (hitCharNg.length > 0) {
    humanPct -= 35;
    safetyPenalty += 30;
    issues.push({
      severity: "red",
      code: "char_ng_word",
      label: `キャラ禁止ワードが含まれています: 「${hitCharNg.slice(0, 3).join("」「")}」`,
    });
  } else if (hitAiWords.length > 0) {
    humanPct -= 16;
    safetyPenalty += 8;
    issues.push({
      severity: "yellow",
      code: "ai_jargon",
      label: `業界・AIっぽく見えやすい語（${hitAiWords.join("・")}）は日常の動作や場面への言い換え推奨`,
    });
  }

  // 5. 外部リンク直貼りインプ低下リスク（通常ポスト・新規リプ時）
  const urls = raw.match(/https?:\/\/\S+/gi) || [];
  const externalUrls = urls.filter((u) => !/^https?:\/\/(?:www\.)?(?:x\.com|twitter\.com)\//i.test(u));
  if (externalUrls.length > 0 && (kind === "post" || kind === "reply")) {
    safetyPenalty += kind === "reply" ? 35 : 24;
    issues.push({
      severity: kind === "reply" ? "red" : "yellow",
      code: "external_url",
      label:
        kind === "reply"
          ? "新規リプへのURL添付はスパム判定リスク大（SOP禁止項目）"
          : "本文への外部URL直貼りはXアルゴリズムでインプが落ちます → 自分のリプ欄へ分離推奨",
    });
  }

  // 6. 改行なしの壁テキスト検査
  const paragraphs = raw.split(/\n\s*\n/);
  const hasWallOfText = paragraphs.some((p) => p.length >= 125 && p.split("\n").length >= 4);
  if (hasWallOfText && kind !== "article") {
    humanPct -= 12;
    safetyPenalty += 8;
    issues.push({
      severity: "yellow",
      code: "wall_of_text",
      label: "改行のない長い塊があります。1〜2文ごとに空行を入れるとスマホで読まれやすくなります",
    });
  }

  humanPct = Math.max(20, Math.min(99, Math.round(humanPct)));

  // 7. 140字「さらに表示」折り返し引力（%） & 界隈・市場マッチ度（%）
  const fold = computeXTimelineFold(raw);
  const foldEval = evaluateFoldCliffhanger(fold, raw);
  const marketEval = evaluateMarketMatch(raw, { character, marketKeywords, kind });

  if (kind === "post" && foldEval.hasFold && foldEval.status === "weak") {
    issues.push({
      severity: "yellow",
      code: "fold_closed_early",
      label: foldEval.note,
    });
  }

  const weightedComposite =
    hookPct * 0.28 + foldEval.pct * 0.26 + marketEval.pct * 0.26 + humanPct * 0.2 - safetyPenalty;
  const finalScore = Math.max(18, Math.min(99, Math.round(weightedComposite)));

  const hasRed = issues.some((i) => i.severity === "red");
  const hasYellow = issues.some((i) => i.severity === "yellow");
  const level = hasRed ? "red" : hasYellow ? "yellow" : "green";

  const summary =
    level === "green"
      ? `総合 ${finalScore}%（フック ${hookPct}%・${foldEval.hasFold ? "140字引き" : "短文余韻"} ${foldEval.pct}%・市場マッチ ${marketEval.pct}%）`
      : level === "yellow"
        ? `確認推奨 総合 ${finalScore}%（${issues[0].label}）`
        : `要修正 総合 ${finalScore}%（${issues[0].label}）`;

  return {
    level,
    score: finalScore,
    summary,
    issues,
    extractedUrls: externalUrls,
    fold,
    metrics: {
      hookPct,
      foldPullPct: foldEval.pct,
      foldPullLabel: foldEval.label,
      foldPullStatus: foldEval.status,
      foldPullNote: foldEval.note,
      hasFold: foldEval.hasFold,
      marketMatchPct: marketEval.pct,
      marketMatchNote: marketEval.note,
      matchedTerms: marketEval.matchedTerms,
      humanPct,
    },
  };
}

/**
 * 本文中の外部URLを抜き出し、「リンクなし本投稿」＋「リプ欄ぶら下げ用テキスト」に分離する
 */
export function separateExternalUrlToSelfReply(text = "") {
  const raw = String(text || "").replace(/\r\n/g, "\n").trim();
  const urls = (raw.match(/https?:\/\/\S+/gi) || []).filter(
    (u) => !/^https?:\/\/(?:www\.)?(?:x\.com|twitter\.com)\//i.test(u)
  );
  if (!urls.length) {
    return { changed: false, mainText: raw, selfReplyText: "" };
  }
  let cleaned = raw;
  for (const u of urls) {
    cleaned = cleaned.split(u).join("");
  }
  cleaned = cleaned
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  const selfReplyText = `本編で触れた詳細リンクはこちらに置いておきます👇\n${urls.join("\n")}`;
  return {
    changed: true,
    mainText: `${cleaned}\n\n（※詳細はリプ欄に置いておきます）`,
    selfReplyText,
  };
}

/**
 * 原稿を「1行目フック」「中盤・展開」「締め（最終段落）」の3パーツに分解（パーツ合成トレイ用）
 */
export function splitDraftIntoParts(text = "") {
  const raw = String(text || "").replace(/\r\n/g, "\n").trim();
  if (!raw) return { hook: "", body: "", closing: "" };
  const blocks = raw
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  if (blocks.length === 1) {
    const lines = blocks[0].split("\n").map((l) => l.trim()).filter(Boolean);
    if (lines.length === 1) return { hook: lines[0], body: "", closing: "" };
    if (lines.length === 2) return { hook: lines[0], body: "", closing: lines[1] };
    return {
      hook: lines[0],
      body: lines.slice(1, -1).join("\n"),
      closing: lines[lines.length - 1],
    };
  }
  if (blocks.length === 2) {
    return { hook: blocks[0], body: "", closing: blocks[1] };
  }
  return {
    hook: blocks[0],
    body: blocks.slice(1, -1).join("\n\n"),
    closing: blocks[blocks.length - 1],
  };
}

/**
 * AI出力（before）と人間の手直し後（after）を比較し、修正意図タグと昇格ルール案を自動抽出（判断基準 R4・R5）
 */
export function analyzeManualEditDiff(beforeText = "", afterText = "") {
  const b = String(beforeText || "").replace(/\r\n/g, "\n").trim();
  const a = String(afterText || "").replace(/\r\n/g, "\n").trim();
  if (!b || !a || b === a) return { meaningful: false, tags: [] };

  // 空白のみの違いはスキップ
  if (b.replace(/\s+/g, "") === a.replace(/\s+/g, "") && Math.abs(b.split("\n").length - a.split("\n").length) < 2) {
    return { meaningful: false, tags: [] };
  }

  const tags = [];
  const notes = [];

  const bFirst = (b.split("\n").find((x) => x.trim()) || "").trim();
  const aFirst = (a.split("\n").find((x) => x.trim()) || "").trim();

  if (FIRST_LINE_HEDGE_RE.test(b) && !FIRST_LINE_HEDGE_RE.test(a)) {
    tags.push("語尾ヘッジ削除");
    notes.push("「〜と思う／〜かも」等の曖昧な語尾を削除し、言い切り・断言の語尾にする");
  }
  if ((/——|――|--/.test(b)) && !(/——|――|--/.test(a))) {
    tags.push("AIダッシュ削除");
    notes.push("ダッシュ記号（——）は一切使わず、句読点または改行でつなぐ");
  }
  if (bFirst && aFirst && bFirst !== aFirst) {
    tags.push("1行目フック強化");
    notes.push(`1行目は「${aFirst.slice(0, 28)}」のように抽象論を避けて初速で刺す表現にする`);
  }
  const bBlankCount = (b.match(/\n\s*\n/g) || []).length;
  const aBlankCount = (a.match(/\n\s*\n/g) || []).length;
  if (aBlankCount >= bBlankCount + 2) {
    tags.push("改行リズム調整");
    notes.push("文を詰め込まず、1〜2文ごとに空行を挟んでスマホでの呼吸を作る");
  }
  if (a.length <= b.length * 0.85 && b.length - a.length >= 16) {
    tags.push("冗長表現の圧縮");
    notes.push("回りくどい前置きや説明を削り、短く歯切れのよい文量に絞る");
  }
  const bNums = (b.match(/\d+/g) || []).length;
  const aNums = (a.match(/\d+/g) || []).length;
  if (aNums > bNums) {
    tags.push("数字・具体例の追加");
    notes.push("抽象語の代わりに具体的な数字・期間・実体験を入れて説得力を出す");
  }
  if (!tags.length) {
    tags.push("言い回し・語尾の本人化");
    notes.push("AIっぽい硬い表現を避け、本人が普段話す自然な語尾・言葉選びに揃える");
  }

  return {
    meaningful: true,
    tags,
    autoTitle: `自動検知: ${tags.slice(0, 2).join("・")}`,
    autoReason: notes.join(" ／ "),
    suggestedRule: notes[0],
  };
}

/**
 * シンプルかつクォート対応のCSVテキストパーサ
 */
export function parseCsvTextRows(csvText = "") {
  const text = String(csvText || "").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === "," || ch === "\t") {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      if (row.some((c) => c.trim() !== "")) rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  row.push(field);
  if (row.some((c) => c.trim() !== "")) rows.push(row);
  if (!rows.length) return { headers: [], dataRows: [] };
  return {
    headers: rows[0].map((h) => h.trim()),
    dataRows: rows.slice(1),
  };
}

function findColIdx(headers, patterns) {
  for (const re of patterns) {
    const idx = headers.findIndex((h) => re.test(String(h || "").trim()));
    if (idx !== -1) return idx;
  }
  return -1;
}

function toNum(v) {
  const n = Number(String(v || "").replace(/[,，%％\s]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

/**
 * XアナリティクスCSVから「プロフ遷移率・ブックマーク率・ER」の高い S/A ランク勝ち骨格を自動抽出
 */
export function rankAnalyticsCsvRowsForSClass(headers = [], dataRows = []) {
  const textIdx = findColIdx(headers, [
    /^(?:ポスト本文|ツイート本文|投稿本文|本文|原文|post\s*text|tweet\s*text|text)$/i,
    /本文|post\s*text|tweet\s*text/i,
  ]);
  const impIdx = findColIdx(headers, [/インプレッション|インプ|impressions/i]);
  const engIdx = findColIdx(headers, [/エンゲージメント(?:数)?$|engagements?$/i]);
  const profIdx = findColIdx(headers, [/プロフィール|プロフ|profile\s*(?:clicks|visits)/i]);
  const bmIdx = findColIdx(headers, [/ブックマーク|保存|bookmarks?/i]);
  const likeIdx = findColIdx(headers, [/いいね|likes?/i]);
  const rtIdx = findColIdx(headers, [/リポスト|リツイート|reposts?|retweets?/i]);
  const urlIdx = findColIdx(headers, [/ポストのリンク|パーマリンク|post\s*link|tweet\s*permalink|url/i]);

  if (textIdx === -1) {
    throw new Error("CSV内に「ポスト本文（Post text）」列が見つかりませんでした。Xアナリティクスの投稿別CSVを選択してください。");
  }

  const scored = [];
  for (let i = 0; i < dataRows.length; i += 1) {
    const r = dataRows[i];
    const rawText = String(r[textIdx] || "").trim();
    // リプ単体（@始まり）や短すぎる投稿は除外
    if (!rawText || rawText.length < 18 || /^@[A-Za-z0-9_]+/.test(rawText)) continue;

    const impressions = impIdx !== -1 ? toNum(r[impIdx]) : 0;
    const likes = likeIdx !== -1 ? toNum(r[likeIdx]) : 0;
    const reposts = rtIdx !== -1 ? toNum(r[rtIdx]) : 0;
    const bookmarks = bmIdx !== -1 ? toNum(r[bmIdx]) : 0;
    const profileClicks = profIdx !== -1 ? toNum(r[profIdx]) : 0;
    const engagements =
      engIdx !== -1 ? toNum(r[engIdx]) : likes + reposts * 2 + bookmarks * 3 + profileClicks * 2;
    const postUrl = urlIdx !== -1 ? String(r[urlIdx] || "").trim() : "";

    const denom = Math.max(impressions, 100);
    const erPct = (engagements / denom) * 100;
    const profileRatePct = (profileClicks / denom) * 100;
    const bookmarkRatePct = (bookmarks / denom) * 100;

    // 勝ち骨格スコア：単なるインプだけでなく「プロフ遷移」と「保存(ブックマーク)」を最重視
    const winScore =
      Math.min(45, erPct * 5.5) +
      Math.min(40, profileRatePct * 26) +
      Math.min(40, bookmarkRatePct * 42) +
      Math.log10(Math.max(10, impressions)) * 6.5;

    const firstLine = (rawText.split(/\r?\n/).find((l) => l.trim()) || "").trim();
    const autoTags = ["アナリティクス勝抜"];
    if (/\d/.test(firstLine)) autoTags.push("数字フック");
    if (bookmarkRatePct >= 0.4 || bookmarks >= 15) autoTags.push("高保存率");
    if (profileRatePct >= 0.8 || profileClicks >= 25) autoTags.push("高プロフ遷移");

    scored.push({
      rowIndex: i,
      text: rawText,
      firstLine,
      postUrl,
      impressions,
      engagements,
      likes,
      reposts,
      bookmarks,
      profileClicks,
      erPct: Math.round(erPct * 100) / 100,
      profileRatePct: Math.round(profileRatePct * 100) / 100,
      bookmarkRatePct: Math.round(bookmarkRatePct * 100) / 100,
      winScore: Math.round(winScore * 10) / 10,
      autoTags,
    });
  }

  scored.sort((a, b) => b.winScore - a.winScore);

  return scored.slice(0, 30).map((item, idx) => {
    const rank = idx < Math.max(3, Math.ceil(scored.length * 0.2)) || item.winScore >= 52 ? "S" : "A";
    return {
      ...item,
      rank,
      checked: rank === "S",
      whatWorked: `インプ${item.impressions.toLocaleString()} / プロフ遷移率${item.profileRatePct}% / 保存率${item.bookmarkRatePct}%（スコア${item.winScore}）`,
    };
  });
}
