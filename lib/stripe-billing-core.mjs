// Pure Web-Standard Stripe Billing Core (Node.js 22+ & Cloudflare Workers compatible, 0 external/node:* imports)

const STRIPE_API_BASE = "https://api.stripe.com/v1";
const encoder = new TextEncoder();

export const BILLING_PLAN_ORDER = ["free", "pro", "team"];

export const DEFAULT_BILLING_PLANS = Object.freeze({
  free: Object.freeze({
    id: "free",
    name: "Free / お試し",
    priceMonthlyJpy: 0,
    badge: "基本",
    stripePriceId: "",
    paymentLinkUrl: "",
    features: Object.freeze([
      "自分のAPIキー持ち込み執筆",
      "基本ポスト・リプ作成",
      "個人メモリ保存",
    ]),
  }),
  pro: Object.freeze({
    id: "pro",
    name: "Pro 個人プラン",
    priceMonthlyJpy: 2980,
    badge: "人気 No.1",
    stripePriceId: "",
    paymentLinkUrl: "",
    features: Object.freeze([
      "全モード無制限（オプチャ誘導・ファネル・長文記事・図解）",
      "Gemini 4 Live 音声壁打ち＆70言語同時通訳",
      "4軸％診断・Sランク勝ち骨格ストック",
    ]),
  }),
  team: Object.freeze({
    id: "team",
    name: "Team 組織・顧問プラン",
    priceMonthlyJpy: 9800,
    badge: "チーム共有",
    stripePriceId: "",
    paymentLinkUrl: "",
    features: Object.freeze([
      "Proの全機能＋チーム全員のDB・勝ち骨格共有",
      "複数キャラ・クライアント運用＆𝕏リスト連携",
      "1monthローンチ＆DM営業管理",
    ]),
  }),
});

function sanitizeHttpsUrl(rawUrl) {
  const trimmed = String(rawUrl || "").trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return "";
    }
    if (parsed.protocol === "http:" && parsed.hostname !== "localhost" && parsed.hostname !== "127.0.0.1") {
      return "";
    }
    return parsed.toString();
  } catch {
    return "";
  }
}

function sanitizePortalReturnPath(rawPath) {
  const trimmed = String(rawPath || "").trim();
  if (!trimmed || !trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return "/?view=settings&stab=billing";
  }
  return trimmed;
}

function normalizeOriginUrl(originUrl) {
  const trimmed = String(originUrl || "").trim().replace(/\/+$/g, "");
  if (!trimmed) return "http://localhost:3847";
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return "http://localhost:3847";
    }
    return `${parsed.protocol}//${parsed.host}`;
  } catch {
    return "http://localhost:3847";
  }
}

function normalizeSinglePlan(planId, rawPlan = {}, envOverrides = {}) {
  const def = DEFAULT_BILLING_PLANS[planId];
  if (!def) return null;

  const src = rawPlan && typeof rawPlan === "object" ? rawPlan : {};
  const upper = planId.toUpperCase();

  const envPriceId = String(
    envOverrides[`STRIPE_PRICE_ID_${upper}`] ||
      envOverrides[`STRIPE_${upper}_PRICE_ID`] ||
      ""
  ).trim();
  const envPaymentLink = String(
    envOverrides[`STRIPE_PAYMENT_LINK_${upper}`] ||
      envOverrides[`STRIPE_${upper}_PAYMENT_LINK_URL`] ||
      ""
  ).trim();
  const envPriceJpy = envOverrides[`STRIPE_PRICE_JPY_${upper}`];

  const rawPrice =
    src.priceMonthlyJpy !== undefined && src.priceMonthlyJpy !== ""
      ? Number(src.priceMonthlyJpy)
      : envPriceJpy !== undefined && envPriceJpy !== ""
        ? Number(envPriceJpy)
        : def.priceMonthlyJpy;

  const priceMonthlyJpy =
    planId === "free"
      ? 0
      : Number.isFinite(rawPrice) && rawPrice >= 0
        ? Math.round(rawPrice)
        : def.priceMonthlyJpy;

  const features = Array.isArray(src.features)
    ? src.features.map((item) => String(item || "").trim()).filter(Boolean)
    : [];

  return {
    id: planId,
    name: String(src.name || def.name).trim() || def.name,
    priceMonthlyJpy,
    badge: String(src.badge ?? def.badge ?? "").trim() || def.badge,
    stripePriceId:
      planId === "free"
        ? ""
        : String(src.stripePriceId ?? "").trim() || envPriceId,
    paymentLinkUrl:
      planId === "free"
        ? ""
        : sanitizeHttpsUrl(src.paymentLinkUrl) || sanitizeHttpsUrl(envPaymentLink),
    features: features.length > 0 ? features : [...def.features],
  };
}

