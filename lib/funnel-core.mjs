/**
 * 執筆本陣 オプチャ誘導 ＆ 一気通貫ファネル文章生成コアエンジン
 * （Node.js / Cloudflare Workers 両対応・Web標準APIのみの純粋ESM）
 */

import { buildGroupKnowledgePromptBlock } from "./group-knowledge-core.mjs";
import {
  HARDENED_ANTI_LEAK_INSTRUCTION,
  sanitizeExternalFetchedText,
  scrubLeakedPromptArtifacts,
  wrapUntrustedDataBlock,
} from "./security-core.mjs";

export const DEFAULT_FUNNEL_URL_PLACEHOLDER = "[ここにオプチャURL]";

export const FUNNEL_PACK_DEFS = {
  openchat: {
    packType: "openchat",
    subType: "オプチャ誘導5点セット",
    summaryFallback: "オプチャ誘導5点セット",
    strategyFallback:
      "X本投稿では外部URLを排除してタイムライン露出を伸ばし、直下リプ欄・固定ポスト・入室直後の歓迎ノートまでを一気通貫でつなぐことで離脱ゼロのリスト獲得を実現します。",
    steps: [
      {
        id: "x_lead_main",
        badge: "X本投稿①",
        stage: "タイムライン指止め本投稿（外部URLなし）",
        urlRule: "forbid",
        defaultTitle: "タイムライン指止め本投稿（本命フック）",
        defaultTip:
          "インプ低下を防ぐため外部URLは絶対に入れず投稿し、投稿直後に下の「リプ欄誘導」を自分のリプ欄へぶら下げてください。",
        promptGuide:
          "1行目は強い断言で始める（「〜と思う」「〜かも」厳禁）。スマホTLの約140字（3〜5行目）「…さらに表示」手前で話が閉じきらず続きが気になる引きを作り、末尾はリプ欄を見たくなる余白で終えること。外部URLやURLプレースホルダは絶対に含めないこと（目安140〜260字）。",
      },
      {
        id: "x_lead_alt",
        badge: "X本投稿②",
        stage: "別切り口・常識反転フック案（外部URLなし）",
        urlRule: "forbid",
        defaultTitle: "別切り口・常識反転フック案",
        defaultTip:
          "本投稿①とは別日・別時間帯にテスト投稿し、プロフ遷移率・リプ欄クリック率が高い切り口を勝ちパターンとして残します。",
        promptGuide:
          "本投稿①とは完全に異なる導入場面・切り口（業界の常識反転、手元の失敗場面、ビフォーアフター比較など）で書くこと。1行目断言、固定実績の丸写し禁止、外部URLやURLプレースホルダは絶対に含めないこと（目安140〜260字）。",
      },
      {
        id: "x_self_reply",
        badge: "リプ欄誘導",
        stage: "本投稿の直下にぶら下げるオプチャ誘導文",
        urlRule: "require",
        defaultTitle: "本投稿の直下にぶら下げるオプチャ誘導文",
        defaultTip:
          "本投稿の直後1分以内にセルフリプライとしてぶら下げ、売り込み臭ゼロで参加メリット・無料特典と参加URLを提示します。",
        promptGuide:
          "押し売り感を完全に消し、「本編では書ききれなかった具体手順・現場の裏側・無料特典はこちらの部屋に置いています」のように自然な流れで接続し、参加メリットと指定の inviteUrl を必ず配置すること（目安90〜180字）。",
      },
      {
        id: "x_pinned_invite",
        badge: "固定・告知",
        stage: "プロフ固定・単発募集ポスト",
        urlRule: "require",
        defaultTitle: "プロフ固定・単発募集ポスト",
        defaultTip:
          "プロフィール固定ポストに設定しておくと、日常ポストやリプ周りから訪れた見込み客が24時間自動で参加します。",
        promptGuide:
          "プロフィールを訪れた初見の読者に向けて、このオプチャ/LINEが「誰のどんな詰まりを解消する場所か」「入ると何が手に入りどう変わるか」「参加条件や限定感」を明快に伝え、指定の inviteUrl を必ず含めること（目安160〜300字）。",
      },
      {
        id: "oc_welcome_note",
        badge: "部屋説明・初回ノート",
        stage: "オプチャ説明文＆参加直後の固定ノート案内",
        urlRule: "optional",
        defaultTitle: "オプチャ説明文＆参加直後の固定ノート案内",
        defaultTip:
          "オプチャの説明欄および入室直後のアナウンス固定ノートに設置し、通知オフ設定の案内と特典受け取り手順を明示して即退会を防ぎます。",
        promptGuide:
          "参加直後の離脱を防ぐ歓迎アナウンス文。「参加のお礼と部屋の空気感」「まず最初に確認してほしいピン留めノート・特典の受け取り方」「通知が多い場合のトーク通知オフ設定の案内」「リアクションや一言スタンプ歓迎の案内」を温かく歯切れよくまとめること（目安180〜340字）。",
      },
    ],
  },

  funnel_full: {
    packType: "funnel_full",
    subType: "一気通貫ファネル6段階",
    summaryFallback: "一気通貫ファネル6段階導線",
    strategyFallback:
      "潜在層の常識破壊（認知）→解決順序の提示（教育）→URLなし本投稿＋リプ欄でのリスト獲得→部屋内での信頼引き上げ→成約オファーまで、読者の温度感を段階的に高めて自然な成約を生みます。",
    steps: [
      {
        id: "step1_awareness",
        badge: "Step 1 認知",
        stage: "潜在層の常識破壊ポスト（外部URLなし）",
        urlRule: "forbid",
        defaultTitle: "潜在層の常識を覆す問題提起ポスト",
        defaultTip:
          "まだ商品やオプチャを探していない潜在層のスクロールを止める投稿です。外部リンクは貼らずブックマーク保存・拡散を狙います。",
        promptGuide:
          "【ファネル第1段階：認知獲得】読者が無意識に信じている逆効果な常識・遠回りを1行目で鋭く言い切り、ハッとさせて保存・フォローを生むポスト。140字折り返し手前に続きが気になる引きを作ること。外部URLは絶対に含めないこと（目安140〜260字）。",
      },
      {
        id: "step2_education",
        badge: "Step 2 教育",
        stage: "問題の根本原因・解決の順番解説ポスト（外部URLなし）",
        urlRule: "forbid",
        defaultTitle: "根本原因と正しい解決順序の解説ポスト",
        defaultTip:
          "なぜ自己流で詰まるのかの構造と解決の順番を示し、「この人のやり方で進めたい」という納得感を作ります。",
        promptGuide:
          "【ファネル第2段階：教育・納得】認知ポストで興味を持った読者に対し、「なぜ多くの人が途中で手が止まるのか（根本原因）」と「どういう順番で直せば突破できるか（解決の順序）」を具体的な場面と言葉で解説するポスト。外部URLは絶対に含めないこと（目安180〜320字）。",
      },
      {
        id: "step3_oc_lead",
        badge: "Step 3 誘導本投稿",
        stage: "オプチャ・LINE誘導フック本投稿（外部URLなし）",
        urlRule: "forbid",
        defaultTitle: "オプチャ・LINE誘導フック本投稿",
        defaultTip:
          "140字折り返し手前に続きが気になる引きを作り、外部URLは貼らず直下のStep 3リプ欄へ視線を落とします。",
        promptGuide:
          "【ファネル第3段階前半：リスト誘導フック本投稿】表のタイムラインでは出し切れない実践資料・裏側・具体事例をクローズドな部屋で公開する理由を語り、直下のリプ欄を見たくなる強い引きを作るX本投稿。インプ維持のため外部URLは絶対に含めないこと（目安140〜250字）。",
      },
      {
        id: "step4_oc_reply",
        badge: "Step 3 リプ欄",
        stage: "リプ欄ぶら下げオプチャ参加オファー（URL入り）",
        urlRule: "require",
        defaultTitle: "リプ欄ぶら下げオプチャ参加オファー文",
        defaultTip:
          "Step 3 誘導本投稿の直下にセルフリプで繋げ、参加メリット・無料特典と参加URLを迷わず踏める形で提示します。",
        promptGuide:
          "【ファネル第3段階後半：リプ欄リスト獲得】Step 3 本投稿の直下にぶら下げるリプ欄誘導文。参加すると手に入る特典・変化・限定感を簡潔に伝え、指定の inviteUrl を必ず含めること（目安90〜180字）。",
      },
      {
        id: "step5_oc_nurture",
        badge: "Step 4 部屋内教育",
        stage: "オプチャ・LINE内 期待感＆信頼引き上げ配信文",
        urlRule: "optional",
        defaultTitle: "部屋内での期待感＆信頼引き上げ配信",
        defaultTip:
          "企画・相談オファーの前日に部屋内で配信し、現場のリアルな変化や判断基準を共有して「相談したい」温度感をピークに引き上げます。",
        promptGuide:
          "【ファネル第4段階：クローズド配信教育】オプチャまたは公式LINEに参加したメンバーへ届ける価値提供＆信頼構築メッセージ。現場でのリアルな改善事例や、一人で抱え込む人と突破する人の決定的な違いを語り、次回の案内への期待感を自然に高めること（目安220〜400字）。",
      },
      {
        id: "step6_offer_close",
        badge: "Step 5 成約案内",
        stage: "個別相談・企画オファー募集＆締切リマインド文",
        urlRule: "require",
        defaultTitle: "個別相談・企画オファー募集＆締切案内",
        defaultTip:
          "誰のための案内か（向いている人・向いていない人）と期限・参加枠を誠実に明示し、申込・詳細URLへ背中を押します。",
        promptGuide:
          "【ファネル第5段階：成約クロージング】部屋内メンバーに向けた個別相談・企画オファーの募集＆締切案内文。煽りや押し売りではなく、「こんな状態の人に来てほしい／こういう人は今回は不要」と誠実に線引きした上で、得られる未来・枠数や期限・申込導線として指定の inviteUrl を必ず含めること（目安220〜420字）。",
      },
    ],
  },

  nurture_offer: {
    packType: "nurture_offer",
    subType: "オプチャ内配信＆成約クロージング4通",
    summaryFallback: "オプチャ内配信＆成約クロージング4通",
    strategyFallback:
      "初日の即効ノウハウで「入って正解だった」と実感させ、現場事例で自分事化させた上で、売り込み臭ゼロの相談案内と最終リマインドを届ける高成約4ステップ配信です。",
    steps: [
      {
        id: "oc_msg_1",
        badge: "配信① 歓迎・価値提供",
        stage: "参加初日の空気づくり＆即効ノウハウ共有",
        urlRule: "optional",
        defaultTitle: "参加歓迎＆今日から使える即効ノウハウ配信",
        defaultTip:
          "参加初日〜1通目に配信し、通知設定の案内と「この部屋は本当に使える」と確信させる具体アクションを1つ手渡します。",
        promptGuide:
          "【1通目：歓迎＆即効ノウハウ共有】オプチャ/LINE参加者への1通目配信。参加への感謝と部屋のスタンスを短く伝えた上で、今日この瞬間から手元で試せる具体的な1アクション・判断基準を惜しみなく共有し、スタンプ反応などを軽く促すこと（目安200〜360字）。",
      },
      {
        id: "oc_msg_2",
        badge: "配信② 事例・証拠",
        stage: "ビフォーアフター・現場のリアル共有",
        urlRule: "optional",
        defaultTitle: "詰まり解消のビフォーアフター・現場事例共有",
        defaultTip:
          "2通目として配信し、どこで詰まり何を変えて突破したかの具体場面を描写して「自分にも再現できる」確信を作ります。",
        promptGuide:
          "【2通目：事例・ビフォーアフター共有】以前同じ悩みを抱えていた場面（または自分の過去の失敗・現場での改善実例 ※嘘の数字捏造は厳禁）から、何を1つ変えたことでどう流れが変わったかをリアルな情景で描写し、次回案内への布石を自然に置くこと（目安220〜380字）。",
      },
      {
        id: "oc_msg_3",
        badge: "配信③ 企画・相談オファー",
        stage: "売り込み臭ゼロの個別相談・企画案内文（URL入り）",
        urlRule: "require",
        defaultTitle: "売り込み臭ゼロの個別相談・企画本案内",
        defaultTip:
          "3通目の本オファー配信。「売り込みの場」ではなく「詰まり箇所を一緒に整理する作戦会議」として案内し、申込URLを添えます。",
        promptGuide:
          "【3通目：売り込み臭ゼロの企画・個別相談オファー】ギラギラした煽り文句を一切使わず、「一人で手が止まっている箇所をその場で一緒に整理するための案内」として企画・個別相談を募集する配信文。対象者・参加メリット・枠数/期間と、指定の inviteUrl を必ず含めること（目安220〜400字）。",
      },
      {
        id: "oc_msg_4",
        badge: "配信④ 締切リマインド",
        stage: "迷っている人の背中を押す最終案内文（URL入り）",
        urlRule: "require",
        defaultTitle: "迷っている人の背中を押す締切リマインド配信",
        defaultTip:
          "募集最終日の夜などに配信し、「まだ実績がないから早いかも」と迷う読者の不安を解消して最後の1歩を誠実に後押しします。",
        promptGuide:
          "【4通目：最終締切リマインド】申し込もうか迷って画面を閉じた人の本音（「まだ準備が整ってからでいいか」「自分のレベルで行っていいのかな」等）を先回りして言語化し、今動くべき理由を誠実に伝えて背中を押す最終案内文。締切・枠の案内とともに指定の inviteUrl を必ず含めること（目安200〜360字）。",
      },
    ],
  },
};

