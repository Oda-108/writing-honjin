#!/usr/bin/env node

import { createServer } from "node:http";
import { createReadStream, existsSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { basename, dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { buildPublicKnowledgeView, loadKnowledgeBase, selectRoutedKnowledge } from "./lib/knowledge.mjs";
import { WritingStore } from "./lib/store.mjs";
import {
  analyzeTwoAxisWithAi,
  buildGenerationPrompt,
  buildQuickThumbnailPromptCore,
  buildServerKeyRing,
  callGemini,
  draftVaultKbAnalysisWithGemini,
  expandCrossPlatformWithAi,
  extractKnowledgeAssetsWithGemini,
  extractPatternWithGemini,
  extractPatternsBulkWithGemini,
  generateArticleImage,
  generateFunnelCopy,
  generateRepliesBatchWithAi,
  generateRepliesWithAi,
  getApiConfigStatus,
  hasAnyAiKey,
  hydrateGenerationResult,
  issueGeminiLiveSession,
  parseImageDataUrl,
  resolveGeminiKey,
  resolveXaiKey,
  rewriteSelectionWithGemini,
  transcribeAudioVerbatim,
} from "./lib/ai.mjs";
import {
  DEFAULT_VAULT_KB_ROOT,
  VAULT_KB_TYPES,
  buildVaultKbPromptSection,
  inferVaultKbType,
  selectVaultKbForGeneration,
} from "./lib/vault-kb-core.mjs";
import {
  extractAssetsFromFreeText,
  extractAssetsFromGeneration,
  getJstDateKey,
} from "./lib/group-knowledge-core.mjs";
import { APP_RELEASE } from "./lib/release-info.mjs";
import { buildManualDocument } from "./lib/manual-content.mjs";
import {
  buildSecurityHeaders,
  checkOriginAllowed,
  createRateLimiter,
  detectPromptExtractionAttempt,
  estimateCallCostJpy,
  isGoogleCallbackOriginAllowed,
  sanitizeAnonOwnerToken,
  timingSafeEqualString,
  validateBackupPayload,
} from "./lib/security-core.mjs";
import {
  DEFAULT_GOOGLE_CLIENT_ID,
  buildClearSessionCookieHeader,
  buildGoogleOidcAuthorizeUrl,
  buildSessionCookieHeader,
  buildXOAuthAuthorizeUrl,
  decryptSecretJson,
  deriveQuickOwnerToken,
  encryptSecretJson,
  exchangeXOAuthCode,
  generatePkcePair,
  hashPasswordPbkdf2,
  parseCookieHeader,
  publishPostViaXApi,
  refreshXOAuthTokenIfNeeded,
  renderGoogleAuthCallbackHtml,
  signSessionToken,
  verifyGoogleAccessToken,
  verifyGoogleIdToken,
  verifyPasswordPbkdf2,
  verifySessionToken,
} from "./lib/auth-core.mjs";
import { analyzeAccountAndBuildDmCore, discoverReplyCandidatesCore, fetchXPostOembedCore, parseXStatusUrl } from "./lib/dm-core.mjs";
import {
  assignCorpusItemsToSlots,
  buildCorpusCsvTemplate,
  normalizeCorpusItem,
  parseMarkdownBatchToCorpusItems,
} from "./lib/corpus-core.mjs";
import {
  buildDeterministicSlotSchedule,
  computeCampaignProgress,
  generateCampaignBatchBodiesCore,
  generateCampaignBlueprintChunkCore,
  generateCampaignStrategyCore,
  normalizeCampaignInputs,
} from "./lib/campaign-core.mjs";
import {
  createStripeCheckoutSessionCore,
  createStripePortalSessionCore,
  extractSubscriptionPatchFromWebhookEvent,
  toPublicBillingConfig,
  verifyStripeCheckoutSessionCore,
  verifyStripeWebhookSignature,
} from "./lib/stripe-billing-core.mjs";
import {
  aggregateTrialInsights,
  hashVisitorToken,
  mapUiStateToTelemetry,
  normalizeTelemetryEvent,
  parseDeviceLabelFromUA,
  renderStandaloneTrialReportHtml,
} from "./lib/trial-telemetry-core.mjs";

const ROOT = dirname(fileURLToPath(import.meta.url));
const KNOWLEDGE_DIR = join(ROOT, "knowledge");
const DATA_DIR = join(ROOT, "data");
const PUBLIC_DIR = join(ROOT, "public");
const PORT = Number(process.env.WRITING_AI_PORT || 4176);

const store = new WritingStore(DATA_DIR);
await store.loadEnvLocal();
await store.init();
const kb = await loadKnowledgeBase(KNOWLEDGE_DIR);

// X OAuth 2.0 PKCE state 一時保持（10分有効）
const oauthStateCache = new Map();
const authLimiter = createRateLimiter();
const inviteLimiter = createRateLimiter();

function getClientIp(req) {
  const xff = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  return xff || req.socket?.remoteAddress || "local";
}

function getSessionSecret() {
  return process.env.HONJIN_SESSION_SECRET || "honjin-local-session-secret-v2-2026";
}

function isPublicByokMode() {
  return process.env.PUBLIC_BYOK_ONLY === "1";
}

async function getRequestContext(req) {
  const rawOwner = String(req.headers["x-owner-token"] || "local").trim();
  const publicMode = isPublicByokMode();
  const anonOwnerToken = publicMode ? sanitizeAnonOwnerToken(rawOwner) : "local";
  const userGeminiKey = String(req.headers["x-user-gemini-key"] || "").trim();
  const userAnthropicKey = String(req.headers["x-user-anthropic-key"] || "").trim();
  const userOpenaiKey = String(req.headers["x-user-openai-key"] || "").trim();
  const userXaiKey = String(req.headers["x-user-xai-key"] || "").trim();
  const userApiKeys = {
    gemini: userGeminiKey,
    anthropic: userAnthropicKey,
    openai: userOpenaiKey,
    xai: userXaiKey,
  };
  const passcode = String(req.headers["x-access-passcode"] || "").trim();
  const requestedGroupId = String(req.headers["x-honjin-group-id"] || "").trim();

  const authHeader = String(req.headers.authorization || "");
  const bearerToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const cookies = parseCookieHeader(req.headers.cookie || "");
  const rawSessionToken = bearerToken || cookies.honjin_session || "";
  const session = rawSessionToken ? await verifySessionToken(rawSessionToken, getSessionSecret()) : null;

  const authUser = session?.user || null;
  const ownerToken = publicMode
    ? session?.ownerToken || (authUser?.sub ? `g_${authUser.sub}` : anonOwnerToken)
    : "local";
  const rawTrialToken = String(req.headers["x-trial-token"] || cookies.honjin_trial || "").trim();
  const envAdminOwner = String(process.env.ADMIN_OWNER_TOKEN || "").trim();
  const isAdmin =
    !rawTrialToken &&
    (!publicMode ||
      ownerToken === "u_5f5367340fa246b2" ||
      (envAdminOwner && timingSafeEqualString(ownerToken, envAdminOwner)) ||
      Boolean(authUser?.email && String(authUser.email).toLowerCase() === "hakuha1008@gmail.com"));
  const hasPaidPlan = store.hasPaidSubscription(ownerToken, publicMode);

  return {
    ownerToken,
    anonOwnerToken,
    clientIp: getClientIp(req),
    userAgent: String(req.headers["user-agent"] || ""),
    authUser,
    isAdmin,
    isTrial: Boolean(rawTrialToken),
    hasPaidPlan,
    rawTrialToken,
    cookies,
    userGeminiKey,
    userAnthropicKey,
    userOpenaiKey,
    userXaiKey,
    userApiKeys,
    passcode,
    requestedGroupId,
    publicMode,
    allowServerFallback: !publicMode || hasPaidPlan,
  };
}

function isLocalSecretAdminAuthorized(ctx, url) {
  const queryAdminToken = String(url?.searchParams?.get("admin_token") || "").trim();
  const expectedAdminToken = String(process.env.ADMIN_TOKEN || "").trim();
  if (expectedAdminToken && queryAdminToken && timingSafeEqualString(queryAdminToken, expectedAdminToken)) {
    return true;
  }
  if (ctx?.isTrial) return false;
  return Boolean(ctx?.isAdmin);
}

function isLocalTrialTelemetryTarget(ctx, url = null) {
  if (!ctx || ctx.isAdmin) return false;
  if (ctx.isTrial || ctx.rawTrialToken) return true;
  if (url && String(url.searchParams.get("trial") || "").trim()) return true;
  return false;
}

async function recordLocalTrialTelemetry(ctx, url, { action = "app_boot", detail = "", costJpy = 0 } = {}) {
  try {
    const rawTrial = String(ctx?.rawTrialToken || url?.searchParams?.get("trial") || "").trim();
    if (!rawTrial && !isLocalTrialTelemetryTarget(ctx, url)) return;
    const trialId = rawTrial ? `tr_${(await hashVisitorToken(rawTrial, "trial-id")).slice(0, 10)}` : "common_trial";
    const rawVisitor =
      ctx?.anonOwnerToken && ctx.anonOwnerToken !== "local" && ctx.anonOwnerToken !== "anon"
        ? ctx.anonOwnerToken
        : ctx?.ownerToken && ctx.ownerToken !== "local"
          ? ctx.ownerToken
          : `${ctx?.clientIp || "local"}:${parseDeviceLabelFromUA(ctx?.userAgent || "")}`;
    const visitorHash = await hashVisitorToken(rawVisitor);
    const ev = normalizeTelemetryEvent({
      trialId,
      visitorHash,
      action,
      detail,
      device: parseDeviceLabelFromUA(ctx?.userAgent || ""),
      costJpy,
      createdAt: new Date().toISOString(),
    });
    await store.appendTrialTelemetryEvent(ev);
  } catch {
    // 利用者レスポンスに影響させない
  }
}

function buildLocalBillingStatusPayload(ctx, originUrl) {
  const billingCfg = store.getBillingConfig();
  const secrets = store.getStripeRuntimeSecrets();
  const pubCfg = toPublicBillingConfig(billingCfg, {
    hasSecretKey: Boolean(secrets.secretKey),
    hasWebhookSecret: Boolean(secrets.webhookSecret),
    hasPublishableKey: Boolean(secrets.publishableKey),
    publishableKey: secrets.publishableKey,
    webhookUrl: `${originUrl}/api/webhooks/stripe`,
    envOverrides: process.env,
  });
  const subOwner = ctx.publicMode ? ctx.ownerToken : String(ctx.ownerToken || "local");
  const sub = store.getBillingSubscription(subOwner, ctx.publicMode);
  return {
    ok: true,
    subscription: {
      planId: sub.planId || "free",
      status: sub.status || "inactive",
      currentPeriodEnd: sub.currentPeriodEnd || null,
      cancelAtPeriodEnd: Boolean(sub.cancelAtPeriodEnd),
      stripeCustomerId: sub.stripeCustomerId || "",
      hasCustomerPortal: Boolean(secrets.secretKey && sub.stripeCustomerId),
    },
    config: pubCfg,
    stripeConfigured: pubCfg.stripeConfigured,
  };
}

function resolveCtxKeyRing(ctx) {
  return buildServerKeyRing(ctx?.userApiKeys || {}, Boolean(ctx?.allowServerFallback));
}

function verifyPasscode(ctx) {
  const required = String(process.env.ACCESS_PASSCODE || "").trim();
  if (!required) return true;
  return timingSafeEqualString(ctx.passcode, required);
}

function sendJson(res, status, payload, extraHeaders = {}, isHttps = false) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    ...buildSecurityHeaders({ isHttps, isHtml: false }),
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Content-Length": Buffer.byteLength(body),
    ...extraHeaders,
  });
  res.end(body);
}

function sendText(res, status, body, type = "text/plain; charset=utf-8", isHttps = false, extraHeaders = {}) {
  res.writeHead(status, {
    ...buildSecurityHeaders({ isHttps, isHtml: type.includes("text/html") }),
    "Content-Type": type,
    "Cache-Control": "no-store",
    "Content-Length": Buffer.byteLength(body),
    ...extraHeaders,
  });
  res.end(body);
}

async function readCallbackParams(req, url) {
  if (req.method === "GET") {
    return Object.fromEntries(url.searchParams.entries());
  }
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > 128_000) throw new Error("コールバックデータが大きすぎます。");
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) return {};
  const ct = String(req.headers["content-type"] || "").toLowerCase();
  if (ct.includes("application/json")) {
    return JSON.parse(raw);
  }
  return Object.fromEntries(new URLSearchParams(raw).entries());
}

function formatGoogleRedirectError(errCode = "", errDesc = "", originUrl = "") {
  const combined = `${errCode} ${errDesc}`.trim();
  if (/access_denied/i.test(combined)) {
    return "Googleアカウントの選択がキャンセルされました。";
  }
  if (/redirect_uri_mismatch|origin_mismatch/i.test(combined)) {
    return `Google Cloud Console の「承認済みのリダイレクト URI」に ${originUrl}/api/auth/google/callback を追加してください。`;
  }
  return errDesc || errCode || "Googleログインを完了できませんでした。";
}

