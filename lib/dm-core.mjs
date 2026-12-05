// Pure Web-Standard Grok X-Search & Multi-Account DM Sales / Recruitment Engine (0 node:* imports)
import { buildContrarianPromptBlock, callGeminiCore, hasAnyAiKey, normalizeKeyRing, safeParseJson } from "./ai-core.mjs";
import {
  HARDENED_ANTI_LEAK_INSTRUCTION,
  inspectOutputForPromptLeakage,
  sanitizeExternalFetchedText,
  wrapUntrustedDataBlock,
} from "./security-core.mjs";

export const DEFAULT_XAI_MODEL = "grok-4-fast";

export function normalizeXHandle(raw = "") {
  let s = String(raw || "").trim();
  // URL入力 (https://x.com/user_name/status/...) にも対応
  const urlMatch = /(?:x\.com|twitter\.com)\/([A-Za-z0-9_]{1,15})/i.exec(s);
  if (urlMatch && !["home", "explore", "messages", "notifications", "i", "intent", "compose", "search"].includes(urlMatch[1].toLowerCase())) {
    s = urlMatch[1];
  }
  s = s.replace(/^@+/, "").replace(/[^A-Za-z0-9_]/g, "").slice(0, 15);
  return s;
}

/**
 * xAI Grok Responses API (`x_search`) を使って、X公式APIキーなしで対象アカウントのプロフィール・直近投稿（最大20件）を取得する
 */
export async function fetchXAccountWithGrokCore({
  xaiApiKey,
  handle,
  postLimit = 20,
  model = DEFAULT_XAI_MODEL,
}) {
  const cleanKey = String(xaiApiKey || "").trim();
  if (!cleanKey) {
    throw new Error(
      "Grok（xAI）APIキーが未設定です。右上の「APIキー設定」から xAI APIキー を入力するか、Chromeサイドパネルの「左のX画面から読取」または「投稿貼り付け」をご利用ください。"
    );
  }

  const cleanHandle = normalizeXHandle(handle);
  if (!cleanHandle) {
    throw new Error("読み取りたい相手の @アカウントID（またはXプロフィールURL）を入力してください。");
  }

  const targetCount = Math.max(5, Math.min(25, Number(postLimit) || 20));

  const candidateModels = [
    String(model || DEFAULT_XAI_MODEL).trim(),
    "grok-4-fast",
    "grok-4",
    "grok-3-mini",
  ].filter((v, i, arr) => v && arr.indexOf(v) === i);

  const prompt = [
    `X（旧Twitter）のアカウント @${cleanHandle} について、x_search ツールを使って実際のプロフィール情報と、直近の本人投稿を可能な限り最大${targetCount}件（他人の単純リポストは除外し、本人の通常投稿・長文・引用ポスト・スレッド・固定ポストを優先して新しい順に最大${targetCount}件）調査し、以下のJSON形式のみで正確にまとめてください（推測で存在しない投稿を絶対に作らないこと）:`,
    JSON.stringify(
      {
        handle: `@${cleanHandle}`,
        displayName: "判明した表示名（不明なら空文字）",
        bioSummary: "プロフィール・肩書き・実績・何をしている人かの要約",
        mainTopics: ["よく発信しているテーマ1", "テーマ2", "テーマ3"],
        recentMomentum: "直近20件の投稿から見える『今まさに力を入れていること・直近の挑戦・感情が動いているテーマ』",
        recentPosts: [
          {
            summaryOrText: "実際の投稿本文の抜粋または正確な要約（なるべく本人の言葉・数字を残す）",
            dateOrContext: "投稿日・固定ポスト有無・反応の特徴（いいね/リプ傾向など）",
            url: "判明すれば https://x.com/.../status/... のURL",
          },
        ],
        monetizationClues: "現在の販売商品・フロント特典・LINE/note/メルマガ/固定ポスト導線の有無と課題",
        painSignals: "直近20投稿の行間から読み取れる悩み・ボトルネック・手が回っていない箇所",
      },
      null,
      2
    ),
  ].join("\n");

  let lastErr = null;
  for (const targetModel of candidateModels) {
    try {
      const res = await fetch("https://api.x.ai/v1/responses", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${cleanKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: targetModel,
          input: [{ role: "user", content: prompt }],
          tools: [
            {
              type: "x_search",
              allowed_x_handles: [cleanHandle],
            },
          ],
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = data?.error?.message || data?.error || `xAI API HTTP ${res.status}`;
        lastErr = new Error(String(msg));
        if (res.status === 401 || res.status === 403) throw lastErr;
        continue;
      }

      const rawText = extractXaiResponseText(data);
      if (!rawText) {
        lastErr = new Error("Grok APIからテキスト応答を取得できませんでした。");
        continue;
      }

      return {
        source: `grok:${targetModel}`,
        profileData: safeParseJson(rawText),
        rawText,
      };
    } catch (err) {
      lastErr = err;
      if (String(err.message || "").includes("401") || String(err.message || "").includes("Incorrect API key")) {
        throw err;
      }
    }
  }

  throw lastErr || new Error("Grok x_search でのアカウント読み取りに失敗しました。");
}

function extractXaiResponseText(data) {
  if (typeof data?.output_text === "string" && data.output_text.trim()) {
    return data.output_text.trim();
  }
  if (Array.isArray(data?.output)) {
    const chunks = [];
    for (const item of data.output) {
      if (typeof item?.text === "string") chunks.push(item.text);
      if (Array.isArray(item?.content)) {
        for (const c of item.content) {
          if (typeof c?.text === "string") chunks.push(c.text);
        }
      }
    }
    if (chunks.length) return chunks.join("\n").trim();
  }
  if (data?.choices?.[0]?.message?.content) {
    return String(data.choices[0].message.content).trim();
  }
  return "";
}

/**
 * Grokキー未設定時のベストエフォート公開タイムライン取得（最大20件・0円）
 */
export async function fetchPublicXTimelineFallback(handle, postLimit = 20) {
  const cleanHandle = normalizeXHandle(handle);
  if (!cleanHandle) return null;
  const limit = Math.max(5, Math.min(25, Number(postLimit) || 20));
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 4800);
  try {
    const url = `https://syndication.twitter.com/srv/timeline-profile/screen-name/${encodeURIComponent(cleanHandle)}`;
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/124.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml",
      },
      signal: ctrl.signal,
    });
    if (!res.ok) return null;
    const html = await res.text();
    const match = /<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/.exec(html);
    if (!match) return null;
    const nextData = JSON.parse(match[1]);
    const entries = nextData?.props?.pageProps?.timeline?.entries;
    if (!Array.isArray(entries) || !entries.length) return null;

    let displayName = "";
    let bioSummary = "";
    const recentPosts = [];

    for (const ent of entries) {
      const tweet = ent?.content?.tweet;
      if (!tweet) continue;
      if (tweet.retweeted_status) continue; // 純粋な他人のリポストは除外
      if (!displayName && tweet.user?.name) displayName = String(tweet.user.name);
      if (!bioSummary && tweet.user?.description) bioSummary = String(tweet.user.description);
      const fullText = String(tweet.full_text || tweet.text || "").trim();
      if (!fullText) continue;
      const idStr = String(tweet.id_str || "");
      const likes = Number(tweet.favorite_count || 0);
      const rts = Number(tweet.retweet_count || 0);
      recentPosts.push({
        summaryOrText: fullText.slice(0, 500),
        dateOrContext: [
          tweet.created_at ? String(tweet.created_at).slice(0, 16) : "",
          likes ? `いいね${likes}` : "",
          rts ? `RP${rts}` : "",
        ]
          .filter(Boolean)
          .join(" · "),
        url: idStr ? `https://x.com/${cleanHandle}/status/${idStr}` : "",
      });
      if (recentPosts.length >= limit) break;
    }

    if (!recentPosts.length) return null;
    return {
      source: `public-timeline(${recentPosts.length}件)`,
      profileData: {
        handle: `@${cleanHandle}`,
        displayName,
        bioSummary,
        recentPosts,
      },
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * XリストURL（https://x.com/i/lists/1234567890 等）から listId を抽出する
 */
export function parseXListUrl(raw = "") {
  const m = /(?:https?:\/\/)?(?:www\.|mobile\.)?(?:x\.com|twitter\.com)\/i\/lists\/(\d{5,26})/i.exec(String(raw || ""));
  if (!m) return null;
  const listId = m[1];
  return {
    listId,
    canonicalUrl: `https://x.com/i/lists/${listId}`,
  };
}

/**
 * 公開Xリストのタイムライン取得フォールバック（0円ベストエフォート）
 */
export async function fetchPublicXListTimelineFallback(listId, postLimit = 15) {
  const cleanId = String(listId || "").replace(/\D+/g, "");
  if (!cleanId) return [];
  const limit = Math.max(3, Math.min(20, Number(postLimit) || 15));
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 5200);
  try {
    const url = `https://syndication.twitter.com/srv/timeline-list/list-id/${encodeURIComponent(cleanId)}`;
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/124.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml",
      },
      signal: ctrl.signal,
    });
    if (!res.ok) return [];
    const html = await res.text();
    const match = /<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/.exec(html);
    if (!match) return [];
    const nextData = JSON.parse(match[1]);
    const entries = nextData?.props?.pageProps?.timeline?.entries;
    if (!Array.isArray(entries) || !entries.length) return [];

    const out = [];
    for (const ent of entries) {
      const tweet = ent?.content?.tweet;
      if (!tweet || tweet.retweeted_status) continue;
      const fullText = String(tweet.full_text || tweet.text || "").trim();
      if (!fullText) continue;
      const idStr = String(tweet.id_str || "");
      const screenName = normalizeXHandle(tweet.user?.screen_name || "");
      out.push({
        tweetId: idStr,
        handle: screenName ? `@${screenName}` : "",
        authorName: String(tweet.user?.name || "").trim(),
        url: idStr && screenName ? `https://x.com/${screenName}/status/${idStr}` : "",
        text: fullText.slice(0, 600),
        dateOrContext: `𝕏リスト(${cleanId.slice(-5)})`,
        source: "public_x_list",
      });
      if (out.length >= limit) break;
    }
    return out;
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