const TONE_ANGLE_GUIDES = {
  "圧倒的物量・特典訴求":
    "【切り口：圧倒的物量・特典訴求】参加することで手に入る具体的な特典・手順・実例・テンプレの中身を鮮明に言語化し、「無料でここまで公開するのか」という圧倒的なお得感と実用性で即行動を引き出すこと。",
  "常識破壊・裏側公開":
    "【切り口：常識破壊・裏側公開】世間やタイムラインで語られている綺麗事・逆効果な定説を1行目でバッサリ切り、「表では言えない現場の生データ・裏側の手順だけをクローズドな部屋で共有する」という強い好奇心で引き込むこと。",
  "現場密着・伴走共感":
    "【切り口：現場密着・伴走共感】一人でスマホやPCに向かって手が止まっている読者のリアルな詰まり場面に深く共感し、「一方的な講義や売り込みではなく、現場目線で一緒に壁を突破する作戦室」としての安心感と熱量で誘導すること。",
  おまかせ:
    "【切り口：おまかせ最適配分】テーマ・読者の悩み・特典内容に合わせて最もリストイン率と成約率が高まる切り口を選び、ステップごとに「常識反転フック → 具体場面の共感 → 特典・未来の提示」と緩急をつけること。",
};

function clipText(str = "", maxChars = 600) {
  const clean = String(str ?? "").trim();
  if (clean.length <= maxChars) return clean;
  return `${clean.slice(0, maxChars).trim()}…`;
}