/**
 * プラン設定・通貨・トライアル日数・ポータル戻り先パスを安全に正規化する。
 * 万一入力オブジェクトに secretKey / webhookSecret が混入していても絶対に含めない。
 */
export function normalizeBillingConfig(rawConfig = {}, envOverrides = {}) {
  const cfg = rawConfig && typeof rawConfig === "object" ? rawConfig : {};
  const env = envOverrides && typeof envOverrides === "object" ? envOverrides : {};

  const rawPlansById = {};
  if (Array.isArray(cfg.plans)) {
    for (const item of cfg.plans) {
      if (item && typeof item === "object" && item.id) {
        rawPlansById[String(item.id).trim().toLowerCase()] = item;
      }
    }
  } else if (cfg.plans && typeof cfg.plans === "object") {
    for (const [key, val] of Object.entries(cfg.plans)) {
      if (val && typeof val === "object") {
        const id = String(val.id || key).trim().toLowerCase();
        rawPlansById[id] = val;
      }
    }
  }

  const plans = {
    free: normalizeSinglePlan("free", rawPlansById.free, env),
    pro: normalizeSinglePlan("pro", rawPlansById.pro, env),
    team: normalizeSinglePlan("team", rawPlansById.team, env),
  };

  const rawTrialDays = Number(cfg.trialDays ?? env.STRIPE_TRIAL_DAYS ?? 0);
  const trialDays =
    Number.isFinite(rawTrialDays) && rawTrialDays > 0
      ? Math.min(90, Math.round(rawTrialDays))
      : 0;

  const currency = String(cfg.currency || "jpy").trim().toLowerCase() || "jpy";
  const publishableKeyRaw = String(
    cfg.publishableKey || cfg.stripePublishableKey || env.STRIPE_PUBLISHABLE_KEY || ""
  ).trim();
  const publishableKey = publishableKeyRaw.startsWith("pk_") ? publishableKeyRaw : "";

  return {
    plans,
    currency: currency === "jpy" ? "jpy" : currency,
    trialDays,
    portalReturnPath: sanitizePortalReturnPath(cfg.portalReturnPath),
    ...(publishableKey ? { publishableKey } : {}),
    updatedAt: String(cfg.updatedAt || new Date().toISOString()),
  };
}

/**
 * クライアント公開用の課金設定を生成する（シークレットキー類は一切含めない）。
 */
export function toPublicBillingConfig(cfg = {}, envFlags = {}) {
  const flags = envFlags && typeof envFlags === "object" ? envFlags : {};
  const normalized = normalizeBillingConfig(cfg, flags.envOverrides || {});

  const hasSecretKey = Boolean(flags.hasSecretKey);
  const hasWebhookSecret = Boolean(flags.hasWebhookSecret);
  const publishableKeyCandidate = String(
    flags.publishableKey || normalized.publishableKey || ""
  ).trim();
  const publishableKey = publishableKeyCandidate.startsWith("pk_") ? publishableKeyCandidate : "";
  const hasPublishableKey = Boolean(flags.hasPublishableKey || publishableKey);
  const hasPaymentLinks = Boolean(
    normalized.plans.pro.paymentLinkUrl || normalized.plans.team.paymentLinkUrl
  );

  const publicPlans = {
    free: { ...normalized.plans.free, features: [...normalized.plans.free.features] },
    pro: { ...normalized.plans.pro, features: [...normalized.plans.pro.features] },
    team: { ...normalized.plans.team, features: [...normalized.plans.team.features] },
  };

  return {
    plans: publicPlans,
    plansList: BILLING_PLAN_ORDER.map((id) => publicPlans[id]),
    currency: normalized.currency,
    trialDays: normalized.trialDays,
    portalReturnPath: normalized.portalReturnPath,
    publishableKey,
    stripeConfigured: {
      hasSecretKey,
      hasWebhookSecret,
      hasPublishableKey,
      hasPaymentLinks,
      checkoutReady: hasSecretKey || hasPaymentLinks,
      ...(flags.webhookUrl ? { webhookUrl: String(flags.webhookUrl) } : {}),
    },
    updatedAt: normalized.updatedAt,
  };
}

/**
 * 管理者POSTボディからシークレットキー更新差分のみを安全に抽出する補助関数。
 */
export function extractAdminStripeSecretsPatch(rawBody = {}) {
  const src = rawBody && typeof rawBody === "object" ? rawBody : {};
  const secretKey = String(src.stripeSecretKey ?? src.secretKey ?? "").trim();
  const webhookSecret = String(src.stripeWebhookSecret ?? src.webhookSecret ?? "").trim();
  const publishableKey = String(src.stripePublishableKey ?? src.publishableKey ?? "").trim();
  return {
    ...(secretKey ? { stripeSecretKey: secretKey } : {}),
    ...(webhookSecret ? { stripeWebhookSecret: webhookSecret } : {}),
    ...(publishableKey ? { stripePublishableKey: publishableKey } : {}),
  };
}