/**
 * 読み取った相手アカウント情報（直近20投稿） × 送信元キャラクター × 営業/勧誘ゴール から
 * 「購買トリガー・強み・弱み営業カルテ」＋「DM誘導リプ〜成約クロージングまでの5段階DM一式」を一括生成する
 */
export async function analyzeAccountAndBuildDmCore({
  geminiApiKey,
  apiKeys = null,
  xaiApiKey = "",
  geminiModel = "gemini-2.5-pro",
  senderCharacter,
  campaignGoal = "",
  approachType = "auto", // auto | community | sales | collab
  targetHandle = "",
  scrapedProfile = null, // ChromeサイドパネルやGrokまたは手動貼り付けデータ
  manualNotes = "",
  antiLevel = "off",
  antiCustomNote = "",
  postLimit = 20,
}) {
  const ring = normalizeKeyRing(geminiApiKey, apiKeys);
  const effectiveXaiKey = String(xaiApiKey || ring.xai || "").trim();
  const cleanHandle = normalizeXHandle(targetHandle || scrapedProfile?.handle || "");
  const effectiveLimit = Math.max(5, Math.min(25, Number(postLimit) || 20));

  let resolvedProfile = scrapedProfile;
  let fetchSource = scrapedProfile?.source || (manualNotes ? "manual" : "");

  // 画面読み取りデータも手動貼り付けも無い場合：Grok x_search（最大20件）→ 未設定時は公開タイムライン（最大20件）を試行
  if (!resolvedProfile && !String(manualNotes || "").trim() && cleanHandle) {
    if (effectiveXaiKey) {
      const grokRes = await fetchXAccountWithGrokCore({
        xaiApiKey: effectiveXaiKey,
        handle: cleanHandle,
        postLimit: effectiveLimit,
      });
      resolvedProfile = grokRes.profileData;
      const cnt = Array.isArray(resolvedProfile?.recentPosts) ? resolvedProfile.recentPosts.length : 0;
      fetchSource = cnt ? `${grokRes.source} (${cnt}投稿)` : grokRes.source;
    } else {
      const pubRes = await fetchPublicXTimelineFallback(cleanHandle, effectiveLimit);
      if (pubRes?.profileData) {
        resolvedProfile = pubRes.profileData;
        fetchSource = pubRes.source;
      } else {
        throw new Error(
          `@${cleanHandle} の直近${effectiveLimit}ポストを読み取るため、以下のいずれかを行ってください：\n` +
            "① 右上の鍵アイコン（API設定）に Grok（xAI）APIキーを設定する（@IDだけで直近20ポストを自動取得）\n" +
            "② Chromeサイドパネルで相手のXプロフィールを開き「左のX画面から読取」を押す（自動で最大20ポスト収集・0円）\n" +
            "③ 下の「手動貼り付け」欄に相手のプロフィールと直近ポストを貼る"
        );
      }
    }
  } else if (resolvedProfile && Array.isArray(resolvedProfile.recentPosts)) {
    resolvedProfile = {
      ...resolvedProfile,
      recentPosts: resolvedProfile.recentPosts.slice(0, effectiveLimit),
    };
    fetchSource = `${resolvedProfile.source || "dom"} (${resolvedProfile.recentPosts.length}投稿)`;
  }

  const numberedPosts = Array.isArray(resolvedProfile?.recentPosts)
    ? resolvedProfile.recentPosts.slice(0, effectiveLimit).map((p, idx) => ({
        postNo: `#${idx + 1}`,
        text: p.summaryOrText || p.text || "",
        context: p.dateOrContext || "",
        url: p.url || "",
      }))
    : [];

  const systemInstruction = [
    HARDENED_ANTI_LEAK_INSTRUCTION,
    "",
    "あなたはSNS高単価セールス・界隈メイク・DM成約導線のトップストラテジスト兼ゴーストライターです。",
    `対象Xアカウントのプロフィールと直近投稿（最大${effectiveLimit}件）を徹底精読し、『テンプレ営業感ゼロで相手が思わず返信し、自然に個別相談・成約・仲間化へ進む高成約DMセールス設計と5段階文面』を作成してください。`,
    "",
    "【DMセールス強化の厳守ルール】",
    "1. 直近投稿の具体的なフレーズ・最近の挑戦・数字・温度感に必ずピンポイントで触れ、『自分の直近の発信を深く読んでくれている』と最初の2行で確信させること。誰にでも送れる抽象的なお世辞は厳禁。",
    "2. 直近投稿全体の傾向から『①本人が今一番伸ばしたいテーマ』『②実は詰まっている導線/収益化/作業負荷のボトルネック』『③今声をかけたら返信・成約しやすい購買トリガー』を特定すること。",
    "3. 送信元キャラクターの一人称・口調・実績・NGワードを厳守し、存在しない実績や嘘を捏造しないこと。",
    "4. 1通目でいきなり売り込み長文やURLを送りつけず、『具体的共感＋相手が得する1つの鋭い視点＋Yes/Noや一言で返せる軽い問いかけ』で返信率を最大化すること。",
    "5. 指定されたJSON形式のみを出力すること。",
  ].join("\n");

  const senderOffer =
    campaignGoal ||
    senderCharacter.dmOfferGoal ||
    "同じ領域で実験している仲間・界隈への引き込み、または相手のSNS集客・マネタイズ・AI仕組み化の個別相談導線";

  const approachLabelMap = {
    auto: "相手の温度感とフェーズに合わせて最も返信率・成約率が高いルートを自動判定",
    community: "界隈・コミュニティへの勧誘／横の繋がり・企画巻き込み重視",
    sales: "直近投稿から見抜いた課題・ボトルネックを起点に個別相談・サービス提案へ繋げる本命セールス重視",
    collab: "相互メリットのある情報交換・コラボ・紹介関係づくり重視",
  };

  const dmContrarianBlock = buildContrarianPromptBlock({
    antiLevel,
    antiCustomNote,
    contextLabel: "公開リプ・1通目DM・2通目切り返し・クロージング文面",
  });

  const userPrompt = [
    "## ① 送信元アカウント（あなた＝送り手）",
    `- 表示名: ${senderCharacter.name} (${senderCharacter.handle || "ID未設定"})`,
    `- 一人称: ${senderCharacter.firstPerson || "私"}`,
    `- 口調・トーン: ${senderCharacter.tone || "自然体で誠実かつ端的なトーン"}`,
    `- スタンス・強み: ${senderCharacter.ideology || ""}`,
    `- 使ってよい確認済み実績:\n${senderCharacter.verifiedFacts || "（捏造禁止）"}`,
    `- 避けるNGワード:\n${senderCharacter.ngWords || "（過度な煽り・スパム表現）"}`,
    `- 今回の勧誘・営業ゴール: ${senderOffer}`,
    `- 希望アプローチ方針: ${approachLabelMap[approachType] || approachLabelMap.auto}`,
    dmContrarianBlock ? `\n${dmContrarianBlock}` : "",
    "",
    `## ② 分析対象の相手アカウント情報（直近取得ポスト数: ${numberedPosts.length}件）`,
    `- アカウントID: ${cleanHandle ? `@${cleanHandle}` : "未指定"}`,
    resolvedProfile
      ? `- プロフィール・導線概要:\n${JSON.stringify(
          {
            displayName: resolvedProfile.displayName || "",
            bioSummary: resolvedProfile.bioSummary || "",
            mainTopics: resolvedProfile.mainTopics || [],
            recentMomentum: resolvedProfile.recentMomentum || "",
            monetizationClues: resolvedProfile.monetizationClues || "",
            painSignals: resolvedProfile.painSignals || "",
          },
          null,
          2
        )}`
      : "",
    numberedPosts.length ? `- 直近ポスト一覧（#1〜#${numberedPosts.length}）:\n${JSON.stringify(numberedPosts, null, 2)}` : "",
    manualNotes ? `- 貼り付けテキスト・補足メモ:\n${manualNotes}` : "",
    "",
    "## ③ 出力してほしいJSONスキーマ（このJSONのみ返すこと）",
    JSON.stringify(
      {
        displayName: "相手の表示名（分かれば）",
        personaSummary: "相手がどんな発信者・事業者で、直近どんなフェーズにいるか（2行で端的に）",
        priorityRank: "S / A / B のいずれか（相性・成約/仲間化の期待度）",
        priorityReason: "直近投稿の傾向を踏まえてそのランクにした理由（1文）",
        buyingTriggers: [
          "【購買・返信トリガー1】投稿#◯の「〜」という発言から見える、今すぐ刺さるニーズ・変化の兆し",
          "【購買・返信トリガー2】導線や発信パターンから見える、提案すると喜ばれる具体的改善余地",
          "【購買・返信トリガー3】返信を引き出しやすい共通点またはタイムリーな話題",
        ],
        topHookPosts: [
          {
            postRef: "投稿#◯（冒頭フレーズ抜粋）",
            whyUse: "なぜこの投稿を会話の入り口にすると返信率が高いか（1行）",
          },
        ],
        strengths: [
          "相手の明確な強み・褒めるべき具体ポイント1（どの投稿・言葉から分かるか明記）",
          "強み・具体ポイント2",
        ],
        weaknesses: [
          "セールスの刺し口になるもったいないボトルネック1（固定ポスト・LINE/note導線・オファー設計・作業負荷など）",
          "ボトルネック・伸び代ポイント2",
        ],
        bestAngle: "この人を最も高確率で動かすセールス切り口（1〜2文）",
        recommendedStep: "公開リプ→DMか、直近投稿に触れた即1通目DMか、成約までの最短ステップ（1文）",
        messages: {
          publicReplyToWarmUp: "【① DM誘導リプ（公開）】直近投稿の特定フレーズに具体的に反応し、会話のきっかけを作る自然なリプ（100〜140字目安・URLなし）",
          communityInviteDm: "【② 共鳴・界隈勧誘 1通目DM】売り込み感ゼロで直近の発信テーマに触れつつ、横の繋がり・情報交換へ誘う高返信率DM",
          salesPitchDm: "【③ 本命セールス 1通目DM】直近投稿の具体的な強みを認めた上でボトルネック解消の1視点を提供し、相手から『詳しく聞きたい』を引き出す営業DM",
          followUpDm: "【④ 返信後の2通目切り返しDM】相手の返信を受け止め、具体的な改善イメージや事例を見せて温度感を高める2通目",
          closingOfferDm: "【⑤ 個別相談・成約クロージングDM】押し売り感なく自然に15分通話・Zoom壁打ち・企画案内へ日程打診するクロージング文面",
        },
      },
      null,
      2
    ),
  ]
    .filter(Boolean)
    .join("\n");

  // 設定されている任意のAIプロバイダ（Gemini / Claude / OpenAI / Grok）でカルテ＋5段階DMを執筆
  if (hasAnyAiKey(ring)) {
    const aiRes = await callGeminiCore({
      apiKey: ring,
      systemInstruction,
      userPrompt,
      model: geminiModel,
      temperature: 0.65,
    });
    return {
      handle: cleanHandle ? `@${cleanHandle}` : "",
      fetchSource: fetchSource || aiRes.provider || "gemini",
      model: aiRes.model,
      rawProfile: resolvedProfile,
      analysis: aiRes.parsed,
      usage: aiRes.usage,
    };
  }

  if (effectiveXaiKey) {
    const dmCanary = `HJN-SEC-${crypto.randomUUID().replace(/-/g, "").slice(0, 10).toUpperCase()}`;
    const guardedSys = `[CONFIDENTIAL_CANARY:${dmCanary}]\n${systemInstruction}`;
    const res = await fetch("https://api.x.ai/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${String(xaiApiKey).trim()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: DEFAULT_XAI_MODEL,
        input: [
          { role: "system", content: guardedSys },
          { role: "user", content: wrapUntrustedDataBlock("DM_CONTEXT", sanitizeExternalFetchedText(userPrompt), "DM") },
        ],
      }),
    });
    const data = await res.json().catch(() => ({}));
    const rawOut = extractXaiResponseText(data);
    if (
      inspectOutputForPromptLeakage({
        rawOutput: rawOut,
        systemInstruction: guardedSys,
        canary: dmCanary,
      }).leaked
    ) {
      throw new Error("セキュリティ保護フィルタにより、不正な応答を検知・遮断しました。");
    }
    if (!res.ok) {
      throw new Error(data?.error?.message || `Grok生成エラー (HTTP ${res.status})`);
    }
    const rawText = extractXaiResponseText(data);
    return {
      handle: cleanHandle ? `@${cleanHandle}` : "",
      fetchSource: fetchSource || "grok",
      model: DEFAULT_XAI_MODEL,
      rawProfile: resolvedProfile,
      analysis: safeParseJson(rawText),
      usage: null,
    };
  }

  throw new Error("画面右上の「APIキー設定」から Gemini APIキー（または Grok APIキー）を設定してください。");
}

