const frame = document.getElementById("honjinFrame");
const envSelect = document.getElementById("envSelect");
const xHandleBadge = document.getElementById("xHandleBadge");
const btnScrapeNow = document.getElementById("btnScrapeNow");
const btnReloadFrame = document.getElementById("btnReloadFrame");

chrome.storage?.local.get(["honjinUrl"], (res) => {
  if (res?.honjinUrl) {
    envSelect.value = res.honjinUrl;
    frame.src = res.honjinUrl;
  }
});

envSelect.addEventListener("change", () => {
  const url = envSelect.value;
  chrome.storage?.local.set({ honjinUrl: url });
  frame.src = url;
});

async function pollXStatus() {
  try {
    const resp = await chrome.runtime.sendMessage({ target: "X_TAB", action: "GET_STATUS" });
    const handle = resp?.loggedInHandle || "";
    xHandleBadge.textContent = handle ? `左𝕏: ${handle}` : "左でx.comを開くと連動";
    frame.contentWindow?.postMessage(
      {
        type: "HONJIN_EXT_STATUS",
        loggedInHandle: handle,
        currentUrl: resp?.currentUrl || "",
      },
      "*"
    );
  } catch {
    xHandleBadge.textContent = "x.com未検出";
  }
}

async function scrapeAndSendToFrame() {
  const resp = await chrome.runtime.sendMessage({ target: "X_TAB", action: "SCRAPE_PROFILE" });
  if (!resp?.ok || !resp.profile) {
    alert(resp?.error || "左側のタブで分析したい相手のXプロフィール（x.com/...）を開いてください。");
    return;
  }
  frame.contentWindow?.postMessage(
    {
      type: "HONJIN_EXT_SCRAPED_PROFILE",
      profile: resp.profile,
    },
    "*"
  );
}

btnScrapeNow.addEventListener("click", scrapeAndSendToFrame);
btnReloadFrame?.addEventListener("click", () => {
  const base = envSelect.value || "https://writing-honjin.dearestdesign02-inc.workers.dev";
  frame.src = `${base}${base.includes("?") ? "&" : "?"}_r=${Date.now()}`;
});

window.addEventListener("message", async (event) => {
  const data = event.data || {};
  if (data.type === "HONJIN_EXT_PING") {
    pollXStatus();
  } else if (data.type === "HONJIN_EXT_REQUEST_SCRAPE") {
    scrapeAndSendToFrame();
  } else if (data.type === "HONJIN_EXT_REQUEST_QUOTE_POST") {
    const resp = await chrome.runtime.sendMessage({ target: "X_TAB", action: "SCRAPE_QUOTE_POST" });
    frame.contentWindow?.postMessage(
      {
        type: "HONJIN_EXT_SCRAPED_QUOTE_POST",
        ...(resp || { ok: false, error: "左のXタブから取得できませんでした" }),
      },
      "*"
    );
  } else if (data.type === "HONJIN_EXT_OPEN_AND_SCRAPE_LIST" && data.url) {
    await chrome.runtime.sendMessage({
      target: "X_TAB",
      action: "OPEN_X_URL",
      url: data.url,
    });
    // Xリスト描画完了を待ってから自動でタイムラインを吸い上げ
    setTimeout(async () => {
      const resp = await chrome.runtime.sendMessage({
        target: "X_TAB",
        action: "SCRAPE_REPLY_FEED",
        limit: data.limit || 15,
      });
      frame.contentWindow?.postMessage(
        {
          type: "HONJIN_EXT_SCRAPED_REPLY_FEED",
          ...(resp || { ok: false, error: "リストを開きました。描画後に「左の𝕏画面から0円収集」を押してください。" }),
        },
        "*"
      );
    }, 3400);
  } else if (data.type === "HONJIN_EXT_REQUEST_REPLY_FEED") {
    const resp = await chrome.runtime.sendMessage({
      target: "X_TAB",
      action: "SCRAPE_REPLY_FEED",
      limit: data.limit || 15,
    });
    frame.contentWindow?.postMessage(
      {
        type: "HONJIN_EXT_SCRAPED_REPLY_FEED",
        ...(resp || { ok: false, error: "左のXタブからタイムラインを取得できませんでした" }),
      },
      "*"
    );
  } else if (data.type === "HONJIN_EXT_INJECT_TEXT") {
    if (data.kind === "dm" && data.recipientHandle) {
      await chrome.runtime.sendMessage({
        target: "X_TAB",
        action: "OPEN_AND_INJECT_DM",
        recipientHandle: data.recipientHandle,
      });
    }
    const resp = await chrome.runtime.sendMessage({
      target: "X_TAB",
      action: "INJECT_TEXT",
      kind: data.kind || "post",
      text: data.text || "",
    });
    frame.contentWindow?.postMessage(
      {
        type: "HONJIN_EXT_INJECT_RESULT",
        ...resp,
      },
      "*"
    );
  }
});

frame.addEventListener("load", () => {
  setTimeout(pollXStatus, 500);
});
setInterval(pollXStatus, 4000);