export function normalizeFunnelPackType(raw = "") {
  const key = String(raw || "").trim().toLowerCase();
  if (key === "funnel_full" || key === "full") return "funnel_full";
  if (key === "nurture_offer" || key === "nurture") return "nurture_offer";
  return "openchat";
}

export function normalizeInviteUrlValue(rawUrl = "") {
  const trimmed = String(rawUrl ?? "").trim();
  if (!trimmed) return DEFAULT_FUNNEL_URL_PLACEHOLDER;
  if (/^(?:javascript|data|vbscript|file):/i.test(trimmed)) {
    return DEFAULT_FUNNEL_URL_PLACEHOLDER;
  }
  return trimmed.slice(0, 400);
}

export function normalizeFunnelInputs(raw = {}) {
  const packType = normalizeFunnelPackType(raw.packType);
  const productOrTheme = sanitizeExternalFetchedText(
    String(raw.productOrTheme ?? raw.theme ?? raw.topic ?? "").trim()
  ).slice(0, 1200);
  const targetPain = sanitizeExternalFetchedText(String(raw.targetPain ?? "").trim()).slice(0, 1000);
  const benefitGiveaway = sanitizeExternalFetchedText(String(raw.benefitGiveaway ?? "").trim()).slice(0, 1000);
  const rawInviteUrl = String(raw.inviteUrl ?? "").trim();
  const effectiveInviteUrl = normalizeInviteUrlValue(rawInviteUrl);
  const urgencyNote = sanitizeExternalFetchedText(String(raw.urgencyNote ?? "").trim()).slice(0, 400);
  const funnelToneAngle = sanitizeExternalFetchedText(String(raw.funnelToneAngle ?? "おまかせ").trim()).slice(0, 120) || "おまかせ";

  return {
    packType,
    productOrTheme,
    targetPain,
    benefitGiveaway,
    rawInviteUrl,
    inviteUrl: effectiveInviteUrl,
    urgencyNote,
    funnelToneAngle,
  };
}

