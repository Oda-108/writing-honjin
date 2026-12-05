// 執筆本陣 Content Script on https://x.com/*
// ※絶対ルール遵守：送信ボタン（tweetButton / dmComposerSendButton）の自動クリックは一切行いません。

function detectLoggedInHandle() {
  // 左サイドバーのアカウント切替ボタンまたはプロフィールリンクから現在ログイン中の @ID を検出
  const switcher = document.querySelector('[data-testid="SideNav_AccountSwitcher_Button"]');
  if (switcher) {
    const m = /@([A-Za-z0-9_]{1,15})/.exec(switcher.innerText || "");
    if (m) return `@${m[1]}`;
  }
  const profileLink = document.querySelector('a[data-testid="AppTabBar_Profile_Link"]');
  if (profileLink) {
    const href = profileLink.getAttribute("href") || "";
    const m = /^\/([A-Za-z0-9_]{1,15})$/.exec(href);
    if (m) return `@${m[1]}`;
  }
  return "";
}

function extractTweetFromArticle(art) {
  const socialCtx = (art.querySelector('[data-testid="socialContext"]')?.innerText || "").trim();
  const isPureRepost = /リポスト|Reposted/i.test(socialCtx) && !/固定|Pinned/i.test(socialCtx);
  if (isPureRepost) return null;

  const textEl = art.querySelector('[data-testid="tweetText"]');
  const timeEl = art.querySelector("time");
  const linkEl = timeEl ? timeEl.closest("a") : null;
  const summaryOrText = textEl ? textEl.innerText.trim() : "";
  if (!summaryOrText) return null;

  const metricsBar = art.querySelector('[role="group"]');
  const ariaLabel = metricsBar?.getAttribute("aria-label") || "";
  const timeStr = timeEl ? timeEl.innerText.trim() : "";
  const pinTag = /固定|Pinned/i.test(socialCtx) ? "[固定] " : "";

  return {
    summaryOrText: summaryOrText.slice(0, 600),
    dateOrContext: `${pinTag}${timeStr}${ariaLabel ? ` (${ariaLabel.slice(0, 60)})` : ""}`.trim(),
    url: linkEl ? linkEl.href.split("?")[0] : "",
  };
}

async function scrapeCurrentXPage(targetLimit = 20) {
  const limit = Math.max(5, Math.min(25, Number(targetLimit) || 20));
  const url = location.href;
  const pathMatch = /^\/([A-Za-z0-9_]{1,15})(?:\/|$)/.exec(location.pathname);
  const reserved = new Set(["home", "explore", "notifications", "messages", "i", "compose", "search", "settings"]);
  const handleFromUrl = pathMatch && !reserved.has(pathMatch[1].toLowerCase()) ? `@${pathMatch[1]}` : "";

  const userNameEl = document.querySelector('[data-testid="UserName"]');
  let displayName = "";
  let handle = handleFromUrl;
  if (userNameEl) {
    const lines = (userNameEl.innerText || "").split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    if (lines[0]) displayName = lines[0];
    const hLine = lines.find((l) => l.startsWith("@"));
    if (hLine) handle = hLine.split(/\s+/)[0];
  }

  const bioEl = document.querySelector('[data-testid="UserDescription"]');
  const bioSummary = bioEl ? bioEl.innerText.trim() : "";

  const locEl = document.querySelector('[data-testid="UserLocation"]');
  const urlEl = document.querySelector('[data-testid="UserUrl"]');
  const monetizationClues = [locEl?.innerText, urlEl?.innerText].filter(Boolean).join(" / ");

  const startScrollY = window.scrollY;
  const collected = new Map();

  const harvestVisible = () => {
    for (const art of document.querySelectorAll('article[data-testid="tweet"]')) {
      const item = extractTweetFromArticle(art);
      if (!item) continue;
      const key = item.url || item.summaryOrText.slice(0, 120);
      if (!collected.has(key)) {
        collected.set(key, item);
      }
      if (collected.size >= limit) break;
    }
  };

  harvestVisible();
  // 直近20件に満たない場合はタイムラインを少しずつ自動スクロールして最大20件まで収集する
  for (let step = 0; step < 6 && collected.size < limit; step += 1) {
    window.scrollBy({ top: Math.max(650, Math.round(window.innerHeight * 0.85)), behavior: "instant" });
    await new Promise((r) => setTimeout(r, 280));
    harvestVisible();
  }
  if (window.scrollY !== startScrollY) {
    window.scrollTo({ top: startScrollY, behavior: "instant" });
  }

  const recentPosts = [...collected.values()].slice(0, limit);

  return {
    source: "chrome-sidepanel-dom",
    url,
    loggedInHandle: detectLoggedInHandle(),
    handle,
    displayName,
    bioSummary,
    monetizationClues,
    recentPosts,
  };
}

