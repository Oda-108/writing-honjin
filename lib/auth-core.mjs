// Pure Web-Standard Auth & Crypto Core (Node 20+ & Cloudflare Workers compatible, 0 node:* imports)

export const DEFAULT_GOOGLE_CLIENT_ID =
  "932261310029-820qtjpb8gamhdi0i6gerp6qami7r4c9.apps.googleusercontent.com";

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export function toBase64Url(bytes) {
  let binary = "";
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  for (let i = 0; i < u8.length; i += 1) {
    binary += String.fromCharCode(u8[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export function fromBase64Url(str) {
  const padded = String(str || "")
    .replace(/-/g, "+")
    .replace(/_/g, "/")
    .padEnd(Math.ceil(String(str || "").length / 4) * 4, "=");
  const bin = atob(padded);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
  return out;
}

async function importHmacKey(secret) {
  const raw = encoder.encode(String(secret || "honjin-default-dev-secret-change-in-prod").padEnd(32, "0"));
  return crypto.subtle.importKey("raw", raw, { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

async function deriveAesKey(secret) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    encoder.encode(String(secret || "honjin-default-aes-secret-key-v1"))
  );
  return crypto.subtle.importKey("raw", digest, { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
}

export async function signSessionToken(payload, secret, ttlSeconds = 60 * 60 * 24 * 30) {
  const now = Math.floor(Date.now() / 1000);
  const bodyObj = {
    ...payload,
    iat: now,
    exp: now + ttlSeconds,
  };
  const bodyB64 = toBase64Url(encoder.encode(JSON.stringify(bodyObj)));
  const key = await importHmacKey(secret);
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(bodyB64));
  return `${bodyB64}.${toBase64Url(sig)}`;
}

export async function verifySessionToken(token, secret) {
  if (!token || typeof token !== "string" || !token.includes(".")) return null;
  const [bodyB64, sigB64] = token.split(".");
  if (!bodyB64 || !sigB64) return null;
  try {
    const key = await importHmacKey(secret);
    const valid = await crypto.subtle.verify("HMAC", key, fromBase64Url(sigB64), encoder.encode(bodyB64));
    if (!valid) return null;
    const data = JSON.parse(decoder.decode(fromBase64Url(bodyB64)));
    const now = Math.floor(Date.now() / 1000);
    if (data.exp && data.exp < now) return null;
    return data;
  } catch {
    return null;
  }
}

export async function encryptSecretJson(obj, secret) {
  const key = await deriveAesKey(secret);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const plain = encoder.encode(JSON.stringify(obj));
  const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plain);
  return `${toBase64Url(iv)}.${toBase64Url(cipher)}`;
}

export async function decryptSecretJson(packed, secret) {
  if (!packed || typeof packed !== "string" || !packed.includes(".")) return null;
  const [ivB64, cipherB64] = packed.split(".");
  try {
    const key = await deriveAesKey(secret);
    const plain = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: fromBase64Url(ivB64) },
      key,
      fromBase64Url(cipherB64)
    );
    return JSON.parse(decoder.decode(plain));
  } catch {
    return null;
  }
}

export function parseCookieHeader(cookieHeader = "") {
  const out = {};
  for (const part of String(cookieHeader || "").split(";")) {
    const idx = part.indexOf("=");
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      out[k] = decodeURIComponent(v);
    }
  }
  return out;
}

export function buildSessionCookieHeader(token, isHttps = false, maxAge = 60 * 60 * 24 * 30) {
  const parts = [
    `honjin_session=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    `Max-Age=${maxAge}`,
    isHttps ? "SameSite=None" : "SameSite=Lax",
  ];
  if (isHttps) parts.push("Secure");
  return parts.join("; ");
}

export function buildClearSessionCookieHeader(isHttps = false) {
  const parts = [
    "honjin_session=",
    "Path=/",
    "HttpOnly",
    "Max-Age=0",
    isHttps ? "SameSite=None" : "SameSite=Lax",
  ];
  if (isHttps) parts.push("Secure");
  return parts.join("; ");
}

/**
 * 簡易ログイン用 PBKDF2-HMAC-SHA256 パスワードハッシュ＆検証（外部設定ゼロで安全に認証）
 */
export async function hashPasswordPbkdf2(password, existingSaltB64 = "") {
  const salt = existingSaltB64 ? fromBase64Url(existingSaltB64) : crypto.getRandomValues(new Uint8Array(16));
  const baseKey = await crypto.subtle.importKey("raw", encoder.encode(String(password)), "PBKDF2", false, [
    "deriveBits",
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 100_000, hash: "SHA-256" },
    baseKey,
    256
  );
  return `${toBase64Url(salt)}.${toBase64Url(new Uint8Array(bits))}`;
}

export async function verifyPasswordPbkdf2(password, storedHash) {
  if (!storedHash || !String(storedHash).includes(".")) return false;
  const [saltB64] = String(storedHash).split(".");
  const computed = await hashPasswordPbkdf2(password, saltB64);
  return computed === storedHash;
}

export async function deriveQuickOwnerToken(loginId) {
  const clean = String(loginId || "").trim().toLowerCase();
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(`honjin_user:${clean}`));
  return `q_${toBase64Url(new Uint8Array(digest)).slice(0, 22)}`;
}

/**
 * Google Identity Services / OpenID Connect のリダイレクト認証URLを構築する
 * ポップアップを一切使わず同一画面遷移で「ログイン中の全Googleアカウント選択画面」を必ず表示する
 */
export function buildGoogleOidcAuthorizeUrl({
  clientId,
  redirectUri,
  state,
  nonce,
  loginHint = "",
  forceSelectAccount = true,
}) {
  const params = new URLSearchParams({
    client_id: String(clientId || "").trim(),
    redirect_uri: String(redirectUri || "").trim(),
    response_type: "id_token",
    response_mode: "form_post",
    scope: "openid email profile",
    state: String(state || "").trim(),
    nonce: String(nonce || "").trim(),
  });
  if (forceSelectAccount) {
    params.set("prompt", "select_account");
  }
  if (loginHint && String(loginHint).trim()) {
    params.set("login_hint", String(loginHint).trim());
  }
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

function decodeJwtPayloadUnsafe(jwt = "") {
  try {
    const parts = String(jwt || "").split(".");
    if (parts.length < 2) return {};
    return JSON.parse(decoder.decode(fromBase64Url(parts[1]))) || {};
  } catch {
    return {};
  }
}

/**
 * Google リダイレクト認証完了・エラー時の共通HTMLレスポンスを生成する
 */
export function renderGoogleAuthCallbackHtml({
  ok = false,
  user = null,
  sessionToken = "",
  ownerToken = "",
  errorMessage = "",
  mode = "redirect",
  enableHashFallback = false,
} = {}) {
  const safePayload = JSON.stringify({
    ok: Boolean(ok),
    user: user || null,
    sessionToken: String(sessionToken || ""),
    ownerToken: String(ownerToken || ""),
    errorMessage: String(errorMessage || ""),
    mode: mode === "tab" ? "tab" : "redirect",
    enableHashFallback: Boolean(enableHashFallback),
  }).replace(/</g, "\\u003c");

  const escTitle = ok ? "Googleログイン完了" : "Googleログインの確認";
  const escDesc = String(
    ok
      ? `${user?.name || user?.email || "Googleアカウント"} でログインしました。執筆本陣へ戻ります…`
      : errorMessage || "Googleログインを完了できませんでした。元の画面へ戻ります…"
  )
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${escTitle} — 執筆本陣</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif; background:#f8fafc; color:#0f172a; display:flex; align-items:center; justify-content:center; min-height:100vh; margin:0; }
  .box { background:#fff; border:1px solid #e2e8f0; border-radius:16px; padding:28px 32px; max-width:440px; text-align:center; box-shadow:0 10px 25px rgba(15,23,42,.08); }
  .badge { font-size:32px; margin-bottom:8px; }
  h1 { font-size:18px; margin:0 0 8px; }
  p { font-size:13.5px; color:#475569; line-height:1.6; margin:0 0 18px; word-break:break-word; }
  a { display:inline-block; background:#2563eb; color:#fff; text-decoration:none; padding:10px 22px; border-radius:999px; font-weight:700; font-size:14px; }
</style>
</head>
<body>
  <div class="box">
    <div class="badge">${ok ? "✅" : "⚠️"}</div>
    <h1>${escTitle}</h1>
    <p id="statusMsg">${escDesc}</p>
    <a href="/">執筆本陣へ戻る</a>
  </div>
<script>
(function () {
  var data = ${safePayload};
  try {
    if (data.enableHashFallback && window.location.hash && window.location.hash.length > 1) {
      var hp = new URLSearchParams(window.location.hash.slice(1));
      var hid = hp.get("id_token") || hp.get("credential") || "";
      var hst = hp.get("state") || "";
      var herr = hp.get("error") || "";
      if (hid || herr) {
        var form = document.createElement("form");
        form.method = "POST";
        form.action = "/api/auth/google/callback";
        [["id_token", hid], ["state", hst], ["error", herr]].forEach(function (pair) {
          if (pair[1]) {
            var inp = document.createElement("input");
            inp.type = "hidden";
            inp.name = pair[0];
            inp.value = pair[1];
            form.appendChild(inp);
          }
        });
        document.body.appendChild(form);
        form.submit();
        return;
      }
    }

    if (data.ok && data.sessionToken && data.user) {
      var prefsKey = "honjin_byok_prefs_v1";
      var curPrefs = {};
      try { curPrefs = JSON.parse(localStorage.getItem(prefsKey) || "{}") || {}; } catch (e) {}
      curPrefs.sessionToken = data.sessionToken;
      localStorage.setItem(prefsKey, JSON.stringify(curPrefs));

      var accKey = "honjin_saved_accounts_v1";
      var list = [];
      try { list = JSON.parse(localStorage.getItem(accKey) || "[]") || []; } catch (e) {}
      if (!Array.isArray(list)) list = [];
      var acctId = data.ownerToken || ("g_" + (data.user.sub || ""));
      var entry = {
        id: acctId,
        provider: "google",
        sub: data.user.sub || "",
        name: data.user.name || data.user.email || "Googleアカウント",
        email: data.user.email || "",
        picture: data.user.picture || "",
        sessionToken: data.sessionToken,
        lastUsedAt: new Date().toISOString()
      };
      list = list.filter(function (a) {
        if (!a || typeof a !== "object") return false;
        if (a.id === acctId) return false;
        if (entry.email && a.provider === "google" && a.email === entry.email) return false;
        return true;
      });
      list.unshift(entry);
      localStorage.setItem(accKey, JSON.stringify(list.slice(0, 15)));

      try {
        if (typeof BroadcastChannel !== "undefined") {
          var bc = new BroadcastChannel("honjin_auth_channel");
          bc.postMessage({ type: "HONJIN_AUTH_UPDATED", ok: true, user: data.user });
          bc.close();
        }
      } catch (e) {}

      if (data.mode === "tab") {
        var el = document.getElementById("statusMsg");
        if (el) el.textContent = "ログインが完了しました！サイドパネル側に自動反映されました。このタブは閉じても大丈夫です。";
        setTimeout(function () { try { window.close(); } catch (e) {} }, 900);
        return;
      }
      window.location.replace("/?google_login=1");
      return;
    }

    if (!data.ok) {
      try {
        sessionStorage.setItem("honjin_google_auth_error", data.errorMessage || "Googleログインを完了できませんでした。");
        if (typeof BroadcastChannel !== "undefined") {
          var bcErr = new BroadcastChannel("honjin_auth_channel");
          bcErr.postMessage({ type: "HONJIN_AUTH_UPDATED", ok: false, errorMessage: data.errorMessage });
          bcErr.close();
        }
      } catch (e) {}
      if (data.mode === "tab") return;
      window.location.replace("/?google_auth_error=1");
    }
  } catch (e) {}
})();
</script>
</body>
</html>`;
}

/**
 * Google Identity Services (OIDC) の id_token を Google 公式エンドポイントで検証する
 */
export async function verifyGoogleIdToken(idToken, expectedClientId = "", expectedNonce = "") {
  const cleanToken = String(idToken || "").trim();
  if (!cleanToken) throw new Error("Googleの認証トークンが空です。");

  let res;
  try {
    res = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(cleanToken)}`);
  } catch (err) {
    throw new Error(`Google認証サーバーへの通信に失敗しました（ネットワーク制限またはオフライン）: ${err?.message || err}`);
  }
  const info = await res.json().catch(() => ({}));
  if (!res.ok || info.error_description || info.error) {
    throw new Error(info.error_description || info.error || "Googleログインのトークン検証に失敗しました。");
  }

  const validIssuers = new Set(["accounts.google.com", "https://accounts.google.com"]);
  if (!validIssuers.has(info.iss)) {
    throw new Error("不正な発行元（iss）のトークンです。");
  }

  if (expectedClientId && String(expectedClientId).trim() && info.aud !== String(expectedClientId).trim()) {
    throw new Error("Google Client ID（aud）が一致しません。");
  }

  if (expectedNonce && String(expectedNonce).trim()) {
    const decoded = decodeJwtPayloadUnsafe(cleanToken);
    const tokenNonce = String(info.nonce || decoded.nonce || "").trim();
    if (!tokenNonce || tokenNonce !== String(expectedNonce).trim()) {
      throw new Error("Google認証のセキュリティ検証（nonce不一致）に失敗しました。もう一度ログインしてください。");
    }
  }

  const now = Math.floor(Date.now() / 1000);
  if (info.exp && Number(info.exp) < now) {
    throw new Error("Googleログイントークンの有効期限が切れています。もう一度ログインしてください。");
  }

  if (!info.sub) {
    throw new Error("GoogleユーザーID（sub）を取得できませんでした。");
  }

  return {
    sub: String(info.sub),
    email: String(info.email || "").toLowerCase(),
    emailVerified: info.email_verified === "true" || info.email_verified === true,
    name: String(info.name || info.email || "Googleユーザー"),
    picture: String(info.picture || ""),
    aud: String(info.aud || ""),
    provider: "google",
  };
}

/**
 * Google Identity Services (OAuth2 Token Client) の access_token を検証してユーザー情報を取得する
 */
export async function verifyGoogleAccessToken(accessToken, expectedClientId = "") {
  const cleanToken = String(accessToken || "").trim();
  if (!cleanToken) throw new Error("Googleのアクセストークンが空です。");

  let res;
  try {
    res = await fetch(`https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(cleanToken)}`);
  } catch (err) {
    throw new Error(`Google認証サーバーへの通信に失敗しました（ネットワーク制限またはオフライン）: ${err?.message || err}`);
  }
  const info = await res.json().catch(() => ({}));
  if (!res.ok || info.error || info.error_description) {
    throw new Error(info.error_description || info.error || "Googleアクセストークンの検証に失敗しました。");
  }

  const cleanClientId = String(expectedClientId || "").trim();
  if (cleanClientId && info.aud !== cleanClientId && info.azp !== cleanClientId) {
    throw new Error("Google Client ID（aud）が一致しません。");
  }
  if (info.expires_in !== undefined && Number(info.expires_in) <= 0) {
    throw new Error("Googleアクセストークンの有効期限が切れています。もう一度ログインしてください。");
  }

  let uRes;
  try {
    uRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: `Bearer ${cleanToken}` },
    });
  } catch (err) {
    throw new Error(`Googleユーザー情報の取得通信に失敗しました: ${err?.message || err}`);
  }
  const profile = await uRes.json().catch(() => ({}));
  if (!uRes.ok || !profile.sub) {
    throw new Error("Googleユーザー情報の取得に失敗しました。");
  }

  return {
    sub: String(profile.sub),
    email: String(profile.email || "").toLowerCase(),
    emailVerified: profile.email_verified === true || profile.email_verified === "true",
    name: String(profile.name || profile.email || "Googleユーザー"),
    picture: String(profile.picture || ""),
    aud: String(info.aud || info.azp || cleanClientId || ""),
  };
}

/**
 * X (Twitter) OAuth 2.0 PKCE ヘルパー
 */
export async function generatePkcePair() {
  const rand = crypto.getRandomValues(new Uint8Array(32));
  const codeVerifier = toBase64Url(rand);
  const hash = await crypto.subtle.digest("SHA-256", encoder.encode(codeVerifier));
  const codeChallenge = toBase64Url(hash);
  return { codeVerifier, codeChallenge };
}

export function buildXOAuthAuthorizeUrl({ clientId, redirectUri, state, codeChallenge }) {
  const params = new URLSearchParams({
    response_type: "code",
    client_id: String(clientId || "").trim(),
    redirect_uri: redirectUri,
    scope: "tweet.read tweet.write users.read offline.access",
    state,
    code_challenge: codeChallenge,
    code_challenge_method: "S256",
  });
  return `https://x.com/i/oauth2/authorize?${params.toString()}`;
}

export async function exchangeXOAuthCode({ clientId, clientSecret = "", code, redirectUri, codeVerifier }) {
  const body = new URLSearchParams({
    code,
    grant_type: "authorization_code",
    client_id: String(clientId || "").trim(),
    redirect_uri: redirectUri,
    code_verifier: codeVerifier,
  });

  const headers = {
    "Content-Type": "application/x-www-form-urlencoded",
  };
  if (clientSecret && String(clientSecret).trim()) {
    const basic = btoa(`${String(clientId).trim()}:${String(clientSecret).trim()}`);
    headers.Authorization = `Basic ${basic}`;
  }

  const res = await fetch("https://api.x.com/2/oauth2/token", {
    method: "POST",
    headers,
    body,
  });
  const tokenData = await res.json().catch(() => ({}));
  if (!res.ok || !tokenData.access_token) {
    throw new Error(tokenData.error_description || tokenData.error || `X OAuthトークン取得失敗 (HTTP ${res.status})`);
  }

  // 接続されたXアカウントのユーザー名を確認
  const meRes = await fetch("https://api.x.com/2/users/me?user.fields=profile_image_url,name,username", {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });
  const meJson = await meRes.json().catch(() => ({}));
  const xUser = meJson?.data || {};

  return {
    accessToken: tokenData.access_token,
    refreshToken: tokenData.refresh_token || "",
    expiresAt: tokenData.expires_in ? Date.now() + Number(tokenData.expires_in) * 1000 : 0,
    clientId: String(clientId).trim(),
    clientSecret: String(clientSecret || "").trim(),
    xUserId: xUser.id || "",
    xUsername: xUser.username ? `@${xUser.username}` : "",
    xName: xUser.name || "",
    xAvatar: xUser.profile_image_url || "",
    connectedAt: new Date().toISOString(),
  };
}

export async function refreshXOAuthTokenIfNeeded(tokenBundle) {
  if (!tokenBundle?.accessToken) throw new Error("X連携トークンがありません。");
  if (!tokenBundle.expiresAt || Date.now() < tokenBundle.expiresAt - 60_000 || !tokenBundle.refreshToken) {
    return { bundle: tokenBundle, refreshed: false };
  }

  const body = new URLSearchParams({
    refresh_token: tokenBundle.refreshToken,
    grant_type: "refresh_token",
    client_id: tokenBundle.clientId,
  });
  const headers = { "Content-Type": "application/x-www-form-urlencoded" };
  if (tokenBundle.clientSecret) {
    headers.Authorization = `Basic ${btoa(`${tokenBundle.clientId}:${tokenBundle.clientSecret}`)}`;
  }

  const res = await fetch("https://api.x.com/2/oauth2/token", {
    method: "POST",
    headers,
    body,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) {
    return { bundle: tokenBundle, refreshed: false };
  }
  return {
    refreshed: true,
    bundle: {
      ...tokenBundle,
      accessToken: data.access_token,
      refreshToken: data.refresh_token || tokenBundle.refreshToken,
      expiresAt: data.expires_in ? Date.now() + Number(data.expires_in) * 1000 : tokenBundle.expiresAt,
    },
  };
}

export async function publishPostViaXApi({ accessToken, text, replyToTweetId = "", quoteTweetId = "" }) {
  const cleanText = String(text || "").trim();
  if (!cleanText) throw new Error("投稿本文が空です。");

  const payload = { text: cleanText };
  if (replyToTweetId) {
    payload.reply = { in_reply_to_tweet_id: String(replyToTweetId).trim() };
  }
  if (quoteTweetId) {
    payload.quote_tweet_id = String(quoteTweetId).trim();
  }

  const res = await fetch("https://api.x.com/2/tweets", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.data?.id) {
    const detail = data?.detail || data?.title || data?.error || `HTTP ${res.status}`;
    throw new Error(`X API投稿エラー: ${detail}`);
  }
  return {
    tweetId: data.data.id,
    text: data.data.text || cleanText,
  };
}