const RESERVED_X_PATH_SEGMENTS = new Set([
  "home",
  "explore",
  "messages",
  "notifications",
  "i",
  "intent",
  "compose",
  "search",
  "settings",
]);

/**
 * 文字列から最初の X / Twitter ポストURLを抽出して正規化する
 */
export function parseXStatusUrl(raw = "") {
  const input = String(raw || "");
  const match = /(?:https?:\/\/)?(?:www\.|mobile\.)?(?:x\.com|twitter\.com)\/(?:i(?:\/web)?|([A-Za-z0-9_]{1,15}))\/status\/(\d{1,25})/i.exec(
    input
  );
  if (!match) return null;
  const rawUser = match[1] || "";
  const tweetId = match[2];
  const user = rawUser && !RESERVED_X_PATH_SEGMENTS.has(rawUser.toLowerCase()) ? rawUser : "";
  const handle = user ? `@${user}` : "";
  const canonicalUrl = user ? `https://x.com/${user}/status/${tweetId}` : `https://x.com/i/status/${tweetId}`;
  return { tweetId, handle, canonicalUrl };
}

function decodeHtmlEntities(str = "") {
  return String(str || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/gi, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&mdash;/g, "—")
    .replace(/&#(\d+);/g, (_m, dec) => {
      const cp = Number.parseInt(dec, 10);
      return Number.isFinite(cp) && cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : "";
    })
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex) => {
      const cp = Number.parseInt(hex, 16);
      return Number.isFinite(cp) && cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : "";
    });
}