function insertTextIntoActiveComposer(text, kind = "post") {
  const selectors =
    kind === "dm"
      ? [
          '[data-testid="dmComposerTextInput"]',
          'div[role="textbox"][data-testid="dmComposerTextInput"]',
          'div[contenteditable="true"][role="textbox"]',
        ]
      : [
          '[data-testid="tweetTextarea_0"]',
          'div[role="textbox"][data-testid^="tweetTextarea"]',
          'div[contenteditable="true"][role="textbox"]',
        ];

  let box = null;
  for (const sel of selectors) {
    const found = document.querySelector(sel);
    if (found) {
      box = found;
      break;
    }
  }

  if (!box) {
    return {
      ok: false,
      needsOpenComposer: true,
      error:
        kind === "dm"
          ? "左のX画面でDM入力欄が開いていません（封筒アイコンを押してDM画面を開いてください。本文はコピー済みなので⌘Vでも貼れます）。"
          : "左のX画面で投稿入力欄が見つかりませんでした（左下の「ポストする」を押すか、そのまま⌘Vで貼り付けてください）。",
    };
  }

  box.focus();
  // Draft.js / Lexical 系エディタに認識されるよう execCommand("insertText") を優先使用
  const inserted = document.execCommand("insertText", false, text);
  if (!inserted) {
    const dt = new DataTransfer();
    dt.setData("text/plain", text);
    box.dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true }));
  }
  return { ok: true, loggedInHandle: detectLoggedInHandle() };
}

function scrapeCurrentPostForQuote() {
  const currentUrl = location.href;
  const art = document.querySelector('article[data-testid="tweet"]');
  if (!art) {
    const isStatus = /\/status\/\d+/.test(currentUrl);
    return {
      ok: isStatus,
      url: isStatus ? currentUrl.split("?")[0] : "",
      handle: "",
      text: "",
      error: isStatus ? "" : "左のX画面で引用したいポスト（またはタイムライン）を表示してください。",
    };
  }

  let statusUrl = /\/status\/\d+/.test(currentUrl) ? currentUrl.split("?")[0] : "";
  const timeEl = art.querySelector("time");
  const linkEl = timeEl ? timeEl.closest("a") : null;
  if (!statusUrl && linkEl?.href && /\/status\/\d+/.test(linkEl.href)) {
    statusUrl = linkEl.href.split("?")[0];
  }

  let handle = "";
  const userLink = art.querySelector('[data-testid="User-Name"] a[href^="/"]');
  const hrefMatch = /^\/([A-Za-z0-9_]{1,15})(?:\/|$)/.exec(userLink?.getAttribute("href") || "");
  if (hrefMatch) {
    handle = `@${hrefMatch[1]}`;
  } else {
    const urlMatch = /(?:x\.com|twitter\.com)\/([A-Za-z0-9_]{1,15})\/status\/\d+/i.exec(statusUrl);
    if (urlMatch && urlMatch[1].toLowerCase() !== "i") {
      handle = `@${urlMatch[1]}`;
    }
  }

  const textEl = art.querySelector('[data-testid="tweetText"]');
  const text = textEl ? textEl.innerText.trim() : "";

  return {
    ok: Boolean(statusUrl || text),
    url: statusUrl,
    handle,
    text,
    error: !statusUrl && !text ? "ポストのURL・本文を読み取れませんでした。対象のポスト詳細ページを開いてみてください。" : "",
  };
}

