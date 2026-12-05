// Pure Web-Standard Trial Telemetry & Admin Insights Core
// Node.js 22+ & Cloudflare Workers compatible (0 external/node:* imports)

const encoder = new TextEncoder();
const JST_OFFSET_MS = 9 * 60 * 60 * 1000;
const ACTIVE_WINDOW_MS = 15 * 60 * 1000;

export const TELEMETRY_GENERATION_ACTIONS = new Set([
  "gen_post",
  "gen_funnel",
  "gen_article",
  "gen_quote",
  "gen_remodel",
  "gen_voice",
  "rewrite_selection",
  "expand_crosspost",
  "live_audio",
  "reply_muse",
]);

const ACTION_LABELS = Object.freeze({
  url_click: "URL到達",
  app_boot: "画面起動",
  view_switch: "画面移動",
  gen_post: "ポスト作成",
  gen_funnel: "オプチャ・ファネル生成",
  gen_article: "長文記事作成",
  gen_quote: "引用RP作成",
  gen_remodel: "バズ変換作成",
  gen_voice: "音声から原稿作成",
  rewrite_selection: "部分リライト再生成",
  expand_crosspost: "他SNS横展開生成",
  live_audio: "Live音声壁打ち",
  reply_muse: "AIリプ生成",
  billing_view: "プラン・課金タブ閲覧",
  billing_checkout: "プラン申込クリック",
});

const VIEW_SWITCH_DETAIL_LABELS = Object.freeze({
  "studio:post": "ポスト執筆モード",
  "studio:funnel": "オプチャ・ファネル画面",
  "studio:article": "長文記事モード",
  "studio:quote": "引用RPモード",
  "studio:remodel": "バズ変換モード",
  "studio:voice": "音声文字化モード",
  studio: "執筆スタジオ",
  reply: "リプ作成画面",
  muse: "リプ作成画面",
  campaigns: "1monthローンチ画面",
  launch: "1monthローンチ画面",
  dm: "DM営業画面",
  db: "チームDB画面",
  "settings:billing": "プラン・課金タブ閲覧",
  billing: "プラン・課金タブ閲覧",
  settings: "設定画面",
});

const KNOWN_DEVICE_LABELS = new Set([
  "iPhone",
  "iPad",
  "Android",
  "Mac",
  "Windows",
  "Other",
]);

/**
 * User-Agent 文字列から生UAを残さず軽量な端末ラベルのみを返す。
 */
export function parseDeviceLabelFromUA(userAgent = "") {
  const ua = String(userAgent || "").trim();
  if (!ua) return "Other";
  if (KNOWN_DEVICE_LABELS.has(ua)) return ua;

  if (/iPad/i.test(ua) || (/Macintosh/i.test(ua) && /Mobile/i.test(ua))) {
    return "iPad";
  }
  if (/iPhone|iPod/i.test(ua)) {
    return "iPhone";
  }
  if (/Android/i.test(ua)) {
    return "Android";
  }
  if (/Macintosh|Mac OS X/i.test(ua)) {
    return "Mac";
  }
  if (/Windows NT|Win64|Win32/i.test(ua)) {
    return "Windows";
  }
  return "Other";
}

/**
 * ownerToken 等の識別子を SHA-256 先頭12桁に不可逆ハッシュ化する（生トークン非保存）。
 */
