import { selectRelevantMemory, selectRoutedKnowledge } from "../lib/knowledge-core.mjs";
import {
  CHAR_APPEARANCE_PRESETS,
  DEFAULT_GEMINI_IMAGE_MODEL,
  DEFAULT_GEMINI_MODEL,
  DEFAULT_OPENAI_IMAGE_MODEL,
  analyzeTwoAxisWithAiCore,
  buildGenerationPrompt,
  buildQuickThumbnailPromptCore,
  callGeminiCore,
  draftVaultKbAnalysisWithGeminiCore,
  expandCrossPlatformCore,
  extractKnowledgeAssetsWithAiCore,
  extractPatternsBulkCore,
  generateFunnelCopyCore,
  generateGeminiImageCore,
  generateOpenAIImageCore,
  generateRepliesBatchCore,
  generateRepliesCore,
  hasAnyAiKey,
  hydrateGenerationResult,
  issueGeminiLiveSessionCore,
  normalizeGeminiModelId,
  parseImageDataUrl,
  rewriteSelectionWithGeminiCore,
  transcribeAudioVerbatimCore,
} from "../lib/ai-core.mjs";
import {
  DEFAULT_VAULT_KB_ROOT,
  VAULT_KB_TYPES,
  buildVaultKbPromptSection,
  inferVaultKbType,
  normalizeKbType,
  parseVaultKbMarkdown,
  sanitizeKbFileName,
  searchVaultKbIndex,
  selectVaultKbForGeneration,
  serializeVaultKbMarkdown,
} from "../lib/vault-kb-core.mjs";
import {
  buildGroupMemberDailyReport,
  buildGroupMemberDirectory,
  canViewScopedRecord,
  computeDailySummary,
  decorateSharedRecordForClient,
  extractAssetsFromFreeText,
  extractAssetsFromGeneration,
  generateInviteCode,
  getJstDateKey,
  normalizeAssetKey,
  normalizeInviteCode,
  normalizeItemVisibility,
  normalizeTwoAxisAnalysis,
} from "../lib/group-knowledge-core.mjs";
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
} from "../lib/auth-core.mjs";
import { analyzeAccountAndBuildDmCore, discoverReplyCandidatesCore, fetchXPostOembedCore, normalizeXHandle, parseXStatusUrl } from "../lib/dm-core.mjs";
import {
  assignCorpusItemsToSlots,
  buildCorpusCsvTemplate,
  filterCorpusItems,
  normalizeCorpusItem,
  parseMarkdownBatchToCorpusItems,
} from "../lib/corpus-core.mjs";
import {
  buildDeterministicSlotSchedule,
  computeCampaignProgress,
  generateCampaignBatchBodiesCore,
  generateCampaignBlueprintChunkCore,
  generateCampaignStrategyCore,
  normalizeCampaignInputs,
} from "../lib/campaign-core.mjs";
import {
  createStripeCheckoutSessionCore,
  createStripePortalSessionCore,
  extractAdminStripeSecretsPatch,
  extractSubscriptionPatchFromWebhookEvent,
  isSubscriptionPaidActive,
  normalizeBillingConfig,
  toPublicBillingConfig,
  verifyStripeCheckoutSessionCore,
  verifyStripeWebhookSignature,
} from "../lib/stripe-billing-core.mjs";
import {
  aggregateTrialInsights,
  hashVisitorToken,
  mapUiStateToTelemetry,
  normalizeTelemetryEvent,
  parseDeviceLabelFromUA,
  renderStandaloneTrialReportHtml,
} from "../lib/trial-telemetry-core.mjs";
import { SEED_BUNDLE } from "./seed-bundle.mjs";
import { STATIC_FILES } from "./static-assets.mjs";
import { APP_RELEASE } from "../lib/release-info.mjs";
import { buildManualDocument } from "../lib/manual-content.mjs";
import {
  buildMinimalBootstrapKnowledge,
  buildSecurityHeaders,
  checkOriginAllowed,
  createRateLimiter,
  detectPromptExtractionAttempt,
  estimateCallCostJpy,
  isGoogleCallbackOriginAllowed,
  isSafeAnonMigrationSource,
  sanitizeAnonOwnerToken,
  scrubLeakedPromptArtifacts,
  timingSafeEqualString,
  validateBackupPayload,
} from "../lib/security-core.mjs";

const authLimiter = createRateLimiter();
const inviteLimiter = createRateLimiter();

function getClientIp(request) {
  const cfIp = String(request.headers.get("cf-connecting-ip") || "").trim();
  if (cfIp) return cfIp;
  const xff = String(request.headers.get("x-forwarded-for") || "").split(",")[0].trim();
  return xff || "unknown";
}