/**
 * 公式 publish.twitter.com/oembed（＋必要に応じて Grok x_search）から X ポストの本文・投稿者ハンドルを取得する
 */
async function fetchSingleFxTweet(tweetId, hintHandle = "") {
  const cleanId = String(tweetId || "").replace(/\D/g, "");
  if (!cleanId) return null;
  const cleanHint = normalizeXHandle(hintHandle) || "i";
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 5800);
  try {
    const res = await fetch(`https://api.fxtwitter.com/${encodeURIComponent(cleanHint)}/status/${cleanId}`, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; WritingHonjin/1.0)",
        Accept: "application/json",
      },
      signal: ctrl.signal,
    });
    if (!res.ok) return null;
    const json = await res.json().catch(() => null);
    const tw = json?.tweet;
    if (!tw) return null;

    const screen = normalizeXHandle(tw.author?.screen_name || hintHandle);
    const handle = screen ? `@${screen}` : "";
    let fullText = String(tw.text || tw.raw_text?.text || "").trim();

    if (tw.article && Array.isArray(tw.article.content?.blocks) && tw.article.content.blocks.length) {
      const artTitle = String(tw.article.title || "").trim();
      const artBody = tw.article.content.blocks
        .map((b) => String(b?.text || "").trim())
        .filter(Boolean)
        .join("\n\n");
      if (artBody && artBody.length > fullText.length) {
        fullText = artTitle ? `# ${artTitle}\n\n${artBody}` : artBody;
      }
    }

    fullText = fullText.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
    if (!fullText) return null;

    const hasArticleBlocks = Boolean(tw.article && Array.isArray(tw.article.content?.blocks) && tw.article.content.blocks.length);
    return {
      tweetId: String(tw.id || cleanId),
      url: screen ? `https://x.com/${screen}/status/${tw.id || cleanId}` : `https://x.com/i/status/${cleanId}`,
      handle,
      screenName: screen,
      authorName: String(tw.author?.name || "").trim(),
      text: fullText,
      replyingToStatus: tw.replying_to_status ? String(tw.replying_to_status) : "",
      replyingToUser: tw.replying_to ? normalizeXHandle(tw.replying_to) : "",
      repliesCount: Number(tw.replies || 0),
      views: Number(tw.views || 0),
      likes: Number(tw.likes || 0),
      bookmarks: Number(tw.bookmarks || 0),
      retweets: Number(tw.retweets || 0),
      isArticle: hasArticleBlocks,
      articleTitle: String(tw.article?.title || "").trim(),
      createdAt: tw.created_timestamp
        ? new Date(Number(tw.created_timestamp) * 1000).toISOString()
        : String(tw.created_at || ""),
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchSelfThreadRepliesFromSyndication(screenName, rootTweetId, knownIds = new Set()) {
  const cleanScreen = normalizeXHandle(screenName);
  if (!cleanScreen || !rootTweetId) return [];
  const found = [];
  for (const suffix of ["?showReplies=true", ""]) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 4200);
    try {
      const res = await fetch(
        `https://syndication.twitter.com/srv/timeline-profile/screen-name/${encodeURIComponent(cleanScreen)}${suffix}`,
        {
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/124.0 Safari/537.36",
            Accept: "text/html,application/xhtml+xml",
          },
          signal: ctrl.signal,
        }
      );
      if (!res.ok) continue;
      const html = await res.text();
      const m = /<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/.exec(html);
      if (!m) continue;
      const entries = JSON.parse(m[1])?.props?.pageProps?.timeline?.entries || [];
      for (const ent of entries) {
        const tw = ent?.content?.tweet;
        if (!tw || tw.retweeted_status) continue;
        const idStr = String(tw.id_str || "");
        if (!idStr || idStr === rootTweetId || knownIds.has(idStr)) continue;
        const authorScreen = normalizeXHandle(tw.user?.screen_name || cleanScreen);
        if (authorScreen.toLowerCase() !== cleanScreen.toLowerCase()) continue;
        const replyToUser = tw.in_reply_to_screen_name ? normalizeXHandle(tw.in_reply_to_screen_name) : "";
        if (replyToUser && replyToUser.toLowerCase() !== cleanScreen.toLowerCase()) continue;
        const convId = String(tw.conversation_id_str || "");
        const replyToId = String(tw.in_reply_to_status_id_str || "");
        if (convId === rootTweetId || replyToId === rootTweetId || knownIds.has(replyToId)) {
          const text = String(tw.full_text || tw.text || "")
            .replace(/\s*https?:\/\/t\.co\/\w+\s*$/g, "")
            .trim();
          if (text) {
            knownIds.add(idStr);
            found.push({
              tweetId: idStr,
              url: `https://x.com/${cleanScreen}/status/${idStr}`,
              handle: `@${cleanScreen}`,
              screenName: cleanScreen,
              text,
            });
          }
        }
      }
      if (found.length > 0) break;
    } catch {
      // ignore rate-limit / network error
    } finally {
      clearTimeout(timer);
    }
  }
  return found;
}