export function getBillingPlan(billingConfig = {}, planId = "free") {
  const normalized = normalizeBillingConfig(billingConfig);
  const key = String(planId || "free").trim().toLowerCase();
  return normalized.plans[key] || null;
}

export function isSubscriptionPaidActive(subscription) {
  if (!subscription || typeof subscription !== "object") return false;
  const planId = String(subscription.planId ?? subscription.plan_id ?? "free")
    .trim()
    .toLowerCase();
  const status = String(subscription.status || "inactive")
    .trim()
    .toLowerCase();
  return Boolean(planId && planId !== "free" && (status === "active" || status === "trialing"));
}

/**
 * ネストしたオブジェクト・配列を Stripe V1 REST API 互換の
 * application/x-www-form-urlencoded 文字列（例: line_items[0][price]=...&metadata[owner_token]=...）へ変換する。
 */
export function encodeStripeForm(paramsObj = {}) {
  if (!paramsObj || typeof paramsObj !== "object") return "";
  const pairs = [];

  const appendValue = (keyPrefix, value) => {
    if (value === undefined || value === null) return;

    if (Array.isArray(value)) {
      for (let idx = 0; idx < value.length; idx += 1) {
        const item = value[idx];
        if (item === undefined || item === null) continue;
        appendValue(`${keyPrefix}[${idx}]`, item);
      }
      return;
    }

    if (value instanceof Date) {
      pairs.push(`${keyPrefix}=${encodeURIComponent(String(Math.floor(value.getTime() / 1000)))}`);
      return;
    }

    if (typeof value === "object") {
      for (const [subKey, subVal] of Object.entries(value)) {
        if (subVal === undefined || subVal === null) continue;
        appendValue(`${keyPrefix}[${encodeURIComponent(subKey)}]`, subVal);
      }
      return;
    }

    if (typeof value === "boolean") {
      pairs.push(`${keyPrefix}=${value ? "true" : "false"}`);
      return;
    }

    pairs.push(`${keyPrefix}=${encodeURIComponent(String(value))}`);
  };

  for (const [rootKey, rootVal] of Object.entries(paramsObj)) {
    if (rootVal === undefined || rootVal === null) continue;
    appendValue(encodeURIComponent(rootKey), rootVal);
  }

  return pairs.join("&");
}

async function callStripeRestApi({
  secretKey,
  method = "POST",
  path,
  formParams = null,
  fetchImpl = fetch,
  errorPrefix = "Stripe API通信エラー",
}) {
  const cleanKey = String(secretKey || "").trim();
  if (!cleanKey) {
    throw new Error("Stripe Secret Key (STRIPE_SECRET_KEY) が設定されていません。");
  }
  if (typeof fetchImpl !== "function") {
    throw new Error("HTTPクライアント(fetch)が利用できません。");
  }

  const url = `${STRIPE_API_BASE}${path.startsWith("/") ? path : `/${path}`}`;
  const headers = {
    Authorization: `Bearer ${cleanKey}`,
  };

  let body;
  if (method !== "GET" && formParams !== null) {
    headers["Content-Type"] = "application/x-www-form-urlencoded";
    body = encodeStripeForm(formParams);
  }

  let response;
  try {
    response = await fetchImpl(url, {
      method,
      headers,
      ...(body !== undefined ? { body } : {}),
    });
  } catch (err) {
    throw new Error(`${errorPrefix}: Stripeサーバーへ接続できませんでした (${err?.message || "network error"})`);
  }

  let data = null;
  let rawText = "";
  try {
    rawText = await response.text();
    data = rawText ? JSON.parse(rawText) : {};
  } catch {
    data = null;
  }

  if (!response.ok || !data || data.error) {
    const stripeMsg = data?.error?.message || rawText || `HTTP ${response.status}`;
    throw new Error(`${errorPrefix}: ${stripeMsg}`);
  }

  return data;
}