function applySecurityHeaders(response, { isHttps = false, isHtml = false } = {}) {
  const sec = buildSecurityHeaders({ isHttps, isHtml });
  const headers = new Headers(response.headers);
  for (const [k, v] of Object.entries(sec)) {
    headers.set(k, v);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

let schemaInitialized = false;

const BUILTIN_PWA_ASSETS = {
  "/manifest.webmanifest": {
    contentType: "application/manifest+json; charset=utf-8",
    body: JSON.stringify({
      name: "執筆本陣 — AI執筆・X運用・DM営業スタジオ",
      short_name: "執筆本陣",
      description: "過去作と骨格が自動で育ち、Googleログイン・X投稿・DM営業まで一気通貫で回せるAI執筆スタジオ",
      start_url: "/",
      display: "standalone",
      background_color: "#f8fafc",
      theme_color: "#1d4ed8",
      icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any maskable" }],
    }),
  },
  "/icon.svg": {
    contentType: "image/svg+xml; charset=utf-8",
    body: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="28" fill="#1d4ed8"/><text x="64" y="84" font-size="68" font-family="sans-serif" font-weight="900" text-anchor="middle" fill="#ffffff">陣</text></svg>`,
  },
  "/sw.js": {
    contentType: "text/javascript; charset=utf-8",
    body: `self.addEventListener("install", () => self.skipWaiting()); self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim())); self.addEventListener("message", (e) => { if (e.data && e.data.type === "SKIP_WAITING") self.skipWaiting(); }); self.addEventListener("fetch", () => {});`,
  },
};

const memFallback = {
  characters: [],
  posts: [],
  revisions: [...SEED_BUNDLE.starterRevisions],
  sharedPatterns: [...SEED_BUNDLE.starterPatterns],
  generations: [],
  dmLeads: [],
  xConnections: [],
  users: [],
  groups: [],
  groupMembers: [],
  knowledgeAssets: [],
  dailyLogs: [],
  corpusItems: [],
  campaigns: [],
  campaignItems: [],
  billingSubscriptions: [],
  billingEvents: [],
  billingConfig: null,
  adminStripeSecretsEnc: "",
  trialTelemetryEvents: [],
  oauthStates: new Map(),
};

function getSessionSecret(env) {
  return String(env?.HONJIN_SESSION_SECRET || "honjin-cf-worker-session-secret-v2-2026");
}

function jsonResponse(payload, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });
}

/**
 * 長時間の記事生成・大量分析時に Cloudflare の 100秒 HTTP 524 タイムアウトを完全回避するため、
 * 即座に 200 ヘッダーと定期空白バイトを送出し続け、完了時に JSON 本体を書き出すストリーム応答
 */
function streamJsonWithHeartbeat(asyncTaskFn, extraHeaders = {}, ndjsonMode = false) {
  const { readable, writable } = new TransformStream();
  const writer = writable.getWriter();
  const encoder = new TextEncoder();

  (async () => {
    let timer = null;
    try {
      if (ndjsonMode) {
        await writer.write(
          encoder.encode(`${JSON.stringify({ __progress: true, chars: 0, thoughtChars: 0, phase: "routing" })}\n`)
        );
        timer = setInterval(() => {
          writer.write(encoder.encode(`${JSON.stringify({ __heartbeat: true, ts: Date.now() })}\n`)).catch(() => {});
        }, 4500);
        const emitProgress = (info = {}) => {
          writer.write(encoder.encode(`${JSON.stringify({ __progress: true, ...info })}\n`)).catch(() => {});
        };
        const data = await asyncTaskFn(emitProgress);
        clearInterval(timer);
        timer = null;
        await writer.write(encoder.encode(`${JSON.stringify({ __final: true, data })}\n`));
      } else {
        await writer.write(encoder.encode(" "));
        timer = setInterval(() => {
          writer.write(encoder.encode(" ")).catch(() => {});
        }, 6000);
        const data = await asyncTaskFn(() => {});
        clearInterval(timer);
        timer = null;
        await writer.write(encoder.encode(JSON.stringify(data)));
      }
    } catch (err) {
      if (timer) clearInterval(timer);
      const errBody = {
        __streamError: err?.message || "AI生成中にエラーが発生しました。もう一度お試しください。",
        status: Number(err?.status || err?.httpStatus) || 500,
      };
      await writer
        .write(encoder.encode(ndjsonMode ? `${JSON.stringify(errBody)}\n` : JSON.stringify(errBody)))
        .catch(() => {});
    } finally {
      await writer.close().catch(() => {});
    }
  })();

  return new Response(readable, {
    status: 200,
    headers: {
      "Content-Type": ndjsonMode ? "application/x-ndjson; charset=utf-8" : "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Accel-Buffering": "no",
      ...extraHeaders,
    },
  });
}

function htmlResponse(html, status = 200, extraHeaders = {}) {
  return new Response(html, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });
}

async function readWorkerCallbackParams(request, url) {
  if (request.method.toUpperCase() === "GET") {
    return Object.fromEntries(url.searchParams.entries());
  }
  const ct = String(request.headers.get("content-type") || "").toLowerCase();
  if (ct.includes("application/json")) {
    return (await request.json().catch(() => ({}))) || {};
  }
  const raw = await request.text().catch(() => "");
  if (!raw) return {};
  return Object.fromEntries(new URLSearchParams(raw).entries());
}

function formatWorkerGoogleRedirectError(errCode = "", errDesc = "", originUrl = "") {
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

const PRIMARY_ADMIN_OWNER = "u_5f5367340fa246b2";
const ADMIN_EMAILS = new Set(["hakuha1008@gmail.com"]);

async function sha256Hex(input = "") {
  const bytes = new TextEncoder().encode(String(input));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function toJstDateKeyFromIso(isoStr = "") {
  const ts = isoStr ? Date.parse(isoStr) : Date.now();
  const base = Number.isFinite(ts) ? ts : Date.now();
  return new Date(base + 9 * 3600 * 1000).toISOString().slice(0, 10);
}

async function getContext(request, env) {
  const rawOwner = String(request.headers.get("x-owner-token") || "anon").trim();
  const anonOwnerToken = sanitizeAnonOwnerToken(rawOwner);
  const userGeminiKey = String(request.headers.get("x-user-gemini-key") || "").trim();
  const userAnthropicKey = String(request.headers.get("x-user-anthropic-key") || "").trim();
  const userOpenaiKey = String(request.headers.get("x-user-openai-key") || "").trim();
  const userXaiKey = String(request.headers.get("x-user-xai-key") || "").trim();
  const rawTrialToken = String(request.headers.get("x-trial-token") || "").trim();
  const passcode = String(request.headers.get("x-access-passcode") || "").trim();
  const requestedGroupId = String(request.headers.get("x-honjin-group-id") || "").trim();
  const requiredPasscode = String(env?.ACCESS_PASSCODE || "").trim();

  const authHeader = String(request.headers.get("authorization") || "");
  const bearerToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const cookies = parseCookieHeader(request.headers.get("cookie") || "");
  const effectiveRawTrial = rawTrialToken || String(cookies.honjin_trial || "").trim();
  const rawSessionToken = bearerToken || cookies.honjin_session || "";
  const session = rawSessionToken ? await verifySessionToken(rawSessionToken, getSessionSecret(env)) : null;
  const authUser = session?.user || null;
  const ownerToken = session?.ownerToken || (authUser?.sub ? `g_${authUser.sub}` : anonOwnerToken);

  const envAdminOwner = String(env?.ADMIN_OWNER_TOKEN || "").trim();
  const isAdmin =
    !effectiveRawTrial &&
    (ownerToken === PRIMARY_ADMIN_OWNER ||
      (envAdminOwner && timingSafeEqualString(ownerToken, envAdminOwner)) ||
      Boolean(authUser?.email && ADMIN_EMAILS.has(String(authUser.email).toLowerCase())));

  return {
    ownerToken,
    anonOwnerToken,
    clientIp: getClientIp(request),
    userAgent: String(request.headers.get("user-agent") || ""),
    authUser,
    isAdmin,
    hasPaidPlan: false,
    subscription: null,
    isTrial: false,
    rawTrialToken: effectiveRawTrial,
    trialId: "",
    trialInfo: null,
    trialGeminiKey: "",
    trialAnthropicKey: "",
    trialOpenaiKey: "",
    trialXaiKey: "",
    trialQuotaExceededMsg: "",
    serverGeminiKey: String(env?.GEMINI_API_KEY || env?.GOOGLE_API_KEY || "").trim(),
    serverAnthropicKey: String(env?.ANTHROPIC_API_KEY || "").trim(),
    serverOpenaiKey: String(env?.OPENAI_API_KEY || "").trim(),
    serverXaiKey: String(env?.XAI_API_KEY || "").trim(),
    userGeminiKey,
    userAnthropicKey,
    userOpenaiKey,
    userXaiKey,
    passcode,
    requestedGroupId,
    requiredPasscode,
    passcodeOk: !requiredPasscode || timingSafeEqualString(passcode, requiredPasscode),
  };
}

function resolveEffectiveGeminiKey(ctx) {
  return String(
    ctx?.userGeminiKey || ctx?.trialGeminiKey || (ctx?.hasPaidPlan ? ctx?.serverGeminiKey : "") || ""
  ).trim();
}

function resolveEffectiveOpenaiKey(ctx) {
  return String(
    ctx?.userOpenaiKey || ctx?.trialOpenaiKey || (ctx?.hasPaidPlan ? ctx?.serverOpenaiKey : "") || ""
  ).trim();
}

function resolveEffectiveXaiKey(ctx, env) {
  return String(ctx?.userXaiKey || ctx?.trialXaiKey || env?.XAI_API_KEY || ctx?.serverXaiKey || "").trim();
}

function resolveEffectiveKeyRing(ctx, env = null) {
  const paid = Boolean(ctx?.hasPaidPlan);
  return {
    gemini: String(
      ctx?.userGeminiKey ||
        ctx?.trialGeminiKey ||
        (paid ? env?.GEMINI_API_KEY || env?.GOOGLE_API_KEY || ctx?.serverGeminiKey : "") ||
        ""
    ).trim(),
    anthropic: String(
      ctx?.userAnthropicKey ||
        ctx?.trialAnthropicKey ||
        (paid ? env?.ANTHROPIC_API_KEY || ctx?.serverAnthropicKey : "") ||
        ""
    ).trim(),
    openai: String(
      ctx?.userOpenaiKey ||
        ctx?.trialOpenaiKey ||
        (paid ? env?.OPENAI_API_KEY || ctx?.serverOpenaiKey : "") ||
        ""
    ).trim(),
    xai: String(ctx?.userXaiKey || ctx?.trialXaiKey || env?.XAI_API_KEY || ctx?.serverXaiKey || "").trim(),
  };
}

function hasUserOwnAiKey(ctx) {
  return Boolean(ctx?.userGeminiKey || ctx?.userAnthropicKey || ctx?.userOpenaiKey || ctx?.userXaiKey);
}

function assertTrialQuotaAvailable(ctx) {
  if (ctx?.hasPaidPlan) return;
  if (ctx?.isTrial && !hasUserOwnAiKey(ctx) && ctx?.trialQuotaExceededMsg) {
    const err = new Error(ctx.trialQuotaExceededMsg);
    err.status = 429;
    throw err;
  }
}

function buildPublicConfig(env) {
  const rel = SEED_BUNDLE.release || APP_RELEASE;
  return {
    publicByokOnly: true,
    passcodeRequired: Boolean(env?.ACCESS_PASSCODE && String(env.ACCESS_PASSCODE).trim()),
    googleClientId: String(env?.GOOGLE_CLIENT_ID || DEFAULT_GOOGLE_CLIENT_ID).trim(),
    appVersion: rel.version,
    buildId: rel.buildId,
    release: rel,
    serverGeminiFallback: false,
    geminiConfigured: false,
    geminiKeyHint: "",
    geminiModel: normalizeGeminiModelId(env?.DEFAULT_GEMINI_MODEL || DEFAULT_GEMINI_MODEL),
    serverAnthropicFallback: false,
    anthropicConfigured: false,
    anthropicKeyHint: "",
    imageProvider: "gemini",
    geminiImageModel: normalizeGeminiModelId(env?.DEFAULT_GEMINI_IMAGE_MODEL || DEFAULT_GEMINI_IMAGE_MODEL),
    serverOpenaiFallback: false,
    openaiConfigured: false,
    openaiKeyHint: "",
    openaiImageModel: env?.DEFAULT_OPENAI_IMAGE_MODEL || DEFAULT_OPENAI_IMAGE_MODEL,
    serverXaiFallback: false,
    xaiConfigured: false,
    xaiKeyHint: "",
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
      `CREATE TABLE IF NOT EXISTS posts (id TEXT PRIMARY KEY, owner_token TEXT NOT NULL, group_id TEXT NOT NULL DEFAULT '', character_id TEXT NOT NULL, data_json TEXT NOT NULL, created_at TEXT NOT NULL)`
    ),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_posts_owner ON posts(owner_token, created_at DESC)`),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS revisions (id TEXT PRIMARY KEY, owner_token TEXT NOT NULL, group_id TEXT NOT NULL DEFAULT '', character_id TEXT NOT NULL, data_json TEXT NOT NULL, created_at TEXT NOT NULL)`
    ),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_revisions_owner ON revisions(owner_token, created_at DESC)`),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS shared_patterns (id TEXT PRIMARY KEY, owner_token TEXT NOT NULL, group_id TEXT NOT NULL DEFAULT '', target_type TEXT NOT NULL, first_line_key TEXT NOT NULL, data_json TEXT NOT NULL, use_count INTEGER NOT NULL DEFAULT 1, last_used_at TEXT NOT NULL)`
    ),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_patterns_type ON shared_patterns(target_type, last_used_at DESC)`),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS generations (id TEXT PRIMARY KEY, owner_token TEXT NOT NULL, group_id TEXT NOT NULL DEFAULT '', character_id TEXT NOT NULL, data_json TEXT NOT NULL, created_at TEXT NOT NULL)`
    ),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_generations_owner ON generations(owner_token, created_at DESC)`),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS dm_leads (id TEXT PRIMARY KEY, owner_token TEXT NOT NULL, target_handle TEXT NOT NULL, data_json TEXT NOT NULL, updated_at TEXT NOT NULL)`
    ),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_dm_leads_owner ON dm_leads(owner_token, updated_at DESC)`),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS x_connections (id TEXT PRIMARY KEY, owner_token TEXT NOT NULL, character_id TEXT NOT NULL, x_username TEXT NOT NULL, encrypted_json TEXT NOT NULL, meta_json TEXT NOT NULL, updated_at TEXT NOT NULL)`
    ),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_x_connections_owner ON x_connections(owner_token)`),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS oauth_states (state TEXT PRIMARY KEY, encrypted_json TEXT NOT NULL, expires_at INTEGER NOT NULL)`
    ),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS users (login_id TEXT PRIMARY KEY, owner_token TEXT NOT NULL, display_name TEXT NOT NULL, password_hash TEXT NOT NULL, created_at TEXT NOT NULL)`
    ),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS groups (id TEXT PRIMARY KEY, name TEXT NOT NULL, invite_code TEXT UNIQUE NOT NULL, owner_token TEXT NOT NULL, created_at TEXT NOT NULL)`
    ),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS group_members (group_id TEXT NOT NULL, owner_token TEXT NOT NULL, display_name TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'member', joined_at TEXT NOT NULL, PRIMARY KEY (group_id, owner_token))`
    ),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_group_members_owner ON group_members(owner_token)`),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS knowledge_assets (id TEXT PRIMARY KEY, scope_type TEXT NOT NULL, scope_id TEXT NOT NULL, kind TEXT NOT NULL, norm_key TEXT NOT NULL, data_json TEXT NOT NULL, use_count INTEGER NOT NULL DEFAULT 1, last_used_at TEXT NOT NULL)`
    ),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_ka_scope ON knowledge_assets(scope_type, scope_id, kind, use_count DESC, last_used_at DESC)`),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS daily_logs (id TEXT PRIMARY KEY, owner_token TEXT NOT NULL, date_key TEXT NOT NULL, data_json TEXT NOT NULL, updated_at TEXT NOT NULL)`
    ),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_daily_logs_owner ON daily_logs(owner_token, date_key DESC)`),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS corpus_items (id TEXT PRIMARY KEY, owner_token TEXT NOT NULL, group_id TEXT NOT NULL DEFAULT '', content_type TEXT NOT NULL, funnel_fit TEXT NOT NULL DEFAULT 'all', title TEXT NOT NULL, search_text TEXT NOT NULL, data_json TEXT NOT NULL, use_count INTEGER NOT NULL DEFAULT 0, updated_at TEXT NOT NULL)`
    ),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_corpus_owner ON corpus_items(owner_token, updated_at DESC)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_corpus_group ON corpus_items(group_id, content_type, updated_at DESC)`),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS campaigns (id TEXT PRIMARY KEY, owner_token TEXT NOT NULL, character_id TEXT NOT NULL, title TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'draft', data_json TEXT NOT NULL, updated_at TEXT NOT NULL)`
    ),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_campaigns_owner ON campaigns(owner_token, updated_at DESC)`),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS campaign_items (id TEXT PRIMARY KEY, campaign_id TEXT NOT NULL, owner_token TEXT NOT NULL, day_number INTEGER NOT NULL, slot_index INTEGER NOT NULL, item_type TEXT NOT NULL, funnel_stage TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'planned', data_json TEXT NOT NULL, updated_at TEXT NOT NULL)`
    ),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_campaign_items_camp ON campaign_items(campaign_id, slot_index ASC)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_campaign_items_owner ON campaign_items(owner_token, campaign_id)`),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS trial_links (id TEXT PRIMARY KEY, token_hash TEXT UNIQUE NOT NULL, creator_owner TEXT NOT NULL, label TEXT NOT NULL DEFAULT '', expires_at INTEGER NOT NULL, key_mode TEXT NOT NULL DEFAULT 'server_encrypted', encrypted_keys_json TEXT NOT NULL DEFAULT '', max_daily_calls INTEGER NOT NULL DEFAULT 25, max_total_jpy REAL NOT NULL DEFAULT 250, revoked INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL)`
    ),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_trial_links_creator ON trial_links(creator_owner, created_at DESC)`),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS usage_logs (id TEXT PRIMARY KEY, owner_token TEXT NOT NULL, trial_id TEXT NOT NULL DEFAULT '', date_key TEXT NOT NULL, action_type TEXT NOT NULL, model TEXT NOT NULL, in_tokens INTEGER NOT NULL DEFAULT 0, out_tokens INTEGER NOT NULL DEFAULT 0, image_count INTEGER NOT NULL DEFAULT 0, est_jpy REAL NOT NULL DEFAULT 0, created_at TEXT NOT NULL)`
    ),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_usage_owner_date ON usage_logs(owner_token, date_key DESC)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_usage_trial_date ON usage_logs(trial_id, date_key DESC)`),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS vault_kb_index (id TEXT PRIMARY KEY, owner_token TEXT NOT NULL, group_id TEXT NOT NULL DEFAULT '', rel_path TEXT NOT NULL, kb_type TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'draft', platform TEXT NOT NULL DEFAULT 'X', views INTEGER NOT NULL DEFAULT 0, likes INTEGER NOT NULL DEFAULT 0, bookmarks INTEGER NOT NULL DEFAULT 0, save_rate REAL NOT NULL DEFAULT 0, pending_fs_sync INTEGER NOT NULL DEFAULT 0, updated_at TEXT NOT NULL, data_json TEXT NOT NULL, raw_md TEXT NOT NULL DEFAULT '')`
    ),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_vault_kb_owner ON vault_kb_index(owner_token, kb_type, status, updated_at DESC)`),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS vault_kb_settings (owner_token TEXT PRIMARY KEY, root_path TEXT NOT NULL, updated_at TEXT NOT NULL)`
    ),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS billing_subscriptions (owner_token TEXT PRIMARY KEY, plan_id TEXT NOT NULL DEFAULT 'free', status TEXT NOT NULL DEFAULT 'inactive', stripe_customer_id TEXT NOT NULL DEFAULT '', stripe_subscription_id TEXT NOT NULL DEFAULT '', current_period_end TEXT, cancel_at_period_end INTEGER NOT NULL DEFAULT 0, customer_email TEXT NOT NULL DEFAULT '', updated_at TEXT NOT NULL, data_json TEXT NOT NULL)`
    ),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_billing_sub_customer ON billing_subscriptions(stripe_customer_id)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_billing_sub_subid ON billing_subscriptions(stripe_subscription_id)`),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS billing_events (event_id TEXT PRIMARY KEY, event_type TEXT NOT NULL, created_at TEXT NOT NULL)`
    ),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS billing_config (config_key TEXT PRIMARY KEY, data_json TEXT NOT NULL, updated_at TEXT NOT NULL)`
    ),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS trial_telemetry_events (id TEXT PRIMARY KEY, trial_id TEXT NOT NULL DEFAULT '', visitor_hash TEXT NOT NULL, action TEXT NOT NULL, detail TEXT NOT NULL DEFAULT '', device TEXT NOT NULL DEFAULT 'Other', cost_jpy REAL NOT NULL DEFAULT 0, created_at TEXT NOT NULL)`
    ),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_tte_created ON trial_telemetry_events(created_at DESC)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_tte_trial ON trial_telemetry_events(trial_id, created_at DESC)`),
  ]);

  try {
    await db.prepare(`ALTER TABLE shared_patterns ADD COLUMN group_id TEXT NOT NULL DEFAULT ''`).run();
  } catch {}
  try {
    await db.prepare(`ALTER TABLE revisions ADD COLUMN group_id TEXT NOT NULL DEFAULT ''`).run();
  } catch {}
  try {
    await db.prepare(`ALTER TABLE posts ADD COLUMN group_id TEXT NOT NULL DEFAULT ''`).run();
  } catch {}
  try {
    await db.prepare(`ALTER TABLE generations ADD COLUMN group_id TEXT NOT NULL DEFAULT ''`).run();
  } catch {}
  try {
    await db.prepare(`ALTER TABLE vault_kb_index ADD COLUMN group_id TEXT NOT NULL DEFAULT ''`).run();
  } catch {}
  try {
    await db.prepare(`CREATE INDEX IF NOT EXISTS idx_patterns_group ON shared_patterns(group_id, target_type, last_used_at DESC)`).run();
  } catch {}
  try {
    await db.prepare(`CREATE INDEX IF NOT EXISTS idx_posts_group ON posts(group_id, created_at DESC)`).run();
  } catch {}
  try {
    await db.prepare(`CREATE INDEX IF NOT EXISTS idx_generations_group ON generations(group_id, created_at DESC)`).run();
  } catch {}
  try {
    await db.prepare(`CREATE INDEX IF NOT EXISTS idx_revisions_group ON revisions(group_id, created_at DESC)`).run();
  } catch {}
  try {
    await db.prepare(`CREATE INDEX IF NOT EXISTS idx_vault_kb_group ON vault_kb_index(group_id, kb_type, updated_at DESC)`).run();
  } catch {}

  const countRow = await db.prepare(`SELECT COUNT(*) AS cnt FROM shared_patterns`).first();
  if (!countRow || Number(countRow.cnt) === 0) {
    const stmts = [];
    for (const pat of SEED_BUNDLE.starterPatterns) {
      stmts.push(
        db
          .prepare(
            `INSERT OR IGNORE INTO shared_patterns (id, owner_token, group_id, target_type, first_line_key, data_json, use_count, last_used_at) VALUES (?1, ?2, '', ?3, ?4, ?5, ?6, ?7)`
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

async function recordUsageLogD1(
  db,
  {
    id = "",
    ownerToken = "",
    trialId = "",
    actionType = "post",
    model = "",
    inTokens = 0,
    outTokens = 0,
    imageCount = 0,
    imageProvider = "gemini",
    createdAt = "",
  } = {}
) {
  const nowIso = createdAt || new Date().toISOString();
  const dateKey = toJstDateKeyFromIso(nowIso);
  const estJpy = estimateCallCostJpy({ model, inTokens, outTokens, imageCount, imageProvider });
  const rowId = id || `ulog_${crypto.randomUUID().replace(/-/g, "").slice(0, 14)}`;
  if (!db) return { id: rowId, dateKey, estJpy };
  try {
    await db
      .prepare(
        `INSERT OR IGNORE INTO usage_logs (id, owner_token, trial_id, date_key, action_type, model, in_tokens, out_tokens, image_count, est_jpy, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)`
      )
      .bind(
        rowId,
        String(ownerToken || "anon"),
        String(trialId || ""),
        dateKey,
        String(actionType || "post"),
        String(model || ""),
        Math.max(0, Math.round(Number(inTokens) || 0)),
        Math.max(0, Math.round(Number(outTokens) || 0)),
        Math.max(0, Math.round(Number(imageCount) || 0)),
        estJpy,
        nowIso
      )
      .run();
  } catch {}
  return { id: rowId, dateKey, estJpy };
}

async function resolveAndEnforceTrialContextD1(db, ctx, env) {
  const rawToken = String(ctx?.rawTrialToken || "").trim();
  if (!rawToken) return { valid: true, isTrial: false };
  if (!db) {
    return { valid: false, expired: true, message: "トライアル検証用データベースに接続できません。" };
  }
  const tokenHash = await sha256Hex(rawToken);
  const row = await db
    .prepare(
      `SELECT id, creator_owner, label, expires_at, key_mode, encrypted_keys_json, max_daily_calls, max_total_jpy, revoked, created_at FROM trial_links WHERE token_hash = ?1`
    )
    .bind(tokenHash)
    .first();

  if (!row) {
    return { valid: false, expired: true, message: "このトライアルURLは無効か、削除されています。" };
  }
  const expiresAt = Number(row.expires_at || 0);
  if (Number(row.revoked) === 1) {
    return { valid: false, expired: true, expiresAt, message: "このトライアルURLは管理者により終了されました。" };
  }
  if (Date.now() > expiresAt) {
    const expJst = new Date(expiresAt + 9 * 3600 * 1000).toISOString().slice(0, 16).replace("T", " ");
    return {
      valid: false,
      expired: true,
      expiresAt,
      message: `このトライアルURLの有効期限（${expJst}）は終了しました。`,
    };
  }

  const visitorSuffix =
    ctx?.anonOwnerToken && ctx.anonOwnerToken !== "anon"
      ? ctx.anonOwnerToken
      : `ip_${(await sha256Hex(String(ctx?.clientIp || "anon"))).slice(0, 14)}`;
  const individualTrialOwner = `trl_${row.id}_${visitorSuffix}`;

  const todayKey = toJstDateKeyFromIso();
  const [userTodayAgg, ipTodayAgg, totalAgg] = await Promise.all([
    db
      .prepare(
        `SELECT COUNT(*) AS cnt FROM usage_logs WHERE trial_id = ?1 AND owner_token = ?2 AND date_key = ?3`
      )
      .bind(row.id, individualTrialOwner, todayKey)
      .first(),
    ctx?.clientIp && ctx.clientIp !== "unknown"
      ? db
          .prepare(
            `SELECT COUNT(*) AS cnt FROM usage_logs WHERE trial_id = ?1 AND date_key = ?2 AND owner_token LIKE ?3`
          )
          .bind(row.id, todayKey, `trl_${row.id}_%`)
          .first()
      : Promise.resolve({ cnt: 0 }),
    db
      .prepare(
        `SELECT COUNT(*) AS cnt, COUNT(DISTINCT owner_token) AS unique_users, COALESCE(SUM(est_jpy), 0) AS jpy FROM usage_logs WHERE trial_id = ?1`
      )
      .bind(row.id)
      .first(),
  ]);

  const myTodayCalls = Number(userTodayAgg?.cnt || 0);
  const totalTodayCalls = Number(ipTodayAgg?.cnt || 0);
  const totalCalls = Number(totalAgg?.cnt || 0);
  const uniqueUsers = Number(totalAgg?.unique_users || 0);
  const totalJpy = Number(totalAgg?.jpy || 0);
  const maxDailyCalls = Math.max(1, Number(row.max_daily_calls) || 20);
  const maxTotalJpy = Math.max(10, Number(row.max_total_jpy) || 1000);

  ctx.isTrial = true;
  ctx.isAdmin = false;
  ctx.trialId = row.id;
  ctx.ownerToken = individualTrialOwner;
  ctx.requestedGroupId = "";

  if (row.key_mode === "server_encrypted" && row.encrypted_keys_json) {
    const secretObj = await decryptSecretJson(row.encrypted_keys_json, getSessionSecret(env));
    const hasLentAny = Boolean(
      secretObj?.geminiKey || secretObj?.anthropicKey || secretObj?.openaiKey || secretObj?.xaiKey
    );
    if (hasLentAny) {
      if (myTodayCalls >= maxDailyCalls) {
        ctx.trialQuotaExceededMsg = `本日の無料お試し生成枠（お1人様 1日${maxDailyCalls}回まで）に達しました。明日0時以降にリセットされるほか、右上の「API設定」からご自身のキーを入力すると今すぐ回数無制限で続けられます。`;
      } else if (totalJpy >= maxTotalJpy) {
        ctx.trialQuotaExceededMsg = `この共通トライアルURLの全体無料枠に達しました。引き続き使う場合は、右上の「API設定」からご自身の無料Geminiキー等を入力してください。`;
      } else {
        ctx.trialGeminiKey = String(secretObj.geminiKey || "").trim();
        ctx.trialAnthropicKey = String(secretObj.anthropicKey || "").trim();
        ctx.trialOpenaiKey = String(secretObj.openaiKey || "").trim();
        ctx.trialXaiKey = String(secretObj.xaiKey || "").trim();
      }
    }
  }

  const info = {
    id: row.id,
    label: row.label || "お試しトライアル",
    expiresAt,
    keyMode: row.key_mode,
    sharedMultiUser: true,
    maxDailyCalls,
    todayCalls: myTodayCalls,
    totalTodayCalls,
    remainingDailyCalls: Math.max(0, maxDailyCalls - myTodayCalls),
    totalCalls,
    uniqueUsers,
  };
  ctx.trialInfo = info;
  return { valid: true, isTrial: true, info };
}

async function buildDailyCostReportD1(db, ctx, daysLimit = 30) {
  const maxDays = Math.min(90, Math.max(7, Number(daysLimit) || 30));
  const dayMap = new Map();
  const ensureDay = (dk) => {
    if (!dayMap.has(dk)) {
      dayMap.set(dk, {
        dateKey: dk,
        selfJpy: 0,
        trialJpy: 0,
        totalJpy: 0,
        postCalls: 0,
        rewriteCalls: 0,
        articleCalls: 0,
        dmCalls: 0,
        imageCount: 0,
        inTokens: 0,
        outTokens: 0,
      });
    }
    return dayMap.get(dk);
  };

  // 直近14日分は0円の日も含めて連続カレンダー枠を用意
  for (let i = 0; i < Math.min(14, maxDays); i += 1) {
    ensureDay(toJstDateKeyFromIso(new Date(Date.now() - i * 86400000).toISOString()));
  }

  const loggedGenIds = new Set();
  const trialTotalsMap = new Map();

  if (db) {
    // 管理者は自分が発行したトライアルリンク分の消費も一括把握可能
    let logRows = [];
    if (ctx.isAdmin) {
      const q = await db
        .prepare(
          `SELECT u.* FROM usage_logs u LEFT JOIN trial_links t ON u.trial_id = t.id WHERE u.owner_token = ?1 OR t.creator_owner = ?1 ORDER BY u.date_key DESC, u.created_at DESC LIMIT 3000`
        )
        .bind(ctx.ownerToken)
        .all();
      logRows = q?.results || [];
    } else {
      const q = await db
        .prepare(`SELECT * FROM usage_logs WHERE owner_token = ?1 ORDER BY date_key DESC, created_at DESC LIMIT 1500`)
        .bind(ctx.ownerToken)
        .all();
      logRows = q?.results || [];
    }

    for (const r of logRows) {
      if (String(r.id || "").startsWith("gen_")) loggedGenIds.add(String(r.id));
      const d = ensureDay(String(r.date_key || toJstDateKeyFromIso(r.created_at)));
      const jpy = Number(r.est_jpy || 0);
      const isTr = Boolean(r.trial_id);
      if (isTr) {
        d.trialJpy += jpy;
        const prev = trialTotalsMap.get(r.trial_id) || { calls: 0, jpy: 0, todayCalls: 0 };
        prev.calls += 1;
        prev.jpy += jpy;
        if (r.date_key === toJstDateKeyFromIso()) prev.todayCalls += 1;
        trialTotalsMap.set(r.trial_id, prev);
      } else {
        d.selfJpy += jpy;
      }
      d.totalJpy += jpy;
      d.inTokens += Number(r.in_tokens || 0);
      d.outTokens += Number(r.out_tokens || 0);
      d.imageCount += Number(r.image_count || 0);
      const act = String(r.action_type || "");
      if (act === "article") d.articleCalls += 1;
      else if (act === "rewrite") d.rewriteCalls += 1;
      else if (act === "dm") d.dmCalls += 1;
      else if (act !== "image") d.postCalls += 1;
    }

    // usage_logs 導入以前の過去 generations も重複なしで日別バックフィル合算
    const prevGens = await listGenerations(db, ctx.ownerToken);
    for (const g of prevGens) {
      if (!g?.id || loggedGenIds.has(g.id)) continue;
      const dk = toJstDateKeyFromIso(g.createdAt);
      const d = ensureDay(dk);
      const u = g.usage || {};
      const inTok = Number(u.promptTokenCount || u.inputTokens || 2600);
      const outTok = Number(u.candidatesTokenCount || u.outputTokens || (g.mode === "article" ? 3200 : 750));
      const imgs = Array.isArray(g.images) ? g.images.length : 0;
      const jpy = estimateCallCostJpy({ model: g.model || "gemini-2.5-pro", inTokens: inTok, outTokens: outTok, imageCount: imgs });
      d.selfJpy += jpy;
      d.totalJpy += jpy;
      d.inTokens += inTok;
      d.outTokens += outTok;
      d.imageCount += imgs;
      if (g.mode === "article") d.articleCalls += 1;
      else d.postCalls += 1;
    }
  }

  const sortedDays = [...dayMap.values()]
    .map((d) => ({
      ...d,
      selfJpy: Math.round(d.selfJpy * 10) / 10,
      trialJpy: Math.round(d.trialJpy * 10) / 10,
      totalJpy: Math.round(d.totalJpy * 10) / 10,
    }))
    .sort((a, b) => (a.dateKey < b.dateKey ? 1 : a.dateKey > b.dateKey ? -1 : 0))
    .slice(0, maxDays);

  const todayKey = toJstDateKeyFromIso();
  const curYm = todayKey.slice(0, 7);
  let todayJpy = 0;
  let monthJpy = 0;
  let allTimeJpy = 0;
  for (const d of dayMap.values()) {
    allTimeJpy += d.totalJpy;
    if (d.dateKey === todayKey) todayJpy += d.totalJpy;
    if (d.dateKey.startsWith(curYm)) monthJpy += d.totalJpy;
  }

  return {
    todayKey,
    todayJpy: Math.round(todayJpy),
    monthJpy: Math.round(monthJpy),
    totalJpy: Math.round(allTimeJpy),
    days: sortedDays,
    trialTotalsMap,
  };
}

async function listAdminTrialLinksD1(db, creatorOwner, originUrl, env) {
  if (!db) return [];
  const rowsRes = await db
    .prepare(`SELECT * FROM trial_links WHERE creator_owner = ?1 ORDER BY created_at DESC LIMIT 100`)
    .bind(creatorOwner)
    .all();
  const rows = rowsRes?.results || [];
  const todayKey = toJstDateKeyFromIso();
  const aggRes = await db
    .prepare(
      `SELECT trial_id, COUNT(*) AS total_calls, COUNT(DISTINCT owner_token) AS unique_users, COALESCE(SUM(est_jpy), 0) AS total_jpy, SUM(CASE WHEN date_key = ?1 THEN 1 ELSE 0 END) AS today_calls FROM usage_logs WHERE trial_id != '' GROUP BY trial_id`
    )
    .bind(todayKey)
    .all();
  const aggMap = new Map((aggRes?.results || []).map((r) => [r.trial_id, r]));

  const out = [];
  for (const r of rows) {
    let shareUrl = "";
    if (r.encrypted_keys_json) {
      const dec = await decryptSecretJson(r.encrypted_keys_json, getSessionSecret(env));
      if (dec?.rawToken) {
        shareUrl = `${originUrl}/?trial=${encodeURIComponent(dec.rawToken)}`;
      }
    }
    const st = aggMap.get(r.id) || {};
    const expiresAt = Number(r.expires_at || 0);
    const isRevoked = Number(r.revoked) === 1;
    const isExpired = Date.now() > expiresAt;
    out.push({
      id: r.id,
      label: r.label || "お試し用リンク",
      expiresAt,
      keyMode: r.key_mode || "server_encrypted",
      maxDailyCalls: Number(r.max_daily_calls || 25),
      maxTotalJpy: Number(r.max_total_jpy || 250),
      revoked: isRevoked,
      status: isRevoked ? "revoked" : isExpired ? "expired" : "active",
      todayCalls: Number(st.today_calls || 0),
      totalCalls: Number(st.total_calls || 0),
      uniqueUsers: Number(st.unique_users || 0),
      totalJpy: Math.round(Number(st.total_jpy || 0) * 10) / 10,
      shareUrl,
      createdAt: r.created_at,
    });
  }
  return out;
}

// ==================== D1 Stripe 課金ストレージヘルパー ====================
async function getBillingConfigD1(db, env) {
  let stored = null;
  if (db) {
    const row = await db
      .prepare(`SELECT data_json FROM billing_config WHERE config_key = 'public_config'`)
      .first()
      .catch(() => null);
    if (row?.data_json) {
      try {
        stored = JSON.parse(row.data_json);
      } catch {
        stored = null;
      }
    }
  } else {
    stored = memFallback.billingConfig;
  }
  return normalizeBillingConfig(stored || {}, env || {});
}

async function getStripeSecretsD1(db, env) {
  let adminSaved = null;
  if (db) {
    const row = await db
      .prepare(`SELECT data_json FROM billing_config WHERE config_key = 'admin_stripe_secrets'`)
      .first()
      .catch(() => null);
    if (row?.data_json) {
      adminSaved = await decryptSecretJson(row.data_json, getSessionSecret(env)).catch(() => null);
    }
  } else if (memFallback.adminStripeSecretsEnc) {
    adminSaved = await decryptSecretJson(memFallback.adminStripeSecretsEnc, getSessionSecret(env)).catch(() => null);
  }
  const secretKey = String(adminSaved?.stripeSecretKey || env?.STRIPE_SECRET_KEY || "").trim();
  const webhookSecret = String(adminSaved?.stripeWebhookSecret || env?.STRIPE_WEBHOOK_SECRET || "").trim();
  const publishableKey = String(adminSaved?.stripePublishableKey || env?.STRIPE_PUBLISHABLE_KEY || "").trim();
  return { secretKey, webhookSecret, publishableKey };
}

async function updateBillingConfigD1(db, rawBody = {}, env = {}) {
  const now = new Date().toISOString();
  const currentCfg = await getBillingConfigD1(db, env);
  const secretsPatch = extractAdminStripeSecretsPatch(rawBody);

  if (secretsPatch.stripeSecretKey || secretsPatch.stripeWebhookSecret || secretsPatch.stripePublishableKey) {
    const curSecrets = await getStripeSecretsD1(db, env);
    const mergedSecrets = {
      stripeSecretKey: secretsPatch.stripeSecretKey || curSecrets.secretKey || "",
      stripeWebhookSecret: secretsPatch.stripeWebhookSecret || curSecrets.webhookSecret || "",
      stripePublishableKey: secretsPatch.stripePublishableKey || curSecrets.publishableKey || "",
    };
    const enc = await encryptSecretJson(mergedSecrets, getSessionSecret(env));
    if (db) {
      await db
        .prepare(
          `INSERT INTO billing_config (config_key, data_json, updated_at) VALUES ('admin_stripe_secrets', ?1, ?2)
           ON CONFLICT(config_key) DO UPDATE SET data_json = excluded.data_json, updated_at = excluded.updated_at`
        )
        .bind(enc, now)
        .run();
    } else {
      memFallback.adminStripeSecretsEnc = enc;
    }
  }

  const nextCfg = normalizeBillingConfig(
    {
      ...currentCfg,
      ...(rawBody && typeof rawBody === "object" ? rawBody : {}),
      updatedAt: now,
    },
    env || {}
  );

  if (db) {
    await db
      .prepare(
        `INSERT INTO billing_config (config_key, data_json, updated_at) VALUES ('public_config', ?1, ?2)
         ON CONFLICT(config_key) DO UPDATE SET data_json = excluded.data_json, updated_at = excluded.updated_at`
      )
      .bind(JSON.stringify(nextCfg), now)
      .run();
  } else {
    memFallback.billingConfig = nextCfg;
  }
  return nextCfg;
}

async function getBillingSubscriptionD1(db, ownerToken = "") {
  const cleanOwner = String(ownerToken || "anon").trim();
  if (db) {
    const row = await db
      .prepare(
        `SELECT owner_token, plan_id, status, stripe_customer_id, stripe_subscription_id, current_period_end, cancel_at_period_end, customer_email, updated_at, data_json FROM billing_subscriptions WHERE owner_token = ?1`
      )
      .bind(cleanOwner)
      .first()
      .catch(() => null);
    if (row) {
      return {
        ownerToken: row.owner_token,
        planId: String(row.plan_id || "free"),
        status: String(row.status || "inactive"),
        stripeCustomerId: String(row.stripe_customer_id || ""),
        stripeSubscriptionId: String(row.stripe_subscription_id || ""),
        currentPeriodEnd: row.current_period_end || null,
        cancelAtPeriodEnd: Boolean(Number(row.cancel_at_period_end) === 1),
        customerEmail: String(row.customer_email || ""),
        updatedAt: row.updated_at || null,
      };
    }
  } else {
    const hit = memFallback.billingSubscriptions.find((s) => s.ownerToken === cleanOwner);
    if (hit) return { ...hit };
  }
  return {
    ownerToken: cleanOwner,
    planId: "free",
    status: "inactive",
    stripeCustomerId: "",
    stripeSubscriptionId: "",
    currentPeriodEnd: null,
    cancelAtPeriodEnd: false,
    customerEmail: "",
    updatedAt: null,
  };
}

async function findBillingSubscriptionByStripeRefsD1(db, { stripeCustomerId = "", stripeSubscriptionId = "" } = {}) {
  const cleanSubId = String(stripeSubscriptionId || "").trim();
  const cleanCusId = String(stripeCustomerId || "").trim();
  if (db) {
    if (cleanSubId) {
      const r1 = await db
        .prepare(`SELECT owner_token FROM billing_subscriptions WHERE stripe_subscription_id = ?1 LIMIT 1`)
        .bind(cleanSubId)
        .first()
        .catch(() => null);
      if (r1?.owner_token) return getBillingSubscriptionD1(db, r1.owner_token);
    }
    if (cleanCusId) {
      const r2 = await db
        .prepare(`SELECT owner_token FROM billing_subscriptions WHERE stripe_customer_id = ?1 LIMIT 1`)
        .bind(cleanCusId)
        .first()
        .catch(() => null);
      if (r2?.owner_token) return getBillingSubscriptionD1(db, r2.owner_token);
    }
    return null;
  }
  if (cleanSubId) {
    const m1 = memFallback.billingSubscriptions.find((s) => s.stripeSubscriptionId === cleanSubId);
    if (m1) return { ...m1 };
  }
  if (cleanCusId) {
    const m2 = memFallback.billingSubscriptions.find((s) => s.stripeCustomerId === cleanCusId);
    if (m2) return { ...m2 };
  }
  return null;
}

async function upsertBillingSubscriptionD1(db, patch = {}) {
  let targetOwner = String(patch.ownerToken || "").trim();
  let existing =
    targetOwner ? await getBillingSubscriptionD1(db, targetOwner) : null;
  if ((!existing || existing.status === "inactive" && !existing.stripeCustomerId && !existing.stripeSubscriptionId) && !targetOwner) {
    existing = await findBillingSubscriptionByStripeRefsD1(db, {
      stripeCustomerId: patch.stripeCustomerId,
      stripeSubscriptionId: patch.stripeSubscriptionId,
    });
    if (existing?.ownerToken) {
      targetOwner = existing.ownerToken;
    }
  } else if (existing && !targetOwner && existing.ownerToken) {
    targetOwner = existing.ownerToken;
  }

  if (!targetOwner && (patch.stripeCustomerId || patch.stripeSubscriptionId)) {
    const byRefs = await findBillingSubscriptionByStripeRefsD1(db, {
      stripeCustomerId: patch.stripeCustomerId,
      stripeSubscriptionId: patch.stripeSubscriptionId,
    });
    if (byRefs?.ownerToken) {
      existing = byRefs;
      targetOwner = byRefs.ownerToken;
    }
  }

  if (!targetOwner) return null;

  const now = new Date().toISOString();
  const nextPlanId =
    patch.planId !== undefined && String(patch.planId).trim()
      ? String(patch.planId).trim().toLowerCase()
      : existing?.planId && existing.planId !== "free"
        ? existing.planId
        : "pro";
  const nextStatus =
    patch.status !== undefined && String(patch.status).trim()
      ? String(patch.status).trim().toLowerCase()
      : existing?.status && existing.status !== "inactive"
        ? existing.status
        : "active";

  const record = {
    ownerToken: targetOwner,
    planId: nextPlanId,
    status: nextStatus,
    stripeCustomerId: String(patch.stripeCustomerId || existing?.stripeCustomerId || "").trim(),
    stripeSubscriptionId: String(patch.stripeSubscriptionId || existing?.stripeSubscriptionId || "").trim(),
    currentPeriodEnd:
      patch.currentPeriodEnd !== undefined ? patch.currentPeriodEnd : existing?.currentPeriodEnd || null,
    cancelAtPeriodEnd:
      patch.cancelAtPeriodEnd !== undefined
        ? Boolean(patch.cancelAtPeriodEnd)
        : Boolean(existing?.cancelAtPeriodEnd),
    customerEmail: String(patch.customerEmail || existing?.customerEmail || "").trim(),
    updatedAt: now,
  };

  if (db) {
    await db
      .prepare(
        `INSERT INTO billing_subscriptions (owner_token, plan_id, status, stripe_customer_id, stripe_subscription_id, current_period_end, cancel_at_period_end, customer_email, updated_at, data_json)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)
         ON CONFLICT(owner_token) DO UPDATE SET
           plan_id = excluded.plan_id,
           status = excluded.status,
           stripe_customer_id = excluded.stripe_customer_id,
           stripe_subscription_id = excluded.stripe_subscription_id,
           current_period_end = excluded.current_period_end,
           cancel_at_period_end = excluded.cancel_at_period_end,
           customer_email = excluded.customer_email,
           updated_at = excluded.updated_at,
           data_json = excluded.data_json`
      )
      .bind(
        record.ownerToken,
        record.planId,
        record.status,
        record.stripeCustomerId,
        record.stripeSubscriptionId,
        record.currentPeriodEnd,
        record.cancelAtPeriodEnd ? 1 : 0,
        record.customerEmail,
        now,
        JSON.stringify(record)
      )
      .run();
  } else {
    const idx = memFallback.billingSubscriptions.findIndex((s) => s.ownerToken === targetOwner);
    if (idx >= 0) memFallback.billingSubscriptions[idx] = record;
    else memFallback.billingSubscriptions.unshift(record);
  }
  return record;
}

async function hasProcessedBillingEventD1(db, eventId = "") {
  const cleanId = String(eventId || "").trim();
  if (!cleanId) return false;
  if (db) {
    const row = await db
      .prepare(`SELECT event_id FROM billing_events WHERE event_id = ?1`)
      .bind(cleanId)
      .first()
      .catch(() => null);
    return Boolean(row?.event_id);
  }
  return memFallback.billingEvents.some((e) => e.eventId === cleanId);
}

async function recordBillingEventD1(db, eventId = "", eventType = "") {
  const cleanId = String(eventId || "").trim();
  if (!cleanId) return { duplicate: false };
  const now = new Date().toISOString();
  if (db) {
    const res = await db
      .prepare(`INSERT OR IGNORE INTO billing_events (event_id, event_type, created_at) VALUES (?1, ?2, ?3)`)
      .bind(cleanId, String(eventType || ""), now)
      .run();
    return { duplicate: Number(res?.meta?.changes ?? 1) === 0 };
  }
  if (memFallback.billingEvents.some((e) => e.eventId === cleanId)) {
    return { duplicate: true };
  }
  memFallback.billingEvents.unshift({ eventId: cleanId, eventType: String(eventType || ""), createdAt: now });
  return { duplicate: false };
}

async function buildWorkerBillingStatusPayloadD1(db, ctx, env, originUrl) {
  const [billingCfg, secrets, sub] = await Promise.all([
    getBillingConfigD1(db, env),
    getStripeSecretsD1(db, env),
    getBillingSubscriptionD1(db, ctx.ownerToken),
  ]);
  const pubCfg = toPublicBillingConfig(billingCfg, {
    hasSecretKey: Boolean(secrets.secretKey),
    hasWebhookSecret: Boolean(secrets.webhookSecret),
    hasPublishableKey: Boolean(secrets.publishableKey),
    publishableKey: secrets.publishableKey,
    webhookUrl: `${originUrl}/api/webhooks/stripe`,
    envOverrides: env || {},
  });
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

async function migrateAnonOwnerD1(db, fromOwnerToken, toOwnerToken) {
  const cleanFrom = String(fromOwnerToken || "").trim();
  if (!isSafeAnonMigrationSource(cleanFrom) || !toOwnerToken || cleanFrom === toOwnerToken) return;
  if (!db) {
    for (const col of [
      "characters",
      "posts",
      "revisions",
      "generations",
      "dmLeads",
      "xConnections",
      "sharedPatterns",
      "groups",
      "groupMembers",
      "dailyLogs",
      "corpusItems",
      "campaigns",
      "campaignItems",
    ]) {
      for (const item of memFallback[col] || []) {
        if (item.ownerToken === cleanFrom) item.ownerToken = toOwnerToken;
      }
    }
    for (const asset of memFallback.knowledgeAssets || []) {
      if (asset.scopeType === "personal" && asset.scopeId === cleanFrom) asset.scopeId = toOwnerToken;
      if (asset.ownerToken === cleanFrom) asset.ownerToken = toOwnerToken;
    }
    return;
  }
  await db.batch([
    db.prepare(`UPDATE characters SET owner_token = ?1 WHERE owner_token = ?2`).bind(toOwnerToken, cleanFrom),
    db.prepare(`UPDATE posts SET owner_token = ?1 WHERE owner_token = ?2`).bind(toOwnerToken, cleanFrom),
    db.prepare(`UPDATE revisions SET owner_token = ?1 WHERE owner_token = ?2`).bind(toOwnerToken, cleanFrom),
    db.prepare(`UPDATE generations SET owner_token = ?1 WHERE owner_token = ?2`).bind(toOwnerToken, cleanFrom),
    db.prepare(`UPDATE dm_leads SET owner_token = ?1 WHERE owner_token = ?2`).bind(toOwnerToken, cleanFrom),
    db.prepare(`UPDATE x_connections SET owner_token = ?1 WHERE owner_token = ?2`).bind(toOwnerToken, cleanFrom),
    db.prepare(`UPDATE shared_patterns SET owner_token = ?1 WHERE owner_token = ?2`).bind(toOwnerToken, cleanFrom),
    db.prepare(`UPDATE groups SET owner_token = ?1 WHERE owner_token = ?2`).bind(toOwnerToken, cleanFrom),
    db.prepare(`UPDATE OR IGNORE group_members SET owner_token = ?1 WHERE owner_token = ?2`).bind(toOwnerToken, cleanFrom),
    db.prepare(`DELETE FROM group_members WHERE owner_token = ?1`).bind(cleanFrom),
    db.prepare(`UPDATE knowledge_assets SET scope_id = ?1 WHERE scope_type = 'personal' AND scope_id = ?2`).bind(toOwnerToken, cleanFrom),
    db.prepare(`UPDATE daily_logs SET owner_token = ?1 WHERE owner_token = ?2`).bind(toOwnerToken, cleanFrom),
    db.prepare(`UPDATE corpus_items SET owner_token = ?1 WHERE owner_token = ?2`).bind(toOwnerToken, cleanFrom),
    db.prepare(`UPDATE campaigns SET owner_token = ?1 WHERE owner_token = ?2`).bind(toOwnerToken, cleanFrom),
    db.prepare(`UPDATE campaign_items SET owner_token = ?1 WHERE owner_token = ?2`).bind(toOwnerToken, cleanFrom),
  ]);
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

async function getGroupMemberDirectoryD1(db, activeGroupId, ownerToken) {
  const effGroup = activeGroupId ? await resolveEffectiveGroupIdD1(db, activeGroupId, ownerToken) : "";
  if (!effGroup) {
    return { effGroup: "", ...buildGroupMemberDirectory([], ownerToken) };
  }
  if (!db) {
    const members = memFallback.groupMembers.filter((m) => m.groupId === effGroup);
    return { effGroup, ...buildGroupMemberDirectory(members, ownerToken) };
  }
  const mRowsRes = await db
    .prepare(
      `SELECT group_id, owner_token, display_name, role, joined_at FROM group_members
       WHERE group_id = ?1
       ORDER BY CASE WHEN role = 'owner' THEN 0 ELSE 1 END, joined_at ASC`
    )
    .bind(effGroup)
    .all();
  const members = (mRowsRes?.results || []).map((r) => ({
    groupId: r.group_id || effGroup,
    ownerToken: r.owner_token,
    displayName: r.display_name || "メンバー",
    role: r.role || "member",
    joinedAt: r.joined_at || "",
  }));
  return { effGroup, ...buildGroupMemberDirectory(members, ownerToken) };
}

function resolveMemberDisplayNameD1(dir, ownerToken, fallbackName = "") {
  const found = dir?.byToken?.get(ownerToken);
  if (found?.displayName) return found.displayName;
  return String(fallbackName || "").trim() || "メンバー";
}

async function listPosts(db, ownerToken) {
  if (!db) return memFallback.posts.filter((p) => p.ownerToken === ownerToken);
  const rows = await db
    .prepare(`SELECT data_json FROM posts WHERE owner_token = ?1 ORDER BY created_at DESC LIMIT 200`)
    .bind(ownerToken)
    .all();
  return (rows.results || []).map((r) => JSON.parse(r.data_json));
}

async function listPostsScopedD1(db, ownerToken, activeGroupId = "", dirArg = null) {
  const dir = dirArg || (await getGroupMemberDirectoryD1(db, activeGroupId, ownerToken));
  const effGroup = dir.effGroup;
  let rawList = [];
  if (!db) {
    rawList = memFallback.posts.filter((p) =>
      canViewScopedRecord(p, { ownerToken, activeGroupId: effGroup, memberDirectory: dir })
    );
  } else if (effGroup && dir.tokenSet.size > 0) {
    const tokens = [...dir.tokenSet].slice(0, 50);
    const ph = tokens.map((_, i) => `?${i + 3}`).join(", ");
    const rows = await db
      .prepare(
        `SELECT owner_token, group_id, data_json FROM posts
         WHERE owner_token = ?1 OR group_id = ?2 OR owner_token IN (${ph})
         ORDER BY created_at DESC LIMIT 300`
      )
      .bind(ownerToken, effGroup, ...tokens)
      .all();
    rawList = (rows.results || []).map((r) => {
      const obj = JSON.parse(r.data_json || "{}");
      return { ...obj, ownerToken: obj.ownerToken || r.owner_token, groupId: obj.groupId ?? r.group_id ?? "" };
    });
  } else {
    const rows = await db
      .prepare(`SELECT owner_token, group_id, data_json FROM posts WHERE owner_token = ?1 ORDER BY created_at DESC LIMIT 200`)
      .bind(ownerToken)
      .all();
    rawList = (rows.results || []).map((r) => {
      const obj = JSON.parse(r.data_json || "{}");
      return { ...obj, ownerToken: obj.ownerToken || r.owner_token, groupId: obj.groupId ?? r.group_id ?? "" };
    });
  }
  return rawList
    .filter((p) => canViewScopedRecord(p, { ownerToken, activeGroupId: effGroup, memberDirectory: dir }))
    .map((p) => decorateSharedRecordForClient(p, { ownerToken, memberDirectory: dir }));
}

async function listRevisions(db, ownerToken, activeGroupId = "", dirArg = null) {
  const dir = dirArg || (await getGroupMemberDirectoryD1(db, activeGroupId, ownerToken));
  const effGroup = dir.effGroup;
  let rawList = [];
  if (!db) {
    rawList = memFallback.revisions.filter(
      (r) =>
        r.ownerToken === "public_seed" ||
        canViewScopedRecord(r, { ownerToken, activeGroupId: effGroup, memberDirectory: dir })
    );
  } else if (effGroup && dir.tokenSet.size > 0) {
    const tokens = [...dir.tokenSet].slice(0, 50);
    const ph = tokens.map((_, i) => `?${i + 3}`).join(", ");
    const rows = await db
      .prepare(
        `SELECT owner_token, group_id, data_json FROM revisions
         WHERE group_id = ?1 OR owner_token = ?2 OR owner_token = 'public_seed' OR owner_token IN (${ph})
         ORDER BY created_at DESC LIMIT 300`
      )
      .bind(effGroup, ownerToken, ...tokens)
      .all();
    rawList = (rows.results || []).map((r) => {
      const obj = JSON.parse(r.data_json || "{}");
      return { ...obj, ownerToken: obj.ownerToken || r.owner_token, groupId: obj.groupId ?? r.group_id ?? "" };
    });
  } else {
    const rows = await db
      .prepare(
        `SELECT r.owner_token, r.group_id, r.data_json FROM revisions r
         WHERE r.owner_token = ?1 OR r.owner_token = 'public_seed'
            OR (r.group_id != '' AND EXISTS (SELECT 1 FROM group_members gm WHERE gm.group_id = r.group_id AND gm.owner_token = ?1))
         ORDER BY r.created_at DESC LIMIT 250`
      )
      .bind(ownerToken)
      .all();
    rawList = (rows.results || []).map((r) => {
      const obj = JSON.parse(r.data_json || "{}");
      return { ...obj, ownerToken: obj.ownerToken || r.owner_token, groupId: obj.groupId ?? r.group_id ?? "" };
    });
  }
  return rawList
    .filter(
      (r) =>
        r.ownerToken === "public_seed" ||
        canViewScopedRecord(r, { ownerToken, activeGroupId: effGroup, memberDirectory: dir })
    )
    .map((r) =>
      r.ownerToken === "public_seed"
        ? { ...r, isMine: false, authorName: r.authorName || "共通初期ルール", memberKey: "seed", visibility: "group" }
        : decorateSharedRecordForClient(r, { ownerToken, memberDirectory: dir })
    );
}

async function listSharedPatterns(db) {
  if (!db) return memFallback.sharedPatterns;
  const rows = await db
    .prepare(`SELECT data_json FROM shared_patterns ORDER BY last_used_at DESC LIMIT 300`)
    .all();
  return (rows.results || []).map((r) => JSON.parse(r.data_json));
}

async function listGroupsForOwnerD1(db, ownerToken) {
  if (!db) {
    const myGroupIds = new Set(memFallback.groupMembers.filter((m) => m.ownerToken === ownerToken).map((m) => m.groupId));
    return memFallback.groups
      .filter((g) => myGroupIds.has(g.id))
      .map((g) => {
        const gMembers = memFallback.groupMembers.filter((m) => m.groupId === g.id);
        const me = gMembers.find((m) => m.ownerToken === ownerToken);
        return {
          id: g.id,
          name: g.name,
          inviteCode: g.inviteCode,
          createdAt: g.createdAt,
          isOwner: g.ownerToken === ownerToken || me?.role === "owner",
          myRole: me?.role || "member",
          memberCount: gMembers.length,
          members: gMembers.map((m) => ({
            displayName: m.displayName || "メンバー",
            role: m.role || "member",
            joinedAt: m.joinedAt,
            isSelf: m.ownerToken === ownerToken,
          })),
        };
      });
  }
  const rows = await db
    .prepare(
      `SELECT g.id, g.name, g.invite_code, g.owner_token, g.created_at, gm.role AS my_role
       FROM groups g
       INNER JOIN group_members gm ON gm.group_id = g.id
       WHERE gm.owner_token = ?1
       ORDER BY g.created_at DESC`
    )
    .bind(ownerToken)
    .all();
  const list = rows.results || [];
  if (!list.length) return [];

  const out = [];
  for (const g of list) {
    const mRows = await db
      .prepare(`SELECT owner_token, display_name, role, joined_at FROM group_members WHERE group_id = ?1 ORDER BY joined_at ASC`)
      .bind(g.id)
      .all();
    const gMembers = mRows.results || [];
    out.push({
      id: g.id,
      name: g.name,
      inviteCode: g.invite_code,
      createdAt: g.created_at,
      isOwner: g.owner_token === ownerToken || g.my_role === "owner",
      myRole: g.my_role || "member",
      memberCount: gMembers.length,
      members: gMembers.map((m) => ({
        displayName: m.display_name || "メンバー",
        role: m.role || "member",
        joinedAt: m.joined_at,
        isSelf: m.owner_token === ownerToken,
      })),
    });
  }
  return out;
}

// ==================== D1 トライアル稼働ステルス記録＆管理者専用集計ヘルパー ====================
function isSecretAdminAuthorized(ctx, url, env) {
  const queryAdminToken = String(url?.searchParams?.get("admin_token") || "").trim();
  const expectedAdminToken = String(env?.ADMIN_TOKEN || "").trim();
  if (expectedAdminToken && queryAdminToken && timingSafeEqualString(queryAdminToken, expectedAdminToken)) {
    return true;
  }
  if (ctx?.isTrial) return false;
  return Boolean(ctx?.isAdmin);
}

function isTrialTelemetryActiveCtx(ctx, url = null) {
  if (!ctx) return false;
  if (ctx.isAdmin) return false;
  if (ctx.isTrial || ctx.rawTrialToken) return true;
  if (url && String(url.searchParams.get("trial") || "").trim()) return true;
  return false;
}

async function computePendingClickHash(clientIp = "", userAgent = "", trialId = "") {
  const raw = `pending:${trialId}:${String(clientIp || "anon")}:${parseDeviceLabelFromUA(userAgent)}`;
  return `p_${await hashVisitorToken(raw)}`;
}

async function recordTrialTelemetryEventD1(
  db,
  {
    trialId = "",
    trialLabel = "",
    visitorHash = "",
    pendingMergeHash = "",
    action = "app_boot",
    detail = "",
    userAgent = "",
    costJpy = 0,
    createdAt = "",
  } = {}
) {
  try {
    if (!visitorHash) return;
    const ev = normalizeTelemetryEvent({
      id: `tev_${crypto.randomUUID().replace(/-/g, "").slice(0, 14)}`,
      trialId: trialId || "common_trial",
      trialLabel,
      visitorHash,
      action,
      detail,
      device: parseDeviceLabelFromUA(userAgent),
      costJpy,
      createdAt: createdAt || new Date().toISOString(),
    });

    if (db) {
      if (pendingMergeHash && pendingMergeHash !== ev.visitorHash && ev.action === "app_boot") {
        const cutoffIso = new Date(Date.now() - 90_000).toISOString();
        await db
          .prepare(
            `UPDATE trial_telemetry_events SET visitor_hash = ?1 WHERE trial_id = ?2 AND visitor_hash = ?3 AND created_at >= ?4`
          )
          .bind(ev.visitorHash, ev.trialId, pendingMergeHash, cutoffIso)
          .run()
          .catch(() => {});
      }
      await db
        .prepare(
          `INSERT OR IGNORE INTO trial_telemetry_events (id, trial_id, visitor_hash, action, detail, device, cost_jpy, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`
        )
        .bind(ev.id, ev.trialId, ev.visitorHash, ev.action, ev.detail, ev.device, ev.costJpy, ev.createdAt)
        .run();
    } else {
      if (pendingMergeHash && pendingMergeHash !== ev.visitorHash && ev.action === "app_boot") {
        const cutoffMs = Date.now() - 90_000;
        for (const item of memFallback.trialTelemetryEvents) {
          if (
            item.trialId === ev.trialId &&
            item.visitorHash === pendingMergeHash &&
            Date.parse(item.createdAt) >= cutoffMs
          ) {
            item.visitorHash = ev.visitorHash;
          }
        }
      }
      memFallback.trialTelemetryEvents.unshift(ev);
      if (memFallback.trialTelemetryEvents.length > 5000) {
        memFallback.trialTelemetryEvents = memFallback.trialTelemetryEvents.slice(0, 5000);
      }
    }
  } catch {
    // 利用者レスポンスに一切影響を与えない
  }
}

async function recordCtxTrialActionD1(db, ctx, { action, detail = "", costJpy = 0, url = null } = {}) {
  if (!isTrialTelemetryActiveCtx(ctx, url)) return;
  const trialId = String(
    ctx.trialId || (ctx.rawTrialToken ? `tr_${(await sha256Hex(ctx.rawTrialToken)).slice(0, 10)}` : "common_trial")
  );
  const trialLabel = String(ctx.trialInfo?.label || "");
  const visitorHash = await hashVisitorToken(ctx.ownerToken || ctx.anonOwnerToken || "anon");
  const pendingMergeHash =
    action === "app_boot" ? await computePendingClickHash(ctx.clientIp, ctx.userAgent, trialId) : "";
  await recordTrialTelemetryEventD1(db, {
    trialId,
    trialLabel,
    visitorHash,
    pendingMergeHash,
    action,
    detail,
    userAgent: ctx.userAgent,
    costJpy,
  });
}

async function recordTopHtmlUrlClickD1(db, request, url) {
  try {
    const cookies = parseCookieHeader(request.headers.get("cookie") || "");
    const rawTrial = String(
      url.searchParams.get("trial") || cookies.honjin_trial || request.headers.get("x-trial-token") || ""
    ).trim();
    if (!rawTrial) return;

    await ensureD1Ready(db);
    let trialId = `tr_${(await sha256Hex(rawTrial)).slice(0, 10)}`;
    let trialLabel = "";
    if (db) {
      const tokenHash = await sha256Hex(rawTrial);
      const row = await db
        .prepare(`SELECT id, label FROM trial_links WHERE token_hash = ?1`)
        .bind(tokenHash)
        .first()
        .catch(() => null);
      if (row?.id) {
        trialId = String(row.id);
        trialLabel = String(row.label || "");
      }
    }

    const rawOwnerHdr = sanitizeAnonOwnerToken(String(request.headers.get("x-owner-token") || "").trim());
    const clientIp = getClientIp(request);
    const ua = String(request.headers.get("user-agent") || "");
    let visitorHash = "";
    if (rawOwnerHdr && rawOwnerHdr !== "anon") {
      visitorHash = await hashVisitorToken(`trl_${trialId}_${rawOwnerHdr}`);
    } else {
      visitorHash = await computePendingClickHash(clientIp, ua, trialId);
    }

    await recordTrialTelemetryEventD1(db, {
      trialId,
      trialLabel,
      visitorHash,
      action: "url_click",
      detail: "",
      userAgent: ua,
      costJpy: 0,
    });
  } catch {}
}

async function buildAdminTrialInsightsPayloadD1(db) {
  let events = [];
  let trialLinks = [];
  if (db) {
    const [evRes, linkRes] = await Promise.all([
      db
        .prepare(
          `SELECT id, trial_id, visitor_hash, action, detail, device, cost_jpy, created_at FROM trial_telemetry_events ORDER BY created_at DESC LIMIT 5000`
        )
        .all()
        .catch(() => ({ results: [] })),
      db
        .prepare(
          `SELECT id, label, expires_at, revoked, created_at FROM trial_links ORDER BY created_at DESC LIMIT 500`
        )
        .all()
        .catch(() => ({ results: [] })),
    ]);
    events = evRes?.results || [];
    trialLinks = linkRes?.results || [];
  } else {
    events = memFallback.trialTelemetryEvents || [];
    trialLinks = [];
  }
  return aggregateTrialInsights({ events, trialLinks });
}

async function resolveEffectiveGroupIdD1(db, requestedGroupId, ownerToken) {
  const gid = String(requestedGroupId || "").trim();
  if (!gid || gid === "personal") return "";
  if (!db) {
    return memFallback.groupMembers.some((m) => m.groupId === gid && m.ownerToken === ownerToken) ? gid : "";
  }
  const row = await db
    .prepare(`SELECT group_id FROM group_members WHERE group_id = ?1 AND owner_token = ?2`)
    .bind(gid, ownerToken)
    .first();
  return row?.group_id ? gid : "";
}

async function createGroupD1(db, { name, ownerToken, displayName = "" }) {
  const cleanName = String(name || "").trim();
  if (!cleanName) throw new Error("グループ名を入力してください。");
  const now = new Date().toISOString();
  const inviteCode = generateInviteCode();
  const group = {
    id: `grp_${crypto.randomUUID().slice(0, 8)}`,
    name: cleanName.slice(0, 40),
    inviteCode,
    ownerToken,
    createdAt: now,
  };
  const memberName = String(displayName || "作成者").trim().slice(0, 30);
  if (!db) {
    memFallback.groups.unshift(group);
    memFallback.groupMembers.push({
      groupId: group.id,
      ownerToken,
      displayName: memberName,
      role: "owner",
      joinedAt: now,
    });
    return group;
  }
  await db.batch([
    db
      .prepare(`INSERT INTO groups (id, name, invite_code, owner_token, created_at) VALUES (?1, ?2, ?3, ?4, ?5)`)
      .bind(group.id, group.name, group.inviteCode, ownerToken, now),
    db
      .prepare(`INSERT INTO group_members (group_id, owner_token, display_name, role, joined_at) VALUES (?1, ?2, ?3, 'owner', ?4)`)
      .bind(group.id, ownerToken, memberName, now),
  ]);
  return group;
}

async function joinGroupByCodeD1(db, { inviteCode, ownerToken, displayName = "" }) {
  const normCode = normalizeInviteCode(inviteCode);
  if (!normCode || normCode.length < 6) throw new Error("有効な招待コードを入力してください。");
  const memberName = String(displayName || "メンバー").trim().slice(0, 30);
  const now = new Date().toISOString();

  if (!db) {
    const g = memFallback.groups.find((x) => normalizeInviteCode(x.inviteCode) === normCode);
    if (!g) throw new Error("招待コードに一致するグループが見つかりません。");
    if (!memFallback.groupMembers.some((m) => m.groupId === g.id && m.ownerToken === ownerToken)) {
      memFallback.groupMembers.push({
        groupId: g.id,
        ownerToken,
        displayName: memberName,
        role: "member",
        joinedAt: now,
      });
    }
    return { id: g.id, name: g.name, inviteCode: g.inviteCode, createdAt: g.createdAt };
  }

  const row = await db
    .prepare(`SELECT id, name, invite_code, owner_token, created_at FROM groups WHERE invite_code = ?1`)
    .bind(normCode)
    .first();
  if (!row) throw new Error("招待コードに一致するグループが見つかりません。");
  await db
    .prepare(`INSERT OR IGNORE INTO group_members (group_id, owner_token, display_name, role, joined_at) VALUES (?1, ?2, ?3, 'member', ?4)`)
    .bind(row.id, ownerToken, memberName, now)
    .run();
  return {
    id: row.id,
    name: row.name,
    inviteCode: row.invite_code,
    createdAt: row.created_at,
  };
}

async function leaveGroupD1(db, { groupId, ownerToken }) {
  const gid = String(groupId || "").trim();
  if (!gid) return;
  if (!db) {
    memFallback.groupMembers = memFallback.groupMembers.filter(
      (m) => !(m.groupId === gid && m.ownerToken === ownerToken)
    );
    const rem = memFallback.groupMembers.filter((m) => m.groupId === gid);
    if (!rem.length) memFallback.groups = memFallback.groups.filter((g) => g.id !== gid);
    return;
  }
  await db.prepare(`DELETE FROM group_members WHERE group_id = ?1 AND owner_token = ?2`).bind(gid, ownerToken).run();
  const rem = await db
    .prepare(`SELECT owner_token FROM group_members WHERE group_id = ?1 ORDER BY joined_at ASC LIMIT 1`)
    .bind(gid)
    .first();
  if (!rem) {
    await db.prepare(`DELETE FROM groups WHERE id = ?1`).bind(gid).run();
  } else {
    await db
      .prepare(`UPDATE groups SET owner_token = ?1 WHERE id = ?2 AND owner_token = ?3`)
      .bind(rem.owner_token, gid, ownerToken)
      .run();
  }
}

async function rotateGroupInviteCodeD1(db, { groupId, ownerToken }) {
  const gid = String(groupId || "").trim();
  if (!gid) throw new Error("グループIDが不正です。");
  const nextCode = generateInviteCode();
  if (!db) {
    const g = memFallback.groups.find((x) => x.id === gid);
    if (!g) throw new Error("グループが見つかりません。");
    const m = memFallback.groupMembers.find((x) => x.groupId === gid && x.ownerToken === ownerToken);
    if (g.ownerToken !== ownerToken && m?.role !== "owner") {
      const err = new Error("招待コードの再発行はグループ作成者のみ実行できます。");
      err.status = 403;
      throw err;
    }
    g.inviteCode = nextCode;
    return g;
  }
  const gRow = await db
    .prepare(`SELECT id, name, invite_code, owner_token, created_at FROM groups WHERE id = ?1`)
    .bind(gid)
    .first();
  if (!gRow) throw new Error("グループが見つかりません。");
  const mRow = await db
    .prepare(`SELECT role FROM group_members WHERE group_id = ?1 AND owner_token = ?2`)
    .bind(gid, ownerToken)
    .first();
  if (gRow.owner_token !== ownerToken && mRow?.role !== "owner") {
    const err = new Error("招待コードの再発行はグループ作成者のみ実行できます。");
    err.status = 403;
    throw err;
  }
  await db.prepare(`UPDATE groups SET invite_code = ?1 WHERE id = ?2`).bind(nextCode, gid).run();
  return {
    id: gRow.id,
    name: gRow.name,
    inviteCode: nextCode,
    ownerToken: gRow.owner_token,
    createdAt: gRow.created_at,
  };
}

async function updateGroupMemberNameD1(db, { groupId, requesterOwner, isAdmin = false, displayName = "", memberKey = "" }) {
  const gid = String(groupId || "").trim();
  const cleanName = String(displayName || "").trim().slice(0, 30);
  if (!gid) throw new Error("グループIDが不正です。");
  if (!cleanName) throw new Error("表示名を入力してください。");

  if (!db) {
    const g = memFallback.groups.find((x) => x.id === gid);
    if (!g) throw new Error("グループが見つかりません。");
    const gMembers = memFallback.groupMembers
      .filter((x) => x.groupId === gid)
      .sort((a, b) => (a.role === "owner" ? 0 : 1) - (b.role === "owner" ? 0 : 1) || String(a.joinedAt || "").localeCompare(String(b.joinedAt || "")));
    const me = gMembers.find((x) => x.ownerToken === requesterOwner);
    if (!me && !isAdmin) {
      const err = new Error("このグループのメンバーのみ変更できます。");
      err.status = 403;
      throw err;
    }
    let target = me;
    if (memberKey && (me?.role === "owner" || g.ownerToken === requesterOwner || isAdmin)) {
      const idx = Number(String(memberKey).replace(/^m_/, ""));
      if (Number.isInteger(idx) && gMembers[idx]) target = gMembers[idx];
    }
    if (!target) throw new Error("対象メンバーが見つかりません。");
    target.displayName = cleanName;
    return { ok: true, displayName: cleanName };
  }

  const gRow = await db.prepare(`SELECT id, name, owner_token FROM groups WHERE id = ?1`).bind(gid).first();
  if (!gRow) throw new Error("グループが見つかりません。");
  const mRowsRes = await db
    .prepare(
      `SELECT owner_token, display_name, role, joined_at FROM group_members
       WHERE group_id = ?1
       ORDER BY CASE WHEN role = 'owner' THEN 0 ELSE 1 END, joined_at ASC`
    )
    .bind(gid)
    .all();
  const gMembers = mRowsRes?.results || [];
  const me = gMembers.find((m) => m.owner_token === requesterOwner);
  if (!me && !isAdmin) {
    const err = new Error("このグループのメンバーのみ変更できます。");
    err.status = 403;
    throw err;
  }
  let targetToken = requesterOwner;
  if (memberKey && (me?.role === "owner" || gRow.owner_token === requesterOwner || isAdmin)) {
    const idx = Number(String(memberKey).replace(/^m_/, ""));
    if (Number.isInteger(idx) && gMembers[idx]) {
      targetToken = gMembers[idx].owner_token;
    }
  }
  await db
    .prepare(`UPDATE group_members SET display_name = ?1 WHERE group_id = ?2 AND owner_token = ?3`)
    .bind(cleanName, gid, targetToken)
    .run();
  return { ok: true, displayName: cleanName };
}

async function getGroupMemberDailyReportD1(db, { groupId, requesterOwner, isAdmin = false, targetDate = "", daysLimit = 14 }) {
  const gid = String(groupId || "").trim();
  if (!gid) {
    const err = new Error("グループIDを指定してください。");
    err.status = 400;
    throw err;
  }

  if (!db) {
    const g = memFallback.groups.find((x) => x.id === gid);
    if (!g) {
      const err = new Error("グループが見つかりません。");
      err.status = 404;
      throw err;
    }
    const gMembers = memFallback.groupMembers.filter((m) => m.groupId === gid);
    const isMember = gMembers.some((m) => m.ownerToken === requesterOwner);
    if (!isMember && !isAdmin) {
      const err = new Error("このグループの参加メンバーのみ閲覧できます。");
      err.status = 403;
      throw err;
    }
    const tokenSet = new Set(gMembers.map((m) => m.ownerToken));
    return buildGroupMemberDailyReport({
      group: g,
      members: gMembers,
      requesterOwner,
      targetDate,
      daysLimit,
      generations: memFallback.generations.filter((x) => tokenSet.has(x.ownerToken)),
      posts: memFallback.posts.filter((x) => tokenSet.has(x.ownerToken)),
      sharedPatterns: memFallback.sharedPatterns.filter((x) => x.groupId === gid || tokenSet.has(x.ownerToken)),
      revisions: memFallback.revisions.filter((x) => x.groupId === gid || tokenSet.has(x.ownerToken)),
      corpusItems: memFallback.corpusItems.filter((x) => x.groupId === gid || tokenSet.has(x.ownerToken)),
      knowledgeAssets: memFallback.knowledgeAssets.filter(
        (x) => (x.scopeType === "group" && x.scopeId === gid) || (x.scopeType === "personal" && tokenSet.has(x.scopeId))
      ),
      dailyLogs: memFallback.dailyLogs.filter((x) => tokenSet.has(x.ownerToken)),
      dmLeads: memFallback.dmLeads.filter((x) => tokenSet.has(x.ownerToken)),
    });
  }

  const gRow = await db
    .prepare(`SELECT id, name, invite_code, owner_token, created_at FROM groups WHERE id = ?1`)
    .bind(gid)
    .first();
  if (!gRow) {
    const err = new Error("グループが見つかりません。");
    err.status = 404;
    throw err;
  }
  const mRowsRes = await db
    .prepare(
      `SELECT owner_token, display_name, role, joined_at FROM group_members
       WHERE group_id = ?1
       ORDER BY CASE WHEN role = 'owner' THEN 0 ELSE 1 END, joined_at ASC`
    )
    .bind(gid)
    .all();
  const mRows = mRowsRes?.results || [];
  const isMember = mRows.some((m) => m.owner_token === requesterOwner);
  if (!isMember && !isAdmin) {
    const err = new Error("このグループの参加メンバーのみ閲覧できます。");
    err.status = 403;
    throw err;
  }

  const tokens = [...new Set(mRows.map((m) => m.owner_token).filter(Boolean))].slice(0, 50);
  if (!tokens.length) {
    return buildGroupMemberDailyReport({
      group: { id: gRow.id, name: gRow.name },
      members: [],
      requesterOwner,
      targetDate,
      daysLimit,
    });
  }

  const phDirect = tokens.map((_, i) => `?${i + 1}`).join(", ");
  const phWithGid = tokens.map((_, i) => `?${i + 2}`).join(", ");

  const safeParse = (raw) => {
    try {
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  const [genRes, postRes, patRes, revRes, corpRes, kaRes, dlogRes, dmRes] = await db.batch([
    db
      .prepare(`SELECT owner_token, created_at, data_json FROM generations WHERE owner_token IN (${phDirect}) ORDER BY created_at DESC LIMIT 800`)
      .bind(...tokens),
    db
      .prepare(`SELECT owner_token, created_at, data_json FROM posts WHERE owner_token IN (${phDirect}) ORDER BY created_at DESC LIMIT 800`)
      .bind(...tokens),
    db
      .prepare(
        `SELECT owner_token, group_id, last_used_at, data_json FROM shared_patterns
         WHERE (group_id = ?1 OR owner_token IN (${phWithGid})) AND owner_token != 'public_seed'
         ORDER BY last_used_at DESC LIMIT 600`
      )
      .bind(gid, ...tokens),
    db
      .prepare(
        `SELECT owner_token, group_id, created_at, data_json FROM revisions
         WHERE group_id = ?1 OR owner_token IN (${phWithGid})
         ORDER BY created_at DESC LIMIT 600`
      )
      .bind(gid, ...tokens),
    db
      .prepare(
        `SELECT owner_token, group_id, title, content_type, updated_at, data_json FROM corpus_items
         WHERE group_id = ?1 OR owner_token IN (${phWithGid})
         ORDER BY updated_at DESC LIMIT 600`
      )
      .bind(gid, ...tokens),
    db
      .prepare(
        `SELECT scope_type, scope_id, last_used_at, data_json FROM knowledge_assets
         WHERE (scope_type = 'group' AND scope_id = ?1) OR (scope_type = 'personal' AND scope_id IN (${phWithGid}))
         ORDER BY last_used_at DESC LIMIT 800`
      )
      .bind(gid, ...tokens),
    db
      .prepare(`SELECT owner_token, date_key, data_json FROM daily_logs WHERE owner_token IN (${phDirect}) ORDER BY date_key DESC LIMIT 400`)
      .bind(...tokens),
    db
      .prepare(`SELECT owner_token, target_handle, updated_at, data_json FROM dm_leads WHERE owner_token IN (${phDirect}) ORDER BY updated_at DESC LIMIT 400`)
      .bind(...tokens),
  ]);

  const generations = (genRes?.results || []).map((r) => {
    const obj = safeParse(r.data_json) || {};
    return { ...obj, ownerToken: obj.ownerToken || r.owner_token, createdAt: obj.createdAt || r.created_at };
  });
  const posts = (postRes?.results || []).map((r) => {
    const obj = safeParse(r.data_json) || {};
    return { ...obj, ownerToken: obj.ownerToken || r.owner_token, createdAt: obj.createdAt || r.created_at };
  });
  const sharedPatterns = (patRes?.results || []).map((r) => {
    const obj = safeParse(r.data_json) || {};
    return {
      ...obj,
      ownerToken: obj.ownerToken || r.owner_token,
      groupId: obj.groupId ?? r.group_id ?? "",
      lastUsedAt: obj.lastUsedAt || r.last_used_at,
    };
  });
  const revisions = (revRes?.results || []).map((r) => {
    const obj = safeParse(r.data_json) || {};
    return {
      ...obj,
      ownerToken: obj.ownerToken || r.owner_token,
      groupId: obj.groupId ?? r.group_id ?? "",
      createdAt: obj.createdAt || r.created_at,
    };
  });
  const corpusItems = (corpRes?.results || []).map((r) => {
    const obj = safeParse(r.data_json) || {};
    return {
      ...obj,
      ownerToken: obj.ownerToken || r.owner_token,
      groupId: obj.groupId ?? r.group_id ?? "",
      title: obj.title || r.title || "",
      updatedAt: obj.updatedAt || r.updated_at,
    };
  });
  const knowledgeAssets = (kaRes?.results || []).map((r) => {
    const obj = safeParse(r.data_json) || {};
    return {
      ...obj,
      scopeType: obj.scopeType || r.scope_type,
      scopeId: obj.scopeId || r.scope_id,
      ownerToken: obj.ownerToken || (r.scope_type === "personal" ? r.scope_id : ""),
      lastUsedAt: obj.lastUsedAt || r.last_used_at,
    };
  });
  const dailyLogs = (dlogRes?.results || []).map((r) => {
    const obj = safeParse(r.data_json) || {};
    return { ...obj, ownerToken: obj.ownerToken || r.owner_token, dateKey: obj.dateKey || r.date_key };
  });
  const dmLeads = (dmRes?.results || []).map((r) => {
    const obj = safeParse(r.data_json) || {};
    return {
      ...obj,
      ownerToken: obj.ownerToken || r.owner_token,
      handle: obj.handle || r.target_handle || "",
      updatedAt: obj.updatedAt || r.updated_at,
    };
  });

  return buildGroupMemberDailyReport({
    group: { id: gRow.id, name: gRow.name, inviteCode: gRow.invite_code, createdAt: gRow.created_at },
    members: mRows.map((m) => ({
      ownerToken: m.owner_token,
      displayName: m.display_name,
      role: m.role,
      joinedAt: m.joined_at,
    })),
    requesterOwner,
    targetDate,
    daysLimit,
    generations,
    posts,
    sharedPatterns,
    revisions,
    corpusItems,
    knowledgeAssets,
    dailyLogs,
    dmLeads,
  });
}

async function listSharedPatternsScopedD1(db, ownerToken, activeGroupId = "", dirArg = null) {
  const dir = dirArg || (await getGroupMemberDirectoryD1(db, activeGroupId, ownerToken));
  const effGroup = dir.effGroup;
  let rawList = [];
  if (!db) {
    const groups = await listGroupsForOwnerD1(db, ownerToken);
    const myGroupIds = new Set(groups.map((g) => g.id));
    rawList = memFallback.sharedPatterns.filter((p) => {
      if (p.ownerToken === "public_seed") return true;
      const pg = String(p.groupId || "").trim();
      if (effGroup) return canViewScopedRecord(p, { ownerToken, activeGroupId: effGroup, memberDirectory: dir });
      if (pg) return myGroupIds.has(pg) && normalizeItemVisibility(p.visibility, "group") !== "private";
      return !p.ownerToken || p.ownerToken === ownerToken;
    });
  } else if (effGroup && dir.tokenSet.size > 0) {
    const tokens = [...dir.tokenSet].slice(0, 50);
    const ph = tokens.map((_, i) => `?${i + 3}`).join(", ");
    const rows = await db
      .prepare(
        `SELECT owner_token, group_id, data_json FROM shared_patterns
         WHERE group_id = ?1 OR owner_token = ?2 OR owner_token = 'public_seed' OR owner_token IN (${ph})
         ORDER BY last_used_at DESC LIMIT 350`
      )
      .bind(effGroup, ownerToken, ...tokens)
      .all();
    rawList = (rows.results || []).map((r) => {
      const obj = JSON.parse(r.data_json || "{}");
      return { ...obj, ownerToken: obj.ownerToken || r.owner_token, groupId: obj.groupId ?? r.group_id ?? "" };
    });
  } else {
    const rows = await db
      .prepare(
        `SELECT sp.owner_token, sp.group_id, sp.data_json FROM shared_patterns sp
         WHERE (sp.group_id = '' AND (sp.owner_token = 'public_seed' OR sp.owner_token = ?1))
            OR (sp.group_id != '' AND EXISTS (SELECT 1 FROM group_members gm WHERE gm.group_id = sp.group_id AND gm.owner_token = ?1))
         ORDER BY sp.last_used_at DESC LIMIT 300`
      )
      .bind(ownerToken)
      .all();
    rawList = (rows.results || []).map((r) => {
      const obj = JSON.parse(r.data_json || "{}");
      return { ...obj, ownerToken: obj.ownerToken || r.owner_token, groupId: obj.groupId ?? r.group_id ?? "" };
    });
  }
  return rawList
    .filter((p) => {
      if (p.ownerToken === "public_seed") return true;
      if (effGroup) return canViewScopedRecord(p, { ownerToken, activeGroupId: effGroup, memberDirectory: dir });
      return p.ownerToken === ownerToken || normalizeItemVisibility(p.visibility, "group") !== "private";
    })
    .map((p) =>
      p.ownerToken === "public_seed"
        ? { ...p, isMine: false, authorName: p.authorName || "共通テンプレ", memberKey: "seed", visibility: "group" }
        : decorateSharedRecordForClient(p, { ownerToken, memberDirectory: dir })
    )
    .sort((a, b) => Number(Boolean(b.pinnedTop)) - Number(Boolean(a.pinnedTop)));
}

async function listKnowledgeAssetsD1(db, ownerToken, activeGroupId = "", dirArg = null) {
  const dir = dirArg || (await getGroupMemberDirectoryD1(db, activeGroupId, ownerToken));
  const effGroup = dir.effGroup;
  const scopeType = effGroup ? "group" : "personal";
  const scopeId = effGroup || ownerToken;
  let rawList = [];
  if (!db) {
    rawList = memFallback.knowledgeAssets
      .filter((a) => a.scopeType === scopeType && a.scopeId === scopeId)
      .sort((a, b) => (Number(b.useCount) || 1) - (Number(a.useCount) || 1));
  } else {
    const rows = await db
      .prepare(
        `SELECT data_json FROM knowledge_assets
         WHERE scope_type = ?1 AND scope_id = ?2
         ORDER BY use_count DESC, last_used_at DESC LIMIT 300`
      )
      .bind(scopeType, scopeId)
      .all();
    rawList = (rows.results || []).map((r) => JSON.parse(r.data_json));
  }
  return rawList.map((a) => decorateSharedRecordForClient(a, { ownerToken, memberDirectory: dir }));
}

async function ingestKnowledgeAssetsD1(db, items = [], { ownerToken, groupId = "", authorName = "" }) {
  const effGroup = await resolveEffectiveGroupIdD1(db, groupId, ownerToken);
  const scopeType = effGroup ? "group" : "personal";
  const scopeId = effGroup || ownerToken;
  const now = new Date().toISOString();
  const created = [];
  const updated = [];
  const current = await listKnowledgeAssetsD1(db, ownerToken, effGroup);

  for (const raw of items || []) {
    if (!raw || !raw.text) continue;
    const kind = ["keyword", "expression", "knowledge_log", "watch_account"].includes(raw.kind)
      ? raw.kind
      : "keyword";
    const cleanText =
      kind === "watch_account"
        ? `@${String(raw.text).trim().replace(/^@+/, "")}`
        : String(raw.text).trim();
    if (!cleanText || cleanText === "@") continue;
    const normKey = normalizeAssetKey(kind, cleanText);
    if (normKey.endsWith("::")) continue;

    const existing = current.find((a) => a.normKey === normKey);
    if (existing) {
      existing.useCount = (Number(existing.useCount) || 1) + 1;
      existing.lastUsedAt = now;
      if (!existing.why && raw.why) existing.why = String(raw.why).trim();
      if (!existing.example && raw.example) existing.example = String(raw.example).trim();
      if (db) {
        await db
          .prepare(`UPDATE knowledge_assets SET data_json = ?1, use_count = ?2, last_used_at = ?3 WHERE id = ?4`)
          .bind(JSON.stringify(existing), existing.useCount, now, existing.id)
          .run();
      }
      updated.push(existing);
    } else {
      const asset = {
        id: `ka_${crypto.randomUUID().slice(0, 8)}`,
        scopeType,
        scopeId,
        ownerToken,
        kind,
        normKey,
        text: cleanText,
        category: String(raw.category || "").trim(),
        why: String(raw.why || "").trim(),
        example: String(raw.example || "").trim(),
        authorName: String(raw.authorName || authorName || "").trim(),
        sourceMode: String(raw.sourceMode || "").trim(),
        useCount: 1,
        createdAt: now,
        lastUsedAt: now,
      };
      if (db) {
        await db
          .prepare(
            `INSERT INTO knowledge_assets (id, scope_type, scope_id, kind, norm_key, data_json, use_count, last_used_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, 1, ?7)`
          )
          .bind(asset.id, scopeType, scopeId, kind, normKey, JSON.stringify(asset), now)
          .run();
      } else {
        memFallback.knowledgeAssets.unshift(asset);
      }
      current.unshift(asset);
      created.push(asset);
    }
  }
  return { created, updated };
}

async function deleteKnowledgeAssetD1(db, id, ownerToken) {
  if (!db) {
    const groups = await listGroupsForOwnerD1(db, ownerToken);
    const myGroupIds = new Set(groups.map((g) => g.id));
    memFallback.knowledgeAssets = memFallback.knowledgeAssets.filter((a) => {
      if (a.id !== id) return true;
      if (a.scopeType === "group" && myGroupIds.has(a.scopeId)) return false;
      if (a.scopeType === "personal" && a.scopeId === ownerToken) return false;
      return true;
    });
    return;
  }
  await db
    .prepare(
      `DELETE FROM knowledge_assets
       WHERE id = ?1 AND (
         (scope_type = 'personal' AND scope_id = ?2)
         OR (scope_type = 'group' AND EXISTS (SELECT 1 FROM group_members gm WHERE gm.group_id = knowledge_assets.scope_id AND gm.owner_token = ?2))
       )`
    )
    .bind(id, ownerToken)
    .run();
}

async function getDailyLogD1(db, ownerToken, dateKey = getJstDateKey()) {
  if (!db) {
    return (
      memFallback.dailyLogs.find((l) => l.ownerToken === ownerToken && l.dateKey === dateKey) || {
        id: `dlog_${ownerToken}_${dateKey}`,
        ownerToken,
        dateKey,
        museMorning: 0,
        museNoon: 0,
        museNight: 0,
        note: "",
        updatedAt: new Date().toISOString(),
      }
    );
  }
  const row = await db
    .prepare(`SELECT data_json FROM daily_logs WHERE owner_token = ?1 AND date_key = ?2`)
    .bind(ownerToken, dateKey)
    .first();
  if (row?.data_json) return JSON.parse(row.data_json);
  return {
    id: `dlog_${ownerToken}_${dateKey}`,
    ownerToken,
    dateKey,
    museMorning: 0,
    museNoon: 0,
    museNight: 0,
    note: "",
    updatedAt: new Date().toISOString(),
  };
}

async function upsertDailyLogD1(db, ownerToken, patch = {}) {
  const dateKey = String(patch.dateKey || getJstDateKey()).trim();
  const current = await getDailyLogD1(db, ownerToken, dateKey);
  if (patch.museMorning !== undefined) current.museMorning = Math.max(0, Number(patch.museMorning) || 0);
  if (patch.museNoon !== undefined) current.museNoon = Math.max(0, Number(patch.museNoon) || 0);
  if (patch.museNight !== undefined) current.museNight = Math.max(0, Number(patch.museNight) || 0);
  if (typeof patch.note === "string") current.note = patch.note.trim();
  current.updatedAt = new Date().toISOString();

  if (!db) {
    const idx = memFallback.dailyLogs.findIndex((l) => l.ownerToken === ownerToken && l.dateKey === dateKey);
    if (idx >= 0) memFallback.dailyLogs[idx] = current;
    else memFallback.dailyLogs.unshift(current);
    return current;
  }

  await db
    .prepare(
      `INSERT INTO daily_logs (id, owner_token, date_key, data_json, updated_at) VALUES (?1, ?2, ?3, ?4, ?5)
       ON CONFLICT(id) DO UPDATE SET data_json = excluded.data_json, updated_at = excluded.updated_at`
    )
    .bind(current.id, ownerToken, dateKey, JSON.stringify(current), current.updatedAt)
    .run();
  return current;
}

async function getVaultKbRootD1(db, ownerToken) {
  if (!db) return DEFAULT_VAULT_KB_ROOT;
  const row = await db
    .prepare(`SELECT root_path FROM vault_kb_settings WHERE owner_token = ?1`)
    .bind(ownerToken)
    .first();
  return String(row?.root_path || DEFAULT_VAULT_KB_ROOT).trim() || DEFAULT_VAULT_KB_ROOT;
}

async function setVaultKbRootD1(db, ownerToken, rootPath = "") {
  const clean = String(rootPath || DEFAULT_VAULT_KB_ROOT).trim() || DEFAULT_VAULT_KB_ROOT;
  const now = new Date().toISOString();
  if (db) {
    await db
      .prepare(
        `INSERT INTO vault_kb_settings (owner_token, root_path, updated_at) VALUES (?1, ?2, ?3)
         ON CONFLICT(owner_token) DO UPDATE SET root_path = excluded.root_path, updated_at = excluded.updated_at`
      )
      .bind(ownerToken, clean, now)
      .run();
  }
  return clean;
}

function toCompactVaultKbIndexEntry(parsed = {}, pendingFsSync = false) {
  return {
    id: parsed.id,
    relPath: parsed.relPath,
    title: parsed.title,
    type: parsed.type,
    status: parsed.status || "verified",
    visibility: normalizeItemVisibility(parsed.visibility, "group"),
    authorName: parsed.authorName || "",
    ownerToken: parsed.ownerToken || "",
    groupId: parsed.groupId || "",
    sourceUrl: parsed.sourceUrl || "",
    author: parsed.author || "",
    platform: parsed.platform || "X",
    views: Number(parsed.views) || 0,
    likes: Number(parsed.likes) || 0,
    bookmarks: Number(parsed.bookmarks) || 0,
    retweets: Number(parsed.retweets) || 0,
    saveRate: Number(parsed.saveRate) || 0,
    collectedAt: parsed.collectedAt || "",
    tags: Array.isArray(parsed.tags) ? parsed.tags : [],
    excerpt: parsed.excerpt || "",
    direction: parsed.direction || "",
    structure: parsed.structure || "",
    keyPhrases: parsed.keyPhrases || "",
    portingSummary: parsed.portingSummary || "",
    charCount: Number(parsed.charCount) || 0,
    contentHash: parsed.contentHash || "",
    mtimeMs: Number(parsed.mtimeMs) || Date.now(),
    pendingFsSync: Boolean(pendingFsSync),
    updatedAt: parsed.updatedAt || new Date().toISOString(),
  };
}

async function listVaultKbIndexD1(db, ownerToken, activeGroupId = "", dirArg = null) {
  if (!db) return [];
  const dir = dirArg || (await getGroupMemberDirectoryD1(db, activeGroupId, ownerToken));
  const effGroup = dir.effGroup;
  let rows = [];
  if (effGroup && dir.tokenSet.size > 0) {
    const tokens = [...dir.tokenSet].slice(0, 50);
    const ph = tokens.map((_, i) => `?${i + 3}`).join(", ");
    const res = await db
      .prepare(
        `SELECT owner_token, group_id, pending_fs_sync, data_json FROM vault_kb_index
         WHERE owner_token = ?1 OR group_id = ?2 OR owner_token IN (${ph})
         ORDER BY updated_at DESC LIMIT 2000`
      )
      .bind(ownerToken, effGroup, ...tokens)
      .all();
    rows = res.results || [];
  } else {
    const res = await db
      .prepare(
        `SELECT owner_token, group_id, pending_fs_sync, data_json FROM vault_kb_index
         WHERE owner_token = ?1 ORDER BY updated_at DESC LIMIT 2000`
      )
      .bind(ownerToken)
      .all();
    rows = res.results || [];
  }
  return rows
    .map((r) => {
      const obj = JSON.parse(r.data_json || "{}");
      obj.ownerToken = obj.ownerToken || r.owner_token;
      obj.groupId = obj.groupId ?? r.group_id ?? "";
      obj.pendingFsSync = Number(r.pending_fs_sync || 0) === 1;
      return obj;
    })
    .filter((it) => canViewScopedRecord(it, { ownerToken, activeGroupId: effGroup, memberDirectory: dir }))
    .map((it) => decorateSharedRecordForClient(it, { ownerToken, memberDirectory: dir }));
}

async function getVaultKbItemWithMdD1(db, ownerToken, idOrRelPath = "", activeGroupId = "", dirArg = null) {
  if (!db || !idOrRelPath) return null;
  const dir = dirArg || (await getGroupMemberDirectoryD1(db, activeGroupId, ownerToken));
  const effGroup = dir.effGroup;
  let row = null;
  if (effGroup && dir.tokenSet.size > 0) {
    const tokens = [...dir.tokenSet].slice(0, 50);
    const ph = tokens.map((_, i) => `?${i + 4}`).join(", ");
    row = await db
      .prepare(
        `SELECT id, owner_token, group_id, rel_path, pending_fs_sync, updated_at, data_json, raw_md FROM vault_kb_index
         WHERE (id = ?1 OR rel_path = ?1) AND (owner_token = ?2 OR group_id = ?3 OR owner_token IN (${ph})) LIMIT 1`
      )
      .bind(idOrRelPath, ownerToken, effGroup, ...tokens)
      .first();
  } else {
    row = await db
      .prepare(
        `SELECT id, owner_token, group_id, rel_path, pending_fs_sync, updated_at, data_json, raw_md FROM vault_kb_index
         WHERE owner_token = ?1 AND (id = ?2 OR rel_path = ?2) LIMIT 1`
      )
      .bind(ownerToken, idOrRelPath)
      .first();
  }
  if (!row) return null;
  const idxObj = JSON.parse(row.data_json || "{}");
  idxObj.ownerToken = idxObj.ownerToken || row.owner_token;
  idxObj.groupId = idxObj.groupId ?? row.group_id ?? "";
  if (!canViewScopedRecord(idxObj, { ownerToken, activeGroupId: effGroup, memberDirectory: dir })) {
    return null;
  }
  const rawMd = String(row.raw_md || "");
  if (rawMd) {
    const full = parseVaultKbMarkdown(rawMd, row.rel_path, { mtimeIso: row.updated_at });
    return decorateSharedRecordForClient(
      {
        ...full,
        id: row.id,
        ownerToken: row.owner_token,
        groupId: row.group_id || "",
        visibility: idxObj.visibility || full.visibility || "group",
        authorName: idxObj.authorName || full.authorName || "",
        pendingFsSync: Number(row.pending_fs_sync || 0) === 1,
        rawMarkdown: rawMd,
      },
      { ownerToken, memberDirectory: dir }
    );
  }
  return decorateSharedRecordForClient({ ...idxObj, id: row.id, rawMarkdown: "" }, { ownerToken, memberDirectory: dir });
}

async function upsertVaultKbItemD1(
  db,
  ownerToken,
  payload = {},
  existingId = "",
  { pendingFsSync = true, activeGroupId = "", authorName = "" } = {}
) {
  const dir = await getGroupMemberDirectoryD1(db, activeGroupId, ownerToken);
  const existing = existingId ? await getVaultKbItemWithMdD1(db, ownerToken, existingId, dir.effGroup, dir) : null;
  if (existing && existing.isMine === false) {
    const err = new Error("他のメンバーが作成したナレッジは上書きできません。「複製」してご利用ください。");
    err.status = 403;
    throw err;
  }
  const type = normalizeKbType(payload.type || existing?.type || "バズポスト", existing?.relPath || "");
  const datePrefix = String(
    payload.collectedAt || payload.collected_at || existing?.collectedAt || getJstDateKey()
  ).slice(0, 10);
  const safeTitle = sanitizeKbFileName(payload.title || existing?.title || "knowledge", "knowledge");

  let relPath = "";
  if (existing?.relPath) {
    const oldFile = String(existing.relPath).split("/").pop() || `${datePrefix}_${safeTitle}.md`;
    relPath = `${type}/${oldFile}`;
  } else if (payload.relPath) {
    relPath = String(payload.relPath).replace(/\\/g, "/").replace(/^\/+/, "");
  } else {
    relPath = `${type}/${datePrefix}_${safeTitle}.md`;
  }

  const visibility = normalizeItemVisibility(payload.visibility ?? existing?.visibility, "group");
  const resolvedAuthor = resolveMemberDisplayNameD1(dir, ownerToken, payload.authorName || existing?.authorName || authorName);
  const groupId = dir.effGroup || existing?.groupId || "";

  const rawMarkdown =
    typeof payload.rawMarkdown === "string" && payload.rawMarkdown.trim()
      ? payload.rawMarkdown.replace(/\r\n/g, "\n")
      : serializeVaultKbMarkdown({
          ...(existing || {}),
          ...payload,
          visibility,
          authorName: resolvedAuthor,
          type,
          relPath,
        });

  const nowIso = new Date().toISOString();
  const parsed = parseVaultKbMarkdown(rawMarkdown, relPath, {
    mtimeMs: Date.now(),
    mtimeIso: nowIso,
  });
  if (existing?.id) parsed.id = existing.id;
  parsed.visibility = visibility;
  parsed.authorName = resolvedAuthor;
  parsed.ownerToken = ownerToken;
  parsed.groupId = groupId;

  const indexEntry = toCompactVaultKbIndexEntry(parsed, pendingFsSync);

  if (db) {
    await db
      .prepare(
        `INSERT INTO vault_kb_index (id, owner_token, group_id, rel_path, kb_type, status, platform, views, likes, bookmarks, save_rate, pending_fs_sync, updated_at, data_json, raw_md)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15)
         ON CONFLICT(id) DO UPDATE SET
           group_id = excluded.group_id,
           rel_path = excluded.rel_path,
           kb_type = excluded.kb_type,
           status = excluded.status,
           platform = excluded.platform,
           views = excluded.views,
           likes = excluded.likes,
           bookmarks = excluded.bookmarks,
           save_rate = excluded.save_rate,
           pending_fs_sync = excluded.pending_fs_sync,
           updated_at = excluded.updated_at,
           data_json = excluded.data_json,
           raw_md = excluded.raw_md`
      )
      .bind(
        indexEntry.id,
        ownerToken,
        groupId,
        indexEntry.relPath,
        indexEntry.type,
        indexEntry.status,
        indexEntry.platform,
        indexEntry.views,
        indexEntry.likes,
        indexEntry.bookmarks,
        indexEntry.saveRate,
        pendingFsSync ? 1 : 0,
        nowIso,
        JSON.stringify(indexEntry),
        rawMarkdown
      )
      .run();
  }

  return decorateSharedRecordForClient(
    {
      ...parsed,
      id: indexEntry.id,
      pendingFsSync: Boolean(pendingFsSync),
      rawMarkdown,
    },
    { ownerToken, memberDirectory: dir }
  );
}

async function execBatchChunked(db, stmts = [], chunkSize = 40) {
  if (!db || !Array.isArray(stmts) || !stmts.length) return;
  for (let i = 0; i < stmts.length; i += chunkSize) {
    await db.batch(stmts.slice(i, i + chunkSize));
  }
}

async function countScopedCorpusItemsD1(db, ownerToken, activeGroupId = "", dirArg = null) {
  const list = await listScopedCorpusItemsD1(db, ownerToken, activeGroupId, dirArg);
  return list.length;
}

async function listScopedCorpusItemsD1(db, ownerToken, activeGroupId = "", dirArg = null) {
  const dir = dirArg || (await getGroupMemberDirectoryD1(db, activeGroupId, ownerToken));
  const effGroup = dir.effGroup;
  let rawList = [];
  if (!db) {
    rawList = (memFallback.corpusItems || []).filter((c) =>
      canViewScopedRecord(c, { ownerToken, activeGroupId: effGroup, memberDirectory: dir })
    );
  } else if (effGroup && dir.tokenSet.size > 0) {
    const tokens = [...dir.tokenSet].slice(0, 50);
    const ph = tokens.map((_, i) => `?${i + 3}`).join(", ");
    const rows = await db
      .prepare(
        `SELECT owner_token, group_id, data_json FROM corpus_items
         WHERE group_id = ?1 OR owner_token = ?2 OR owner_token IN (${ph})
         ORDER BY updated_at DESC LIMIT 3000`
      )
      .bind(effGroup, ownerToken, ...tokens)
      .all();
    rawList = (rows.results || []).map((r) => {
      const obj = JSON.parse(r.data_json || "{}");
      return { ...obj, ownerToken: obj.ownerToken || r.owner_token, groupId: obj.groupId ?? r.group_id ?? "" };
    });
  } else {
    const rows = await db
      .prepare(`SELECT owner_token, group_id, data_json FROM corpus_items WHERE owner_token = ?1 ORDER BY updated_at DESC LIMIT 3000`)
      .bind(ownerToken)
      .all();
    rawList = (rows.results || []).map((r) => {
      const obj = JSON.parse(r.data_json || "{}");
      return { ...obj, ownerToken: obj.ownerToken || r.owner_token, groupId: obj.groupId ?? r.group_id ?? "" };
    });
  }
  return rawList
    .filter((c) => canViewScopedRecord(c, { ownerToken, activeGroupId: effGroup, memberDirectory: dir }))
    .map((c) => decorateSharedRecordForClient(c, { ownerToken, memberDirectory: dir }));
}

async function importCorpusItemsD1(db, rawItems = [], { ownerToken, activeGroupId = "" } = {}) {
  const existingList = await listScopedCorpusItemsD1(db, ownerToken, activeGroupId);
  const byOrigKey = new Map();
  for (const item of existingList) {
    const k = String(item.originalText || "").trim().slice(0, 180);
    if (k) byOrigKey.set(k, item);
  }

  let addedCount = 0;
  let updatedCount = 0;
  const now = new Date().toISOString();
  const stmts = [];

  for (const raw of rawItems || []) {
    const normalized = normalizeCorpusItem(raw, { ownerToken, groupId: activeGroupId });
    if (!normalized.originalText) continue;
    const origKey = normalized.originalText.slice(0, 180);
    const existing = byOrigKey.get(origKey);

    if (existing) {
      const mergedDrv = [...(existing.derivatives || [])];
      const seenDrv = new Set(mergedDrv.map((d) => String(d.text || "").slice(0, 120)));
      for (const d of normalized.derivatives || []) {
        const dk = String(d.text || "").slice(0, 120);
        if (!dk || seenDrv.has(dk)) continue;
        seenDrv.add(dk);
        mergedDrv.push(d);
      }
      const updated = normalizeCorpusItem(
        {
          ...existing,
          analysis: {
            whatWorked: normalized.analysis.whatWorked || existing.analysis?.whatWorked || "",
            buzzFactor: normalized.analysis.buzzFactor || existing.analysis?.buzzFactor || "",
            growthPoint: normalized.analysis.growthPoint || existing.analysis?.growthPoint || "",
            hookType: normalized.analysis.hookType || existing.analysis?.hookType || "",
            targetEmotion: normalized.analysis.targetEmotion || existing.analysis?.targetEmotion || "",
          },
          funnelFit: normalized.funnelFit !== "all" ? normalized.funnelFit : existing.funnelFit,
          tags: [...new Set([...(existing.tags || []), ...(normalized.tags || [])])].slice(0, 15),
          derivatives: mergedDrv.slice(0, 30),
          metrics: {
            impressions: normalized.metrics.impressions ?? existing.metrics?.impressions ?? null,
            likes: normalized.metrics.likes ?? existing.metrics?.likes ?? null,
            reposts: normalized.metrics.reposts ?? existing.metrics?.reposts ?? null,
            bookmarks: normalized.metrics.bookmarks ?? existing.metrics?.bookmarks ?? null,
            note: normalized.metrics.note || existing.metrics?.note || "",
          },
          updatedAt: now,
        },
        { ownerToken: existing.ownerToken, groupId: existing.groupId }
      );
      Object.assign(existing, updated);
      if (db) {
        stmts.push(
          db
            .prepare(
              `UPDATE corpus_items SET content_type = ?1, funnel_fit = ?2, title = ?3, search_text = ?4, data_json = ?5, updated_at = ?6 WHERE id = ?7`
            )
            .bind(
              updated.contentType,
              updated.funnelFit,
              updated.title,
              updated.searchText,
              JSON.stringify(updated),
              now,
              updated.id
            )
        );
      }
      updatedCount += 1;
    } else {
      byOrigKey.set(origKey, normalized);
      if (db) {
        stmts.push(
          db
            .prepare(
              `INSERT INTO corpus_items (id, owner_token, group_id, content_type, funnel_fit, title, search_text, data_json, use_count, updated_at)
               VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)`
            )
            .bind(
              normalized.id,
              normalized.ownerToken,
              normalized.groupId,
              normalized.contentType,
              normalized.funnelFit,
              normalized.title,
              normalized.searchText,
              JSON.stringify(normalized),
              normalized.useCount || 0,
              normalized.updatedAt
            )
        );
      } else {
        memFallback.corpusItems.unshift(normalized);
      }
      addedCount += 1;
    }
  }

  if (db && stmts.length) {
    await execBatchChunked(db, stmts, 40);
  }
  const totalCount = await countScopedCorpusItemsD1(db, ownerToken, activeGroupId);
  return { addedCount, updatedCount, totalCount };
}

async function upsertCorpusItemD1(db, payload = {}, { ownerToken, activeGroupId = "", authorName = "" } = {}) {
  const now = new Date().toISOString();
  const dir = await getGroupMemberDirectoryD1(db, activeGroupId, ownerToken);
  const effGroup = dir.effGroup;
  const resolvedAuthor = resolveMemberDisplayNameD1(dir, ownerToken, payload.authorName || authorName);
  if (!db) {
    const existing = payload.id
      ? memFallback.corpusItems.find((c) => c.id === payload.id && c.ownerToken === ownerToken)
      : null;
    if (existing) {
      const merged = normalizeCorpusItem(
        { ...existing, ...payload, id: existing.id, createdAt: existing.createdAt, updatedAt: now },
        { ownerToken: existing.ownerToken, groupId: existing.groupId || effGroup, authorName: existing.authorName || resolvedAuthor }
      );
      Object.assign(existing, merged);
      return decorateSharedRecordForClient(existing, { ownerToken, memberDirectory: dir });
    }
    const created = normalizeCorpusItem(payload, { ownerToken, groupId: effGroup, authorName: resolvedAuthor });
    memFallback.corpusItems.unshift(created);
    return decorateSharedRecordForClient(created, { ownerToken, memberDirectory: dir });
  }

  let existing = null;
  if (payload.id) {
    const row = await db
      .prepare(`SELECT owner_token, group_id, data_json FROM corpus_items WHERE id = ?1`)
      .bind(payload.id)
      .first();
    if (row?.data_json) {
      const parsed = JSON.parse(row.data_json);
      parsed.ownerToken = parsed.ownerToken || row.owner_token;
      parsed.groupId = parsed.groupId ?? row.group_id ?? "";
      if (parsed.ownerToken !== ownerToken && !payload.__allowGroupAnalysisSave) {
        const err = new Error("他のメンバーが作成した素材は上書きできません。");
        err.status = 403;
        throw err;
      }
      existing = parsed;
    }
  }

  const cleanPayload = { ...payload };
  delete cleanPayload.__allowGroupAnalysisSave;

  const item = existing
    ? normalizeCorpusItem(
        { ...existing, ...cleanPayload, id: existing.id, createdAt: existing.createdAt, updatedAt: now },
        { ownerToken: existing.ownerToken, groupId: existing.groupId || effGroup, authorName: existing.authorName || resolvedAuthor }
      )
    : normalizeCorpusItem(cleanPayload, { ownerToken, groupId: effGroup, authorName: resolvedAuthor });

  await db
    .prepare(
      `INSERT INTO corpus_items (id, owner_token, group_id, content_type, funnel_fit, title, search_text, data_json, use_count, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)
       ON CONFLICT(id) DO UPDATE SET
         group_id = excluded.group_id,
         content_type = excluded.content_type,
         funnel_fit = excluded.funnel_fit,
         title = excluded.title,
         search_text = excluded.search_text,
         data_json = excluded.data_json,
         use_count = excluded.use_count,
         updated_at = excluded.updated_at`
    )
    .bind(
      item.id,
      item.ownerToken,
      item.groupId,
      item.contentType,
      item.funnelFit,
      item.title,
      item.searchText,
      JSON.stringify(item),
      item.useCount || 0,
      item.updatedAt
    )
    .run();
  return decorateSharedRecordForClient(item, { ownerToken, memberDirectory: dir });
}

async function deleteCorpusItemD1(db, id, { ownerToken } = {}) {
  if (!db) {
    memFallback.corpusItems = memFallback.corpusItems.filter((c) => !(c.id === id && c.ownerToken === ownerToken));
    return;
  }
  await db.prepare(`DELETE FROM corpus_items WHERE id = ?1 AND owner_token = ?2`).bind(id, ownerToken).run();
}

async function listCampaignsD1(db, ownerToken) {
  if (!db) {
    return (memFallback.campaigns || [])
      .filter((c) => c.ownerToken === ownerToken)
      .map((c) => ({
        ...c,
        progress: computeCampaignProgress((memFallback.campaignItems || []).filter((it) => it.campaignId === c.id)),
      }))
      .sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")));
  }
  const cRows = await db
    .prepare(`SELECT data_json FROM campaigns WHERE owner_token = ?1 ORDER BY updated_at DESC LIMIT 30`)
    .bind(ownerToken)
    .all();
  const campaigns = (cRows.results || []).map((r) => JSON.parse(r.data_json));
  if (!campaigns.length) return [];

  const iRows = await db
    .prepare(`SELECT campaign_id, item_type, status FROM campaign_items WHERE owner_token = ?1`)
    .bind(ownerToken)
    .all();
  const byCamp = new Map();
  for (const r of iRows.results || []) {
    if (!byCamp.has(r.campaign_id)) byCamp.set(r.campaign_id, []);
    byCamp.get(r.campaign_id).push({ itemType: r.item_type, status: r.status });
  }
  return campaigns.map((c) => ({
    ...c,
    progress: computeCampaignProgress(byCamp.get(c.id) || []),
  }));
}

async function getCampaignWithItemsD1(db, campaignId, ownerToken) {
  if (!db) {
    const campaign = (memFallback.campaigns || []).find((c) => c.id === campaignId && c.ownerToken === ownerToken);
    if (!campaign) return null;
    const items = (memFallback.campaignItems || [])
      .filter((it) => it.campaignId === campaignId && it.ownerToken === ownerToken)
      .sort((a, b) => Number(a.slotIndex || 0) - Number(b.slotIndex || 0));
    return { campaign: { ...campaign, progress: computeCampaignProgress(items) }, items };
  }
  const cRow = await db
    .prepare(`SELECT data_json FROM campaigns WHERE id = ?1 AND owner_token = ?2`)
    .bind(campaignId, ownerToken)
    .first();
  if (!cRow?.data_json) return null;
  const campaign = JSON.parse(cRow.data_json);
  const iRows = await db
    .prepare(`SELECT data_json FROM campaign_items WHERE campaign_id = ?1 AND owner_token = ?2 ORDER BY slot_index ASC`)
    .bind(campaignId, ownerToken)
    .all();
  const items = (iRows.results || []).map((r) => JSON.parse(r.data_json));
  return { campaign: { ...campaign, progress: computeCampaignProgress(items) }, items };
}

async function saveCampaignD1(db, campaignObj, ownerToken) {
  const now = new Date().toISOString();
  const item = {
    ...campaignObj,
    id: campaignObj.id || `camp_${crypto.randomUUID().slice(0, 10)}`,
    ownerToken,
    createdAt: campaignObj.createdAt || now,
    updatedAt: now,
  };
  if (!db) {
    const idx = memFallback.campaigns.findIndex((c) => c.id === item.id && c.ownerToken === ownerToken);
    if (idx >= 0) memFallback.campaigns[idx] = item;
    else memFallback.campaigns.unshift(item);
    return item;
  }
  await db
    .prepare(
      `INSERT INTO campaigns (id, owner_token, character_id, title, status, data_json, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
       ON CONFLICT(id) DO UPDATE SET
         title = excluded.title,
         status = excluded.status,
         data_json = excluded.data_json,
         updated_at = excluded.updated_at`
    )
    .bind(item.id, ownerToken, item.characterId || "", item.title || "", item.status || "draft", JSON.stringify(item), now)
    .run();
  return item;
}

async function deleteCampaignD1(db, campaignId, ownerToken) {
  if (!db) {
    memFallback.campaigns = memFallback.campaigns.filter((c) => !(c.id === campaignId && c.ownerToken === ownerToken));
    memFallback.campaignItems = memFallback.campaignItems.filter((it) => !(it.campaignId === campaignId && it.ownerToken === ownerToken));
    return;
  }
  await db.batch([
    db.prepare(`DELETE FROM campaign_items WHERE campaign_id = ?1 AND owner_token = ?2`).bind(campaignId, ownerToken),
    db.prepare(`DELETE FROM campaigns WHERE id = ?1 AND owner_token = ?2`).bind(campaignId, ownerToken),
  ]);
}

async function replaceCampaignItemsD1(db, campaignId, itemsArray = [], ownerToken) {
  const now = new Date().toISOString();
  if (!db) {
    memFallback.campaignItems = memFallback.campaignItems.filter((it) => !(it.campaignId === campaignId && it.ownerToken === ownerToken));
    for (const raw of itemsArray) {
      memFallback.campaignItems.push({ ...raw, campaignId, ownerToken, updatedAt: now });
    }
    return;
  }
  await db.prepare(`DELETE FROM campaign_items WHERE campaign_id = ?1 AND owner_token = ?2`).bind(campaignId, ownerToken).run();
  const stmts = itemsArray.map((it) =>
    db
      .prepare(
        `INSERT INTO campaign_items (id, campaign_id, owner_token, day_number, slot_index, item_type, funnel_stage, status, data_json, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)`
      )
      .bind(
        it.id,
        campaignId,
        ownerToken,
        Number(it.dayNumber || 1),
        Number(it.slotIndex || 1),
        it.itemType || "short",
        it.funnelStage || "awareness",
        it.status || "planned",
        JSON.stringify({ ...it, campaignId, ownerToken, updatedAt: now }),
        now
      )
  );
  await execBatchChunked(db, stmts, 40);
}

async function updateCampaignItemsBatchD1(db, campaignId, updatedItems = [], ownerToken) {
  const now = new Date().toISOString();
  if (!db) {
    const map = new Map(updatedItems.map((it) => [it.id, it]));
    for (const item of memFallback.campaignItems) {
      if (item.campaignId === campaignId && item.ownerToken === ownerToken && map.has(item.id)) {
        Object.assign(item, map.get(item.id), { updatedAt: now });
      }
    }
    return;
  }
  const stmts = updatedItems.map((it) => {
    const payload = { ...it, campaignId, ownerToken, updatedAt: now };
    return db
      .prepare(`UPDATE campaign_items SET status = ?1, data_json = ?2, updated_at = ?3 WHERE id = ?4 AND campaign_id = ?5 AND owner_token = ?6`)
      .bind(payload.status || "planned", JSON.stringify(payload), now, payload.id, campaignId, ownerToken);
  });
  await execBatchChunked(db, stmts, 40);
}

async function updateSingleCampaignItemD1(db, campaignId, itemId, patch = {}, ownerToken) {
  const found = await getCampaignWithItemsD1(db, campaignId, ownerToken);
  const existing = found?.items?.find((it) => it.id === itemId);
  if (!existing) return null;
  const updated = { ...existing };
  if (typeof patch.bodyText === "string") updated.bodyText = patch.bodyText;
  if (Array.isArray(patch.threadPosts)) updated.threadPosts = patch.threadPosts;
  if (typeof patch.quoteUrl === "string") updated.quoteUrl = patch.quoteUrl.trim();
  if (typeof patch.status === "string" && ["planned", "done", "edited", "posted"].includes(patch.status)) {
    updated.status = patch.status;
  }
  if (patch.brief && typeof patch.brief === "object") {
    updated.brief = { ...(updated.brief || {}), ...patch.brief };
  }
  updated.updatedAt = new Date().toISOString();
  await updateCampaignItemsBatchD1(db, campaignId, [updated], ownerToken);
  await saveCampaignD1(db, found.campaign, ownerToken);
  return updated;
}

async function buildSummaryPayloadD1(db, ownerToken, requestedGroupId = "") {
  const dir = await getGroupMemberDirectoryD1(db, requestedGroupId, ownerToken);
  const activeGroupId = dir.effGroup;
  const [
    characters,
    posts,
    revisions,
    sharedPatterns,
    generations,
    dmLeads,
    xConnections,
    groups,
    knowledgeAssets,
    dailyLog,
    corpusCount,
    campaignsSummary,
  ] = await Promise.all([
    listCharacters(db, ownerToken),
    listPostsScopedD1(db, ownerToken, activeGroupId, dir),
    listRevisions(db, ownerToken, activeGroupId, dir),
    listSharedPatternsScopedD1(db, ownerToken, activeGroupId, dir),
    listGenerationsScopedD1(db, ownerToken, activeGroupId, dir),
    listDmLeads(db, ownerToken),
    listPublicXConnections(db, ownerToken),
    listGroupsForOwnerD1(db, ownerToken),
    listKnowledgeAssetsD1(db, ownerToken, activeGroupId, dir),
    getDailyLogD1(db, ownerToken),
    countScopedCorpusItemsD1(db, ownerToken, activeGroupId, dir),
    listCampaignsD1(db, ownerToken),
  ]);
  const myPosts = posts.filter((p) => p.isMine !== false);
  const myGenerations = generations.filter((g) => g.isMine !== false);
  const dailySummary = computeDailySummary({ posts: myPosts, generations: myGenerations, dailyLog });
  return {
    characters,
    posts,
    revisions,
    sharedPatterns,
    generations,
    dmLeads,
    xConnections,
    groups,
    activeGroupId,
    activeGroupMembers: dir.publicRoster || [],
    knowledgeAssets,
    dailyLog,
    dailySummary,
    corpusCount,
    campaignsSummary: campaignsSummary.slice(0, 20),
  };
}

async function listGenerations(db, ownerToken) {
  if (!db) return memFallback.generations.filter((g) => g.ownerToken === ownerToken).slice(0, 80);
  const rows = await db
    .prepare(`SELECT data_json FROM generations WHERE owner_token = ?1 ORDER BY created_at DESC LIMIT 80`)
    .bind(ownerToken)
    .all();
  return (rows.results || []).map((r) => JSON.parse(r.data_json));
}

async function listGenerationsScopedD1(db, ownerToken, activeGroupId = "", dirArg = null) {
  const dir = dirArg || (await getGroupMemberDirectoryD1(db, activeGroupId, ownerToken));
  const effGroup = dir.effGroup;
  let rawList = [];
  if (!db) {
    rawList = memFallback.generations
      .filter((g) => canViewScopedRecord(g, { ownerToken, activeGroupId: effGroup, memberDirectory: dir }))
      .slice(0, 120);
  } else if (effGroup && dir.tokenSet.size > 0) {
    const tokens = [...dir.tokenSet].slice(0, 50);
    const ph = tokens.map((_, i) => `?${i + 3}`).join(", ");
    const rows = await db
      .prepare(
        `SELECT owner_token, group_id, data_json FROM generations
         WHERE owner_token = ?1 OR group_id = ?2 OR owner_token IN (${ph})
         ORDER BY created_at DESC LIMIT 120`
      )
      .bind(ownerToken, effGroup, ...tokens)
      .all();
    rawList = (rows.results || []).map((r) => {
      const obj = JSON.parse(r.data_json || "{}");
      return { ...obj, ownerToken: obj.ownerToken || r.owner_token, groupId: obj.groupId ?? r.group_id ?? "" };
    });
  } else {
    const rows = await db
      .prepare(`SELECT owner_token, group_id, data_json FROM generations WHERE owner_token = ?1 ORDER BY created_at DESC LIMIT 80`)
      .bind(ownerToken)
      .all();
    rawList = (rows.results || []).map((r) => {
      const obj = JSON.parse(r.data_json || "{}");
      return { ...obj, ownerToken: obj.ownerToken || r.owner_token, groupId: obj.groupId ?? r.group_id ?? "" };
    });
  }
  return rawList
    .filter((g) => canViewScopedRecord(g, { ownerToken, activeGroupId: effGroup, memberDirectory: dir }))
    .map((g) => decorateSharedRecordForClient(g, { ownerToken, memberDirectory: dir }));
}

async function listDmLeads(db, ownerToken) {
  if (!db) return memFallback.dmLeads.filter((l) => l.ownerToken === ownerToken);
  const rows = await db
    .prepare(`SELECT data_json FROM dm_leads WHERE owner_token = ?1 ORDER BY updated_at DESC LIMIT 200`)
    .bind(ownerToken)
    .all();
  return (rows.results || []).map((r) => JSON.parse(r.data_json));
}

async function listPublicXConnections(db, ownerToken) {
  if (!db) {
    return memFallback.xConnections
      .filter((c) => c.ownerToken === ownerToken)
      .map((c) => JSON.parse(c.metaJson));
  }
  const rows = await db
    .prepare(`SELECT meta_json FROM x_connections WHERE owner_token = ?1 ORDER BY updated_at DESC`)
    .bind(ownerToken)
    .all();
  return (rows.results || []).map((r) => JSON.parse(r.meta_json));
}

async function saveXConnectionD1(db, { ownerToken, characterId, encryptedJson, meta }) {
  const now = new Date().toISOString();
  const id = `${ownerToken}__${characterId}`;
  const publicMeta = {
    characterId,
    xUsername: String(meta.xUsername || ""),
    xName: String(meta.xName || ""),
    xAvatar: String(meta.xAvatar || ""),
    connectedAt: meta.connectedAt || now,
  };
  if (!db) {
    const idx = memFallback.xConnections.findIndex((c) => c.id === id);
    const rec = { id, ownerToken, characterId, encryptedJson, metaJson: JSON.stringify(publicMeta), updatedAt: now };
    if (idx >= 0) memFallback.xConnections[idx] = rec;
    else memFallback.xConnections.push(rec);
    return;
  }
  await db
    .prepare(
      `INSERT INTO x_connections (id, owner_token, character_id, x_username, encrypted_json, meta_json, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
       ON CONFLICT(id) DO UPDATE SET x_username = excluded.x_username, encrypted_json = excluded.encrypted_json, meta_json = excluded.meta_json, updated_at = excluded.updated_at`
    )
    .bind(id, ownerToken, characterId, publicMeta.xUsername, encryptedJson, JSON.stringify(publicMeta), now)
    .run();
}

async function getXConnectionD1(db, ownerToken, characterId) {
  const id = `${ownerToken}__${characterId}`;
  if (!db) return memFallback.xConnections.find((c) => c.id === id) || null;
  const row = await db
    .prepare(`SELECT encrypted_json, meta_json FROM x_connections WHERE id = ?1 AND owner_token = ?2`)
    .bind(id, ownerToken)
    .first();
  if (!row) return null;
  return { encryptedJson: row.encrypted_json, metaJson: row.meta_json };
}

async function ingestPatternsD1(db, ownerToken, candidates = [], options = {}) {
  const defaultTargetType = options.targetType === "article" ? "article" : "post";
  const defaultRouteId = options.routeId || "attention";
  const sourceNote = options.sourceNote || "生成時に自動ストック";
  const effGroupId = await resolveEffectiveGroupIdD1(db, options.groupId || "", ownerToken);
  const usedIds = Array.isArray(options.selectedPatternIds) ? options.selectedPatternIds : [];
  const fallbackDrafts = Array.isArray(options.generatedDrafts) ? options.generatedDrafts : [];
  const now = new Date().toISOString();

  const current = await listSharedPatternsScopedD1(db, ownerToken, effGroupId);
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
    const rawFallback = String(fallbackDrafts[idx] || fallbackDrafts[0] || "").trim();
    const fallbackBody =
      defaultTargetType === "article" && rawFallback.length > 650
        ? `${rawFallback.slice(0, 650).trim()}…`
        : rawFallback;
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
      (p) =>
        (effGroupId ? p.groupId === effGroupId : !p.groupId) &&
        p.targetType === targetType &&
        normalizePatternKey(p.firstLine || p.title) === key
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
        groupId: effGroupId,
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
            `INSERT INTO shared_patterns (id, owner_token, group_id, target_type, first_line_key, data_json, use_count, last_used_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, 1, ?7)`
          )
          .bind(fresh.id, ownerToken, effGroupId, targetType, key, JSON.stringify(fresh), now)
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
  async fetch(request, env, executionCtx) {
    const url = new URL(request.url);
    const pathname = decodeURIComponent(url.pathname);
    const method = request.method.toUpperCase();
    const isHttps = url.protocol === "https:";
    const res = await handleWorkerRequest(request, env, { url, pathname, method, isHttps, executionCtx });
    const cType = String(res.headers.get("content-type") || "");
    const isHtml = pathname === "/" || pathname.endsWith(".html") || cType.includes("text/html");
    return applySecurityHeaders(res, { isHttps, isHtml });
  },
};

async function handleWorkerRequest(request, env, { url, pathname, method, isHttps, executionCtx }) {
    if (!pathname.startsWith("/api/")) {
      const cleanPath = pathname === "/" ? "/index.html" : pathname;
      if (method === "GET" && cleanPath === "/index.html") {
        const clickPromise = recordTopHtmlUrlClickD1(env?.DB || null, request, url);
        if (executionCtx && typeof executionCtx.waitUntil === "function") {
          executionCtx.waitUntil(clickPromise);
        } else {
          await clickPromise;
        }
      }
      if (BUILTIN_PWA_ASSETS[cleanPath]) {
        return new Response(BUILTIN_PWA_ASSETS[cleanPath].body, {
          status: 200,
          headers: {
            "Content-Type": BUILTIN_PWA_ASSETS[cleanPath].contentType,
            "Cache-Control": "no-cache",
          },
        });
      }
      if (env?.ASSETS) {
        return env.ASSETS.fetch(request);
      }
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

    if (["POST", "PUT", "DELETE"].includes(method) && pathname !== "/api/webhooks/stripe") {
      const origin = request.headers.get("origin");
      const allowed =
        pathname === "/api/auth/google/callback"
          ? isGoogleCallbackOriginAllowed(origin, url.origin)
          : !origin || checkOriginAllowed(origin, url.origin);
      if (!allowed) {
        return jsonResponse({ error: "不正な送信元（Origin）からのリクエストです。" }, 403);
      }
    }

    if (method === "GET" && pathname === "/api/version") {
      return jsonResponse(SEED_BUNDLE.release || APP_RELEASE);
    }

    if (method === "GET" && pathname === "/api/manual") {
      return jsonResponse(buildManualDocument(SEED_BUNDLE.release || APP_RELEASE));
    }

    if (method === "GET" && pathname === "/api/corpus/template.csv") {
      const csv = buildCorpusCsvTemplate();
      return new Response(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="honjin-corpus-template.csv"',
          "Cache-Control": "no-store",
        },
      });
    }

    const db = env?.DB || null;
    const ctx = await getContext(request, env);
    const requestedGroupId = String(url.searchParams.get("groupId") || ctx.requestedGroupId || "").trim();

    try {
      await ensureD1Ready(db);

      // Stripe Webhook 受信（HMAC-SHA256署名検証 ＋ billing_events 冪等台帳）
      if (method === "POST" && pathname === "/api/webhooks/stripe") {
        const rawBody = await request.text();
        const signatureHeader = String(request.headers.get("stripe-signature") || "").trim();
        const secrets = await getStripeSecretsD1(db, env);
        const sigCheck = await verifyStripeWebhookSignature({
          rawBody,
          signatureHeader,
          webhookSecret: secrets.webhookSecret,
        });
        if (!sigCheck.valid) {
          return jsonResponse(
            { error: "Stripe Webhookの署名検証に失敗しました。", reason: sigCheck.reason || "invalid_signature" },
            400
          );
        }
        let eventObj = null;
        try {
          eventObj = JSON.parse(rawBody);
        } catch {
          return jsonResponse({ error: "不正なWebhook JSONペイロードです。" }, 400);
        }
        const eventId = String(eventObj?.id || "").trim();
        if (eventId && (await hasProcessedBillingEventD1(db, eventId))) {
          return jsonResponse({ ok: true, received: true, duplicate: true, eventId }, 200);
        }
        const billingCfg = await getBillingConfigD1(db, env);
        const patch = extractSubscriptionPatchFromWebhookEvent(eventObj, billingCfg);
        if (patch.handled) {
          await upsertBillingSubscriptionD1(db, patch);
        }
        if (eventId) {
          await recordBillingEventD1(db, eventId, patch.eventType || String(eventObj?.type || ""));
        }
        return jsonResponse({
          ok: true,
          received: true,
          duplicate: false,
          handled: patch.handled,
          eventId,
          eventType: patch.eventType,
        });
      }

      const trialState = await resolveAndEnforceTrialContextD1(db, ctx, env);
      ctx.subscription = await getBillingSubscriptionD1(db, ctx.ownerToken);
      ctx.hasPaidPlan = isSubscriptionPaidActive(ctx.subscription);
      const effectiveGroupId = ctx.isTrial ? "" : requestedGroupId;

      // 管理者専用・秘匿ライブ計測エンドポイント（非管理者は必ず 404 Not Found を返して存在自体を秘匿）
      if (method === "GET" && (pathname === "/api/admin/trial-insights" || pathname === "/api/admin/trial-report")) {
        if (!isSecretAdminAuthorized(ctx, url, env)) {
          return jsonResponse({ error: "Not found" }, 404);
        }
        const insights = await buildAdminTrialInsightsPayloadD1(db);
        if (pathname === "/api/admin/trial-report") {
          return htmlResponse(renderStandaloneTrialReportHtml(insights), 200);
        }
        return jsonResponse(insights, 200);
      }

      // 画面状態同期（トライアル時は view_switch を静かに記録し、常に { ok: true } のみ返す）
      if (method === "POST" && pathname === "/api/ui/state") {
        const body = await request.json().catch(() => ({}));
        if (isTrialTelemetryActiveCtx(ctx, url)) {
          const mapped = mapUiStateToTelemetry({ view: body?.view, mode: body?.mode });
          await recordCtxTrialActionD1(db, ctx, { action: mapped.action, detail: mapped.detail, url });
        }
        return jsonResponse({ ok: true });
      }

      if (ctx.rawTrialToken && !trialState.valid) {
        if (method === "GET" && pathname === "/api/bootstrap") {
          const cfg = {
            ...buildPublicConfig(env),
            isAdmin: false,
            isTrial: true,
            trialExpired: true,
          };
          return jsonResponse({
            trialExpired: true,
            trialMessage: trialState.message,
            expiresAt: trialState.expiresAt || 0,
            config: cfg,
            auth: { loggedIn: false, user: null, googleClientId: "" },
            knowledge: buildMinimalBootstrapKnowledge(SEED_BUNDLE.knowledge.publicView),
            manual: null,
            data: {
              characters: [],
              posts: [],
              revisions: [],
              sharedPatterns: [],
              generations: [],
              dmLeads: [],
              groups: [],
              campaignsSummary: [],
            },
          });
        }
        return jsonResponse({ error: trialState.message, trialExpired: true }, 403);
      }

      if (method === "GET" && pathname === "/api/bootstrap") {
        const cfg = {
          ...buildPublicConfig(env),
          isAdmin: Boolean(ctx.isAdmin),
          isTrial: Boolean(ctx.isTrial),
          trialMode: Boolean(ctx.isTrial),
          trialInfo: ctx.trialInfo || null,
        };
        if (ctx.hasPaidPlan && (ctx.serverGeminiKey || ctx.serverAnthropicKey || ctx.serverOpenaiKey || ctx.serverXaiKey)) {
          cfg.publicByokOnly = false;
          if (ctx.serverGeminiKey) {
            cfg.serverGeminiFallback = true;
            cfg.geminiConfigured = true;
            cfg.geminiKeyHint = "契約プラン枠";
          }
          if (ctx.serverAnthropicKey) {
            cfg.serverAnthropicFallback = true;
            cfg.anthropicConfigured = true;
            cfg.anthropicKeyHint = "契約プラン枠";
          }
          if (ctx.serverOpenaiKey) {
            cfg.serverOpenaiFallback = true;
            cfg.openaiConfigured = true;
            cfg.openaiKeyHint = "契約プラン枠";
          }
          if (ctx.serverXaiKey) {
            cfg.serverXaiFallback = true;
            cfg.xaiConfigured = true;
            cfg.xaiKeyHint = "契約プラン枠";
          }
        }
        if (ctx.isTrial && (ctx.trialGeminiKey || ctx.trialAnthropicKey || ctx.trialOpenaiKey || ctx.trialXaiKey)) {
          cfg.publicByokOnly = false;
          if (ctx.trialGeminiKey) {
            cfg.serverGeminiFallback = true;
            cfg.geminiConfigured = true;
            cfg.geminiKeyHint = "トライアル枠";
          }
          if (ctx.trialAnthropicKey) {
            cfg.serverAnthropicFallback = true;
            cfg.anthropicConfigured = true;
            cfg.anthropicKeyHint = "トライアル枠";
          }
          if (ctx.trialOpenaiKey) {
            cfg.serverOpenaiFallback = true;
            cfg.openaiConfigured = true;
            cfg.openaiKeyHint = "トライアル枠";
          }
          if (ctx.trialXaiKey) {
            cfg.serverXaiFallback = true;
            cfg.xaiConfigured = true;
            cfg.xaiKeyHint = "トライアル枠";
          }
        }
        await recordCtxTrialActionD1(db, ctx, { action: "app_boot", detail: "", url });
        return jsonResponse({
          config: cfg,
          auth: {
            loggedIn: Boolean(ctx.authUser) && !ctx.isTrial,
            user: ctx.isTrial ? null : ctx.authUser,
            googleClientId: ctx.isTrial ? "" : cfg.googleClientId || "",
          },
          // 非管理者・トライアル時は内部語彙辞書・技法モジュール・マニュアル構造を一切返さず保護
          knowledge: ctx.isAdmin
            ? SEED_BUNDLE.knowledge.publicView
            : buildMinimalBootstrapKnowledge(SEED_BUNDLE.knowledge.publicView),
          manual: ctx.isAdmin ? buildManualDocument(SEED_BUNDLE.release || APP_RELEASE) : null,
          data: await buildSummaryPayloadD1(db, ctx.ownerToken, effectiveGroupId),
        });
      }

      // トライアル時はバックアップ書き出し・インポート・グループ操作・Vaultナレッジ操作を遮断
      if (ctx.isTrial && (pathname.startsWith("/api/backup") || pathname.startsWith("/api/groups") || pathname.startsWith("/api/vault-kb"))) {
        return jsonResponse({ error: "トライアルモードではこの操作は制限されています。" }, 403);
      }

      // Obsidian Vault ナレッジベース連携 API（管理者 ＋ グループ参加メンバー共有対応）
      if (pathname.startsWith("/api/vault-kb")) {
        const kbGroupId = await resolveEffectiveGroupIdD1(
          db,
          url.searchParams.get("groupId") || requestedGroupId,
          ctx.ownerToken
        );
        if (!ctx.isAdmin && !kbGroupId) {
          return jsonResponse({ error: "ナレッジベースは管理者アカウント、または参加中グループ内で利用できます。" }, 403);
        }

        const buildKbPayloadD1 = async (overrideGroupId = kbGroupId) => {
          const [rootPath, all] = await Promise.all([
            getVaultKbRootD1(db, ctx.ownerToken),
            listVaultKbIndexD1(db, ctx.ownerToken, overrideGroupId),
          ]);
          const tagCounts = new Map();
          for (const it of all) {
            for (const t of it.tags || []) {
              tagCounts.set(t, (tagCounts.get(t) || 0) + 1);
            }
          }
          const allTags = [...tagCounts.entries()]
            .sort((a, b) => b[1] - a[1])
            .map(([tag, count]) => ({ tag, count }));
          const items = searchVaultKbIndex(all, {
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
              rootPath,
              defaultRootPath: DEFAULT_VAULT_KB_ROOT,
              types: VAULT_KB_TYPES,
              totalCount: all.length,
              verifiedCount: all.filter((x) => x.status === "verified").length,
              draftCount: all.filter((x) => x.status === "draft").length,
              pendingFsSyncCount: all.filter((x) => x.pendingFsSync && x.isMine !== false).length,
              localFsAvailable: false,
            },
            allTags,
            items,
          };
        };

        if (method === "GET" && pathname === "/api/vault-kb/config") {
          const p = await buildKbPayloadD1();
          return jsonResponse(p.config);
        }

        if (method === "POST" && pathname === "/api/vault-kb/config") {
          if (!ctx.isAdmin) return jsonResponse({ error: "フォルダ設定変更は管理者のみ実行できます。" }, 403);
          const body = await request.json();
          const rootPath = await setVaultKbRootD1(db, ctx.ownerToken, body.rootPath || DEFAULT_VAULT_KB_ROOT);
          return jsonResponse({ ok: true, rootPath, ...(await buildKbPayloadD1()) });
        }

        if (method === "POST" && pathname === "/api/vault-kb/rescan") {
          return jsonResponse({ ok: true, ...(await buildKbPayloadD1()) });
        }

        // Macブラウザの File System Access API または CLI からの Vault .md 双方向同期
        if (method === "POST" && pathname === "/api/vault-kb/sync-fs") {
          if (!ctx.isAdmin) return jsonResponse({ error: "ローカルVault同期は管理者のみ実行できます。" }, 403);
          const body = await request.json();
          const incomingFiles = Array.isArray(body.files) ? body.files.slice(0, 1000) : [];
          const markSyncedIds = Array.isArray(body.markSyncedIds) ? body.markSyncedIds : [];

          if (db && markSyncedIds.length > 0) {
            const stmts = markSyncedIds.map((id) =>
              db
                .prepare(`UPDATE vault_kb_index SET pending_fs_sync = 0 WHERE owner_token = ?1 AND id = ?2`)
                .bind(ctx.ownerToken, String(id))
            );
            await execBatchChunked(db, stmts, 40);
          }

          // D1上で未書き出し(pending_fs_sync=1)のアイテムを取得してMac側へ書き出し用に返す
          const pendingRows = db
            ? (
                await db
                  .prepare(
                    `SELECT id, rel_path, raw_md FROM vault_kb_index WHERE owner_token = ?1 AND pending_fs_sync = 1`
                  )
                  .bind(ctx.ownerToken)
                  .all()
              ).results || []
            : [];
          const pendingByRel = new Set(pendingRows.map((r) => r.rel_path));

          if (db && incomingFiles.length > 0) {
            const incomingRels = new Set();
            const upsertStmts = [];
            const nowIso = new Date().toISOString();

            for (const f of incomingFiles) {
              const relPath = String(f?.relPath || "").replace(/\\/g, "/").replace(/^\/+/, "");
              const rawMd = String(f?.rawMarkdown || "");
              if (!relPath || !rawMd.trim() || pendingByRel.has(relPath)) continue;
              incomingRels.add(relPath);
              const parsed = parseVaultKbMarkdown(rawMd, relPath, {
                mtimeMs: Number(f?.mtimeMs) || Date.now(),
                mtimeIso: nowIso,
              });
              const idxEntry = toCompactVaultKbIndexEntry(parsed, false);
              upsertStmts.push(
                db
                  .prepare(
                    `INSERT INTO vault_kb_index (id, owner_token, rel_path, kb_type, status, platform, views, likes, bookmarks, save_rate, pending_fs_sync, updated_at, data_json, raw_md)
                     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, 0, ?11, ?12, ?13)
                     ON CONFLICT(id) DO UPDATE SET
                       rel_path = excluded.rel_path,
                       kb_type = excluded.kb_type,
                       status = excluded.status,
                       platform = excluded.platform,
                       views = excluded.views,
                       likes = excluded.likes,
                       bookmarks = excluded.bookmarks,
                       save_rate = excluded.save_rate,
                       pending_fs_sync = 0,
                       updated_at = excluded.updated_at,
                       data_json = excluded.data_json,
                       raw_md = excluded.raw_md`
                  )
                  .bind(
                    idxEntry.id,
                    ctx.ownerToken,
                    idxEntry.relPath,
                    idxEntry.type,
                    idxEntry.status,
                    idxEntry.platform,
                    idxEntry.views,
                    idxEntry.likes,
                    idxEntry.bookmarks,
                    idxEntry.saveRate,
                    nowIso,
                    JSON.stringify(idxEntry),
                    rawMd
                  )
              );
            }
            if (upsertStmts.length) await execBatchChunked(db, upsertStmts, 30);

            // Vault側で削除されたファイル（かつpending_fs_syncでないもの）をインデックスからも掃除
            if (body.fullDirectoryScan === true) {
              const existingAll = await listVaultKbIndexD1(db, ctx.ownerToken);
              const staleIds = existingAll
                .filter((x) => !x.pendingFsSync && !incomingRels.has(x.relPath))
                .map((x) => x.id);
              if (staleIds.length) {
                const delStmts = staleIds.map((id) =>
                  db.prepare(`DELETE FROM vault_kb_index WHERE owner_token = ?1 AND id = ?2`).bind(ctx.ownerToken, id)
                );
                await execBatchChunked(db, delStmts, 40);
              }
            }
          }

          return jsonResponse({
            ok: true,
            pendingToWrite: pendingRows.map((r) => ({
              id: r.id,
              relPath: r.rel_path,
              rawMarkdown: r.raw_md,
            })),
            ...(await buildKbPayloadD1()),
          });
        }

        if (method === "GET" && pathname === "/api/vault-kb") {
          return jsonResponse(await buildKbPayloadD1());
        }

        if (method === "POST" && pathname === "/api/vault-kb/ingest-url") {
          const body = await request.json();
          const rawUrl = String(body.url || "").trim();
          if (!rawUrl) return jsonResponse({ error: "取り込むXのURLを入力してください。" }, 400);

          const fetched = await fetchXPostOembedCore(rawUrl, {
            xaiApiKey: ctx.userXaiKey || ctx.trialXaiKey || env?.XAI_API_KEY || "",
            includeThread: true,
            maxThreadItems: 15,
          });
          if (!fetched?.ok || !fetched.text) {
            return jsonResponse({ error: "X投稿の本文を取得できませんでした。公開投稿のURLかご確認ください。" }, 400);
          }

          const fullRawText =
            Array.isArray(fetched.threadItems) && fetched.threadItems.length > 1
              ? fetched.threadItems
                  .map((t, i) => `[${i + 1}/${fetched.threadItems.length}]\n${t.text}`)
                  .join("\n\n---\n\n")
              : fetched.text;

          const suggestedType =
            body.customType ||
            inferVaultKbType({
              text: fullRawText,
              isArticle: Boolean(fetched.isArticle),
              threadCount: fetched.threadItems?.length || 1,
            });

          const keyRing = resolveEffectiveKeyRing(ctx, env);
          const aiDraft = await draftVaultKbAnalysisWithGeminiCore({
            apiKey: keyRing,
            apiKeys: keyRing,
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
            model: body.geminiModel || env?.DEFAULT_GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
          });

          if (aiDraft.usageMetadata) {
            await recordUsageLogD1(db, {
              ownerToken: ctx.ownerToken,
              actionType: "kb_draft",
              model: aiDraft.model || DEFAULT_GEMINI_MODEL,
              inTokens: aiDraft.usageMetadata.promptTokenCount || 1200,
              outTokens: aiDraft.usageMetadata.candidatesTokenCount || 450,
            });
          }

          const saved = await upsertVaultKbItemD1(
            db,
            ctx.ownerToken,
            {
              title: aiDraft.title,
              type: body.customType || aiDraft.type || suggestedType,
              status: "draft",
              visibility: normalizeItemVisibility(body.visibility, "group"),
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
            },
            "",
            { pendingFsSync: ctx.isAdmin, activeGroupId: kbGroupId, authorName: ctx.authUser?.name || "" }
          );

          return jsonResponse(
            {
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
              ...(await buildKbPayloadD1()),
            },
            201
          );
        }

        if (method === "POST" && pathname === "/api/vault-kb") {
          const body = await request.json();
          if (!ctx.isAdmin) {
            const check = detectPromptExtractionAttempt([body.title, body.rawSource, body.verbalization, body.porting, body.rawMarkdown]);
            if (check.blocked) return jsonResponse({ error: check.reason }, 400);
          }
          const saved = await upsertVaultKbItemD1(
            db,
            ctx.ownerToken,
            { ...body, status: body.status === "verified" ? "verified" : "draft" },
            "",
            {
              pendingFsSync: ctx.isAdmin && body.syncedToLocalFs !== true,
              activeGroupId: body.groupId ? await resolveEffectiveGroupIdD1(db, body.groupId, ctx.ownerToken) : kbGroupId,
              authorName: ctx.authUser?.name || "",
            }
          );
          return jsonResponse({ ok: true, item: saved, ...(await buildKbPayloadD1()) }, 201);
        }

        if (pathname.startsWith("/api/vault-kb/")) {
          const itemId = decodeURIComponent(pathname.slice("/api/vault-kb/".length));
          if (method === "GET") {
            const item = await getVaultKbItemWithMdD1(db, ctx.ownerToken, itemId, kbGroupId);
            if (!item) return jsonResponse({ error: "対象のナレッジが見つかりません。" }, 404);
            return jsonResponse({ item });
          }
          if (method === "PUT") {
            const body = await request.json();
            if (!ctx.isAdmin) {
              const check = detectPromptExtractionAttempt([body.title, body.rawSource, body.verbalization, body.porting, body.rawMarkdown]);
              if (check.blocked) return jsonResponse({ error: check.reason }, 400);
            }
            const saved = await upsertVaultKbItemD1(db, ctx.ownerToken, body, itemId, {
              pendingFsSync: ctx.isAdmin && body.syncedToLocalFs !== true,
              activeGroupId: body.groupId ? await resolveEffectiveGroupIdD1(db, body.groupId, ctx.ownerToken) : kbGroupId,
              authorName: ctx.authUser?.name || "",
            });
            return jsonResponse({ ok: true, item: saved, ...(await buildKbPayloadD1()) });
          }
          if (method === "DELETE") {
            if (db) {
              await db
                .prepare(`DELETE FROM vault_kb_index WHERE owner_token = ?1 AND (id = ?2 OR rel_path = ?2)`)
                .bind(ctx.ownerToken, itemId)
                .run();
            }
            return jsonResponse({ ok: true, ...(await buildKbPayloadD1()) });
          }
        }
      }

      // 1日ごとのAPI使用料金レポート
      if (method === "GET" && pathname === "/api/usage/daily") {
        const days = Number(url.searchParams.get("days")) || 30;
        const report = await buildDailyCostReportD1(db, ctx, days);
        return jsonResponse({
          todayKey: report.todayKey,
          todayJpy: report.todayJpy,
          monthJpy: report.monthJpy,
          totalJpy: report.totalJpy,
          days: report.days,
        });
      }

      // 管理者専用：期限付きトライアルURL発行・一覧・即時停止
      if (pathname.startsWith("/api/admin/trial-links")) {
        if (!ctx.isAdmin) {
          return jsonResponse({ error: "管理者権限が必要です。" }, 403);
        }
        if (method === "GET" && pathname === "/api/admin/trial-links") {
          const links = await listAdminTrialLinksD1(db, ctx.ownerToken, url.origin, env);
          return jsonResponse({ links });
        }
        if (method === "POST" && pathname === "/api/admin/trial-links") {
          const body = await request.json();
          const label = String(body.label || "お試しトライアル").trim().slice(0, 60);
          const expiresAt = Number(body.expiresAt) || Date.parse(String(body.expiresAtIso || ""));
          if (!Number.isFinite(expiresAt) || expiresAt <= Date.now() + 60_000) {
            return jsonResponse({ error: "有効期限は現在より先の日時を指定してください。" }, 400);
          }
          const keyMode = body.keyMode === "byok" ? "byok" : "server_encrypted";
          const geminiToLend = String(body.lendGeminiKey || ctx.userGeminiKey || "").trim();
          const anthropicToLend = String(body.lendAnthropicKey || ctx.userAnthropicKey || "").trim();
          const openaiToLend = String(body.lendOpenaiKey || ctx.userOpenaiKey || "").trim();
          const xaiToLend = String(body.lendXaiKey || ctx.userXaiKey || "").trim();
          if (keyMode === "server_encrypted" && !geminiToLend && !anthropicToLend && !openaiToLend && !xaiToLend) {
            return jsonResponse(
              { error: "キー貸出モードで発行するには、先に右上の「AI接続済（API設定）」にAPIキーを保存してください。" },
              400
            );
          }
          const maxDailyCalls = Math.min(500, Math.max(1, Number(body.maxDailyCalls) || 20));
          const maxTotalJpy = Math.min(100000, Math.max(10, Number(body.maxTotalJpy) || 1000));
          const id = `trl_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;
          const rawToken = `t_${crypto.randomUUID().replace(/-/g, "")}${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;
          const tokenHash = await sha256Hex(rawToken);
          const encryptedKeysJson = await encryptSecretJson(
            {
              rawToken,
              geminiKey: keyMode === "server_encrypted" ? geminiToLend : "",
              anthropicKey: keyMode === "server_encrypted" ? anthropicToLend : "",
              openaiKey: keyMode === "server_encrypted" ? openaiToLend : "",
              xaiKey: keyMode === "server_encrypted" ? xaiToLend : "",
            },
            getSessionSecret(env)
          );
          const nowIso = new Date().toISOString();
          await db
            .prepare(
              `INSERT INTO trial_links (id, token_hash, creator_owner, label, expires_at, key_mode, encrypted_keys_json, max_daily_calls, max_total_jpy, revoked, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, 0, ?10)`
            )
            .bind(id, tokenHash, ctx.ownerToken, label, expiresAt, keyMode, encryptedKeysJson, maxDailyCalls, maxTotalJpy, nowIso)
            .run();

          const shareUrl = `${url.origin}/?trial=${encodeURIComponent(rawToken)}`;
          const links = await listAdminTrialLinksD1(db, ctx.ownerToken, url.origin, env);
          return jsonResponse({ ok: true, id, shareUrl, links }, 201);
        }
        const revokeMatch = /^\/api\/admin\/trial-links\/([^/]+)\/revoke$/.exec(pathname);
        if (method === "POST" && revokeMatch) {
          const linkId = decodeURIComponent(revokeMatch[1]);
          await db
            .prepare(`UPDATE trial_links SET revoked = 1 WHERE id = ?1 AND creator_owner = ?2`)
            .bind(linkId, ctx.ownerToken)
            .run();
          const links = await listAdminTrialLinksD1(db, ctx.ownerToken, url.origin, env);
          return jsonResponse({ ok: true, links });
        }
        const delMatch = /^\/api\/admin\/trial-links\/([^/]+)$/.exec(pathname);
        if (method === "DELETE" && delMatch) {
          const linkId = decodeURIComponent(delMatch[1]);
          await db
            .prepare(`DELETE FROM trial_links WHERE id = ?1 AND creator_owner = ?2`)
            .bind(linkId, ctx.ownerToken)
            .run();
          const links = await listAdminTrialLinksD1(db, ctx.ownerToken, url.origin, env);
          return jsonResponse({ ok: true, links });
        }
      }

      // 音声そのまま文字起こしAPI（全4モード対応）
      if (method === "POST" && pathname === "/api/transcribe") {
        assertTrialQuotaAvailable(ctx);
        const body = await request.json();
        const rawUrl = String(body.audioDataUrl || "").trim();
        const match = /^data:([^;,]+)(?:;[^,]*)?;base64,([\s\S]+)$/i.exec(rawUrl);
        if (!match) {
          return jsonResponse({ error: "音声データの形式が不正です。" }, 400);
        }
        const trRing = resolveEffectiveKeyRing(ctx, env);
        const out = await transcribeAudioVerbatimCore({
          apiKey: trRing,
          apiKeys: trRing,
          audioMimeType: match[1].trim(),
          audioBase64: match[2].replace(/\s+/g, ""),
          model: body.geminiModel || env?.DEFAULT_GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
        });
        await recordUsageLogD1(db, {
          ownerToken: ctx.ownerToken,
          trialId: ctx.trialId || "",
          actionType: "transcribe",
          model: out.model,
          inTokens: out.usageMetadata?.promptTokenCount || 800,
          outTokens: out.usageMetadata?.candidatesTokenCount || 300,
        });
        return jsonResponse({ transcript: out.transcript, model: out.model });
      }

      // 原稿の一部分（選択箇所）だけをAIで複数案・再生成
      if (method === "POST" && pathname === "/api/rewrite-selection") {
        assertTrialQuotaAvailable(ctx);
        const body = await request.json();
        const selectedText = String(body.selectedText || "").trim();
        const instruction = String(body.instruction || "").trim();
        if (!ctx.isAdmin) {
          const leakCheck = detectPromptExtractionAttempt([selectedText, instruction, body.beforeContext, body.afterContext]);
          if (leakCheck.blocked) {
            return jsonResponse({ error: leakCheck.reason }, 400);
          }
        }
        const characters = await listCharacters(db, ctx.ownerToken);
        const character = characters.find((c) => c.id === body.characterId) || characters[0] || {};
        const rwRing = resolveEffectiveKeyRing(ctx, env);
        const out = await rewriteSelectionWithGeminiCore({
          apiKey: rwRing,
          apiKeys: rwRing,
          character,
          selectedText,
          beforeContext: String(body.beforeContext || ""),
          afterContext: String(body.afterContext || ""),
          instruction,
          count: Number(body.count) || 3,
          model: body.geminiModel || env?.DEFAULT_GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
        });
        await recordUsageLogD1(db, {
          ownerToken: ctx.ownerToken,
          trialId: ctx.trialId || "",
          actionType: "rewrite",
          model: out.model,
          inTokens: out.usageMetadata?.promptTokenCount || 900,
          outTokens: out.usageMetadata?.candidatesTokenCount || 320,
        });
        await recordCtxTrialActionD1(db, ctx, { action: "rewrite_selection", detail: out.model || "", url });
        return jsonResponse({
          candidates: out.candidates,
          model: out.model,
        });
      }

      // リプ・Muse連携用：相手ポストから自然なリプ案を3パターン生成
      if (method === "POST" && pathname === "/api/reply/generate") {
        assertTrialQuotaAvailable(ctx);
        const body = await request.json();
        let targetPostText = String(body.targetPostText || "").trim();
        let targetHandle = String(body.targetHandle || "").trim();
        const targetUrl = String(body.targetUrl || "").trim();
        let fetchedTweetId = "";

        if (targetUrl) {
          const parsed = parseXStatusUrl(targetUrl);
          if (parsed?.tweetId) fetchedTweetId = parsed.tweetId;
          if (!targetHandle && parsed?.handle) {
            targetHandle = parsed.handle.startsWith("@") ? parsed.handle : `@${parsed.handle}`;
          }
          if (!targetPostText) {
            const fetched = await fetchXPostOembedCore(targetUrl, {
              xaiApiKey: resolveEffectiveXaiKey(ctx, env),
            }).catch(() => null);
            if (fetched?.ok && fetched.text) {
              targetPostText = fetched.text;
              if (!targetHandle && fetched.handle) targetHandle = fetched.handle;
              if (!fetchedTweetId && fetched.tweetId) fetchedTweetId = fetched.tweetId;
            }
          }
        }

        if (!targetPostText) {
          return jsonResponse({ error: "リプ先のポスト本文を入力するか、読み取り可能なXポストURLを指定してください。" }, 400);
        }
        if (!ctx.isAdmin) {
          const leakCheck = detectPromptExtractionAttempt([targetPostText, body.myAngle, body.antiCustomNote]);
          if (leakCheck.blocked) return jsonResponse({ error: leakCheck.reason }, 400);
        }

        const activeGroupId = ctx.isTrial
          ? ""
          : await resolveEffectiveGroupIdD1(db, body.groupId || requestedGroupId, ctx.ownerToken);
        const [characters, groupAssets, groups] = await Promise.all([
          listCharacters(db, ctx.ownerToken),
          listKnowledgeAssetsD1(db, ctx.ownerToken, activeGroupId),
          listGroupsForOwnerD1(db, ctx.ownerToken),
        ]);
        const character = characters.find((c) => c.id === body.characterId) || characters[0] || {};
        const activeGroup = groups.find((g) => g.id === activeGroupId);
        const replyRing = resolveEffectiveKeyRing(ctx, env);

        const out = await generateRepliesCore({
          apiKey: replyRing,
          apiKeys: replyRing,
          character,
          targetPostText,
          targetHandle,
          myAngle: String(body.myAngle || "").trim(),
          replyStyle: String(body.replyStyle || "balanced").trim(),
          antiLevel: String(body.antiLevel || "off").trim(),
          antiCustomNote: String(body.antiCustomNote || "").trim(),
          groupAssets,
          activeGroupName: activeGroup?.name || "",
          model: body.geminiModel || env?.DEFAULT_GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
        });

        await recordUsageLogD1(db, {
          ownerToken: ctx.ownerToken,
          trialId: ctx.trialId || "",
          actionType: "reply",
          model: out.model,
          inTokens: out.usageMetadata?.promptTokenCount || 1100,
          outTokens: out.usageMetadata?.candidatesTokenCount || 360,
        });
        await recordCtxTrialActionD1(db, ctx, { action: "reply_muse", detail: "single", url });

        return jsonResponse({
          ...out,
          targetPostText,
          targetHandle,
          targetUrl,
          tweetId: fetchedTweetId,
        });
      }

      // リプ・Muse巡回：アカウント一覧・キーワード・複数URLからリプ候補ポストを一括収集
      if (method === "POST" && pathname === "/api/reply/discover") {
        assertTrialQuotaAvailable(ctx);
        const body = await request.json();
        const out = await discoverReplyCandidatesCore({
          xaiApiKey: resolveEffectiveXaiKey(ctx, env),
          handles: Array.isArray(body.handles) ? body.handles : [],
          urls: Array.isArray(body.urls) ? body.urls : [],
          listUrls: Array.isArray(body.listUrls) ? body.listUrls : [],
          keywords: String(body.keywords || "").trim(),
          excludeTweetIds: Array.isArray(body.excludeTweetIds) ? body.excludeTweetIds : [],
          maxItems: Number(body.maxItems) || 12,
        });
        return jsonResponse(out);
      }

      // リプ・Museキュー：収集済みポスト群に対して一括で自然なリプ案を生成
      if (method === "POST" && pathname === "/api/reply/batch-generate") {
        assertTrialQuotaAvailable(ctx);
        const body = await request.json();
        const posts = Array.isArray(body.posts) ? body.posts.slice(0, 10) : [];
        if (!posts.length) return jsonResponse({ error: "リプ案を作成する対象ポストがありません。" }, 400);
        if (!ctx.isAdmin) {
          const leakCheck = detectPromptExtractionAttempt([
            ...posts.map((p) => p?.text || ""),
            body.antiCustomNote,
          ]);
          if (leakCheck.blocked) return jsonResponse({ error: leakCheck.reason }, 400);
        }

        const activeGroupId = ctx.isTrial
          ? ""
          : await resolveEffectiveGroupIdD1(db, body.groupId || requestedGroupId, ctx.ownerToken);
        const [characters, groupAssets, groups] = await Promise.all([
          listCharacters(db, ctx.ownerToken),
          listKnowledgeAssetsD1(db, ctx.ownerToken, activeGroupId),
          listGroupsForOwnerD1(db, ctx.ownerToken),
        ]);
        const character = characters.find((c) => c.id === body.characterId) || characters[0] || {};
        const activeGroup = groups.find((g) => g.id === activeGroupId);
        const replyRing = resolveEffectiveKeyRing(ctx, env);

        const out = await generateRepliesBatchCore({
          apiKey: replyRing,
          apiKeys: replyRing,
          character,
          posts,
          replyStyle: String(body.replyStyle || "balanced").trim(),
          antiLevel: String(body.antiLevel || "off").trim(),
          antiCustomNote: String(body.antiCustomNote || "").trim(),
          groupAssets,
          activeGroupName: activeGroup?.name || "",
          model: body.geminiModel || env?.DEFAULT_GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
        });

        await recordUsageLogD1(db, {
          ownerToken: ctx.ownerToken,
          trialId: ctx.trialId || "",
          actionType: "reply_batch",
          model: out.model,
          inTokens: out.usageMetadata?.promptTokenCount || 2200,
          outTokens: out.usageMetadata?.candidatesTokenCount || 1100,
        });
        await recordCtxTrialActionD1(db, ctx, { action: "reply_muse", detail: `batch:${posts.length}`, url });

        return jsonResponse(out);
      }

      // Gemini 4 Live / Live Translate セッション（Ephemeral Token 発行）
      if (method === "POST" && pathname === "/api/live/session") {
        assertTrialQuotaAvailable(ctx);
        const rl = inviteLimiter.check(`live:${getClientIp(request)}:${ctx.ownerToken}`, { limit: 18, windowMs: 600_000 });
        if (!rl.ok) {
          return jsonResponse({ error: `音声セッションの開始頻度が高すぎます。${rl.retryAfterSec}秒後に再度お試しください。` }, 429);
        }
        const body = await request.json();
        if (!ctx.isAdmin) {
          const leakCheck = detectPromptExtractionAttempt([body.draftContext, body.customInstruction]);
          if (leakCheck.blocked) return jsonResponse({ error: leakCheck.reason }, 400);
        }
        const characters = await listCharacters(db, ctx.ownerToken);
        const character = characters.find((c) => c.id === body.characterId) || characters[0] || {};
        const effectiveGeminiKey = resolveEffectiveGeminiKey(ctx);
        const isUserOwnKey = Boolean(ctx.userGeminiKey && String(ctx.userGeminiKey).trim());

        const out = await issueGeminiLiveSessionCore({
          geminiApiKey: effectiveGeminiKey,
          isUserOwnKey,
          mode: String(body.mode || "live").trim(),
          character,
          draftContext: String(body.draftContext || "").trim(),
          targetLanguageCode: String(body.targetLanguageCode || "en").trim(),
          echoTargetLanguage: Boolean(body.echoTargetLanguage),
          voiceName: String(body.voiceName || "").trim(),
          thinkingLevel: String(body.thinkingLevel || "MINIMAL").trim(),
          enableGoogleSearch: body.enableGoogleSearch !== false,
          customInstruction: String(body.customInstruction || "").trim(),
          isTrial: Boolean(ctx.isTrial),
        });

        await recordUsageLogD1(db, {
          ownerToken: ctx.ownerToken,
          trialId: ctx.trialId || "",
          actionType: out.mode === "translate" ? "live_translate" : "live_voice",
          model: out.model,
          inTokens: 2500,
          outTokens: 2500,
        });
        await recordCtxTrialActionD1(db, ctx, { action: "live_audio", detail: out.mode || "live", url });

        return jsonResponse(out);
      }

      // 1ネタ → X本投稿・リプ欄誘導・Threads会話調の一括横展開
      if (method === "POST" && pathname === "/api/expand/crosspost") {
        assertTrialQuotaAvailable(ctx);
        const body = await request.json();
        if (!ctx.isAdmin) {
          const leakCheck = detectPromptExtractionAttempt([body.sourceText, body.offerLabel, body.offerUrl]);
          if (leakCheck.blocked) return jsonResponse({ error: leakCheck.reason }, 400);
        }
        const characters = await listCharacters(db, ctx.ownerToken);
        const character = characters.find((c) => c.id === body.characterId) || characters[0] || {};
        const ring = resolveEffectiveKeyRing(ctx, env);
        const out = await expandCrossPlatformCore({
          apiKey: ring,
          apiKeys: ring,
          character,
          sourceText: String(body.sourceText || "").trim(),
          offerUrl: String(body.offerUrl || "").trim(),
          offerLabel: String(body.offerLabel || "").trim(),
          model: body.geminiModel || env?.DEFAULT_GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
        });
        await recordUsageLogD1(db, {
          ownerToken: ctx.ownerToken,
          trialId: ctx.trialId || "",
          actionType: "crosspost",
          model: out.model,
          inTokens: out.usageMetadata?.promptTokenCount || 950,
          outTokens: out.usageMetadata?.candidatesTokenCount || 520,
        });
        await recordCtxTrialActionD1(db, ctx, { action: "expand_crosspost", detail: out.model || "", url });
        return jsonResponse(out);
      }

      // オプチャ誘導 ＆ 一気通貫ファネル文章生成
      if (method === "POST" && pathname === "/api/funnel/generate") {
        assertTrialQuotaAvailable(ctx);
        const body = await request.json();
        const productOrTheme = String(body.productOrTheme || "").trim();
        if (!productOrTheme) {
          return jsonResponse({ error: "オプチャのテーマ・企画名・商品・発信ネタを入力してください。" }, 400);
        }
        if (!ctx.isAdmin) {
          const leakCheck = detectPromptExtractionAttempt([
            productOrTheme,
            body.targetPain,
            body.benefitGiveaway,
            body.inviteUrl,
            body.urgencyNote,
            body.funnelToneAngle,
          ]);
          if (leakCheck.blocked) return jsonResponse({ error: leakCheck.reason }, 400);
        }

        const dir = await getGroupMemberDirectoryD1(
          db,
          ctx.isTrial ? "" : body.groupId || requestedGroupId,
          ctx.ownerToken
        );
        const activeGroupId = dir.effGroup;
        const [characters, revisions, groupAssets, groups] = await Promise.all([
          listCharacters(db, ctx.ownerToken),
          listRevisions(db, ctx.ownerToken, activeGroupId, dir),
          listKnowledgeAssetsD1(db, ctx.ownerToken, activeGroupId, dir),
          listGroupsForOwnerD1(db, ctx.ownerToken),
        ]);
        const character = characters.find((c) => c.id === body.characterId) || characters[0] || {};
        const activeGroup = groups.find((g) => g.id === activeGroupId) || null;
        const ring = resolveEffectiveKeyRing(ctx, env);

        const out = await generateFunnelCopyCore({
          apiKey: ring,
          apiKeys: ring,
          character,
          revisions,
          groupAssets,
          activeGroupName: activeGroup?.name || "",
          packType: String(body.packType || "openchat").trim(),
          productOrTheme,
          targetPain: String(body.targetPain || "").trim(),
          benefitGiveaway: String(body.benefitGiveaway || "").trim(),
          inviteUrl: String(body.inviteUrl || "").trim(),
          urgencyNote: String(body.urgencyNote || "").trim(),
          funnelToneAngle: String(body.funnelToneAngle || "おまかせ").trim(),
          model: body.geminiModel || env?.DEFAULT_GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
        });

        const genVisibility = normalizeItemVisibility(body.visibility, "group");
        const genAuthorName = resolveMemberDisplayNameD1(
          dir,
          ctx.ownerToken,
          ctx.authUser?.name || character.name || "発信者"
        );
        const now = new Date().toISOString();
        const generation = {
          id: `gen_${crypto.randomUUID().slice(0, 8)}`,
          ownerToken: ctx.ownerToken,
          groupId: genVisibility === "private" ? "" : activeGroupId,
          visibility: genVisibility,
          authorName: genAuthorName,
          createdAt: now,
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
        };

        if (db) {
          await db
            .prepare(
              `INSERT INTO generations (id, owner_token, group_id, character_id, data_json, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)`
            )
            .bind(generation.id, ctx.ownerToken, generation.groupId, generation.characterId, JSON.stringify(generation), now)
            .run();
          const uRes = await recordUsageLogD1(db, {
            id: generation.id,
            ownerToken: ctx.ownerToken,
            trialId: ctx.trialId || "",
            actionType: "funnel",
            model: out.model,
            inTokens: out.usageMetadata?.promptTokenCount || out.usage?.promptTokenCount || 1800,
            outTokens: out.usageMetadata?.candidatesTokenCount || out.usage?.candidatesTokenCount || 1400,
            createdAt: now,
          });
          await recordCtxTrialActionD1(db, ctx, {
            action: "gen_funnel",
            detail: out.packType,
            costJpy: uRes?.estJpy || 0,
            url,
          });
        } else {
          memFallback.generations.unshift(generation);
          await recordCtxTrialActionD1(db, ctx, { action: "gen_funnel", detail: out.packType, url });
        }

        const generationsOut = await listGenerationsScopedD1(db, ctx.ownerToken, activeGroupId, dir);
        const decoratedGen = decorateSharedRecordForClient(generation, {
          ownerToken: ctx.ownerToken,
          memberDirectory: dir,
        });

        return jsonResponse({
          ok: true,
          packType: out.packType,
          summaryTitle: out.summaryTitle,
          funnelStrategyNote: out.funnelStrategyNote,
          items: out.items,
          model: out.model,
          generation: decoratedGen,
          generations: generationsOut,
        });
      }

      // かんたん3秒ログイン（ID＋パスワード：未登録ならその場で自動作成）
      if (method === "POST" && pathname === "/api/auth/quick") {
        const body = await request.json();
        const loginId = String(body.loginId || "").trim().toLowerCase();
        const password = String(body.password || "");
        const rl = authLimiter.check(`auth:${getClientIp(request)}:${loginId.slice(0, 32)}`, { limit: 12, windowMs: 600_000 });
        if (!rl.ok) {
          return jsonResponse(
            { error: `ログイン試行が多すぎます。${rl.retryAfterSec}秒後に再度お試しください。` },
            429,
            { "Retry-After": String(rl.retryAfterSec) }
          );
        }
        if (loginId.length < 2) {
          return jsonResponse({ error: "ログインID（またはメールアドレス）を2文字以上で入力してください。" }, 400);
        }
        if (password.length < 4) {
          return jsonResponse({ error: "パスワードは4文字以上で入力してください。" }, 400);
        }

        let userRecord = null;
        if (db) {
          const row = await db
            .prepare(`SELECT login_id, owner_token, display_name, password_hash FROM users WHERE login_id = ?1`)
            .bind(loginId)
            .first();
          if (row) {
            userRecord = {
              loginId: row.login_id,
              ownerToken: row.owner_token,
              displayName: row.display_name,
              passwordHash: row.password_hash,
            };
          }
        } else {
          userRecord = memFallback.users.find((u) => u.loginId === loginId) || null;
        }

        let isNewUser = false;
        if (userRecord) {
          const ok = await verifyPasswordPbkdf2(password, userRecord.passwordHash);
          if (!ok) {
            return jsonResponse({ error: "パスワードが違います（既に登録されているIDです）。" }, 401);
          }
        } else {
          const quickOwner = await deriveQuickOwnerToken(loginId);
          const passwordHash = await hashPasswordPbkdf2(password);
          const displayName = String(body.displayName || loginId.split("@")[0] || loginId).trim();
          const now = new Date().toISOString();
          userRecord = { loginId, ownerToken: quickOwner, displayName, passwordHash };
          if (db) {
            await db
              .prepare(
                `INSERT INTO users (login_id, owner_token, display_name, password_hash, created_at) VALUES (?1, ?2, ?3, ?4, ?5)`
              )
              .bind(loginId, quickOwner, displayName, passwordHash, now)
              .run();
          } else {
            memFallback.users.push({ ...userRecord, createdAt: now });
          }
          isNewUser = true;
        }

        if (body.anonOwnerToken) {
          await migrateAnonOwnerD1(db, body.anonOwnerToken, userRecord.ownerToken);
        }

        const user = {
          sub: userRecord.ownerToken,
          email: loginId,
          name: userRecord.displayName,
          picture: "",
          provider: "quick",
        };
        const sessionToken = await signSessionToken({ user, ownerToken: userRecord.ownerToken }, getSessionSecret(env));
        const cookie = buildSessionCookieHeader(sessionToken, isHttps);

        return jsonResponse(
          {
            ok: true,
            isNewUser,
            sessionToken,
            user,
            data: await buildSummaryPayloadD1(db, userRecord.ownerToken, requestedGroupId),
          },
          200,
          { "Set-Cookie": cookie }
        );
      }

      // Google リダイレクト認証スタート（ポップアップなし・ログイン中の全Googleアカウント選択画面を表示）
      if (method === "POST" && pathname === "/api/auth/google/start") {
        const rl = authLimiter.check(`gstart:${getClientIp(request)}`, { limit: 20, windowMs: 600_000 });
        if (!rl.ok) {
          return jsonResponse(
            { error: `試行回数が多すぎます。${rl.retryAfterSec}秒後に再度お試しください。` },
            429,
            { "Retry-After": String(rl.retryAfterSec) }
          );
        }
        const body = await request.json();
        const clientId = String(body.googleClientId || env?.GOOGLE_CLIENT_ID || DEFAULT_GOOGLE_CLIENT_ID).trim();
        if (!clientId) {
          return jsonResponse({ error: "Google Client ID が設定されていません。" }, 400);
        }
        const state = `gst_${crypto.randomUUID().replace(/-/g, "")}`;
        const nonce = `gn_${crypto.randomUUID().replace(/-/g, "")}`;
        const mode = body.mode === "tab" ? "tab" : "redirect";
        const anonOwnerToken = sanitizeAnonOwnerToken(String(body.anonOwnerToken || ""));
        const expiresAt = Date.now() + 10 * 60 * 1000;
        const encryptedJson = await encryptSecretJson(
          {
            kind: "google_oidc",
            clientId,
            nonce,
            anonOwnerToken,
            mode,
          },
          getSessionSecret(env)
        );
        if (db) {
          await db.prepare(`DELETE FROM oauth_states WHERE expires_at < ?1`).bind(Date.now()).run();
          await db
            .prepare(`INSERT INTO oauth_states (state, encrypted_json, expires_at) VALUES (?1, ?2, ?3)`)
            .bind(state, encryptedJson, expiresAt)
            .run();
        } else {
          memFallback.oauthStates.set(state, { encryptedJson, expiresAt });
        }
        const redirectUri = `${url.origin}/api/auth/google/callback`;
        const authorizeUrl = buildGoogleOidcAuthorizeUrl({
          clientId,
          redirectUri,
          state,
          nonce,
          loginHint: String(body.loginHint || "").trim(),
          forceSelectAccount: true,
        });
        return jsonResponse({ ok: true, authorizeUrl, redirectUri });
      }

      // Google リダイレクト認証コールバック（form_post または GET エラー・ハッシュフォールバック）
      if ((method === "POST" || method === "GET") && pathname === "/api/auth/google/callback") {
        const params = await readWorkerCallbackParams(request, url);
        const idToken = String(params.id_token || params.credential || "").trim();
        const state = String(params.state || "").trim();
        const errCode = String(params.error || "").trim();
        const errDesc = String(params.error_description || "").trim();

        if (method === "GET" && !idToken && !errCode) {
          return htmlResponse(
            renderGoogleAuthCallbackHtml({ ok: false, enableHashFallback: true, errorMessage: "" }),
            200
          );
        }

        let stateData = null;
        if (state) {
          if (db) {
            const row = await db
              .prepare(`SELECT encrypted_json, expires_at FROM oauth_states WHERE state = ?1`)
              .bind(state)
              .first();
            await db.prepare(`DELETE FROM oauth_states WHERE state = ?1`).bind(state).run();
            if (row && Number(row.expires_at) >= Date.now()) {
              stateData = await decryptSecretJson(row.encrypted_json, getSessionSecret(env));
            }
          } else {
            const cached = memFallback.oauthStates.get(state);
            memFallback.oauthStates.delete(state);
            if (cached && cached.expiresAt >= Date.now()) {
              stateData = await decryptSecretJson(cached.encryptedJson, getSessionSecret(env));
            }
          }
        }
        const mode = stateData?.mode === "tab" ? "tab" : "redirect";

        if (errCode) {
          return htmlResponse(
            renderGoogleAuthCallbackHtml({
              ok: false,
              mode,
              errorMessage: formatWorkerGoogleRedirectError(errCode, errDesc, url.origin),
            }),
            200
          );
        }

        if (!stateData || stateData.kind !== "google_oidc") {
          return htmlResponse(
            renderGoogleAuthCallbackHtml({
              ok: false,
              mode,
              errorMessage:
                "ログイン確認の有効期限（10分）が切れました。もう一度「Googleアカウントを選んでログイン」を押してください。",
            }),
            400
          );
        }

        try {
          const user = await verifyGoogleIdToken(idToken, stateData.clientId, stateData.nonce);
          const googleOwnerToken = `g_${user.sub}`;
          if (stateData.anonOwnerToken && stateData.anonOwnerToken !== "anon") {
            await migrateAnonOwnerD1(db, stateData.anonOwnerToken, googleOwnerToken);
          }
          const sessionToken = await signSessionToken({ user, ownerToken: googleOwnerToken }, getSessionSecret(env));
          const cookie = buildSessionCookieHeader(sessionToken, isHttps);
          return htmlResponse(
            renderGoogleAuthCallbackHtml({
              ok: true,
              user,
              sessionToken,
              ownerToken: googleOwnerToken,
              mode,
            }),
            200,
            { "Set-Cookie": cookie }
          );
        } catch (err) {
          return htmlResponse(
            renderGoogleAuthCallbackHtml({
              ok: false,
              mode,
              errorMessage: err?.message || "Googleログイントークンの検証に失敗しました。",
            }),
            400
          );
        }
      }

      // 保存済み複数アカウント間のワンクリック切替（署名済みセッショントークン検証）
      if (method === "POST" && pathname === "/api/auth/switch") {
        const rl = authLimiter.check(`aswitch:${getClientIp(request)}`, { limit: 30, windowMs: 600_000 });
        if (!rl.ok) {
          return jsonResponse(
            { error: `切替試行が多すぎます。${rl.retryAfterSec}秒後に再度お試しください。` },
            429,
            { "Retry-After": String(rl.retryAfterSec) }
          );
        }
        const body = await request.json();
        const targetToken = String(body.targetSessionToken || "").trim();
        const verified = await verifySessionToken(targetToken, getSessionSecret(env));
        if (!verified?.user || !verified?.ownerToken) {
          return jsonResponse(
            { error: "このアカウントのログイン期限が切れています。「再ログイン」からもう一度認証してください。" },
            401
          );
        }
        const sessionToken = await signSessionToken(
          { user: verified.user, ownerToken: verified.ownerToken },
          getSessionSecret(env)
        );
        const cookie = buildSessionCookieHeader(sessionToken, isHttps);
        return jsonResponse(
          {
            ok: true,
            sessionToken,
            user: verified.user,
            data: await buildSummaryPayloadD1(db, verified.ownerToken, requestedGroupId),
          },
          200,
          { "Set-Cookie": cookie }
        );
      }

      // Google OIDC ログイン検証 & セッション発行
      if (method === "POST" && pathname === "/api/auth/google") {
        const body = await request.json();
        const expectedClientId = String(body.googleClientId || env?.GOOGLE_CLIENT_ID || DEFAULT_GOOGLE_CLIENT_ID).trim();
        const user = body.accessToken
          ? await verifyGoogleAccessToken(body.accessToken, expectedClientId)
          : await verifyGoogleIdToken(body.idToken, expectedClientId);
        const googleOwnerToken = `g_${user.sub}`;

        if (body.anonOwnerToken) {
          await migrateAnonOwnerD1(db, body.anonOwnerToken, googleOwnerToken);
        }

        const sessionToken = await signSessionToken({ user, ownerToken: googleOwnerToken }, getSessionSecret(env));
        const cookie = buildSessionCookieHeader(sessionToken, isHttps);

        return jsonResponse(
          {
            ok: true,
            sessionToken,
            user,
            data: await buildSummaryPayloadD1(db, googleOwnerToken, requestedGroupId),
          },
          200,
          { "Set-Cookie": cookie }
        );
      }

      if (method === "POST" && pathname === "/api/auth/logout") {
        return jsonResponse({ ok: true }, 200, { "Set-Cookie": buildClearSessionCookieHeader(isHttps) });
      }

      // X OAuth 2.0 コールバック
      if (method === "GET" && pathname === "/api/x/oauth/callback") {
        const code = url.searchParams.get("code") || "";
        const state = url.searchParams.get("state") || "";
        const errParam = url.searchParams.get("error") || "";
        if (errParam) {
          return htmlResponse(
            renderOAuthCallbackHtml({ ok: false, message: `X側で認可がキャンセルされました（${errParam}）。` }),
            400
          );
        }
        let encryptedState = null;
        let expiresAt = 0;
        if (db) {
          const row = await db.prepare(`SELECT encrypted_json, expires_at FROM oauth_states WHERE state = ?1`).bind(state).first();
          await db.prepare(`DELETE FROM oauth_states WHERE state = ?1`).bind(state).run();
          if (row) {
            encryptedState = row.encrypted_json;
            expiresAt = Number(row.expires_at);
          }
        } else {
          const cached = memFallback.oauthStates.get(state);
          memFallback.oauthStates.delete(state);
          if (cached) {
            encryptedState = cached.encryptedJson;
            expiresAt = cached.expiresAt;
          }
        }
        if (!encryptedState || expiresAt < Date.now()) {
          return htmlResponse(
            renderOAuthCallbackHtml({ ok: false, message: "認証セッションの有効期限が切れました。もう一度お試しください。" }),
            400
          );
        }
        const stateData = await decryptSecretJson(encryptedState, getSessionSecret(env));
        if (!stateData) {
          return htmlResponse(renderOAuthCallbackHtml({ ok: false, message: "認証状態の復元に失敗しました。" }), 400);
        }
        const tokenBundle = await exchangeXOAuthCode({
          clientId: stateData.clientId,
          clientSecret: stateData.clientSecret,
          code,
          redirectUri: `${url.origin}/api/x/oauth/callback`,
          codeVerifier: stateData.codeVerifier,
        });
        const encryptedJson = await encryptSecretJson(tokenBundle, getSessionSecret(env));
        await saveXConnectionD1(db, {
          ownerToken: stateData.ownerToken,
          characterId: stateData.characterId,
          encryptedJson,
          meta: tokenBundle,
        });
        return htmlResponse(
          renderOAuthCallbackHtml({
            ok: true,
            message: `${tokenBundle.xUsername || tokenBundle.xName || "𝕏アカウント"} を連携しました。このウィンドウは自動で閉じます。`,
            payload: { characterId: stateData.characterId, xUsername: tokenBundle.xUsername },
          })
        );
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

      if (method === "POST" && pathname === "/api/settings") {
        return jsonResponse({ ok: true, config: buildPublicConfig(env) });
      }

      // ==================== Stripe プラン・サブスク課金 API ====================
      if (method === "GET" && pathname === "/api/billing/status") {
        return jsonResponse(await buildWorkerBillingStatusPayloadD1(db, ctx, env, url.origin));
      }

      if (method === "POST" && pathname === "/api/billing/checkout") {
        const body = await request.json();
        const planId = String(body.planId || "").trim().toLowerCase();
        const [billingCfg, secrets] = await Promise.all([
          getBillingConfigD1(db, env),
          getStripeSecretsD1(db, env),
        ]);
        try {
          const out = await createStripeCheckoutSessionCore({
            secretKey: secrets.secretKey,
            planId,
            ownerToken: ctx.ownerToken,
            userEmail: String(ctx.authUser?.email || body.email || "").trim(),
            originUrl: url.origin,
            billingConfig: billingCfg,
          });
          await recordCtxTrialActionD1(db, ctx, { action: "billing_checkout", detail: planId, url });
          return jsonResponse({ ok: true, ...out });
        } catch (err) {
          return jsonResponse({ error: err?.message || "Stripe決済の開始に失敗しました。" }, 400);
        }
      }

      if (method === "POST" && pathname === "/api/billing/verify-session") {
        const body = await request.json();
        const sessionId = String(body.sessionId || "").trim();
        const [billingCfg, secrets] = await Promise.all([
          getBillingConfigD1(db, env),
          getStripeSecretsD1(db, env),
        ]);
        try {
          const verified = await verifyStripeCheckoutSessionCore({
            secretKey: secrets.secretKey,
            sessionId,
            billingConfig: billingCfg,
          });
          const updatedSub = await upsertBillingSubscriptionD1(db, {
            ...verified,
            ownerToken: verified.ownerToken || ctx.ownerToken,
          });
          ctx.subscription = updatedSub;
          ctx.hasPaidPlan = isSubscriptionPaidActive(updatedSub);
          const statusPayload = await buildWorkerBillingStatusPayloadD1(db, ctx, env, url.origin);
          return jsonResponse({ ...statusPayload, verified: true });
        } catch (err) {
          return jsonResponse({ error: err?.message || "Stripe決済セッションの確認に失敗しました。" }, 400);
        }
      }

      if (method === "POST" && pathname === "/api/billing/portal") {
        const body = await request.json().catch(() => ({}));
        const [billingCfg, secrets, sub] = await Promise.all([
          getBillingConfigD1(db, env),
          getStripeSecretsD1(db, env),
          getBillingSubscriptionD1(db, ctx.ownerToken),
        ]);
        const returnUrl = String(
          body.returnUrl || `${url.origin}${billingCfg.portalReturnPath || "/?view=settings&stab=billing"}`
        );
        try {
          const out = await createStripePortalSessionCore({
            secretKey: secrets.secretKey,
            customerId: sub.stripeCustomerId,
            returnUrl,
          });
          return jsonResponse({ ok: true, ...out });
        } catch (err) {
          return jsonResponse({ error: err?.message || "カスタマーポータルの起動に失敗しました。" }, 400);
        }
      }

      if (method === "POST" && pathname === "/api/billing/config") {
        if (!ctx.isAdmin) {
          return jsonResponse({ error: "管理者権限が必要です。" }, 403);
        }
        const body = await request.json();
        await updateBillingConfigD1(db, body, env);
        return jsonResponse(await buildWorkerBillingStatusPayloadD1(db, ctx, env, url.origin));
      }

      // ユーザーデータのバックアップ書き出し ＆ 非破壊マージ復元
      if (method === "GET" && pathname === "/api/backup/export") {
        const [characters, posts, revisions, sharedPatterns, generations, dmLeads, knowledgeAssets, corpusItems, campaigns] = await Promise.all([
          listCharacters(db, ctx.ownerToken),
          listPosts(db, ctx.ownerToken),
          listRevisions(db, ctx.ownerToken),
          listSharedPatternsScopedD1(db, ctx.ownerToken, ""),
          listGenerations(db, ctx.ownerToken),
          listDmLeads(db, ctx.ownerToken),
          listKnowledgeAssetsD1(db, ctx.ownerToken, ""),
          listScopedCorpusItemsD1(db, ctx.ownerToken, ""),
          listCampaignsD1(db, ctx.ownerToken),
        ]);
        let campaignItems = [];
        if (db) {
          const ciRows = await db
            .prepare(`SELECT data_json FROM campaign_items WHERE owner_token = ?1 LIMIT 5000`)
            .bind(ctx.ownerToken)
            .all();
          campaignItems = (ciRows.results || []).map((r) => JSON.parse(r.data_json));
        } else {
          campaignItems = memFallback.campaignItems.filter((it) => it.ownerToken === ctx.ownerToken);
        }
        let dailyLogs = [];
        if (db) {
          const rows = await db
            .prepare(`SELECT data_json FROM daily_logs WHERE owner_token = ?1 ORDER BY date_key DESC LIMIT 90`)
            .bind(ctx.ownerToken)
            .all();
          dailyLogs = (rows.results || []).map((r) => JSON.parse(r.data_json));
        } else {
          dailyLogs = memFallback.dailyLogs.filter((l) => l.ownerToken === ctx.ownerToken);
        }
        return jsonResponse({
          format: "writing-honjin-backup-v1",
          exportedAt: new Date().toISOString(),
          characters: characters.filter((c) => c.ownerToken === ctx.ownerToken),
          posts,
          revisions: revisions.filter((r) => r.ownerToken === ctx.ownerToken),
          generations,
          dmLeads,
          dailyLogs,
          sharedPatterns: sharedPatterns.filter((p) => !p.groupId && p.ownerToken === ctx.ownerToken),
          knowledgeAssets,
          corpusItems,
          campaigns,
          campaignItems,
        });
      }

      if (method === "POST" && pathname === "/api/backup/import") {
        const body = await request.json();
        const backup = validateBackupPayload(body.backup || body);
        const added = { characters: 0, posts: 0, revisions: 0, patterns: 0, assets: 0, dmLeads: 0, corpusItems: 0, campaigns: 0 };
        const now = new Date().toISOString();

        const [curChars, curPosts, curRevs, curPats, curGens, curLeads] = await Promise.all([
          listCharacters(db, ctx.ownerToken),
          listPosts(db, ctx.ownerToken),
          listRevisions(db, ctx.ownerToken),
          listSharedPatternsScopedD1(db, ctx.ownerToken, ""),
          listGenerations(db, ctx.ownerToken),
          listDmLeads(db, ctx.ownerToken),
        ]);

        const charIds = new Set(curChars.filter((c) => c.ownerToken === ctx.ownerToken).map((c) => c.id));
        for (const raw of Array.isArray(backup.characters) ? backup.characters : []) {
          if (!raw || !raw.id || charIds.has(raw.id)) continue;
          charIds.add(raw.id);
          const item = { ...raw, ownerToken: ctx.ownerToken };
          if (db) {
            await db
              .prepare(`INSERT OR IGNORE INTO characters (id, owner_token, data_json, updated_at) VALUES (?1, ?2, ?3, ?4)`)
              .bind(item.id, ctx.ownerToken, JSON.stringify(item), item.updatedAt || now)
              .run();
          } else {
            memFallback.characters.push(item);
          }
          added.characters += 1;
        }

        const postIds = new Set(curPosts.map((p) => p.id));
        for (const raw of Array.isArray(backup.posts) ? backup.posts : []) {
          if (!raw || !raw.id || postIds.has(raw.id)) continue;
          postIds.add(raw.id);
          const item = { ...raw, ownerToken: ctx.ownerToken };
          if (db) {
            await db
              .prepare(`INSERT OR IGNORE INTO posts (id, owner_token, character_id, data_json, created_at) VALUES (?1, ?2, ?3, ?4, ?5)`)
              .bind(item.id, ctx.ownerToken, item.characterId || "", JSON.stringify(item), item.createdAt || now)
              .run();
          } else {
            memFallback.posts.push(item);
          }
          added.posts += 1;
        }

        const revIds = new Set(curRevs.map((r) => r.id));
        for (const raw of Array.isArray(backup.revisions) ? backup.revisions : []) {
          if (!raw || !raw.id || revIds.has(raw.id)) continue;
          revIds.add(raw.id);
          const item = { ...raw, ownerToken: ctx.ownerToken };
          if (db) {
            await db
              .prepare(`INSERT OR IGNORE INTO revisions (id, owner_token, character_id, data_json, created_at) VALUES (?1, ?2, ?3, ?4, ?5)`)
              .bind(item.id, ctx.ownerToken, item.characterId || "", JSON.stringify(item), item.createdAt || now)
              .run();
          } else {
            memFallback.revisions.push(item);
          }
          added.revisions += 1;
        }

        const patIds = new Set(curPats.map((p) => p.id));
        for (const raw of Array.isArray(backup.sharedPatterns) ? backup.sharedPatterns : []) {
          if (!raw || !raw.id || patIds.has(raw.id)) continue;
          patIds.add(raw.id);
          const item = { ...raw, ownerToken: ctx.ownerToken, groupId: "" };
          if (db) {
            await db
              .prepare(
                `INSERT OR IGNORE INTO shared_patterns (id, owner_token, group_id, target_type, first_line_key, data_json, use_count, last_used_at) VALUES (?1, ?2, '', ?3, ?4, ?5, ?6, ?7)`
              )
              .bind(
                item.id,
                ctx.ownerToken,
                item.targetType === "article" ? "article" : "post",
                normalizePatternKey(item.firstLine || item.title),
                JSON.stringify(item),
                Number(item.useCount) || 1,
                item.lastUsedAt || now
              )
              .run();
          } else {
            memFallback.sharedPatterns.push(item);
          }
          added.patterns += 1;
        }

        const genIds = new Set(curGens.map((g) => g.id));
        for (const raw of Array.isArray(backup.generations) ? backup.generations : []) {
          if (!raw || !raw.id || genIds.has(raw.id)) continue;
          genIds.add(raw.id);
          const item = { ...raw, ownerToken: ctx.ownerToken };
          if (db) {
            await db
              .prepare(`INSERT OR IGNORE INTO generations (id, owner_token, character_id, data_json, created_at) VALUES (?1, ?2, ?3, ?4, ?5)`)
              .bind(item.id, ctx.ownerToken, item.characterId || "", JSON.stringify(item), item.createdAt || now)
              .run();
          } else {
            memFallback.generations.push(item);
          }
        }

        const leadIds = new Set(curLeads.map((l) => l.id));
        for (const raw of Array.isArray(backup.dmLeads) ? backup.dmLeads : []) {
          if (!raw || !raw.id || leadIds.has(raw.id)) continue;
          leadIds.add(raw.id);
          const item = { ...raw, ownerToken: ctx.ownerToken };
          if (db) {
            await db
              .prepare(`INSERT OR IGNORE INTO dm_leads (id, owner_token, target_handle, data_json, updated_at) VALUES (?1, ?2, ?3, ?4, ?5)`)
              .bind(item.id, ctx.ownerToken, item.handle || "", JSON.stringify(item), item.updatedAt || now)
              .run();
          } else {
            memFallback.dmLeads.push(item);
          }
          added.dmLeads += 1;
        }

        if (Array.isArray(backup.knowledgeAssets) && backup.knowledgeAssets.length) {
          const kaRes = await ingestKnowledgeAssetsD1(db, backup.knowledgeAssets, {
            ownerToken: ctx.ownerToken,
            groupId: "",
            authorName: ctx.authUser?.name || "",
          });
          added.assets = kaRes.created.length;
        }

        if (Array.isArray(backup.corpusItems) && backup.corpusItems.length) {
          const cRes = await importCorpusItemsD1(db, backup.corpusItems, {
            ownerToken: ctx.ownerToken,
            activeGroupId: "",
          });
          added.corpusItems = cRes.addedCount;
        }

        if (Array.isArray(backup.campaigns) && backup.campaigns.length) {
          const curCamps = await listCampaignsD1(db, ctx.ownerToken);
          const campIds = new Set(curCamps.map((c) => c.id));
          for (const raw of backup.campaigns) {
            if (!raw || !raw.id || campIds.has(raw.id)) continue;
            campIds.add(raw.id);
            await saveCampaignD1(db, raw, ctx.ownerToken);
            added.campaigns += 1;
          }
          if (Array.isArray(backup.campaignItems) && backup.campaignItems.length) {
            const grouped = new Map();
            for (const it of backup.campaignItems) {
              if (!it || !it.campaignId || !it.id) continue;
              if (!grouped.has(it.campaignId)) grouped.set(it.campaignId, []);
              grouped.get(it.campaignId).push(it);
            }
            for (const [cid, list] of grouped.entries()) {
              const found = await getCampaignWithItemsD1(db, cid, ctx.ownerToken);
              if (found && found.items.length === 0) {
                await replaceCampaignItemsD1(db, cid, list, ctx.ownerToken);
              }
            }
          }
        }

        return jsonResponse({
          ok: true,
          added,
          data: await buildSummaryPayloadD1(db, ctx.ownerToken, requestedGroupId),
        });
      }

      // X OAuth 2.0 PKCE 認可スタート
      if (method === "POST" && pathname === "/api/x/oauth/start") {
        const body = await request.json();
        const clientId = String(body.clientId || "").trim();
        const characterId = String(body.characterId || "").trim();
        if (!clientId) {
          return jsonResponse(
            {
              error: "X Developer Portal の OAuth 2.0 Client ID を入力してください（APIを使わない0円確認投稿は設定不要です）。",
            },
            400
          );
        }
        if (!characterId) return jsonResponse({ error: "連携するキャラクターを選択してください。" }, 400);

        const { codeVerifier, codeChallenge } = await generatePkcePair();
        const state = `st_${crypto.randomUUID().replace(/-/g, "")}`;
        const expiresAt = Date.now() + 10 * 60 * 1000;
        const encryptedJson = await encryptSecretJson(
          {
            clientId,
            clientSecret: String(body.clientSecret || "").trim(),
            codeVerifier,
            characterId,
            ownerToken: ctx.ownerToken,
          },
          getSessionSecret(env)
        );
        if (db) {
          await db.prepare(`DELETE FROM oauth_states WHERE expires_at < ?1`).bind(Date.now()).run();
          await db
            .prepare(`INSERT INTO oauth_states (state, encrypted_json, expires_at) VALUES (?1, ?2, ?3)`)
            .bind(state, encryptedJson, expiresAt)
            .run();
        } else {
          memFallback.oauthStates.set(state, { encryptedJson, expiresAt });
        }
        const redirectUri = `${url.origin}/api/x/oauth/callback`;
        const authorizeUrl = buildXOAuthAuthorizeUrl({ clientId, redirectUri, state, codeChallenge });
        return jsonResponse({ authorizeUrl, redirectUri });
      }

      if (method === "DELETE" && pathname.startsWith("/api/x/connections/")) {
        const characterId = pathname.slice("/api/x/connections/".length);
        const id = `${ctx.ownerToken}__${characterId}`;
        if (db) {
          await db.prepare(`DELETE FROM x_connections WHERE id = ?1 AND owner_token = ?2`).bind(id, ctx.ownerToken).run();
        } else {
          memFallback.xConnections = memFallback.xConnections.filter((c) => c.id !== id);
        }
        return jsonResponse({ ok: true, xConnections: await listPublicXConnections(db, ctx.ownerToken) });
      }

      if (method === "GET" && pathname === "/api/x/oembed") {
        try {
          const rawUrl = url.searchParams.get("url") || "";
          const includeThread = url.searchParams.get("thread") === "1";
          const maxThreadItems = Number(url.searchParams.get("max")) || 15;
          const data = await fetchXPostOembedCore(rawUrl, {
            xaiApiKey: ctx.userXaiKey || env.XAI_API_KEY || "",
            includeThread,
            maxThreadItems,
          });
          return jsonResponse(data);
        } catch (err) {
          return jsonResponse({ error: err?.message || "URLの解析に失敗しました。" }, 400);
        }
      }

      if (method === "POST" && pathname === "/api/x/post") {
        const body = await request.json();
        if (body.humanConfirmed !== true) {
          return jsonResponse(
            {
              error: "安全ルールにより、送信前確認ダイアログで本文とアカウントを人間が承認した場合のみ送信できます。",
            },
            400
          );
        }
        const characterId = String(body.characterId || "").trim();
        const record = await getXConnectionD1(db, ctx.ownerToken, characterId);
        if (!record?.encryptedJson) {
          return jsonResponse(
            { error: "このキャラクターにはX OAuth APIが未連携です。「𝕏投稿画面を開く（0円）」ボタンをご利用ください。" },
            400
          );
        }
        const decrypted = await decryptSecretJson(record.encryptedJson, getSessionSecret(env));
        if (!decrypted?.accessToken) {
          return jsonResponse({ error: "X認証トークンの復号に失敗しました。再連携してください。" }, 400);
        }
        const { bundle, refreshed } = await refreshXOAuthTokenIfNeeded(decrypted);
        if (refreshed) {
          const updatedEnc = await encryptSecretJson(bundle, getSessionSecret(env));
          await saveXConnectionD1(db, {
            ownerToken: ctx.ownerToken,
            characterId,
            encryptedJson: updatedEnc,
            meta: bundle,
          });
        }
        const posted = await publishPostViaXApi({
          accessToken: bundle.accessToken,
          text: body.text,
          replyToTweetId: body.replyToTweetId || "",
          quoteTweetId: body.quoteTweetId || "",
        });
        return jsonResponse({
          ok: true,
          tweetId: posted.tweetId,
          xUsername: bundle.xUsername || "",
          url: `https://x.com/i/web/status/${posted.tweetId}`,
        });
      }

      // DM営業・アカウント分析
      if (method === "POST" && pathname === "/api/dm/analyze") {
        assertTrialQuotaAvailable(ctx);
        const body = await request.json();
        if (!ctx.isAdmin) {
          const leakCheck = detectPromptExtractionAttempt([body.campaignGoal, body.manualNotes, body.antiCustomNote]);
          if (leakCheck.blocked) return jsonResponse({ error: leakCheck.reason }, 400);
        }
        const characters = await listCharacters(db, ctx.ownerToken);
        const character = characters.find((c) => c.id === body.characterId) || characters[0];
        if (!character) return jsonResponse({ error: "送信元キャラクターが見つかりません。" }, 400);

        const dmModel = body.geminiModel || env?.DEFAULT_GEMINI_MODEL || DEFAULT_GEMINI_MODEL;
        const dmRing = resolveEffectiveKeyRing(ctx, env);
        const out = await analyzeAccountAndBuildDmCore({
          geminiApiKey: dmRing,
          apiKeys: dmRing,
          xaiApiKey: resolveEffectiveXaiKey(ctx, env),
          geminiModel: dmModel,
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
        await recordUsageLogD1(db, {
          ownerToken: ctx.ownerToken,
          trialId: ctx.trialId || "",
          actionType: "dm",
          model: dmModel,
          inTokens: 3200,
          outTokens: 1400,
        });

        const now = new Date().toISOString();
        const cleanHandle = normalizeXHandle(out.handle || body.targetHandle || "");
        const handleTag = cleanHandle ? `@${cleanHandle}` : String(body.targetHandle || "名称未設定").trim();
        const currentLeads = await listDmLeads(db, ctx.ownerToken);
        const existing = currentLeads.find(
          (l) =>
            cleanHandle &&
            String(l.handle || "").toLowerCase() === handleTag.toLowerCase() &&
            l.senderCharacterId === character.id
        );

        const analysis = out.analysis || {};
        const lead = existing
          ? {
              ...existing,
              displayName: String(analysis.displayName || existing.displayName || "").trim(),
              senderCharacterName: character.name,
              senderHandle: character.handle || "",
              campaignGoal: String(body.campaignGoal || character.dmOfferGoal || existing.campaignGoal || "").trim(),
              approachType: String(body.approachType || existing.approachType || "auto").trim(),
              priorityRank: ["S", "A", "B"].includes(String(analysis.priorityRank || "").toUpperCase())
                ? String(analysis.priorityRank).toUpperCase()
                : existing.priorityRank || "A",
              priorityReason: String(analysis.priorityReason || existing.priorityReason || "").trim(),
              personaSummary: String(analysis.personaSummary || existing.personaSummary || "").trim(),
              strengths: Array.isArray(analysis.strengths) ? analysis.strengths : existing.strengths || [],
              weaknesses: Array.isArray(analysis.weaknesses) ? analysis.weaknesses : existing.weaknesses || [],
              buyingTriggers: Array.isArray(analysis.buyingTriggers) ? analysis.buyingTriggers : existing.buyingTriggers || [],
              topHookPosts: Array.isArray(analysis.topHookPosts) ? analysis.topHookPosts : existing.topHookPosts || [],
              bestAngle: String(analysis.bestAngle || existing.bestAngle || "").trim(),
              recommendedStep: String(analysis.recommendedStep || existing.recommendedStep || "").trim(),
              messages: { ...(existing.messages || {}), ...(analysis.messages || {}) },
              fetchSource: out.fetchSource || existing.fetchSource || "",
              rawProfile: out.rawProfile || existing.rawProfile || null,
              updatedAt: now,
            }
          : {
              id: `lead_${crypto.randomUUID().slice(0, 8)}`,
              ownerToken: ctx.ownerToken,
              handle: handleTag,
              displayName: String(analysis.displayName || "").trim(),
              senderCharacterId: character.id,
              senderCharacterName: character.name,
              senderHandle: character.handle || "",
              campaignGoal: String(body.campaignGoal || character.dmOfferGoal || "").trim(),
              approachType: String(body.approachType || "auto").trim(),
              status: "uncontacted",
              priorityRank: ["S", "A", "B"].includes(String(analysis.priorityRank || "").toUpperCase())
                ? String(analysis.priorityRank).toUpperCase()
                : "A",
              priorityReason: String(analysis.priorityReason || "").trim(),
              personaSummary: String(analysis.personaSummary || "").trim(),
              strengths: Array.isArray(analysis.strengths) ? analysis.strengths : [],
              weaknesses: Array.isArray(analysis.weaknesses) ? analysis.weaknesses : [],
              buyingTriggers: Array.isArray(analysis.buyingTriggers) ? analysis.buyingTriggers : [],
              topHookPosts: Array.isArray(analysis.topHookPosts) ? analysis.topHookPosts : [],
              bestAngle: String(analysis.bestAngle || "").trim(),
              recommendedStep: String(analysis.recommendedStep || "").trim(),
              messages: {
                publicReplyToWarmUp: String(analysis.messages?.publicReplyToWarmUp || "").trim(),
                communityInviteDm: String(analysis.messages?.communityInviteDm || "").trim(),
                salesPitchDm: String(analysis.messages?.salesPitchDm || "").trim(),
                followUpDm: String(analysis.messages?.followUpDm || "").trim(),
                closingOfferDm: String(analysis.messages?.closingOfferDm || "").trim(),
              },
              memo: "",
              contactHistory: [],
              fetchSource: out.fetchSource || "",
              rawProfile: out.rawProfile || null,
              createdAt: now,
              updatedAt: now,
            };

        if (db) {
          await db
            .prepare(
              `INSERT INTO dm_leads (id, owner_token, target_handle, data_json, updated_at) VALUES (?1, ?2, ?3, ?4, ?5)
               ON CONFLICT(id) DO UPDATE SET data_json = excluded.data_json, updated_at = excluded.updated_at WHERE dm_leads.owner_token = ?2`
            )
            .bind(lead.id, ctx.ownerToken, handleTag.toLowerCase(), JSON.stringify(lead), now)
            .run();
        } else {
          const idx = memFallback.dmLeads.findIndex((l) => l.id === lead.id);
          if (idx >= 0) memFallback.dmLeads[idx] = lead;
          else memFallback.dmLeads.unshift(lead);
        }

        const updatedLeads = await listDmLeads(db, ctx.ownerToken);
        const crossAccountContacts = updatedLeads
          .filter((l) => String(l.handle || "").toLowerCase() === handleTag.toLowerCase())
          .map((l) => ({
            leadId: l.id,
            senderCharacterId: l.senderCharacterId,
            senderCharacterName: l.senderCharacterName,
            senderHandle: l.senderHandle,
            status: l.status,
            updatedAt: l.updatedAt,
            contactCount: Array.isArray(l.contactHistory) ? l.contactHistory.length : 0,
          }));

        return jsonResponse({
          lead,
          dmLeads: updatedLeads,
          crossAccountContacts,
          model: out.model,
          fetchSource: out.fetchSource,
          usage: out.usage,
        });
      }

      if (method === "PUT" && pathname.startsWith("/api/dm/leads/")) {
        const id = pathname.slice("/api/dm/leads/".length);
        const body = await request.json();
        const leads = await listDmLeads(db, ctx.ownerToken);
        const lead = leads.find((l) => l.id === id);
        if (!lead) return jsonResponse({ error: "対象の営業カルテが見つかりません。" }, 404);

        if (typeof body.status === "string" && body.status.trim()) lead.status = body.status.trim();
        if (typeof body.priorityRank === "string" && ["S", "A", "B"].includes(body.priorityRank.toUpperCase())) {
          lead.priorityRank = body.priorityRank.toUpperCase();
        }
        if (body.messages && typeof body.messages === "object") {
          lead.messages = { ...(lead.messages || {}), ...body.messages };
        }
        if (typeof body.memo === "string") lead.memo = body.memo.trim();
        if (body.contactEntry && typeof body.contactEntry === "object") {
          lead.contactHistory = Array.isArray(lead.contactHistory) ? lead.contactHistory : [];
          lead.contactHistory.unshift({
            at: new Date().toISOString(),
            action: String(body.contactEntry.action || "dm_sent"),
            senderCharacterId: String(body.contactEntry.senderCharacterId || lead.senderCharacterId || ""),
            senderCharacterName: String(body.contactEntry.senderCharacterName || lead.senderCharacterName || ""),
            senderHandle: String(body.contactEntry.senderHandle || lead.senderHandle || ""),
            note: String(body.contactEntry.note || "").slice(0, 200),
          });
        }
        lead.updatedAt = new Date().toISOString();

        if (db) {
          await db
            .prepare(`UPDATE dm_leads SET data_json = ?1, updated_at = ?2 WHERE id = ?3 AND owner_token = ?4`)
            .bind(JSON.stringify(lead), lead.updatedAt, id, ctx.ownerToken)
            .run();
        }
        return jsonResponse({ lead, dmLeads: await listDmLeads(db, ctx.ownerToken) });
      }

      if (method === "DELETE" && pathname.startsWith("/api/dm/leads/")) {
        const id = pathname.slice("/api/dm/leads/".length);
        if (db) {
          await db.prepare(`DELETE FROM dm_leads WHERE id = ?1 AND owner_token = ?2`).bind(id, ctx.ownerToken).run();
        } else {
          memFallback.dmLeads = memFallback.dmLeads.filter((l) => !(l.id === id && l.ownerToken === ctx.ownerToken));
        }
        return jsonResponse({ ok: true, dmLeads: await listDmLeads(db, ctx.ownerToken) });
      }

      // キャラクター保存・編集（非管理者の間接インジェクション埋込を遮断）
      if (method === "POST" && pathname === "/api/characters") {
        const body = await request.json();
        if (!ctx.isAdmin) {
          const leakCheck = detectPromptExtractionAttempt([
            body.name,
            body.tone,
            body.sampleWriting,
            body.ideology,
            body.verifiedFacts,
            body.ngWords,
            body.fixedRules,
            body.dmOfferGoal,
            body.xListUrls,
            body.watchHandles,
          ]);
          if (leakCheck.blocked) return jsonResponse({ error: leakCheck.reason }, 400);
        }
        const now = new Date().toISOString();
        const isStarterId = String(body.id || "").startsWith("char_starter_");
        const id = body.id && !isStarterId ? String(body.id) : `char_${crypto.randomUUID().slice(0, 8)}`;
        const currentChars = await listCharacters(db, ctx.ownerToken);
        const existingChar = currentChars.find((c) => c.id === id && c.ownerToken === ctx.ownerToken) || null;
        const avatarDataUrl =
          typeof body.avatarDataUrl === "string"
            ? body.avatarDataUrl.startsWith("data:image/") && body.avatarDataUrl.length <= 280000
              ? body.avatarDataUrl
              : ""
            : existingChar?.avatarDataUrl || "";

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
          avatarDataUrl,
          characterVisualNote:
            typeof body.characterVisualNote === "string"
              ? body.characterVisualNote.trim().slice(0, 400)
              : String(existingChar?.characterVisualNote || "").trim(),
          dmOfferGoal: String(body.dmOfferGoal || "").trim(),
          xListUrls: typeof body.xListUrls === "string" ? body.xListUrls.trim() : String(existingChar?.xListUrls || "").trim(),
          watchHandles: typeof body.watchHandles === "string" ? body.watchHandles.trim() : String(existingChar?.watchHandles || "").trim(),
          createdAt: existingChar?.createdAt || now,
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
        const dir = await getGroupMemberDirectoryD1(db, body.groupId || requestedGroupId, ctx.ownerToken);
        const activeGroupId = dir.effGroup;
        const authorName = resolveMemberDisplayNameD1(dir, ctx.ownerToken, body.authorName || ctx.authUser?.name || "");
        const mediaType = body.mediaType === "article" ? "article" : "post";
        const subType = String(body.subType || body.category || (mediaType === "article" ? "𝕏記事" : "短文ポスト")).trim();
        const outcome = ["buzz", "flop", "normal", "draft"].includes(body.outcome) ? body.outcome : "normal";
        const visibility = normalizeItemVisibility(body.visibility, outcome === "draft" ? "private" : "group");
        const now = new Date().toISOString();
        const post = {
          id: `post_${crypto.randomUUID().slice(0, 8)}`,
          ownerToken: ctx.ownerToken,
          groupId: activeGroupId,
          visibility,
          authorName,
          characterId: String(body.characterId || ""),
          mediaType,
          subType,
          outcome,
          category: subType,
          title: String(body.title || extractFirstHeadingOrLine(content)).trim(),
          content,
          impressions: Number(body.impressions) || 0,
          likes: Number(body.likes) || 0,
          bookmarks: Number(body.bookmarks) || 0,
          memo: String(body.memo || "").trim(),
          twoAxisAnalysis: body.twoAxisAnalysis ? normalizeTwoAxisAnalysis(body.twoAxisAnalysis) : null,
          createdAt: now,
        };
        if (db) {
          await db
            .prepare(`INSERT INTO posts (id, owner_token, group_id, character_id, data_json, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)`)
            .bind(post.id, ctx.ownerToken, activeGroupId, post.characterId, JSON.stringify(post), now)
            .run();
        } else {
          memFallback.posts.unshift(post);
        }
        let autoSavedAssets = 0;
        if (visibility !== "private") {
          const extracted = extractAssetsFromFreeText({
            text: post.content,
            sourceType: post.subType || post.mediaType,
            authorName,
            note: post.memo || "",
          });
          const assetRes = await ingestKnowledgeAssetsD1(db, extracted, {
            ownerToken: ctx.ownerToken,
            groupId: activeGroupId,
            authorName,
          });
          autoSavedAssets = assetRes.created.length + assetRes.updated.length;
        }
        const [posts, myPosts, knowledgeAssets, myGenerations, dailyLog] = await Promise.all([
          listPostsScopedD1(db, ctx.ownerToken, activeGroupId, dir),
          listPosts(db, ctx.ownerToken),
          listKnowledgeAssetsD1(db, ctx.ownerToken, activeGroupId, dir),
          listGenerations(db, ctx.ownerToken),
          getDailyLogD1(db, ctx.ownerToken),
        ]);
        const dailySummary = computeDailySummary({ posts: myPosts, generations: myGenerations, dailyLog });
        return jsonResponse(
          {
            post: decorateSharedRecordForClient(post, { ownerToken: ctx.ownerToken, memberDirectory: dir }),
            posts,
            autoSavedAssets,
            knowledgeAssets,
            dailySummary,
          },
          201
        );
      }

      if (method === "PUT" && pathname.startsWith("/api/posts/")) {
        const id = pathname.slice("/api/posts/".length);
        const body = await request.json();
        const dir = await getGroupMemberDirectoryD1(db, body.groupId || requestedGroupId, ctx.ownerToken);
        const activeGroupId = dir.effGroup;
        const currentPosts = await listPosts(db, ctx.ownerToken);
        const target = currentPosts.find((p) => p.id === id);
        if (!target) return jsonResponse({ error: "自分が作成した投稿・記事のみ編集できます。" }, 404);
        if (body.mediaType === "article" || body.mediaType === "post") target.mediaType = body.mediaType;
        if (typeof body.subType === "string" && body.subType.trim()) {
          target.subType = body.subType.trim();
          target.category = target.subType;
        }
        if (["buzz", "flop", "normal", "draft"].includes(body.outcome)) target.outcome = body.outcome;
        if (body.visibility !== undefined) {
          target.visibility = normalizeItemVisibility(body.visibility, target.visibility || "group");
        }
        if (activeGroupId && !target.groupId) target.groupId = activeGroupId;
        if (typeof body.content === "string" && body.content.trim()) {
          target.content = body.content.trim();
          target.title = typeof body.title === "string" && body.title.trim() ? body.title.trim() : extractFirstHeadingOrLine(target.content);
        } else if (typeof body.title === "string" && body.title.trim()) {
          target.title = body.title.trim();
        }
        if (body.impressions !== undefined) target.impressions = Number(body.impressions) || 0;
        if (body.likes !== undefined) target.likes = Number(body.likes) || 0;
        if (body.bookmarks !== undefined) target.bookmarks = Number(body.bookmarks) || 0;
        if (typeof body.memo === "string") target.memo = body.memo.trim();
        if (body.twoAxisAnalysis !== undefined) {
          target.twoAxisAnalysis = body.twoAxisAnalysis ? normalizeTwoAxisAnalysis(body.twoAxisAnalysis) : null;
        }
        target.updatedAt = new Date().toISOString();

        if (db) {
          await db
            .prepare(`UPDATE posts SET group_id = ?1, data_json = ?2 WHERE id = ?3 AND owner_token = ?4`)
            .bind(target.groupId || "", JSON.stringify(target), id, ctx.ownerToken)
            .run();
        }
        return jsonResponse({
          post: decorateSharedRecordForClient(target, { ownerToken: ctx.ownerToken, memberDirectory: dir }),
          posts: await listPostsScopedD1(db, ctx.ownerToken, activeGroupId, dir),
        });
      }

      if (method === "DELETE" && pathname.startsWith("/api/posts/")) {
        const id = pathname.slice("/api/posts/".length);
        const dir = await getGroupMemberDirectoryD1(db, requestedGroupId, ctx.ownerToken);
        if (db) {
          await db.prepare(`DELETE FROM posts WHERE id = ?1 AND owner_token = ?2`).bind(id, ctx.ownerToken).run();
        } else {
          memFallback.posts = memFallback.posts.filter((p) => !(p.id === id && p.ownerToken === ctx.ownerToken));
        }
        return jsonResponse({ ok: true, posts: await listPostsScopedD1(db, ctx.ownerToken, dir.effGroup, dir) });
      }

      // 学習メモ CRUD（DB・グループ同期対応 ＋ 間接インジェクション遮断）
      if (method === "POST" && pathname === "/api/revisions") {
        const body = await request.json();
        if (!ctx.isAdmin) {
          const leakCheck = detectPromptExtractionAttempt([body.title, body.before, body.after, body.reason]);
          if (leakCheck.blocked) return jsonResponse({ error: leakCheck.reason }, 400);
        }
        const after = String(body.after || "").trim();
        if (!after) return jsonResponse({ error: "覚えておきたいルール・修正後の表現を入力してください。" }, 400);
        const before = String(body.before || "").trim();
        const dir = await getGroupMemberDirectoryD1(db, body.groupId || requestedGroupId, ctx.ownerToken);
        const activeGroupId = dir.effGroup;
        const visibility = normalizeItemVisibility(body.visibility, body.syncToGroup === false ? "private" : "group");
        const groupId = visibility === "private" ? "" : activeGroupId;
        const authorName = resolveMemberDisplayNameD1(dir, ctx.ownerToken, body.authorName || ctx.authUser?.name || "");
        const now = new Date().toISOString();
        const parsedTags = Array.isArray(body.tags)
          ? body.tags.map((t) => String(t || "").trim()).filter(Boolean)
          : String(body.tags || "")
              .split(/[\/／,、]/)
              .map((t) => t.trim())
              .filter(Boolean);
        const rev = {
          id: `rev_${crypto.randomUUID().slice(0, 8)}`,
          ownerToken: ctx.ownerToken,
          groupId,
          visibility,
          authorName,
          characterId: String(body.characterId || ""),
          memoType: String(body.memoType || (before ? "修正履歴" : "執筆ルール")).trim(),
          targetScope: String(body.targetScope || "共通").trim(),
          title: String(body.title || extractFirstHeadingOrLine(after)).trim(),
          before,
          after,
          reason: String(body.reason || "").trim(),
          tags: parsedTags,
          createdAt: now,
        };
        if (db) {
          await db
            .prepare(`INSERT INTO revisions (id, owner_token, group_id, character_id, data_json, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)`)
            .bind(rev.id, ctx.ownerToken, groupId, rev.characterId, JSON.stringify(rev), now)
            .run();
        } else {
          memFallback.revisions.unshift(rev);
        }
        return jsonResponse(
          {
            revision: decorateSharedRecordForClient(rev, { ownerToken: ctx.ownerToken, memberDirectory: dir }),
            revisions: await listRevisions(db, ctx.ownerToken, activeGroupId, dir),
          },
          201
        );
      }

      // 同じタグの修正メモが3件以上溜まった際の「キャラ固定ルール昇格」API（判断基準R4）
      if (method === "POST" && pathname === "/api/revisions/promote-rule") {
        const body = await request.json();
        const tag = String(body.tag || "").trim();
        const ruleText = String(body.ruleText || "").trim();
        if (!tag || !ruleText) {
          return jsonResponse({ error: "昇格するタグ名とルール文を指定してください。" }, 400);
        }
        const activeGroupId = await resolveEffectiveGroupIdD1(db, body.groupId || requestedGroupId, ctx.ownerToken);
        const chars = await listCharacters(db, ctx.ownerToken);
        const targetChar = chars.find((c) => c.id === body.characterId) || chars[0];
        if (!targetChar) return jsonResponse({ error: "昇格先のキャラクターが見つかりません。" }, 404);

        const now = new Date().toISOString();
        const isSeedChar = targetChar.ownerToken === "public_seed";
        const ruleLine = `・【昇格ルール：${tag}】${ruleText.replace(/^・+/, "").trim()}`;
        const curRules = String(targetChar.fixedRules || "").trim();
        const nextRules = curRules.includes(`【昇格ルール：${tag}】`)
          ? curRules
          : curRules
            ? `${curRules}\n${ruleLine}`
            : ruleLine;

        const updatedChar = {
          ...targetChar,
          id: isSeedChar ? `char_${crypto.randomUUID().slice(0, 8)}` : targetChar.id,
          ownerToken: ctx.ownerToken,
          fixedRules: nextRules,
          updatedAt: now,
        };

        if (db) {
          await db
            .prepare(
              `INSERT INTO characters (id, owner_token, data_json, updated_at) VALUES (?1, ?2, ?3, ?4)
               ON CONFLICT(id) DO UPDATE SET data_json = excluded.data_json, updated_at = excluded.updated_at`
            )
            .bind(updatedChar.id, ctx.ownerToken, JSON.stringify(updatedChar), now)
            .run();
        } else {
          const cIdx = memFallback.characters.findIndex((c) => c.id === updatedChar.id);
          if (cIdx >= 0) memFallback.characters[cIdx] = updatedChar;
          else memFallback.characters.push(updatedChar);
        }

        const revIds = new Set(Array.isArray(body.revisionIds) ? body.revisionIds : []);
        const allRevs = await listRevisions(db, ctx.ownerToken, activeGroupId);
        const toMark = allRevs.filter(
          (r) => r.ownerToken !== "public_seed" && (revIds.has(r.id) || (Array.isArray(r.tags) && r.tags.includes(tag)))
        );
        if (toMark.length && db) {
          const stmts = toMark.map((r) => {
            const pTags = Array.from(new Set([...(Array.isArray(r.promotedTags) ? r.promotedTags : []), tag]));
            const nextRev = { ...r, promotedTags: pTags, updatedAt: now };
            return db.prepare(`UPDATE revisions SET data_json = ?1 WHERE id = ?2`).bind(JSON.stringify(nextRev), r.id);
          });
          await execBatchChunked(db, stmts, 40);
        }

        return jsonResponse({
          ok: true,
          character: updatedChar,
          characters: await listCharacters(db, ctx.ownerToken),
          revisions: await listRevisions(db, ctx.ownerToken, activeGroupId),
        });
      }

      if (method === "PUT" && pathname.startsWith("/api/revisions/")) {
        const id = decodeURIComponent(pathname.slice("/api/revisions/".length));
        const body = await request.json();
        const dir = await getGroupMemberDirectoryD1(db, body.groupId || requestedGroupId, ctx.ownerToken);
        const activeGroupId = dir.effGroup;
        const allRevs = await listRevisions(db, ctx.ownerToken, activeGroupId, dir);
        const existing = allRevs.find((r) => r.id === id);
        if (!existing) return jsonResponse({ error: "学習メモが見つかりません。" }, 404);
        const isSeed = existing.ownerToken === "public_seed" || existing.memberKey === "seed";
        if (!isSeed && existing.isMine === false) {
          return jsonResponse({ error: "他のメンバーが作成した学習メモは上書きできません。" }, 403);
        }
        const now = new Date().toISOString();
        const nextVis =
          body.visibility !== undefined
            ? normalizeItemVisibility(body.visibility, existing.visibility || "group")
            : normalizeItemVisibility(existing.visibility, "group");
        const updated = {
          ...existing,
          id: isSeed ? `rev_${crypto.randomUUID().slice(0, 8)}` : existing.id,
          ownerToken: ctx.ownerToken,
          groupId: nextVis === "private" ? "" : activeGroupId || existing.groupId || "",
          visibility: nextVis,
          authorName: resolveMemberDisplayNameD1(dir, ctx.ownerToken, existing.authorName || ctx.authUser?.name || ""),
          characterId: typeof body.characterId === "string" ? body.characterId : existing.characterId,
          memoType: typeof body.memoType === "string" ? body.memoType.trim() : existing.memoType,
          targetScope: typeof body.targetScope === "string" ? body.targetScope.trim() : existing.targetScope,
          before: typeof body.before === "string" ? body.before.trim() : existing.before,
          after: typeof body.after === "string" && body.after.trim() ? body.after.trim() : existing.after,
          reason: typeof body.reason === "string" ? body.reason.trim() : existing.reason,
          updatedAt: now,
        };
        updated.title = typeof body.title === "string" && body.title.trim() ? body.title.trim() : extractFirstHeadingOrLine(updated.after);

        if (db) {
          if (isSeed) {
            await db
              .prepare(`INSERT INTO revisions (id, owner_token, group_id, character_id, data_json, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)`)
              .bind(updated.id, updated.ownerToken, updated.groupId || "", updated.characterId || "", JSON.stringify(updated), now)
              .run();
          } else {
            await db
              .prepare(`UPDATE revisions SET group_id = ?1, data_json = ?2 WHERE id = ?3 AND owner_token = ?4`)
              .bind(updated.groupId || "", JSON.stringify(updated), updated.id, ctx.ownerToken)
              .run();
          }
        } else {
          const idx = memFallback.revisions.findIndex((r) => r.id === existing.id);
          if (isSeed || idx < 0) memFallback.revisions.unshift(updated);
          else memFallback.revisions[idx] = updated;
        }
        return jsonResponse({
          revision: decorateSharedRecordForClient(updated, { ownerToken: ctx.ownerToken, memberDirectory: dir }),
          revisions: await listRevisions(db, ctx.ownerToken, activeGroupId, dir),
        });
      }

      if (method === "DELETE" && pathname.startsWith("/api/revisions/")) {
        const id = decodeURIComponent(pathname.slice("/api/revisions/".length));
        const dir = await getGroupMemberDirectoryD1(db, requestedGroupId, ctx.ownerToken);
        if (db) {
          await db
            .prepare(`DELETE FROM revisions WHERE id = ?1 AND owner_token = ?2`)
            .bind(id, ctx.ownerToken)
            .run();
        } else {
          memFallback.revisions = memFallback.revisions.filter(
            (r) => !(r.id === id && r.ownerToken === ctx.ownerToken)
          );
        }
        return jsonResponse({ ok: true, revisions: await listRevisions(db, ctx.ownerToken, dir.effGroup, dir) });
      }

      if (method === "POST" && pathname === "/api/generations") {
        const body = await request.json();
        const dir = await getGroupMemberDirectoryD1(db, body.groupId || requestedGroupId, ctx.ownerToken);
        const activeGroupId = dir.effGroup;
        const visibility = normalizeItemVisibility(body.visibility, "group");
        const authorName = resolveMemberDisplayNameD1(dir, ctx.ownerToken, body.authorName || ctx.authUser?.name || "");
        const now = new Date().toISOString();
        const resPayload = body.result && typeof body.result === "object" ? { ...body.result } : {};
        if (resPayload.twoAxisAnalysis) {
          resPayload.twoAxisAnalysis = normalizeTwoAxisAnalysis(resPayload.twoAxisAnalysis);
        }
        const generation = {
          id: `gen_${crypto.randomUUID().slice(0, 8)}`,
          ownerToken: ctx.ownerToken,
          groupId: activeGroupId,
          visibility,
          authorName,
          createdAt: now,
          mode: ["article", "quote", "remodel", "voice", "funnel"].includes(body.mode) ? body.mode : "post",
          mediaType: body.mode === "article" ? "article" : "post",
          subType: String(body.subType || (body.mode === "article" ? "𝕏記事" : "短文ポスト")),
          characterId: String(body.characterId || ""),
          characterName: String(body.characterName || ""),
          routeId: String(body.routeId || "attention"),
          model: String(body.model || "stock-open"),
          inputSummary: String(body.inputSummary || "過去作から再開"),
          inputs: body.inputs || {},
          result: resPayload,
          images: Array.isArray(body.images) ? body.images : [],
        };
        if (db) {
          await db
            .prepare(`INSERT INTO generations (id, owner_token, group_id, character_id, data_json, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)`)
            .bind(generation.id, ctx.ownerToken, activeGroupId, generation.characterId, JSON.stringify(generation), now)
            .run();
        } else {
          memFallback.generations.unshift(generation);
        }
        return jsonResponse(
          {
            generation: decorateSharedRecordForClient(generation, { ownerToken: ctx.ownerToken, memberDirectory: dir }),
            generations: await listGenerationsScopedD1(db, ctx.ownerToken, activeGroupId, dir),
          },
          201
        );
      }

      if (method === "PUT" && pathname.startsWith("/api/generations/")) {
        const id = pathname.slice("/api/generations/".length);
        const body = await request.json();
        const dir = await getGroupMemberDirectoryD1(db, body.groupId || requestedGroupId, ctx.ownerToken);
        const activeGroupId = dir.effGroup;
        const gens = await listGenerations(db, ctx.ownerToken);
        const target = gens.find((g) => g.id === id);
        if (!target) return jsonResponse({ error: "自分が作成した制作履歴のみ編集できます。「複製して開く」をご利用ください。" }, 404);
        target.result = target.result || {};
        if (typeof body.articleMarkdown === "string") {
          target.result.articleMarkdown = body.articleMarkdown;
          target.result.mainDraft = body.articleMarkdown;
        }
        if (Array.isArray(body.drafts)) {
          target.result.drafts = body.drafts;
          if (body.drafts[0]?.content) target.result.mainDraft = body.drafts[0].content;
        }
        if (Array.isArray(body.funnelItems)) {
          target.result.funnelItems = body.funnelItems;
        }
        if (Array.isArray(body.imagePrompts)) {
          target.result.imagePrompts = body.imagePrompts;
        }
        if (body.twoAxisAnalysis !== undefined) {
          target.result.twoAxisAnalysis = body.twoAxisAnalysis ? normalizeTwoAxisAnalysis(body.twoAxisAnalysis) : null;
        }
        if (body.visibility !== undefined) {
          target.visibility = normalizeItemVisibility(body.visibility, target.visibility || "group");
        }
        if (activeGroupId && !target.groupId) target.groupId = activeGroupId;
        if (typeof body.subType === "string" && body.subType.trim()) target.subType = body.subType.trim();
        target.updatedAt = new Date().toISOString();
        if (db) {
          await db
            .prepare(`UPDATE generations SET group_id = ?1, data_json = ?2 WHERE id = ?3 AND owner_token = ?4`)
            .bind(target.groupId || "", JSON.stringify(target), id, ctx.ownerToken)
            .run();
        }
        return jsonResponse({
          generation: decorateSharedRecordForClient(target, { ownerToken: ctx.ownerToken, memberDirectory: dir }),
          generations: await listGenerationsScopedD1(db, ctx.ownerToken, activeGroupId, dir),
        });
      }

      if (method === "DELETE" && pathname.startsWith("/api/generations/")) {
        const id = pathname.slice("/api/generations/".length);
        const dir = await getGroupMemberDirectoryD1(db, requestedGroupId, ctx.ownerToken);
        if (db) {
          await db.prepare(`DELETE FROM generations WHERE id = ?1 AND owner_token = ?2`).bind(id, ctx.ownerToken).run();
        } else {
          memFallback.generations = memFallback.generations.filter(
            (g) => !(g.id === id && g.ownerToken === ctx.ownerToken)
          );
        }
        return jsonResponse({ ok: true, generations: await listGenerationsScopedD1(db, ctx.ownerToken, dir.effGroup, dir) });
      }

      // グループ閉域共有 CRUD
      if (method === "POST" && pathname === "/api/groups") {
        const body = await request.json();
        const group = await createGroupD1(db, {
          name: body.name,
          ownerToken: ctx.ownerToken,
          displayName: body.displayName || ctx.authUser?.name || "",
        });
        const summary = await buildSummaryPayloadD1(db, ctx.ownerToken, group.id);
        return jsonResponse(
          {
            group,
            groups: summary.groups,
            activeGroupId: summary.activeGroupId,
            knowledgeAssets: summary.knowledgeAssets,
            sharedPatterns: summary.sharedPatterns,
          },
          201
        );
      }

      if (method === "POST" && pathname === "/api/groups/join") {
        const rl = inviteLimiter.check(`join:${getClientIp(request)}:${ctx.ownerToken}`, { limit: 10, windowMs: 600_000 });
        if (!rl.ok) {
          return jsonResponse(
            { error: `招待コードの試行回数が上限に達しました。${rl.retryAfterSec}秒後に再度お試しください。` },
            429,
            { "Retry-After": String(rl.retryAfterSec) }
          );
        }
        const body = await request.json();
        const group = await joinGroupByCodeD1(db, {
          inviteCode: body.inviteCode,
          ownerToken: ctx.ownerToken,
          displayName: body.displayName || ctx.authUser?.name || "",
        });
        const summary = await buildSummaryPayloadD1(db, ctx.ownerToken, group.id);
        return jsonResponse({
          group,
          groups: summary.groups,
          activeGroupId: summary.activeGroupId,
          knowledgeAssets: summary.knowledgeAssets,
          sharedPatterns: summary.sharedPatterns,
        });
      }

      if (method === "POST" && pathname.startsWith("/api/groups/") && pathname.endsWith("/rotate-invite")) {
        const groupId = pathname.slice("/api/groups/".length, -"/rotate-invite".length);
        const group = await rotateGroupInviteCodeD1(db, { groupId, ownerToken: ctx.ownerToken });
        const summary = await buildSummaryPayloadD1(db, ctx.ownerToken, group.id);
        return jsonResponse({
          group,
          groups: summary.groups,
          activeGroupId: summary.activeGroupId,
        });
      }

      if (method === "GET" && pathname.startsWith("/api/groups/") && pathname.endsWith("/member-daily")) {
        const groupId = decodeURIComponent(pathname.slice("/api/groups/".length, -"/member-daily".length));
        const targetDate = String(url.searchParams.get("date") || "").trim();
        const daysLimit = Math.min(31, Math.max(7, Number(url.searchParams.get("days")) || 14));
        const report = await getGroupMemberDailyReportD1(db, {
          groupId,
          requesterOwner: ctx.ownerToken,
          isAdmin: Boolean(ctx.isAdmin),
          targetDate,
          daysLimit,
        });
        return jsonResponse(report);
      }

      if (method === "POST" && pathname.startsWith("/api/groups/") && pathname.endsWith("/member-name")) {
        const groupId = decodeURIComponent(pathname.slice("/api/groups/".length, -"/member-name".length));
        const body = await request.json();
        const displayName = String(body.displayName || "").trim();
        if (!ctx.isAdmin) {
          const check = detectPromptExtractionAttempt([displayName]);
          if (check.blocked) return jsonResponse({ error: check.reason }, 400);
        }
        await updateGroupMemberNameD1(db, {
          groupId,
          requesterOwner: ctx.ownerToken,
          isAdmin: Boolean(ctx.isAdmin),
          displayName,
          memberKey: String(body.memberKey || "").trim(),
        });
        const summary = await buildSummaryPayloadD1(db, ctx.ownerToken, requestedGroupId || groupId);
        return jsonResponse({
          ok: true,
          groups: summary.groups,
          activeGroupId: summary.activeGroupId,
        });
      }

      if (method === "POST" && pathname.startsWith("/api/groups/") && pathname.endsWith("/leave")) {
        const groupId = pathname.slice("/api/groups/".length, -"/leave".length);
        await leaveGroupD1(db, { groupId, ownerToken: ctx.ownerToken });
        const summary = await buildSummaryPayloadD1(db, ctx.ownerToken, "");
        return jsonResponse({
          ok: true,
          groups: summary.groups,
          activeGroupId: "",
          knowledgeAssets: summary.knowledgeAssets,
          sharedPatterns: summary.sharedPatterns,
        });
      }

      // グループ／個人 ナレッジ資産 CRUD
      if (method === "POST" && pathname === "/api/knowledge-assets") {
        const body = await request.json();
        const text = String(body.text || "").trim();
        if (!text) return jsonResponse({ error: "登録するキーワード・表現・アカウントを入力してください。" }, 400);
        const activeGroupId = await resolveEffectiveGroupIdD1(db, body.groupId || requestedGroupId, ctx.ownerToken);
        const resIngest = await ingestKnowledgeAssetsD1(
          db,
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
            groupId: activeGroupId,
            authorName: ctx.authUser?.name || "メンバー",
          }
        );
        return jsonResponse(
          {
            created: resIngest.created,
            updated: resIngest.updated,
            knowledgeAssets: await listKnowledgeAssetsD1(db, ctx.ownerToken, activeGroupId),
          },
          201
        );
      }

      if (method === "POST" && pathname === "/api/knowledge-assets/import-muse") {
        const body = await request.json();
        const text = String(body.text || "").trim();
        if (!text) return jsonResponse({ error: "取り込むMuseリプや投稿のテキストを入力してください。" }, 400);
        const sourceType = String(body.sourceType || "muse_reply").trim();
        const activeGroupId = await resolveEffectiveGroupIdD1(db, body.groupId || requestedGroupId, ctx.ownerToken);
        const authorName = ctx.authUser?.name || "メンバー";

        let items = [];
        const kaRing = resolveEffectiveKeyRing(ctx, env);
        if (hasAnyAiKey(kaRing)) {
          try {
            const aiRes = await extractKnowledgeAssetsWithAiCore({
              apiKey: kaRing,
              apiKeys: kaRing,
              text,
              sourceType,
              model: body.geminiModel || env?.DEFAULT_GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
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

        const resIngest = await ingestKnowledgeAssetsD1(db, items, {
          ownerToken: ctx.ownerToken,
          groupId: activeGroupId,
          authorName,
        });
        return jsonResponse(
          {
            extractedCount: resIngest.created.length + resIngest.updated.length,
            created: resIngest.created,
            updated: resIngest.updated,
            knowledgeAssets: await listKnowledgeAssetsD1(db, ctx.ownerToken, activeGroupId),
          },
          201
        );
      }

      if (method === "DELETE" && pathname.startsWith("/api/knowledge-assets/")) {
        const id = pathname.slice("/api/knowledge-assets/".length);
        const activeGroupId = await resolveEffectiveGroupIdD1(db, requestedGroupId, ctx.ownerToken);
        await deleteKnowledgeAssetD1(db, id, ctx.ownerToken);
        return jsonResponse({
          ok: true,
          knowledgeAssets: await listKnowledgeAssetsD1(db, ctx.ownerToken, activeGroupId),
        });
      }

      // 日次ログ
      if (method === "POST" && pathname === "/api/daily-log") {
        const body = await request.json();
        const dailyLog = await upsertDailyLogD1(db, ctx.ownerToken, {
          dateKey: body.dateKey || getJstDateKey(),
          museMorning: body.museMorning,
          museNoon: body.museNoon,
          museNight: body.museNight,
          note: body.note,
        });
        const [posts, generations] = await Promise.all([
          listPosts(db, ctx.ownerToken),
          listGenerations(db, ctx.ownerToken),
        ]);
        const dailySummary = computeDailySummary({ posts, generations, dailyLog });
        return jsonResponse({ dailyLog, dailySummary });
      }

      // バズ投稿ストック CRUD（複数まとめ追加にも対応 ＋ 間接インジェクション遮断）
      if (method === "POST" && pathname === "/api/patterns") {
        const body = await request.json();
        if (!ctx.isAdmin) {
          const leakCheck = detectPromptExtractionAttempt([JSON.stringify(body)]);
          if (leakCheck.blocked) return jsonResponse({ error: leakCheck.reason }, 400);
        }
        const now = new Date().toISOString();
        const dir = await getGroupMemberDirectoryD1(db, body.groupId || requestedGroupId, ctx.ownerToken);
        const activeGroupId = dir.effGroup;
        const authorName = resolveMemberDisplayNameD1(dir, ctx.ownerToken, body.authorName || ctx.authUser?.name || "");
        const rawItems = Array.isArray(body.items) && body.items.length ? body.items.slice(0, 30) : [body];
        const createdList = [];

        for (const item of rawItems) {
          if (!item || typeof item !== "object") continue;
          const samplePost = String(item.samplePost || item.template || "").trim();
          const firstLine = String(
            item.firstLine || extractFirstHeadingOrLine(samplePost || item.hookFormula || item.title)
          ).trim();
          if (!samplePost && !item.template) continue;
          const visibility = normalizeItemVisibility(item.visibility ?? body.visibility, "group");
          const pattern = {
            id: `pat_${crypto.randomUUID().slice(0, 8)}`,
            ownerToken: ctx.ownerToken,
            groupId: visibility === "private" ? "" : activeGroupId,
            visibility,
            authorName,
            targetType: item.targetType === "article" ? "article" : "post",
            firstLine,
            samplePost,
            title: String(item.title || firstLine.slice(0, 26)).trim(),
            routeId: String(item.routeId || "attention").trim(),
            hookFormula: String(item.hookFormula || "").trim(),
            rhythmRule: String(item.rhythmRule || "1行目断言・短文改行でテンポを作る").trim(),
            structure: String(item.structure || "").trim(),
            whyItWorked: String(item.whyItWorked || "").trim(),
            template: String(item.template || samplePost).trim(),
            sourceHandle: String(item.sourceHandle || "").trim(),
            sourceNote: String(item.sourceNote || "バズ投稿ストック").trim(),
            twoAxisAnalysis: item.twoAxisAnalysis ? normalizeTwoAxisAnalysis(item.twoAxisAnalysis) : null,
            useCount: 1,
            autoExtracted: false,
            createdAt: now,
            lastUsedAt: now,
          };
          if (db) {
            await db
              .prepare(
                `INSERT INTO shared_patterns (id, owner_token, group_id, target_type, first_line_key, data_json, use_count, last_used_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, 1, ?7)`
              )
              .bind(
                pattern.id,
                ctx.ownerToken,
                pattern.groupId,
                pattern.targetType,
                normalizePatternKey(firstLine),
                JSON.stringify(pattern),
                now
              )
              .run();
          } else {
            memFallback.sharedPatterns.unshift(pattern);
          }
          createdList.push(pattern);
        }

        if (!createdList.length) {
          return jsonResponse({ error: "ストックしたいバズ投稿の本文を入力してください。" }, 400);
        }

        return jsonResponse(
          {
            pattern: decorateSharedRecordForClient(createdList[0], { ownerToken: ctx.ownerToken, memberDirectory: dir }),
            createdCount: createdList.length,
            sharedPatterns: await listSharedPatternsScopedD1(db, ctx.ownerToken, activeGroupId, dir),
          },
          201
        );
      }

      if (method === "POST" && pathname === "/api/patterns/cleanup-auto") {
        const body = await request.json().catch(() => ({}));
        const activeGroupId = await resolveEffectiveGroupIdD1(db, body.groupId || requestedGroupId, ctx.ownerToken);
        const current = await listSharedPatternsScopedD1(db, ctx.ownerToken, activeGroupId);
        const toDelete = current.filter((p) => {
          if (p.ownerToken === "public_seed" || p.pinnedTop) return false;
          return Boolean(p.autoExtracted) || /自動保存|自動ストック/.test(String(p.sourceNote || ""));
        });
        if (toDelete.length) {
          if (db) {
            const stmts = toDelete.map((p) => db.prepare(`DELETE FROM shared_patterns WHERE id = ?1`).bind(p.id));
            await execBatchChunked(db, stmts, 40);
          } else {
            const delIds = new Set(toDelete.map((p) => p.id));
            memFallback.sharedPatterns = memFallback.sharedPatterns.filter((p) => !delIds.has(p.id));
          }
        }
        return jsonResponse({
          ok: true,
          removedCount: toDelete.length,
          sharedPatterns: await listSharedPatternsScopedD1(db, ctx.ownerToken, activeGroupId),
        });
      }

      if (method === "PUT" && pathname.startsWith("/api/patterns/")) {
        const id = decodeURIComponent(pathname.slice("/api/patterns/".length));
        const body = await request.json();
        const dir = await getGroupMemberDirectoryD1(db, body.groupId || requestedGroupId, ctx.ownerToken);
        const activeGroupId = dir.effGroup;
        const current = await listSharedPatternsScopedD1(db, ctx.ownerToken, activeGroupId, dir);
        const existing = current.find((p) => p.id === id);
        if (!existing) return jsonResponse({ error: "対象のストックが見つかりません。" }, 404);

        const now = new Date().toISOString();
        const isSeed = existing.ownerToken === "public_seed" || existing.memberKey === "seed";
        if (!isSeed && existing.isMine === false) {
          return jsonResponse({ error: "他のメンバーが作成した骨格ストックは上書きできません。" }, 403);
        }
        const samplePost =
          typeof body.samplePost === "string" ? body.samplePost.trim() : existing.samplePost || existing.template || "";
        const firstLine =
          typeof body.firstLine === "string"
            ? body.firstLine.trim() || extractFirstHeadingOrLine(samplePost)
            : existing.firstLine || extractFirstHeadingOrLine(samplePost);
        const nextVis =
          body.visibility !== undefined
            ? normalizeItemVisibility(body.visibility, existing.visibility || "group")
            : normalizeItemVisibility(existing.visibility, "group");

        const updated = {
          ...existing,
          id: isSeed ? `pat_${crypto.randomUUID().slice(0, 8)}` : existing.id,
          ownerToken: ctx.ownerToken,
          groupId: nextVis === "private" ? "" : activeGroupId || existing.groupId || "",
          visibility: nextVis,
          authorName: resolveMemberDisplayNameD1(dir, ctx.ownerToken, existing.authorName || ctx.authUser?.name || ""),
          firstLine,
          title: firstLine.slice(0, 26),
          samplePost,
          template: typeof body.template === "string" ? body.template.trim() : samplePost,
          sourceHandle: typeof body.sourceHandle === "string" ? body.sourceHandle.trim() : existing.sourceHandle || "",
          sourceNote: typeof body.sourceNote === "string" ? body.sourceNote.trim() : existing.sourceNote || "",
          pinnedTop: typeof body.pinnedTop === "boolean" ? body.pinnedTop : Boolean(existing.pinnedTop),
          twoAxisAnalysis:
            body.twoAxisAnalysis !== undefined
              ? body.twoAxisAnalysis
                ? normalizeTwoAxisAnalysis(body.twoAxisAnalysis)
                : null
              : existing.twoAxisAnalysis || null,
          autoExtracted: false,
          lastUsedAt: now,
        };

        if (db) {
          if (isSeed) {
            await db
              .prepare(
                `INSERT INTO shared_patterns (id, owner_token, group_id, target_type, first_line_key, data_json, use_count, last_used_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, 1, ?7)`
              )
              .bind(
                updated.id,
                updated.ownerToken,
                updated.groupId,
                updated.targetType || "post",
                normalizePatternKey(firstLine),
                JSON.stringify(updated),
                now
              )
              .run();
          } else {
            await db
              .prepare(`UPDATE shared_patterns SET group_id = ?1, first_line_key = ?2, data_json = ?3, last_used_at = ?4 WHERE id = ?5 AND owner_token = ?6`)
              .bind(updated.groupId || "", normalizePatternKey(firstLine), JSON.stringify(updated), now, updated.id, ctx.ownerToken)
              .run();
          }
        } else {
          const idx = memFallback.sharedPatterns.findIndex((p) => p.id === existing.id);
          if (isSeed || idx < 0) memFallback.sharedPatterns.unshift(updated);
          else memFallback.sharedPatterns[idx] = updated;
        }

        return jsonResponse({
          pattern: decorateSharedRecordForClient(updated, { ownerToken: ctx.ownerToken, memberDirectory: dir }),
          sharedPatterns: await listSharedPatternsScopedD1(db, ctx.ownerToken, activeGroupId, dir),
        });
      }

      if (method === "DELETE" && pathname.startsWith("/api/patterns/")) {
        const id = pathname.slice("/api/patterns/".length);
        const activeGroupId = await resolveEffectiveGroupIdD1(db, requestedGroupId, ctx.ownerToken);
        if (db) {
          await db
            .prepare(
              `DELETE FROM shared_patterns
               WHERE id = ?1 AND (
                 (group_id = '' AND owner_token = ?2)
                 OR (group_id != '' AND EXISTS (SELECT 1 FROM group_members gm WHERE gm.group_id = shared_patterns.group_id AND gm.owner_token = ?2))
               )`
            )
            .bind(id, ctx.ownerToken)
            .run();
        } else {
          const groups = await listGroupsForOwnerD1(db, ctx.ownerToken);
          const myGroupIds = new Set(groups.map((g) => g.id));
          memFallback.sharedPatterns = memFallback.sharedPatterns.filter((p) => {
            if (p.id !== id) return true;
            if (p.groupId && myGroupIds.has(p.groupId)) return false;
            if (!p.groupId && p.ownerToken === ctx.ownerToken) return false;
            return true;
          });
        }
        return jsonResponse({
          ok: true,
          sharedPatterns: await listSharedPatternsScopedD1(db, ctx.ownerToken, activeGroupId),
        });
      }

      // 骨格抽出
      if (method === "POST" && (pathname === "/api/patterns/extract" || pathname === "/api/patterns/bulk-extract")) {
        const body = await request.json();
        const text = String(body.content || "").trim();
        if (!text) return jsonResponse({ error: "骨格を抽出したい本文を入力してください。" }, 400);
        const activeGroupId = await resolveEffectiveGroupIdD1(db, body.groupId || requestedGroupId, ctx.ownerToken);
        const targetType = body.targetType === "article" ? "article" : "post";
        const exRing = resolveEffectiveKeyRing(ctx, env);
        const aiRes = await extractPatternsBulkCore({
          apiKey: exRing,
          apiKeys: exRing,
          rawText: text,
          targetType,
          memo: String(body.memo || ""),
          model: body.geminiModel || DEFAULT_GEMINI_MODEL,
        });
        const list = Array.isArray(aiRes.parsed?.patterns) ? aiRes.parsed.patterns : [aiRes.parsed].filter(Boolean);
        const ingested = await ingestPatternsD1(db, ctx.ownerToken, list, {
          groupId: activeGroupId,
          targetType,
          sourceNote: pathname.endsWith("bulk-extract") ? "一括インポート" : "ストックから骨格抽出",
        });
        return jsonResponse(
          {
            pattern: ingested.created[0] || ingested.updated[0] || null,
            createdCount: ingested.created.length,
            updatedCount: ingested.updated.length,
            sharedPatterns: await listSharedPatternsScopedD1(db, ctx.ownerToken, activeGroupId),
            model: aiRes.model,
          },
          201
        );
      }

      // プロンプト確認 & 本番生成
      if (method === "POST" && (pathname === "/api/generate" || pathname === "/api/preview-prompt")) {
        if (pathname === "/api/preview-prompt" && !ctx.isAdmin) {
          return jsonResponse({ error: "プロンプト構造の閲覧は管理者のみ許可されています。" }, 403);
        }
        assertTrialQuotaAvailable(ctx);
        const body = await request.json();
        if (!ctx.isAdmin) {
          const leakCheck = detectPromptExtractionAttempt([
            body.draft,
            body.topic,
            body.newTopic,
            body.referencePost,
            body.referenceArticle,
            body.quoteMyTake,
            body.audienceScene,
            body.cta,
            body.constraints,
            body.extraFacts,
            body.antiCustomNote,
            body.antiTargetClaim,
          ]);
          if (leakCheck.blocked) {
            return jsonResponse({ error: leakCheck.reason }, 400);
          }
        }
        const mode = ["post", "voice", "remodel", "quote", "article"].includes(body.mode) ? body.mode : "post";
        const dir = await getGroupMemberDirectoryD1(db, body.groupId || requestedGroupId, ctx.ownerToken);
        const activeGroupId = dir.effGroup;
        const [characters, posts, revisions, sharedPatterns, groups, groupAssets, allGenerations] = await Promise.all([
          listCharacters(db, ctx.ownerToken),
          listPostsScopedD1(db, ctx.ownerToken, activeGroupId, dir),
          listRevisions(db, ctx.ownerToken, activeGroupId, dir),
          listSharedPatternsScopedD1(db, ctx.ownerToken, activeGroupId, dir),
          listGroupsForOwnerD1(db, ctx.ownerToken),
          listKnowledgeAssetsD1(db, ctx.ownerToken, activeGroupId, dir),
          listGenerations(db, ctx.ownerToken),
        ]);
        const character = characters.find((c) => c.id === body.characterId) || characters[0];
        if (!character) return jsonResponse({ error: "キャラクターが見つかりません。" }, 400);
        const activeGroup = groups.find((g) => g.id === activeGroupId) || null;

        const selectedPatternIds = Array.isArray(body.selectedPatternIds) ? body.selectedPatternIds : [];
        const selectedSet = new Set(selectedPatternIds);
        const selectedPatterns = sharedPatterns.filter((p) => selectedSet.has(p.id));

        if (mode === "quote" && !String(body.quoteSourcePost || "").trim()) {
          const candidateUrl = parseXStatusUrl(body.quoteSourceUrl || body.quoteSourceHandle || "")?.canonicalUrl || "";
          if (candidateUrl) {
            const fetched = await fetchXPostOembedCore(candidateUrl, {
              xaiApiKey: ctx.userXaiKey || env.XAI_API_KEY || "",
            }).catch(() => null);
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

        const routed = selectRoutedKnowledge(SEED_BUNDLE.knowledge, body.routeId || "attention", queryText, {
          maxTechniques: mode === "article" ? 8 : 6,
        });

        const memory = selectRelevantMemory({
          posts,
          revisions,
          characterId: character.id,
          mode,
          queryText,
        });

        const recentGenerations = (allGenerations || [])
          .filter((g) => g.characterId === character.id && g.mode !== "article")
          .slice(0, 5)
          .flatMap((g) =>
            Array.isArray(g.result?.drafts) && g.result.drafts.length
              ? g.result.drafts.slice(0, 2).map((d) => String(d?.content || "").slice(0, 520))
              : [String(g.result?.mainDraft || "").slice(0, 520)]
          )
          .filter(Boolean)
          .slice(0, 8);

        // Obsidian Vault ナレッジベース参照（管理者・グループメンバー共通：型1本 × 方向性最大3件を分離注入）
        let vaultKbSection = "";
        let usedVaultKnowledge = [];
        if (ctx.isAdmin || activeGroupId) {
          const kbOpts = body.vaultKbOptions && typeof body.vaultKbOptions === "object" ? body.vaultKbOptions : {};
          if (kbOpts.enabled !== false) {
            const allKbIndex = await listVaultKbIndexD1(db, ctx.ownerToken, activeGroupId, dir);
            const kbSel = selectVaultKbForGeneration(allKbIndex, {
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
              hydratedPattern =
                (await getVaultKbItemWithMdD1(db, ctx.ownerToken, hydratedPattern.id, activeGroupId, dir)) ||
                hydratedPattern;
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
          sharedPatterns,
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

        const wantLiveNdjson = request.headers.get("x-stream-progress") === "1";

        return streamJsonWithHeartbeat(
          async (emitProgress) => {
            const genRing = resolveEffectiveKeyRing(ctx, env);
            const aiRes = await callGeminiCore({
              apiKey: genRing,
              apiKeys: genRing,
              systemInstruction: promptBundle.systemInstruction,
              userPrompt: promptBundle.userPrompt,
              audioBase64,
              audioMimeType,
              referenceImages,
              model: body.geminiModel || env?.DEFAULT_GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
              thinkingBudget: mode === "article" ? 2048 : 1024,
              onProgress: emitProgress,
            });
          hydrateGenerationResult(aiRes.parsed, mode);
          const rawExtracted = [];
          if (Array.isArray(aiRes.parsed?.extractedPatterns)) rawExtracted.push(...aiRes.parsed.extractedPatterns);
          else if (aiRes.parsed?.extractedPattern) rawExtracted.push(aiRes.parsed.extractedPattern);

          const genVisibility = normalizeItemVisibility(body.visibility, "group");
          const genAuthorName = resolveMemberDisplayNameD1(
            dir,
            ctx.ownerToken,
            ctx.authUser?.name || character.name
          );

          const extractedAssets =
            genVisibility === "private"
              ? []
              : extractAssetsFromGeneration({
                  parsed: aiRes.parsed,
                  routed,
                  mode,
                  character,
                  authorName: genAuthorName,
                  sourceTitle: queryText.slice(0, 60),
                });
          if (genVisibility !== "private" && mode === "quote" && body.quoteSourceHandle && String(body.quoteSourceHandle).trim()) {
            extractedAssets.push({
              kind: "watch_account",
              text: String(body.quoteSourceHandle).trim(),
              category: "引用元アカウント",
              why: String(body.quoteAngle || "引用ポスト元").trim(),
              authorName: genAuthorName,
              sourceMode: "quote",
            });
          }

          if (!ctx.isAdmin && aiRes.parsed) {
            if (typeof aiRes.parsed.mainDraft === "string") {
              aiRes.parsed.mainDraft = scrubLeakedPromptArtifacts(aiRes.parsed.mainDraft);
            }
            if (typeof aiRes.parsed.articleMarkdown === "string") {
              aiRes.parsed.articleMarkdown = scrubLeakedPromptArtifacts(aiRes.parsed.articleMarkdown);
            }
            if (Array.isArray(aiRes.parsed.drafts)) {
              aiRes.parsed.drafts = aiRes.parsed.drafts.map((d, idx) => ({
                ...d,
                patternTitle: `案${idx + 1}`,
                rhythmNote: "",
                content: scrubLeakedPromptArtifacts(d?.content || ""),
              }));
            }
            if (aiRes.parsed.twoAxisAnalysis) {
              aiRes.parsed.twoAxisAnalysis = normalizeTwoAxisAnalysis(aiRes.parsed.twoAxisAnalysis);
            }
            // Networkタブ解析による内部技法名・解説・抽出ロジックのリバースエンジニアリングを完全防止
            delete aiRes.parsed.usedKnowledgeTags;
            delete aiRes.parsed.rationale;
            delete aiRes.parsed.extractedPatterns;
            delete aiRes.parsed.extractedPattern;
            delete aiRes.parsed.languageHighlights;
            delete aiRes.parsed.usedKeywords;
          }

          const generatedBodies =
            mode === "article"
              ? [aiRes.parsed?.articleMarkdown || aiRes.parsed?.mainDraft || ""]
              : Array.isArray(aiRes.parsed?.drafts) && aiRes.parsed.drafts.length
                ? aiRes.parsed.drafts.map((d) => d.content || "").filter(Boolean)
                : [aiRes.parsed?.mainDraft || ""].filter(Boolean);

          const shouldAutoIngestPattern =
            genVisibility !== "private" &&
            ((mode === "remodel" && Boolean(String(body.referencePost || "").trim())) ||
              (mode === "article" && Boolean(String(body.referenceArticle || "").trim())));
          const ingested = await ingestPatternsD1(db, ctx.ownerToken, shouldAutoIngestPattern ? rawExtracted : [], {
            groupId: activeGroupId,
            targetType: mode === "article" ? "article" : "post",
            routeId: routed.route.id,
            selectedPatternIds,
            generatedDrafts: shouldAutoIngestPattern ? generatedBodies : [],
            sourceNote: "生成時に自動保存",
          });

          const assetIngest = await ingestKnowledgeAssetsD1(db, extractedAssets, {
            ownerToken: ctx.ownerToken,
            groupId: activeGroupId,
            authorName: genAuthorName,
          });

          const defaultSubType =
            mode === "article" ? "𝕏記事" : mode === "quote" ? "引用リポスト" : "短文ポスト";

          const now = new Date().toISOString();
          const generation = {
            id: `gen_${crypto.randomUUID().slice(0, 8)}`,
            ownerToken: ctx.ownerToken,
            groupId: activeGroupId,
            visibility: genVisibility,
            authorName: genAuthorName,
            createdAt: now,
            mode,
            mediaType: mode === "article" ? "article" : "post",
            subType: String(body.subType || defaultSubType),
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
            },
            result: aiRes.parsed,
            usage: aiRes.usage || null,
            autoSavedPatterns: ingested.created.map((p) => p.firstLine || p.title),
            usedVaultKnowledge: ctx.isAdmin ? usedVaultKnowledge : [],
            images: [],
          };

          if (db) {
            await db
              .prepare(`INSERT INTO generations (id, owner_token, group_id, character_id, data_json, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)`)
              .bind(generation.id, ctx.ownerToken, activeGroupId, character.id, JSON.stringify(generation), now)
              .run();
            const genUsage = await recordUsageLogD1(db, {
              id: generation.id,
              ownerToken: ctx.ownerToken,
              trialId: ctx.trialId || "",
              actionType: mode === "article" ? "article" : "post",
              model: aiRes.model,
              inTokens: aiRes.usage?.promptTokenCount || aiRes.usage?.inputTokens || 2600,
              outTokens: aiRes.usage?.candidatesTokenCount || aiRes.usage?.outputTokens || (mode === "article" ? 3200 : 750),
              createdAt: now,
            });
            await recordCtxTrialActionD1(db, ctx, {
              action: `gen_${mode}`,
              detail: String(body.subType || mode),
              costJpy: genUsage?.estJpy || 0,
              url,
            });
          } else {
            memFallback.generations.unshift(generation);
            await recordCtxTrialActionD1(db, ctx, {
              action: `gen_${mode}`,
              detail: String(body.subType || mode),
              url,
            });
          }

          const [sharedPatternsOut, generationsOut, myGenerationsOut, knowledgeAssetsOut, dailyLogOut] = await Promise.all([
            listSharedPatternsScopedD1(db, ctx.ownerToken, activeGroupId, dir),
            listGenerationsScopedD1(db, ctx.ownerToken, activeGroupId, dir),
            listGenerations(db, ctx.ownerToken),
            listKnowledgeAssetsD1(db, ctx.ownerToken, activeGroupId, dir),
            getDailyLogD1(db, ctx.ownerToken),
          ]);
          const myPostsOut = posts.filter((p) => p.isMine !== false);
          const dailySummary = computeDailySummary({ posts: myPostsOut, generations: myGenerationsOut, dailyLog: dailyLogOut });

          const safeMeta = ctx.isAdmin
            ? meta
            : {
                mode,
                characterId: character.id,
                characterName: character.name,
                batchCount: meta.batchCount,
              };

          return {
            generation: decorateSharedRecordForClient(generation, { ownerToken: ctx.ownerToken, memberDirectory: dir }),
            meta: safeMeta,
            usedVaultKnowledge: ctx.isAdmin ? usedVaultKnowledge : [],
            autoSavedPatterns: ctx.isAdmin ? ingested.created : [],
            updatedPatternsCount: ctx.isAdmin ? ingested.updated.length : 0,
            autoSavedAssets: ctx.isAdmin || activeGroupId ? assetIngest.created.length + assetIngest.updated.length : 0,
            knowledgeAssets: ctx.isAdmin || activeGroupId ? knowledgeAssetsOut : [],
            dailySummary,
            sharedPatterns: sharedPatternsOut,
            generations: generationsOut,
            model: aiRes.model,
            usage: aiRes.usage,
          };
          },
          {},
          wantLiveNdjson
        );
      }

      // 既存データ・編集中原稿の「国語表現面×バズ面」2軸AI分析＆自動保存
      if (method === "POST" && pathname === "/api/analyze-two-axis") {
        assertTrialQuotaAvailable(ctx);
        const body = await request.json();
        const dir = await getGroupMemberDirectoryD1(db, body.groupId || requestedGroupId, ctx.ownerToken);
        const activeGroupId = dir.effGroup;
        const targetKind = String(body.targetKind || "").trim();
        const targetId = String(body.targetId || "").trim();
        let text = String(body.text || "").trim();
        let title = String(body.title || "").trim();
        let mediaType = body.mediaType === "article" ? "article" : "post";
        let metrics = body.metrics && typeof body.metrics === "object" ? body.metrics : null;

        const [scopedPosts, scopedGens, scopedPatterns, scopedCorpus] =
          !text && targetKind && targetId
            ? await Promise.all([
                targetKind === "post" ? listPostsScopedD1(db, ctx.ownerToken, activeGroupId, dir) : Promise.resolve([]),
                targetKind === "generation"
                  ? listGenerationsScopedD1(db, ctx.ownerToken, activeGroupId, dir)
                  : Promise.resolve([]),
                targetKind === "pattern"
                  ? listSharedPatternsScopedD1(db, ctx.ownerToken, activeGroupId, dir)
                  : Promise.resolve([]),
                targetKind === "corpus"
                  ? listScopedCorpusItemsD1(db, ctx.ownerToken, activeGroupId, dir)
                  : Promise.resolve([]),
              ])
            : [[], [], [], []];

        if (!text && targetKind && targetId) {
          if (targetKind === "post") {
            const hit = scopedPosts.find((p) => p.id === targetId);
            if (hit) {
              text = hit.content || "";
              title = hit.title || "";
              mediaType = hit.mediaType || "post";
              metrics = { impressions: hit.impressions, likes: hit.likes, bookmarks: hit.bookmarks };
            }
          } else if (targetKind === "generation") {
            const hit = scopedGens.find((g) => g.id === targetId);
            if (hit) {
              text = hit.result?.articleMarkdown || hit.result?.mainDraft || hit.result?.drafts?.[0]?.content || "";
              mediaType = hit.mode === "article" ? "article" : "post";
            }
          } else if (targetKind === "corpus") {
            const hit = scopedCorpus.find((c) => c.id === targetId);
            if (hit) {
              text = hit.originalText || "";
              title = hit.title || "";
              mediaType = hit.contentType === "article" ? "article" : "post";
              metrics = hit.metrics || null;
            }
          } else if (targetKind === "pattern") {
            const hit = scopedPatterns.find((p) => p.id === targetId);
            if (hit) {
              text = hit.samplePost || hit.template || "";
              title = hit.title || hit.firstLine || "";
              mediaType = hit.targetType === "article" ? "article" : "post";
            }
          }
        }

        if (!text) return jsonResponse({ error: "分析対象の本文が見つかりません。" }, 400);
        if (!ctx.isAdmin) {
          const leakCheck = detectPromptExtractionAttempt([text, title]);
          if (leakCheck.blocked) return jsonResponse({ error: leakCheck.reason }, 400);
        }

        const ring = resolveEffectiveKeyRing(ctx, env);
        const out = await analyzeTwoAxisWithAiCore({
          apiKey: ring,
          apiKeys: ring,
          text,
          mediaType,
          title,
          metrics,
          model: body.geminiModel || env?.DEFAULT_GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
        });

        await recordUsageLogD1(db, {
          ownerToken: ctx.ownerToken,
          trialId: ctx.trialId || "",
          actionType: "two_axis_analysis",
          model: out.model,
          inTokens: out.usage?.promptTokenCount || 1100,
          outTokens: out.usage?.candidatesTokenCount || 550,
        });

        const now = new Date().toISOString();
        if (targetKind && targetId) {
          if (db) {
            if (targetKind === "post") {
              const row = await db.prepare(`SELECT owner_token, group_id, data_json FROM posts WHERE id = ?1`).bind(targetId).first();
              if (row?.data_json) {
                const obj = JSON.parse(row.data_json);
                obj.ownerToken = obj.ownerToken || row.owner_token;
                obj.groupId = obj.groupId ?? row.group_id ?? "";
                if (canViewScopedRecord(obj, { ownerToken: ctx.ownerToken, activeGroupId, memberDirectory: dir })) {
                  obj.twoAxisAnalysis = out.twoAxisAnalysis;
                  obj.updatedAt = now;
                  await db.prepare(`UPDATE posts SET data_json = ?1 WHERE id = ?2`).bind(JSON.stringify(obj), targetId).run();
                }
              }
            } else if (targetKind === "generation") {
              const row = await db.prepare(`SELECT owner_token, group_id, data_json FROM generations WHERE id = ?1`).bind(targetId).first();
              if (row?.data_json) {
                const obj = JSON.parse(row.data_json);
                obj.ownerToken = obj.ownerToken || row.owner_token;
                obj.groupId = obj.groupId ?? row.group_id ?? "";
                if (canViewScopedRecord(obj, { ownerToken: ctx.ownerToken, activeGroupId, memberDirectory: dir })) {
                  obj.result = obj.result || {};
                  obj.result.twoAxisAnalysis = out.twoAxisAnalysis;
                  obj.updatedAt = now;
                  await db.prepare(`UPDATE generations SET data_json = ?1 WHERE id = ?2`).bind(JSON.stringify(obj), targetId).run();
                }
              }
            } else if (targetKind === "corpus") {
              await upsertCorpusItemD1(
                db,
                { id: targetId, twoAxisAnalysis: out.twoAxisAnalysis, __allowGroupAnalysisSave: true },
                { ownerToken: ctx.ownerToken, activeGroupId }
              ).catch(() => {});
            } else if (targetKind === "pattern") {
              const row = await db.prepare(`SELECT owner_token, group_id, data_json FROM shared_patterns WHERE id = ?1`).bind(targetId).first();
              if (row?.data_json && row.owner_token !== "public_seed") {
                const obj = JSON.parse(row.data_json);
                obj.ownerToken = obj.ownerToken || row.owner_token;
                obj.groupId = obj.groupId ?? row.group_id ?? "";
                if (canViewScopedRecord(obj, { ownerToken: ctx.ownerToken, activeGroupId, memberDirectory: dir })) {
                  obj.twoAxisAnalysis = out.twoAxisAnalysis;
                  obj.lastUsedAt = now;
                  await db.prepare(`UPDATE shared_patterns SET data_json = ?1, last_used_at = ?2 WHERE id = ?3`).bind(JSON.stringify(obj), now, targetId).run();
                }
              }
            }
          } else {
            if (targetKind === "post") {
              const hit = memFallback.posts.find((p) => p.id === targetId);
              if (hit) hit.twoAxisAnalysis = out.twoAxisAnalysis;
            } else if (targetKind === "generation") {
              const hit = memFallback.generations.find((g) => g.id === targetId);
              if (hit) {
                hit.result = hit.result || {};
                hit.result.twoAxisAnalysis = out.twoAxisAnalysis;
              }
            } else if (targetKind === "corpus") {
              const hit = memFallback.corpusItems.find((c) => c.id === targetId);
              if (hit) hit.twoAxisAnalysis = out.twoAxisAnalysis;
            } else if (targetKind === "pattern") {
              const hit = memFallback.sharedPatterns.find((p) => p.id === targetId);
              if (hit) hit.twoAxisAnalysis = out.twoAxisAnalysis;
            }
          }
        }

        const [postsOut, generationsOut, sharedPatternsOut] = await Promise.all([
          listPostsScopedD1(db, ctx.ownerToken, activeGroupId, dir),
          listGenerationsScopedD1(db, ctx.ownerToken, activeGroupId, dir),
          listSharedPatternsScopedD1(db, ctx.ownerToken, activeGroupId, dir),
        ]);

        return jsonResponse({
          ok: true,
          twoAxisAnalysis: out.twoAxisAnalysis,
          model: out.model,
          posts: postsOut,
          generations: generationsOut,
          sharedPatterns: sharedPatternsOut,
        });
      }

      // 記事用図解生成・サムネイル一発生成（note 1280×670 / キャラ登場スタイル / サムネ文字調整対応）
      if (method === "POST" && pathname === "/api/images/generate") {
        assertTrialQuotaAvailable(ctx);
        const body = await request.json();
        const dir = await getGroupMemberDirectoryD1(db, body.groupId || requestedGroupId, ctx.ownerToken);
        const activeGroupId = dir.effGroup;
        const chars = body.characterId ? await listCharacters(db, ctx.ownerToken) : [];
        const character = body.characterId ? chars.find((c) => c.id === body.characterId) || null : null;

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
        if (!prompt) return jsonResponse({ error: "画像プロンプトまたはサムネイル文字を入力してください。" }, 400);

        const referenceImages = Array.isArray(body.referenceImageDataUrls)
          ? body.referenceImageDataUrls.map(parseImageDataUrl).filter(Boolean).slice(0, 2)
          : [];
        const rawCharImgUrl = String(
          body.charImageDataUrl || (charStyle && charStyle !== "none" ? character?.avatarDataUrl || "" : "")
        ).trim();
        const charImageRef = rawCharImgUrl ? parseImageDataUrl(rawCharImgUrl) : null;
        const regenInstruction = String(body.regenInstruction || "").trim();

        const provider = String(body.provider || "gemini").toLowerCase();
        const out =
          provider === "openai"
            ? await generateOpenAIImageCore({
                apiKey: resolveEffectiveOpenaiKey(ctx),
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
                model: body.imageModel || DEFAULT_OPENAI_IMAGE_MODEL,
              })
            : await generateGeminiImageCore({
                apiKey: resolveEffectiveGeminiKey(ctx),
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
                model: body.imageModel || DEFAULT_GEMINI_IMAGE_MODEL,
              });
        await recordUsageLogD1(db, {
          ownerToken: ctx.ownerToken,
          trialId: ctx.trialId || "",
          actionType: "image",
          model: out.model,
          imageCount: 1,
          imageProvider: provider,
        });

        const enriched = {
          id: out.id,
          provider: out.provider,
          model: out.model,
          size: out.size,
          filename: out.filename,
          imageUrl: out.dataUrl,
          slot: body.slot || "IMAGE_1",
          role: body.role || "サムネイル",
          fontPreset,
          fontCustom,
          charStyle,
          thumbMainText,
          thumbSubText,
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
            generations: await listGenerationsScopedD1(db, ctx.ownerToken, activeGroupId, dir),
          },
          201
        );
      }

      // ==================== 素材データベース API (/api/corpus*) ====================
      if (method === "GET" && pathname === "/api/corpus") {
        const dir = await getGroupMemberDirectoryD1(
          db,
          url.searchParams.get("groupId") || requestedGroupId,
          ctx.ownerToken
        );
        const scoped = await listScopedCorpusItemsD1(db, ctx.ownerToken, dir.effGroup, dir);
        const out = filterCorpusItems(scoped, {
          q: url.searchParams.get("q") || "",
          type: url.searchParams.get("type") || "all",
          funnel: url.searchParams.get("funnel") || "all",
          member: url.searchParams.get("member") || "all",
          visibility: url.searchParams.get("visibility") || "all",
          hasDerivatives: url.searchParams.get("hasDerivatives") === "1",
          limit: Number(url.searchParams.get("limit") || 120),
          offset: Number(url.searchParams.get("offset") || 0),
        });
        return jsonResponse(out);
      }

      if (method === "POST" && pathname === "/api/corpus/import") {
        const body = await request.json();
        const activeGroupId = await resolveEffectiveGroupIdD1(db, body.groupId || requestedGroupId, ctx.ownerToken);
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
          return jsonResponse({ error: "取り込む素材データが見つかりませんでした。" }, 400);
        }
        const resImport = await importCorpusItemsD1(db, rawItems.slice(0, 600), {
          ownerToken: ctx.ownerToken,
          activeGroupId,
        });
        return jsonResponse({ ok: true, ...resImport }, 201);
      }

      if (method === "POST" && pathname === "/api/corpus") {
        const body = await request.json();
        if (!ctx.isAdmin) {
          const leakCheck = detectPromptExtractionAttempt([body.title, body.originalText, JSON.stringify(body.analysis || {})]);
          if (leakCheck.blocked) return jsonResponse({ error: leakCheck.reason }, 400);
        }
        if (!String(body.originalText || "").trim()) {
          return jsonResponse({ error: "原文を入力してください。" }, 400);
        }
        const activeGroupId = await resolveEffectiveGroupIdD1(db, body.groupId || requestedGroupId, ctx.ownerToken);
        const item = await upsertCorpusItemD1(db, body, {
          ownerToken: ctx.ownerToken,
          activeGroupId,
          authorName: ctx.authUser?.name || "",
        });
        return jsonResponse({ item }, 201);
      }

      if (method === "PUT" && pathname.startsWith("/api/corpus/")) {
        const id = decodeURIComponent(pathname.slice("/api/corpus/".length));
        const body = await request.json();
        const activeGroupId = await resolveEffectiveGroupIdD1(db, body.groupId || requestedGroupId, ctx.ownerToken);
        const item = await upsertCorpusItemD1(
          db,
          { ...body, id },
          { ownerToken: ctx.ownerToken, activeGroupId, authorName: ctx.authUser?.name || "" }
        );
        return jsonResponse({ item });
      }

      if (method === "DELETE" && pathname.startsWith("/api/corpus/")) {
        const id = decodeURIComponent(pathname.slice("/api/corpus/".length));
        const activeGroupId = await resolveEffectiveGroupIdD1(
          db,
          url.searchParams.get("groupId") || requestedGroupId,
          ctx.ownerToken
        );
        await deleteCorpusItemD1(db, id, { ownerToken: ctx.ownerToken, activeGroupId });
        return jsonResponse({ ok: true });
      }

      // ==================== 1ヶ月100本企画 API (/api/campaigns*) ====================
      if (method === "GET" && pathname === "/api/campaigns") {
        const campaigns = await listCampaignsD1(db, ctx.ownerToken);
        return jsonResponse({ campaigns });
      }

      if (method === "POST" && pathname === "/api/campaigns") {
        const body = await request.json();
        const inputs = normalizeCampaignInputs(body);
        if (!inputs.keywordTheme && !inputs.productOffer) {
          return jsonResponse({ error: "狙うキーワード・テーマ、または売りたい商品を入力してください。" }, 400);
        }
        const chars = await listCharacters(db, ctx.ownerToken);
        const character = chars.find((c) => c.id === inputs.characterId) || chars[0];
        if (!character) return jsonResponse({ error: "キャラクターが見つかりません。" }, 400);

        const activeGroupId = await resolveEffectiveGroupIdD1(db, body.groupId || requestedGroupId, ctx.ownerToken);
        const [scopedCorpus, scopedRevisions] = await Promise.all([
          listScopedCorpusItemsD1(db, ctx.ownerToken, activeGroupId),
          listRevisions(db, ctx.ownerToken, activeGroupId),
        ]);

        assertTrialQuotaAvailable(ctx);
        if (!ctx.isAdmin) {
          const leakCheck = detectPromptExtractionAttempt([inputs.keywordTheme, inputs.productOffer, inputs.targetAudience, inputs.trendAngle]);
          if (leakCheck.blocked) return jsonResponse({ error: leakCheck.reason }, 400);
        }
        const { strategy, model } = await generateCampaignStrategyCore({
          apiKey: resolveEffectiveKeyRing(ctx, env),
          model: body.geminiModel || env?.DEFAULT_GEMINI_MODEL || null,
          character,
          inputs,
          corpusSamples: scopedCorpus,
          revisions: scopedRevisions,
        });
        await recordUsageLogD1(db, {
          ownerToken: ctx.ownerToken,
          trialId: ctx.trialId || "",
          actionType: "campaign_strategy",
          model,
          inTokens: 3200,
          outTokens: 1600,
        });

        const campaign = await saveCampaignD1(
          db,
          {
            id: `camp_${crypto.randomUUID().slice(0, 10)}`,
            groupId: activeGroupId,
            characterId: character.id,
            characterName: character.name,
            title: strategy.campaignTitle || `${inputs.keywordTheme || "1ヶ月"}戦略`,
            status: "strategy_ready",
            inputs: { ...inputs, characterId: character.id },
            strategy,
            model,
          },
          ctx.ownerToken
        );

        const campaignsSummary = await listCampaignsD1(db, ctx.ownerToken);
        return jsonResponse(
          {
            campaign: { ...campaign, progress: computeCampaignProgress([]) },
            matchedCorpusCount: scopedCorpus.length,
            campaignsSummary: campaignsSummary.slice(0, 20),
          },
          201
        );
      }

      const campaignSubMatch = /^\/api\/campaigns\/([^/]+)(?:\/(blueprint|generate-batch|items\/([^/]+)))?$/.exec(pathname);
      if (campaignSubMatch) {
        const campaignId = decodeURIComponent(campaignSubMatch[1]);
        const action = campaignSubMatch[2] || "";
        const subItemId = campaignSubMatch[3] ? decodeURIComponent(campaignSubMatch[3]) : "";

        if (method === "GET" && !action) {
          const found = await getCampaignWithItemsD1(db, campaignId, ctx.ownerToken);
          if (!found) return jsonResponse({ error: "企画が見つかりません。" }, 404);
          return jsonResponse(found);
        }

        if (method === "PUT" && !action) {
          const found = await getCampaignWithItemsD1(db, campaignId, ctx.ownerToken);
          if (!found) return jsonResponse({ error: "企画が見つかりません。" }, 404);
          const body = await request.json();
          const updated = await saveCampaignD1(
            db,
            {
              ...found.campaign,
              title: body.title ? String(body.title).trim() : found.campaign.title,
              inputs: body.inputs ? normalizeCampaignInputs({ ...found.campaign.inputs, ...body.inputs }) : found.campaign.inputs,
              strategy:
                body.strategy && typeof body.strategy === "object"
                  ? { ...found.campaign.strategy, ...body.strategy }
                  : found.campaign.strategy,
            },
            ctx.ownerToken
          );
          return jsonResponse({ campaign: { ...updated, progress: computeCampaignProgress(found.items) } });
        }

        if (method === "DELETE" && !action) {
          await deleteCampaignD1(db, campaignId, ctx.ownerToken);
          const campaignsSummary = await listCampaignsD1(db, ctx.ownerToken);
          return jsonResponse({ ok: true, campaignsSummary: campaignsSummary.slice(0, 20) });
        }

        if (method === "POST" && action === "blueprint") {
          const found = await getCampaignWithItemsD1(db, campaignId, ctx.ownerToken);
          if (!found) return jsonResponse({ error: "企画が見つかりません。" }, 404);
          const body = await request.json();
          const activeGroupId = await resolveEffectiveGroupIdD1(
            db,
            body.groupId || found.campaign.groupId || requestedGroupId,
            ctx.ownerToken
          );
          const [scopedCorpus, scopedPatterns, chars] = await Promise.all([
            listScopedCorpusItemsD1(db, ctx.ownerToken, activeGroupId),
            listSharedPatternsScopedD1(db, ctx.ownerToken, activeGroupId),
            listCharacters(db, ctx.ownerToken),
          ]);

          let allItems = found.items;
          if (body.reset || allItems.length === 0) {
            const baseSchedule = buildDeterministicSlotSchedule({
              daysCount: found.campaign.inputs?.daysCount || 30,
              mixCounts: found.campaign.inputs?.mixCounts,
            });
            const assigned = assignCorpusItemsToSlots(baseSchedule, scopedCorpus, scopedPatterns, found.campaign.inputs);
            const now = new Date().toISOString();
            const newRows = assigned.map((slot) => ({
              id: `ci_${crypto.randomUUID().slice(0, 10)}`,
              campaignId: found.campaign.id,
              ownerToken: ctx.ownerToken,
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
            await replaceCampaignItemsD1(db, found.campaign.id, newRows, ctx.ownerToken);
            allItems = newRows;
          }

          const slotStart = Math.max(1, Number(body.slotStart || 1));
          const slotEnd = Math.min(allItems.length, Math.max(slotStart, Number(body.slotEnd || Math.min(allItems.length, slotStart + 49))));
          const chunkSlots = allItems.filter((it) => it.slotIndex >= slotStart && it.slotIndex <= slotEnd);

          const character = chars.find((c) => c.id === found.campaign.characterId) || chars[0] || {};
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

          assertTrialQuotaAvailable(ctx);
          const bpModel = body.geminiModel || env?.DEFAULT_GEMINI_MODEL || DEFAULT_GEMINI_MODEL;
          const { blueprints } = await generateCampaignBlueprintChunkCore({
            apiKey: resolveEffectiveKeyRing(ctx, env),
            model: bpModel,
            character,
            campaign: found.campaign,
            chunkSlots,
            corpusDigestMap,
            existingTitles,
          });
          await recordUsageLogD1(db, {
            ownerToken: ctx.ownerToken,
            trialId: ctx.trialId || "",
            actionType: "campaign_blueprint",
            model: bpModel,
            inTokens: 3500,
            outTokens: 2800,
          });

          const bpMap = new Map(blueprints.map((b) => [b.slotIndex, b]));
          const updatedBatch = chunkSlots.map((it) => ({
            ...it,
            brief: bpMap.get(it.slotIndex) || it.brief || {},
          }));
          await updateCampaignItemsBatchD1(db, found.campaign.id, updatedBatch, ctx.ownerToken);
          await saveCampaignD1(
            db,
            {
              ...found.campaign,
              status: slotEnd >= allItems.length ? "blueprint_ready" : "blueprinting",
            },
            ctx.ownerToken
          );

          const latest = await getCampaignWithItemsD1(db, found.campaign.id, ctx.ownerToken);
          return jsonResponse({
            campaign: latest.campaign,
            items: latest.items,
            completedThrough: slotEnd,
          });
        }

        if (method === "POST" && action === "generate-batch") {
          const found = await getCampaignWithItemsD1(db, campaignId, ctx.ownerToken);
          if (!found) return jsonResponse({ error: "企画が見つかりません。" }, 404);
          const body = await request.json();
          const activeGroupId = await resolveEffectiveGroupIdD1(
            db,
            body.groupId || found.campaign.groupId || requestedGroupId,
            ctx.ownerToken
          );
          const [scopedCorpus, scopedPatterns, chars, scopedRevisions] = await Promise.all([
            listScopedCorpusItemsD1(db, ctx.ownerToken, activeGroupId),
            listSharedPatternsScopedD1(db, ctx.ownerToken, activeGroupId),
            listCharacters(db, ctx.ownerToken),
            listRevisions(db, ctx.ownerToken, activeGroupId),
          ]);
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
            return jsonResponse({ campaign: found.campaign, updatedItems: [], remainingCount: 0 });
          }

          const recentHooks = found.items
            .filter((it) => it.status !== "planned" && it.bodyText)
            .slice(-18)
            .map((it) => String(it.bodyText).split(/\r?\n/)[0].trim())
            .filter(Boolean);

          const character = chars.find((c) => c.id === found.campaign.characterId) || chars[0] || {};
          assertTrialQuotaAvailable(ctx);
          const batchModel = body.geminiModel || env?.DEFAULT_GEMINI_MODEL || DEFAULT_GEMINI_MODEL;
          const { results } = await generateCampaignBatchBodiesCore({
            apiKey: resolveEffectiveKeyRing(ctx, env),
            model: batchModel,
            character,
            campaign: found.campaign,
            batchItems: targetItems,
            corpusLookup,
            patternLookup,
            recentHooks,
            revisions: scopedRevisions,
          });
          await recordUsageLogD1(db, {
            ownerToken: ctx.ownerToken,
            trialId: ctx.trialId || "",
            actionType: "campaign_batch",
            model: batchModel,
            inTokens: 3800,
            outTokens: 2400,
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

          await updateCampaignItemsBatchD1(db, found.campaign.id, updatedBatch, ctx.ownerToken);
          const latest = await getCampaignWithItemsD1(db, found.campaign.id, ctx.ownerToken);
          const remainingCount = latest.items.filter((it) => it.status === "planned").length;
          await saveCampaignD1(
            db,
            {
              ...latest.campaign,
              status: remainingCount === 0 ? "completed" : "generating",
            },
            ctx.ownerToken
          );
          const finalState = await getCampaignWithItemsD1(db, found.campaign.id, ctx.ownerToken);
          return jsonResponse({
            campaign: finalState.campaign,
            updatedItems: finalState.items.filter((it) => updatedBatch.some((u) => u.id === it.id)),
            remainingCount,
          });
        }

        if (method === "PUT" && action.startsWith("items/") && subItemId) {
          const body = await request.json();
          const updatedItem = await updateSingleCampaignItemD1(db, campaignId, subItemId, body, ctx.ownerToken);
          if (!updatedItem) return jsonResponse({ error: "対象スロットが見つかりません。" }, 404);
          const latest = await getCampaignWithItemsD1(db, campaignId, ctx.ownerToken);
          return jsonResponse({ item: updatedItem, campaign: latest.campaign });
        }
      }

      return jsonResponse({ error: "Not found" }, 404);
    } catch (err) {
      return jsonResponse({ error: err?.message || "エラーが発生しました。" }, Number(err?.status) || 500);
    }
}