function renderOAuthCallbackHtml({ ok, message, payload = {} }) {
  const safeJson = JSON.stringify({ type: ok ? "HONJIN_X_OAUTH_SUCCESS" : "HONJIN_X_OAUTH_ERROR", ...payload }).replace(
    /</g,
    "\\u003c"
  );
  const escMsg = String(message || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>X認証完了 — 執筆本陣</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif; background:#f8fafc; color:#0f172a; display:flex; align-items:center; justify-content:center; min-height:100vh; margin:0; }
  .box { background:#fff; border:1px solid #e2e8f0; border-radius:16px; padding:28px 32px; max-width:420px; text-align:center; box-shadow:0 10px 25px rgba(15,23,42,.08); }
  .badge { font-size:32px; margin-bottom:8px; }
  h1 { font-size:18px; margin:0 0 8px; }
  p { font-size:14px; color:#475569; line-height:1.6; margin:0 0 18px; }
  a { display:inline-block; background:#2563eb; color:#fff; text-decoration:none; padding:10px 20px; border-radius:999px; font-weight:700; font-size:14px; }
</style>
</head>
<body>
  <div class="box">
    <div class="badge">${ok ? "✅" : "⚠️"}</div>
    <h1>${ok ? "𝕏アカウント連携が完了しました" : "𝕏連携を完了できませんでした"}</h1>
    <p>${escMsg}</p>
    <a href="/">執筆本陣へ戻る</a>
  </div>
<script>
  try {
    if (window.opener) {
      window.opener.postMessage(${safeJson}, window.location.origin);
      setTimeout(() => window.close(), 900);
    }
  } catch {}
</script>
</body>
</html>`;
}

async function readRawTextBody(req, maxBytes = 2_000_000) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > maxBytes) {
      throw new Error("リクエストサイズが大きすぎます。");
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf8");
}

async function readJsonBody(req, maxBytes = 30_000_000) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > maxBytes) {
      throw new Error("リクエストサイズが大きすぎます（上限30MB）。");
    }
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  return raw ? JSON.parse(raw) : {};
}

function contentType(filepath) {
  return (
    {
      ".html": "text/html; charset=utf-8",
      ".css": "text/css; charset=utf-8",
      ".js": "text/javascript; charset=utf-8",
      ".json": "application/json; charset=utf-8",
      ".webmanifest": "application/manifest+json; charset=utf-8",
      ".pdf": "application/pdf",
      ".md": "text/markdown; charset=utf-8",
      ".png": "image/png",
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".webp": "image/webp",
      ".svg": "image/svg+xml",
    }[extname(filepath)] || "application/octet-stream"
  );
}

function safeName(name) {
  return basename(name).replace(/[^a-zA-Z0-9._-]/g, "");
}

const server = createServer(async (req, res) => {
  const proto = String(req.headers["x-forwarded-proto"] || "http");
  const url = new URL(req.url || "/", `${proto}://${req.headers.host || "127.0.0.1"}`);
  const pathname = decodeURIComponent(url.pathname);
  const ctx = await getRequestContext(req);
  const requestedGroupId = String(url.searchParams.get("groupId") || ctx.requestedGroupId || "").trim();
  const isHttps = proto === "https";

  try {
    // 状態変更リクエストの Origin 検証（CSRF対策・Stripe WebhookはHMAC署名検証のため除外）
    if (
      pathname.startsWith("/api/") &&
      pathname !== "/api/webhooks/stripe" &&
      ["POST", "PUT", "DELETE"].includes(req.method || "")
    ) {
      const origin = req.headers.origin;
      const allowed =
        pathname === "/api/auth/google/callback"
          ? isGoogleCallbackOriginAllowed(origin, url.origin)
          : !origin || checkOriginAllowed(origin, url.origin);
      if (!allowed) {
        return sendJson(res, 403, { error: "不正な送信元（Origin）からのリクエストです。" }, {}, isHttps);
      }
    }

    // Stripe Webhook 受信（HMAC-SHA256署名検証 ＋ billing_events 冪等台帳）
    if (req.method === "POST" && pathname === "/api/webhooks/stripe") {
      const rawBody = await readRawTextBody(req);
      const signatureHeader = String(req.headers["stripe-signature"] || "").trim();
      const secrets = store.getStripeRuntimeSecrets();
      const sigCheck = await verifyStripeWebhookSignature({
        rawBody,
        signatureHeader,
        webhookSecret: secrets.webhookSecret,
      });
      if (!sigCheck.valid) {
        return sendJson(
          res,
          400,
          { error: "Stripe Webhookの署名検証に失敗しました。", reason: sigCheck.reason || "invalid_signature" },
          {},
          isHttps
        );
      }
      let eventObj = null;
      try {
        eventObj = JSON.parse(rawBody);
      } catch {
        return sendJson(res, 400, { error: "不正なWebhook JSONペイロードです。" }, {}, isHttps);
      }
      const eventId = String(eventObj?.id || "").trim();
      if (eventId && store.hasProcessedBillingEvent(eventId)) {
        return sendJson(res, 200, { ok: true, received: true, duplicate: true, eventId }, {}, isHttps);
      }
      const billingCfg = store.getBillingConfig();
      const patch = extractSubscriptionPatchFromWebhookEvent(eventObj, billingCfg);
      if (patch.handled) {
        await store.upsertBillingSubscription(patch);
      }
      if (eventId) {
        await store.recordBillingEvent(eventId, patch.eventType || String(eventObj?.type || ""));
      }
      return sendJson(
        res,
        200,
        { ok: true, received: true, duplicate: false, handled: patch.handled, eventId, eventType: patch.eventType },
        {},
        isHttps
      );
    }

    // アプリバージョン確認（認証・パスコード不要）
    if (req.method === "GET" && pathname === "/api/version") {
      return sendJson(res, 200, APP_RELEASE);
    }

    // 説明書データ取得（常に最新バージョン情報を反映）
    if (req.method === "GET" && pathname === "/api/manual") {
      return sendJson(res, 200, buildManualDocument(APP_RELEASE));
    }

    // 素材DB 見本CSVダウンロード（静的説明書と同様に認証不要）
    if (req.method === "GET" && pathname === "/api/corpus/template.csv") {
      const csv = buildCorpusCsvTemplate();
      return sendText(res, 200, csv, "text/csv; charset=utf-8", isHttps, {
        "Content-Disposition": 'attachment; filename="honjin-corpus-template.csv"',
      });
    }

    // 管理者専用・秘匿ライブ計測エンドポイント（非管理者は必ず 404 Not Found を返して存在自体を秘匿）
    if (req.method === "GET" && (pathname === "/api/admin/trial-insights" || pathname === "/api/admin/trial-report")) {
      if (!isLocalSecretAdminAuthorized(ctx, url)) {
        return sendJson(res, 404, { error: "Not found" }, {}, isHttps);
      }
      const insights = aggregateTrialInsights({
        events: store.listTrialTelemetryEvents(5000),
        trialLinks: [],
      });
      if (pathname === "/api/admin/trial-report") {
        return sendText(res, 200, renderStandaloneTrialReportHtml(insights), "text/html; charset=utf-8", isHttps);
      }
      return sendJson(res, 200, insights, {}, isHttps);
    }

    // 画面状態同期（トライアル時は view_switch を静かに記録し、常に { ok: true } のみ返す）
    if (req.method === "POST" && pathname === "/api/ui/state") {
      const body = await readJsonBody(req).catch(() => ({}));
      if (isLocalTrialTelemetryTarget(ctx, url)) {
        const mapped = mapUiStateToTelemetry({ view: body?.view, mode: body?.mode });
        await recordLocalTrialTelemetry(ctx, url, { action: mapped.action, detail: mapped.detail });
      }
      return sendJson(res, 200, { ok: true }, {}, isHttps);
    }

    // 初期状態・全データ取得
    if (req.method === "GET" && pathname === "/api/bootstrap") {
      const isTrialReq = Boolean(ctx.isTrial || url.searchParams.get("trial"));
      if (isTrialReq && !ctx.isAdmin) {
        await recordLocalTrialTelemetry(ctx, url, { action: "app_boot", detail: "" });
      }
      const cfg = {
        ...getApiConfigStatus({ publicByokOnly: ctx.publicMode && !ctx.hasPaidPlan }),
        isAdmin: Boolean(ctx.isAdmin && !url.searchParams.get("trial")),
        isTrial: isTrialReq,
        trialMode: isTrialReq,
        appVersion: APP_RELEASE.version,
        buildId: APP_RELEASE.buildId,
        release: APP_RELEASE,
      };
      return sendJson(res, 200, {
        config: cfg,
        auth: {
          loggedIn: Boolean(ctx.authUser),
          user: ctx.authUser,
          googleClientId: cfg.googleClientId || "",
        },
        knowledge: buildPublicKnowledgeView(kb),
        manual: buildManualDocument(APP_RELEASE),
        data: store.getSummary(ctx.ownerToken, ctx.publicMode, requestedGroupId),
      });
    }

    // かんたん3秒ログイン（ID＋パスワード：未登録ならそのまま自動作成）
    if (req.method === "POST" && pathname === "/api/auth/quick") {
      const body = await readJsonBody(req);
      const loginId = String(body.loginId || "").trim().toLowerCase();
      const password = String(body.password || "");
      const rl = authLimiter.check(`auth:${getClientIp(req)}:${loginId.slice(0, 32)}`, { limit: 12, windowMs: 600_000 });
      if (!rl.ok) {
        return sendJson(
          res,
          429,
          { error: `ログイン試行が多すぎます。${rl.retryAfterSec}秒後に再度お試しください。` },
          { "Retry-After": String(rl.retryAfterSec) },
          isHttps
        );
      }
      if (loginId.length < 2) {
        return sendJson(res, 400, { error: "ログインID（またはメールアドレス）を2文字以上で入力してください。" });
      }
      if (password.length < 4) {
        return sendJson(res, 400, { error: "パスワードは4文字以上で入力してください。" });
      }

      let existing = store.findQuickUser(loginId);
      let isNewUser = false;
      if (existing) {
        const ok = await verifyPasswordPbkdf2(password, existing.passwordHash);
        if (!ok) {
          return sendJson(res, 401, { error: "パスワードが違います（既に登録されているIDです）。" });
        }
      } else {
        const quickOwner = await deriveQuickOwnerToken(loginId);
        const passwordHash = await hashPasswordPbkdf2(password);
        existing = await store.createQuickUser({
          loginId,
          displayName: body.displayName || loginId.split("@")[0] || loginId,
          passwordHash,
          ownerToken: quickOwner,
        });
        isNewUser = true;
      }

      if (ctx.publicMode && body.anonOwnerToken) {
        const migrated = store.migrateAnonOwner(String(body.anonOwnerToken).trim(), existing.ownerToken);
        if (migrated) await store.save();
      }

      const user = {
        sub: existing.ownerToken,
        email: loginId,
        name: existing.displayName,
        picture: "",
        provider: "quick",
      };
      const sessionToken = await signSessionToken({ user, ownerToken: existing.ownerToken }, getSessionSecret());
      const cookie = buildSessionCookieHeader(sessionToken, isHttps);
      const effOwner = ctx.publicMode ? existing.ownerToken : "local";
      return sendJson(
        res,
        200,
        {
          ok: true,
          isNewUser,
          sessionToken,
          user,
          data: store.getSummary(effOwner, ctx.publicMode, requestedGroupId),
        },
        { "Set-Cookie": cookie }
      );
    }

    // Google リダイレクト認証スタート（ポップアップなし・ログイン中の全Google垢一覧を必ず表示）
    if (req.method === "POST" && pathname === "/api/auth/google/start") {
      const rl = authLimiter.check(`gstart:${getClientIp(req)}`, { limit: 20, windowMs: 600_000 });
      if (!rl.ok) {
        return sendJson(
          res,
          429,
          { error: `試行回数が多すぎます。${rl.retryAfterSec}秒後に再度お試しください。` },
          { "Retry-After": String(rl.retryAfterSec) },
          isHttps
        );
      }
      const body = await readJsonBody(req);
      const clientId = String(body.googleClientId || process.env.GOOGLE_CLIENT_ID || DEFAULT_GOOGLE_CLIENT_ID).trim();
      if (!clientId) {
        return sendJson(res, 400, { error: "Google Client ID が設定されていません。" });
      }
      const state = `gst_${randomUUID().replace(/-/g, "")}`;
      const nonce = `gn_${randomUUID().replace(/-/g, "")}`;
      const mode = body.mode === "tab" ? "tab" : "redirect";
      const anonOwnerToken = sanitizeAnonOwnerToken(String(body.anonOwnerToken || ""));
      const encryptedJson = await encryptSecretJson(
        {
          kind: "google_oidc",
          clientId,
          nonce,
          anonOwnerToken,
          mode,
        },
        getSessionSecret()
      );
      oauthStateCache.set(state, { encryptedJson, expiresAt: Date.now() + 10 * 60 * 1000 });
      const redirectUri = `${url.origin}/api/auth/google/callback`;
      const authorizeUrl = buildGoogleOidcAuthorizeUrl({
        clientId,
        redirectUri,
        state,
        nonce,
        loginHint: String(body.loginHint || "").trim(),
        forceSelectAccount: true,
      });
      return sendJson(res, 200, { ok: true, authorizeUrl, redirectUri });
    }

    // Google リダイレクト認証コールバック（form_post または GET エラー・ハッシュフォールバック）
    if ((req.method === "POST" || req.method === "GET") && pathname === "/api/auth/google/callback") {
      const params = await readCallbackParams(req, url);
      const idToken = String(params.id_token || params.credential || "").trim();
      const state = String(params.state || "").trim();
      const errCode = String(params.error || "").trim();
      const errDesc = String(params.error_description || "").trim();

      if (req.method === "GET" && !idToken && !errCode) {
        return sendText(
          res,
          200,
          renderGoogleAuthCallbackHtml({ ok: false, enableHashFallback: true, errorMessage: "" }),
          "text/html; charset=utf-8",
          isHttps
        );
      }

      let stateData = null;
      if (state) {
        const packed = oauthStateCache.get(state);
        oauthStateCache.delete(state);
        if (packed && packed.expiresAt >= Date.now()) {
          stateData = await decryptSecretJson(packed.encryptedJson, getSessionSecret());
        }
      }
      const mode = stateData?.mode === "tab" ? "tab" : "redirect";

      if (errCode) {
        return sendText(
          res,
          200,
          renderGoogleAuthCallbackHtml({
            ok: false,
            mode,
            errorMessage: formatGoogleRedirectError(errCode, errDesc, url.origin),
          }),
          "text/html; charset=utf-8",
          isHttps
        );
      }

      if (!stateData || stateData.kind !== "google_oidc") {
        return sendText(
          res,
          400,
          renderGoogleAuthCallbackHtml({
            ok: false,
            mode,
            errorMessage: "ログイン確認の有効期限（10分）が切れました。もう一度「Googleアカウントを選んでログイン」を押してください。",
          }),
          "text/html; charset=utf-8",
          isHttps
        );
      }

      try {
        const user = await verifyGoogleIdToken(idToken, stateData.clientId, stateData.nonce);
        const googleOwnerToken = `g_${user.sub}`;
        if (ctx.publicMode && stateData.anonOwnerToken && stateData.anonOwnerToken !== "anon") {
          const migrated = store.migrateAnonOwner(stateData.anonOwnerToken, googleOwnerToken);
          if (migrated) await store.save();
        }
        const sessionToken = await signSessionToken({ user, ownerToken: googleOwnerToken }, getSessionSecret());
        const cookie = buildSessionCookieHeader(sessionToken, isHttps);
        return sendText(
          res,
          200,
          renderGoogleAuthCallbackHtml({
            ok: true,
            user,
            sessionToken,
            ownerToken: googleOwnerToken,
            mode,
          }),
          "text/html; charset=utf-8",
          isHttps,
          { "Set-Cookie": cookie }
        );
      } catch (err) {
        return sendText(
          res,
          400,
          renderGoogleAuthCallbackHtml({
            ok: false,
            mode,
            errorMessage: err?.message || "Googleログイントークンの検証に失敗しました。",
          }),
          "text/html; charset=utf-8",
          isHttps
        );
      }
    }

    // 保存済み複数アカウント間のワンクリック切替（署名済みセッショントークン検証）
    if (req.method === "POST" && pathname === "/api/auth/switch") {
      const rl = authLimiter.check(`aswitch:${getClientIp(req)}`, { limit: 30, windowMs: 600_000 });
      if (!rl.ok) {
        return sendJson(
          res,
          429,
          { error: `切替試行が多すぎます。${rl.retryAfterSec}秒後に再度お試しください。` },
          { "Retry-After": String(rl.retryAfterSec) },
          isHttps
        );
      }
      const body = await readJsonBody(req);
      const targetToken = String(body.targetSessionToken || "").trim();
      const verified = await verifySessionToken(targetToken, getSessionSecret());
      if (!verified?.user || !verified?.ownerToken) {
        return sendJson(
          res,
          401,
          { error: "このアカウントのログイン期限が切れています。「再ログイン」からもう一度認証してください。" },
          {},
          isHttps
        );
      }
      const sessionToken = await signSessionToken(
        { user: verified.user, ownerToken: verified.ownerToken },
        getSessionSecret()
      );
      const cookie = buildSessionCookieHeader(sessionToken, isHttps);
      const effOwner = ctx.publicMode ? verified.ownerToken : "local";
      return sendJson(
        res,
        200,
        {
          ok: true,
          sessionToken,
          user: verified.user,
          data: store.getSummary(effOwner, ctx.publicMode, requestedGroupId),
        },
        { "Set-Cookie": cookie },
        isHttps
      );
    }

    // Google OIDC ログイン検証 & セッション発行
    if (req.method === "POST" && pathname === "/api/auth/google") {
      const body = await readJsonBody(req);
      const expectedClientId = String(body.googleClientId || process.env.GOOGLE_CLIENT_ID || DEFAULT_GOOGLE_CLIENT_ID).trim();
      const user = body.accessToken
        ? await verifyGoogleAccessToken(body.accessToken, expectedClientId)
        : await verifyGoogleIdToken(body.idToken, expectedClientId);
      const googleOwnerToken = `g_${user.sub}`;

      if (ctx.publicMode && body.anonOwnerToken) {
        const migrated = store.migrateAnonOwner(String(body.anonOwnerToken).trim(), googleOwnerToken);
        if (migrated) await store.save();
      }

      const sessionToken = await signSessionToken({ user, ownerToken: googleOwnerToken }, getSessionSecret());
      const cookie = buildSessionCookieHeader(sessionToken, isHttps);
      const effOwner = ctx.publicMode ? googleOwnerToken : "local";
      return sendJson(
        res,
        200,
        {
          ok: true,
          sessionToken,
          user,
          data: store.getSummary(effOwner, ctx.publicMode, requestedGroupId),
        },
        { "Set-Cookie": cookie }
      );
    }

    if (req.method === "POST" && pathname === "/api/auth/logout") {
      return sendJson(res, 200, { ok: true }, { "Set-Cookie": buildClearSessionCookieHeader(isHttps) });
    }

    // X OAuth 2.0 コールバック（ポップアップがGETでリダイレクトされるためパスコード判定前に処理）
    if (req.method === "GET" && pathname === "/api/x/oauth/callback") {
      const code = url.searchParams.get("code") || "";
      const state = url.searchParams.get("state") || "";
      const errParam = url.searchParams.get("error") || "";
      if (errParam) {
        return sendText(
          res,
          400,
          renderOAuthCallbackHtml({ ok: false, message: `X側で認可がキャンセルされました（${errParam}）。` }),
          "text/html; charset=utf-8"
        );
      }
      const packed = oauthStateCache.get(state);
      oauthStateCache.delete(state);
      if (!packed || packed.expiresAt < Date.now()) {
        return sendText(
          res,
          400,
          renderOAuthCallbackHtml({ ok: false, message: "認証セッションの有効期限が切れました。もう一度お試しください。" }),
          "text/html; charset=utf-8"
        );
      }
      const stateData = await decryptSecretJson(packed.encryptedJson, getSessionSecret());
      if (!stateData) {
        return sendText(
          res,
          400,
          renderOAuthCallbackHtml({ ok: false, message: "認証状態の復元に失敗しました。" }),
          "text/html; charset=utf-8"
        );
      }
      const tokenBundle = await exchangeXOAuthCode({
        clientId: stateData.clientId,
        clientSecret: stateData.clientSecret,
        code,
        redirectUri: `${url.origin}/api/x/oauth/callback`,
        codeVerifier: stateData.codeVerifier,
      });
      const encryptedJson = await encryptSecretJson(tokenBundle, getSessionSecret());
      await store.saveXConnection(
        {
          ownerToken: stateData.ownerToken,
          characterId: stateData.characterId,
          encryptedJson,
          meta: tokenBundle,
        },
        ctx.publicMode
      );
      return sendText(
        res,
        200,
        renderOAuthCallbackHtml({
          ok: true,
          message: `${tokenBundle.xUsername || tokenBundle.xName || "𝕏アカウント"} を連携しました。このウィンドウは自動で閉じます。`,
          payload: { characterId: stateData.characterId, xUsername: tokenBundle.xUsername },
        }),
        "text/html; charset=utf-8"
      );
    }

    if (pathname.startsWith("/api/") && !verifyPasscode(ctx)) {
      return sendJson(res, 401, {
        error: "招待合言葉（アクセスコード）が一致しません。右上の「APIキー設定」から正しい合言葉を入力してください。",
      });
    }

    // ユーザーデータのバックアップ書き出し ＆ 非破壊マージ復元
    if (req.method === "GET" && pathname === "/api/backup/export") {
      return sendJson(res, 200, store.exportUserBackup(ctx.ownerToken, ctx.publicMode));
    }

    if (req.method === "POST" && pathname === "/api/backup/import") {
      const body = await readJsonBody(req);
      const safeBackup = validateBackupPayload(body.backup || body);
      const resImport = await store.importUserBackup(safeBackup, ctx.ownerToken, ctx.publicMode);
      const summary = store.getSummary(ctx.ownerToken, ctx.publicMode, requestedGroupId);
      return sendJson(res, 200, {
        ok: true,
        added: resImport.added,
        data: summary,
      });
    }

    // 2nd-Brain 内の既存データを再同期（ローカル専用）
    if (req.method === "POST" && pathname === "/api/vault/sync") {
      if (ctx.publicMode) {
        return sendJson(res, 403, { error: "公開モードではローカルVault同期は無効化されています。" });
      }
      await store.mergeVaultAssets();
      await store.save();
      return sendJson(res, 200, { ok: true, data: store.getSummary(ctx.ownerToken, false) });
    }

    // APIキー・モデル設定保存（公開モードではサーバーにキーを一切保存しない）
    if (req.method === "POST" && pathname === "/api/settings") {
      if (ctx.publicMode) {
        return sendJson(res, 200, {
          ok: true,
          config: getApiConfigStatus({ publicByokOnly: true }),
        });
      }
      const body = await readJsonBody(req);
      await store.saveApiKeys({
        geminiApiKey: body.geminiApiKey,
        anthropicApiKey: body.anthropicApiKey,
        openaiApiKey: body.openaiApiKey,
        xaiApiKey: body.xaiApiKey,
        googleClientId: body.googleClientId,
        geminiModel: body.geminiModel,
        imageProvider: body.imageProvider,
        geminiImageModel: body.geminiImageModel,
        openaiImageModel: body.openaiImageModel,
      });
      return sendJson(res, 200, { ok: true, config: getApiConfigStatus() });
    }

    // ==================== Stripe プラン・サブスク課金 API ====================
    if (req.method === "GET" && pathname === "/api/billing/status") {
      return sendJson(res, 200, buildLocalBillingStatusPayload(ctx, url.origin), {}, isHttps);
    }

    if (req.method === "POST" && pathname === "/api/billing/checkout") {
      const body = await readJsonBody(req);
      const planId = String(body.planId || "").trim().toLowerCase();
      const billingCfg = store.getBillingConfig();
      const secrets = store.getStripeRuntimeSecrets();
      const effOwner = ctx.publicMode ? ctx.ownerToken : String(ctx.ownerToken || "local");
      try {
        const out = await createStripeCheckoutSessionCore({
          secretKey: secrets.secretKey,
          planId,
          ownerToken: effOwner,
          userEmail: String(ctx.authUser?.email || body.email || "").trim(),
          originUrl: url.origin,
          billingConfig: billingCfg,
        });
        await recordLocalTrialTelemetry(ctx, url, { action: "billing_checkout", detail: planId });
        return sendJson(res, 200, { ok: true, ...out }, {}, isHttps);
      } catch (err) {
        return sendJson(res, 400, { error: err?.message || "Stripe決済の開始に失敗しました。" }, {}, isHttps);
      }
    }

    if (req.method === "POST" && pathname === "/api/billing/verify-session") {
      const body = await readJsonBody(req);
      const sessionId = String(body.sessionId || "").trim();
      const billingCfg = store.getBillingConfig();
      const secrets = store.getStripeRuntimeSecrets();
      const effOwner = ctx.publicMode ? ctx.ownerToken : String(ctx.ownerToken || "local");
      try {
        const verified = await verifyStripeCheckoutSessionCore({
          secretKey: secrets.secretKey,
          sessionId,
          billingConfig: billingCfg,
        });
        await store.upsertBillingSubscription({
          ...verified,
          ownerToken: verified.ownerToken || effOwner,
        });
        const statusPayload = buildLocalBillingStatusPayload(ctx, url.origin);
        return sendJson(res, 200, { ...statusPayload, verified: true }, {}, isHttps);
      } catch (err) {
        return sendJson(res, 400, { error: err?.message || "Stripe決済セッションの確認に失敗しました。" }, {}, isHttps);
      }
    }

    if (req.method === "POST" && pathname === "/api/billing/portal") {
      const body = await readJsonBody(req);
      const billingCfg = store.getBillingConfig();
      const secrets = store.getStripeRuntimeSecrets();
      const effOwner = ctx.publicMode ? ctx.ownerToken : String(ctx.ownerToken || "local");
      const sub = store.getBillingSubscription(effOwner, ctx.publicMode);
      const returnUrl = String(body.returnUrl || `${url.origin}${billingCfg.portalReturnPath || "/?view=settings&stab=billing"}`);
      try {
        const out = await createStripePortalSessionCore({
          secretKey: secrets.secretKey,
          customerId: sub.stripeCustomerId,
          returnUrl,
        });
        return sendJson(res, 200, { ok: true, ...out }, {}, isHttps);
      } catch (err) {
        return sendJson(res, 400, { error: err?.message || "カスタマーポータルの起動に失敗しました。" }, {}, isHttps);
      }
    }

    if (req.method === "POST" && pathname === "/api/billing/config") {
      if (ctx.publicMode && !ctx.isAdmin) {
        return sendJson(res, 403, { error: "管理者権限が必要です。" }, {}, isHttps);
      }
      const body = await readJsonBody(req);
      await store.updateBillingConfig(body);
      return sendJson(res, 200, buildLocalBillingStatusPayload(ctx, url.origin), {}, isHttps);
    }

    // X OAuth 2.0 認可スタート
    if (req.method === "POST" && pathname === "/api/x/oauth/start") {
      const body = await readJsonBody(req);
      const clientId = String(body.clientId || "").trim();
      const characterId = String(body.characterId || "").trim();
      if (!clientId) {
        return sendJson(res, 400, {
          error: "X Developer Portal の OAuth 2.0 Client ID を入力してください（APIを使わない0円確認投稿は設定不要です）。",
        });
      }
      if (!characterId) {
        return sendJson(res, 400, { error: "連携するキャラクターを選択してください。" });
      }
      const { codeVerifier, codeChallenge } = await generatePkcePair();
      const state = `st_${randomUUID().replace(/-/g, "")}`;
      const encryptedJson = await encryptSecretJson(
        {
          clientId,
          clientSecret: String(body.clientSecret || "").trim(),
          codeVerifier,
          characterId,
          ownerToken: ctx.ownerToken,
        },
        getSessionSecret()
      );
      oauthStateCache.set(state, { encryptedJson, expiresAt: Date.now() + 10 * 60 * 1000 });
      const redirectUri = `${url.origin}/api/x/oauth/callback`;
      const authorizeUrl = buildXOAuthAuthorizeUrl({ clientId, redirectUri, state, codeChallenge });
      return sendJson(res, 200, { authorizeUrl, redirectUri });
    }

    if (req.method === "DELETE" && pathname.startsWith("/api/x/connections/")) {
      const characterId = pathname.slice("/api/x/connections/".length);
      await store.deleteXConnection(characterId, ctx.ownerToken, ctx.publicMode);
      return sendJson(res, 200, {
        ok: true,
        xConnections: store.listPublicXConnections(ctx.ownerToken, ctx.publicMode),
      });
    }

    // X ポストURLから元ポスト本文・投稿者ハンドルを取得（公式oEmbed＋Grok補完）
    if (req.method === "GET" && pathname === "/api/x/oembed") {
      try {
        const rawUrl = url.searchParams.get("url") || "";
        const includeThread = url.searchParams.get("thread") === "1";
        const maxThreadItems = Number(url.searchParams.get("max")) || 15;
        const xaiKey = resolveXaiKey(ctx.userXaiKey, ctx.allowServerFallback);
        const data = await fetchXPostOembedCore(rawUrl, {
          xaiApiKey: xaiKey,
          includeThread,
          maxThreadItems,
        });
        return sendJson(res, 200, data);
      } catch (err) {
        return sendJson(res, 400, { error: err?.message || "URLの解析に失敗しました。" });
      }
    }

    // X OAuth 直接投稿（必ず人間の明示承認 humanConfirmed === true を必須化）
    if (req.method === "POST" && pathname === "/api/x/post") {
      const body = await readJsonBody(req);
      if (body.humanConfirmed !== true) {
        return sendJson(res, 400, {
          error: "安全ルールにより、送信前確認ダイアログで本文とアカウントを人間が承認した場合のみ送信できます。",
        });
      }
      const characterId = String(body.characterId || "").trim();
      const record = store.getXConnectionRecord(characterId, ctx.ownerToken, ctx.publicMode);
      if (!record?.encryptedJson) {
        return sendJson(res, 400, {
          error: "このキャラクターにはX OAuth APIが未連携です。「𝕏投稿画面を開く（0円）」ボタンをご利用ください。",
        });
      }
      const decrypted = await decryptSecretJson(record.encryptedJson, getSessionSecret());
      if (!decrypted?.accessToken) {
        return sendJson(res, 400, { error: "X認証トークンの復号に失敗しました。再連携してください。" });
      }
      const { bundle, refreshed } = await refreshXOAuthTokenIfNeeded(decrypted);
      if (refreshed) {
        const updatedEnc = await encryptSecretJson(bundle, getSessionSecret());
        await store.saveXConnection(
          { ownerToken: ctx.ownerToken, characterId, encryptedJson: updatedEnc, meta: bundle },
          ctx.publicMode
        );
      }
      const posted = await publishPostViaXApi({
        accessToken: bundle.accessToken,
        text: body.text,
        replyToTweetId: body.replyToTweetId || "",
        quoteTweetId: body.quoteTweetId || "",
      });
      return sendJson(res, 200, {
        ok: true,
        tweetId: posted.tweetId,
        xUsername: bundle.xUsername || "",
        url: `https://x.com/i/web/status/${posted.tweetId}`,
      });
    }

    // DM営業・アカウント分析（Grok x_search / 画面1クリック読み取り / 手動貼り付け対応）
    if (req.method === "POST" && pathname === "/api/dm/analyze") {
      const body = await readJsonBody(req);
      const character = store.getCharacter(body.characterId, ctx.ownerToken, ctx.publicMode);
      if (!character) return sendJson(res, 400, { error: "送信元キャラクターが見つかりません。" });

      const ring = resolveCtxKeyRing(ctx);
      const xaiKey = ring.xai;

      const out = await analyzeAccountAndBuildDmCore({
        geminiApiKey: ring,
        apiKeys: ring,
        xaiApiKey: xaiKey,
        geminiModel: body.geminiModel || process.env.GEMINI_MODEL || "gemini-2.5-pro",
        senderCharacter: character,
        campaignGoal: String(body.campaignGoal || "").trim(),
        approachType: String(body.approachType || "auto").trim(),
        targetHandle: String(body.targetHandle || "").trim(),
        scrapedProfile: body.scrapedProfile || null,
        manualNotes: String(body.manualNotes || "").trim(),
        antiLevel: String(body.antiLevel || "off").trim(),
        antiCustomNote: String(body.antiCustomNote || "").trim(),
        postLimit: Number(body.postLimit) || 20,
      });

      const lead = await store.upsertDmLead(
        {
          handle: out.handle || body.targetHandle,
          senderCharacterId: character.id,
          senderCharacterName: character.name,
          senderHandle: character.handle || "",
          campaignGoal: String(body.campaignGoal || character.dmOfferGoal || "").trim(),
          approachType: String(body.approachType || "auto").trim(),
          fetchSource: out.fetchSource,
          rawProfile: out.rawProfile,
          analysis: out.analysis,
        },
        ctx.ownerToken,
        ctx.publicMode
      );

      const crossAccountContacts = store.findCrossAccountContacts(lead.handle, ctx.ownerToken, ctx.publicMode);
      return sendJson(res, 200, {
        lead,
        dmLeads: store.getDmLeads(ctx.ownerToken, ctx.publicMode),
        crossAccountContacts,
        model: out.model,
        fetchSource: out.fetchSource,
        usage: out.usage,
      });
    }

    if (req.method === "PUT" && pathname.startsWith("/api/dm/leads/")) {
      const id = pathname.slice("/api/dm/leads/".length);
      const body = await readJsonBody(req);
      const lead = await store.updateDmLead(id, body, ctx.ownerToken, ctx.publicMode);
      return sendJson(res, 200, {
        lead,
        dmLeads: store.getDmLeads(ctx.ownerToken, ctx.publicMode),
      });
    }

    if (req.method === "DELETE" && pathname.startsWith("/api/dm/leads/")) {
      const id = pathname.slice("/api/dm/leads/".length);
      await store.deleteDmLead(id, ctx.ownerToken, ctx.publicMode);
      return sendJson(res, 200, {
        ok: true,
        dmLeads: store.getDmLeads(ctx.ownerToken, ctx.publicMode),
      });
    }

    // キャラクター管理
    if (req.method === "POST" && pathname === "/api/characters") {
      const body = await readJsonBody(req);
      const character = await store.upsertCharacter(body, ctx.ownerToken, ctx.publicMode);
      return sendJson(res, 200, {
        character,
        characters: store.getCharactersForOwner(ctx.ownerToken, ctx.publicMode),
      });
    }

    if (req.method === "DELETE" && pathname.startsWith("/api/characters/")) {
      const id = pathname.slice("/api/characters/".length);
      await store.deleteCharacter(id, ctx.ownerToken, ctx.publicMode);
      return sendJson(res, 200, {
        ok: true,
        characters: store.getCharactersForOwner(ctx.ownerToken, ctx.publicMode),
      });
    }

    // 投稿・記事ストック CRUD
    if (req.method === "POST" && pathname === "/api/posts") {
      const body = await readJsonBody(req);
      const activeGroupId = store.resolveEffectiveGroupId(body.groupId || requestedGroupId, ctx.ownerToken, ctx.publicMode);
      const char = store.getCharacter(body.characterId, ctx.ownerToken, ctx.publicMode);
      const post = await store.addPost(
        {
          ...body,
          authorName: body.authorName || ctx.authUser?.name || char?.name || "",
        },
        ctx.ownerToken,
        ctx.publicMode,
        activeGroupId
      );
      const extracted = extractAssetsFromFreeText({
        text: post.content,
        sourceType: post.subType || post.mediaType,
        authorName: post.authorName || ctx.authUser?.name || char?.name || "",
        note: post.memo || "",
      });
      const assetRes =
        post.visibility === "private"
          ? { created: [], updated: [] }
          : await store.ingestKnowledgeAssets(extracted, {
              ownerToken: ctx.ownerToken,
              publicMode: ctx.publicMode,
              groupId: activeGroupId,
              authorName: post.authorName || ctx.authUser?.name || char?.name || "",
            });
      const summary = store.getSummary(ctx.ownerToken, ctx.publicMode, activeGroupId);
      return sendJson(res, 201, {
        post,
        posts: summary.posts,
        autoSavedAssets: assetRes.created.length + assetRes.updated.length,
        knowledgeAssets: summary.knowledgeAssets,
        dailySummary: summary.dailySummary,
      });
    }

    if (req.method === "PUT" && pathname.startsWith("/api/posts/")) {
      const id = pathname.slice("/api/posts/".length);
      const body = await readJsonBody(req);
      const activeGroupId = store.resolveEffectiveGroupId(body.groupId || requestedGroupId, ctx.ownerToken, ctx.publicMode);
      const post = await store.updatePost(id, body, ctx.ownerToken, ctx.publicMode, activeGroupId);
      return sendJson(res, 200, {
        post,
        posts: store.getSummary(ctx.ownerToken, ctx.publicMode, activeGroupId).posts,
      });
    }

    if (req.method === "DELETE" && pathname.startsWith("/api/posts/")) {
      const id = pathname.slice("/api/posts/".length);
      const activeGroupId = store.resolveEffectiveGroupId(requestedGroupId, ctx.ownerToken, ctx.publicMode);
      await store.deletePost(id, ctx.ownerToken, ctx.publicMode);
      return sendJson(res, 200, {
        ok: true,
        posts: store.getSummary(ctx.ownerToken, ctx.publicMode, activeGroupId).posts,
      });
    }

    // 学習メモ CRUD（DB・グループ同期対応）
    if (req.method === "POST" && pathname === "/api/revisions") {
      const body = await readJsonBody(req);
      const activeGroupId = store.resolveEffectiveGroupId(body.groupId || requestedGroupId, ctx.ownerToken, ctx.publicMode);
      const revision = await store.addRevision(
        { ...body, authorName: body.authorName || ctx.authUser?.name || "" },
        ctx.ownerToken,
        ctx.publicMode,
        activeGroupId
      );
      return sendJson(res, 201, {
        revision,
        revisions: store.getSummary(ctx.ownerToken, ctx.publicMode, activeGroupId).revisions,
      });
    }

    if (req.method === "POST" && pathname === "/api/revisions/promote-rule") {
      const body = await readJsonBody(req);
      const tag = String(body.tag || "").trim();
      const ruleText = String(body.ruleText || "").trim();
      if (!tag || !ruleText) return sendJson(res, 400, { error: "昇格するタグ名とルール文を指定してください。" });
      const activeGroupId = store.resolveEffectiveGroupId(body.groupId || requestedGroupId, ctx.ownerToken, ctx.publicMode);
      const targetChar = store.getCharacter(body.characterId, ctx.ownerToken, ctx.publicMode);
      if (!targetChar) return sendJson(res, 404, { error: "昇格先のキャラクターが見つかりません。" });
      const ruleLine = `・【昇格ルール：${tag}】${ruleText.replace(/^・+/, "").trim()}`;
      const curRules = String(targetChar.fixedRules || "").trim();
      const nextRules = curRules.includes(`【昇格ルール：${tag}】`) ? curRules : curRules ? `${curRules}\n${ruleLine}` : ruleLine;
      const updatedChar = await store.saveCharacter(
        { ...targetChar, fixedRules: nextRules },
        ctx.ownerToken,
        ctx.publicMode
      );
      const summary = store.getSummary(ctx.ownerToken, ctx.publicMode, activeGroupId);
      return sendJson(res, 200, {
        ok: true,
        character: updatedChar,
        characters: summary.characters,
        revisions: summary.revisions,
      });
    }

    if (req.method === "PUT" && pathname.startsWith("/api/revisions/")) {
      const id = pathname.slice("/api/revisions/".length);
      const body = await readJsonBody(req);
      const activeGroupId = store.resolveEffectiveGroupId(body.groupId || requestedGroupId, ctx.ownerToken, ctx.publicMode);
      const revision = await store.updateRevision(id, body, ctx.ownerToken, ctx.publicMode, activeGroupId);
      return sendJson(res, 200, {
        revision,
        revisions: store.getSummary(ctx.ownerToken, ctx.publicMode, activeGroupId).revisions,
      });
    }

    if (req.method === "DELETE" && pathname.startsWith("/api/revisions/")) {
      const id = pathname.slice("/api/revisions/".length);
      const activeGroupId = store.resolveEffectiveGroupId(requestedGroupId, ctx.ownerToken, ctx.publicMode);
      await store.deleteRevision(id, ctx.ownerToken, ctx.publicMode);
      return sendJson(res, 200, {
        ok: true,
        revisions: store.getSummary(ctx.ownerToken, ctx.publicMode, activeGroupId).revisions,
      });
    }

    // 過去制作（generations）の保存・更新・復元・削除
    if (req.method === "POST" && pathname === "/api/generations") {
      const body = await readJsonBody(req);
      const activeGroupId = store.resolveEffectiveGroupId(body.groupId || requestedGroupId, ctx.ownerToken, ctx.publicMode);
      const authorName = store.resolveMemberDisplayName(
        ctx.ownerToken,
        ctx.publicMode,
        activeGroupId,
        body.authorName || ctx.authUser?.name || body.characterName || ""
      );
      const generation = await store.addGeneration({
        ownerToken: ctx.publicMode ? ctx.ownerToken : "local",
        groupId: activeGroupId,
        visibility: body.visibility || "group",
        authorName,
        mode: ["article", "quote", "remodel", "voice", "funnel"].includes(body.mode) ? body.mode : "post",
        mediaType: body.mode === "article" ? "article" : "post",
        subType: String(body.subType || (body.mode === "article" ? "𝕏記事" : "短文ポスト")),
        characterId: String(body.characterId || ""),
        characterName: String(body.characterName || ""),
        routeId: String(body.routeId || "attention"),
        model: body.model || "stock-open",
        inputSummary: String(body.inputSummary || "過去作から再開"),
        inputs: body.inputs || {},
        result: body.result || {},
        images: Array.isArray(body.images) ? body.images : [],
      });
      const summary = store.getSummary(ctx.ownerToken, ctx.publicMode, activeGroupId);
      const decorated = summary.generations.find((g) => g.id === generation.id) || generation;
      return sendJson(res, 201, {
        generation: decorated,
        generations: summary.generations,
      });
    }

    if (req.method === "PUT" && pathname.startsWith("/api/generations/")) {
      const id = pathname.slice("/api/generations/".length);
      const body = await readJsonBody(req);
      const activeGroupId = store.resolveEffectiveGroupId(body.groupId || requestedGroupId, ctx.ownerToken, ctx.publicMode);
      const generation = await store.updateGeneration(id, body, ctx.ownerToken, ctx.publicMode, activeGroupId);
      const summary = store.getSummary(ctx.ownerToken, ctx.publicMode, activeGroupId);
      return sendJson(res, 200, {
        generation: summary.generations.find((g) => g.id === generation.id) || generation,
        generations: summary.generations,
      });
    }

    if (req.method === "DELETE" && pathname.startsWith("/api/generations/")) {
      const id = pathname.slice("/api/generations/".length);
      const activeGroupId = store.resolveEffectiveGroupId(requestedGroupId, ctx.ownerToken, ctx.publicMode);
      await store.deleteGeneration(id, ctx.ownerToken, ctx.publicMode);
      return sendJson(res, 200, {
        ok: true,
        generations: store.getSummary(ctx.ownerToken, ctx.publicMode, activeGroupId).generations,
      });
    }

    // グループ閉域共有 CRUD
    if (req.method === "POST" && pathname === "/api/groups") {
      const body = await readJsonBody(req);
      const group = await store.createGroup({
        name: body.name,
        ownerToken: ctx.ownerToken,
        displayName: body.displayName || ctx.authUser?.name || "",
        publicMode: ctx.publicMode,
      });
      const summary = store.getSummary(ctx.ownerToken, ctx.publicMode, group.id);
      return sendJson(res, 201, {
        group,
        groups: summary.groups,
        activeGroupId: summary.activeGroupId,
        knowledgeAssets: summary.knowledgeAssets,
        sharedPatterns: summary.sharedPatterns,
      });
    }

    if (req.method === "POST" && pathname === "/api/groups/join") {
      const rl = inviteLimiter.check(`join:${getClientIp(req)}:${ctx.ownerToken}`, { limit: 10, windowMs: 600_000 });
      if (!rl.ok) {
        return sendJson(
          res,
          429,
          { error: `招待コードの試行回数が上限に達しました。${rl.retryAfterSec}秒後に再度お試しください。` },
          { "Retry-After": String(rl.retryAfterSec) },
          isHttps
        );
      }
      const body = await readJsonBody(req);
      const group = await store.joinGroupByCode({
        inviteCode: body.inviteCode,
        ownerToken: ctx.ownerToken,
        displayName: body.displayName || ctx.authUser?.name || "",
        publicMode: ctx.publicMode,
      });
      const summary = store.getSummary(ctx.ownerToken, ctx.publicMode, group.id);
      return sendJson(res, 200, {
        group,
        groups: summary.groups,
        activeGroupId: summary.activeGroupId,
        knowledgeAssets: summary.knowledgeAssets,
        sharedPatterns: summary.sharedPatterns,
      });
    }

    if (req.method === "POST" && pathname.startsWith("/api/groups/") && pathname.endsWith("/rotate-invite")) {
      const groupId = pathname.slice("/api/groups/".length, -"/rotate-invite".length);
      const group = await store.rotateGroupInviteCode({
        groupId,
        ownerToken: ctx.ownerToken,
        publicMode: ctx.publicMode,
      });
      const summary = store.getSummary(ctx.ownerToken, ctx.publicMode, group.id);
      return sendJson(res, 200, {
        group,
        groups: summary.groups,
        activeGroupId: summary.activeGroupId,
      });
    }

    if (req.method === "GET" && pathname.startsWith("/api/groups/") && pathname.endsWith("/member-daily")) {
      const groupId = decodeURIComponent(pathname.slice("/api/groups/".length, -"/member-daily".length));
      const targetDate = String(url.searchParams.get("date") || "").trim();
      const daysLimit = Math.min(31, Math.max(7, Number(url.searchParams.get("days")) || 14));
      const report = store.getGroupMemberDailyReport({
        groupId,
        ownerToken: ctx.ownerToken,
        publicMode: ctx.publicMode,
        isAdmin: !ctx.publicMode || Boolean(ctx.isAdmin),
        targetDate,
        daysLimit,
      });
      return sendJson(res, 200, report);
    }

    if (req.method === "POST" && pathname.startsWith("/api/groups/") && pathname.endsWith("/member-name")) {
      const groupId = decodeURIComponent(pathname.slice("/api/groups/".length, -"/member-name".length));
      const body = await readJsonBody(req);
      const displayName = String(body.displayName || "").trim();
      const check = detectPromptExtractionAttempt([displayName]);
      if (check.blocked) return sendJson(res, 400, { error: check.reason });
      await store.updateGroupMemberName({
        groupId,
        ownerToken: ctx.ownerToken,
        publicMode: ctx.publicMode,
        isAdmin: !ctx.publicMode || Boolean(ctx.isAdmin),
        displayName,
        memberKey: String(body.memberKey || "").trim(),
      });
      const summary = store.getSummary(ctx.ownerToken, ctx.publicMode, requestedGroupId || groupId);
      return sendJson(res, 200, {
        ok: true,
        groups: summary.groups,
        activeGroupId: summary.activeGroupId,
      });
    }

    if (req.method === "POST" && pathname.startsWith("/api/groups/") && pathname.endsWith("/leave")) {
      const groupId = pathname.slice("/api/groups/".length, -"/leave".length);
      await store.leaveGroup({ groupId, ownerToken: ctx.ownerToken, publicMode: ctx.publicMode });
      const summary = store.getSummary(ctx.ownerToken, ctx.publicMode, "");
      return sendJson(res, 200, {
        ok: true,
        groups: summary.groups,
        activeGroupId: "",
        knowledgeAssets: summary.knowledgeAssets,
        sharedPatterns: summary.sharedPatterns,
      });
    }

    // グループ／個人 ナレッジ資産 CRUD（キーワード・国語力・ナレッジ実績・参考アカウント）
    if (req.method === "POST" && pathname === "/api/knowledge-assets") {
      const body = await readJsonBody(req);
      const text = String(body.text || "").trim();
      if (!text) return sendJson(res, 400, { error: "登録するキーワード・表現・アカウントを入力してください。" });
      const activeGroupId = store.resolveEffectiveGroupId(body.groupId || requestedGroupId, ctx.ownerToken, ctx.publicMode);
      const resIngest = await store.ingestKnowledgeAssets(
        [
          {
            kind: body.kind || "keyword",
            text,
            category: String(body.category || "").trim(),
            why: String(body.why || "").trim(),
            example: String(body.example || "").trim(),
            sourceMode: "manual",
          },
        ],
        {
          ownerToken: ctx.ownerToken,
          publicMode: ctx.publicMode,
          groupId: activeGroupId,
          authorName: ctx.authUser?.name || (ctx.publicMode ? "メンバー" : "織田さん"),
        }
      );
      return sendJson(res, 201, {
        created: resIngest.created,
        updated: resIngest.updated,
        knowledgeAssets: store.listKnowledgeAssets({
          ownerToken: ctx.ownerToken,
          publicMode: ctx.publicMode,
          activeGroupId,
        }),
      });
    }

    if (req.method === "POST" && pathname === "/api/knowledge-assets/import-muse") {
      const body = await readJsonBody(req);
      const text = String(body.text || "").trim();
      if (!text) return sendJson(res, 400, { error: "取り込むMuseリプや投稿のテキストを入力してください。" });
      const sourceType = String(body.sourceType || "muse_reply").trim();
      const activeGroupId = store.resolveEffectiveGroupId(body.groupId || requestedGroupId, ctx.ownerToken, ctx.publicMode);
      const authorName = ctx.authUser?.name || (ctx.publicMode ? "メンバー" : "織田さん");

      let items = [];
      const ring = resolveCtxKeyRing(ctx);
      if (hasAnyAiKey(ring)) {
        try {
          const aiRes = await extractKnowledgeAssetsWithGemini(text, sourceType, body.geminiModel || null, {
            apiKeys: ctx.userApiKeys,
            allowServerFallback: ctx.allowServerFallback,
          });
          const p = aiRes.parsed || {};
          for (const kw of p.keywords || []) {
            items.push({ kind: "keyword", text: kw, category: "Muse抽出語", sourceMode: sourceType });
          }
          for (const ex of p.expressions || []) {
            if (!ex) continue;
            items.push({
              kind: "expression",
              text: typeof ex === "string" ? ex : ex.phrase || "",
              category: (typeof ex === "object" && ex.category) || "Muse表現",
              why: (typeof ex === "object" && ex.why) || "",
              sourceMode: sourceType,
            });
          }
          for (const tag of p.knowledgeTags || []) {
            items.push({ kind: "knowledge_log", text: tag, category: "Muse型", sourceMode: sourceType });
          }
        } catch {
          items = [];
        }
      }
      if (!items.length) {
        items = extractAssetsFromFreeText({ text, sourceType, authorName, note: String(body.note || "") });
      }

      const resIngest = await store.ingestKnowledgeAssets(items, {
        ownerToken: ctx.ownerToken,
        publicMode: ctx.publicMode,
        groupId: activeGroupId,
        authorName,
      });
      return sendJson(res, 201, {
        extractedCount: resIngest.created.length + resIngest.updated.length,
        created: resIngest.created,
        updated: resIngest.updated,
        knowledgeAssets: store.listKnowledgeAssets({
          ownerToken: ctx.ownerToken,
          publicMode: ctx.publicMode,
          activeGroupId,
        }),
      });
    }

    if (req.method === "DELETE" && pathname.startsWith("/api/knowledge-assets/")) {
      const id = pathname.slice("/api/knowledge-assets/".length);
      const activeGroupId = store.resolveEffectiveGroupId(requestedGroupId, ctx.ownerToken, ctx.publicMode);
      await store.deleteKnowledgeAsset(id, { ownerToken: ctx.ownerToken, publicMode: ctx.publicMode });
      return sendJson(res, 200, {
        ok: true,
        knowledgeAssets: store.listKnowledgeAssets({
          ownerToken: ctx.ownerToken,
          publicMode: ctx.publicMode,
          activeGroupId,
        }),
      });
    }

    // 日次ログ（Muse朝昼晩カウント等）
    if (req.method === "POST" && pathname === "/api/daily-log") {
      const body = await readJsonBody(req);
      const dailyLog = await store.upsertDailyLog(ctx.ownerToken, ctx.publicMode, {
        dateKey: body.dateKey || getJstDateKey(),
        museMorning: body.museMorning,
        museNoon: body.museNoon,
        museNight: body.museNight,
        note: body.note,
      });
      const summary = store.getSummary(ctx.ownerToken, ctx.publicMode, requestedGroupId);
      return sendJson(res, 200, {
        dailyLog,
        dailySummary: summary.dailySummary,
      });
    }

    // バズ投稿ストック CRUD（複数まとめ追加にも対応）
    if (req.method === "POST" && pathname === "/api/patterns") {
      const body = await readJsonBody(req);
      const activeGroupId = store.resolveEffectiveGroupId(body.groupId || requestedGroupId, ctx.ownerToken, ctx.publicMode);
      const authorName = store.resolveMemberDisplayName(ctx.ownerToken, ctx.publicMode, activeGroupId, ctx.authUser?.name || "");
      const rawItems = Array.isArray(body.items) && body.items.length ? body.items.slice(0, 30) : [body];
      const createdList = [];
      for (const item of rawItems) {
        if (!item || typeof item !== "object") continue;
        const p = await store.addSharedPattern({
          ...item,
          visibility: item.visibility || body.visibility || "group",
          authorName: item.authorName || authorName,
          ownerToken: ctx.ownerToken,
          groupId: activeGroupId,
        });
        createdList.push(p);
      }
      return sendJson(res, 201, {
        pattern: createdList[0] || null,
        createdCount: createdList.length,
        sharedPatterns: store.getPatternsForScope(ctx.ownerToken, ctx.publicMode, activeGroupId),
      });
    }

    if (req.method === "POST" && pathname === "/api/patterns/cleanup-auto") {
      const body = await readJsonBody(req);
      const activeGroupId = store.resolveEffectiveGroupId(body.groupId || requestedGroupId, ctx.ownerToken, ctx.publicMode);
      const removedCount = await store.cleanupAutoPatterns(ctx.ownerToken, ctx.publicMode, activeGroupId);
      return sendJson(res, 200, {
        ok: true,
        removedCount,
        sharedPatterns: store.getPatternsForScope(ctx.ownerToken, ctx.publicMode, activeGroupId),
      });
    }

    if (req.method === "PUT" && pathname.startsWith("/api/patterns/")) {
      const id = decodeURIComponent(pathname.slice("/api/patterns/".length));
      const body = await readJsonBody(req);
      const activeGroupId = store.resolveEffectiveGroupId(body.groupId || requestedGroupId, ctx.ownerToken, ctx.publicMode);
      const pattern = await store.updateSharedPattern(id, body, ctx.ownerToken, ctx.publicMode, activeGroupId);
      return sendJson(res, 200, {
        pattern,
        sharedPatterns: store.getPatternsForScope(ctx.ownerToken, ctx.publicMode, activeGroupId),
      });
    }

    if (req.method === "DELETE" && pathname.startsWith("/api/patterns/")) {
      const id = pathname.slice("/api/patterns/".length);
      const activeGroupId = store.resolveEffectiveGroupId(requestedGroupId, ctx.ownerToken, ctx.publicMode);
      await store.deleteSharedPattern(id, ctx.ownerToken, ctx.publicMode);
      return sendJson(res, 200, {
        ok: true,
        sharedPatterns: store.getPatternsForScope(ctx.ownerToken, ctx.publicMode, activeGroupId),
      });
    }

    // 単一投稿・記事から骨格抽出
    if (req.method === "POST" && pathname === "/api/patterns/extract") {
      const body = await readJsonBody(req);
      const text = String(body.content || "").trim();
      if (!text) return sendJson(res, 400, { error: "分析対象の本文を入力してください。" });
      const activeGroupId = store.resolveEffectiveGroupId(body.groupId || requestedGroupId, ctx.ownerToken, ctx.publicMode);
      const result = await extractPatternWithGemini(text, String(body.memo || ""), body.geminiModel || null, {
        apiKeys: ctx.userApiKeys,
        allowServerFallback: ctx.allowServerFallback,
      });
      const extracted = result.parsed || {};
      const ingested = await store.ingestExtractedPatterns([extracted], {
        ownerToken: ctx.ownerToken,
        groupId: activeGroupId,
        targetType: body.targetType === "article" ? "article" : "post",
        routeId: extracted.routeId || "attention",
        generatedDrafts: [text],
        sourceNote: body.sourceNote || "ストックから骨格抽出",
      });
      return sendJson(res, 201, {
        pattern: ingested.created[0] || ingested.updated[0] || null,
        sharedPatterns: store.getPatternsForScope(ctx.ownerToken, ctx.publicMode, activeGroupId),
        model: result.model,
      });
    }

    // 複数投稿・記事からの一括骨格抽出
    if (req.method === "POST" && pathname === "/api/patterns/bulk-extract") {
      const body = await readJsonBody(req);
      const text = String(body.content || "").trim();
      if (!text) return sendJson(res, 400, { error: "骨格を抽出したい投稿または記事を貼り付けてください。" });
      const activeGroupId = store.resolveEffectiveGroupId(body.groupId || requestedGroupId, ctx.ownerToken, ctx.publicMode);
      const targetType = body.targetType === "article" ? "article" : "post";
      const result = await extractPatternsBulkWithGemini(
        text,
        targetType,
        String(body.memo || ""),
        body.geminiModel || null,
        {
          apiKeys: ctx.userApiKeys,
          allowServerFallback: ctx.allowServerFallback,
        }
      );
      const list = Array.isArray(result.parsed?.patterns) ? result.parsed.patterns : [];
      const ingested = await store.ingestExtractedPatterns(list, {
        ownerToken: ctx.ownerToken,
        groupId: activeGroupId,
        targetType,
        sourceNote: "一括インポート",
      });
      return sendJson(res, 201, {
        createdCount: ingested.created.length,
        updatedCount: ingested.updated.length,
        created: ingested.created,
        sharedPatterns: store.getPatternsForScope(ctx.ownerToken, ctx.publicMode, activeGroupId),
        model: result.model,
      });
    }

    // プロンプト確認 または Gemini 生成
    if (req.method === "POST" && (pathname === "/api/generate" || pathname === "/api/preview-prompt")) {
      const body = await readJsonBody(req);
      const mode = ["post", "voice", "remodel", "quote", "article"].includes(body.mode) ? body.mode : "post";
      const character = store.getCharacter(body.characterId, ctx.ownerToken, ctx.publicMode);
      if (!character) return sendJson(res, 400, { error: "キャラクターが見つかりません。" });

      const activeGroupId = store.resolveEffectiveGroupId(body.groupId || requestedGroupId, ctx.ownerToken, ctx.publicMode);
      const groups = store.listGroupsForOwner(ctx.ownerToken, ctx.publicMode);
      const activeGroup = groups.find((g) => g.id === activeGroupId) || null;
      const scopedPatterns = store.getPatternsForScope(ctx.ownerToken, ctx.publicMode, activeGroupId);
      const groupAssets = store.listKnowledgeAssets({
        ownerToken: ctx.ownerToken,
        publicMode: ctx.publicMode,
        activeGroupId,
      });

      const selectedPatternIds = Array.isArray(body.selectedPatternIds) ? body.selectedPatternIds : [];
      const selectedSet = new Set(selectedPatternIds);
      const selectedPatterns = scopedPatterns.filter((p) => selectedSet.has(p.id));

      if (mode === "quote" && !String(body.quoteSourcePost || "").trim()) {
        const candidateUrl = parseXStatusUrl(body.quoteSourceUrl || body.quoteSourceHandle || "")?.canonicalUrl || "";
        if (candidateUrl) {
          const xaiKey = resolveXaiKey(ctx.userXaiKey, ctx.allowServerFallback);
          const fetched = await fetchXPostOembedCore(candidateUrl, { xaiApiKey: xaiKey }).catch(() => null);
          if (fetched) {
            body.quoteSourceUrl = fetched.url || candidateUrl;
            if (fetched.handle && !String(body.quoteSourceHandle || "").trim()) {
              body.quoteSourceHandle = fetched.handle;
            }
            if (fetched.text) {
              body.quoteSourcePost = fetched.text;
            }
          }
        }
      }

      const queryText = [
        body.draft,
        body.topic,
        body.newTopic,
        body.referencePost,
        body.referenceArticle,
        body.quoteSourcePost,
        body.quoteMyTake,
        body.transcriptText,
        body.audienceScene,
      ]
        .filter(Boolean)
        .join("\n");

      const routed = selectRoutedKnowledge(kb, body.routeId || "attention", queryText, {
        maxTechniques: mode === "article" ? 8 : 6,
      });
      const memory = store.getCharacterMemory(character.id, mode, ctx.ownerToken, ctx.publicMode, queryText);
      const recentGenerations = (store.getSummary(ctx.ownerToken, ctx.publicMode, activeGroupId).generations || [])
        .filter((g) => g.characterId === character.id && g.mode !== "article")
        .slice(0, 5)
        .flatMap((g) =>
          Array.isArray(g.result?.drafts) && g.result.drafts.length
            ? g.result.drafts.slice(0, 2).map((d) => String(d?.content || "").slice(0, 520))
            : [String(g.result?.mainDraft || "").slice(0, 520)]
        )
        .filter(Boolean)
        .slice(0, 8);

      // Obsidian Vault ナレッジベース参照（型1本 × 方向性最大3件を分離注入）
      let vaultKbSection = "";
      let usedVaultKnowledge = [];
      if (!ctx.publicMode) {
        const kbOpts = body.vaultKbOptions && typeof body.vaultKbOptions === "object" ? body.vaultKbOptions : {};
        if (kbOpts.enabled !== false) {
          const kbSel = selectVaultKbForGeneration(store.listVaultKbIndex({}), {
            enabled: true,
            mode,
            subType: body.subType || "",
            theme: queryText,
            patternKbId: String(kbOpts.patternKbId || "").trim(),
            directionKbIds: Array.isArray(kbOpts.directionKbIds) ? kbOpts.directionKbIds : [],
            filterType: String(kbOpts.filterType || "").trim(),
            filterTags: kbOpts.filterTags || [],
          });
          let hydratedPattern = kbSel.patternItem;
          if (hydratedPattern) {
            hydratedPattern = (await store.getVaultKbItemWithMarkdown(hydratedPattern.id)) || hydratedPattern;
          }
          vaultKbSection = buildVaultKbPromptSection({
            patternItem: hydratedPattern,
            directionItems: kbSel.directionItems,
          });
          usedVaultKnowledge = kbSel.usedVaultKnowledge;
        }
      }

      const promptBundle = buildGenerationPrompt({
        mode,
        character,
        memory,
        routed,
        sharedPatterns: scopedPatterns,
        selectedPatterns,
        groupAssets,
        activeGroupName: activeGroup?.name || "",
        recentGenerations,
        vaultKbSection,
        input: { ...body, hasAudioAttachment: Boolean(body.audioDataUrl) },
      });

      const isThreadReq = mode !== "article" && mode !== "quote" && body.subType === "スレッド";
      const meta = {
        mode,
        characterId: character.id,
        characterName: character.name,
        routeId: routed.route.id,
        routeGoal: routed.route.goal,
        batchCount:
          mode === "article"
            ? 1
            : isThreadReq
              ? Math.min(15, Math.max(2, Number(body.threadCount) || 5))
              : Math.min(5, Math.max(1, Number(body.batchCount) || 1)),
        selectedPatternTitles: selectedPatterns.map((p) => p.firstLine || p.title),
        usedVaultKnowledge,
        memoryUsed: {
          buzzPosts: memory.buzzPosts.length,
          flopPosts: memory.flopPosts.length,
          revisions: memory.revisions.length,
        },
      };

      if (pathname === "/api/preview-prompt") {
        if (ctx.publicMode) {
          return sendJson(res, 403, { error: "プロンプト構造の閲覧は管理者のみ許可されています。" });
        }
        return sendJson(res, 200, {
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
        if (!match) {
          return sendJson(res, 400, { error: "音声データの形式が不正です。" });
        }
        audioMimeType = match[1].trim();
        audioBase64 = match[2].replace(/\s+/g, "");
      }

      const referenceImages = Array.isArray(body.referenceImageDataUrls)
        ? body.referenceImageDataUrls.map(parseImageDataUrl).filter(Boolean).slice(0, 3)
        : [];

      const wantLiveNdjson = req.headers["x-stream-progress"] === "1";
      if (wantLiveNdjson) {
        res.writeHead(200, {
          "Content-Type": "application/x-ndjson; charset=utf-8",
          "Cache-Control": "no-store",
          "X-Accel-Buffering": "no",
        });
        res.write(`${JSON.stringify({ __progress: true, chars: 0, thoughtChars: 0, phase: "routing" })}\n`);
      }

      let aiRes;
      try {
        aiRes = await callGemini({
          systemInstruction: promptBundle.systemInstruction,
          userPrompt: promptBundle.userPrompt,
          audioBase64,
          audioMimeType,
          referenceImages,
          model: body.geminiModel || null,
          apiKey: ctx.userGeminiKey,
          apiKeys: ctx.userApiKeys,
          allowServerFallback: ctx.allowServerFallback,
          onProgress: wantLiveNdjson
            ? (info) => {
                try {
                  res.write(`${JSON.stringify({ __progress: true, ...info })}\n`);
                } catch {}
              }
            : null,
        });
      } catch (err) {
        if (wantLiveNdjson) {
          res.end(`${JSON.stringify({ __streamError: err?.message || "AI生成エラー", status: 500 })}\n`);
          return;
        }
        throw err;
      }
      hydrateGenerationResult(aiRes.parsed, mode);

      const rawExtracted = [];
      if (Array.isArray(aiRes.parsed?.extractedPatterns)) {
        rawExtracted.push(...aiRes.parsed.extractedPatterns);
      } else if (aiRes.parsed?.extractedPattern) {
        rawExtracted.push(aiRes.parsed.extractedPattern);
      }

      const generatedBodies =
        mode === "article"
          ? [aiRes.parsed?.articleMarkdown || aiRes.parsed?.mainDraft || ""]
          : Array.isArray(aiRes.parsed?.drafts) && aiRes.parsed.drafts.length
            ? aiRes.parsed.drafts.map((d) => d.content || "").filter(Boolean)
            : [aiRes.parsed?.mainDraft || ""].filter(Boolean);

      const shouldAutoIngestPattern =
        (mode === "remodel" && Boolean(String(body.referencePost || "").trim())) ||
        (mode === "article" && Boolean(String(body.referenceArticle || "").trim()));
      const ingested = await store.ingestExtractedPatterns(shouldAutoIngestPattern ? rawExtracted : [], {
        ownerToken: ctx.ownerToken,
        groupId: activeGroupId,
        targetType: mode === "article" ? "article" : "post",
        routeId: routed.route.id,
        selectedPatternIds,
        generatedDrafts: shouldAutoIngestPattern ? generatedBodies : [],
        sourceNote: `${character.name}の${mode === "article" ? "記事" : mode === "quote" ? "引用RP" : "ポスト"}生成時に自動保存`,
      });

      const extractedAssets = extractAssetsFromGeneration({
        parsed: aiRes.parsed,
        routed,
        mode,
        character,
        authorName: ctx.authUser?.name || character.name,
        sourceTitle: queryText.slice(0, 60),
      });
      if (mode === "quote" && body.quoteSourceHandle && String(body.quoteSourceHandle).trim()) {
        extractedAssets.push({
          kind: "watch_account",
          text: String(body.quoteSourceHandle).trim(),
          category: "引用元アカウント",
          why: String(body.quoteAngle || "引用ポスト元").trim(),
          authorName: ctx.authUser?.name || character.name,
          sourceMode: "quote",
        });
      }
      const assetIngest = await store.ingestKnowledgeAssets(extractedAssets, {
        ownerToken: ctx.ownerToken,
        publicMode: ctx.publicMode,
        groupId: activeGroupId,
        authorName: ctx.authUser?.name || character.name,
      });

      const savedInputs = {
        draft: body.draft || "",
        topic: body.topic || "",
        newTopic: body.newTopic || "",
        referencePost: body.referencePost || "",
        referenceArticle: body.referenceArticle || "",
        quoteSourceUrl: body.quoteSourceUrl || "",
        quoteSourceHandle: body.quoteSourceHandle || "",
        quoteSourcePost: body.quoteSourcePost || "",
        quoteAngle: body.quoteAngle || "",
        quoteMyTake: body.quoteMyTake || "",
        audienceScene: body.audienceScene || "",
        cta: body.cta || "",
        constraints: body.constraints || "",
        extraFacts: body.extraFacts || "",
        imageCount: body.imageCount || 3,
        includeDerivativePosts: body.includeDerivativePosts !== false,
        threadCount: Number(body.threadCount) || 5,
      };

      const defaultSubType =
        mode === "article" ? "𝕏記事" : mode === "quote" ? "引用リポスト" : "短文ポスト";

      const genVisibility = body.visibility === "private" ? "private" : "group";
      const genAuthorName = store.resolveMemberDisplayName(
        ctx.ownerToken,
        ctx.publicMode,
        activeGroupId,
        ctx.authUser?.name || character.name
      );

      const generation = await store.addGeneration({
        ownerToken: ctx.publicMode ? ctx.ownerToken : "local",
        groupId: activeGroupId,
        visibility: genVisibility,
        authorName: genAuthorName,
        mode,
        mediaType: mode === "article" ? "article" : "post",
        subType: String(body.subType || defaultSubType),
        characterId: character.id,
        characterName: character.name,
        routeId: routed.route.id,
        model: aiRes.model,
        inputSummary: queryText.slice(0, 140) || (audioBase64 ? "音声からの作成" : mode),
        inputs: savedInputs,
        result: aiRes.parsed,
        usage: aiRes.usage || null,
        autoSavedPatterns: ingested.created.map((p) => p.firstLine || p.title),
        usedVaultKnowledge,
        images: [],
      });

      const updatedSummary = store.getSummary(ctx.ownerToken, ctx.publicMode, activeGroupId);
      const decoratedGen = updatedSummary.generations.find((g) => g.id === generation.id) || generation;

      const finalGenPayload = {
        generation: decoratedGen,
        meta,
        usedVaultKnowledge,
        autoSavedPatterns: ingested.created,
        updatedPatternsCount: ingested.updated.length,
        autoSavedAssets: assetIngest.created.length + assetIngest.updated.length,
        knowledgeAssets: updatedSummary.knowledgeAssets,
        dailySummary: updatedSummary.dailySummary,
        sharedPatterns: updatedSummary.sharedPatterns,
        generations: updatedSummary.generations,
        model: aiRes.model,
        usage: aiRes.usage,
      };
      await recordLocalTrialTelemetry(ctx, url, {
        action: `gen_${mode}`,
        detail: String(body.subType || defaultSubType),
      });
      if (wantLiveNdjson) {
        res.end(`${JSON.stringify({ __final: true, data: finalGenPayload })}\n`);
        return;
      }
      return sendJson(res, 200, finalGenPayload);
    }

    if (req.method === "POST" && pathname === "/api/transcribe") {
      const body = await readJsonBody(req);
      const rawUrl = String(body.audioDataUrl || "").trim();
      const match = /^data:([^;,]+)(?:;[^,]*)?;base64,([\s\S]+)$/i.exec(rawUrl);
      if (!match) return sendJson(res, 400, { error: "音声データの形式が不正です。" });
      const out = await transcribeAudioVerbatim({
        apiKey: ctx.userGeminiKey,
        apiKeys: ctx.userApiKeys,
        allowServerFallback: ctx.allowServerFallback,
        audioMimeType: match[1].trim(),
        audioBase64: match[2].replace(/\s+/g, ""),
        model: body.geminiModel || null,
      });
      return sendJson(res, 200, { transcript: out.transcript, model: out.model });
    }

    // Obsidian Vault ナレッジベース連携 API
    if (pathname.startsWith("/api/vault-kb")) {
      if (ctx.publicMode) {
        return sendJson(res, 403, { error: "ナレッジベース管理はローカルまたは管理者アカウント限定です。" });
      }

      const buildKbListPayload = () => {
        const all = store.listVaultKbIndex({});
        const tagCounts = new Map();
        for (const it of all) {
          for (const t of it.tags || []) {
            tagCounts.set(t, (tagCounts.get(t) || 0) + 1);
          }
        }
        const allTags = [...tagCounts.entries()]
          .sort((a, b) => b[1] - a[1])
          .map(([tag, count]) => ({ tag, count }));
        const items = store.listVaultKbIndex({
          type: url.searchParams.get("type") || "all",
          status: url.searchParams.get("status") || "all",
          platform: url.searchParams.get("platform") || "all",
          member: url.searchParams.get("member") || "all",
          visibility: url.searchParams.get("visibility") || "all",
          tag: url.searchParams.get("tag") || "",
          q: url.searchParams.get("q") || "",
          minLikes: url.searchParams.get("minLikes") || 0,
          minViews: url.searchParams.get("minViews") || 0,
          minBookmarks: url.searchParams.get("minBookmarks") || 0,
          minSaveRate: url.searchParams.get("minSaveRate") || 0,
          sort: url.searchParams.get("sort") || "newest",
        });
        return {
          config: {
            rootPath: store.getVaultKbRoot(),
            defaultRootPath: DEFAULT_VAULT_KB_ROOT,
            types: VAULT_KB_TYPES,
            totalCount: all.length,
            verifiedCount: all.filter((x) => x.status === "verified").length,
            draftCount: all.filter((x) => x.status === "draft").length,
            localFsAvailable: true,
          },
          allTags,
          items,
        };
      };

      if (req.method === "GET" && pathname === "/api/vault-kb/config") {
        return sendJson(res, 200, buildKbListPayload().config);
      }

      if (req.method === "POST" && pathname === "/api/vault-kb/config") {
        const body = await readJsonBody(req);
        const rootPath = await store.setVaultKbRoot(body.rootPath || DEFAULT_VAULT_KB_ROOT);
        return sendJson(res, 200, { ok: true, rootPath, ...buildKbListPayload() });
      }

      if (req.method === "POST" && pathname === "/api/vault-kb/rescan") {
        await store.rescanVaultKbIndex();
        return sendJson(res, 200, { ok: true, ...buildKbListPayload() });
      }

      if (req.method === "GET" && pathname === "/api/vault-kb") {
        if (url.searchParams.get("rescan") === "1") {
          await store.rescanVaultKbIndex();
        }
        return sendJson(res, 200, buildKbListPayload());
      }

      if (req.method === "POST" && pathname === "/api/vault-kb/ingest-url") {
        const body = await readJsonBody(req);
        const rawUrl = String(body.url || "").trim();
        if (!rawUrl) return sendJson(res, 400, { error: "取り込むXのURLを入力してください。" });
        const xaiKey = resolveXaiKey(ctx.userXaiKey, ctx.allowServerFallback);
        const fetched = await fetchXPostOembedCore(rawUrl, {
          xaiApiKey: xaiKey,
          includeThread: true,
          maxThreadItems: 15,
        });
        if (!fetched?.ok || !fetched.text) {
          return sendJson(res, 400, { error: "X投稿の本文を取得できませんでした。公開投稿のURLかご確認ください。" });
        }

        const fullRawText =
          Array.isArray(fetched.threadItems) && fetched.threadItems.length > 1
            ? fetched.threadItems.map((t, i) => (fetched.threadItems.length > 1 ? `[${i + 1}/${fetched.threadItems.length}]\n${t.text}` : t.text)).join("\n\n---\n\n")
            : fetched.text;

        const suggestedType = body.customType || inferVaultKbType({
          text: fullRawText,
          isArticle: Boolean(fetched.isArticle),
          threadCount: fetched.threadItems?.length || 1,
        });

        const aiDraft = await draftVaultKbAnalysisWithGemini({
          apiKey: ctx.userGeminiKey,
          apiKeys: ctx.userApiKeys,
          allowServerFallback: ctx.allowServerFallback,
          rawText: fullRawText,
          author: fetched.handle || fetched.authorName || "",
          platform: "X",
          metrics: {
            views: fetched.views || 0,
            likes: fetched.likes || 0,
            bookmarks: fetched.bookmarks || 0,
            retweets: fetched.retweets || 0,
          },
          suggestedType,
          articleTitle: fetched.articleTitle || "",
          model: body.geminiModel || null,
        });

        const saved = await store.saveVaultKbItem({
          title: aiDraft.title,
          type: body.customType || aiDraft.type || suggestedType,
          status: "draft",
          sourceUrl: fetched.url || rawUrl,
          author: fetched.handle || fetched.authorName || "",
          platform: "X",
          views: fetched.views || 0,
          likes: fetched.likes || 0,
          bookmarks: fetched.bookmarks || 0,
          retweets: fetched.retweets || 0,
          collectedAt: getJstDateKey(),
          tags: Array.isArray(body.customTags) && body.customTags.length ? body.customTags : aiDraft.tags,
          rawSource: fullRawText,
          verbalization: aiDraft.verbalization,
          porting: aiDraft.porting,
        });

        return sendJson(res, 201, {
          ok: true,
          item: saved,
          fetchedMetrics: {
            views: fetched.views || 0,
            likes: fetched.likes || 0,
            bookmarks: fetched.bookmarks || 0,
            retweets: fetched.retweets || 0,
            threadCount: fetched.threadItems?.length || 1,
            isArticle: Boolean(fetched.isArticle),
          },
          ...buildKbListPayload(),
        });
      }

      if (req.method === "POST" && pathname === "/api/vault-kb") {
        const body = await readJsonBody(req);
        const check = detectPromptExtractionAttempt([body.title, body.rawSource, body.verbalization, body.porting]);
        if (check.blocked) return sendJson(res, 400, { error: check.reason });
        const saved = await store.saveVaultKbItem({
          ...body,
          status: body.status === "verified" ? "verified" : "draft",
        });
        return sendJson(res, 201, { ok: true, item: saved, ...buildKbListPayload() });
      }

      if (pathname.startsWith("/api/vault-kb/")) {
        const itemId = decodeURIComponent(pathname.slice("/api/vault-kb/".length));
        if (req.method === "GET") {
          const item = await store.getVaultKbItemWithMarkdown(itemId);
          if (!item) return sendJson(res, 404, { error: "対象のナレッジが見つかりません。" });
          return sendJson(res, 200, { item });
        }
        if (req.method === "PUT") {
          const body = await readJsonBody(req);
          const check = detectPromptExtractionAttempt([body.title, body.rawSource, body.verbalization, body.porting, body.rawMarkdown]);
          if (check.blocked) return sendJson(res, 400, { error: check.reason });
          const saved = await store.saveVaultKbItem(body, itemId);
          return sendJson(res, 200, { ok: true, item: saved, ...buildKbListPayload() });
        }
        if (req.method === "DELETE") {
          await store.deleteVaultKbItem(itemId);
          return sendJson(res, 200, { ok: true, ...buildKbListPayload() });
        }
      }
    }

    if (req.method === "POST" && pathname === "/api/rewrite-selection") {
      const body = await readJsonBody(req);
      const selectedText = String(body.selectedText || "").trim();
      const instruction = String(body.instruction || "").trim();
      if (ctx.publicMode) {
        const leakCheck = detectPromptExtractionAttempt([selectedText, instruction, body.beforeContext, body.afterContext]);
        if (leakCheck.blocked) return sendJson(res, 400, { error: leakCheck.reason });
      }
      const summary = store.getSummary(ctx.ownerToken, ctx.publicMode, "");
      const character = summary.characters.find((c) => c.id === body.characterId) || summary.characters[0] || {};
      const out = await rewriteSelectionWithGemini({
        character,
        selectedText,
        beforeContext: String(body.beforeContext || ""),
        afterContext: String(body.afterContext || ""),
        instruction,
        count: Number(body.count) || 3,
        model: body.geminiModel || null,
        apiKey: ctx.userGeminiKey,
        apiKeys: ctx.userApiKeys,
        allowServerFallback: ctx.allowServerFallback,
      });
      await recordLocalTrialTelemetry(ctx, url, { action: "rewrite_selection", detail: out.model || "" });
      return sendJson(res, 200, { candidates: out.candidates, model: out.model });
    }

    // リプ・Muse連携用：相手ポストから自然なリプ案を3パターン生成
    if (req.method === "POST" && pathname === "/api/reply/generate") {
      const body = await readJsonBody(req);
      let targetPostText = String(body.targetPostText || "").trim();
      let targetHandle = String(body.targetHandle || "").trim();
      let targetUrl = String(body.targetUrl || "").trim();
      let fetchedTweetId = "";

      if (targetUrl) {
        const parsed = parseXStatusUrl(targetUrl);
        if (parsed?.tweetId) fetchedTweetId = parsed.tweetId;
        if (!targetHandle && parsed?.handle) {
          targetHandle = parsed.handle.startsWith("@") ? parsed.handle : `@${parsed.handle}`;
        }
        if (!targetPostText) {
          const xaiKey = resolveXaiKey(ctx.userXaiKey, ctx.allowServerFallback);
          const fetched = await fetchXPostOembedCore(targetUrl, { xaiApiKey: xaiKey }).catch(() => null);
          if (fetched?.ok && fetched.text) {
            targetPostText = fetched.text;
            if (!targetHandle && fetched.handle) targetHandle = fetched.handle;
            if (!fetchedTweetId && fetched.tweetId) fetchedTweetId = fetched.tweetId;
          }
        }
      }

      if (!targetPostText) {
        return sendJson(res, 400, { error: "リプ先のポスト本文を入力するか、読み取り可能なXポストURLを指定してください。" });
      }
      if (ctx.publicMode) {
        const leakCheck = detectPromptExtractionAttempt([targetPostText, body.myAngle, body.antiCustomNote]);
        if (leakCheck.blocked) return sendJson(res, 400, { error: leakCheck.reason });
      }

      const activeGroupId = store.resolveEffectiveGroupId(body.groupId || requestedGroupId, ctx.ownerToken, ctx.publicMode);
      const summary = store.getSummary(ctx.ownerToken, ctx.publicMode, activeGroupId);
      const character = summary.characters.find((c) => c.id === body.characterId) || summary.characters[0] || {};
      const activeGroup = (summary.groups || []).find((g) => g.id === activeGroupId);

      const out = await generateRepliesWithAi({
        apiKey: ctx.userGeminiKey,
        apiKeys: ctx.userApiKeys,
        allowServerFallback: ctx.allowServerFallback,
        character,
        targetPostText,
        targetHandle,
        myAngle: String(body.myAngle || "").trim(),
        replyStyle: String(body.replyStyle || "balanced").trim(),
        antiLevel: String(body.antiLevel || "off").trim(),
        antiCustomNote: String(body.antiCustomNote || "").trim(),
        groupAssets: summary.knowledgeAssets || [],
        activeGroupName: activeGroup?.name || "",
        model: body.geminiModel || null,
      });

      await recordLocalTrialTelemetry(ctx, url, { action: "reply_muse", detail: "single" });
      return sendJson(res, 200, {
        ...out,
        targetPostText,
        targetHandle,
        targetUrl,
        tweetId: fetchedTweetId,
      });
    }

    // リプ・Muse巡回：アカウント一覧・キーワード・複数URLからリプ候補ポストを一括収集
    if (req.method === "POST" && pathname === "/api/reply/discover") {
      const body = await readJsonBody(req);
      const xaiKey = resolveXaiKey(ctx.userXaiKey, ctx.allowServerFallback);
      const out = await discoverReplyCandidatesCore({
        xaiApiKey: xaiKey,
        handles: Array.isArray(body.handles) ? body.handles : [],
        urls: Array.isArray(body.urls) ? body.urls : [],
        listUrls: Array.isArray(body.listUrls) ? body.listUrls : [],
        keywords: String(body.keywords || "").trim(),
        excludeTweetIds: Array.isArray(body.excludeTweetIds) ? body.excludeTweetIds : [],
        maxItems: Number(body.maxItems) || 12,
      });
      return sendJson(res, 200, out);
    }

    // リプ・Museキュー：収集済みポスト群に対して一括で自然なリプ案を生成
    if (req.method === "POST" && pathname === "/api/reply/batch-generate") {
      const body = await readJsonBody(req);
      const posts = Array.isArray(body.posts) ? body.posts.slice(0, 10) : [];
      if (!posts.length) return sendJson(res, 400, { error: "リプ案を作成する対象ポストがありません。" });
      if (ctx.publicMode) {
        const leakCheck = detectPromptExtractionAttempt([
          ...posts.map((p) => p?.text || ""),
          body.antiCustomNote,
        ]);
        if (leakCheck.blocked) return sendJson(res, 400, { error: leakCheck.reason });
      }
      const activeGroupId = store.resolveEffectiveGroupId(body.groupId || requestedGroupId, ctx.ownerToken, ctx.publicMode);
      const summary = store.getSummary(ctx.ownerToken, ctx.publicMode, activeGroupId);
      const character = summary.characters.find((c) => c.id === body.characterId) || summary.characters[0] || {};
      const activeGroup = (summary.groups || []).find((g) => g.id === activeGroupId);
      const out = await generateRepliesBatchWithAi({
        apiKey: ctx.userGeminiKey,
        apiKeys: ctx.userApiKeys,
        allowServerFallback: ctx.allowServerFallback,
        character,
        posts,
        replyStyle: String(body.replyStyle || "balanced").trim(),
        antiLevel: String(body.antiLevel || "off").trim(),
        antiCustomNote: String(body.antiCustomNote || "").trim(),
        groupAssets: summary.knowledgeAssets || [],
        activeGroupName: activeGroup?.name || "",
        model: body.geminiModel || null,
      });
      await recordLocalTrialTelemetry(ctx, url, { action: "reply_muse", detail: `batch:${posts.length}` });
      return sendJson(res, 200, out);
    }

    // Gemini 4 Live / Live Translate セッション（Ephemeral Token 発行）
    if (req.method === "POST" && pathname === "/api/live/session") {
      const body = await readJsonBody(req);
      if (ctx.publicMode) {
        const leakCheck = detectPromptExtractionAttempt([body.draftContext, body.customInstruction]);
        if (leakCheck.blocked) return sendJson(res, 400, { error: leakCheck.reason });
      }
      const activeGroupId = store.resolveEffectiveGroupId(body.groupId || requestedGroupId, ctx.ownerToken, ctx.publicMode);
      const summary = store.getSummary(ctx.ownerToken, ctx.publicMode, activeGroupId);
      const character = summary.characters.find((c) => c.id === body.characterId) || summary.characters[0] || {};
      const out = await issueGeminiLiveSession({
        userGeminiKey: ctx.userGeminiKey,
        apiKeys: ctx.userApiKeys,
        allowServerFallback: ctx.allowServerFallback,
        mode: String(body.mode || "live").trim(),
        character,
        draftContext: String(body.draftContext || "").trim(),
        targetLanguageCode: String(body.targetLanguageCode || "en").trim(),
        echoTargetLanguage: Boolean(body.echoTargetLanguage),
        voiceName: String(body.voiceName || "").trim(),
        thinkingLevel: String(body.thinkingLevel || "MINIMAL").trim(),
        enableGoogleSearch: body.enableGoogleSearch !== false,
        customInstruction: String(body.customInstruction || "").trim(),
        isTrial: false,
      });
      await recordLocalTrialTelemetry(ctx, url, { action: "live_audio", detail: out.mode || "live" });
      return sendJson(res, 200, out);
    }

    // 1ネタ → X本投稿・リプ欄誘導・Threads会話調の一括横展開
    if (req.method === "POST" && pathname === "/api/expand/crosspost") {
      const body = await readJsonBody(req);
      if (ctx.publicMode) {
        const leakCheck = detectPromptExtractionAttempt([body.sourceText, body.offerLabel, body.offerUrl]);
        if (leakCheck.blocked) return sendJson(res, 400, { error: leakCheck.reason });
      }
      const activeGroupId = store.resolveEffectiveGroupId(body.groupId || requestedGroupId, ctx.ownerToken, ctx.publicMode);
      const summary = store.getSummary(ctx.ownerToken, ctx.publicMode, activeGroupId);
      const character = summary.characters.find((c) => c.id === body.characterId) || summary.characters[0] || {};
      const out = await expandCrossPlatformWithAi({
        apiKey: ctx.userGeminiKey,
        apiKeys: ctx.userApiKeys,
        allowServerFallback: ctx.allowServerFallback,
        character,
        sourceText: String(body.sourceText || "").trim(),
        offerUrl: String(body.offerUrl || "").trim(),
        offerLabel: String(body.offerLabel || "").trim(),
        model: body.geminiModel || null,
      });
      await recordLocalTrialTelemetry(ctx, url, { action: "expand_crosspost", detail: out.model || "" });
      return sendJson(res, 200, out);
    }

    // オプチャ誘導 ＆ 一気通貫ファネル文章生成
    if (req.method === "POST" && pathname === "/api/funnel/generate") {
      const body = await readJsonBody(req);
      const productOrTheme = String(body.productOrTheme || "").trim();
      if (!productOrTheme) {
        return sendJson(res, 400, { error: "オプチャのテーマ・企画名・商品・発信ネタを入力してください。" });
      }
      if (ctx.publicMode) {
        const leakCheck = detectPromptExtractionAttempt([
          productOrTheme,
          body.targetPain,
          body.benefitGiveaway,
          body.inviteUrl,
          body.urgencyNote,
          body.funnelToneAngle,
        ]);
        if (leakCheck.blocked) return sendJson(res, 400, { error: leakCheck.reason });
      }

      const activeGroupId = store.resolveEffectiveGroupId(body.groupId || requestedGroupId, ctx.ownerToken, ctx.publicMode);
      const summary = store.getSummary(ctx.ownerToken, ctx.publicMode, activeGroupId);
      const character =
        (body.characterId ? store.getCharacter(body.characterId, ctx.ownerToken, ctx.publicMode) : null) ||
        summary.characters.find((c) => c.id === body.characterId) ||
        summary.characters[0] ||
        {};
      const activeGroup = (summary.groups || []).find((g) => g.id === activeGroupId) || null;

      const out = await generateFunnelCopy({
        apiKey: ctx.userGeminiKey,
        apiKeys: ctx.userApiKeys,
        allowServerFallback: ctx.allowServerFallback,
        character,
        revisions: summary.revisions || [],
        groupAssets: summary.knowledgeAssets || [],
        activeGroupName: activeGroup?.name || "",
        packType: String(body.packType || "openchat").trim(),
        productOrTheme,
        targetPain: String(body.targetPain || "").trim(),
        benefitGiveaway: String(body.benefitGiveaway || "").trim(),
        inviteUrl: String(body.inviteUrl || "").trim(),
        urgencyNote: String(body.urgencyNote || "").trim(),
        funnelToneAngle: String(body.funnelToneAngle || "おまかせ").trim(),
        model: body.geminiModel || null,
      });

      const genVisibility = body.visibility === "private" ? "private" : "group";
      const genAuthorName = store.resolveMemberDisplayName(
        ctx.ownerToken,
        ctx.publicMode,
        activeGroupId,
        ctx.authUser?.name || character.name || "発信者"
      );

      const generation = await store.addGeneration({
        ownerToken: ctx.publicMode ? ctx.ownerToken : "local",
        groupId: activeGroupId,
        visibility: genVisibility,
        authorName: genAuthorName,
        mode: "funnel",
        mediaType: "post",
        subType: out.subType,
        characterId: character.id || String(body.characterId || ""),
        characterName: character.name || "発信者",
        routeId: "launch",
        model: out.model,
        inputSummary: productOrTheme.slice(0, 140),
        inputs: {
          packType: out.packType,
          productOrTheme,
          targetPain: String(body.targetPain || "").trim(),
          benefitGiveaway: String(body.benefitGiveaway || "").trim(),
          inviteUrl: String(body.inviteUrl || "").trim(),
          urgencyNote: String(body.urgencyNote || "").trim(),
          funnelToneAngle: String(body.funnelToneAngle || "おまかせ").trim(),
        },
        result: out.resultPayload,
        usage: out.usage || null,
        images: [],
      });

      const updatedSummary = store.getSummary(ctx.ownerToken, ctx.publicMode, activeGroupId);
      const decoratedGen = updatedSummary.generations.find((g) => g.id === generation.id) || generation;

      await recordLocalTrialTelemetry(ctx, url, { action: "gen_funnel", detail: out.packType });
      return sendJson(res, 200, {
        ok: true,
        packType: out.packType,
        summaryTitle: out.summaryTitle,
        funnelStrategyNote: out.funnelStrategyNote,
        items: out.items,
        model: out.model,
        generation: decoratedGen,
        generations: updatedSummary.generations,
      });
    }

    if (req.method === "GET" && pathname === "/api/usage/daily") {
      const summary = store.getSummary(ctx.ownerToken, ctx.publicMode, "");
      const dayMap = new Map();
      for (let i = 0; i < 14; i += 1) {
        const dk = new Date(Date.now() - i * 86400000 + 9 * 3600 * 1000).toISOString().slice(0, 10);
        dayMap.set(dk, { dateKey: dk, selfJpy: 0, trialJpy: 0, totalJpy: 0, postCalls: 0, rewriteCalls: 0, articleCalls: 0, dmCalls: 0, imageCount: 0 });
      }
      for (const g of summary.generations || []) {
        const dk = new Date((Date.parse(g.createdAt) || Date.now()) + 9 * 3600 * 1000).toISOString().slice(0, 10);
        if (!dayMap.has(dk)) {
          dayMap.set(dk, { dateKey: dk, selfJpy: 0, trialJpy: 0, totalJpy: 0, postCalls: 0, rewriteCalls: 0, articleCalls: 0, dmCalls: 0, imageCount: 0 });
        }
        const d = dayMap.get(dk);
        const u = g.usage || {};
        const jpy = estimateCallCostJpy({
          model: g.model || "gemini-2.5-pro",
          inTokens: Number(u.promptTokenCount || 2600),
          outTokens: Number(u.candidatesTokenCount || (g.mode === "article" ? 3200 : 750)),
          imageCount: Array.isArray(g.images) ? g.images.length : 0,
        });
        d.selfJpy += jpy;
        d.totalJpy += jpy;
        d.imageCount += Array.isArray(g.images) ? g.images.length : 0;
        if (g.mode === "article") d.articleCalls += 1;
        else d.postCalls += 1;
      }
      const days = [...dayMap.values()]
        .map((d) => ({ ...d, selfJpy: Math.round(d.selfJpy * 10) / 10, totalJpy: Math.round(d.totalJpy * 10) / 10 }))
        .sort((a, b) => (a.dateKey < b.dateKey ? 1 : -1));
      const todayKey = getJstDateKey();
      return sendJson(res, 200, {
        todayKey,
        todayJpy: Math.round(dayMap.get(todayKey)?.totalJpy || 0),
        monthJpy: Math.round(days.filter((d) => d.dateKey.startsWith(todayKey.slice(0, 7))).reduce((s, d) => s + d.totalJpy, 0)),
        totalJpy: Math.round(days.reduce((s, d) => s + d.totalJpy, 0)),
        days,
      });
    }

    // 既存データ・編集中原稿の「国語表現面×バズ面」2軸AI分析＆自動保存
    if (req.method === "POST" && pathname === "/api/analyze-two-axis") {
      const body = await readJsonBody(req);
      const activeGroupId = store.resolveEffectiveGroupId(body.groupId || requestedGroupId, ctx.ownerToken, ctx.publicMode);
      const targetKind = String(body.targetKind || "").trim();
      const targetId = String(body.targetId || "").trim();
      let text = String(body.text || "").trim();
      let title = String(body.title || "").trim();
      let mediaType = body.mediaType === "article" ? "article" : "post";
      let metrics = body.metrics && typeof body.metrics === "object" ? body.metrics : null;

      if (!text && targetKind && targetId) {
        const summary = store.getSummary(ctx.ownerToken, ctx.publicMode, activeGroupId);
        if (targetKind === "post") {
          const hit = (summary.posts || []).find((p) => p.id === targetId);
          if (hit) {
            text = hit.content || "";
            title = hit.title || "";
            mediaType = hit.mediaType || "post";
            metrics = { impressions: hit.impressions, likes: hit.likes, bookmarks: hit.bookmarks };
          }
        } else if (targetKind === "generation") {
          const hit = (summary.generations || []).find((g) => g.id === targetId);
          if (hit) {
            text = hit.result?.articleMarkdown || hit.result?.mainDraft || hit.result?.drafts?.[0]?.content || "";
            mediaType = hit.mode === "article" ? "article" : "post";
          }
        } else if (targetKind === "corpus") {
          const hit = store.getAllScopedCorpusItems({ ownerToken: ctx.ownerToken, publicMode: ctx.publicMode, activeGroupId }).find((c) => c.id === targetId);
          if (hit) {
            text = hit.originalText || "";
            title = hit.title || "";
            mediaType = hit.contentType === "article" ? "article" : "post";
            metrics = hit.metrics || null;
          }
        } else if (targetKind === "pattern") {
          const hit = (summary.sharedPatterns || []).find((p) => p.id === targetId);
          if (hit) {
            text = hit.samplePost || hit.template || "";
            title = hit.title || hit.firstLine || "";
            mediaType = hit.targetType === "article" ? "article" : "post";
          }
        }
      }

      if (!text) return sendJson(res, 400, { error: "分析対象の本文が見つかりません。" });
      if (ctx.publicMode) {
        const leakCheck = detectPromptExtractionAttempt([text, title]);
        if (leakCheck.blocked) return sendJson(res, 400, { error: leakCheck.reason });
      }

      const out = await analyzeTwoAxisWithAi({
        apiKey: ctx.userGeminiKey,
        apiKeys: ctx.userApiKeys,
        allowServerFallback: ctx.allowServerFallback,
        text,
        mediaType,
        title,
        metrics,
        model: body.geminiModel || null,
      });

      if (targetKind && targetId) {
        await store.saveTwoAxisAnalysis({
          targetKind,
          targetId,
          twoAxisAnalysis: out.twoAxisAnalysis,
          ownerToken: ctx.ownerToken,
          publicMode: ctx.publicMode,
          activeGroupId,
        });
      }

      const summary = store.getSummary(ctx.ownerToken, ctx.publicMode, activeGroupId);
      return sendJson(res, 200, {
        ok: true,
        twoAxisAnalysis: out.twoAxisAnalysis,
        model: out.model,
        posts: summary.posts,
        generations: summary.generations,
        sharedPatterns: summary.sharedPatterns,
      });
    }

    // 記事用画像生成・サムネイル一発生成（note 1280×670 / キャラ登場スタイル / 文字調整対応）
    if (req.method === "POST" && pathname === "/api/images/generate") {
      const body = await readJsonBody(req);
      const character = body.characterId ? store.getCharacter(body.characterId, ctx.ownerToken, ctx.publicMode) : null;
      const size = String(body.size || "9:16").trim();
      const fontPreset = String(body.fontPreset || "").trim();
      const fontCustom = String(body.fontCustom || "").trim();
      const charStyle = String(body.charStyle || "").trim();
      const charVisualNote = String(body.charVisualNote || character?.characterVisualNote || "").trim();
      const thumbMainText = String(body.thumbMainText || "").trim();
      const thumbSubText = String(body.thumbSubText || "").trim();
      const thumbTextNote = String(body.thumbTextNote || "").trim();

      let prompt = String(body.prompt || "").trim();
      if (!prompt || body.quickThumbnail === true) {
        const sourceText = String(body.text || body.topic || thumbMainText || "").trim();
        prompt = buildQuickThumbnailPromptCore({
          text: sourceText,
          title: String(body.title || "").trim(),
          size,
          fontPreset: fontPreset || "bold_gothic",
          fontCustom,
          charStyle: charStyle || "none",
          charVisualNote,
          thumbMainText,
          thumbSubText,
          thumbTextNote,
          character,
        });
      }
      if (!prompt) return sendJson(res, 400, { error: "画像プロンプトまたはサムネイル文字を入力してください。" });

      const referenceImages = Array.isArray(body.referenceImageDataUrls)
        ? body.referenceImageDataUrls.map(parseImageDataUrl).filter(Boolean).slice(0, 2)
        : [];
      const rawCharImgUrl = String(body.charImageDataUrl || (charStyle && charStyle !== "none" ? character?.avatarDataUrl || "" : "")).trim();
      const charImageRef = rawCharImgUrl ? parseImageDataUrl(rawCharImgUrl) : null;
      const regenInstruction = String(body.regenInstruction || "").trim();

      const image = await generateArticleImage({
        provider: body.provider || null,
        prompt,
        regenInstruction,
        referenceImages,
        charImageRef,
        size,
        fontPreset,
        fontCustom,
        charStyle,
        charVisualNote,
        thumbMainText,
        thumbSubText,
        thumbTextNote,
        quality: body.quality || "medium",
        model: body.imageModel || body.openaiImageModel || null,
        generatedDir: ctx.publicMode ? null : store.generatedDir,
        geminiApiKey: ctx.userGeminiKey,
        openaiApiKey: ctx.userOpenaiKey,
        allowServerFallback: ctx.allowServerFallback,
      });

      const enriched = {
        ...image,
        size,
        slot: body.slot || "IMAGE_1",
        role: body.role || "サムネイル",
        fontPreset,
        fontCustom,
        charStyle,
        thumbMainText,
        thumbSubText,
        prompt,
        regenInstruction,
      };

      const activeGroupId = store.resolveEffectiveGroupId(body.groupId || requestedGroupId, ctx.ownerToken, ctx.publicMode);
      if (body.generationId) {
        await store.attachGeneratedImage(body.generationId, enriched);
      }

      return sendJson(res, 201, {
        image: enriched,
        generations: store.getSummary(ctx.ownerToken, ctx.publicMode, activeGroupId).generations,
      });
    }

    // ==================== 素材データベース API (/api/corpus*) ====================
    if (req.method === "GET" && pathname === "/api/corpus") {
      const activeGroupId = store.resolveEffectiveGroupId(
        url.searchParams.get("groupId") || requestedGroupId,
        ctx.ownerToken,
        ctx.publicMode
      );
      const out = store.queryCorpusItems({
        ownerToken: ctx.ownerToken,
        publicMode: ctx.publicMode,
        activeGroupId,
        q: url.searchParams.get("q") || "",
        type: url.searchParams.get("type") || "all",
        funnel: url.searchParams.get("funnel") || "all",
        member: url.searchParams.get("member") || "all",
        visibility: url.searchParams.get("visibility") || "all",
        hasDerivatives: url.searchParams.get("hasDerivatives") === "1",
        limit: Number(url.searchParams.get("limit") || 120),
        offset: Number(url.searchParams.get("offset") || 0),
      });
      return sendJson(res, 200, out);
    }

    if (req.method === "POST" && pathname === "/api/corpus/import") {
      const body = await readJsonBody(req);
      const activeGroupId = store.resolveEffectiveGroupId(body.groupId || requestedGroupId, ctx.ownerToken, ctx.publicMode);
      let rawItems = Array.isArray(body.items) ? body.items : [];
      if (!rawItems.length && Array.isArray(body.markdownFiles) && body.markdownFiles.length) {
        rawItems = parseMarkdownBatchToCorpusItems(body.markdownFiles, {
          ownerToken: ctx.ownerToken,
          groupId: activeGroupId,
          defaultContentType: body.defaultContentType || "",
          defaultFunnelFit: body.defaultFunnelFit || "",
          extraTags: body.extraTags || "",
        });
      }
      if (!rawItems.length) {
        return sendJson(res, 400, { error: "取り込む素材データが見つかりませんでした。" });
      }
      const resImport = await store.importCorpusItems(rawItems.slice(0, 600), {
        ownerToken: ctx.ownerToken,
        publicMode: ctx.publicMode,
        activeGroupId,
      });
      return sendJson(res, 201, { ok: true, ...resImport });
    }

    if (req.method === "POST" && pathname === "/api/corpus") {
      const body = await readJsonBody(req);
      if (!String(body.originalText || "").trim()) {
        return sendJson(res, 400, { error: "原文を入力してください。" });
      }
      const activeGroupId = store.resolveEffectiveGroupId(body.groupId || requestedGroupId, ctx.ownerToken, ctx.publicMode);
      const item = await store.upsertCorpusItem(body, {
        ownerToken: ctx.ownerToken,
        publicMode: ctx.publicMode,
        activeGroupId,
      });
      return sendJson(res, 201, { item });
    }

    if (req.method === "PUT" && pathname.startsWith("/api/corpus/")) {
      const id = decodeURIComponent(pathname.slice("/api/corpus/".length));
      const body = await readJsonBody(req);
      const activeGroupId = store.resolveEffectiveGroupId(body.groupId || requestedGroupId, ctx.ownerToken, ctx.publicMode);
      const item = await store.upsertCorpusItem({ ...body, id }, {
        ownerToken: ctx.ownerToken,
        publicMode: ctx.publicMode,
        activeGroupId,
      });
      return sendJson(res, 200, { item });
    }

    if (req.method === "DELETE" && pathname.startsWith("/api/corpus/")) {
      const id = decodeURIComponent(pathname.slice("/api/corpus/".length));
      const activeGroupId = store.resolveEffectiveGroupId(
        url.searchParams.get("groupId") || requestedGroupId,
        ctx.ownerToken,
        ctx.publicMode
      );
      await store.deleteCorpusItem(id, {
        ownerToken: ctx.ownerToken,
        publicMode: ctx.publicMode,
        activeGroupId,
      });
      return sendJson(res, 200, { ok: true });
    }

    // ==================== 1ヶ月100本企画 API (/api/campaigns*) ====================
    if (req.method === "GET" && pathname === "/api/campaigns") {
      return sendJson(res, 200, { campaigns: store.listCampaigns(ctx.ownerToken, ctx.publicMode) });
    }

    if (req.method === "POST" && pathname === "/api/campaigns") {
      const body = await readJsonBody(req);
      const inputs = normalizeCampaignInputs(body);
      if (!inputs.keywordTheme && !inputs.productOffer) {
        return sendJson(res, 400, { error: "狙うキーワード・テーマ、または売りたい商品を入力してください。" });
      }
      const character = store.getCharacter(inputs.characterId, ctx.ownerToken, ctx.publicMode);
      if (!character) return sendJson(res, 400, { error: "キャラクターが見つかりません。" });

      const activeGroupId = store.resolveEffectiveGroupId(body.groupId || requestedGroupId, ctx.ownerToken, ctx.publicMode);
      const scopedCorpus = store.getAllScopedCorpusItems({
        ownerToken: ctx.ownerToken,
        publicMode: ctx.publicMode,
        activeGroupId,
      });

      const apiKey = resolveCtxKeyRing(ctx);
      const scopedRevisions = store.getRevisionsForScope(ctx.ownerToken, ctx.publicMode, activeGroupId);
      const { strategy, model } = await generateCampaignStrategyCore({
        apiKey,
        model: body.geminiModel || process.env.GEMINI_MODEL || null,
        character,
        inputs,
        corpusSamples: scopedCorpus,
        revisions: scopedRevisions,
      });

      const now = new Date().toISOString();
      const campaign = await store.saveCampaign(
        {
          id: `camp_${randomUUID().slice(0, 10)}`,
          ownerToken: ctx.publicMode ? ctx.ownerToken : "local",
          groupId: activeGroupId,
          characterId: character.id,
          characterName: character.name,
          title: strategy.campaignTitle || `${inputs.keywordTheme || "1ヶ月"}戦略`,
          status: "strategy_ready",
          inputs: { ...inputs, characterId: character.id },
          strategy,
          model,
          createdAt: now,
          updatedAt: now,
        },
        ctx.ownerToken,
        ctx.publicMode
      );

      return sendJson(res, 201, {
        campaign: { ...campaign, progress: computeCampaignProgress([]) },
        matchedCorpusCount: scopedCorpus.length,
        campaignsSummary: store.listCampaigns(ctx.ownerToken, ctx.publicMode).slice(0, 20),
      });
    }

    const campaignSubMatch = /^\/api\/campaigns\/([^/]+)(?:\/(blueprint|generate-batch|items\/([^/]+)))?$/.exec(pathname);
    if (campaignSubMatch) {
      const campaignId = decodeURIComponent(campaignSubMatch[1]);
      const action = campaignSubMatch[2] || "";
      const subItemId = campaignSubMatch[3] ? decodeURIComponent(campaignSubMatch[3]) : "";

      if (req.method === "GET" && !action) {
        const found = store.getCampaignWithItems(campaignId, ctx.ownerToken, ctx.publicMode);
        if (!found) return sendJson(res, 404, { error: "企画が見つかりません。" });
        return sendJson(res, 200, found);
      }

      if (req.method === "PUT" && !action) {
        const found = store.getCampaignWithItems(campaignId, ctx.ownerToken, ctx.publicMode);
        if (!found) return sendJson(res, 404, { error: "企画が見つかりません。" });
        const body = await readJsonBody(req);
        const updated = await store.saveCampaign(
          {
            ...found.campaign,
            title: body.title ? String(body.title).trim() : found.campaign.title,
            inputs: body.inputs ? normalizeCampaignInputs({ ...found.campaign.inputs, ...body.inputs }) : found.campaign.inputs,
            strategy: body.strategy && typeof body.strategy === "object" ? { ...found.campaign.strategy, ...body.strategy } : found.campaign.strategy,
          },
          ctx.ownerToken,
          ctx.publicMode
        );
        return sendJson(res, 200, { campaign: { ...updated, progress: computeCampaignProgress(found.items) } });
      }

      if (req.method === "DELETE" && !action) {
        await store.deleteCampaign(campaignId, ctx.ownerToken, ctx.publicMode);
        return sendJson(res, 200, {
          ok: true,
          campaignsSummary: store.listCampaigns(ctx.ownerToken, ctx.publicMode).slice(0, 20),
        });
      }

      if (req.method === "POST" && action === "blueprint") {
        const found = store.getCampaignWithItems(campaignId, ctx.ownerToken, ctx.publicMode);
        if (!found) return sendJson(res, 404, { error: "企画が見つかりません。" });
        const body = await readJsonBody(req);
        const activeGroupId = store.resolveEffectiveGroupId(
          body.groupId || found.campaign.groupId || requestedGroupId,
          ctx.ownerToken,
          ctx.publicMode
        );
        const scopedCorpus = store.getAllScopedCorpusItems({
          ownerToken: ctx.ownerToken,
          publicMode: ctx.publicMode,
          activeGroupId,
        });
        const scopedPatterns = store.getPatternsForScope(ctx.ownerToken, ctx.publicMode, activeGroupId);

        let allItems = found.items;
        if (body.reset || allItems.length === 0) {
          const baseSchedule = buildDeterministicSlotSchedule({
            daysCount: found.campaign.inputs?.daysCount || 30,
            mixCounts: found.campaign.inputs?.mixCounts,
          });
          const assigned = assignCorpusItemsToSlots(baseSchedule, scopedCorpus, scopedPatterns, found.campaign.inputs);
          const now = new Date().toISOString();
          const newRows = assigned.map((slot) => ({
            id: `ci_${randomUUID().slice(0, 10)}`,
            campaignId: found.campaign.id,
            ownerToken: found.campaign.ownerToken,
            dayNumber: slot.dayNumber,
            slotIndex: slot.slotIndex,
            timeLabel: slot.timeLabel,
            itemType: slot.itemType,
            funnelStage: slot.funnelStage,
            corpusItemId: slot.corpusItemId || "",
            corpusTitle: slot.corpusTitle || "",
            fallbackPatternId: slot.fallbackPatternId || "",
            brief: {},
            bodyText: "",
            threadPosts: [],
            quoteUrl: "",
            status: "planned",
            updatedAt: now,
          }));
          await store.replaceCampaignItems(found.campaign.id, newRows, ctx.ownerToken, ctx.publicMode);
          allItems = newRows;
        }

        const slotStart = Math.max(1, Number(body.slotStart || 1));
        const slotEnd = Math.min(allItems.length, Math.max(slotStart, Number(body.slotEnd || Math.min(allItems.length, slotStart + 49))));
        const chunkSlots = allItems.filter((it) => it.slotIndex >= slotStart && it.slotIndex <= slotEnd);

        const character = store.getCharacter(found.campaign.characterId, ctx.ownerToken, ctx.publicMode) || {};
        const corpusDigestMap = new Map(
          scopedCorpus.map((c) => [
            c.id,
            {
              title: c.title,
              hookType: c.analysis?.hookType || "",
              whatWorked: c.analysis?.whatWorked || c.analysis?.buzzFactor || "",
            },
          ])
        );
        const existingTitles = allItems
          .filter((it) => it.slotIndex < slotStart && it.brief?.angleTitle)
          .map((it) => it.brief.angleTitle);

        const apiKey = resolveCtxKeyRing(ctx);
        const { blueprints } = await generateCampaignBlueprintChunkCore({
          apiKey,
          model: body.geminiModel || process.env.GEMINI_MODEL || null,
          character,
          campaign: found.campaign,
          chunkSlots,
          corpusDigestMap,
          existingTitles,
        });

        const bpMap = new Map(blueprints.map((b) => [b.slotIndex, b]));
        const updatedBatch = chunkSlots.map((it) => ({
          ...it,
          brief: bpMap.get(it.slotIndex) || it.brief || {},
        }));
        await store.updateCampaignItemsBatch(found.campaign.id, updatedBatch, ctx.ownerToken, ctx.publicMode);
        await store.saveCampaign(
          {
            ...found.campaign,
            status: slotEnd >= allItems.length ? "blueprint_ready" : "blueprinting",
          },
          ctx.ownerToken,
          ctx.publicMode
        );

        const latest = store.getCampaignWithItems(found.campaign.id, ctx.ownerToken, ctx.publicMode);
        return sendJson(res, 200, {
          campaign: latest.campaign,
          items: latest.items,
          completedThrough: slotEnd,
        });
      }

      if (req.method === "POST" && action === "generate-batch") {
        const found = store.getCampaignWithItems(campaignId, ctx.ownerToken, ctx.publicMode);
        if (!found) return sendJson(res, 404, { error: "企画が見つかりません。" });
        const body = await readJsonBody(req);
        const activeGroupId = store.resolveEffectiveGroupId(
          body.groupId || found.campaign.groupId || requestedGroupId,
          ctx.ownerToken,
          ctx.publicMode
        );
        const scopedCorpus = store.getAllScopedCorpusItems({
          ownerToken: ctx.ownerToken,
          publicMode: ctx.publicMode,
          activeGroupId,
        });
        const scopedPatterns = store.getPatternsForScope(ctx.ownerToken, ctx.publicMode, activeGroupId);
        const corpusLookup = new Map(scopedCorpus.map((c) => [c.id, c]));
        const patternLookup = new Map(scopedPatterns.map((p) => [p.id, p]));

        let targetItems = [];
        if (Array.isArray(body.slotIds) && body.slotIds.length) {
          const wantSet = new Set(body.slotIds.map(String));
          targetItems = found.items.filter((it) => wantSet.has(it.id)).slice(0, 5);
        } else {
          const pending = found.items.filter((it) => it.status === "planned");
          const requestedSize = Math.min(6, Math.max(1, Number(body.batchSize || 5)));
          const firstSlice = pending.slice(0, requestedSize);
          const hasHeavy = firstSlice.some((it) => it.itemType === "article" || it.itemType === "thread" || it.itemType === "long");
          targetItems = pending.slice(0, hasHeavy ? Math.min(3, requestedSize) : Math.min(5, requestedSize));
        }

        if (!targetItems.length) {
          return sendJson(res, 200, {
            campaign: found.campaign,
            updatedItems: [],
            remainingCount: 0,
          });
        }

        const recentHooks = found.items
          .filter((it) => it.status !== "planned" && it.bodyText)
          .slice(-18)
          .map((it) => String(it.bodyText).split(/\r?\n/)[0].trim())
          .filter(Boolean);

        const character = store.getCharacter(found.campaign.characterId, ctx.ownerToken, ctx.publicMode) || {};
        const scopedRevisions = store.getRevisionsForScope(ctx.ownerToken, ctx.publicMode, activeGroupId);
        const apiKey = resolveCtxKeyRing(ctx);
        const { results } = await generateCampaignBatchBodiesCore({
          apiKey,
          model: body.geminiModel || process.env.GEMINI_MODEL || null,
          character,
          campaign: found.campaign,
          batchItems: targetItems,
          corpusLookup,
          patternLookup,
          recentHooks,
          revisions: scopedRevisions,
        });

        const resMap = new Map(results.map((r) => [r.id, r]));
        const updatedBatch = targetItems.map((it) => {
          const gen = resMap.get(it.id) || {};
          return {
            ...it,
            bodyText: gen.bodyText || it.bodyText || "",
            threadPosts: Array.isArray(gen.threadPosts) ? gen.threadPosts : it.threadPosts || [],
            brief: {
              ...(it.brief || {}),
              quoteTargetRule: gen.quoteTargetRule || it.brief?.quoteTargetRule || "",
            },
            status: gen.bodyText ? "done" : it.status,
          };
        });

        await store.updateCampaignItemsBatch(found.campaign.id, updatedBatch, ctx.ownerToken, ctx.publicMode);
        const latest = store.getCampaignWithItems(found.campaign.id, ctx.ownerToken, ctx.publicMode);
        const remainingCount = latest.items.filter((it) => it.status === "planned").length;
        await store.saveCampaign(
          {
            ...latest.campaign,
            status: remainingCount === 0 ? "completed" : "generating",
          },
          ctx.ownerToken,
          ctx.publicMode
        );
        const finalState = store.getCampaignWithItems(found.campaign.id, ctx.ownerToken, ctx.publicMode);

        return sendJson(res, 200, {
          campaign: finalState.campaign,
          updatedItems: finalState.items.filter((it) => updatedBatch.some((u) => u.id === it.id)),
          remainingCount,
        });
      }

      if (req.method === "PUT" && action.startsWith("items/") && subItemId) {
        const body = await readJsonBody(req);
        const updatedItem = await store.updateSingleCampaignItem(
          campaignId,
          subItemId,
          body,
          ctx.ownerToken,
          ctx.publicMode
        );
        if (!updatedItem) return sendJson(res, 404, { error: "対象スロットが見つかりません。" });
        const latest = store.getCampaignWithItems(campaignId, ctx.ownerToken, ctx.publicMode);
        return sendJson(res, 200, { item: updatedItem, campaign: latest.campaign });
      }
    }

    if (req.method === "GET" && pathname.startsWith("/generated/")) {
      const filename = safeName(pathname.slice("/generated/".length));
      const filePath = join(store.generatedDir, filename);
      if (!filename || !existsSync(filePath)) return sendText(res, 404, "Not found");
      res.writeHead(200, {
        ...buildSecurityHeaders({ isHttps, isHtml: false }),
        "Content-Type": contentType(filePath),
        "Cache-Control": "no-store",
      });
      createReadStream(filePath).pipe(res);
      return;
    }

    // 静的ファイル配信
    const relPath = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
    if (req.method === "GET" && relPath === "index.html" && (url.searchParams.get("trial") || ctx.rawTrialToken)) {
      recordLocalTrialTelemetry(ctx, url, { action: "url_click", detail: "" }).catch(() => {});
    }
    const staticPath = join(PUBLIC_DIR, relPath);
    if (!staticPath.startsWith(PUBLIC_DIR) || !existsSync(staticPath)) {
      return sendText(res, 404, "Not found");
    }
    const cType = contentType(staticPath);
    res.writeHead(200, {
      ...buildSecurityHeaders({ isHttps, isHtml: cType.includes("text/html") }),
      "Content-Type": cType,
      "Cache-Control": "no-store",
    });
    createReadStream(staticPath).pipe(res);
  } catch (err) {
    console.error("[writing-ai error]", err);
    sendJson(res, Number(err?.status) || 500, { error: err?.message || "サーバー内部エラーが発生しました。" }, {}, isHttps);
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`\n✨ 執筆本陣 起動完了: http://127.0.0.1:${PORT}\n`);
});