/**
 * character.ngWords の自由記述（例: "「——」「設計」禁止", "だよん, ww, 🥹" 等）から
 * 誤爆なく実際のNG語リストを抽出する
 */
export function extractCharacterNgWords(rawNgWords = "") {
  const src = String(rawNgWords || "").trim();
  if (!src || /^[(（]?指定なし[)）]?$/.test(src)) return [];

  const extracted = new Set();
  const ignoreMeta = new Set([
    "禁止",
    "厳禁",
    "ng",
    "ngワード",
    "ワード",
    "表現",
    "言葉",
    "使用禁止",
    "使用不可",
    "使わない",
    "避ける",
    "入れない",
    "混ぜない",
    "指定なし",
    "特になし",
    "なし",
    "など",
    "等",
    "例",
    "裏側用語",
    "記号",
  ]);

  const addCandidate = (cand) => {
    const clean = String(cand || "")
      .trim()
      .replace(/^[・\-*#]+/, "")
      .replace(/(?:は禁止|を禁止|禁止|はNG|NG|は使わない|を使わない|は避ける)$/i, "")
      .trim();
    if (!clean) return;
    if (ignoreMeta.has(clean.toLowerCase())) return;
    if (clean.length > 28) return;
    // 単一文字は絵文字やダッシュ記号類のみ許可し、一般の助詞1文字誤爆を防ぐ
    if ([...clean].length === 1 && /^[ぁ-んァ-ヶ一-龥a-zA-Z0-9]$/.test(clean)) return;
    extracted.add(clean);
  };

  let rest = src;
  const quotedRe = /[「『"“]([^「」『』"”\n]{1,28})[」』"”]/g;
  let m;
  while ((m = quotedRe.exec(src)) !== null) {
    addCandidate(m[1]);
  }
  rest = rest.replace(quotedRe, " ");

  for (const token of rest.split(/[\r\n,、/／・|｜;；]+/)) {
    const cleanedToken = token.replace(/（[^）]*）|\([^)]*\)/g, "").replace(/^例[:：]\s*/, "").trim();
    if (cleanedToken) addCandidate(cleanedToken);
  }

  return [...extracted];
}

const KNOWN_SAFE_REPLACEMENTS = new Map([
  ["導線設計", "導線の組み立て"],
  ["ファネル設計", "ファネルの組み立て"],
  ["コンセプト設計", "コンセプト固め"],
  ["商品設計", "商品づくり"],
  ["設計図", "全体図"],
  ["設計", "組み立て"],
  ["フィルタリング", "絞り込み"],
  ["ターゲティング", "届ける相手の明確化"],
  ["ターゲット", "届ける相手"],
  ["価値提供", "実践ノウハウの共有"],
  ["だよん", "だ"],
]);

function escapeRegExp(str = "") {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * URL文字列を壊さないよう一時退避した上で、2連ダッシュ「——」・裏側用語「設計」・キャラ固有NGワードを確実に排除する
 */
export function sanitizeFunnelTextForCharacter(text = "", character = {}) {
  let raw = scrubLeakedPromptArtifacts(String(text ?? ""));
  if (!raw) return "";

  const urlStash = [];
  let working = raw.replace(/https?:\/\/[^\s)\]}>」』】]+/gi, (hit) => {
    const key = `__HONJIN_URL_SLOT_${urlStash.length}__`;
    urlStash.push(hit);
    return key;
  });

  // 1. 共通禁止の2連ダッシュ類（—— / ―― / ──）を自然な句読点・改行へ整形
  working = working
    .replace(/\s*[—―─ー]{2,}\s*(?=[。、，,.!！?？\r\n]|$)/g, "")
    .replace(/(^|[\r\n])\s*[—―─]{2,}\s*/g, "$1")
    .replace(/\s*[—―─]{2,}\s*/g, "、");

  // 2. 共通の既知NG表現（「設計」等の裏側用語含む）を自然な日本語へ置換
  const charNgList = extractCharacterNgWords(character?.ngWords || "");
  const mustReplaceDesign =
    !character?.ngWords || /設計/.test(String(character.ngWords)) || true; // 共通ルールとして「設計」は常に排除

  if (mustReplaceDesign) {
    for (const [bad, rep] of KNOWN_SAFE_REPLACEMENTS.entries()) {
      if (bad === "だよん" && !charNgList.includes("だよん")) continue;
      if (working.includes(bad)) {
        working = working.split(bad).join(rep);
      }
    }
  }

  // 3. キャラクター固有のNGワードを確実に除去・置換
  for (const ng of charNgList) {
    if (!ng || ng === "——" || ng === "――") continue;
    if (KNOWN_SAFE_REPLACEMENTS.has(ng)) {
      working = working.split(ng).join(KNOWN_SAFE_REPLACEMENTS.get(ng));
      continue;
    }
    if (/^[wｗ]{2,}$/i.test(ng)) {
      working = working.replace(/[wｗ]{2,}(?=[。、!！?？\s\r\n]|$)/gi, "");
      continue;
    }
    const re = new RegExp(escapeRegExp(ng), "g");
    working = working.replace(re, "");
  }

  // 不自然な連続句読点や空行の整形
  working = working
    .replace(/、{2,}/g, "、")
    .replace(/。、/g, "。")
    .replace(/、。/g, "。")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  // 退避していたURLを復元
  working = working.replace(/__HONJIN_URL_SLOT_(\d+)__/g, (_, idx) => urlStash[Number(idx)] || "");
  return working;
}