async function scrapeFeedForReplyQueue(limit = 15) {
  const maxItems = Math.max(3, Math.min(20, Number(limit) || 15));
  const myHandle = detectLoggedInHandle().toLowerCase();
  const collected = new Map();
  const startScrollY = window.scrollY;

  const harvest = () => {
    for (const art of document.querySelectorAll('article[data-testid="tweet"]')) {
      const socialCtx = (art.querySelector('[data-testid="socialContext"]')?.innerText || "").trim();
      if (/リポスト|Reposted/i.test(socialCtx)) continue;
      const adBadge = art.innerText && /\bAd\b|プロモーション/.test(art.innerText.slice(-40));
      if (adBadge) continue;

      const timeEl = art.querySelector("time");
      const linkEl = timeEl ? timeEl.closest("a") : null;
      const statusUrl = linkEl?.href && /\/status\/\d+/.test(linkEl.href) ? linkEl.href.split("?")[0] : "";
      const idMatch = /\/status\/(\d+)/.exec(statusUrl);
      const tweetId = idMatch ? idMatch[1] : "";
      if (!tweetId || collected.has(tweetId)) continue;

      const userNameEl = art.querySelector('[data-testid="User-Name"]');
      const userLink = userNameEl?.querySelector('a[href^="/"]');
      const hMatch = /^\/([A-Za-z0-9_]{1,15})(?:\/|$)/.exec(userLink?.getAttribute("href") || "");
      const handle = hMatch ? `@${hMatch[1]}` : "";
      if (myHandle && handle.toLowerCase() === myHandle) continue;

      const authorName = (userNameEl?.innerText || "").split(/\r?\n/)[0]?.trim() || "";
      const textEl = art.querySelector('[data-testid="tweetText"]');
      const text = textEl ? textEl.innerText.trim() : "";
      if (text.length < 8) continue;

      collected.set(tweetId, {
        id: `rc_${tweetId}`,
        tweetId,
        handle,
        authorName,
        url: statusUrl,
        text: text.slice(0, 650),
        dateOrContext: timeEl ? timeEl.innerText.trim() : "左X画面から読取",
        source: "chrome_tl_free",
      });
      if (collected.size >= maxItems) break;
    }
  };

  harvest();
  for (let step = 0; step < 5 && collected.size < maxItems; step += 1) {
    window.scrollBy({ top: Math.max(680, Math.round(window.innerHeight * 0.85)), behavior: "instant" });
    await new Promise((r) => setTimeout(r, 260));
    harvest();
  }
  if (window.scrollY !== startScrollY) {
    window.scrollTo({ top: startScrollY, behavior: "instant" });
  }

  return {
    ok: collected.size > 0,
    loggedInHandle: detectLoggedInHandle(),
    items: [...collected.values()].slice(0, maxItems),
    error: collected.size > 0 ? "" : "左のX画面からリプ対象のポストを取得できませんでした。タイムラインやリストを開いてお試しください。",
  };
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.action === "GET_STATUS") {
    sendResponse({
      ok: true,
      loggedInHandle: detectLoggedInHandle(),
      currentUrl: location.href,
    });
    return false;
  }
  if (msg?.action === "SCRAPE_PROFILE") {
    scrapeCurrentXPage(msg.postLimit || 20)
      .then((profile) => sendResponse({ ok: true, profile }))
      .catch((err) => sendResponse({ ok: false, error: err?.message || "読取エラー" }));
    return true;
  }
  if (msg?.action === "SCRAPE_QUOTE_POST") {
    sendResponse(scrapeCurrentPostForQuote());
    return false;
  }
  if (msg?.action === "SCRAPE_REPLY_FEED") {
    scrapeFeedForReplyQueue(msg.limit || 15)
      .then((res) => sendResponse(res))
      .catch((err) => sendResponse({ ok: false, error: err?.message || "TL読取エラー" }));
    return true;
  }
  if (msg?.action === "INJECT_TEXT") {
    sendResponse(insertTextIntoActiveComposer(String(msg.text || ""), msg.kind || "post"));
    return false;
  }
  return false;
});