export async function hashVisitorToken(rawToken = "", salt = "honjin-trial-v1") {
  const clean = String(rawToken || "anon").trim() || "anon";
  const data = encoder.encode(`${salt}:${clean}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  const bytes = new Uint8Array(digest);
  let hex = "";
  for (let i = 0; i < 6; i += 1) {
    hex += bytes[i].toString(16).padStart(2, "0");
  }
  return hex;
}

/**
 * UI状態同期リクエスト ({ view, mode }) を内部イベント { action, detail } に変換する補助関数。
 */
export function mapUiStateToTelemetry({ view = "", mode = "" } = {}) {
  const v = String(view || "").trim().toLowerCase();
  const m = String(mode || "").trim().toLowerCase();
  if (v === "billing" || m === "billing" || (v === "settings" && m === "billing")) {
    return { action: "billing_view", detail: "settings:billing" };
  }
  if ((!v || v === "studio" || v === "composer") && m) {
    return { action: "view_switch", detail: `studio:${m}` };
  }
  if (v && m && v !== m) {
    return { action: "view_switch", detail: `${v}:${m}` };
  }
  return { action: "view_switch", detail: v || m || "studio:post" };
}

function normalizeIsoTimestamp(rawVal, fallbackMs = Date.now()) {
  if (rawVal === undefined || rawVal === null || rawVal === "") {
    return new Date(fallbackMs).toISOString();
  }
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
  return Number.isNaN(parsed.getTime())
    ? new Date(fallbackMs).toISOString()
    : parsed.toISOString();
}

function sanitizeShortToken(raw, fallback = "", maxLen = 64) {
  const cleaned = String(raw ?? "")
    .replace(/[\r\n\t\0]/g, " ")
    .trim()
    .slice(0, maxLen);
  return cleaned || fallback;
}

export function formatTelemetryActionLabel(action = "", detail = "") {
  const act = String(action || "").trim().toLowerCase();
  const det = String(detail || "").trim();
  const detLower = det.toLowerCase();

  if (act === "view_switch") {
    if (VIEW_SWITCH_DETAIL_LABELS[detLower]) {
      return VIEW_SWITCH_DETAIL_LABELS[detLower];
    }
    if (detLower.startsWith("studio:")) {
      const sub = detLower.slice("studio:".length);
      if (VIEW_SWITCH_DETAIL_LABELS[`studio:${sub}`]) {
        return VIEW_SWITCH_DETAIL_LABELS[`studio:${sub}`];
      }
    }
    return det ? `画面移動 (${det})` : "画面移動";
  }

  if (ACTION_LABELS[act]) {
    return ACTION_LABELS[act];
  }
  if (act.startsWith("gen_")) {
    return `AI生成 (${act.slice(4)})`;
  }
  return act || "アクセス";
}

function isGenerationAction(action = "") {
  const act = String(action || "").trim().toLowerCase();
  return TELEMETRY_GENERATION_ACTIONS.has(act) || act.startsWith("gen_");
}

/**
 * テレメトリイベントオブジェクト（またはD1/SQLite行）を安全に正規化する。
 */
export function normalizeTelemetryEvent(raw = {}) {
  const src = raw && typeof raw === "object" ? raw : {};
  const rawAction = sanitizeShortToken(src.action, "app_boot", 48).toLowerCase();
  const rawDetail = sanitizeShortToken(src.detail, "", 120);

  // view_switch で課金タブを開いた場合は billing_view と同等に扱えるよう detail を整える
  const action =
    rawAction === "view_switch" &&
    (rawDetail.toLowerCase() === "settings:billing" || rawDetail.toLowerCase() === "billing")
      ? "billing_view"
      : rawAction;

  const rawDevice = String(src.device ?? src.userAgent ?? "").trim();
  const device = KNOWN_DEVICE_LABELS.has(rawDevice)
    ? rawDevice
    : parseDeviceLabelFromUA(rawDevice);

  const rawCost = Number(src.costJpy ?? src.cost_jpy ?? 0);
  const costJpy = Number.isFinite(rawCost) && rawCost > 0 ? Math.round(rawCost * 10000) / 10000 : 0;

  const createdAt = normalizeIsoTimestamp(src.createdAt ?? src.created_at);

  return {
    id: sanitizeShortToken(
      src.id,
      `tev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
      64
    ),
    trialId: sanitizeShortToken(src.trialId ?? src.trial_id, "common_trial", 64),
    trialLabel: sanitizeShortToken(src.trialLabel ?? src.trial_label, "", 80),
    visitorHash: sanitizeShortToken(src.visitorHash ?? src.visitor_hash, "anon", 32),
    action,
    detail: rawDetail,
    device,
    costJpy,
    createdAt,
  };
}

function toJstDateKey(epochMs) {
  return new Date(epochMs + JST_OFFSET_MS).toISOString().slice(0, 10);
}

function normalizeTrialLinkMeta(rawLink = {}, nowMs = Date.now()) {
  const src = rawLink && typeof rawLink === "object" ? rawLink : {};
  const trialId = sanitizeShortToken(src.trialId ?? src.id ?? src.trial_id, "", 64);
  if (!trialId) return null;

  const label = sanitizeShortToken(src.label, "", 80) || trialId;
  const rawExp = src.expiresAt ?? src.expires_at ?? 0;
  let expiresAtMs = 0;
  if (typeof rawExp === "number" && Number.isFinite(rawExp) && rawExp > 0) {
    expiresAtMs = rawExp < 1e12 ? rawExp * 1000 : rawExp;
  } else if (rawExp) {
    const parsed = Date.parse(String(rawExp));
    if (Number.isFinite(parsed)) expiresAtMs = parsed;
  }

  const disabled = Boolean(src.disabled ?? src.revoked ?? false);
  const isExpired =
    src.isExpired !== undefined
      ? Boolean(src.isExpired)
      : expiresAtMs > 0 && nowMs > expiresAtMs;

  return {
    trialId,
    label,
    expiresAt: expiresAtMs || null,
    isExpired,
    disabled,
    createdAt: src.createdAt ?? src.created_at ?? null,
  };
}