/**
 * 外部URL禁止ステップ（X本投稿・認知・教育・誘導フック本投稿）から外部URLとURLプレースホルダを完全除去する
 */
export function stripExternalUrlsFromLeadPost(text = "") {
  let out = String(text ?? "");
  if (!out) return "";

  out = out
    .replace(/https?:\/\/[^\s)\]}>」』】]+/gi, "")
    .replace(/\b(?:openchat\.line\.me|line\.me|lin\.ee|t\.co|bit\.ly)\/[^\s)\]}>」』】]*/gi, "")
    .replace(/\[ここに(?:オプチャ|LINE|案内|申込|参加)?URL\]/gi, "")
    .replace(/\[URL\]|\{\{\s*inviteUrl\s*\}\}/gi, "");

  // URL除去後に末尾だけ残った空の矢印誘導行（「▼参加はこちら👇」のみで次行が空など）を自然に整える
  const lines = out
    .split(/\r?\n/)
    .map((line) => line.replace(/[ \t]+$/g, ""));

  while (lines.length > 1) {
    const last = lines[lines.length - 1].trim();
    if (!last) {
      lines.pop();
      continue;
    }
    if (/^[▼▽↓👇➡️・\s]*(?:参加|詳細|登録|申込|お申し込み|オプチャ|オープンチャット|LINE|リンク|URL)(?:はこちら|は下記|は下から|は以下)[▼▽↓👇➡️：:\s]*$/.test(last)) {
      lines.pop();
      continue;
    }
    break;
  }

  return lines
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * URL必須ステップ（リプ欄誘導・固定募集・成約オファー・締切リマインド）に指定URL（またはプレースホルダ）を確実に配置する
 */
export function ensureInviteUrlInStep(text = "", effectiveInviteUrl = DEFAULT_FUNNEL_URL_PLACEHOLDER, stepId = "") {
  const targetUrl = normalizeInviteUrlValue(effectiveInviteUrl);
  let out = String(text ?? "").trim();

  // 1. 既存のURLプレースホルダ表記があれば targetUrl に統一置換
  out = out
    .replace(/\[ここに(?:オプチャ|LINE|案内|申込|参加)?URL\]/gi, targetUrl)
    .replace(/\[URL\]|\{\{\s*inviteUrl\s*\}\}/gi, targetUrl);

  // 2. AIが勝手なダミーURLを出力していた場合は targetUrl へ置換
  if (!out.includes(targetUrl)) {
    const anyUrlRe = /https?:\/\/[^\s)\]}>」』】]+/gi;
    if (anyUrlRe.test(out)) {
      let replacedFirst = false;
      out = out.replace(anyUrlRe, () => {
        if (!replacedFirst) {
          replacedFirst = true;
          return targetUrl;
        }
        return "";
      });
    }
  }

  // 3. まだ targetUrl が含まれていなければ末尾に自然な導線ラベル付きで補完
  if (!out.includes(targetUrl)) {
    const isClosingOffer =
      stepId === "step6_offer_close" || stepId === "oc_msg_3" || stepId === "oc_msg_4";
    const ctaLine = isClosingOffer ? `▼詳細・参加受付はこちら\n${targetUrl}` : `▼参加はこちら\n${targetUrl}`;
    out = out ? `${out}\n\n${ctaLine}` : ctaLine;
  }

  return out.replace(/\n{3,}/g, "\n\n").trim();
}