function resolveTargetPlan(planOrId, billingConfig = {}) {
  const normalizedCfg = normalizeBillingConfig(billingConfig);
  if (typeof planOrId === "string") {
    const found = normalizedCfg.plans[planOrId.trim().toLowerCase()];
    if (found) return { plan: found, normalizedCfg };
  }
  if (planOrId && typeof planOrId === "object") {
    const id = String(planOrId.id || "").trim().toLowerCase();
    if (id && DEFAULT_BILLING_PLANS[id]) {
      const merged = normalizeSinglePlan(id, {
        ...normalizedCfg.plans[id],
        ...planOrId,
      });
      return { plan: merged, normalizedCfg };
    }
    return {
      plan: {
        id: id || "pro",
        name: String(planOrId.name || "Pro 個人プラン").trim(),
        priceMonthlyJpy: Math.max(0, Math.round(Number(planOrId.priceMonthlyJpy) || 2980)),
        stripePriceId: String(planOrId.stripePriceId || "").trim(),
        paymentLinkUrl: sanitizeHttpsUrl(planOrId.paymentLinkUrl),
        badge: String(planOrId.badge || ""),
        features: Array.isArray(planOrId.features) ? planOrId.features : [],
      },
      normalizedCfg,
    };
  }
  return { plan: null, normalizedCfg };
}

/**
 * Stripe Checkout Session を作成する（Secret Key 未設定時の Payment Link フォールバック＆
 * Price ID 未設定時の price_data インラインサブスク生成の両方に対応）。
 */
export async function createStripeCheckoutSessionCore({
  secretKey,
  plan: rawPlan,
  planId,
  ownerToken,
  userEmail = "",
  originUrl,
  billingConfig = {},
  fetchImpl = fetch,
} = {}) {
  const { plan, normalizedCfg } = resolveTargetPlan(rawPlan || planId, billingConfig);
  if (!plan) {
    throw new Error("指定されたプランが見つかりません。Pro または Team プランを選択してください。");
  }
  if (plan.id === "free") {
    throw new Error("Freeプランは決済手続き不要でそのままご利用いただけます。");
  }

  const cleanSecret = String(secretKey || "").trim();
  const cleanOwnerToken = String(ownerToken || "").trim();
  const cleanEmail = String(userEmail || "").trim();

  // Secret Key 未設定時: Payment Link URL フォールバック
  if (!cleanSecret) {
    const linkBase = sanitizeHttpsUrl(plan.paymentLinkUrl);
    if (linkBase) {
      const linkUrl = new URL(linkBase);
      if (cleanOwnerToken) {
        linkUrl.searchParams.set("client_reference_id", cleanOwnerToken);
      }
      if (cleanEmail) {
        linkUrl.searchParams.set("prefilled_email", cleanEmail);
      }
      return {
        mode: "payment_link",
        checkoutUrl: linkUrl.toString(),
        sessionId: null,
        customerId: "",
      };
    }
    throw new Error(
      "Stripe決済がまだ設定されていません。管理画面の「Stripe接続・価格設定」から STRIPE_SECRET_KEY または Payment Link URL を設定してください。"
    );
  }

  const cleanOrigin = normalizeOriginUrl(originUrl);
  const priceId = String(plan.stripePriceId || "").trim();
  const unitAmountJpy = Math.max(50, Math.round(Number(plan.priceMonthlyJpy) || 2980));

  const lineItem = priceId
    ? {
        price: priceId,
        quantity: 1,
      }
    : {
        price_data: {
          currency: normalizedCfg.currency || "jpy",
          unit_amount: unitAmountJpy,
          recurring: {
            interval: "month",
          },
          product_data: {
            name: `執筆本陣 ${plan.name}`,
          },
        },
        quantity: 1,
      };

  const metadata = {
    owner_token: cleanOwnerToken,
    plan_id: plan.id,
  };

  const subscriptionData = {
    metadata: {
      owner_token: cleanOwnerToken,
      plan_id: plan.id,
    },
    ...(normalizedCfg.trialDays > 0 ? { trial_period_days: normalizedCfg.trialDays } : {}),
  };

  const formParams = {
    mode: "subscription",
    line_items: [lineItem],
    ...(cleanOwnerToken ? { client_reference_id: cleanOwnerToken } : {}),
    metadata,
    subscription_data: subscriptionData,
    success_url: `${cleanOrigin}/?view=settings&stab=billing&billing=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${cleanOrigin}/?view=settings&stab=billing&billing=canceled`,
    ...(cleanEmail ? { customer_email: cleanEmail } : {}),
  };

  const data = await callStripeRestApi({
    secretKey: cleanSecret,
    method: "POST",
    path: "/checkout/sessions",
    formParams,
    fetchImpl,
    errorPrefix: "Stripe決済セッションの作成に失敗しました",
  });

  if (!data.url) {
    throw new Error("Stripe決済セッションURLが返されませんでした。Stripe設定をご確認ください。");
  }

  return {
    mode: "checkout_session",
    checkoutUrl: String(data.url),
    sessionId: String(data.id || ""),
    customerId: extractStripeObjectId(data.customer),
  };
}

/**
 * Stripe Billing Portal Session を作成する。
 */