/**
 * トライアル全イベントと発行済みトライアルURL配列から、
 * 全体KPI・URL別内訳・機能別ランキング・匿名利用者タイムラインを集計する。
 */
export function aggregateTrialInsights({
  events = [],
  trialLinks = [],
  nowMs = Date.now(),
} = {}) {
  const refNowMs = Number.isFinite(Number(nowMs)) ? Number(nowMs) : Date.now();
  const todayKey = toJstDateKey(refNowMs);

  // 1. 発行済みリンクの辞書化
  const linkMetaMap = new Map();
  if (Array.isArray(trialLinks)) {
    for (const rawLink of trialLinks) {
      const meta = normalizeTrialLinkMeta(rawLink, refNowMs);
      if (meta) {
        linkMetaMap.set(meta.trialId, meta);
      }
    }
  }

  // 2. イベントの正規化＆昇順ソート（古い→新しい）
  const normalizedEvents = (Array.isArray(events) ? events : [])
    .filter((e) => e && typeof e === "object")
    .map((e) => {
      const ev = normalizeTelemetryEvent(e);
      const tsMs = Date.parse(ev.createdAt);
      return {
        ...ev,
        _ms: Number.isFinite(tsMs) ? tsMs : refNowMs,
      };
    })
    .sort((a, b) => a._ms - b._ms);

  // 3. (visitorHash, trialId) ごとに url_click が1件も無い既存訪問者の初回起動を補完クリック判定
  const hasExplicitClickByPair = new Set();
  for (const ev of normalizedEvents) {
    if (ev.action === "url_click") {
      hasExplicitClickByPair.add(`${ev.visitorHash}::${ev.trialId}`);
    }
  }
  const fallbackCountedPair = new Set();

  // 集計バケット
  let totalUrlClicks = 0;
  let todayUrlClicks = 0;
  let totalGenerations = 0;
  let todayGenerations = 0;
  let totalCostJpy = 0;

  const allVisitorsSet = new Set();
  const todayVisitorsSet = new Set();
  const activeNowVisitorsSet = new Set();
  const activatedVisitorsSet = new Set();

  const perLinkBuckets = new Map();
  const ensureLinkBucket = (trialId, fallbackLabel = "") => {
    let bucket = perLinkBuckets.get(trialId);
    if (!bucket) {
      const meta = linkMetaMap.get(trialId);
      bucket = {
        trialId,
        label:
          meta?.label ||
          fallbackLabel ||
          (trialId === "common_trial" ? "共通トライアル" : trialId),
        urlClicks: 0,
        todayClicks: 0,
        visitorsSet: new Set(),
        activeNowSet: new Set(),
        totalGenerations: 0,
        totalCostJpy: 0,
        featureCounts: new Map(),
        lastAccessMs: 0,
        lastAccessAt: null,
        expiresAt: meta?.expiresAt ?? null,
        isExpired: Boolean(meta?.isExpired),
        disabled: Boolean(meta?.disabled),
      };
      perLinkBuckets.set(trialId, bucket);
    } else if (fallbackLabel && bucket.label === bucket.trialId) {
      bucket.label = fallbackLabel;
    }
    return bucket;
  };

  // 発行済みリンクはアクセス0件でも一覧に出すため事前作成
  for (const meta of linkMetaMap.values()) {
    ensureLinkBucket(meta.trialId, meta.label);
  }

  const featureMap = new Map(); // featureKey -> { key, action, label, count, usersSet }
  const visitorMap = new Map(); // visitorHash -> visitor aggregate

  for (const ev of normalizedEvents) {
    const dayKey = toJstDateKey(ev._ms);
    const isToday = dayKey === todayKey;
    const isRecent15m =
      refNowMs - ev._ms <= ACTIVE_WINDOW_MS && ev._ms <= refNowMs + 60_000;
    const isGen = isGenerationAction(ev.action);
    const pairKey = `${ev.visitorHash}::${ev.trialId}`;

    let countsAsUrlClick = ev.action === "url_click";
    if (!countsAsUrlClick && !hasExplicitClickByPair.has(pairKey) && !fallbackCountedPair.has(pairKey)) {
      countsAsUrlClick = true;
      fallbackCountedPair.add(pairKey);
    }

    allVisitorsSet.add(ev.visitorHash);
    if (isToday) todayVisitorsSet.add(ev.visitorHash);
    if (isRecent15m) activeNowVisitorsSet.add(ev.visitorHash);
    if (isGen) {
      activatedVisitorsSet.add(ev.visitorHash);
      totalGenerations += 1;
      if (isToday) todayGenerations += 1;
    }
    if (countsAsUrlClick) {
      totalUrlClicks += 1;
      if (isToday) todayUrlClicks += 1;
    }
    totalCostJpy += ev.costJpy;

    // URL別バケット更新
    const linkBucket = ensureLinkBucket(ev.trialId, ev.trialLabel);
    linkBucket.visitorsSet.add(ev.visitorHash);
    if (isRecent15m) linkBucket.activeNowSet.add(ev.visitorHash);
    if (countsAsUrlClick) {
      linkBucket.urlClicks += 1;
      if (isToday) linkBucket.todayClicks += 1;
    }
    if (isGen) {
      linkBucket.totalGenerations += 1;
    }
    linkBucket.totalCostJpy += ev.costJpy;
    if (ev._ms >= linkBucket.lastAccessMs) {
      linkBucket.lastAccessMs = ev._ms;
      linkBucket.lastAccessAt = ev.createdAt;
    }

    const actionLabel = formatTelemetryActionLabel(ev.action, ev.detail);

    // 機能別ランキング集計（url_click / app_boot 以外の能動アクションを対象）
    if (ev.action !== "url_click" && ev.action !== "app_boot") {
      const featKey =
        ev.action === "view_switch"
          ? `view_switch:${String(ev.detail || "studio").toLowerCase()}`
          : ev.action;

      let featEntry = featureMap.get(featKey);
      if (!featEntry) {
        featEntry = {
          key: featKey,
          action: ev.action,
          label: actionLabel,
          count: 0,
          usersSet: new Set(),
        };
        featureMap.set(featKey, featEntry);
      }
      featEntry.count += 1;
      featEntry.usersSet.add(ev.visitorHash);

      // リンク別のよく使われた機能（AI生成や課金閲覧を優先しつつ記録）
      const prevCnt = linkBucket.featureCounts.get(actionLabel) || 0;
      linkBucket.featureCounts.set(actionLabel, prevCnt + 1);
    }

    // 訪問者バケット更新
    let vis = visitorMap.get(ev.visitorHash);
    if (!vis) {
      vis = {
        visitorHash: ev.visitorHash,
        device: ev.device || "Other",
        trialId: ev.trialId,
        trialLabel: linkBucket.label,
        clickCount: 0,
        generationCount: 0,
        totalCostJpy: 0,
        firstSeenMs: ev._ms,
        firstSeenAt: ev.createdAt,
        lastSeenMs: ev._ms,
        lastSeenAt: ev.createdAt,
        isOnlineNow: false,
        allActions: [],
      };
      visitorMap.set(ev.visitorHash, vis);
    }

    if (ev.device && ev.device !== "Other") {
      vis.device = ev.device;
    }
    vis.trialId = ev.trialId;
    vis.trialLabel = linkBucket.label;
    if (countsAsUrlClick) vis.clickCount += 1;
    if (isGen) vis.generationCount += 1;
    vis.totalCostJpy += ev.costJpy;
    if (ev._ms < vis.firstSeenMs) {
      vis.firstSeenMs = ev._ms;
      vis.firstSeenAt = ev.createdAt;
    }
    if (ev._ms >= vis.lastSeenMs) {
      vis.lastSeenMs = ev._ms;
      vis.lastSeenAt = ev.createdAt;
    }
    if (isRecent15m) {
      vis.isOnlineNow = true;
    }

    // 連続する全く同じ view_switch / app_boot のノイズ重複を抑えて見やすい行動履歴にする
    const prevAction = vis.allActions[vis.allActions.length - 1];
    const isDuplicatePassive =
      prevAction &&
      !isGen &&
      ev.action !== "url_click" &&
      ev.action !== "billing_checkout" &&
      prevAction.action === ev.action &&
      prevAction.label === actionLabel &&
      ev._ms - prevAction._ms < 60_000;

    if (!isDuplicatePassive) {
      const displayDetail =
        ev.action === "view_switch" || ev.action === "billing_view"
          ? ""
          : ev.detail;
      vis.allActions.push({
        at: ev.createdAt,
        action: ev.action,
        label: actionLabel,
        detail: displayDetail,
        _ms: ev._ms,
      });
    }
  }

  // 固定匿名番号の採番（初回アクセス順で User #1, User #2... を不変割り当て）
  const visitorsChronological = [...visitorMap.values()].sort(
    (a, b) => a.firstSeenMs - b.firstSeenMs
  );
  visitorsChronological.forEach((vis, index) => {
    vis.userNumber = index + 1;
    vis.userLabel = `User #${index + 1}`;
  });

  // 最新アクセス順で上位50名を整形
  const visitors = visitorsChronological
    .sort((a, b) => b.lastSeenMs - a.lastSeenMs)
    .slice(0, 50)
    .map((vis) => ({
      userLabel: vis.userLabel,
      anonLabel: vis.userLabel,
      visitorHash: vis.visitorHash,
      device: vis.device || "Other",
      trialId: vis.trialId,
      trialLabel: vis.trialLabel,
      clickCount: Math.max(1, vis.clickCount),
      generationCount: vis.generationCount,
      totalCostJpy: Math.round(vis.totalCostJpy * 100) / 100,
      firstSeenAt: vis.firstSeenAt,
      lastSeenAt: vis.lastSeenAt,
      isOnlineNow: vis.isOnlineNow,
      recentActions: vis.allActions
        .slice(-12)
        .reverse()
        .map(({ at, action, label, detail }) => ({
          at,
          action,
          label,
          detail,
        })),
    }));

  const perLink = [...perLinkBuckets.values()]
    .sort((a, b) => b.lastAccessMs - a.lastAccessMs || b.urlClicks - a.urlClicks)
    .map((b) => {
      const topFeatures = [...b.featureCounts.entries()]
        .sort((x, y) => y[1] - x[1])
        .slice(0, 3)
        .map(([label, count]) => ({ label, count }));
      return {
        trialId: b.trialId,
        label: b.label,
        urlClicks: b.urlClicks,
        todayClicks: b.todayClicks,
        uniqueUsers: b.visitorsSet.size,
        activeNow: b.activeNowSet.size,
        totalGenerations: b.totalGenerations,
        totalCostJpy: Math.round(b.totalCostJpy * 100) / 100,
        topFeatures,
        lastAccessAt: b.lastAccessAt,
        expiresAt: b.expiresAt,
        isExpired: b.isExpired,
        disabled: b.disabled,
      };
    });

  const featureBreakdown = [...featureMap.values()]
    .map((f) => ({
      key: f.key,
      action: f.action,
      label: f.label,
      count: f.count,
      uniqueUsers: f.usersSet.size,
    }))
    .sort((a, b) => b.count - a.count || b.uniqueUsers - a.uniqueUsers);

  const uniqueVisitors = allVisitorsSet.size;
  const activatedVisitors = activatedVisitorsSet.size;
  const activationRatePct =
    uniqueVisitors > 0 ? Math.round((activatedVisitors / uniqueVisitors) * 1000) / 10 : 0;

  return {
    overview: {
      totalUrlClicks,
      todayUrlClicks,
      uniqueVisitors,
      todayUniqueVisitors: todayVisitorsSet.size,
      activeNowVisitors: activeNowVisitorsSet.size,
      activatedVisitors,
      activationRatePct,
      totalGenerations,
      todayGenerations,
      totalCostJpy: Math.round(totalCostJpy * 100) / 100,
      generatedAt: new Date(refNowMs).toISOString(),
    },
    perLink,
    featureBreakdown,
    visitors,
  };
}