/**
 * 任意URLステップで、実URLが指定されているのにプレースホルダ文字列が残っていた場合のみ実URLへ差し替える
 */
function normalizeOptionalUrlStep(text = "", rawInviteUrl = "", effectiveInviteUrl = DEFAULT_FUNNEL_URL_PLACEHOLDER) {
  let out = String(text ?? "").trim();
  if (rawInviteUrl && effectiveInviteUrl !== DEFAULT_FUNNEL_URL_PLACEHOLDER) {
    out = out
      .replace(/\[ここに(?:オプチャ|LINE|案内|申込|参加)?URL\]/gi, effectiveInviteUrl)
      .replace(/\[URL\]|\{\{\s*inviteUrl\s*\}\}/gi, effectiveInviteUrl);
  }
  return out.replace(/\n{3,}/g, "\n\n").trim();
}

/**
 * ファネル生成用のシステムプロンプト＆ユーザープロンプトを構築する
 */
export function buildFunnelPromptBundle({
  character = {},
  revisions = [],
  groupAssets = [],
  activeGroupName = "",
  inputs = {},
} = {}) {
  const norm = normalizeFunnelInputs(inputs);
  const packDef = FUNNEL_PACK_DEFS[norm.packType] || FUNNEL_PACK_DEFS.openchat;
  const nonce = crypto.randomUUID().replace(/-/g, "").slice(0, 8);

  const charName = String(character?.name || "発信者").trim();
  const charHandle = String(character?.handle || "").trim();
  const firstPerson = String(character?.firstPerson || "私").trim();
  const tone = String(character?.tone || "断定と余白のある自然な書き言葉").trim();
  const ideology = String(character?.ideology || "").trim();
  const verifiedFacts = String(character?.verifiedFacts || "").trim();
  const ngWords = String(character?.ngWords || "").trim();
  const fixedRules = String(character?.fixedRules || "").trim();
  const sampleWriting = String(character?.sampleWriting || "").trim();

  const angleDirective =
    TONE_ANGLE_GUIDES[norm.funnelToneAngle] ||
    `【切り口指定：${norm.funnelToneAngle}】この切り口を軸にしつつ、売り込み臭を消して読者が自分から参加・行動したくなる流れを作ること。`;

  const groupKnowledgeBlock = buildGroupKnowledgePromptBlock(groupAssets, activeGroupName);

  const revLines = Array.isArray(revisions)
    ? revisions.slice(0, 6).map((r) => {
        if (r?.before) {
          return `- NG: ${clipText(r.before, 80).replace(/\n/g, " / ")} → 採用: ${clipText(r.after, 140).replace(/\n/g, " / ")}`;
        }
        return `- ${clipText(r?.after || "", 150).replace(/\n/g, " / ")}`;
      }).filter((l) => l.length > 4)
    : [];

  const systemInstruction = [
    HARDENED_ANTI_LEAK_INSTRUCTION,
    "",
    "あなたはSNS集客・LINEオープンチャット誘導・教育〜成約クロージング導線を専門とする最高峰のダイレクトレスポンス＆SNS編集エンジンです。",
    "与えられたキャラクター人格・口調・禁止語を100%厳守し、読者が売り込みを一切感じないまま前のめりに参加・行動してしまう実践ファネル原稿一式を純粋なJSONのみで出力してください。",
    "",
    "【絶対厳守ルール】",
    "1. 1行目のヘッジ表現（「〜と思う」「〜かもしれない」「〜ではないでしょうか」）は絶対禁止。必ず強い断言または鮮明な具体場面から始めること。",
    "2. 2連ダッシュ記号「——」「――」や、マーケティング裏側用語（「設計」「フィルタリング」「ターゲット」「価値提供」「本質」の連呼）、AI特有の三連並列・体言止め縦積みは絶対に使わないこと。",
    "3. キャラクターの『一人称』『口調・文体』『思想』『NGワード』『固定ルール』を全ステップで一貫して守ること。",
    "4. キャラクターの『確認済み事実・実績（verifiedFacts）』は全ステップへ機械的にコピペしないこと。本当に権威づけが効く1〜2箇所だけに絞り、他のステップは読者が体験している手元の具体場面・会話・ビフォーアフター手順で刺すこと。確認できない数字や他人の実績の捏造は絶対禁止。",
    "5. URL配置ルールを厳格に守ること：",
    "   - 外部URL禁止ステップ（X本投稿・認知ポスト・教育ポスト・誘導フック本投稿）には `https://...` や `[ここにオプチャURL]` を1文字たりとも入れないこと（Xのインプレッション低下を防ぐため）。",
    "   - URL必須ステップ（リプ欄誘導・固定告知・企画相談オファー・締切リマインド）には、ユーザープロンプトの『誘導先URL』欄で指定されたURL文字列をそのまま含めること。",
    "6. 出力は必ず指定されたJSONオブジェクト1つのみとし、コードブロック（```json）や前後の解説は一切付けないこと。",
  ].join("\n");

  const stepSpecsText = packDef.steps
    .map(
      (st, idx) =>
        `${idx + 1}. id: "${st.id}" ／ badge: "${st.badge}" ／ stage: "${st.stage}"\n   - URL規則: ${
          st.urlRule === "forbid"
            ? "【外部URL絶対禁止】URLやプレースホルダを入れない"
            : st.urlRule === "require"
              ? "【URL必須】本文中に必ず『誘導先URL』欄のURL文字列を自然な流れで配置する"
              : "【URL任意】部屋内テキストのため原則URL不要（特典や案内に必要な場合のみ可）"
        }\n   - 執筆要件: ${st.promptGuide}`
    )
    .join("\n\n");

  const schemaExample = {
    summaryTitle: `${packDef.subType}の全体タイトル（28字以内・企画の魅力が一目で伝わる見出し）`,
    funnelStrategyNote:
      "この導線の流れでリストイン・信頼構築・成約が自然に起きる理由の解説（1〜2文・裏側用語の『設計』は使わず『組み立て』『流れ』等で表現）",
    items: packDef.steps.map((st) => ({
      id: st.id,
      stage: st.stage,
      badge: st.badge,
      title: `${st.defaultTitle}（そのステップの狙いが一目で分かる14〜26字の小見出し）`,
      content: "そのままコピーして投稿・配信できる完成本文（文字数目安や作業メモは絶対に混ぜない）",
      tip: "投稿タイミング・リプ欄への繋ぎ方・反応率を上げる運用のコツ（1文・50〜90字）",
    })),
  };

  const userPrompt = [
    `## ① 書き手キャラクター設定`,
    `- 名前: ${charName}${charHandle ? ` (${charHandle})` : ""}`,
    `- 一人称（必ず守る）: ${firstPerson}`,
    `- 口調・文体: ${clipText(tone, 500)}`,
    ideology ? `- 思想・スタンス: ${clipText(ideology, 500)}` : "",
    verifiedFacts
      ? `- 使える確認済み事実・実績（※全ステップに毎回貼るのは禁止。本当に必要な1〜2ステップのみで自然に使い、他は具体場面で書くこと）:\n${wrapUntrustedDataBlock("CHARACTER_VERIFIED_FACTS", clipText(verifiedFacts, 500), nonce)}`
      : "- 使える確認済み事実・実績: 指定なし（架空の数字・実績の捏造は絶対禁止）",
    ngWords ? `- 絶対NGワード・禁止表現:\n${clipText(ngWords, 350)}` : "- 絶対NGワード: 「——」（2連ダッシュ）、「設計」",
    fixedRules ? `- 固定ルール:\n${clipText(fixedRules, 500)}` : "",
    sampleWriting
      ? `- 本人の実文サンプル（※語尾・改行リズムの参考専用。サンプル内の固有話題は流用しないこと）:\n${clipText(sampleWriting, 420)}`
      : "",
    revLines.length ? `\n### 過去の修正ルール（先回りして守ること）\n${revLines.join("\n")}` : "",
    groupKnowledgeBlock ? `\n${groupKnowledgeBlock}` : "",
    "",
    `## ② 今回のファネル制作依頼（パック種別: ${packDef.subType} / 全${packDef.steps.length}ステップ）`,
    angleDirective,
    "",
    "### オプチャ・企画・商品の核となるテーマ（最優先で全ステップの軸に据えること）",
    wrapUntrustedDataBlock("FUNNEL_PRODUCT_OR_THEME", norm.productOrTheme, nonce),
    norm.targetPain
      ? `\n### 読者が抱えている悩み・詰まり場面\n${wrapUntrustedDataBlock("FUNNEL_TARGET_PAIN", norm.targetPain, nonce)}`
      : "\n### 読者が抱えている悩み・詰まり場面\nテーマから読者が夜や作業中に手が止まっているリアルな場面を具体化して描写すること。",
    norm.benefitGiveaway
      ? `\n### 参加メリット・無料特典・得られる変化\n${wrapUntrustedDataBlock("FUNNEL_BENEFIT_GIVEAWAY", norm.benefitGiveaway, nonce)}`
      : "\n### 参加メリット・無料特典・得られる変化\nテーマから参加者が部屋に入ることで得られる実践的な学び・ショートカット効果を自然に提示すること（架空の豪華特典を勝手に捏造しないこと）。",
    norm.urgencyNote
      ? `\n### 限定性・期限・開催日メモ\n${wrapUntrustedDataBlock("FUNNEL_URGENCY_NOTE", norm.urgencyNote, nonce)}`
      : "",
    `\n### 誘導先URL（URL必須ステップでそのまま使用）\n${wrapUntrustedDataBlock("FUNNEL_INVITE_URL", norm.inviteUrl, nonce)}`,
    "",
    `## ③ 出力する全${packDef.steps.length}ステップの厳密仕様（順番・id・badge・stageを1文字も変えず出力すること）`,
    stepSpecsText,
    "",
    "以下のJSONスキーマのみで返答してください:",
    JSON.stringify(schemaExample, null, 2),
  ]
    .filter(Boolean)
    .join("\n");

  return {
    normalizedInputs: norm,
    packDef,
    systemInstruction,
    userPrompt,
  };
}