export async function createStripePortalSessionCore({
  secretKey,
  customerId,
  returnUrl,
  fetchImpl = fetch,
} = {}) {
  const cleanSecret = String(secretKey || "").trim();
  if (!cleanSecret) {
    throw new Error("Stripeカスタマーポータルを開くには STRIPE_SECRET_KEY の設定が必要です。");
  }
  const cleanCustomerId = String(customerId || "").trim();
  if (!cleanCustomerId) {
    throw new Error("紐付けられたStripe顧客IDが見つかりません（Payment Link契約時はメール内の管理リンクをご利用ください）。");
  }
  const safeReturnUrl = sanitizeHttpsUrl(returnUrl) || "http://localhost:3847/?view=settings&stab=billing";

  const data = await callStripeRestApi({
    secretKey: cleanSecret,
    method: "POST",
    path: "/billing_portal/sessions",
    formParams: {
      customer: cleanCustomerId,
      return_url: safeReturnUrl,
    },
    fetchImpl,
    errorPrefix: "Stripeカスタマーポータルの起動に失敗しました",
  });

  if (!data.url) {
    throw new Error("StripeカスタマーポータルURLを取得できませんでした。");
  }

  return {
    portalUrl: String(data.url),
  };
}

function extractStripeObjectId(val) {
  if (!val) return "";
  if (typeof val === "string") return val.trim();
  if (typeof val === "object" && typeof val.id === "string") return val.id.trim();
  return "";
}