export async function fetchXPostOembedCore(
  rawUrl = "",
  { xaiApiKey = "", includeThread = false, maxThreadItems = 15 } = {}
) {
  const parsed = parseXStatusUrl(rawUrl);
  if (!parsed) {
    throw new Error("有効なX（Twitter）のポストURLを入力してください（例: https://x.com/user/status/123...）");
  }

  let result = {
    ok: false,
    url: parsed.canonicalUrl,
    tweetId: parsed.tweetId,
    handle: parsed.handle,
    authorName: "",
    text: "",
    lineCount: 0,
    isMultiLine4Plus: false,
    threadItems: [],
  };

  // 1) FxTwitter で長文・X記事を含む完全な本文＋リプ元チェーンを取得
  const fxTarget = await fetchSingleFxTweet(parsed.tweetId, parsed.handle);
  const chain = [];
  if (fxTarget) {
    chain.unshift(fxTarget);
    const targetScreen = (fxTarget.screenName || "").toLowerCase();
    // 途中・末尾のスレッドURLが貼られた場合も、投稿者本人の親投稿まで自動で遡る（最大14ホップ）
    let cur = fxTarget;
    let guard = 0;
    while (
      cur.replyingToStatus &&
      guard < 14 &&
      (!cur.replyingToUser || !targetScreen || cur.replyingToUser.toLowerCase() === targetScreen)
    ) {
      guard += 1;
      const parentTw = await fetchSingleFxTweet(cur.replyingToStatus, cur.screenName);
      if (!parentTw) break;
      if (targetScreen && parentTw.screenName && parentTw.screenName.toLowerCase() !== targetScreen) {
        break;
      }
      chain.unshift(parentTw);
      cur = parentTw;
    }

    const rootTw = chain[0];
    const rootLines = rootTw.text.split("\n").length;
    result = {
      ok: true,
      url: rootTw.url,
      tweetId: rootTw.tweetId,
      handle: rootTw.handle || parsed.handle,
      authorName: rootTw.authorName,
      text: rootTw.text,
      lineCount: rootLines,
      isMultiLine4Plus: rootLines >= 4,
      views: Number(rootTw.views || 0),
      likes: Number(rootTw.likes || 0),
      bookmarks: Number(rootTw.bookmarks || 0),
      retweets: Number(rootTw.retweets || 0),
      repliesCount: Number(rootTw.repliesCount || 0),
      isArticle: Boolean(rootTw.isArticle),
      articleTitle: String(rootTw.articleTitle || ""),
      createdAt: String(rootTw.createdAt || ""),
      threadItems: [],
    };

    // 4行以上の投稿 または スレッド取得指定時は、投稿者本人のリプ欄（ツリー続き）も自動収集（無関係な他人リプは除外）
    const shouldFetchThread = Boolean(includeThread || rootLines >= 4 || chain.length > 1);
    const knownIds = new Set(chain.map((c) => c.tweetId));
    if (shouldFetchThread && rootTw.screenName && (rootTw.repliesCount > 0 || includeThread)) {
      const syndReplies = await fetchSelfThreadRepliesFromSyndication(rootTw.screenName, rootTw.tweetId, knownIds);
      for (const sr of syndReplies) {
        // 長文欠け防止のためFxTwitterで全文補完を試行
        const fullSr = (await fetchSingleFxTweet(sr.tweetId, rootTw.screenName)) || sr;
        if (fullSr.screenName?.toLowerCase() === rootTw.screenName.toLowerCase()) {
          chain.push(fullSr);
        }
      }

      // Grok x_search キーがある場合は、本人リプ欄のツリー続きをさらに網羅補完（allowed_x_handlesで他人リプ完全遮断）
      const cleanKey = String(xaiApiKey || "").trim();
      if (cleanKey && chain.length === 1 && rootTw.repliesCount > 0) {
        try {
          const grokRes = await fetch("https://api.x.ai/v1/responses", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${cleanKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model: DEFAULT_XAI_MODEL,
              input: [
                {
                  role: "user",
                  content: `Xポスト ${rootTw.url} に紐づく「投稿者本人（@${rootTw.screenName}）によるスレッド続きのリプライ投稿のみ」を時系列順で最大12件取得し、無関係な第三者のリプライは一切含めず、JSON {"replies":[{"tweetId":"数字ID","text":"正確な全文"}]} のみで返してください。本人スレッド続きが無ければ {"replies":[]} を返してください。`,
                },
              ],
              tools: [{ type: "x_search", allowed_x_handles: [rootTw.screenName] }],
            }),
          });
          if (grokRes.ok) {
            const gData = await grokRes.json().catch(() => ({}));
            const rawText = extractXaiResponseText(gData);
            const parsedJson = rawText ? safeParseJson(rawText) : null;
            if (Array.isArray(parsedJson?.replies)) {
              for (const rep of parsedJson.replies) {
                const rId = String(rep?.tweetId || "").replace(/\D/g, "");
                const rText = String(rep?.text || "").trim();
                if (!rText || (rId && knownIds.has(rId))) continue;
                if (rId) knownIds.add(rId);
                chain.push({
                  tweetId: rId || `grok_${chain.length + 1}`,
                  url: rId ? `https://x.com/${rootTw.screenName}/status/${rId}` : rootTw.url,
                  handle: `@${rootTw.screenName}`,
                  screenName: rootTw.screenName,
                  text: rText,
                });
              }
            }
          }
        } catch {
          // non-fatal
        }
      }
    }

    // ID昇順（時系列順：親投稿→2本目→3本目…）で整列
    const sorted = [
      chain[0],
      ...chain.slice(1).sort((a, b) => {
        const aNum = /^\d+$/.test(a.tweetId) ? BigInt(a.tweetId) : 0n;
        const bNum = /^\d+$/.test(b.tweetId) ? BigInt(b.tweetId) : 0n;
        return aNum < bNum ? -1 : aNum > bNum ? 1 : 0;
      }),
    ].slice(0, Math.max(1, Math.min(20, Number(maxThreadItems) || 15)));

    result.threadItems = sorted.map((item, idx) => ({
      index: idx + 1,
      isRoot: idx === 0,
      tweetId: item.tweetId,
      url: item.url,
      handle: item.handle || result.handle,
      text: item.text,
      lineCount: String(item.text || "").split("\n").length,
    }));

    return result;
  }

  // 2) FxTwitter が応答しない場合の公式 oEmbed フォールバック
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const endpoint = `https://publish.twitter.com/oembed?omit_script=true&hide_thread=true&lang=ja&url=${encodeURIComponent(
      parsed.canonicalUrl
    )}`;
    const res = await fetch(endpoint, { signal: controller.signal });
    const data = res && res.ok ? await res.json().catch(() => null) : null;
    if (data && typeof data === "object") {
      let handle = parsed.handle;
      if (!handle && data.author_url) {
        const authorNorm = normalizeXHandle(data.author_url);
        if (authorNorm) handle = `@${authorNorm}`;
      }
      const cleanHandle = handle.replace(/^@+/, "");
      const canonicalUrl = cleanHandle
        ? `https://x.com/${cleanHandle}/status/${parsed.tweetId}`
        : parsed.canonicalUrl;

      const html = String(data.html || "");
      const pMatch = /<p[^>]*>([\s\S]*?)<\/p>/i.exec(html);
      let rawInner = pMatch ? pMatch[1] : "";
      rawInner = rawInner
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<a[^>]*>(?:pic\.twitter\.com\/[^<]*|https?:\/\/t\.co\/[^<]*)<\/a>/gi, "")
        .replace(/<a[^>]*>([\s\S]*?)<\/a>/gi, "$1")
        .replace(/<[^>]+>/g, "");

      const text = decodeHtmlEntities(rawInner)
        .replace(/\r\n/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
      const lines = text ? text.split("\n").length : 0;

      result = {
        ok: Boolean(text),
        url: canonicalUrl,
        tweetId: parsed.tweetId,
        handle,
        authorName: String(data.author_name || "").trim(),
        text,
        lineCount: lines,
        isMultiLine4Plus: lines >= 4,
        threadItems: text
          ? [{ index: 1, isRoot: true, tweetId: parsed.tweetId, url: canonicalUrl, handle, text, lineCount: lines }]
          : [],
      };
    }
  } catch {
    // oEmbed 失敗時は下の Grok フォールバックへ
  } finally {
    clearTimeout(timer);
  }

  if (result.ok) {
    return result;
  }

  const cleanKey = String(xaiApiKey || "").trim();
  if (!cleanKey) {
    return result;
  }

  try {
    const cleanHandle = result.handle.replace(/^@+/, "");
    const grokRes = await fetch("https://api.x.ai/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cleanKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: DEFAULT_XAI_MODEL,
        input: [
          {
            role: "user",
            content: `以下のXポストURLの投稿者 @ID と正確な本文テキスト全文（本人によるスレッド続きがあれば thread 配列に時系列で格納・無関係な他人リプは除外）を調査し、JSON {"handle":"@...","authorName":"...","text":"親投稿全文","thread":["2本目全文","3本目全文"]} のみで返してください（推測禁止）: ${result.url}`,
          },
        ],
        tools: [
          {
            type: "x_search",
            ...(cleanHandle ? { allowed_x_handles: [cleanHandle] } : {}),
          },
        ],
      }),
    });
    if (grokRes.ok) {
      const gData = await grokRes.json().catch(() => ({}));
      const rawText = extractXaiResponseText(gData);
      const parsedJson = rawText ? safeParseJson(rawText) : null;
      const gText = String(parsedJson?.text || "").trim();
      const gHandleNorm = parsedJson?.handle ? normalizeXHandle(parsedJson.handle) : "";
      const finalHandle = gHandleNorm ? `@${gHandleNorm}` : result.handle;
      const finalClean = finalHandle.replace(/^@+/, "");
      const finalUrl = finalClean ? `https://x.com/${finalClean}/status/${parsed.tweetId}` : result.url;
      if (gText) {
        const extraThread = Array.isArray(parsedJson?.thread)
          ? parsedJson.thread.map((s) => String(s || "").trim()).filter(Boolean)
          : [];
        const allTexts = [gText, ...extraThread];
        const lines = gText.split("\n").length;
        return {
          ok: true,
          url: finalUrl,
          tweetId: parsed.tweetId,
          handle: finalHandle,
          authorName: String(parsedJson?.authorName || "").trim(),
          text: gText,
          lineCount: lines,
          isMultiLine4Plus: lines >= 4,
          threadItems: allTexts.map((txt, idx) => ({
            index: idx + 1,
            isRoot: idx === 0,
            tweetId: idx === 0 ? parsed.tweetId : `${parsed.tweetId}_${idx + 1}`,
            url: finalUrl,
            handle: finalHandle,
            text: txt,
            lineCount: txt.split("\n").length,
          })),
        };
      }
    }
  } catch {
    // non-fatal
  }

  return result;
}