function escapeHtml(raw = "") {
  return String(raw ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatJstDateTime(isoStr) {
  if (!isoStr) return "未アクセス";
  const ms = Date.parse(String(isoStr));
  if (!Number.isFinite(ms)) return "未アクセス";
  const jst = new Date(ms + JST_OFFSET_MS);
  const mm = String(jst.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(jst.getUTCDate()).padStart(2, "0");
  const hh = String(jst.getUTCHours()).padStart(2, "0");
  const mi = String(jst.getUTCMinutes()).padStart(2, "0");
  return `${mm}/${dd} ${hh}:${mi}`;
}

function formatRelativeJa(isoStr, nowMs = Date.now()) {
  if (!isoStr) return "未アクセス";
  const ms = Date.parse(String(isoStr));
  if (!Number.isFinite(ms)) return "未アクセス";
  const diffSec = Math.max(0, Math.floor((nowMs - ms) / 1000));
  if (diffSec < 45) return "たった今";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}分前`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}時間前`;
  return `${Math.floor(diffHr / 24)}日前`;
}

/**
 * 管理者専用スタンドアロンHTMLレポート（/api/admin/trial-report 用・漆黒×猩猩緋×金箔デザイン・30秒自動更新トグル付）
 */
export function renderStandaloneTrialReportHtml(insights = {}) {
  const ins = insights && typeof insights === "object" ? insights : {};
  const ov = ins.overview || {};
  const perLink = Array.isArray(ins.perLink) ? ins.perLink : [];
  const features = Array.isArray(ins.featureBreakdown) ? ins.featureBreakdown : [];
  const visitors = Array.isArray(ins.visitors) ? ins.visitors : [];
  const refNowMs = ov.generatedAt ? Date.parse(ov.generatedAt) || Date.now() : Date.now();

  const activeNow = Number(ov.activeNowVisitors) || 0;
  const totalClicks = Number(ov.totalUrlClicks) || 0;
  const todayClicks = Number(ov.todayUrlClicks) || 0;
  const uniqueUsers = Number(ov.uniqueVisitors) || 0;
  const todayUnique = Number(ov.todayUniqueVisitors) || 0;
  const totalGens = Number(ov.totalGenerations) || 0;
  const actUsers = Number(ov.activatedVisitors) || 0;
  const actPct = Number(ov.activationRatePct) || 0;

  const maxFeat = Math.max(1, ...features.map((f) => Number(f.count) || 0));

  const linkRows = perLink.length
    ? perLink
        .map((lk) => {
          const badge = lk.disabled
            ? `<span class="pill pill-muted">停止中</span>`
            : lk.isExpired
              ? `<span class="pill pill-crimson">期限切れ</span>`
              : `<span class="pill pill-jade">稼働中</span>`;
          const topFeat = Array.isArray(lk.topFeatures) && lk.topFeatures.length
            ? lk.topFeatures
                .map((f) => `${f.label}(${f.count})`)
                .join(" · ")
            : "-";
          return `<tr>
            <td><div class="row-title">${badge}<strong>${escapeHtml(lk.label || lk.trialId)}</strong></div></td>
            <td class="num"><strong>${Number(lk.urlClicks || 0).toLocaleString()}</strong>回 <small>今日 ${Number(lk.todayClicks || 0)}</small></td>
            <td class="num"><strong>${Number(lk.uniqueUsers || 0).toLocaleString()}</strong>人 ${
              Number(lk.activeNow) > 0
                ? `<span class="pill pill-jade">今 ${Number(lk.activeNow)}人</span>`
                : ""
            }</td>
            <td class="num"><strong>${Number(lk.totalGenerations || 0).toLocaleString()}</strong>回 <small>¥${Number(lk.totalCostJpy || 0).toFixed(1)}</small></td>
            <td class="muted">${escapeHtml(topFeat)}</td>
            <td class="muted num">${escapeHtml(formatRelativeJa(lk.lastAccessAt, refNowMs))} <small>(${escapeHtml(formatJstDateTime(lk.lastAccessAt))})</small></td>
          </tr>`;
        })
        .join("")
    : `<tr><td colspan="6" class="empty">まだトライアルURLへのアクセス記録はありません。</td></tr>`;

  const featRows = features.length
    ? features
        .slice(0, 12)
        .map((f) => {
          const cnt = Number(f.count) || 0;
          const usr = Number(f.uniqueUsers) || 0;
          const widthPct = Math.max(4, Math.min(100, Math.round((cnt / maxFeat) * 100)));
          return `<div class="bar-item">
            <div class="bar-head">
              <span>${escapeHtml(f.label || f.action)}</span>
              <span class="num"><strong>${cnt.toLocaleString()}</strong>回 / ${usr.toLocaleString()}人</span>
            </div>
            <div class="bar-track"><div class="bar-fill" style="width:${widthPct}%"></div></div>
          </div>`;
        })
        .join("")
    : `<div class="empty">機能別の操作履歴がまだありません。</div>`;

  const visitorCards = visitors.length
    ? visitors
        .map((v) => {
          const trail = Array.isArray(v.recentActions) && v.recentActions.length
            ? v.recentActions
                .slice(0, 10)
                .map((a) => (a.detail ? `${a.label} (${a.detail})` : a.label))
                .join(" ← ")
            : "URL到達";
          return `<div class="vis-card ${v.isOnlineNow ? "online" : ""}">
            <div class="vis-top">
              <div class="vis-id">
                <span class="dot ${v.isOnlineNow ? "on" : ""}"></span>
                <strong>${escapeHtml(v.userLabel || "User")}</strong>
                <code class="hash">#${escapeHtml(String(v.visitorHash || "").slice(0, 6))}</code>
                <span class="pill">${escapeHtml(v.device || "Other")}</span>
                <span class="pill pill-gold">${escapeHtml(v.trialLabel || "共通")}</span>
              </div>
              <div class="vis-stats num">
                ${escapeHtml(formatRelativeJa(v.lastSeenAt, refNowMs))} · 到達 <strong>${Number(v.clickCount || 1)}</strong>回 · 生成 <strong>${Number(v.generationCount || 0)}</strong>回
              </div>
            </div>
            <div class="vis-trail">${escapeHtml(trail)}</div>
          </div>`;
        })
        .join("")
    : `<div class="empty">まだ訪問者の行動データはありません。</div>`;

  return `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <title>執筆本陣 — トライアル稼働ライブレポート（管理者専用）</title>
  <style>
    :root {
      --bg: #09090c;
      --panel: #121218;
      --panel-2: #181820;
      --border: rgba(212, 175, 55, 0.2);
      --crimson: #d93829;
      --crimson-soft: rgba(217, 56, 41, 0.16);
      --gold: #d4af37;
      --gold-soft: rgba(212, 175, 55, 0.14);
      --jade: #10b981;
      --jade-soft: rgba(16, 185, 129, 0.16);
      --text: #f5f3ef;
      --muted: #9e9a93;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 20px 16px 48px;
      background: radial-gradient(circle at top right, rgba(143, 29, 29, 0.22), transparent 45%), var(--bg);
      color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, "Hiragino Sans", "Noto Sans JP", sans-serif;
      line-height: 1.5;
    }
    .wrap { max-width: 1180px; margin: 0 auto; }
    header {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      padding-bottom: 16px;
      margin-bottom: 20px;
      border-bottom: 1px solid var(--border);
    }
    h1 { margin: 0; font-size: 20px; letter-spacing: 0.02em; display: flex; align-items: center; gap: 10px; }
    .sub { color: var(--muted); font-size: 12.5px; margin-top: 4px; }
    .controls { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    button, .btn-link {
      background: var(--panel-2);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 7px 12px;
      font-size: 12.5px;
      cursor: pointer;
      text-decoration: none;
      transition: transform 0.12s ease, border-color 0.15s ease;
    }
    button:active, .btn-link:active { transform: scale(0.98); }
    button.active { border-color: var(--gold); background: var(--gold-soft); color: var(--gold); }
    .kpis {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 12px;
      margin-bottom: 20px;
    }
    .kpi {
      background: linear-gradient(160deg, var(--panel), #0e0e13);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 15px 16px;
    }
    .kpi.live { border-color: rgba(16, 185, 129, 0.5); box-shadow: 0 0 24px rgba(16, 185, 129, 0.08); }
    .kpi-label { color: var(--muted); font-size: 12px; display: flex; align-items: center; gap: 6px; }
    .kpi-val { font-size: 28px; font-weight: 700; margin: 6px 0 2px; font-variant-numeric: tabular-nums; }
    .kpi-sub { color: var(--muted); font-size: 12px; }
    .card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 16px;
      margin-bottom: 18px;
    }
    .card h2 { margin: 0 0 12px; font-size: 15px; color: var(--gold); }
    .grid-2 {
      display: grid;
      grid-template-columns: 1fr 1.35fr;
      gap: 16px;
    }
    @media (max-width: 860px) {
      .grid-2 { grid-template-columns: 1fr; }
    }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; min-width: 640px; }
    th, td { text-align: left; padding: 9px 10px; border-bottom: 1px solid rgba(255,255,255,0.06); }
    th { color: var(--muted); font-weight: 600; font-size: 11.5px; }
    .num { font-variant-numeric: tabular-nums; }
    small { color: var(--muted); font-size: 11px; }
    .muted { color: var(--muted); }
    .pill {
      display: inline-flex;
      align-items: center;
      padding: 2px 7px;
      border-radius: 999px;
      font-size: 11px;
      background: rgba(255,255,255,0.08);
      color: var(--text);
    }
    .pill-jade { background: var(--jade-soft); color: #34d399; }
    .pill-crimson { background: var(--crimson-soft); color: #f87171; }
    .pill-gold { background: var(--gold-soft); color: var(--gold); }
    .pill-muted { background: rgba(255,255,255,0.05); color: var(--muted); }
    .row-title { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
    .dot { width: 8px; height: 8px; border-radius: 50%; background: #555; display: inline-block; }
    .dot.on { background: var(--jade); box-shadow: 0 0 8px var(--jade); }
    .bar-item { margin-bottom: 10px; }
    .bar-head { display: flex; justify-content: space-between; font-size: 12.5px; margin-bottom: 4px; }
    .bar-track { height: 7px; background: rgba(255,255,255,0.06); border-radius: 999px; overflow: hidden; }
    .bar-fill { height: 100%; background: linear-gradient(90deg, var(--crimson), var(--gold)); border-radius: 999px; }
    .vis-card {
      background: var(--panel-2);
      border: 1px solid rgba(255,255,255,0.06);
      border-radius: 10px;
      padding: 10px 12px;
      margin-bottom: 9px;
    }
    .vis-card.online { border-color: rgba(16, 185, 129, 0.4); }
    .vis-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 5px; }
    .vis-id { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; font-size: 13px; }
    .vis-stats { font-size: 11.5px; color: var(--muted); }
    .vis-trail { font-size: 12.5px; color: #e2dfd9; word-break: break-word; }
    code.hash { font-size: 11px; color: var(--muted); background: rgba(0,0,0,0.3); padding: 1px 5px; border-radius: 4px; }
    .empty { color: var(--muted); text-align: center; padding: 18px 8px; font-size: 13px; }
    @media (prefers-reduced-motion: reduce) {
      * { transition: none !important; }
    }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div>
        <h1>
          <span>執筆本陣 トライアル稼働ライブモニター</span>
          <span class="pill pill-gold">管理者専用・完全非公開</span>
        </h1>
        <div class="sub">最終集計: ${escapeHtml(formatJstDateTime(ov.generatedAt))} JST（利用者側には一切表示されません）</div>
      </div>
      <div class="controls">
        <button id="toggleAutoRefresh" type="button" class="active">30秒自動更新: ON (<span id="countdown">30</span>s)</button>
        <button id="btnReloadNow" type="button">今すぐ更新</button>
        <a class="btn-link" href="/?view=settings">本陣の設定画面へ戻る</a>
      </div>
    </header>

    <section class="kpis">
      <div class="kpi ${activeNow > 0 ? "live" : ""}">
        <div class="kpi-label"><span class="dot ${activeNow > 0 ? "on" : ""}"></span>現在オンライン（直近15分）</div>
        <div class="kpi-val">${activeNow.toLocaleString()}人</div>
        <div class="kpi-sub">今まさに画面を開いて操作中の人数</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">URL踏まれた回数（総クリック）</div>
        <div class="kpi-val">${totalClicks.toLocaleString()}回</div>
        <div class="kpi-sub">JST本日: ${todayClicks.toLocaleString()}回</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">ユニーク利用人数</div>
        <div class="kpi-val">${uniqueUsers.toLocaleString()}人</div>
        <div class="kpi-sub">JST本日: ${todayUnique.toLocaleString()}人</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">AI生成実行数（稼働率）</div>
        <div class="kpi-val">${totalGens.toLocaleString()}回 <span style="font-size:16px;color:var(--gold);">(${actPct}%)</span></div>
        <div class="kpi-sub">1回以上生成した人数: ${actUsers.toLocaleString()}人</div>
      </div>
    </section>

    <section class="card">
      <h2>発行済みトライアルURL別の到達・稼働内訳</h2>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>トライアルURL</th>
              <th>URLクリック数</th>
              <th>ユニーク人数</th>
              <th>AI生成数 / 概算費</th>
              <th>よく使われている機能</th>
              <th>最終アクセス</th>
            </tr>
          </thead>
          <tbody>${linkRows}</tbody>
        </table>
      </div>
    </section>

    <div class="grid-2">
      <section class="card">
        <h2>機能別の利用内訳</h2>
        ${featRows}
      </section>
      <section class="card">
        <h2>利用者別のリアルタイム行動履歴（最新50名・最新←過去）</h2>
        ${visitorCards}
      </section>
    </div>
  </div>

  <script>
    (function () {
      const STORAGE_KEY = "honjin_admin_trial_autorefresh";
      const btnToggle = document.getElementById("toggleAutoRefresh");
      const btnReload = document.getElementById("btnReloadNow");
      const cdEl = document.getElementById("countdown");
      let enabled = localStorage.getItem(STORAGE_KEY) !== "0";
      let remain = 30;

      function syncUi() {
        if (!btnToggle) return;
        btnToggle.classList.toggle("active", enabled);
        btnToggle.innerHTML = enabled
          ? '30秒自動更新: ON (<span id="countdown">' + remain + "</span>s)"
          : "30秒自動更新: OFF";
      }

      syncUi();

      if (btnToggle) {
        btnToggle.addEventListener("click", function () {
          enabled = !enabled;
          localStorage.setItem(STORAGE_KEY, enabled ? "1" : "0");
          remain = 30;
          syncUi();
        });
      }
      if (btnReload) {
        btnReload.addEventListener("click", function () {
          window.location.reload();
        });
      }

      setInterval(function () {
        if (!enabled) return;
        remain -= 1;
        if (remain <= 0) {
          window.location.reload();
          return;
        }
        const span = document.getElementById("countdown");
        if (span) span.textContent = String(remain);
      }, 1000);
    })();
  </script>
</body>
</html>`;
}