function toIsoTimestamp(rawVal) {
  if (rawVal === undefined || rawVal === null || rawVal === "") return null;
  if (typeof rawVal === "number" && Number.isFinite(rawVal) && rawVal > 0) {
    const ms = rawVal < 1e12 ? rawVal * 1000 : rawVal;
    return new Date(ms).toISOString();
  }
  const str = String(rawVal).trim();
  if (/^\d+$/.test(str)) {
    const num = Number(str);
    if (num > 0) {
      const ms = num < 1e12 ? num * 1000 : num;
      return new Date(ms).toISOString();
    }
  }
  const parsed = new Date(str);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

function inferPlanIdFromStripeObject(obj = {}, billingConfig = {}) {
  if (!obj || typeof obj !== "object") return "";

  // 1. 直接またはネストされた metadata の plan_id を最優先
  const metaCandidates = [
    obj.metadata?.plan_id,
    obj.metadata?.planId,
    obj.subscription_details?.metadata?.plan_id,
    obj.parent?.subscription_details?.metadata?.plan_id,
    obj.lines?.data?.[0]?.metadata?.plan_id,
    obj.items?.data?.[0]?.metadata?.plan_id,
    obj.subscription?.metadata?.plan_id,
  ];
  for (const candidate of metaCandidates) {
    const cleaned = String(candidate || "").trim().toLowerCase();
    if (cleaned === "pro" || cleaned === "team" || cleaned === "free") {
      return cleaned;
    }
  }

  // 2. Price ID からの逆引き
  const normalizedCfg = normalizeBillingConfig(billingConfig);
  const priceIdCandidates = [
    obj.items?.data?.[0]?.price?.id,
    obj.items?.data?.[0]?.plan?.id,
    obj.lines?.data?.[0]?.price?.id,
    obj.lines?.data?.[0]?.pricing?.price_details?.price,
    obj.plan?.id,
  ]
    .map((v) => String(v || "").trim())
    .filter(Boolean);

  for (const pid of priceIdCandidates) {
    if (normalizedCfg.plans.team.stripePriceId && pid === normalizedCfg.plans.team.stripePriceId) {
      return "team";
    }
    if (normalizedCfg.plans.pro.stripePriceId && pid === normalizedCfg.plans.pro.stripePriceId) {
      return "pro";
    }
  }

  // 3. 商品名・説明文に Team / Pro が含まれるかチェック
  const descText = [
    obj.lines?.data?.[0]?.description,
    obj.items?.data?.[0]?.price?.nickname,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  if (descText.includes("team") || descText.includes("組織") || descText.includes("顧問")) {
    return "team";
  }
  if (descText.includes("pro") || descText.includes("個人プラン")) {
    return "pro";
  }

  // 4. 金額からの推定（Team ¥9,800 相当 vs Pro ¥2,980 相当）
  const amountCandidates = [
    obj.items?.data?.[0]?.price?.unit_amount,
    obj.items?.data?.[0]?.plan?.amount,
    obj.amount_total,
    obj.amount_paid,
    obj.amount_due,
  ];
  for (const amt of amountCandidates) {
    const num = Number(amt);
    if (Number.isFinite(num) && num > 0) {
      const teamThreshold = Math.max(
        6000,
        Math.round((normalizedCfg.plans.pro.priceMonthlyJpy + normalizedCfg.plans.team.priceMonthlyJpy) / 2)
      );
      return num >= teamThreshold ? "team" : "pro";
    }
  }

  return "";
}

/**
 * Checkout リダイレクト復帰時に Session ID を直接 Stripe へ照会し、
 * 完了済み（status === "complete" または payment_status === "paid"）なら正規化した購読パッチを返す。
 */
export async function verifyStripeCheckoutSessionCore({
  secretKey,
  sessionId,
  billingConfig = {},
  fetchImpl = fetch,
} = {}) {
  const cleanSecret = String(secretKey || "").trim();
  if (!cleanSecret) {
    throw new Error("決済確認には STRIPE_SECRET_KEY の設定が必要です。");
  }
  const cleanSessionId = String(sessionId || "").trim();
  if (!cleanSessionId) {
    throw new Error("確認対象の session_id が指定されていません。");
  }

  const data = await callStripeRestApi({
    secretKey: cleanSecret,
    method: "GET",
    path: `/checkout/sessions/${encodeURIComponent(cleanSessionId)}`,
    fetchImpl,
    errorPrefix: "Stripe決済セッションの照会に失敗しました",
  });

  const isCompleted = data.status === "complete" || data.payment_status === "paid";
  if (!isCompleted) {
    throw new Error(
      `Stripe決済がまだ完了していません（status: ${data.status || "unknown"}, payment_status: ${data.payment_status || "unknown"}）。`
    );
  }

  const ownerToken = String(
    data.metadata?.owner_token || data.client_reference_id || ""
  ).trim();
  const planId = inferPlanIdFromStripeObject(data, billingConfig) || "pro";
  const stripeCustomerId = extractStripeObjectId(data.customer);
  const stripeSubscriptionId = extractStripeObjectId(data.subscription);
  const customerEmail = String(
    data.customer_details?.email || data.customer_email || ""
  ).trim();
  const currentPeriodEnd =
    typeof data.subscription === "object" && data.subscription
      ? toIsoTimestamp(data.subscription.current_period_end)
      : null;
  const cancelAtPeriodEnd =
    typeof data.subscription === "object" && data.subscription
      ? Boolean(data.subscription.cancel_at_period_end)
      : false;

  return {
    ownerToken,
    planId,
    status: "active",
    stripeCustomerId,
    stripeSubscriptionId,
    customerEmail,
    ...(currentPeriodEnd ? { currentPeriodEnd } : {}),
    cancelAtPeriodEnd,
  };
}

function bytesToHex(bytes) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let out = "";
  for (let i = 0; i < u8.length; i += 1) {
    out += u8[i].toString(16).padStart(2, "0");
  }
  return out;
}

function hexToBytes(hexStr) {
  const clean = String(hexStr || "").trim().toLowerCase();
  if (!clean || clean.length % 2 !== 0 || !/^[0-9a-f]+$/.test(clean)) {
    return null;
  }
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function timingSafeEqualBytes(a, b) {
  if (!(a instanceof Uint8Array) || !(b instanceof Uint8Array)) return false;
  if (a.length !== b.length || a.length === 0) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

export function parseStripeSignatureHeader(signatureHeader = "") {
  const raw = String(signatureHeader || "").trim();
  if (!raw) return { timestamp: null, signaturesV1: [] };

  let timestamp = null;
  const signaturesV1 = [];

  for (const part of raw.split(",")) {
    const eqIdx = part.indexOf("=");
    if (eqIdx <= 0) continue;
    const key = part.slice(0, eqIdx).trim();
    const val = part.slice(eqIdx + 1).trim();
    if (!val) continue;
    if (key === "t" && timestamp === null && /^\d+$/.test(val)) {
      timestamp = Number(val);
    } else if (key === "v1") {
      signaturesV1.push(val.toLowerCase());
    }
  }

  return { timestamp, signaturesV1 };
}

/**
 * テスト・検証用に Stripe-Signature ヘッダ文字列を生成する補助関数（Web Crypto 使用）。
 */
export async function computeStripeWebhookSignatureHeader({
  rawBody,
  webhookSecret,
  timestamp = Math.floor(Date.now() / 1000),
} = {}) {
  const bodyText =
    rawBody instanceof Uint8Array
      ? new TextDecoder().decode(rawBody)
      : rawBody instanceof ArrayBuffer
        ? new TextDecoder().decode(new Uint8Array(rawBody))
        : String(rawBody ?? "");
  const signedPayload = `${timestamp}.${bodyText}`;
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(String(webhookSecret || "")),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sigBuf = await crypto.subtle.sign("HMAC", cryptoKey, encoder.encode(signedPayload));
  return `t=${timestamp},v1=${bytesToHex(sigBuf)}`;
}

/**
 * Stripe Webhook の Stripe-Signature ヘッダを検証する（Web Crypto API & 定数時間比較）。
 */
export async function verifyStripeWebhookSignature({
  rawBody,
  signatureHeader,
  webhookSecret,
  toleranceSec = 300,
  nowSec,
} = {}) {
  const secret = String(webhookSecret || "").trim();
  if (!secret) {
    return { valid: false, reason: "missing_webhook_secret" };
  }
  if (rawBody === undefined || rawBody === null) {
    return { valid: false, reason: "missing_raw_body" };
  }
  const sigHeaderStr = String(signatureHeader || "").trim();
  if (!sigHeaderStr) {
    return { valid: false, reason: "missing_signature_header" };
  }

  const { timestamp, signaturesV1 } = parseStripeSignatureHeader(sigHeaderStr);
  if (timestamp === null || !Number.isFinite(timestamp) || timestamp <= 0) {
    return { valid: false, reason: "invalid_timestamp" };
  }
  if (signaturesV1.length === 0) {
    return { valid: false, reason: "missing_v1_signature", timestamp };
  }

  const currentSec =
    nowSec !== undefined && Number.isFinite(Number(nowSec))
      ? Number(nowSec)
      : Math.floor(Date.now() / 1000);
  if (toleranceSec > 0 && Math.abs(currentSec - timestamp) > toleranceSec) {
    return { valid: false, reason: "timestamp_out_of_tolerance", timestamp };
  }

  const bodyText =
    rawBody instanceof Uint8Array
      ? new TextDecoder().decode(rawBody)
      : rawBody instanceof ArrayBuffer
        ? new TextDecoder().decode(new Uint8Array(rawBody))
        : String(rawBody);

  const signedPayload = `${timestamp}.${bodyText}`;

  try {
    const cryptoKey = await crypto.subtle.importKey(
      "raw",
      encoder.encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const expectedSigBuf = await crypto.subtle.sign(
      "HMAC",
      cryptoKey,
      encoder.encode(signedPayload)
    );
    const expectedBytes = new Uint8Array(expectedSigBuf);

    let matched = false;
    for (const candidateHex of signaturesV1) {
      const candidateBytes = hexToBytes(candidateHex);
      if (candidateBytes && timingSafeEqualBytes(expectedBytes, candidateBytes)) {
        matched = true;
      }
    }

    if (!matched) {
      return { valid: false, reason: "signature_mismatch", timestamp };
    }

    return { valid: true, timestamp };
  } catch {
    return { valid: false, reason: "crypto_verification_failed", timestamp };
  }
}

function normalizeSubscriptionStatus(rawStatus) {
  const s = String(rawStatus || "").trim().toLowerCase();
  const allowed = new Set([
    "active",
    "trialing",
    "past_due",
    "canceled",
    "unpaid",
    "incomplete",
    "incomplete_expired",
    "paused",
  ]);
  return allowed.has(s) ? s : s || "inactive";
}

/**
 * Stripe Webhook イベントオブジェクトから購読状態更新パッチを抽出する。
 * 対応イベント:
 * - checkout.session.completed
 * - customer.subscription.created
 * - customer.subscription.updated
 * - customer.subscription.deleted
 * - invoice.payment_succeeded
 * - invoice.payment_failed
 */
export function extractSubscriptionPatchFromWebhookEvent(rawEvent, billingConfig = {}) {
  let event = rawEvent;
  if (typeof rawEvent === "string") {
    try {
      event = JSON.parse(rawEvent);
    } catch {
      event = null;
    }
  }

  if (!event || typeof event !== "object") {
    return {
      handled: false,
      eventId: "",
      eventType: "",
      ownerToken: "",
      stripeCustomerId: "",
      stripeSubscriptionId: "",
      planId: "",
      status: "",
      currentPeriodEnd: null,
      cancelAtPeriodEnd: false,
      amountPaidJpy: 0,
      customerEmail: "",
    };
  }

  const eventId = String(event.id || "").trim();
  const eventType = String(event.type || "").trim();
  const obj = event.data?.object && typeof event.data.object === "object" ? event.data.object : {};

  switch (eventType) {
    case "checkout.session.completed": {
      const ownerToken = String(
        obj.metadata?.owner_token || obj.client_reference_id || ""
      ).trim();
      const stripeCustomerId = extractStripeObjectId(obj.customer);
      const stripeSubscriptionId = extractStripeObjectId(obj.subscription);
      const planId = inferPlanIdFromStripeObject(obj, billingConfig) || "pro";
      const status = obj.payment_status === "unpaid" ? "past_due" : "active";
      const currentPeriodEnd =
        typeof obj.subscription === "object" && obj.subscription
          ? toIsoTimestamp(obj.subscription.current_period_end)
          : null;
      const cancelAtPeriodEnd =
        typeof obj.subscription === "object" && obj.subscription
          ? Boolean(obj.subscription.cancel_at_period_end)
          : false;
      const amountPaidJpy = Number.isFinite(Number(obj.amount_total))
        ? Math.max(0, Math.round(Number(obj.amount_total)))
        : 0;
      const customerEmail = String(
        obj.customer_details?.email || obj.customer_email || ""
      ).trim();

      return {
        handled: true,
        eventId,
        eventType,
        ownerToken,
        stripeCustomerId,
        stripeSubscriptionId,
        planId,
        status,
        currentPeriodEnd,
        cancelAtPeriodEnd,
        amountPaidJpy,
        customerEmail,
      };
    }

    case "customer.subscription.created":
    case "customer.subscription.updated": {
      const ownerToken = String(obj.metadata?.owner_token || "").trim();
      const stripeCustomerId = extractStripeObjectId(obj.customer);
      const stripeSubscriptionId = String(obj.id || "").trim();
      const status = normalizeSubscriptionStatus(obj.status || "active");
      const inferredPlan = inferPlanIdFromStripeObject(obj, billingConfig);
      const planId =
        status === "canceled" || status === "incomplete_expired"
          ? "free"
          : inferredPlan || "pro";
      const currentPeriodEnd = toIsoTimestamp(
        obj.current_period_end ?? obj.items?.data?.[0]?.current_period_end
      );
      const cancelAtPeriodEnd = Boolean(obj.cancel_at_period_end);

      return {
        handled: true,
        eventId,
        eventType,
        ownerToken,
        stripeCustomerId,
        stripeSubscriptionId,
        planId,
        status,
        currentPeriodEnd,
        cancelAtPeriodEnd,
        amountPaidJpy: 0,
        customerEmail: "",
      };
    }

    case "customer.subscription.deleted": {
      const ownerToken = String(obj.metadata?.owner_token || "").trim();
      const stripeCustomerId = extractStripeObjectId(obj.customer);
      const stripeSubscriptionId = String(obj.id || "").trim();
      const currentPeriodEnd = toIsoTimestamp(
        obj.ended_at ?? obj.current_period_end ?? obj.items?.data?.[0]?.current_period_end
      );

      return {
        handled: true,
        eventId,
        eventType,
        ownerToken,
        stripeCustomerId,
        stripeSubscriptionId,
        planId: "free",
        status: "canceled",
        currentPeriodEnd,
        cancelAtPeriodEnd: false,
        amountPaidJpy: 0,
        customerEmail: "",
      };
    }

    case "invoice.payment_succeeded":
    case "invoice.payment_failed": {
      const ownerToken = String(
        obj.subscription_details?.metadata?.owner_token ||
          obj.parent?.subscription_details?.metadata?.owner_token ||
          obj.lines?.data?.[0]?.metadata?.owner_token ||
          obj.metadata?.owner_token ||
          ""
      ).trim();
      const stripeCustomerId = extractStripeObjectId(obj.customer);
      const stripeSubscriptionId = extractStripeObjectId(
        obj.subscription ||
          obj.parent?.subscription_details?.subscription ||
          obj.lines?.data?.[0]?.subscription
      );
      const isSuccess = eventType === "invoice.payment_succeeded";
      const planId = inferPlanIdFromStripeObject(obj, billingConfig) || (isSuccess ? "pro" : "");
      const status = isSuccess ? "active" : "past_due";
      const currentPeriodEnd = toIsoTimestamp(
        obj.lines?.data?.[0]?.period?.end ?? obj.period_end
      );
      const amountPaidJpy =
        isSuccess && Number.isFinite(Number(obj.amount_paid))
          ? Math.max(0, Math.round(Number(obj.amount_paid)))
          : 0;
      const customerEmail = String(obj.customer_email || "").trim();

      return {
        handled: true,
        eventId,
        eventType,
        ownerToken,
        stripeCustomerId,
        stripeSubscriptionId,
        planId,
        status,
        currentPeriodEnd,
        cancelAtPeriodEnd: false,
        amountPaidJpy,
        customerEmail,
      };
    }

    default:
      return {
        handled: false,
        eventId,
        eventType,
        ownerToken: "",
        stripeCustomerId: "",
        stripeSubscriptionId: "",
        planId: "",
        status: "",
        currentPeriodEnd: null,
        cancelAtPeriodEnd: false,
        amountPaidJpy: 0,
        customerEmail: "",
      };
  }
}