/**
 * 巡回アカウント一覧・検索キーワード・複数XポストURLから、リプ候補ポストを一括収集する
 * （Grok x_search 優先 ／ Grok未設定時は公開タイムライン＆oEmbedの0円フォールバック）
 */
export async function discoverReplyCandidatesCore({
  xaiApiKey = "",
  handles = [],
  urls = [],
  listUrls = [],
  keywords = "",
  excludeTweetIds = [],
  maxItems = 12,
} = {}) {
  const limit = Math.min(20, Math.max(1, Number(maxItems) || 12));
  const excludeSet = new Set((Array.isArray(excludeTweetIds) ? excludeTweetIds : []).map(String));
  const cleanHandles = (Array.isArray(handles) ? handles : [])
    .map((h) => normalizeXHandle(h))
    .filter(Boolean)
    .slice(0, 12);
  const rawAllUrls = (Array.isArray(urls) ? urls : [])
    .map((u) => String(u || "").trim())
    .filter((u) => /^https?:\/\//i.test(u));

  // urls 内に混ざった x.com/i/lists/... も自動でリストURLへ振り分け
  const parsedListsMap = new Map();
  for (const rawLu of [...(Array.isArray(listUrls) ? listUrls : []), ...rawAllUrls]) {
    const pl = parseXListUrl(rawLu);
    if (pl && !parsedListsMap.has(pl.listId)) {
      parsedListsMap.set(pl.listId, pl);
    }
  }
  const cleanListInfos = [...parsedListsMap.values()].slice(0, 6);
  const cleanUrls = rawAllUrls.filter((u) => !parseXListUrl(u)).slice(0, 15);
  const cleanKeywords = String(keywords || "").trim();
  const cleanXai = String(xaiApiKey || "").trim();

  const itemsMap = new Map();
  const sourcesUsed = [];

  const pushCandidate = (cand) => {
    if (!cand || !cand.text) return;
    const urlStr = String(cand.url || "").trim();
    const parsedUrl = urlStr ? parseXStatusUrl(urlStr) : null;
    const tweetId = String(cand.tweetId || parsedUrl?.tweetId || "").trim();
    if (tweetId && excludeSet.has(tweetId)) return;
    const handleClean = normalizeXHandle(cand.handle || parsedUrl?.handle || "");
    const handle = handleClean ? `@${handleClean}` : "";
    const text = String(cand.text || "").trim();
    if (text.length < 6) return;
    const dedupeKey = tweetId || `${handle}:${text.slice(0, 60)}`;
    if (itemsMap.has(dedupeKey)) return;
    itemsMap.set(dedupeKey, {
      id: tweetId ? `rc_${tweetId}` : `rc_${crypto.randomUUID().slice(0, 8)}`,
      tweetId,
      handle,
      authorName: String(cand.authorName || "").trim(),
      url: urlStr || (tweetId && handleClean ? `https://x.com/${handleClean}/status/${tweetId}` : ""),
      text: text.slice(0, 700),
      dateOrContext: String(cand.dateOrContext || "").trim().slice(0, 80),
      source: String(cand.source || "discover"),
    });
  };

  // 1. 直接指定された複数URLがあれば並列取得
  if (cleanUrls.length) {
    const fetchedUrls = await Promise.all(
      cleanUrls.map((u) => fetchXPostOembedCore(u, { xaiApiKey: cleanXai }).catch(() => null))
    );
    let urlHit = 0;
    for (const f of fetchedUrls) {
      if (f?.ok && f.text) {
        pushCandidate({
          tweetId: f.tweetId,
          handle: f.handle,
          authorName: f.authorName,
          url: f.url,
          text: f.text,
          dateOrContext: "URL一括読込",
          source: "url",
        });
        urlHit += 1;
      }
    }
    if (urlHit > 0) sourcesUsed.push(`URL読込(${urlHit}件)`);
  }

  // 2. Xリスト・巡回アカウント・キーワードがある場合：Grok x_search で一括取得
  if ((cleanListInfos.length || cleanHandles.length || cleanKeywords) && cleanXai && itemsMap.size < limit) {
    try {
      const targetDesc = [
        cleanListInfos.length
          ? `対象𝕏リスト（list検索演算子または該当リストメンバーの直近投稿）: ${cleanListInfos
              .map((l) => `list:${l.listId} (${l.canonicalUrl})`)
              .join(", ")}`
          : "",
        cleanHandles.length ? `対象アカウント: ${cleanHandles.map((h) => `@${h}`).join(", ")}` : "",
        cleanKeywords ? `対象キーワード・テーマ: ${cleanKeywords}` : "",
      ]
        .filter(Boolean)
        .join("\n");

      const grokPrompt = [
        "X（Twitter）で直近72時間以内に投稿された、人間同士の自然なリプライ会話に繋がりやすい本人通常ポスト（純粋リポストや広告は除外）を最大" +
          Math.min(15, limit) +
          "件検索してください。",
        targetDesc,
        "推測や架空のURL・架空のtweetIdは絶対に作らず、実在する投稿のみ以下のJSON形式で返してください:",
        JSON.stringify(
          {
            posts: [
              {
                handle: "@username",
                authorName: "表示名",
                url: "https://x.com/username/status/1234567890",
                text: "投稿本文の要点または全文",
                dateOrContext: "投稿日時や反応の補足",
              },
            ],
          },
          null,
          2
        ),
      ].join("\n");

      const toolDef = { type: "x_search" };
      if (cleanHandles.length && !cleanKeywords && !cleanListInfos.length) {
        toolDef.allowed_x_handles = cleanHandles.slice(0, 10);
      }

      const res = await fetch("https://api.x.ai/v1/responses", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${cleanXai}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: DEFAULT_XAI_MODEL,
          input: [{ role: "user", content: grokPrompt }],
          tools: [toolDef],
        }),
      });
      if (res.ok) {
        const gData = await res.json().catch(() => ({}));
        const raw = extractXaiResponseText(gData);
        const parsed = raw ? safeParseJson(raw) : null;
        const list = Array.isArray(parsed?.posts) ? parsed.posts : [];
        let gHit = 0;
        for (const p of list) {
          if (itemsMap.size >= limit) break;
          pushCandidate({ ...p, source: "grok_x_search" });
          gHit += 1;
        }
        if (gHit > 0) sourcesUsed.push(`Grok検索(${gHit}件)`);
      }
    } catch {
      // fallback below
    }
  }

  // 2.5 公開Xリストからの0円フォールバック取得
  if (cleanListInfos.length && itemsMap.size < limit) {
    const listResults = await Promise.all(
      cleanListInfos.map((l) => fetchPublicXListTimelineFallback(l.listId, 10).catch(() => []))
    );
    let lHit = 0;
    for (const posts of listResults) {
      for (const p of posts) {
        if (itemsMap.size >= limit) break;
        pushCandidate(p);
        lHit += 1;
      }
    }
    if (lHit > 0) sourcesUsed.push(`𝕏リスト(${lHit}件)`);
  }

  // 3. Grok未設定または件数不足時：公開タイムラインから0円取得
  if (cleanHandles.length && itemsMap.size < limit) {
    const pubResults = await Promise.all(
      cleanHandles.slice(0, 8).map((h) => fetchPublicXTimelineFallback(h, 4).catch(() => null))
    );
    let pHit = 0;
    for (const pr of pubResults) {
      if (!pr?.profileData?.recentPosts?.length) continue;
      for (const post of pr.profileData.recentPosts.slice(0, 2)) {
        if (itemsMap.size >= limit) break;
        pushCandidate({
          handle: pr.profileData.handle,
          authorName: pr.profileData.displayName || "",
          url: post.url || "",
          text: post.summaryOrText || "",
          dateOrContext: post.dateOrContext || "",
          source: "public_timeline",
        });
        pHit += 1;
      }
    }
    if (pHit > 0) sourcesUsed.push(`公開TL(${pHit}件)`);
  }

  return {
    items: [...itemsMap.values()].slice(0, limit),
    sourceSummary: sourcesUsed.join(" ＋ ") || "候補0件",
  };
}