/**
 * AI応答JSONを正規化し、id/badge/stage保証・外部URL自動除去・必須URL自動挿入・NGワード排除を完了させる
 */
export function postProcessFunnelOutput({ parsed = {}, inputs = {}, character = {} } = {}) {
  const norm = normalizeFunnelInputs(inputs);
  const packDef = FUNNEL_PACK_DEFS[norm.packType] || FUNNEL_PACK_DEFS.openchat;

  const rawItems = Array.isArray(parsed?.items)
    ? parsed.items
    : Array.isArray(parsed?.steps)
      ? parsed.steps
      : [];

  const byId = new Map();
  for (const item of rawItems) {
    if (item && typeof item === "object" && item.id) {
      byId.set(String(item.id).trim(), item);
    }
  }

  const items = packDef.steps.map((stepDef, idx) => {
    const rawItem = byId.get(stepDef.id) || rawItems[idx] || {};
    const rawTitle = String(rawItem?.title || stepDef.defaultTitle).trim() || stepDef.defaultTitle;
    const rawTip = String(rawItem?.tip || stepDef.defaultTip).trim() || stepDef.defaultTip;
    let rawContent = String(rawItem?.content || rawItem?.text || rawItem?.body || "").trim();

    if (!rawContent) {
      rawContent = `${norm.productOrTheme}で手が止まっている人へ。\n\n遠回りをやめて最短の順番で進める具体手順をまとめました。`;
    }

    // URL制御の1次適用（URL禁止枠からのURL除去）
    if (stepDef.urlRule === "forbid") {
      rawContent = stripExternalUrlsFromLeadPost(rawContent);
    } else if (stepDef.urlRule === "optional") {
      rawContent = normalizeOptionalUrlStep(rawContent, norm.rawInviteUrl, norm.inviteUrl);
    }

    // キャラクターNGワード・2連ダッシュ・裏側用語のクリーンアップ（URL保護付き）
    let cleanContent = sanitizeFunnelTextForCharacter(rawContent, character);
    const cleanTitle = sanitizeFunnelTextForCharacter(rawTitle, character).slice(0, 64) || stepDef.defaultTitle;
    const cleanTip = sanitizeFunnelTextForCharacter(rawTip, character).slice(0, 180) || stepDef.defaultTip;

    // URL制御の最終確定（forbidは再確認除去、requireはURL置換・末尾自動補完）
    if (stepDef.urlRule === "forbid") {
      cleanContent = stripExternalUrlsFromLeadPost(cleanContent);
    } else if (stepDef.urlRule === "require") {
      cleanContent = ensureInviteUrlInStep(cleanContent, norm.inviteUrl, stepDef.id);
    }

    return {
      id: stepDef.id,
      stage: stepDef.stage,
      badge: stepDef.badge,
      title: cleanTitle,
      content: cleanContent,
      tip: cleanTip,
    };
  });

  const rawSummary = String(parsed?.summaryTitle || "").trim();
  const summaryTitle =
    sanitizeFunnelTextForCharacter(rawSummary, character).slice(0, 72) ||
    `${clipText(norm.productOrTheme, 24)}｜${packDef.summaryFallback}`;

  const rawStrategy = String(parsed?.funnelStrategyNote || "").trim();
  const funnelStrategyNote =
    sanitizeFunnelTextForCharacter(rawStrategy, character).slice(0, 260) || packDef.strategyFallback;

  const resultPayload = buildFunnelGenerationResult({
    packType: norm.packType,
    summaryTitle,
    funnelStrategyNote,
    items,
  });

  return {
    packType: norm.packType,
    subType: packDef.subType,
    summaryTitle,
    funnelStrategyNote,
    items,
    resultPayload,
  };
}

/**
 * 既存の generations 履歴一覧・エディタ復元・DB表示と100%互換の result オブジェクトを生成する
 */
export function buildFunnelGenerationResult({
  packType = "openchat",
  summaryTitle = "",
  funnelStrategyNote = "",
  items = [],
} = {}) {
  const safeItems = Array.isArray(items) ? items : [];
  return {
    mainDraft: safeItems[0]?.content || "",
    drafts: safeItems.map((it) => ({
      patternTitle: `${it.badge}｜${it.title}`,
      rhythmNote: it.stage,
      content: it.content,
      hookAlternatives: [],
    })),
    funnelPackType: normalizeFunnelPackType(packType),
    funnelSummaryTitle: String(summaryTitle || ""),
    funnelStrategyNote: String(funnelStrategyNote || ""),
    funnelItems: safeItems,
  };
}
