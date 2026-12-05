// 執筆本陣 Chrome Side Panel Service Worker
chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch(() => {});

async function getActiveXTab() {
  const tabs = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  const active = tabs.find((t) => /^https:\/\/(x|twitter)\.com\//i.test(t.url || ""));
  if (active) return active;
  const allX = await chrome.tabs.query({ url: ["https://x.com/*", "https://twitter.com/*"] });
  return allX[0] || null;
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  (async () => {
    try {
      if (msg?.target === "X_TAB") {
        const tab = await getActiveXTab();
        if (!tab?.id) {
          sendResponse({ ok: false, error: "左側のタブで x.com を開いてください。" });
          return;
        }

        if (msg.action === "OPEN_X_URL" && msg.url) {
          const targetUrl = String(msg.url).trim();
          if (/^https:\/\/(x|twitter)\.com\//i.test(targetUrl)) {
            await chrome.tabs.update(tab.id, { url: targetUrl, active: true });
            sendResponse({ ok: true, navigated: true, url: targetUrl });
            return;
          }
        }

        if (msg.action === "OPEN_AND_INJECT_DM" && msg.recipientHandle) {
          const clean = String(msg.recipientHandle).replace(/^@+/, "").trim();
          const targetUrl = `https://x.com/${clean}`;
          if (!String(tab.url || "").toLowerCase().includes(`x.com/${clean.toLowerCase()}`)) {
            await chrome.tabs.update(tab.id, { url: targetUrl, active: true });
            sendResponse({
              ok: true,
              navigated: true,
              message: `@${clean} のプロフィールを左画面に開きました。封筒（DM）ボタンを押して貼り付け（⌘V）または再セットしてください。`,
            });
            return;
          }
        }

        const resp = await chrome.tabs.sendMessage(tab.id, msg);
        sendResponse(resp || { ok: true });
        return;
      }
      sendResponse({ ok: false });
    } catch (err) {
      sendResponse({ ok: false, error: err?.message || "x.com タブとの通信に失敗しました（x.comを再読み込みしてください）。" });
    }
  })();
  return true;
});
