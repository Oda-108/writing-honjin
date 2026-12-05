/**
 * 執筆本陣 1ヶ月投稿戦略 ＆ 100本一括設計・生成エンジン
 * （Node.js / Cloudflare Workers 両対応・Web標準APIのみ）
 */

import { callGeminiCore } from "./ai-core.mjs";
import { formatCorpusReferenceCard } from "./corpus-core.mjs";

export const DEFAULT_CAMPAIGN_MIX = {
  short: 54,
  long: 16,
  thread: 10,
  quote: 16,
  article: 4,
};

export const CAMPAIGN_ITEM_TYPE_LABELS = {
  short: "通常ポスト",
  long: "長文ポスト",
  thread: "スレッド",
  quote: "引用ポスト",
  article: "記事企画",
};

export const CAMPAIGN_FUNNEL_LABELS = {
  awareness: "認知・興味",
  education: "教育・常識破壊",
  trust: "信頼・比較",
  conversion: "販売・オファー",
};

function clip(str = "", max = 800) {
  const s = String(str ?? "").trim();
  return s.length <= max ? s : s.slice(0, max).trim();
}

function clampInt(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

export function normalizeCampaignInputs(raw = {}) {
  const mixRaw = raw.mixCounts && typeof raw.mixCounts === "object" ? raw.mixCounts : {};
  let short = clampInt(mixRaw.short ?? raw.shortCount, 0, 120, DEFAULT_CAMPAIGN_MIX.short);
  let long = clampInt(mixRaw.long ?? raw.longCount, 0, 60, DEFAULT_CAMPAIGN_MIX.long);
  let thread = clampInt(mixRaw.thread ?? raw.threadCount, 0, 40, DEFAULT_CAMPAIGN_MIX.thread);
  let quote = clampInt(mixRaw.quote ?? raw.quoteCount, 0, 60, DEFAULT_CAMPAIGN_MIX.quote);
  let article = clampInt(mixRaw.article ?? raw.articleCount, 0, 20, DEFAULT_CAMPAIGN_MIX.article);

  let total = short + long + thread + quote + article;
  if (total === 0) {
    ({ short, long, thread, quote, article } = DEFAULT_CAMPAIGN_MIX);
    total = 100;
  }
  if (total > 120) {
    const ratio = 120 / total;
    short = Math.floor(short * ratio);
    long = Math.floor(long * ratio);
    thread = Math.floor(thread * ratio);
    quote = Math.floor(quote * ratio);
    article = Math.max(0, 120 - (short + long + thread + quote));
  }

  return {
    keywordTheme: clip(raw.keywordTheme || "", 300),
    trendOutlook: clip(raw.trendOutlook || "", 1200),
    targetPersona: clip(raw.targetPersona || "", 1000),
    productOffer: clip(raw.productOffer || "", 1200),
    extraRule: clip(raw.extraRule || "", 1000),
    characterId: String(raw.characterId || "").trim(),
    daysCount: clampInt(raw.daysCount, 7, 31, 30),
    mixCounts: { short, long, thread, quote, article },
  };
}

function determineFunnelStage(dayNumber, daysCount, slotOffsetInDay, totalInDay) {
  const ratio = dayNumber / Math.max(1, daysCount);
  if (ratio <= 0.26) {
    return slotOffsetInDay === totalInDay - 1 && ratio > 0.16 ? "education" : "awareness";
  }
  if (ratio <= 0.54) {
    if (slotOffsetInDay === 0) return "awareness";
    return slotOffsetInDay === totalInDay - 1 && ratio > 0.43 ? "trust" : "education";
  }
  if (ratio <= 0.78) {
    if (slotOffsetInDay === 0) return "awareness";
    return slotOffsetInDay === totalInDay - 1 ? "conversion" : "trust";
  }
  if (slotOffsetInDay === 0) return "trust";
  return slotOffsetInDay === 1 && totalInDay >= 3 ? "awareness" : "conversion";
}

/**
 * 指定日数（標準30日）× 指定本数内訳（標準100本）の決定論的スケジュールを構築する。
 * 記事は節目日に均等配置し、スレッド・引用・長文・通常が偏らないよう分散させる。
 */
export function buildDeterministicSlotSchedule({ daysCount = 30, mixCounts = DEFAULT_CAMPAIGN_MIX } = {}) {
  const days = clampInt(daysCount, 7, 31, 30);
  const counts = {
    short: Math.max(0, Number(mixCounts.short || 0)),
    long: Math.max(0, Number(mixCounts.long || 0)),
    thread: Math.max(0, Number(mixCounts.thread || 0)),
    quote: Math.max(0, Number(mixCounts.quote || 0)),
    article: Math.max(0, Number(mixCounts.article || 0)),
  };
  const totalSlots = counts.short + counts.long + counts.thread + counts.quote + counts.article;
  if (totalSlots === 0) return [];

  // 各日の基本枠数を割り振り（余りは中盤〜後半へ均等配分）
  const basePerDay = Math.floor(totalSlots / days);
  const extraSlots = totalSlots % days;
  const dayCapacity = Array.from({ length: days }, (_, idx) => {
    const extra = idx < extraSlots ? 1 : 0;
    return basePerDay + extra;
  });

  // 枠ごとの種別配列を均等インターリーブ生成
  const dayBuckets = Array.from({ length: days }, () => []);

  // 1. 記事を節目日に均等配置
  if (counts.article > 0) {
    for (let i = 0; i < counts.article; i += 1) {
      let targetDayIdx = Math.min(days - 1, Math.floor(((i + 0.75) / counts.article) * (days - 1)));
      // 空き枠のある日を探す
      while (dayBuckets[targetDayIdx].length >= dayCapacity[targetDayIdx]) {
        targetDayIdx = (targetDayIdx + 1) % days;
      }
      dayBuckets[targetDayIdx].push("article");
    }
  }

  // 2. スレッド・長文・引用を均等間隔で配置
  const spreadQueue = [];
  const remaining = {
    thread: counts.thread,
    long: counts.long,
    quote: counts.quote,
    short: counts.short,
  };
  const nonShortTotal = remaining.thread + remaining.long + remaining.quote;
  if (nonShortTotal > 0) {
    const ratios = [
      { key: "quote", total: remaining.quote },
      { key: "long", total: remaining.long },
      { key: "thread", total: remaining.thread },
    ];
    while (remaining.thread + remaining.long + remaining.quote > 0) {
      let picked = null;
      let bestNeed = -1;
      for (const r of ratios) {
        if (remaining[r.key] <= 0) continue;
        const need = remaining[r.key] / Math.max(1, r.total);
        if (need > bestNeed) {
          bestNeed = need;
          picked = r.key;
        }
      }
      if (!picked) break;
      spreadQueue.push(picked);
      remaining[picked] -= 1;
    }
  }

  // non-short を各日の空き枠へ分散
  let cursor = 0;
  for (const kind of spreadQueue) {
    let attempts = 0;
    while (attempts < days) {
      const idx = (cursor + attempts) % days;
      const alreadySameHeavy = kind === "thread" && dayBuckets[idx].includes("thread");
      if (dayBuckets[idx].length < dayCapacity[idx] && (!alreadySameHeavy || attempts >= days - 3)) {
        dayBuckets[idx].push(kind);
        cursor = (idx + 2) % days;
        break;
      }
      attempts += 1;
    }
    if (attempts >= days) {
      const fallbackIdx = dayBuckets.findIndex((b, i) => b.length < dayCapacity[i]);
      if (fallbackIdx >= 0) dayBuckets[fallbackIdx].push(kind);
    }
  }

  // 3. 残りの空き枠をすべて short で埋める
  for (let d = 0; d < days; d += 1) {
    while (dayBuckets[d].length < dayCapacity[d] && remaining.short > 0) {
      dayBuckets[d].push("short");
      remaining.short -= 1;
    }
  }
  // 端数保護
  for (let d = 0; d < days && remaining.short > 0; d += 1) {
    dayBuckets[d].push("short");
    remaining.short -= 1;
  }

  const timeLabelsMap = {
    1: ["夜"],
    2: ["朝", "夜"],
    3: ["朝", "昼", "夜"],
    4: ["朝", "昼", "夕", "夜"],
    5: ["朝", "昼", "夕", "夜", "深夜"],
  };

  const slots = [];
  let slotIndex = 1;
  for (let d = 0; d < days; d += 1) {
    const dayNum = d + 1;
    const kinds = dayBuckets[d];
    const labels = timeLabelsMap[Math.min(5, Math.max(1, kinds.length))] || ["朝", "昼", "夕", "夜"];
    for (let k = 0; k < kinds.length; k += 1) {
      slots.push({
        slotIndex,
        dayNumber: dayNum,
        timeLabel: labels[k] || `${k + 1}本目`,
        funnelStage: determineFunnelStage(dayNum, days, k, kinds.length),
        itemType: kinds[k],
      });
      slotIndex += 1;
    }
  }
  return slots;
}

function buildCampaignCharacterBlock(character = {}, revisions = []) {
  const charId = character?.id || "";
  const matchedRevs = (Array.isArray(revisions) ? revisions : [])
    .filter((r) => !r.characterId || r.characterId === charId)
    .slice(0, 12);
  const revLines = matchedRevs.map((r) => {
    const tag = r.memoType || "学習メモ";
    if (r.before && r.after) {
      return `  - [${tag}] NG例「${clip(r.before, 60)}」→ 改善「${clip(r.after, 90)}」${r.reason ? `（理由:${clip(r.reason, 50)}）` : ""}`;
    }
    return `  - [${tag}] ${clip(r.after || r.title, 120)}${r.reason ? `（理由:${clip(r.reason, 50)}）` : ""}`;
  });

  return [
    `## 発信キャラクター設定（絶対厳守）`,
    `- 名前: ${character.name || "メインアカウント"} (${character.handle || ""})`,
    `- 一人称: ${character.firstPerson || "私"}`,
    `- 口調・文体: ${clip(character.tone, 500) || "自然で断言力のある語り口"}`,
    character.ideology ? `- 思想・スタンス: ${clip(character.ideology, 500)}` : "",
    character.verifiedFacts
      ? `- 確認済み実績・事実（数字や経歴を使う場合はここに書かれた事実のみ使用可・捏造厳禁）:\n  ${clip(character.verifiedFacts, 700)}`
      : "- 確認済み実績: 未記載（※具体的な売上額やフォロワー数・架空の実績数字は絶対に捏造しないこと）",
    character.ngWords ? `- 禁止ワード・NG表現: ${clip(character.ngWords, 400)}` : "",
    character.fixedRules ? `- 固定ルール: ${clip(character.fixedRules, 400)}` : "",
    character.sampleWriting ? `- 本人の生文サンプル（語尾と改行のリズムを最優先で再現）:\n${clip(character.sampleWriting, 700)}` : "",
    revLines.length ? `- DB同期済・学習メモ（手直し履歴・最優先反映）:\n${revLines.join("\n")}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

/**
 * Phase 1: 1ヶ月全体戦略の生成
 */
export async function generateCampaignStrategyCore({
  apiKey,
  model = null,
  character = {},
  inputs = {},
  corpusSamples = [],
  revisions = [],
}) {
  const norm = normalizeCampaignInputs(inputs);
  const totalSlots =
    norm.mixCounts.short +
    norm.mixCounts.long +
    norm.mixCounts.thread +
    norm.mixCounts.quote +
    norm.mixCounts.article;

  const sampleDigest = (corpusSamples || [])
    .slice(0, 12)
    .map((c, idx) => {
      const a = c.analysis || {};
      return `${idx + 1}. [${c.contentType}/${c.funnelFit}] ${c.title} | 良かった点:${clip(a.whatWorked || a.buzzFactor || c.originalText, 120)}`;
    })
    .join("\n");

  const systemInstruction = [
    "あなたはX（旧Twitter）の月間投稿戦略・プロダクトローンチ設計のトップストラテジストです。",
    "与えられたキーワード・今月〜来月のトレンド見立て・ターゲット像・販売したい商品/オファーを逆算し、認知→教育→信頼→販売が自然につながる1ヶ月間（計約100投稿規模）のマスター戦略を設計してください。",
    "AI臭い抽象論（「価値提供」「本質」などの空虚な言葉）は避け、読者がタイムライン上で実際に手を止める具体シーンと心理変化で戦略を組んでください。",
  ].join("\n");

  const userPrompt = [
    buildCampaignCharacterBlock(character, revisions),
    "",
    "## 今回の1ヶ月企画条件",
    `- 狙うキーワード・テーマ: ${norm.keywordTheme}`,
    `- 今月〜来月のトレンド見立て: ${norm.trendOutlook || "（特に指定なし：キーワード周辺で伸びやすい切り口を設定）"}`,
    `- ターゲット像: ${norm.targetPersona || "（商品とキーワードから逆算して最も反応する層を定義）"}`,
    `- 最終的に売りたい商品・オファー・導線: ${norm.productOffer}`,
    norm.extraRule ? `- 追加ルール・注意点: ${norm.extraRule}` : "",
    `- 期間・本数配分: ${norm.daysCount}日間 / 計${totalSlots}本（通常${norm.mixCounts.short}・長文${norm.mixCounts.long}・スレッド${norm.mixCounts.thread}・引用${norm.mixCounts.quote}・記事${norm.mixCounts.article}）`,
    "",
    sampleDigest ? `## 参照する勝ちパターン素材DB（抜粋）\n${sampleDigest}` : "",
    "",
    "以下のJSONスキーマのみで返答してください:",
    JSON.stringify(
      {
        campaignTitle: "企画がひと目で分かるタイトル（28字以内）",
        coreConcept: "1ヶ月全体を貫く背骨コンセプトとポジション（2〜3文）",
        trendBridge: "トレンド・注目キーワードから最終商品・オファーへどう橋渡しするかのロジック（2〜3文）",
        targetPainMap: {
          surfacePain: "ターゲットが自覚している表層の悩み",
          hiddenDesire: "言葉にできていない本音の欲求",
          buyingObjection: "商品・オファーへの最大の警戒心・買わない言い訳",
          triggerScene: "思わず反応・保存してしまう日常の瞬間",
        },
        weeklyPlan: [
          {
            week: 1,
            stageLabel: "Week 1（Day 1〜7）：認知・興味",
            goal: "今週達成したい状態",
            mainTopics: ["切り口テーマ1", "切り口テーマ2", "切り口テーマ3"],
            funnelTip: "来週へ繋ぐコツ",
          },
        ],
        quoteStrategy: [
          {
            patternName: "引用攻略パターン名",
            targetPostType: "タイムラインで狙う相手ポストの特徴・検索語",
            howToAngle: "どう絡んで自分のポジション・フォロワー獲得に繋げるか",
          },
        ],
        articleStrategy: "月内の記事枠をどの順番・役割で出してポスト導線と連動させるか（2〜3文）",
      },
      null,
      2
    ),
  ]
    .filter(Boolean)
    .join("\n");

  const res = await callGeminiCore({
    apiKey,
    systemInstruction,
    userPrompt,
    model,
    temperature: 0.55,
  });

  const parsed = res.parsed || {};
  return {
    model: res.model,
    strategy: {
      campaignTitle: clip(parsed.campaignTitle || `${norm.keywordTheme || "1ヶ月"} 集中戦略`, 60),
      coreConcept: clip(parsed.coreConcept || "", 1000),
      trendBridge: clip(parsed.trendBridge || "", 1000),
      targetPainMap: {
        surfacePain: clip(parsed.targetPainMap?.surfacePain || "", 400),
        hiddenDesire: clip(parsed.targetPainMap?.hiddenDesire || "", 400),
        buyingObjection: clip(parsed.targetPainMap?.buyingObjection || "", 400),
        triggerScene: clip(parsed.targetPainMap?.triggerScene || "", 400),
      },
      weeklyPlan: Array.isArray(parsed.weeklyPlan) ? parsed.weeklyPlan.slice(0, 5) : [],
      quoteStrategy: Array.isArray(parsed.quoteStrategy) ? parsed.quoteStrategy.slice(0, 5) : [],
      articleStrategy: clip(parsed.articleStrategy || "", 1000),
    },
  };
}

/**
 * Phase 2: カレンダー骨子チャンク生成（1回あたり最大50枠）
 */
export async function generateCampaignBlueprintChunkCore({
  apiKey,
  model = null,
  character = {},
  campaign = {},
  chunkSlots = [],
  corpusDigestMap = new Map(),
  existingTitles = [],
}) {
  const strategy = campaign.strategy || {};
  const inputs = campaign.inputs || {};

  const slotLines = chunkSlots
    .map((s) => {
      const ref = s.corpusItemId ? corpusDigestMap.get(s.corpusItemId) : null;
      const refHint = ref ? `参考素材:${clip(ref.title, 28)}(${clip(ref.hookType || ref.whatWorked || "", 36)})` : "参考素材:キャラ標準";
      return `slotIndex=${s.slotIndex} | Day${s.dayNumber}(${s.timeLabel}) | 種別=${s.itemType} | 段階=${CAMPAIGN_FUNNEL_LABELS[s.funnelStage] || s.funnelStage} | ${refHint}`;
    })
    .join("\n");

  const systemInstruction = [
    "あなたはXの月間編集長です。戦略に沿って各投稿枠の切り口・1行目フック方針・核心メッセージを設計してください。",
    "同じ話題の焼き直しにならないよう、割り当てられた枠ごとに異なる具体場面・切り口を設定してください。",
    "引用ポスト（quote）枠には必ず「どんなタイプの相手ポストを探し、どう絡むか」を、記事（article）枠には必ず「記事タイトル案と見出し構成」を含めてください。",
  ].join("\n");

  const userPrompt = [
    `## キャラ方針: ${character.name || "メイン"} / 一人称:${character.firstPerson || "私"} / トーン:${clip(character.tone, 180)}`,
    `## 企画全体条件`,
    `- キーワード・テーマ: ${inputs.keywordTheme || ""}`,
    `- トレンド見立て: ${clip(inputs.trendOutlook, 300)}`,
    `- ターゲット: ${clip(inputs.targetPersona, 300)}`,
    `- 販売商品・導線: ${clip(inputs.productOffer, 350)}`,
    `- コアコンセプト: ${clip(strategy.coreConcept, 350)}`,
    existingTitles.length
      ? `## すでに決定済みの前半枠タイトル（これらと切り口を被らせないこと）\n${existingTitles.slice(-25).join(" / ")}`
      : "",
    "",
    `## 今回設計するスロット一覧（計${chunkSlots.length}枠・すべての slotIndex を必ず出力）`,
    slotLines,
    "",
    "以下のJSONスキーマのみで返答してください:",
    JSON.stringify(
      {
        slots: [
          {
            slotIndex: 1,
            angleTitle: "枠の切り口タイトル（34字以内）",
            hookIdea: "1行目フックの方向性（断言形）",
            keyPoint: "この枠で伝える核心1点（1〜2文）",
            targetEmotion: "狙う感情（好奇心/共感/危機感/納得/期待など1つ）",
            quoteTargetRule: "itemTypeがquoteの枠のみ：狙う相手ポストの特徴・検索語と絡み方（他種別は空文字）",
            articleOutline: "itemTypeがarticleの枠のみ：記事タイトル案＋H2見出し3〜4個＋導線（他種別は空文字）",
            ctaNote: "商品・LINE・記事への誘導メモ（不要な枠は空文字）",
          },
        ],
      },
      null,
      2
    ),
  ]
    .filter(Boolean)
    .join("\n");

  const res = await callGeminiCore({
    apiKey,
    systemInstruction,
    userPrompt,
    model,
    temperature: 0.65,
  });

  const returnedList = Array.isArray(res.parsed?.slots) ? res.parsed.slots : [];
  const byIndex = new Map();
  for (const row of returnedList) {
    const idx = Number(row?.slotIndex);
    if (Number.isInteger(idx) && idx > 0) {
      byIndex.set(idx, row);
    }
  }

  const normalizedSlots = chunkSlots.map((slot) => {
    const ai = byIndex.get(slot.slotIndex) || {};
    const stageLabel = CAMPAIGN_FUNNEL_LABELS[slot.funnelStage] || "教育";
    return {
      slotIndex: slot.slotIndex,
      angleTitle: clip(ai.angleTitle || `Day${slot.dayNumber} ${inputs.keywordTheme || "発信"}（${stageLabel}）`, 60),
      hookIdea: clip(ai.hookIdea || `${inputs.keywordTheme || "このテーマ"}で結果が出る人の共通点。`, 160),
      keyPoint: clip(ai.keyPoint || `${inputs.targetPersona || "読者"}の迷いを解き、${inputs.productOffer || "次の行動"}へ繋げる切り口。`, 300),
      targetEmotion: clip(ai.targetEmotion || "納得", 40),
      quoteTargetRule:
        slot.itemType === "quote"
          ? clip(ai.quoteTargetRule || `「${inputs.keywordTheme || "業界の常識"}」に関する定説・体験談ポストを探し、自分の視点で構造をズラして引用する。`, 400)
          : "",
      articleOutline:
        slot.itemType === "article"
          ? clip(ai.articleOutline || `# ${inputs.keywordTheme || "テーマ"}の実践ガイド\n1. いま起きている変化\n2. よくある失敗と原因\n3. 成果が出る手順と案内`, 600)
          : "",
      ctaNote: clip(ai.ctaNote || "", 200),
    };
  });

  return { model: res.model, blueprints: normalizedSlots };
}

/**
 * Phase 3: マイクロバッチ本文生成（標準5件、長文/スレッド/記事混在時は3件）
 */
export async function generateCampaignBatchBodiesCore({
  apiKey,
  model = null,
  character = {},
  campaign = {},
  batchItems = [],
  corpusLookup = new Map(),
  patternLookup = new Map(),
  recentHooks = [],
  revisions = [],
}) {
  const inputs = campaign.inputs || {};
  const strategy = campaign.strategy || {};

  const slotSpecs = batchItems
    .map((item) => {
      const corpus = item.corpusItemId ? corpusLookup.get(item.corpusItemId) : null;
      const pattern = !corpus && item.fallbackPatternId ? patternLookup.get(item.fallbackPatternId) : null;
      const refCard = formatCorpusReferenceCard(corpus, pattern);
      const b = item.brief || {};
      const typeRule =
        item.itemType === "short"
          ? "【形式：通常ポスト】100〜140字。1行目で断言し、2〜3段落で一気に読ませる。"
          : item.itemType === "long"
            ? "【形式：長文ポスト】350〜650字。スマホで見やすい改行を入れ、導入フック→具体場面→核心結論→余白で組む。"
            : item.itemType === "thread"
              ? "【形式：スレッド】threadPosts に 4〜5本（各100〜140字）の連続投稿配列を出力する（1本目は必ず単独でもバズる強い断言フック）。"
              : item.itemType === "quote"
                ? "【形式：引用ポスト】95〜135字の引用コメント本文を出力し、quoteTargetRule に「探すべき元ポストの具体条件・検索ワード・絡み方」を磨いて返す。"
                : "【形式：記事企画＋導入ドラフト】bodyText に『# タイトル案 / ## 公開の狙い / ## 導入リード文（300字前後） / ## 見出し構成（H2・H3） / ## 商品導線（CTA） / --- / 【同時告知ポスト案】』をMarkdownで出力する。";

      return [
        `### スロット ID: ${item.id}（枠#${item.slotIndex} / Day${item.dayNumber}・${item.timeLabel} / 段階:${CAMPAIGN_FUNNEL_LABELS[item.funnelStage] || item.funnelStage}）`,
        typeRule,
        `- 切り口タイトル: ${b.angleTitle || ""}`,
        `- 1行目フック方針: ${b.hookIdea || ""}`,
        `- 伝える核心: ${b.keyPoint || ""}`,
        b.targetEmotion ? `- 狙う感情: ${b.targetEmotion}` : "",
        b.quoteTargetRule ? `- 引用ターゲット方針: ${b.quoteTargetRule}` : "",
        b.articleOutline ? `- 記事アウトライン案: ${b.articleOutline}` : "",
        b.ctaNote ? `- 導線メモ: ${b.ctaNote}` : "",
        "",
        refCard,
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n\n====================\n\n");

  const systemInstruction = [
    "あなたはSNSのゴーストライター兼編集長です。指定されたキャラクター本人が書いたとしか思えない自然な日本語で、各スロットの完成原稿を作成してください。",
    "【最優先ルール】",
    "1. 各スロットの1行目は必ず断言から始める（「〜と思う」「〜かもしれません」「〜ですよね」を1行目に禁止）。",
    "2. AI特有の言葉（設計、本質、価値提供、解像度、フェーズ、——）や、不自然な三連箇条書きを使わない。",
    "3. キャラクターの『確認済み実績』に存在しない売上金額・フォロワー数・架空のエピソードは絶対に捏造しない。",
    "4. 各スロットに割り当てられた『お手本素材（原文・バズ要因・派生成功例）』は、文章の構造・リズム・感情の動かし方だけを借り、元ネタの固有トピックは今回のキーワードとオファーへ完全に書き換える。",
    "5. 『直近の書き出し一覧』と似た1行目・構文は絶対に重複させない。",
  ].join("\n");

  const userPrompt = [
    buildCampaignCharacterBlock(character, revisions),
    "",
    "## 企画全体の軸",
    `- キーワード・テーマ: ${inputs.keywordTheme || ""}`,
    `- トレンド文脈: ${clip(inputs.trendOutlook, 300)}`,
    `- ターゲット像: ${clip(inputs.targetPersona, 300)}`,
    `- 最終商品・オファー: ${clip(inputs.productOffer, 350)}`,
    `- 全体コンセプト: ${clip(strategy.coreConcept, 350)}`,
    inputs.extraRule ? `- 追加ルール: ${inputs.extraRule}` : "",
    "",
    recentHooks.length
      ? `## 直近生成済みの書き出し一覧（これらと似た1行目・同じ型を連続させないこと）\n${recentHooks.map((h, i) => `${i + 1}. ${h}`).join("\n")}`
      : "",
    "",
    `## 今回生成するスロット（全${batchItems.length}件すべて itemId を一致させて出力）`,
    slotSpecs,
    "",
    "以下のJSONスキーマのみで返答してください:",
    JSON.stringify(
      {
        items: [
          {
            itemId: "スロット ID",
            bodyText: "完成原稿（thread の場合は連投を \\n\\n---\\n\\n で繋いだ全文も入れる）",
            threadPosts: ["thread のみ：1本目", "2本目", "3本目", "4本目"],
            quoteTargetRule: "quote のみ：探すべき引用元ポストの条件・検索語・絡み方（他は空文字）",
          },
        ],
      },
      null,
      2
    ),
  ]
    .filter(Boolean)
    .join("\n");

  const res = await callGeminiCore({
    apiKey,
    systemInstruction,
    userPrompt,
    model,
    temperature: 0.72,
  });

  const rawItems = Array.isArray(res.parsed?.items) ? res.parsed.items : [];
  const byId = new Map();
  for (const row of rawItems) {
    if (row?.itemId) byId.set(String(row.itemId), row);
  }

  const results = batchItems.map((slotItem) => {
    const ai = byId.get(String(slotItem.id)) || {};
    let threadPosts = Array.isArray(ai.threadPosts)
      ? ai.threadPosts.map((p) => String(p || "").trim()).filter(Boolean)
      : [];
    let bodyText = String(ai.bodyText || "").trim();

    if (slotItem.itemType === "thread") {
      if (!threadPosts.length && bodyText) {
        threadPosts = bodyText
          .split(/\n\s*---\s*\n/)
          .map((p) => p.trim())
          .filter(Boolean);
      }
      if (threadPosts.length) {
        bodyText = threadPosts.join("\n\n---\n\n");
      }
    }

    return {
      id: slotItem.id,
      bodyText,
      threadPosts,
      quoteTargetRule:
        slotItem.itemType === "quote"
          ? String(ai.quoteTargetRule || slotItem.brief?.quoteTargetRule || "").trim()
          : slotItem.brief?.quoteTargetRule || "",
    };
  });

  return { model: res.model, results };
}

export function computeCampaignProgress(items = []) {
  const list = Array.isArray(items) ? items : [];
  const totalCount = list.length;
  let plannedCount = 0;
  let doneCount = 0;
  let postedCount = 0;
  const byType = { short: 0, long: 0, thread: 0, quote: 0, article: 0 };

  for (const it of list) {
    if (byType[it.itemType] !== undefined) byType[it.itemType] += 1;
    if (it.status === "posted") {
      postedCount += 1;
      doneCount += 1;
    } else if (it.status === "done" || it.status === "edited") {
      doneCount += 1;
    } else {
      plannedCount += 1;
    }
  }

  return {
    totalCount,
    plannedCount,
    doneCount,
    postedCount,
    byType,
    progressPercent: totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0,
  };
}
