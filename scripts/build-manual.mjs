#!/usr/bin/env node

import http from "node:http";
import { execFile, spawn } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { copyFile, mkdir, mkdtemp, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { renderManualPrintableHtml } from "../lib/manual-content.mjs";
import { APP_RELEASE } from "../lib/release-info.mjs";
import { buildGroupMemberDailyReport, getJstDateKey } from "../lib/group-knowledge-core.mjs";

const execFileAsync = promisify(execFile);
const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const VAULT_ROOT = resolve(ROOT, "../../..");
const PUBLIC_DIR = join(ROOT, "public");
const PUBLIC_PDF = join(ROOT, "public", "manual.pdf");
const ROOT_PDF = join(ROOT, "執筆本陣_操作マニュアル.pdf");
const VAULT_OUTPUT_DIR = join(VAULT_ROOT, "04_アウトプット");
const VAULT_OUTPUT_PDF = join(VAULT_OUTPUT_DIR, "執筆本陣_初心者向け完全操作ガイド_リアル画面解説付き.pdf");

const BROWSER_CANDIDATES = [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
];

const browserBin = BROWSER_CANDIDATES.find((p) => existsSync(p));
if (!browserBin) {
  throw new Error("PDF生成用のブラウザ（Google Chrome / Edge / Brave）が見つかりませんでした。");
}

const today = getJstDateKey();
const nowIso = new Date().toISOString();

const svg916Sample = `<svg xmlns="http://www.w3.org/2000/svg" width="540" height="960" viewBox="0 0 540 960">
  <rect width="540" height="960" fill="#18181b"/>
  <rect x="34" y="34" width="472" height="892" rx="18" fill="none" stroke="#d97706" stroke-width="4"/>
  <text x="270" y="170" fill="#fde68a" font-size="30" font-weight="bold" text-anchor="middle">9:16 X縦型サムネイル</text>
  <text x="270" y="420" fill="#ffffff" font-size="52" font-weight="bold" text-anchor="middle">YESと言わせる</text>
  <text x="270" y="505" fill="#ef4444" font-size="56" font-weight="bold" text-anchor="middle">だけでは売れない</text>
  <text x="270" y="830" fill="#d4d4d8" font-size="25" text-anchor="middle">高単価に繋がるDM・リプ設計</text>
</svg>`;
const sampleThumbUrl = `data:image/svg+xml;base64,${Buffer.from(svg916Sample).toString("base64")}`;

const mockMemberReport = buildGroupMemberDailyReport({
  group: { id: "grp_demo", name: "DD執筆チーム", inviteCode: "HJ8K-3P9Q" },
  requesterOwner: "u_me",
  targetDate: today,
  daysLimit: 14,
  members: [
    { ownerToken: "u_me", displayName: "山田（リーダー）", role: "owner", joinedAt: "2026-11-01T00:00:00Z" },
    { ownerToken: "u_m2", displayName: "そうた", role: "member", joinedAt: "2026-11-03T00:00:00Z" },
    { ownerToken: "u_m3", displayName: "TAKESI", role: "member", joinedAt: "2026-11-05T00:00:00Z" },
  ],
  posts: [
    { id: "p1", ownerToken: "u_me", subType: "短文ポスト", content: "X運用で一番もったいないのは、1行目を挨拶から始めること。", createdAt: nowIso },
    { id: "p2", ownerToken: "u_m2", subType: "引用リポスト", content: "伸びるアカウントほど裏で過去作の骨格を資産化している。", createdAt: nowIso },
  ],
  generations: [
    { id: "g1", ownerToken: "u_me", mode: "article", theme: "高単価販売に繋がるDM・リプ設計", createdAt: nowIso },
    { id: "g2", ownerToken: "u_m3", mode: "post", theme: "AI臭を消す具体場面の書き方", createdAt: nowIso },
  ],
  sharedPatterns: [
    { id: "sp1", ownerToken: "u_m2", groupId: "grp_demo", firstLine: "残酷な事実を言う。作業量だけでは勝てない", createdAt: nowIso },
  ],
  revisions: [
    { id: "r1", ownerToken: "u_m3", groupId: "grp_demo", title: "1行目の曖昧な語尾を断言へ修正", createdAt: nowIso },
  ],
  knowledgeAssets: [
    { id: "ka1", scopeType: "group", scopeId: "grp_demo", ownerToken: "u_me", kind: "expression", text: "新しい事務作業になってる", createdAt: nowIso },
  ],
  dailyLogs: [
    { ownerToken: "u_me", dateKey: today, museMorning: 30, museNoon: 30, museNight: 10, note: "午前中に骨格登録と記事1本完了" },
    { ownerToken: "u_m2", dateKey: today, museMorning: 30, museNoon: 20, museNight: 0 },
  ],
});

const mockKbItems = [
  {
    id: "vkb_1",
    relPath: "バズポスト/2026-12-02_UI改善スレッド解剖.md",
    title: "触って気持ちいいUIの秘密9選スレッド",
    type: "バズポスト",
    status: "verified",
    sourceUrl: "https://x.com/kaijucode/status/2127458524167094280",
    author: "@kaijucode",
    platform: "X",
    views: 19204,
    likes: 485,
    bookmarks: 538,
    saveRate: 2.8,
    collectedAt: today,
    tags: ["UI設計", "保存狙い", "実演解説"],
    rawSource: "触って気持ちいいUIには理由がある。\n\n1. ピルから詳細カードへの弾性展開\n2. ヒートマップから内訳へのモーフィング",
    verbalization: "- **趣旨（方向性）**: 抽象論ではなく実画面の動きと番号リストで保存価値を即座に伝えている\n- **型（構成・リズム）**: 1行目で結論断言→番号付き短文実例→保存誘導のシンプルな構造\n- **効いた表現**: 「触って気持ちいいUIには理由がある」",
    porting: "- 自社ツールのビフォーアフター比較ポストにそのまま構造転用できる",
  },
  {
    id: "vkb_2",
    relPath: "型・考え方/2026-12-02_1行目断言と落差反転の型.md",
    title: "1行目断言×落差反転×余白締めの短文型",
    type: "型・考え方",
    status: "verified",
    sourceUrl: "",
    author: "@sample_writer",
    platform: "X",
    views: 0,
    likes: 0,
    bookmarks: 0,
    saveRate: 0,
    collectedAt: today,
    tags: ["短文の型", "1行目断言", "AI臭除去"],
    rawSource: "ChatGPTに毎回ゼロから指示を打っている時点で、それは効率化ではなく新しい事務作業。",
    verbalization: "- **趣旨（方向性）**: 良かれと思って毎日やっている手作業を1行目で反転させる\n- **型（構成・リズム）**: 断言→空行→具体動作の対比→余韻の1行締め",
    porting: "- どのジャンルでも導入1行目のフックとして使える",
  },
];

async function captureManualScreenshots() {
  const mime = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".svg": "image/svg+xml",
  };

  const server = http.createServer((req, res) => {
    const u = new URL(req.url, "http://127.0.0.1");
    if (u.pathname === "/api/bootstrap") {
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(
        JSON.stringify({
          config: {
            isAdmin: true,
            serverGeminiFallback: true,
            geminiKeyHint: "...8F2A",
            geminiConfigured: true,
            geminiModel: "gemini-3.5-flash-lite",
            release: { version: APP_RELEASE.version, buildId: APP_RELEASE.buildId },
          },
          auth: { loggedIn: true, user: { name: "山田（メイン垢）", email: "user@example.com" } },
          knowledge: { routes: [], techniqueModules: [], lexiconCategories: [], micCases: [] },
          data: {
            characters: [
              { id: "c1", name: "メイン発信アカ", handle: "@my_main_account", firstPerson: "俺", tone: "端的に断言する" },
              { id: "c2", name: "サブ専門アカ", handle: "@my_sub_account", firstPerson: "私", tone: "丁寧で論理的" },
            ],
            posts: [],
            generations: [
              {
                id: "gen_post_demo",
                mode: "post",
                subType: "短文ポスト",
                characterId: "c1",
                characterName: "メイン発信アカ",
                createdAt: nowIso,
                usedVaultKnowledge: [{ id: "vkb_2", title: "1行目断言×落差反転×余白締めの短文型", type: "型・考え方", role: "型" }],
                result: {
                  hooks: [
                    "AIに毎回ゼロから指示を打つのは、時短ではなく新しい事務作業だ。",
                    "プロンプトを毎回考えているうちは、まだAIに使われている。",
                  ],
                  drafts: [
                    {
                      patternTitle: "1行目断言×落差型",
                      content:
                        "ChatGPTに毎回ゼロから指示を打っている時点で、それは効率化ではなく新しい事務作業だ。\n\n本当に速い現場はプロンプトを毎回考えない。\n伸びた1行目と手直し履歴を1つの箱に溜めて、今日のネタだけ差し替える。\n\n毎回ゼロから書いているうちは、まだAIに使われている。",
                    },
                    {
                      patternTitle: "対比リスト型",
                      content: "発信が続く人と止まる人の差はシンプル。\n\n× 毎回白紙からひねり出す\n◯ 伸びた骨格に自分の言葉を入れる",
                    },
                    {
                      patternTitle: "現場エピソード型",
                      content: "制作時間が30分から3分に縮んだ一番の理由は、AIを変えたからじゃない。自分の過去作を1箇所に繋いだから。",
                    },
                  ],
                },
              },
            ],
            revisions: [{ id: "rev1", characterId: "c1", memoType: "執筆ルール", title: "1行目断言", after: "冒頭で言い切る" }],
            sharedPatterns: [
              { id: "pat1", targetType: "post", firstLine: "残酷な事実を言う。作業量だけでは勝てない", samplePost: "残酷な事実を言う..." },
            ],
            knowledgeAssets: [],
            dmLeads: [
              {
                id: "lead_1",
                handle: "@target_founder",
                displayName: "佐藤｜BtoBマーケ支援",
                senderCharacterId: "c1",
                senderCharacterName: "メイン発信アカ",
                priorityRank: "S",
                status: "uncontacted",
                personaSummary: "BtoBリード獲得とSNS運用代行を展開。直近は採用と制作工数の逼迫について発信。",
                buyingTriggers: ["少人数チームでの運用工数削減", "属人化しない記事・投稿制作体制"],
                topHookPosts: ["「毎月30本の投稿と記事を回すだけで現場がパンクしかけている」という直近ポスト"],
                bestAngle: "制作工数を1/5にする仕組み化の事例共有から自然に対話へ入る",
                messages: {
                  publicReplyToWarmUp: "現場がパンクしかける感覚、すごく分かります。毎回ゼロから組むのをやめて型を1箇所に溜めるだけでも体感が一気に変わりますよね。",
                  communityInviteDm: "佐藤さん、いつもBtoB運用のリアルな発信を拝見しています！...",
                  salesPitchDm: "制作工数を減らしつつ成約導線を整える具体的な事例をお渡しできればと思いご連絡しました...",
                  followUpDm: "先日の件、もし現在ちょうど運用体制の見直し中でしたら15分だけ情報交換しませんか？",
                  closingOfferDm: "本日お話しした体制構築プランの詳細をまとめました。来週からすぐ稼働可能です。",
                },
                updatedAt: nowIso,
              },
            ],
            activeGroupId: "grp_demo",
            groups: [
              {
                id: "grp_demo",
                name: "DD執筆チーム",
                inviteCode: "HJ8K-3P9Q",
                myRole: "owner",
                memberCount: 3,
                members: [
                  { displayName: "山田（リーダー）", role: "owner", isSelf: true },
                  { displayName: "そうた", role: "member", isSelf: false },
                  { displayName: "TAKESI", role: "member", isSelf: false },
                ],
              },
            ],
            vaultKbConfig: {
              rootPath: "/Users/od/2nd-Brain/03_知識ベース/執筆本陣ナレッジ",
              totalCount: 2,
              verifiedCount: 2,
              draftCount: 0,
              localFsAvailable: true,
            },
            dailySummary: {
              dateKey: today,
              posts: { count: 1, target: 3 },
              quotes: { count: 1, target: 3 },
              articles: { count: 1, target: 1 },
              muse: { morning: 30, noon: 20, night: 0, total: 50, totalTarget: 90 },
            },
          },
        })
      );
    }

    if (u.pathname === "/api/vault-kb") {
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(
        JSON.stringify({
          config: {
            rootPath: "/Users/od/2nd-Brain/03_知識ベース/執筆本陣ナレッジ",
            totalCount: 2,
            verifiedCount: 2,
            draftCount: 0,
            localFsAvailable: true,
          },
          allTags: [{ tag: "UI設計", count: 1 }, { tag: "保存狙い", count: 1 }, { tag: "1行目断言", count: 1 }],
          items: mockKbItems,
        })
      );
    }
    if (u.pathname.startsWith("/api/vault-kb/")) {
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ item: mockKbItems[0] }));
    }
    if (u.pathname.startsWith("/api/groups/") && u.pathname.endsWith("/member-daily")) {
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify(mockMemberReport));
    }
    if (u.pathname.startsWith("/api/")) {
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: true, days: [], links: [], items: [] }));
    }

    const fp = join(PUBLIC_DIR, u.pathname === "/" ? "index.html" : u.pathname);
    if (existsSync(fp) && statSync(fp).isFile()) {
      res.writeHead(200, { "Content-Type": mime[extname(fp)] || "application/octet-stream" });
      return res.end(readFileSync(fp));
    }
    res.writeHead(404);
    res.end();
  });

  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const port = server.address().port;
  const userDataDir = await mkdtemp(join(tmpdir(), "honjin-manual-shots-"));

  const proc = spawn(browserBin, [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--no-first-run",
    "--no-default-browser-check",
    `--user-data-dir=${userDataDir}`,
    "--remote-debugging-port=0",
    "about:blank",
  ]);

  const shots = {};
  try {
    const wsUrl = await new Promise((resolve, reject) => {
      const to = setTimeout(() => reject(new Error("Chrome DevTools timeout")), 15000);
      proc.stderr.on("data", (chunk) => {
        const m = String(chunk).match(/DevTools listening on (ws:\/\/[^\s]+)/);
        if (m) {
          clearTimeout(to);
          resolve(m[1]);
        }
      });
    });

    const targets = await (await fetch(wsUrl.replace("ws://", "http://").replace(/\/devtools\/browser\/.*/, "/json"))).json();
    const pageWs = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
    await new Promise((r) => pageWs.addEventListener("open", r));

    let seq = 0;
    const cdp = (method, params = {}) =>
      new Promise((resolve) => {
        const id = ++seq;
        const handler = (ev) => {
          const msg = JSON.parse(ev.data);
          if (msg.id === id) {
            pageWs.removeEventListener("message", handler);
            resolve(msg.result);
          }
        };
        pageWs.addEventListener("message", handler);
        pageWs.send(JSON.stringify({ id, method, params }));
      });

    await cdp("Page.enable");
    await cdp("Runtime.enable");
    await cdp("Emulation.setDeviceMetricsOverride", {
      width: 1380,
      height: 1060,
      deviceScaleFactor: 2,
      mobile: false,
    });
    await cdp("Page.navigate", { url: `http://127.0.0.1:${port}/` });
    await new Promise((r) => setTimeout(r, 1100));

    // ピクセル精密な赤枠＋番号コールアウト描画ヘルパーをブラウザ内に注入
    await cdp("Runtime.evaluate", {
      expression: `
        window.__setManualCallouts = function(items) {
          document.getElementById("__manualOverlay")?.remove();
          const root = document.createElement("div");
          root.id = "__manualOverlay";
          root.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:999999;";
          document.body.appendChild(root);

          items.forEach((it) => {
            const el = typeof it.sel === "string" ? document.querySelector(it.sel) : null;
            if (!el) return;
            const r = el.getBoundingClientRect();
            if (r.width <= 0 || r.height <= 0) return;

            const pad = it.pad ?? 4;
            const box = document.createElement("div");
            box.style.cssText = [
              "position:fixed",
              "left:" + Math.max(2, r.left - pad) + "px",
              "top:" + Math.max(2, r.top - pad) + "px",
              "width:" + Math.min(window.innerWidth - 4, r.width + pad * 2) + "px",
              "height:" + (r.height + pad * 2) + "px",
              "border:3px solid #dc2626",
              "border-radius:10px",
              "box-shadow:0 0 0 4px rgba(220,38,38,0.20), 0 4px 14px rgba(220,38,38,0.22)",
              "background:rgba(220,38,38,0.03)",
            ].join(";");
            root.appendChild(box);

            const pill = document.createElement("div");
            pill.style.cssText = [
              "position:fixed",
              "display:inline-flex",
              "align-items:center",
              "gap:6px",
              "padding:4px 10px 4px 5px",
              "border-radius:999px",
              "background:#dc2626",
              "color:#ffffff",
              "font-family:'Hiragino Sans','Noto Sans JP',sans-serif",
              "font-size:12.5px",
              "font-weight:800",
              "line-height:1.2",
              "white-space:nowrap",
              "box-shadow:0 4px 12px rgba(0,0,0,0.28)",
              "border:2px solid #ffffff",
            ].join(";");
            pill.innerHTML = '<span style="width:20px;height:20px;border-radius:50%;background:#fff;color:#dc2626;display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:900;">' + it.num + '</span><span>' + it.label + '</span>';
            root.appendChild(pill);

            const pw = pill.offsetWidth || 150;
            const ph = pill.offsetHeight || 28;
            let left = r.left + (it.dx || 0);
            let top = it.pos === "bottom" ? r.bottom + pad + 6 : it.pos === "inside-top" ? r.top + 8 : r.top - ph - pad - 5;
            if (it.align === "right") left = r.right - pw + (it.dx || 0);
            if (top < 6) top = r.bottom + pad + 6;
            if (top + ph > window.innerHeight - 6) top = Math.max(6, r.top - ph - 6);
            left = Math.max(6, Math.min(window.innerWidth - pw - 6, left));
            pill.style.left = Math.round(left) + "px";
            pill.style.top = Math.round(top) + "px";
          });
        };
      `,
    });

    const snap = async (key, setupJs, callouts) => {
      if (setupJs) {
        await cdp("Runtime.evaluate", { expression: setupJs });
        await new Promise((r) => setTimeout(r, 280));
      }
      await cdp("Runtime.evaluate", {
        expression: `window.__setManualCallouts(${JSON.stringify(callouts)});`,
      });
      await new Promise((r) => setTimeout(r, 120));
      const shot = await cdp("Page.captureScreenshot", { format: "jpeg", quality: 86 });
      shots[key] = `data:image/jpeg;base64,${shot.data}`;
      await cdp("Runtime.evaluate", {
        expression: `document.getElementById("__manualOverlay")?.remove();`,
      });
    };

    // 1. overview: 全体マップ
    await snap("overview", `window.scrollTo(0,0);`, [
      { num: 1, sel: ".main-nav", label: "5つのメイン切替タブ", pos: "bottom" },
      { num: 2, sel: "#personaSwitcher", label: "発信キャラ切替", pos: "top", dx: 120 },
      { num: 3, sel: "#btnOpenSettings", label: "初回APIキー設定", pos: "bottom", align: "right" },
      { num: 4, sel: ".mode-switch", label: "4つの作成モード", pos: "bottom" },
      { num: 5, sel: "#btnGenerate", label: "ここを押して一括作成", pos: "top" },
    ]);

    // 2. setup_api: API設定モーダルを開いた画面
    await snap(
      "setup_api",
      `
        document.getElementById("btnOpenSettings")?.click();
        document.getElementById("inputGeminiKey").value = "AIzaSyDummyExampleKey123456789";
        document.getElementById("btnSaveSettings")?.scrollIntoView({ block: "nearest" });
      `,
      [
        { num: 1, sel: "#btnOpenSettings", label: "最初に右上「AI接続済/API設定」を押す", pos: "bottom", align: "right" },
        { num: 2, sel: "#inputGeminiKey", label: "Gemini APIキーを貼り付ける", pos: "top" },
        { num: 3, sel: "#btnSaveSettings", label: "「設定を保存」を押せば準備完了", pos: "top", align: "right" },
      ]
    );
    await cdp("Runtime.evaluate", {
      expression: `document.getElementById("settingsModal")?.classList.add("hidden");`,
    });

    // 3. post_create: ポスト作成＆音声そのまま文字化
    await snap(
      "post_create",
      `
        document.querySelector(".mode-btn[data-mode='post']")?.click();
        document.getElementById("postDraft").value = "毎回ゼロからAIに長文指示を打つのは新しい事務作業。過去作と手直しメモを1つの箱に繋げば3分で終わる。";
        window.scrollTo(0, 0);
      `,
      [
        { num: 1, sel: "#studioSubType", label: "種類（短文/長文/スレッド）と本数を選ぶ", pos: "top" },
        { num: 2, sel: ".btn-verbatim-voice[data-voice-target='postDraft']", label: "声で喋ってそのまま文字化（手入力もOK）", pos: "bottom" },
        { num: 3, sel: "#studioAntiModeBox", label: "切り口スタンスを選ぶ", pos: "top" },
        { num: 4, sel: "#btnGenerate", label: "「3本まとめて作成する」を押す", pos: "top" },
      ]
    );

    // 4. edit_rewrite_post: 右ペイン編集・部分AI再生成・学習メモ・X投稿
    await snap(
      "edit_rewrite_post",
      `
        document.getElementById("selectionRewritePanel")?.classList.remove("hidden");
        document.getElementById("selRewriteTargetSnippet").textContent = "「毎回ゼロから書いているうちは、まだAIに使われている。」";
        document.getElementById("selRewriteCandidates").classList.remove("hidden");
        document.getElementById("selRewriteCandidates").innerHTML =
          '<button class="sel-rw-cand-btn" type="button"><div class="sel-rw-cand-top"><span>強い断言</span><span>クリックでこの部分だけ差し替え</span></div><div class="sel-rw-cand-text">毎回ゼロから指示を打っている時点で、主導権はまだAI側にある。</div></button>';
        window.scrollTo(0, 0);
      `,
      [
        { num: 1, sel: "#draftVariantTabs", label: "1〜3本目のタブを見比べる", pos: "top" },
        { num: 2, sel: "#btnOpenSelectionRewrite", label: "選んだ箇所だけ3案AI再生成", pos: "top" },
        { num: 3, sel: "#btnSaveRevision", label: "手直しを学習メモに保存", pos: "top", align: "right" },
        { num: 4, sel: "#btnStudioPostToX", label: "誤爆チェックしてXへセット", pos: "bottom", align: "right" },
      ]
    );
    await cdp("Runtime.evaluate", {
      expression: `document.getElementById("selectionRewritePanel")?.classList.add("hidden");`,
    });

    // 5. quote_rp: 引用RP作成
    await snap(
      "quote_rp",
      `
        document.querySelector(".mode-btn[data-mode='quote']")?.click();
        document.getElementById("quoteSourceUrl").value = "https://x.com/kaijucode/status/2127458524167094280";
        document.getElementById("quoteMyTake").value = "UIだけでなく発信もまったく同じ。毎回ゼロから考えず気持ちよく回る型を先に作る方が圧倒的に速い。";
        window.scrollTo(0, 0);
      `,
      [
        { num: 1, sel: ".mode-btn[data-mode='quote']", label: "「引用RP」を押す", pos: "top" },
        { num: 2, sel: "#quoteSourceUrl", label: "相手のXポストURLを貼って「取得」", pos: "bottom" },
        { num: 3, sel: "#quoteMyTake", label: "自分の主張を入力（音声文字化も可）", pos: "top" },
        { num: 4, sel: "#btnGenerate", label: "作成を押す → 引用付きでX投稿へ", pos: "top" },
      ]
    );

    // 6. remodel_thread: バズ変換＋スレッド個数調節
    await snap(
      "remodel_thread",
      `
        document.querySelector(".mode-btn[data-mode='remodel']")?.click();
        document.getElementById("remodelSourceUrl").value = "https://x.com/oda_nobunaga10/status/1900000000000";
        const tBox = document.getElementById("remodelThreadBox");
        if (tBox) {
          tBox.classList.remove("hidden");
          document.getElementById("remodelThreadMetaLabel").textContent = "@sample 親投稿＋本人スレッド 全3件（2件を使用中）";
          document.getElementById("remodelThreadCountInput").value = "2";
          document.getElementById("remodelThreadItemsList").innerHTML =
            '<div style="padding:7px 9px;border:1px solid var(--accent);border-radius:7px;margin-bottom:5px;font-size:12px;"><strong>✓ 親投稿 (1本目)</strong> 伸びる人はプロンプトを勉強しない。仕組みに記憶させる。</div>' +
            '<div style="padding:7px 9px;border:1px solid var(--accent);border-radius:7px;font-size:12px;"><strong>✓ 本人リプ欄 (2本目)</strong> 具体的な手順はたった3つ。①過去作を入れる ②手直しを残す ③ネタだけ変える。</div>';
        }
        document.getElementById("remodelTopic").value = "チーム全員で同じ執筆AIを使い、誰が書いても高品質な投稿を3分で出せるようにした話";
        window.scrollTo(0, 0);
      `,
      [
        { num: 1, sel: "#remodelSourceUrl", label: "真似したいURLを貼って「取得」", pos: "top" },
        { num: 2, sel: ".thread-count-ctrl", label: "何個目のリプまで使うか調節", pos: "top", align: "right" },
        { num: 3, sel: "#remodelTopic", label: "書きたい自分のネタ・文章を入力", pos: "top" },
        { num: 4, sel: "#btnGenerate", label: "型だけ借りて自分の言葉で作成", pos: "top" },
      ]
    );

    // 7A & 7B. article_916: 記事＋9:16サムネイル＋フォント指定
    await snap(
      "article_916",
      `
        document.querySelector(".mode-btn[data-mode='article']")?.click();
        document.getElementById("articleTopic").value = "人からYesと言わせるだけでは売れない。自分から「アカウントもったいないですよ」と送る営業ではなく、高単価販売へ自然につながるDM・リプ設計の具体手順。";
        document.getElementById("articleThumbnailRatio").value = "9:16";
        document.getElementById("articleFontPreset").value = "luxury_mincho";
        document.getElementById("articleFontCustom").value = "黒背景に白と金の太明朝";
        window.scrollTo(0, 0);
      `,
      [
        { num: 1, sel: "#articleTopicDropBox", label: "自分の生文章を入力・音声文字化（.mdドロップ可）", pos: "inside-top" },
        { num: 2, sel: ".thumb-font-spec-box", label: "9:16比率と文字フォントデザインを指定", pos: "top" },
        { num: 3, sel: "#btnGenerate", label: "記事＋図解案＋派生3本を一括作成", pos: "top" },
      ]
    );

    await snap(
      "article_916_sub",
      `
        const genArt = {
          id: "gen_art_manual",
          mode: "article",
          mediaType: "article",
          subType: "𝕏記事",
          characterId: "c1",
          characterName: "メイン発信アカ",
          createdAt: "${nowIso}",
          images: [{ id: "img_m1", slot: "IMAGE_1", role: "サムネイル", size: "9:16", fontPreset: "luxury_mincho", imageUrl: "${sampleThumbUrl}" }],
          result: {
            titles: ["人からYesと言わせるだけでは売れない。高単価に繋がるDM設計"],
            articleMarkdown: "# 人からYesと言わせるだけでは売れない\\n\\n自分から売り込むのではなく...",
            imagePrompts: [
              { slot: "IMAGE_1", role: "サムネイル", placement: "記事冒頭", size: "9:16", fontPreset: "luxury_mincho", prompt: "9:16縦型サムネイル" }
            ],
            derivativePosts: [{ purpose: "告知フック", content: "人からYesと言わせるだけでは売れない。" }]
          }
        };
        if (typeof displayGeneration === "function") displayGeneration(genArt);
        document.getElementById("storyboardCard")?.scrollIntoView({ block: "start" });
      `,
      [
        { num: 4, sel: ".shot-size", label: "カードごとにも比率・フォント変更可", pos: "top", align: "right" },
        { num: 5, sel: ".btn-gen-shot", label: "「画像を生成」で9:16サムネ完成", pos: "top", align: "right" },
      ]
    );

    // 8. vault_kb: DB > Obsidianナレッジ
    await snap(
      "vault_kb",
      `
        if (typeof switchMainView === "function") switchMainView("vault-kb");
        window.scrollTo(0, 0);
      `,
      [
        { num: 1, sel: "#tabBtnVaultKb", label: "「DB」→「Obsidianナレッジ」を開く", pos: "bottom" },
        { num: 2, sel: ".vkb-ingest-row", label: "XのURLを貼って「取得してAI下書き保存」", pos: "bottom" },
        { num: 3, sel: "#btnVerifySaveVkb", label: "内容を確認して「確定して有効化」", pos: "bottom", align: "right" },
        { num: 4, sel: "#btnUseVkbForStudio", label: "「この型を真似て書く」でスタジオへ", pos: "top" },
      ]
    );

    // 9. dm_launch: DM営業解剖
    await snap(
      "dm_launch",
      `
        if (typeof switchMainView === "function") switchMainView("dm");
        document.getElementById("dmTargetInput").value = "@target_founder";
        document.querySelector("#dmLeadList .dm-lead-card, #dmLeadList [data-id]")?.click();
        window.scrollTo(0, 0);
      `,
      [
        { num: 1, sel: ".nav-tab[data-view='dm']", label: "上部「DM」タブを開く", pos: "bottom" },
        { num: 2, sel: "#dmTargetInput", label: "相手の @ID を入力", pos: "bottom" },
        { num: 3, sel: "#btnAnalyzeDmTarget", label: "直近20投稿から分析＆5段階DM作成", pos: "bottom", align: "right" },
      ]
    );

    // 10. group_daily: 招待コード参加＆メンバー別1日の蓄積ボード
    await snap(
      "group_daily",
      `
        if (typeof switchMainView === "function") switchMainView("group");
        window.scrollTo(0, 180);
      `,
      [
        { num: 1, sel: "#inputJoinInviteCode", label: "招待コードと表示名を入れて「参加」", pos: "top" },
        { num: 2, sel: ".member-daily-row-card", label: "メンバーごとの1日の蓄積件数と中身を確認", pos: "top" },
        { num: 3, sel: ".member-daily-date-bar", label: "日付切替で過去の実績もすぐ確認", pos: "top", align: "right" },
      ]
    );

    pageWs.close();
  } finally {
    proc.kill();
    server.close();
    await rm(userDataDir, { recursive: true, force: true }).catch(() => {});
  }

  return shots;
}

const workDir = await mkdtemp(join(tmpdir(), "honjin-manual-pdf-"));
const htmlPath = join(workDir, "manual.html");

try {
  const screenshotsMap = await captureManualScreenshots();
  const html = renderManualPrintableHtml(APP_RELEASE, screenshotsMap);
  await writeFile(htmlPath, html, "utf8");

  await execFileAsync(
    browserBin,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-sandbox",
      "--no-pdf-header-footer",
      `--print-to-pdf=${PUBLIC_PDF}`,
      `file://${htmlPath}`,
    ],
    { timeout: 45_000 }
  );

  await copyFile(PUBLIC_PDF, ROOT_PDF);
  await mkdir(VAULT_OUTPUT_DIR, { recursive: true });
  await copyFile(PUBLIC_PDF, VAULT_OUTPUT_PDF);

  const st = await stat(PUBLIC_PDF);
  console.log(
    `Built Illustrated PDF manual: ${PUBLIC_PDF}, ${ROOT_PDF}, & ${VAULT_OUTPUT_PDF} (${Math.round(st.size / 1024)} KB, version=${APP_RELEASE.version})`
  );
} finally {
  await rm(workDir, { recursive: true, force: true }).catch(() => {});
}
