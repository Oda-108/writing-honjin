/* ===== 統一SVGアイコン辞書（絵文字ゼロ設計） ===== */
const UI_ICON_PATHS = {
  pen: `<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>`,
  calendar: `<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>`,
  send: `<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>`,
  database: `<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3"/>`,
  sliders: `<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>`,
  flame: `<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>`,
  quote: `<path d="M10 11H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6c0 2.67-1.33 4.67-4 6"/><path d="M19 11h-4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6c0 2.67-1.33 4.67-4 6"/>`,
  repeat: `<polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>`,
  fileText: `<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/>`,
  filePlus: `<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/>`,
  upload: `<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>`,
  download: `<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>`,
  copy: `<rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>`,
  check: `<polyline points="20 6 9 17 4 12"/>`,
  pin: `<line x1="12" y1="17" x2="12" y2="22"/><path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z"/>`,
  edit: `<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>`,
  trash: `<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/>`,
  broom: `<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/><path d="M5 3v4"/><path d="M3 5h4"/>`,
  sparkle: `<path d="m12 2.5 2.1 6.1 6.1 2.1-6.1 2.1L12 18.9l-2.1-6.1-6.1-2.1 6.1-2.1L12 2.5z"/><path d="M19 16v4"/><path d="M17 18h4"/>`,
  refresh: `<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>`,
  search: `<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>`,
  sort: `<path d="m3 16 4 4 4-4"/><path d="M7 20V4"/><path d="m21 8-4-4-4 4"/><path d="M17 4v16"/>`,
  plus: `<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>`,
  close: `<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>`,
  chevronUp: `<polyline points="18 15 12 9 6 15"/>`,
  chevronDown: `<polyline points="6 9 12 15 18 9"/>`,
  chevronLeft: `<polyline points="15 18 9 12 15 6"/>`,
  chevronRight: `<polyline points="9 18 15 12 9 6"/>`,
  panelLeft: `<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/>`,
  users: `<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>`,
  lock: `<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>`,
  user: `<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>`,
  key: `<path d="m21 2-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.78 7.78 5.5 5.5 0 0 1 7.78-7.78Zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3m-3.5 3.5L19 4"/>`,
  info: `<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>`,
  moon: `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>`,
  sun: `<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>`,
  mic: `<path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/>`,
  waveform: `<line x1="4" y1="10" x2="4" y2="14"/><line x1="8" y1="6" x2="8" y2="18"/><line x1="12" y1="3" x2="12" y2="21"/><line x1="16" y1="7" x2="16" y2="17"/><line x1="20" y1="10" x2="20" y2="14"/>`,
  paperclip: `<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>`,
  eye: `<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>`,
  history: `<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>`,
  target: `<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>`,
  book: `<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>`,
  brain: `<path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 4.44-2.04Z"/><path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-4.44-2.04Z"/>`,
  archive: `<polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/>`,
  bookmark: `<path d="m19 21-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>`,
  heart: `<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>`,
  heartFill: `<path fill="currentColor" d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>`,
  message: `<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>`,
  mail: `<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>`,
  bell: `<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>`,
  home: `<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>`,
  image: `<rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>`,
  link: `<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>`,
  bolt: `<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>`,
  play: `<polygon points="5 3 19 12 5 21 5 3"/>`,
  pause: `<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>`,
  shield: `<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>`,
  bot: `<rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/><line x1="8" y1="16" x2="8.01" y2="16"/><line x1="16" y1="16" x2="16.01" y2="16"/>`,
  undo: `<polyline points="9 14 4 9 9 4"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/>`,
  clock: `<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>`,
  globe: `<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>`,
  creditCard: `<rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>`,
  stopSquare: `<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>`,
  xLogo: `<path fill="currentColor" stroke="none" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>`,
};

function icoSvg(name, size = 15) {
  const path = UI_ICON_PATHS[name] || UI_ICON_PATHS.info;
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}

function ico(name, size = 15) {
  return `<span class="ui-ico">${icoSvg(name, size)}</span>`;
}

function hydrateUiIcons(root = document) {
  root.querySelectorAll("i.ui-ico[data-ico]").forEach((el) => {
    const key = el.dataset.ico;
    if (!key || el.dataset.icoRendered === key) return;
    el.dataset.icoRendered = key;
    const sz = Number(el.dataset.icoSize) || 15;
    el.innerHTML = icoSvg(key, sz);
  });
}

function initFloatingTooltips() {
  const tipEl = document.getElementById("uiFloatingTip");
  if (!tipEl || initFloatingTooltips._bound) return;
  initFloatingTooltips._bound = true;
  if (window.matchMedia && !window.matchMedia("(hover: hover)").matches) return;
  let activeTarget = null;

  const showFor = (target) => {
    const text = target?.getAttribute("data-tip");
    if (!text) return hideTip();
    activeTarget = target;
    tipEl.textContent = text;
    tipEl.classList.add("is-visible");
    const rect = target.getBoundingClientRect();
    const tw = tipEl.offsetWidth || 120;
    const th = tipEl.offsetHeight || 28;
    let left = rect.left + rect.width / 2 - tw / 2;
    left = Math.max(8, Math.min(window.innerWidth - tw - 8, left));
    let top = rect.top - th - 7;
    if (top < 8) {
      top = rect.bottom + 7;
    }
    tipEl.style.left = `${Math.round(left)}px`;
    tipEl.style.top = `${Math.round(top)}px`;
  };

  const hideTip = () => {
    activeTarget = null;
    tipEl.classList.remove("is-visible");
  };

  document.addEventListener("pointerover", (e) => {
    const t = e.target?.closest?.("[data-tip]");
    if (t) showFor(t);
    else if (activeTarget) hideTip();
  });
  document.addEventListener("pointerdown", hideTip);
  document.addEventListener("scroll", hideTip, true);
  document.addEventListener("focusin", (e) => {
    const t = e.target?.closest?.("[data-tip]");
    if (t) showFor(t);
  });
  document.addEventListener("focusout", hideTip);
}

const ROUTE_META = {
  attention: {
    label: "興味・認知",
    desc: "1行目で足を止めさせ、続きが気になる導入を作ります。",
  },
  pain_scene: {
    label: "悩み・共感",
    desc: "読者が困っているリアルな場面から書き出します。",
  },
  desire: {
    label: "欲しくなる理由",
    desc: "使ったあとにどう楽になるか・何が変わるかを具体的に描きます。",
  },
  save: {
    label: "保存される実用",
    desc: "あとで見返せる手順・比較・判断基準を入れます。",
  },
  consideration: {
    label: "迷い・不安の解消",
    desc: "相談や購入の前に引っかかる疑問に先回りして答えます。",
  },
  repeat_reply: {
    label: "リプ・会話を増やす",
    desc: "読者が一言で答えやすい問いかけを入れます。",
  },
  word_only: {
    label: "言葉だけ強める",
    desc: "元の構成は変えず、弱い表現だけを強い具体語に直します。",
  },
  launch: {
    label: "告知・企画誘導",
    desc: "企画や特典・案内への流れを自然に組み立てます。",
  },
  source_audit: {
    label: "事実・表現チェック",
    desc: "誇張や根拠不足がないか点検します。",
  },
};

const STUDIO_POST_SUBTYPES = ["短文ポスト", "長文ポスト", "スレッド", "教育ポスト", "特典・告知"];
const ALL_POST_SUBTYPES = ["短文ポスト", "長文ポスト", "引用リポスト", "スレッド", "教育ポスト", "特典・告知"];
const POST_SUBTYPES = ALL_POST_SUBTYPES;
const ARTICLE_SUBTYPES = ["𝕏記事", "note記事", "解説記事", "セールス・LP"];
const FUNNEL_SUBTYPES = ["オプチャ誘導5点セット", "一気通貫ファネル6段階", "オプチャ内配信＆成約4通"];
const FUNNEL_PACK_META = {
  openchat: {
    subType: "オプチャ誘導5点セット",
    btnLabel: "オプチャ誘導5点セットを作成する",
    loadingLabel: "オプチャ誘導5点セット（本投稿2案＋リプ欄誘導＋固定募集＋初回ノート）を作成しています...",
  },
  funnel_full: {
    subType: "一気通貫ファネル6段階",
    btnLabel: "ファネル6段階を一括作成する",
    loadingLabel: "一気通貫ファネル6段階（認知→教育→オプチャ誘導→リプ欄→部屋内配信→成約）を作成しています...",
  },
  nurture_offer: {
    subType: "オプチャ内配信＆成約4通",
    btnLabel: "配信＆成約4通を作成する",
    loadingLabel: "オプチャ内配信＆成約クロージング4通を作成しています...",
  },
};
const FUNNEL_SAMPLE_PRESETS = {
  openchat: {
    productOrTheme:
      "X運用×AI仕組み化で月100万〜300万の高単価導線を作る実践オープンチャット『織田軍・導線作戦室』（個別相談＆顧問案内へ接続）",
    targetPain:
      "毎日Xでポストを作ってもインプ止まりでリストが入らず、個別相談や高単価商品の成約につながらない個人事業主・経営者",
    benefitGiveaway:
      "表では出せない成約導線の実例解剖・反応が取れた1行目フック50選・週1回の公開アカウント添削ライブを無料配布",
    funnelToneAngle: "圧倒的物量・無料特典訴求",
    urgencyNote: "先行メンバー50名到達で一度募集ストップ",
  },
  funnel_full: {
    productOrTheme:
      "1日30分のAI執筆システム構築＆高単価ファネル実践オープンチャット『脱・AI労働スタジオ』（最終ゴール：個別導線診断・導入支援）",
    targetPain:
      "ChatGPTやClaudeに課金したのに毎回ゼロから指示を打ち続け、自分の言葉も消えて売上導線が組めていない発信者",
    benefitGiveaway:
      "勝ち骨格の自動蓄積シート・140字折り返しチェック表・認知から成約までの実例ロードマップ動画を無料公開",
    funnelToneAngle: "タブー・裏側公開で興味付け",
    urgencyNote: "今月の個別作戦会議は先着10枠のみ受付",
  },
  nurture_offer: {
    productOrTheme:
      "オプチャ参加者限定『X顧問＆一気通貫ファネル構築・個別作戦会議（60分）』への教育配信〜成約クロージング4通",
    targetPain:
      "ノウハウやテンプレートは集めたものの、自分の商品・単価にどう当てはめれば成約が出るか1人では判断できない状態",
    benefitGiveaway:
      "クライアント改善実例の裏側共有 ＋ 参加者限定の専用ファネル診断＆ロードマップ作成枠",
    funnelToneAngle: "現場密着・伴走スタンス",
    urgencyNote: "今週日曜23:59で募集フォーム閉鎖・残り4枠",
  },
};
const SEAL_COLORS = ["#b83b2b", "#1e4d7b", "#166534", "#6b3a7d", "#a16207", "#374151"];
const CLIENT_DEFAULT_BILLING_PLANS = {
  free: {
    id: "free",
    name: "Free / お試し",
    priceMonthlyJpy: 0,
    badge: "基本",
    stripePriceId: "",
    paymentLinkUrl: "",
    features: ["自分のAPIキー持ち込み執筆", "基本ポスト・リプ作成", "個人メモリ保存"],
  },
  pro: {
    id: "pro",
    name: "Pro 個人プラン",
    priceMonthlyJpy: 2980,
    badge: "人気 No.1",
    stripePriceId: "",
    paymentLinkUrl: "",
    features: [
      "全モード無制限（オプチャ誘導・ファネル・長文記事・図解）",
      "Gemini 4 Live 音声壁打ち＆70言語同時通訳",
      "4軸％診断・Sランク勝ち骨格ストック",
    ],
  },
  team: {
    id: "team",
    name: "Team 組織・顧問プラン",
    priceMonthlyJpy: 9800,
    badge: "チーム共有",
    stripePriceId: "",
    paymentLinkUrl: "",
    features: [
      "Proの全機能＋チーム全員のDB・勝ち骨格共有",
      "複数キャラ・クライアント運用＆𝕏リスト連携",
      "1monthローンチ＆DM営業管理",
    ],
  },
};

const state = {
  config: null,
  knowledge: null,
  manual: null,
  data: null,
  activeCharId: null,
  activeMode: "post", // post | quote | remodel | article | funnel
  funnelPackType: "openchat", // openchat | funnel_full | nurture_offer
  activeRouteId: "attention",
  batchCount: 3,
  threadCount: 5,
  selectedPatternIds: [],
  studioPreviewPatId: null,
  fullPreviewPatId: null,
  skeletonTabFilter: "all",
  studioSkeletonCollapsed: true,
  antiLevel: "off",
  activeDbSub: "skeletons",
  activeSettingsSub: "characters",
  buzzPanelFilter: "all",
  buzzPanelSize: "md",
  buzzPanelDefaultCollapsed: true,
  editingPatId: null,
  editingMemoId: null,
  remodelFetchedThread: [],
  remodelUseCount: 1,
  remodelAutoSwitchedThread: false,
  quoteFetchedThread: [],
  quoteUseCount: 1,
  undoBlankSnapshot: null,
  dailyCostDays: 14,
  dailyCostReport: null,
  adminTrialLinks: [],
  adminTrialInsights: null,
  bootReady: false,
  billingStatus: null,
  billingLoadedOnce: false,
  billingAdminDirty: false,
  selRewriteRange: null,
  selRewriteUndoValue: null,
  activeStudioAbort: null,
  studioAbortedByUser: false,
  activeRewriteAbort: null,
  rewriteAbortedByUser: false,
  activeCrossExpandAbort: null,
  crossExpandAbortedByUser: false,

  // 生成出力
  activeDraftIdx: 0,
  draftItems: [],
  lastGeneration: null,
  generatedImageMap: {},
  slotImageHistoryMap: {},
  slotActiveVersionIdx: {},
  globalRefImages: [],
  slotRefImageMap: {},
  articleLoadedFiles: [],

  // 音声
  audioDataUrl: null,
  audioFileName: "",
  mediaRecorder: null,
  audioChunks: [],
  speechRecognition: null,

  // 投稿・記事履歴整理
  postsMediaFilter: "all", // all | post | article | generations
  stockActiveId: null,
  stockPinnedId: null,

  // 学習メモ・辞書・キャラ
  memoScopeFilter: "all",
  dictType: "techniques", // techniques | lexicon | mic
  dictCategory: "all",
  editingCharId: null,
  editingCharAvatarDataUrl: "",
  articleCustomCharImg: null,
  quickThumbRefImage: null,
  quickThumbCharImg: null,

  // Google認証・左X分割画面・Chrome拡張ブリッジ・DM営業CRM
  auth: { loggedIn: false, user: null, googleClientId: "" },
  xSplitOpen: false,
  sidePanelConnected: false,
  liveXTabHandle: "",
  liveXTabUrl: "",
  deferredPwaPrompt: null,
  dmStatusFilter: "all",
  dmActiveLeadId: null,
  dmActiveMsgTab: "communityInviteDm",
  pendingSendContext: null,

  // グループ閉域ナレッジ・Muse連携
  activeGroupId: "",
  groupAssetFilter: "all",
  groupAssetSearch: "",

  // アップデート通知・安全更新
  clientBuildId: "",
  availableRelease: null,
  updateDismissedBuildId: "",

  // 素材DB・CSV取込・1ヶ月100本企画
  buzzDbSubTab: "corpus",
  corpusItems: [],
  corpusTotalFiltered: 0,
  corpusTotalAll: 0,
  corpusCountsByType: {},
  activeCorpusId: null,
  corpusLoadedOnce: false,
  csvImportParsed: null,
  csvImportMapping: {},
  mdBatchFiles: [],
  campaignsSummary: [],
  activeCampaign: null,
  activeCampaignItems: [],
  activeCampaignItemId: null,
  campaignWeekFilter: "all",
  campaignTypeFilter: "all",
  campaignStatusFilter: "all",
  campaignBatchRunning: false,

  // マイクロUI（ソート・お気に入り・バッジ前回値）
  corpusSort: "newest",
  postsSort: "newest",
  campaignSort: "day_asc",
  prevNavBadges: {},
};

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

function parseClientXStatusUrl(raw = "") {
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

function isCurrentStudioQuote() {
  const sub = $("saveStockSubType")?.value || "";
  if (state.lastGeneration) {
    if (sub) return sub === "引用リポスト";
    return state.lastGeneration.mode === "quote" || state.lastGeneration.subType === "引用リポスト";
  }
  return state.activeMode === "quote";
}

function resolveActiveQuoteContext() {
  const candidates = [
    $("quoteSourceUrl")?.value,
    state.lastGeneration?.inputs?.quoteSourceUrl,
    $("quoteSourcePost")?.value,
    state.lastGeneration?.inputs?.quoteSourcePost,
    state.sidePanelConnected ? state.liveXTabUrl : "",
  ];
  let parsed = null;
  for (const cand of candidates) {
    const p = parseClientXStatusUrl(cand || "");
    if (p) {
      parsed = p;
      break;
    }
  }
  const handle =
    parsed?.handle ||
    ($("quoteSourceHandle")?.value || "").trim() ||
    (state.lastGeneration?.inputs?.quoteSourceHandle || "").trim() ||
    "";
  return {
    url: parsed?.canonicalUrl || "",
    tweetId: parsed?.tweetId || "",
    handle,
  };
}

function updateStudioPostButtonLabel() {
  const btn = $("btnStudioPostToX");
  if (!btn) return;
  btn.innerHTML = isCurrentStudioQuote()
    ? `${ico("quote", 14)}<span>確認して引用投稿</span>`
    : `${ico("xLogo", 14)}<span>確認して投稿</span>`;
}

function renderThreadInspectorUi(kind) {
  const isRemodel = kind === "remodel";
  const items = isRemodel ? state.remodelFetchedThread : state.quoteFetchedThread;
  const useCount = isRemodel ? state.remodelUseCount : state.quoteUseCount;
  const box = $(isRemodel ? "remodelThreadBox" : "quoteThreadBox");
  const metaEl = $(isRemodel ? "remodelThreadMetaLabel" : "quoteThreadMetaLabel");
  const countInp = $(isRemodel ? "remodelThreadCountInput" : "quoteThreadCountInput");
  const listEl = $(isRemodel ? "remodelThreadItemsList" : "quoteThreadItemsList");
  if (!box || !listEl) return;

  if (!Array.isArray(items) || items.length === 0) {
    box.classList.add("hidden");
    listEl.innerHTML = "";
    return;
  }

  // 引用RPはスレッド（2件以上）または4行以上の時に確認パネルを表示、バズ変換は常に全文確認＆個数調節可能
  if (!isRemodel && items.length <= 1 && (items[0]?.lineCount || 0) < 4) {
    box.classList.add("hidden");
    return;
  }

  box.classList.remove("hidden");
  const clampedCount = Math.max(1, Math.min(items.length, Number(useCount) || 1));
  if (countInp) {
    countInp.max = String(items.length);
    countInp.value = String(clampedCount);
  }
  const activeItems = items.slice(0, clampedCount).filter((it) => it.enabled !== false);
  if (metaEl) {
    const handleStr = items[0]?.handle ? `${items[0].handle} ` : "";
    metaEl.textContent =
      items.length > 1
        ? `${handleStr}親投稿＋本人スレッド 全${items.length}件（${activeItems.length}件を使用中）`
        : `${handleStr}親投稿 全文（${items[0]?.lineCount || 1}行）`;
  }

  listEl.innerHTML = items
    .map((it, idx) => {
      const withinRange = idx < clampedCount;
      const checked = withinRange && it.enabled !== false;
      const roleLabel = idx === 0 ? "親投稿 (1本目)" : `本人リプ欄 (${idx + 1}本目)`;
      return `
        <div class="thread-item-card ${checked ? "is-included" : "is-excluded"}" data-tidx="${idx}">
          <div class="thread-item-top">
            <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
              <input type="checkbox" class="raw-checkbox thread-item-chk" data-tidx="${idx}" ${checked ? "checked" : ""} />
              <span>${escapeHtml(roleLabel)}</span>
              <span class="sub-note">（${it.lineCount || 1}行・${String(it.text || "").length}字）</span>
            </label>
            ${it.url ? `<a href="${escapeHtml(it.url)}" target="_blank" rel="noopener" class="sub-note" style="text-decoration:underline;">元投稿</a>` : ""}
          </div>
          <div class="thread-item-fulltext">${escapeHtml(it.text || "")}</div>
        </div>
      `;
    })
    .join("");

  listEl.querySelectorAll(".thread-item-chk").forEach((chk) => {
    chk.addEventListener("change", () => {
      const idx = Number(chk.dataset.tidx);
      if (!items[idx]) return;
      items[idx].enabled = chk.checked;
      if (chk.checked && idx >= (isRemodel ? state.remodelUseCount : state.quoteUseCount)) {
        if (isRemodel) state.remodelUseCount = idx + 1;
        else state.quoteUseCount = idx + 1;
      }
      applyFetchedThreadSelection(kind);
    });
  });
}

function applyFetchedThreadSelection(kind) {
  const isRemodel = kind === "remodel";
  const items = isRemodel ? state.remodelFetchedThread : state.quoteFetchedThread;
  if (!Array.isArray(items) || !items.length) return;
  const maxLen = items.length;
  if (isRemodel) {
    state.remodelUseCount = Math.max(1, Math.min(maxLen, Number(state.remodelUseCount) || 1));
  } else {
    state.quoteUseCount = Math.max(1, Math.min(maxLen, Number(state.quoteUseCount) || 1));
  }
  const limit = isRemodel ? state.remodelUseCount : state.quoteUseCount;
  const active = items.slice(0, limit).filter((it) => it.enabled !== false);
  const chosen = active.length ? active : [items[0]];

  const formatted =
    chosen.length === 1
      ? chosen[0].text
      : chosen.map((it, i) => `【スレッド ${i + 1}/${chosen.length}】\n${it.text}`).join("\n\n---\n\n");

  if (isRemodel) {
    if ($("remodelReference")) $("remodelReference").value = formatted;
    // 2件以上のスレッドを取得した場合は出力種類も「スレッド（同本数）」へ自動同期
    if (chosen.length >= 2 && state.activeMode === "remodel" && $("studioSubType")) {
      $("studioSubType").value = "スレッド";
      state.threadCount = Math.min(15, Math.max(2, chosen.length));
      state.remodelAutoSwitchedThread = true;
      if (typeof syncSubTypeDependentUi === "function") syncSubTypeDependentUi();
    } else if (chosen.length === 1 && state.remodelAutoSwitchedThread && $("studioSubType")?.value === "スレッド") {
      $("studioSubType").value = (chosen[0].lineCount || 0) >= 6 ? "長文ポスト" : "短文ポスト";
      state.remodelAutoSwitchedThread = false;
      if (typeof syncSubTypeDependentUi === "function") syncSubTypeDependentUi();
    }
  } else {
    if ($("quoteSourcePost")) $("quoteSourcePost").value = formatted;
  }

  renderThreadInspectorUi(kind);
  saveWorkspaceDraft();
}

async function fetchAndPopulateRemodelFromUrl(rawUrl, { appendMode = false } = {}) {
  const parsed = parseClientXStatusUrl(rawUrl);
  const statusEl = $("remodelUrlFetchStatus");
  if (!parsed) {
    if (statusEl) {
      statusEl.textContent = "https://x.com/ユーザー名/status/数字 の形式でポストURLを貼ってください";
    }
    return null;
  }

  if (!appendMode && $("remodelSourceUrl")) {
    $("remodelSourceUrl").value = parsed.canonicalUrl;
  }
  if (statusEl) {
    statusEl.textContent = appendMode
      ? "続きのリプ欄スレッドを取得して結合しています..."
      : "元ポスト全文と本人のリプ欄スレッドを取得しています...";
  }

  try {
    const res = await api(`/api/x/oembed?url=${encodeURIComponent(parsed.canonicalUrl)}&thread=1&max=18`);
    if (!res?.ok || !res.text) {
      if (statusEl) {
        statusEl.textContent = "本文を自動取得できませんでした。下の欄へ直接テキストを貼り付けてください。";
      }
      return res;
    }

    const incoming = Array.isArray(res.threadItems) && res.threadItems.length
      ? res.threadItems.map((it) => ({ ...it, enabled: true }))
      : [{ index: 1, isRoot: true, tweetId: res.tweetId || parsed.tweetId, url: res.url || parsed.canonicalUrl, handle: res.handle || parsed.handle, text: res.text, lineCount: res.text.split("\n").length, enabled: true }];

    if (appendMode && state.remodelFetchedThread.length) {
      const mergedMap = new Map();
      [...state.remodelFetchedThread, ...incoming].forEach((it) => {
        const key = it.tweetId || it.text.slice(0, 40);
        if (!mergedMap.has(key)) mergedMap.set(key, { ...it, enabled: it.enabled !== false });
      });
      const merged = [...mergedMap.values()].sort((a, b) => {
        const aNum = /^\d+$/.test(a.tweetId) ? BigInt(a.tweetId) : 0n;
        const bNum = /^\d+$/.test(b.tweetId) ? BigInt(b.tweetId) : 0n;
        return aNum < bNum ? -1 : aNum > bNum ? 1 : 0;
      });
      state.remodelFetchedThread = merged.map((it, idx) => ({ ...it, index: idx + 1, isRoot: idx === 0 }));
    } else {
      state.remodelFetchedThread = incoming;
      if (res.url && $("remodelSourceUrl")) $("remodelSourceUrl").value = res.url;
    }

    state.remodelUseCount = state.remodelFetchedThread.length;
    applyFetchedThreadSelection("remodel");

    if (statusEl) {
      const cnt = state.remodelFetchedThread.length;
      statusEl.textContent =
        cnt > 1
          ? `${res.handle || "投稿者"}の親投稿＋本人スレッド計${cnt}件を取得しました（下の個数欄で何個使うか調整できます）`
          : `${res.handle || "投稿者"}のポスト全文（${res.lineCount || 1}行）を取得し、スタイル見本にセットしました`;
    }
    return res;
  } catch (err) {
    if (statusEl) {
      statusEl.textContent = `取得エラー: ${err?.message || "下の欄に直接本文を貼り付けてください"}`;
    }
    return null;
  }
}

async function fetchAndPopulateQuoteFromUrl(rawUrl, { silentIfAlreadyFilled = false, overwriteHandle = false } = {}) {
  const parsed = parseClientXStatusUrl(rawUrl);
  const statusEl = $("quoteUrlFetchStatus");
  if (!parsed) {
    if (!silentIfAlreadyFilled && statusEl) {
      statusEl.textContent = "https://x.com/ユーザー名/status/数字 の形式でポストURLを貼ってください";
    }
    return null;
  }

  if ($("quoteSourceUrl")) {
    $("quoteSourceUrl").value = parsed.canonicalUrl;
  }
  if (parsed.handle && $("quoteSourceHandle") && (overwriteHandle || !$("quoteSourceHandle").value.trim())) {
    $("quoteSourceHandle").value = parsed.handle;
  }
  if (statusEl) {
    statusEl.textContent = "元ポストの本文・スレッドを取得しています...";
  }

  try {
    const res = await api(`/api/x/oembed?url=${encodeURIComponent(parsed.canonicalUrl)}&thread=1&max=15`);
    if (res?.url && $("quoteSourceUrl")) {
      $("quoteSourceUrl").value = res.url;
    }
    const resolvedHandle = res?.handle || parsed.handle;
    if (resolvedHandle && $("quoteSourceHandle") && (overwriteHandle || !$("quoteSourceHandle").value.trim())) {
      $("quoteSourceHandle").value = resolvedHandle;
    }
    if (res?.ok && res.text && $("quoteSourcePost")) {
      const items = Array.isArray(res.threadItems) && res.threadItems.length
        ? res.threadItems.map((it) => ({ ...it, enabled: true }))
        : [{ index: 1, isRoot: true, tweetId: res.tweetId || parsed.tweetId, url: res.url || parsed.canonicalUrl, handle: resolvedHandle, text: res.text, lineCount: res.text.split("\n").length, enabled: true }];
      state.quoteFetchedThread = items;
      state.quoteUseCount = items.length;

      if (!silentIfAlreadyFilled || !$("quoteSourcePost").value.trim()) {
        applyFetchedThreadSelection("quote");
      } else {
        renderThreadInspectorUi("quote");
      }
      if (statusEl) {
        const previewOneLine = String(res.text).replace(/\s+/g, " ").trim().slice(0, 38);
        statusEl.textContent =
          items.length > 1
            ? `${resolvedHandle || "相手"}の親投稿＋本人スレッド計${items.length}件を読み込みました（個数調整可）`
            : `${resolvedHandle || "相手"}のポストを読み込みました：「${previewOneLine}${res.text.length > 38 ? "…" : ""}」`;
      }
    } else {
      if ($("quoteManualDetails")) $("quoteManualDetails").open = true;
      if (statusEl) {
        statusEl.textContent = "引用先URLをセットしました。下の欄に元ポストの本文を貼り付けてください";
      }
      if (!silentIfAlreadyFilled) {
        $("quoteSourcePost")?.focus();
      }
    }
    saveWorkspaceDraft();
    return res;
  } catch {
    if ($("quoteManualDetails")) $("quoteManualDetails").open = true;
    if (statusEl) {
      statusEl.textContent = "引用先URLをセットしました。下の欄に元ポストの本文を貼り付けてください";
    }
    if (!silentIfAlreadyFilled) {
      $("quoteSourcePost")?.focus();
    }
    saveWorkspaceDraft();
    return { ok: false, url: parsed.canonicalUrl, tweetId: parsed.tweetId, handle: parsed.handle, text: "" };
  }
}

const $ = (id) => document.getElementById(id);

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function sealColorFor(id = "") {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return SEAL_COLORS[hash % SEAL_COLORS.length];
}

function sealInitial(name = "") {
  return String(name).replace(/^令和の/, "").trim().slice(0, 1) || "書";
}

function firstLineOf(text = "") {
  const lines = String(text || "")
    .split(/\r?\n/)
    .map((l) => l.replace(/^#+\s*/, "").trim())
    .filter((l) => l && !l.startsWith("![") && !l.startsWith("<!--"));
  return lines[0] || "（本文なし）";
}

function showToast(msg) {
  const el = $("toast");
  if (!el) return;
  const text = String(msg || "");
  const isWarn = /失敗|エラー||でき|空|長押し/.test(text);
  const checkSvg = isWarn
    ? ""
    : `<svg class="draw-check-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg>`;
  el.innerHTML = `${checkSvg}<span>${escapeHtml(text)}</span>`;
  el.classList.remove("hidden", "is-hiding");
  void el.offsetWidth;
  clearTimeout(showToast._t);
  clearTimeout(showToast._ht);
  showToast._t = setTimeout(() => {
    el.classList.add("is-hiding");
    showToast._ht = setTimeout(() => {
      el.classList.add("hidden");
      el.classList.remove("is-hiding");
    }, 180);
  }, 2000);
}

const BYOK_STORAGE_KEY = "honjin_byok_v1";
const OWNER_TOKEN_KEY = "honjin_owner_token";
const WORKSPACE_STORAGE_KEY = "honjin_workspace_v1";
const UPDATE_DEFERRED_KEY = "honjin_deferred_update_build";
const UPDATE_JUST_APPLIED_KEY = "honjin_just_updated_build";
const UPDATE_RELOAD_GUARD_KEY = "honjin_update_reloaded_once";
const SAFETY_SNAPSHOT_KEY = "honjin_safety_snapshot_v1";

function loadWorkspaceDraft() {
  try {
    return JSON.parse(localStorage.getItem(WORKSPACE_STORAGE_KEY) || "{}") || {};
  } catch {
    return {};
  }
}

function saveWorkspaceDraft(extra = {}) {
  try {
    const cur = loadWorkspaceDraft();
    const next = {
      ...cur,
      activeMode: state.activeMode,
      activeCharId: state.activeCharId,
      activeGroupId: state.activeGroupId,
      threadCount: state.threadCount,
      lastGenerationId: state.lastGeneration?.id || cur.lastGenerationId || null,
      postDraft: $("postDraft")?.value ?? cur.postDraft ?? "",
      quoteSourceUrl: $("quoteSourceUrl")?.value ?? cur.quoteSourceUrl ?? "",
      quoteSourceHandle: $("quoteSourceHandle")?.value ?? cur.quoteSourceHandle ?? "",
      quoteSourcePost: $("quoteSourcePost")?.value ?? cur.quoteSourcePost ?? "",
      quoteAngle: $("quoteAngle")?.value ?? cur.quoteAngle ?? "",
      quoteMyTake: $("quoteMyTake")?.value ?? cur.quoteMyTake ?? "",
      remodelReference: $("remodelReference")?.value ?? cur.remodelReference ?? "",
      remodelTopic: $("remodelTopic")?.value ?? cur.remodelTopic ?? "",
      articleTopic: $("articleTopic")?.value ?? cur.articleTopic ?? "",
      referenceArticle: $("referenceArticle")?.value ?? cur.referenceArticle ?? "",
      funnelPackType: state.funnelPackType || cur.funnelPackType || "openchat",
      funnelProductTheme: $("funnelProductTheme")?.value ?? cur.funnelProductTheme ?? "",
      funnelTargetPain: $("funnelTargetPain")?.value ?? cur.funnelTargetPain ?? "",
      funnelBenefitGiveaway: $("funnelBenefitGiveaway")?.value ?? cur.funnelBenefitGiveaway ?? "",
      funnelInviteUrl: $("funnelInviteUrl")?.value ?? cur.funnelInviteUrl ?? "",
      funnelToneAngle: $("funnelToneAngle")?.value ?? cur.funnelToneAngle ?? "おまかせ（高CVR構成）",
      funnelUrgencyNote: $("funnelUrgencyNote")?.value ?? cur.funnelUrgencyNote ?? "",
      optAudience: $("optAudience")?.value ?? cur.optAudience ?? "",
      optCta: $("optCta")?.value ?? cur.optCta ?? "",
      optConstraints: $("optConstraints")?.value ?? cur.optConstraints ?? "",
      optExtraFacts: $("optExtraFacts")?.value ?? cur.optExtraFacts ?? "",
      antiLevel: state.antiLevel || cur.antiLevel || "off",
      antiCustomNote: $("antiCustomNote")?.value ?? cur.antiCustomNote ?? "",
      antiTargetClaim: $("antiTargetClaim")?.value ?? cur.antiTargetClaim ?? "",
      ...extra,
    };
    localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
}

function scheduleGenerationAutoSave() {
  const gen = state.lastGeneration;
  if (!gen?.id) return;
  const badge = $("autoSaveStatusBadge");
  if (badge) badge.textContent = "変更を保存中...";
  clearTimeout(scheduleGenerationAutoSave._t);
  scheduleGenerationAutoSave._t = setTimeout(async () => {
    try {
      saveCurrentEditorToDraftItem();
      const isArticle = gen.mode === "article";
      if (isFunnelGeneration(gen) && Array.isArray(gen.result?.funnelItems)) {
        state.draftItems.forEach((d, idx) => {
          if (gen.result.funnelItems[idx]) {
            gen.result.funnelItems[idx].content = d.content;
          }
        });
      }
      const body = isArticle
        ? {
            articleMarkdown: $("mainEditor").value,
            imagePrompts: gen.result?.imagePrompts || [],
            subType: $("saveStockSubType")?.value || gen.subType,
          }
        : {
            drafts: state.draftItems.map((d) => ({
              patternTitle: d.patternTitle || "",
              rhythmNote: d.rhythmNote || "",
              hookAlternatives: d.hooks || [],
              content: d.content,
            })),
            ...(isFunnelGeneration(gen) && Array.isArray(gen.result?.funnelItems)
              ? { funnelItems: gen.result.funnelItems }
              : {}),
            subType: $("saveStockSubType")?.value || gen.subType,
          };
      const res = await api(`/api/generations/${gen.id}`, {
        method: "PUT",
        body: JSON.stringify(body),
      });
      if (res.generation) state.lastGeneration = res.generation;
      if (Array.isArray(res.generations)) state.data.generations = res.generations;
      if (badge) badge.textContent = "自動保存済";
      renderQuickResumeBar();
    } catch {
      if (badge) badge.textContent = "一時保持中";
    }
  }, 750);
}

async function compressImageFileToDataUrl(file, maxEdge = 1280) {
  const rawDataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("画像の読み込みに失敗しました。"));
    reader.readAsDataURL(file);
  });

  const img = await new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("画像形式を読み込めませんでした。"));
    el.src = rawDataUrl;
  });

  const scale = Math.min(1, maxEdge / Math.max(img.width || 1, img.height || 1));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL("image/jpeg", 0.86);
}

async function addGlobalRefFiles(fileList) {
  const files = [...(fileList || [])].filter((f) => f && f.type.startsWith("image/"));
  if (!files.length) return;
  for (const f of files.slice(0, 3)) {
    const dataUrl = await compressImageFileToDataUrl(f);
    state.globalRefImages.push({
      id: `ref_${Math.random().toString(36).slice(2, 8)}`,
      name: f.name || "参考画像",
      dataUrl,
    });
  }
  state.globalRefImages = state.globalRefImages.slice(-3);
  renderGlobalRefThumbs();
  showToast("真似したい参考画像をセットしました");
}

function renderGlobalRefThumbs() {
  const html = state.globalRefImages
    .map(
      (img) => `
      <div class="ref-thumb-chip">
        <img src="${escapeHtml(img.dataUrl)}" alt="${escapeHtml(img.name)}" data-zoom="${escapeHtml(img.dataUrl)}" />
        <span>${escapeHtml(img.name.slice(0, 14))}</span>
        <button class="link-btn btn-rm-gref" data-rid="${escapeHtml(img.id)}" type="button">✕</button>
      </div>`
    )
    .join("");

  ["refImagesPreviewList", "storyboardRefThumbs"].forEach((id) => {
    const el = $(id);
    if (!el) return;
    el.innerHTML = html;
    el.classList.toggle("hidden", state.globalRefImages.length === 0);
    el.querySelectorAll(".btn-rm-gref").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.globalRefImages = state.globalRefImages.filter((x) => x.id !== btn.dataset.rid);
        renderGlobalRefThumbs();
      });
    });
    el.querySelectorAll("img[data-zoom]").forEach((im) => {
      im.addEventListener("click", () => openLightbox(im.dataset.zoom));
    });
  });
  if (typeof syncCharAvatarStatusUi === "function") {
    syncCharAvatarStatusUi();
  }
}

async function triggerImageDownload(imageUrl, filename = "diagram.png") {
  try {
    if (String(imageUrl).startsWith("data:")) {
      const a = document.createElement("a");
      a.href = imageUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      return;
    }
    const resp = await fetch(imageUrl);
    const blob = await resp.blob();
    const objUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = objUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(objUrl), 2000);
  } catch {
    window.open(imageUrl, "_blank");
  }
}

function getOwnerToken() {
  let token = localStorage.getItem(OWNER_TOKEN_KEY);
  if (!token) {
    const rand =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID().replace(/-/g, "").slice(0, 16)
        : Math.random().toString(36).slice(2, 14);
    token = `u_${rand}`;
    localStorage.setItem(OWNER_TOKEN_KEY, token);
  }
  return token;
}

function loadBrowserPrefs() {
  try {
    const obj = JSON.parse(localStorage.getItem(BYOK_STORAGE_KEY) || "{}") || {};
    if (obj.geminiModel === "gemini-2.5-flash" || obj.geminiModel === "models/gemini-2.5-flash") {
      obj.geminiModel = "gemini-3.5-flash-lite";
      localStorage.setItem(BYOK_STORAGE_KEY, JSON.stringify(obj));
    }
    return obj;
  } catch {
    return {};
  }
}

function saveBrowserPrefs(patch = {}) {
  const cur = loadBrowserPrefs();
  const next = { ...cur };
  if (typeof patch.geminiKey === "string" && patch.geminiKey.trim()) next.geminiKey = patch.geminiKey.trim();
  if (typeof patch.anthropicKey === "string" && patch.anthropicKey.trim()) next.anthropicKey = patch.anthropicKey.trim();
  if (typeof patch.openaiKey === "string" && patch.openaiKey.trim()) next.openaiKey = patch.openaiKey.trim();
  if (typeof patch.xaiKey === "string" && patch.xaiKey.trim()) next.xaiKey = patch.xaiKey.trim();
  if (typeof patch.googleClientId === "string" && patch.googleClientId.trim()) {
    next.googleClientId = patch.googleClientId.trim();
  }
  if (typeof patch.sessionToken === "string") {
    if (patch.sessionToken) next.sessionToken = patch.sessionToken;
    else delete next.sessionToken;
  }
  if (typeof patch.xClientId === "string" && patch.xClientId.trim()) next.xClientId = patch.xClientId.trim();
  if (typeof patch.geminiModel === "string" && patch.geminiModel.trim()) next.geminiModel = patch.geminiModel.trim();
  if (typeof patch.imageProvider === "string" && patch.imageProvider.trim()) next.imageProvider = patch.imageProvider.trim();
  if (typeof patch.geminiImageModel === "string" && patch.geminiImageModel.trim()) next.geminiImageModel = patch.geminiImageModel.trim();
  if (typeof patch.openaiImageModel === "string" && patch.openaiImageModel.trim()) next.openaiImageModel = patch.openaiImageModel.trim();
  if (typeof patch.passcode === "string") next.passcode = patch.passcode.trim();
  localStorage.setItem(BYOK_STORAGE_KEY, JSON.stringify(next));
  return next;
}

function clearBrowserKeys() {
  const cur = loadBrowserPrefs();
  delete cur.geminiKey;
  delete cur.anthropicKey;
  delete cur.openaiKey;
  delete cur.xaiKey;
  localStorage.setItem(BYOK_STORAGE_KEY, JSON.stringify(cur));
}

const TRIAL_SESSION_KEY = "honjin_trial_token_sess";
const TRIAL_LOCAL_KEY = "honjin_trial_token_persist";

function getActiveTrialToken() {
  try {
    const qTok = new URLSearchParams(window.location.search).get("trial");
    if (qTok && qTok.trim()) {
      const clean = qTok.trim();
      sessionStorage.setItem(TRIAL_SESSION_KEY, clean);
      if (getOwnerToken() !== "u_5f5367340fa246b2") {
        localStorage.setItem(TRIAL_LOCAL_KEY, clean);
      }
      return clean;
    }
    const sess = sessionStorage.getItem(TRIAL_SESSION_KEY);
    if (sess) return sess;
    if (getOwnerToken() !== "u_5f5367340fa246b2") {
      return localStorage.getItem(TRIAL_LOCAL_KEY) || "";
    }
  } catch {}
  return "";
}

function showTrialExpiredLock(msg = "") {
  const lock = $("trialExpiredLockScreen");
  if (!lock) return;
  if (msg && $("trialExpiredMessage")) {
    $("trialExpiredMessage").textContent = msg;
  }
  lock.classList.remove("hidden");
}

async function api(path, options = {}) {
  const prefs = loadBrowserPrefs();
  const trialToken = getActiveTrialToken();
  const extraHeaders = {
    "X-Owner-Token": getOwnerToken(),
  };
  if (trialToken) extraHeaders["X-Trial-Token"] = trialToken;
  if (prefs.geminiKey) extraHeaders["X-User-Gemini-Key"] = prefs.geminiKey;
  if (prefs.anthropicKey) extraHeaders["X-User-Anthropic-Key"] = prefs.anthropicKey;
  if (prefs.openaiKey) extraHeaders["X-User-OpenAI-Key"] = prefs.openaiKey;
  if (prefs.xaiKey) extraHeaders["X-User-Xai-Key"] = prefs.xaiKey;
  if (prefs.passcode) extraHeaders["X-Access-Passcode"] = prefs.passcode;
  if (prefs.sessionToken && !trialToken) extraHeaders.Authorization = `Bearer ${prefs.sessionToken}`;
  if (state.activeGroupId && !trialToken) extraHeaders["X-Honjin-Group-Id"] = state.activeGroupId;

  let res = null;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    res = await fetch(path, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...extraHeaders,
        ...(options.headers || {}),
      },
    });
    if ((res.status === 502 || res.status === 503 || res.status === 504) && attempt === 0 && !options.signal?.aborted) {
      await new Promise((r) => setTimeout(r, 550));
      continue;
    }
    break;
  }
  const rawTxt = await res.text().catch((err) => {
    if (options.signal?.aborted || err?.name === "AbortError") throw err;
    return "";
  });
  if (options.signal?.aborted) {
    const abortErr = new Error("Aborted");
    abortErr.name = "AbortError";
    throw abortErr;
  }
  let payload = {};
  if (rawTxt && rawTxt.trim()) {
    try {
      payload = JSON.parse(rawTxt.trim());
    } catch {
      payload = {};
    }
  }
  if (payload?.trialExpired) {
    showTrialExpiredLock(payload.trialMessage || payload.error || "このトライアルURLの有効期限は終了しました。");
  }
  if (!res.ok || payload?.__streamError) {
    if ((res.status === 401 || payload?.status === 401) && !String(path || "").startsWith("/api/auth/")) {
      $("passcodeFieldWrap")?.classList.remove("hidden");
      $("settingsModal")?.classList.remove("hidden");
    }
    throw new Error(
      payload.__streamError ||
        payload.error ||
        (res.status === 503 || res.status === 504
          ? "AIサーバーが混み合っています。数秒待ってもう一度ボタンを押すか、モデルを Gemini 4 Neon / Hydrogen に切り替えてお試しください。"
          : `エラーが発生しました (HTTP ${res.status})`)
    );
  }
  return payload;
}

function getActiveCharacter() {
  return (
    state.data?.characters.find((c) => c.id === state.activeCharId) ||
    state.data?.characters[0] ||
    null
  );
}

/* ===== テーマ ===== */
function applyThemeAndTexture(theme, texture) {
  const safeTheme = theme === "light" ? "light" : "dark";
  const safeTex = ["shrine", "red", "cedar", "plum"].includes(texture) ? texture : "shrine";
  document.documentElement.setAttribute("data-theme", safeTheme);
  document.documentElement.setAttribute("data-texture", safeTex);
  try {
    localStorage.setItem("honjin_theme", safeTheme);
    localStorage.setItem("honjin_texture", safeTex);
  } catch {}
  syncTextureThemePills();
}

function syncTextureThemePills() {
  const curTheme = document.documentElement.getAttribute("data-theme") || "dark";
  const curTex = document.documentElement.getAttribute("data-texture") || "shrine";
  const curKey = curTheme === "light" ? "light:paper" : `dark:${curTex}`;
  document.querySelectorAll("#textureThemePills .texture-theme-pill").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.texTheme === curKey);
  });
}

function initTheme() {
  const savedTheme = localStorage.getItem("honjin_theme") || "dark";
  const savedTex = localStorage.getItem("honjin_texture") || "shrine";
  applyThemeAndTexture(savedTheme, savedTex);
}

function toggleTheme() {
  const cur = document.documentElement.getAttribute("data-theme") || "dark";
  const next = cur === "dark" ? "light" : "dark";
  const curTex = document.documentElement.getAttribute("data-texture") || "shrine";
  applyThemeAndTexture(next, curTex);
}

/* ===== 初期ロード ===== */
async function bootstrap() {
  const wsPre = loadWorkspaceDraft();
  if (wsPre.activeGroupId && !state.activeGroupId) {
    state.activeGroupId = wsPre.activeGroupId;
  }
  const res = await api("/api/bootstrap");
  state.config = res.config;
  if (res.trialExpired || res.config?.trialExpired) {
    showTrialExpiredLock(res.trialMessage || "このトライアルURLの有効期限は終了しました。");
    return;
  }
  syncSecurityAndTrialUi();
  loadDailyCostReport(state.dailyCostDays || 14);
  if (state.config?.isAdmin) {
    loadAdminTrialLinks();
    loadAdminTrialInsights({ silent: true });
  }
  state.auth = res.auth || { loggedIn: false, user: null, googleClientId: "" };
  if (state.auth?.loggedIn && state.auth?.user) {
    upsertSavedAccount(state.auth.user, loadBrowserPrefs().sessionToken || "");
  }
  state.knowledge = res.knowledge;
  state.manual = res.manual || null;
  state.data = res.data;
  state.data.dmLeads = Array.isArray(state.data.dmLeads) ? state.data.dmLeads : [];
  state.data.xConnections = Array.isArray(state.data.xConnections) ? state.data.xConnections : [];
  state.data.groups = Array.isArray(state.data.groups) ? state.data.groups : [];
  state.data.knowledgeAssets = Array.isArray(state.data.knowledgeAssets) ? state.data.knowledgeAssets : [];
  state.campaignsSummary = Array.isArray(res.data?.campaignsSummary) ? res.data.campaignsSummary : [];
  state.activeGroupId = res.data?.activeGroupId || "";
  state.clientBuildId = res.config?.buildId || "";
  syncSecurityAndTrialUi();

  // 「閉じたらアップデート」が待機中だった場合の安全反映＆無限リロード防止
  const deferredBuild = localStorage.getItem(UPDATE_DEFERRED_KEY);
  if (deferredBuild && state.clientBuildId) {
    if (deferredBuild === state.clientBuildId) {
      localStorage.removeItem(UPDATE_DEFERRED_KEY);
      sessionStorage.removeItem(UPDATE_RELOAD_GUARD_KEY);
      setTimeout(() => showToast("待機していたアップデートを適用しました（元のデータはすべて残っています）"), 400);
    } else if (sessionStorage.getItem(UPDATE_RELOAD_GUARD_KEY) !== deferredBuild) {
      sessionStorage.setItem(UPDATE_RELOAD_GUARD_KEY, deferredBuild);
      await applyUpdateNow(deferredBuild);
      return;
    } else {
      localStorage.removeItem(UPDATE_DEFERRED_KEY);
    }
  }

  const justApplied = localStorage.getItem(UPDATE_JUST_APPLIED_KEY);
  if (justApplied) {
    localStorage.removeItem(UPDATE_JUST_APPLIED_KEY);
    sessionStorage.removeItem(UPDATE_RELOAD_GUARD_KEY);
    setTimeout(() => showToast("最新版にアップデートしました（データ・作業内容はそのまま保持されています）"), 400);
  }

  const ws = loadWorkspaceDraft();
  if (ws.activeCharId && state.data.characters.some((c) => c.id === ws.activeCharId)) {
    state.activeCharId = ws.activeCharId;
  } else if (!state.activeCharId || !state.data.characters.some((c) => c.id === state.activeCharId)) {
    state.activeCharId = state.data.characters[0]?.id || null;
  }
  if (!state.editingCharId) {
    state.editingCharId = state.activeCharId;
  }

  // 前回入力していた途中テキストを自動復元
  if (ws.postDraft && !$("postDraft").value) $("postDraft").value = ws.postDraft;
  if (ws.quoteSourceUrl && $("quoteSourceUrl") && !$("quoteSourceUrl").value) {
    $("quoteSourceUrl").value = ws.quoteSourceUrl;
  }
  if (ws.quoteSourceHandle && $("quoteSourceHandle") && !$("quoteSourceHandle").value) {
    $("quoteSourceHandle").value = ws.quoteSourceHandle;
  }
  if (ws.quoteSourcePost && $("quoteSourcePost") && !$("quoteSourcePost").value) {
    $("quoteSourcePost").value = ws.quoteSourcePost;
  }
  if (ws.quoteAngle && $("quoteAngle")) $("quoteAngle").value = ws.quoteAngle;
  if (ws.quoteMyTake && $("quoteMyTake") && !$("quoteMyTake").value) $("quoteMyTake").value = ws.quoteMyTake;
  if (ws.remodelReference && !$("remodelReference").value) $("remodelReference").value = ws.remodelReference;
  if (ws.remodelTopic && !$("remodelTopic").value) $("remodelTopic").value = ws.remodelTopic;
  if (ws.articleTopic && !$("articleTopic").value) $("articleTopic").value = ws.articleTopic;
  if (ws.referenceArticle && !$("referenceArticle").value) $("referenceArticle").value = ws.referenceArticle;
  if (ws.funnelPackType && FUNNEL_PACK_META[ws.funnelPackType]) {
    state.funnelPackType = ws.funnelPackType;
  }
  syncFunnelPackPillsUi();
  if (ws.funnelProductTheme && $("funnelProductTheme") && !$("funnelProductTheme").value) {
    $("funnelProductTheme").value = ws.funnelProductTheme;
  }
  if (ws.funnelTargetPain && $("funnelTargetPain") && !$("funnelTargetPain").value) {
    $("funnelTargetPain").value = ws.funnelTargetPain;
  }
  if (ws.funnelBenefitGiveaway && $("funnelBenefitGiveaway") && !$("funnelBenefitGiveaway").value) {
    $("funnelBenefitGiveaway").value = ws.funnelBenefitGiveaway;
  }
  if (ws.funnelInviteUrl && $("funnelInviteUrl") && !$("funnelInviteUrl").value) {
    $("funnelInviteUrl").value = ws.funnelInviteUrl;
  }
  if (ws.funnelToneAngle && $("funnelToneAngle")) {
    $("funnelToneAngle").value = ws.funnelToneAngle;
  }
  if (ws.funnelUrgencyNote && $("funnelUrgencyNote") && !$("funnelUrgencyNote").value) {
    $("funnelUrgencyNote").value = ws.funnelUrgencyNote;
  }
  if (ws.optAudience && !$("optAudience").value) $("optAudience").value = ws.optAudience;
  if (ws.optCta && !$("optCta").value) $("optCta").value = ws.optCta;
  if (ws.optConstraints && !$("optConstraints").value) $("optConstraints").value = ws.optConstraints;
  if (ws.optExtraFacts && !$("optExtraFacts").value) $("optExtraFacts").value = ws.optExtraFacts;
  if (ws.antiLevel) state.antiLevel = ws.antiLevel;
  if (ws.threadCount) state.threadCount = Math.min(15, Math.max(2, Number(ws.threadCount) || 5));
  if (ws.antiCustomNote && $("antiCustomNote") && !$("antiCustomNote").value) $("antiCustomNote").value = ws.antiCustomNote;
  if (ws.antiTargetClaim && $("antiTargetClaim") && !$("antiTargetClaim").value) {
    $("antiTargetClaim").value = ws.antiTargetClaim;
  }

  if (["post", "quote", "remodel", "article", "funnel"].includes(ws.activeMode)) {
    switchMode(ws.activeMode);
  } else {
    populateSubTypeSelects();
  }
  populateDictCategories();
  renderAll();
  loadCharacterToEditor(state.data.characters.find((c) => c.id === state.editingCharId) || getActiveCharacter());

  // 前回の生成（ポストまたは記事＋生成済み画像）を消さずに自動復元する
  const gens = state.data.generations || [];
  const targetGen =
    (ws.lastGenerationId && gens.find((g) => g.id === ws.lastGenerationId)) ||
    gens[0] ||
    null;
  if (targetGen && !state.lastGeneration) {
    state.lastGeneration = targetGen;
    displayGeneration(targetGen);
    renderHistorySelect();
    renderQuickResumeBar();
  }

  // アップデート直前に退避したエディタ編集スナップショットがあれば安全復元
  restoreSafetySnapshotIfNeeded();
  startUpdateWatcher();
  initCrossTabAuthSync();
  completeHonjinLaunchCurtain(getActiveCharacter());
  state.bootReady = true;
  loadBillingStatus({ silent: true });

  // Stripe決済完了・キャンセル・課金タブ直接リンクからの復帰処理
  const initialUrlParams = new URLSearchParams(window.location.search);
  const billingAction = initialUrlParams.get("billing") || "";
  const billingSessionId = initialUrlParams.get("session_id") || "";
  const requestedView = initialUrlParams.get("view") || "";
  const requestedStab = initialUrlParams.get("stab") || "";
  if (
    requestedStab === "billing" ||
    requestedView === "billing" ||
    billingAction === "success" ||
    billingAction === "canceled"
  ) {
    switchMainView("billing");
    if (billingAction === "success") {
      try {
        window.history.replaceState(null, "", window.location.pathname);
      } catch {}
      handleStripeCheckoutSuccessReturn(billingSessionId);
    } else if (billingAction === "canceled") {
      try {
        window.history.replaceState(null, "", window.location.pathname);
      } catch {}
      setTimeout(() => showToast("Stripe決済画面から戻りました（課金は発生していません）"), 300);
    }
  } else if (requestedView === "settings") {
    switchMainView("settings");
  }

  // Googleリダイレクト認証からの復帰処理（ポップアップなし同一画面遷移）
  const urlParams = new URLSearchParams(window.location.search);
  const returnedFromGoogleOk = urlParams.get("google_login") === "1";
  const returnedFromGoogleErr = urlParams.get("google_auth_error") === "1";
  if (returnedFromGoogleOk || returnedFromGoogleErr) {
    try {
      window.history.replaceState(null, "", window.location.pathname);
    } catch {}
    if (returnedFromGoogleOk && state.auth?.loggedIn && state.auth?.user) {
      const uname = state.auth.user.name || state.auth.user.email || "Googleアカウント";
      setTimeout(() => showToast(`「${uname}」でログインしました！`), 250);
    } else if (returnedFromGoogleErr) {
      let errMsg = "Googleログインを完了できませんでした。";
      try {
        errMsg = sessionStorage.getItem("honjin_google_auth_error") || errMsg;
        sessionStorage.removeItem("honjin_google_auth_error");
      } catch {}
      renderAuthStatus();
      $("authModal")?.classList.remove("hidden");
      showGoogleLoginError(errMsg);
      if (/リダイレクト URI|redirect_uri_mismatch|origin_mismatch/i.test(errMsg) && $("googleSetupDetails")) {
        $("googleSetupDetails").open = true;
      }
      return;
    }
  }

  // 公開モード（またはローカル未設定）でどのAIキーも未入力なら、初回に案内モーダルを開く
  const prefs = loadBrowserPrefs();
  const hasAnyAi = Boolean(
    prefs.geminiKey ||
      prefs.anthropicKey ||
      prefs.openaiKey ||
      prefs.xaiKey ||
      state.config?.serverGeminiFallback ||
      state.config?.serverAnthropicFallback ||
      state.config?.serverOpenaiFallback ||
      state.config?.serverXaiFallback
  );
  if (!hasAnyAi && !returnedFromGoogleOk) {
    $("settingsModal")?.classList.remove("hidden");
  }
}

function populateSubTypeSelects() {
  const isArt = state.activeMode === "article";
  const opts = (isArt ? ARTICLE_SUBTYPES : STUDIO_POST_SUBTYPES)
    .map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`)
    .join("");
  $("studioSubType").innerHTML = opts;
  $("saveStockSubType").innerHTML = [...ALL_POST_SUBTYPES, ...ARTICLE_SUBTYPES, ...FUNNEL_SUBTYPES]
    .map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`)
    .join("");
  if (state.activeMode === "funnel") {
    const packMeta = FUNNEL_PACK_META[state.funnelPackType] || FUNNEL_PACK_META.openchat;
    $("saveStockSubType").value = packMeta.subType;
  } else {
    $("saveStockSubType").value = isArt ? "𝕏記事" : state.activeMode === "quote" ? "引用リポスト" : "短文ポスト";
  }
}

function renderAll() {
  syncSecurityAndTrialUi();
  populateMemberFilterSelects();
  syncCharAvatarStatusUi();
  renderApiStatus();
  renderCostSummary();
  renderAuthStatus();
  renderHeaderGroupBadge();
  renderDailyCockpit();
  renderNavBadges();
  renderPersonaSwitcher();
  renderComposerPersona();
  renderAntiModeControls();
  renderQuoteWatchChips();
  renderXLeftDock();
  renderDmView();
  renderStudioSkeletonExplorer();
  renderFullSkeletonExplorer();
  renderRouteChips();
  renderBatchButtons();
  updateGenerateButtonLabel();
  renderHistorySelect();
  renderQuickResumeBar();
  renderGlobalRefThumbs();
  renderStockExplorer();
  renderMemosView();
  renderDictionaryView();
  renderGroupView();
  renderCharactersView();
  renderCampaignsView();
  renderBillingView();
  renderKaijuContribWidget();
  if (typeof renderStarterHubPanel === "function") renderStarterHubPanel();
  if (typeof renderCharacterXListsBar === "function") renderCharacterXListsBar();
  if (typeof renderReplyPaceMakerBar === "function") renderReplyPaceMakerBar();
  if (typeof renderStudioPromoBanner === "function") renderStudioPromoBanner();
  if (typeof syncEditorSafetyAndFoldPreview === "function") syncEditorSafetyAndFoldPreview();
}

function detectFrontendProviderShortLabel(model = "") {
  const m = String(model || "").trim().toLowerCase();
  if (m.startsWith("claude") || m.startsWith("anthropic:")) return "Claude";
  if (m.startsWith("gpt-") || m.startsWith("chatgpt-") || m.startsWith("openai:") || /^o[134](?:-|$)/.test(m)) return "GPT";
  if (m.startsWith("grok") || m.startsWith("xai:")) return "Grok";
  return "Gemini";
}

function syncPresetPillsSelection(currentModel = "") {
  const clean = String(currentModel || "").trim().toLowerCase();
  document.querySelectorAll("#llmPresetPills .llm-preset-pill").forEach((btn) => {
    const target = String(btn.dataset.model || "").trim().toLowerCase();
    btn.classList.toggle("active", Boolean(target && target === clean));
  });
}

function syncStudioQuickModelSelect(currentModel = "") {
  const sel = $("studioQuickModelSelect");
  if (!sel) return;
  const clean = String(currentModel || "").trim() || "gemini-3.5-flash-lite";
  const exists = [...sel.options].some((o) => o.value === clean);
  if (!exists) {
    let customOpt = sel.querySelector('option[data-custom-model="1"]');
    if (!customOpt) {
      customOpt = document.createElement("option");
      customOpt.dataset.customModel = "1";
      sel.appendChild(customOpt);
    }
    customOpt.value = clean;
    customOpt.textContent = `${clean}（カスタム指定）`;
  }
  sel.value = clean;
}

function renderApiStatus() {
  const cfg = state.config || {};
  const prefs = loadBrowserPrefs();
  const browserGemini = String(prefs.geminiKey || "");
  const browserAnthropic = String(prefs.anthropicKey || "");
  const browserOpenAI = String(prefs.openaiKey || "");
  const browserXai = String(prefs.xaiKey || "");
  const hasGemini = Boolean(browserGemini || cfg.serverGeminiFallback);
  const hasAnthropic = Boolean(browserAnthropic || cfg.serverAnthropicFallback);
  const hasOpenAI = Boolean(browserOpenAI || cfg.serverOpenaiFallback);
  const hasXai = Boolean(browserXai || cfg.serverXaiFallback);
  const hasAnyAi = Boolean(hasGemini || hasAnthropic || hasOpenAI || hasXai);

  let defaultFallbackModel = cfg.geminiModel || "gemini-3.5-flash-lite";
  if (!prefs.geminiModel && !hasGemini) {
    if (hasAnthropic) defaultFallbackModel = "claude-sonnet-4-6";
    else if (hasOpenAI) defaultFallbackModel = "gpt-5.4";
    else if (hasXai) defaultFallbackModel = "grok-3";
  }
  const effectiveGeminiModel = prefs.geminiModel || defaultFallbackModel;
  const activeProvLabel = detectFrontendProviderShortLabel(effectiveGeminiModel);
  const activeProvReady =
    activeProvLabel === "Claude"
      ? hasAnthropic
      : activeProvLabel === "GPT"
        ? hasOpenAI
        : activeProvLabel === "Grok"
          ? hasXai
          : hasGemini;

  if ($("dotGemini")) $("dotGemini").className = `status-dot ${activeProvReady || hasAnyAi ? "on" : ""}`;
  if ($("dotClaude")) $("dotClaude").className = `status-dot ${hasAnthropic ? "on" : ""}`;
  if ($("dotOpenAI")) $("dotOpenAI").className = `status-dot ${hasOpenAI ? "on" : ""}`;
  if ($("dotGrok")) $("dotGrok").className = `status-dot ${hasXai ? "on" : ""}`;
  if ($("apiKeyStatusLabel")) {
    $("apiKeyStatusLabel").textContent = hasAnyAi ? `AI接続済 · ${activeProvLabel}` : "API設定";
  }

  $("hintGeminiKey").textContent = browserGemini
    ? `（このブラウザに保存済 ...${browserGemini.slice(-4)}）`
    : cfg.serverGeminiFallback
      ? `（${cfg.geminiKeyHint === "トライアル枠" ? "トライアル枠を利用中" : `このMacの.env.localを使用中 ${cfg.geminiKeyHint}`}）`
      : "（未設定 — Claude / OpenAI / Grok キーのみでも執筆可）";

  if ($("hintAnthropicKey")) {
    $("hintAnthropicKey").textContent = browserAnthropic
      ? `（このブラウザに保存済 ...${browserAnthropic.slice(-4)}）`
      : cfg.serverAnthropicFallback
        ? `（${cfg.anthropicKeyHint === "トライアル枠" ? "トライアル枠を利用中" : `このMacの.env.localを使用中 ${cfg.anthropicKeyHint}`}）`
        : "（未設定）";
  }

  $("hintOpenAIKey").textContent = browserOpenAI
    ? `（このブラウザに保存済 ...${browserOpenAI.slice(-4)}）`
    : cfg.serverOpenaiFallback
      ? `（${cfg.openaiKeyHint === "トライアル枠" ? "トライアル枠を利用中" : `このMacの.env.localを使用中 ${cfg.openaiKeyHint}`}）`
      : "（未設定でもGemini等が使えます）";

  if ($("hintXaiKey")) {
    $("hintXaiKey").textContent = browserXai
      ? `（このブラウザに保存済 ...${browserXai.slice(-4)}）`
      : cfg.serverXaiFallback
        ? `（${cfg.xaiKeyHint === "トライアル枠" ? "トライアル枠を利用中" : `このMacの.env.localを使用中 ${cfg.xaiKeyHint}`}）`
        : "（未設定でもChrome横並び読取・手動貼付は0円）";
  }

  $("passcodeFieldWrap")?.classList.toggle("hidden", !cfg.passcodeRequired);
  if ($("inputAccessPasscode") && prefs.passcode) {
    $("inputAccessPasscode").value = prefs.passcode;
  }
  $("btnSyncVault")?.classList.toggle("hidden", Boolean(cfg.publicByokOnly));

  const effectiveProvider = prefs.imageProvider || cfg.imageProvider || "gemini";
  const effectiveGemImg = prefs.geminiImageModel || cfg.geminiImageModel || "gemini-3-pro-image";
  const effectiveOaiImg = prefs.openaiImageModel || cfg.openaiImageModel || "gpt-image-2";

  $("inputGeminiModel").value = effectiveGeminiModel;
  syncPresetPillsSelection(effectiveGeminiModel);
  syncStudioQuickModelSelect(effectiveGeminiModel);
  $("inputImageProvider").value = effectiveProvider;
  $("inputGeminiImageModel").value = effectiveGemImg;
  $("inputOpenAIImageModel").value = effectiveOaiImg;

  const sel = $("storyboardEngineSelect");
  const targetVal =
    effectiveProvider === "openai"
      ? `openai:${effectiveOaiImg}`
      : `gemini:${effectiveGemImg}`;
  if (sel && [...sel.options].some((o) => o.value === targetVal)) {
    sel.value = targetVal;
  }
  if ($("settingsAppVersion")) {
    $("settingsAppVersion").textContent = cfg.appVersion ? `v${cfg.appVersion}` : "最新版";
  }
}

function resolveFrontendModelRates(modelId = "") {
  const m = String(modelId || "")
    .trim()
    .toLowerCase()
    .replace(/^(?:google|gemini|anthropic|claude|openai|xai):/, "");
  if (m.startsWith("claude")) {
    if (m.includes("opus")) return { inRatePerM: 15.0, outRatePerM: 75.0 };
    if (m.includes("haiku")) return { inRatePerM: 0.8, outRatePerM: 4.0 };
    return { inRatePerM: 3.0, outRatePerM: 15.0 };
  }
  if (m.startsWith("gpt-") || m.startsWith("chatgpt-") || /^o[134](?:-|$)/.test(m)) {
    if (m.includes("nano")) return { inRatePerM: 0.1, outRatePerM: 0.4 };
    if (m.includes("mini")) return { inRatePerM: 0.4, outRatePerM: 1.6 };
    if (m.includes("-pro")) return { inRatePerM: 15.0, outRatePerM: 60.0 };
    return { inRatePerM: 2.5, outRatePerM: 10.0 };
  }
  if (m.startsWith("grok")) {
    if (m.includes("mini")) return { inRatePerM: 0.3, outRatePerM: 0.5 };
    return { inRatePerM: 3.0, outRatePerM: 15.0 };
  }
  if (m.includes("flash-lite") || m.includes("lite") || m.includes("hydrogen")) {
    return { inRatePerM: 0.15, outRatePerM: 0.6 };
  }
  if (m.includes("flash") || m.includes("neon")) {
    return { inRatePerM: 0.3, outRatePerM: 2.5 };
  }
  return { inRatePerM: 1.25, outRatePerM: 10.0 };
}

function estimateApiCostStats() {
  const USD_TO_JPY = 155;
  const now = new Date();
  const curYm = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  const bucket = () => ({
    postCalls: 0,
    articleCalls: 0,
    imageCount: 0,
    dmGrokCalls: 0,
    dmFreeCalls: 0,
    campaignDoneSlots: 0,
    inTokens: 0,
    outTokens: 0,
    usd: 0,
  });

  const month = bucket();
  const total = bucket();

  for (const g of state.data?.generations || []) {
    const isMonth = String(g.createdAt || "").startsWith(curYm);
    const isArt = g.mode === "article";
    const modelId = String(g.model || "").toLowerCase();
    const { inRatePerM, outRatePerM } = resolveFrontendModelRates(modelId);

    const inTok = Number(g.usage?.promptTokenCount) || (isArt ? 9500 : 4200);
    const outTok =
      (Number(g.usage?.candidatesTokenCount) || 0) + (Number(g.usage?.thoughtsTokenCount) || 0) ||
      (isArt ? 5200 : 1450);

    const textUsd = (inTok / 1_000_000) * inRatePerM + (outTok / 1_000_000) * outRatePerM;

    const imgs = Array.isArray(g.images) ? g.images : [];
    let imgUsd = 0;
    for (const im of imgs) {
      imgUsd += im?.provider === "openai" ? 0.07 : 0.04;
    }

    const addGen = (b) => {
      if (isArt) b.articleCalls += 1;
      else b.postCalls += 1;
      b.imageCount += imgs.length;
      b.inTokens += inTok;
      b.outTokens += outTok;
      b.usd += textUsd + imgUsd;
    };
    addGen(total);
    if (isMonth) addGen(month);
  }

  for (const lead of state.data?.dmLeads || []) {
    const isMonth = String(lead.updatedAt || lead.createdAt || "").startsWith(curYm);
    const usedGrok = /Grok/i.test(String(lead.fetchSource || ""));
    const dmUsd = (usedGrok ? 0.018 : 0) + 0.022;
    const addDm = (b) => {
      if (usedGrok) b.dmGrokCalls += 1;
      else b.dmFreeCalls += 1;
      b.usd += dmUsd;
    };
    addDm(total);
    if (isMonth) addDm(month);
  }

  for (const camp of state.campaignsSummary || []) {
    const isMonth = String(camp.updatedAt || camp.createdAt || "").startsWith(curYm);
    const doneSlots = Number(camp.doneCount || 0);
    const campUsd = 0.06 + doneSlots * 0.018;
    const addCamp = (b) => {
      b.campaignDoneSlots += doneSlots;
      b.usd += campUsd;
    };
    if (doneSlots > 0 || camp.status) {
      addCamp(total);
      if (isMonth) addCamp(month);
    }
  }

  return {
    curYm,
    monthJpy: Math.round(month.usd * USD_TO_JPY),
    totalJpy: Math.round(total.usd * USD_TO_JPY),
    month,
    total,
  };
}

function renderCostSummary() {
  const stats = estimateApiCostStats();
  const rep = state.dailyCostReport;
  const effTodayJpy = rep ? Number(rep.todayJpy || 0) : 0;
  const effMonthJpy = rep ? Math.max(stats.monthJpy, Number(rep.monthJpy || 0)) : stats.monthJpy;
  const effTotalJpy = rep ? Math.max(stats.totalJpy, Number(rep.totalJpy || 0)) : stats.totalJpy;
  const bodyEl = $("apiCostSummaryBody");
  const quickEl = $("modalCostQuickBar");

  if (quickEl) {
    quickEl.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
        <span><strong>現在の概算API利用額：</strong> 今日 <strong>約 ¥${effTodayJpy.toLocaleString()}</strong> ／ 今月 <strong>約 ¥${effMonthJpy.toLocaleString()}</strong> ／ 累計 <strong>約 ¥${effTotalJpy.toLocaleString()}</strong></span>
        <span class="tag tag-jade">サーバー・DB代 ¥0</span>
      </div>
      <div class="sub-note" style="margin-top:3px;">目安：ポスト生成1回 約3〜6円 ／ 部分再生成 約1〜2円 ／ 記事1本 約15〜25円 ／ 図解1枚 約6〜12円</div>
    `;
  }

  if (!bodyEl) return;
  const maxAct = Math.max(10, stats.total.postCalls, stats.total.articleCalls * 3, stats.total.imageCount * 2);
  const postBarPct = Math.min(100, Math.max(8, Math.round((stats.total.postCalls / maxAct) * 100)));
  const artBarPct = Math.min(100, Math.max(8, Math.round(((stats.total.articleCalls * 3) / maxAct) * 100)));
  const imgBarPct = Math.min(100, Math.max(8, Math.round(((stats.total.imageCount * 2) / maxAct) * 100)));
  bodyEl.innerHTML = `
    <div class="cost-kpi-box">
      <div class="cost-kpi-label">今日 ／ 今月（${escapeHtml(stats.curYm)}）の概算API費用</div>
      <div class="cost-kpi-value">今日 約 ¥${effTodayJpy.toLocaleString()} <span style="font-size:13px;font-weight:700;color:var(--text-secondary);">／ 今月 ¥${effMonthJpy.toLocaleString()}</span></div>
      <div class="sub-note">ポスト ${stats.month.postCalls}回 ・ 記事 ${stats.month.articleCalls}回 ・ 図解 ${stats.month.imageCount}枚</div>
    </div>
    <div class="cost-kpi-box">
      <div class="cost-kpi-label">これまでの累計概算API費用</div>
      <div class="cost-kpi-value">約 ¥${effTotalJpy.toLocaleString()}</div>
      <div class="sub-note">入力 ${(stats.total.inTokens / 1000).toFixed(1)}k / 出力 ${(stats.total.outTokens / 1000).toFixed(1)}k tokens</div>
    </div>
    <div class="cost-kpi-box">
      <div class="cost-kpi-label">サーバー・DB・配信維持費</div>
      <div class="cost-kpi-value" style="color:var(--jade);">月額 ¥0</div>
      <div class="sub-note">Cloudflare Workers + D1 無料枠内で稼働中</div>
    </div>
    <div class="cost-kpi-box">
      <div class="cost-kpi-label">稼働内訳メーター ＆ 単価目安</div>
      <div class="vibe-meter-list">
        <div class="vibe-meter-row"><span>ポスト</span><div class="vibe-meter-track"><div class="vibe-meter-bar tone-cyan" style="--bar-pct:${postBarPct}%"></div></div><span style="text-align:right;">${stats.total.postCalls}回</span></div>
        <div class="vibe-meter-row"><span>長文記事</span><div class="vibe-meter-track"><div class="vibe-meter-bar tone-violet" style="--bar-pct:${artBarPct}%"></div></div><span style="text-align:right;">${stats.total.articleCalls}回</span></div>
        <div class="vibe-meter-row"><span>図解生成</span><div class="vibe-meter-track"><div class="vibe-meter-bar tone-jade" style="--bar-pct:${imgBarPct}%"></div></div><span style="text-align:right;">${stats.total.imageCount}枚</span></div>
      </div>
    </div>
  `;
}

function setBadgeWithBounce(el, newVal) {
  if (!el) return;
  const key = el.id || "badge";
  const nextStr = String(newVal);
  const prevNum = state.prevNavBadges[key];
  const nextNum = Number(newVal) || 0;
  el.textContent = nextStr;
  if (typeof prevNum === "number" && nextNum > prevNum) {
    el.classList.remove("is-bouncing");
    void el.offsetWidth;
    el.classList.add("is-bouncing");
  }
  state.prevNavBadges[key] = nextNum;
}

function renderNavBadges() {
  const corpusCount = state.corpusLoadedOnce
    ? Number(state.corpusTotalAll || 0)
    : Number(state.data?.corpusCount || 0);
  setBadgeWithBounce($("navSkeletonBadge"), corpusCount + (state.data.sharedPatterns?.length || 0));
  setBadgeWithBounce($("navCampaignBadge"), (state.campaignsSummary || []).length);
  if ($("campaignCorpusAvailBadge")) {
    $("campaignCorpusAvailBadge").textContent = `素材DB ${corpusCount}件`;
  }
  if ($("corpusQuickMeta")) {
    $("corpusQuickMeta").textContent = `素材DB ${corpusCount}件 ／ 1行目骨格 ${state.data.sharedPatterns?.length || 0}件`;
  }
  const totalPast = (state.data.posts?.length || 0) + (state.data.generations?.length || 0);
  const patternCount = state.data.sharedPatterns?.length || 0;
  const memoCount = state.data.revisions?.length || 0;
  const vkbCount = Number(state.vaultKbConfig?.totalCount ?? state.data?.vaultKbConfig?.totalCount ?? 0);
  setBadgeWithBounce($("navVaultKbBadge"), vkbCount);
  setBadgeWithBounce($("navPostBadge"), totalPast);
  setBadgeWithBounce($("navMemoBadge"), memoCount);
  setBadgeWithBounce($("navDbBadge"), corpusCount + patternCount + totalPast + memoCount + vkbCount);
  setBadgeWithBounce($("navCharBadge"), state.data.characters.length);
  setBadgeWithBounce($("navDmBadge"), (state.data.dmLeads || []).length);
  setBadgeWithBounce($("navGroupBadge"), (state.data.knowledgeAssets || []).length);

  const syncMobileBadge = (id, val) => {
    const el = $(id);
    if (!el) return;
    const n = Number(val) || 0;
    el.textContent = n > 99 ? "99+" : String(n);
    el.classList.toggle("is-zero", n <= 0);
  };
  syncMobileBadge("mNavCampaignBadge", (state.campaignsSummary || []).length);
  syncMobileBadge("mNavDmBadge", (state.data.dmLeads || []).length);
  syncMobileBadge("mNavDbBadge", corpusCount + patternCount + totalPast + memoCount + vkbCount);
}

function renderPersonaSwitcher() {
  const wrap = $("personaSwitcher");
  wrap.innerHTML =
    state.data.characters
      .map((c) => {
        const active = c.id === state.activeCharId ? "active" : "";
        const bg = sealColorFor(c.id);
        const sealHtml = c.avatarDataUrl
          ? `<span class="avatar-seal" style="background:transparent;padding:0;overflow:hidden;"><img src="${escapeHtml(c.avatarDataUrl)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%;display:block;" /></span>`
          : `<span class="avatar-seal" style="background:${bg}">${escapeHtml(sealInitial(c.name))}</span>`;
        return `
        <button class="persona-chip ${active}" data-char-id="${escapeHtml(c.id)}" type="button">
          ${sealHtml}
          <span>${escapeHtml(c.name)}</span>
        </button>`;
      })
      .join("") +
    `<button class="persona-chip" id="btnTopAddChar" title="新規キャラクター作成" type="button">＋新規</button>`;

  wrap.querySelectorAll(".persona-chip[data-char-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeCharId = btn.dataset.charId;
      renderAll();
      showToast(`キャラクターを「${getActiveCharacter()?.name}」に切り替えました`);
    });
  });

  $("btnTopAddChar").addEventListener("click", () => {
    switchMainView("characters");
    loadCharacterToEditor(null);
  });

  // 誤垢ゼロゲート：現在アクティブなキャラの固有色をアプリ全体の --persona-color へ即時反映
  const activePersonaColor = state.activeCharId ? sealColorFor(state.activeCharId) : "#dc3c32";
  document.documentElement.style.setProperty("--persona-color", activePersonaColor);
  if (typeof renderStudioPromoBanner === "function") {
    renderStudioPromoBanner();
  }
  if (typeof renderCharacterXListsBar === "function") {
    renderCharacterXListsBar();
  }
  if (typeof renderStarterHubPanel === "function") {
    renderStarterHubPanel();
  }
}

/* ============================================================================
 * チーム共有・公開範囲・再利用・2軸分析（国語×バズ）・サムネイル一発生成 共通ヘルパー
 * ============================================================================ */
function getActiveGroupRoster() {
  if (Array.isArray(state.data?.activeGroupMembers) && state.data.activeGroupMembers.length) {
    return state.data.activeGroupMembers;
  }
  const g = getActiveGroup();
  if (Array.isArray(g?.members) && g.members.length) {
    return g.members.map((m, i) => ({
      memberKey: m.memberKey || `m_${i}`,
      displayName: m.displayName || "メンバー",
      role: m.role || "member",
      isSelf: Boolean(m.isSelf),
    }));
  }
  return [];
}

function populateMemberFilterSelects() {
  const roster = getActiveGroupRoster();
  document.querySelectorAll("select.team-member-filter").forEach((sel) => {
    const prev = sel.value || "all";
    const memberOpts = roster
      .filter((m) => !m.isSelf)
      .map(
        (m) =>
          `<option value="${escapeHtml(m.memberKey || m.displayName)}">${escapeHtml(m.displayName)} の投稿・資産</option>`
      )
      .join("");
    sel.innerHTML =
      `<option value="all">全作成者${roster.length ? `（チーム${roster.length}名）` : ""}</option>` +
      `<option value="mine">自分のみ</option>` +
      memberOpts;
    if ([...sel.options].some((o) => o.value === prev)) {
      sel.value = prev;
    } else {
      sel.value = "all";
    }
  });
}

function matchesMemberAndVisibilityFilter(item, { memberVal = "all", visVal = "all" } = {}) {
  const vis = item?.visibility === "private" ? "private" : "group";
  if (visVal && visVal !== "all" && vis !== visVal) return false;
  if (!memberVal || memberVal === "all") return true;
  if (memberVal === "mine") return item?.isMine !== false && item?.memberKey !== "seed";
  return item?.memberKey === memberVal || item?.authorName === memberVal;
}

function renderAuthorAndVisBadgesHtml(item, { interactiveVisAttr = "" } = {}) {
  if (!item) return "";
  const isSeed = item.ownerToken === "public_seed" || item.memberKey === "seed";
  const isMine = !isSeed && item.isMine !== false;
  const authorLabel = isSeed
    ? item.authorName || "共通初期テンプレ"
    : item.authorName || (isMine ? getActiveCharacter()?.name || "自分" : "メンバー");
  const vis = item.visibility === "private" ? "private" : "group";
  const authorBadge = `<span class="team-author-pill ${isMine ? "" : "is-other"}">${ico("user", 11)} ${escapeHtml(authorLabel)}${isMine && getActiveGroup() ? " (自分)" : ""}</span>`;
  if (isSeed) return authorBadge;

  const visIcon = ico(vis === "private" ? "lock" : "users", 11);
  const visText = vis === "private" ? "個人限定" : "チーム共有";
  const visCls = vis === "private" ? "is-private" : "is-group";
  if (interactiveVisAttr && isMine) {
    return `${authorBadge}<button class="vis-toggle-pill ${visCls}" ${interactiveVisAttr} type="button" data-tip="クリックで「チーム共有 ⇄ 個人限定」を切り替え">${visIcon} <span>${visText}</span></button>`;
  }
  return `${authorBadge}<span class="vis-toggle-pill ${visCls}" style="cursor:default;">${visIcon} <span>${visText}</span></span>`;
}

function useItemAsModelWithMyChar({ text = "", mediaType = "post", subType = "", authorName = "" } = {}) {
  const clean = String(text || "").trim();
  if (!clean) return showToast("お手本にする本文が空です");
  const myChar = getActiveCharacter();
  switchMainView("studio");
  if (mediaType === "article") {
    switchMode("article");
    if (subType && ARTICLE_SUBTYPES.includes(subType) && $("studioSubType")) {
      $("studioSubType").value = subType;
      syncSubTypeDependentUi();
    }
    if ($("refArticleDetails")) $("refArticleDetails").open = true;
    if ($("referenceArticle")) $("referenceArticle").value = clean;
    saveWorkspaceDraft();
    $("articleTopic")?.focus();
  } else {
    switchMode("remodel");
    if (subType && STUDIO_POST_SUBTYPES.includes(subType) && $("studioSubType")) {
      $("studioSubType").value = subType;
      syncSubTypeDependentUi();
    }
    if ($("remodelReference")) $("remodelReference").value = clean;
    saveWorkspaceDraft();
    $("remodelTopic")?.focus();
  }
  showToast(
    `${authorName ? `${authorName}さんの` : ""}投稿をお手本にセットしました！「${myChar?.name || "自分のキャラ"}」の口調で書けます`
  );
}

async function duplicateItemToMyStudio({
  text = "",
  mediaType = "post",
  subType = "",
  twoAxisAnalysis = null,
  images = [],
  sourceAuthor = "",
} = {}) {
  const clean = String(text || "").trim();
  if (!clean) return showToast("複製する本文が空です");
  const isArt = mediaType === "article";
  const myChar = getActiveCharacter();
  const effSubType = subType || (isArt ? "𝕏記事" : "短文ポスト");
  const vis = $("studioVisibilitySelect")?.value || "group";

  const res = await api("/api/generations", {
    method: "POST",
    body: JSON.stringify({
      mode: isArt ? "article" : "post",
      subType: effSubType,
      visibility: vis,
      characterId: myChar?.id || state.activeCharId || "",
      characterName: myChar?.name || "",
      inputSummary: `${sourceAuthor ? `${sourceAuthor}作から複製: ` : ""}${firstLineOf(clean).slice(0, 60)}`,
      inputs: isArt ? { topic: firstLineOf(clean) } : { draft: clean },
      result: isArt
        ? {
            titles: [firstLineOf(clean)],
            articleMarkdown: clean,
            mainDraft: clean,
            imagePrompts: buildDefaultArticleImagePrompts(clean, myChar),
            derivativePosts: [],
            twoAxisAnalysis: twoAxisAnalysis || null,
          }
        : {
            mainDraft: clean,
            drafts: [{ patternTitle: effSubType, content: clean, hookAlternatives: [] }],
            twoAxisAnalysis: twoAxisAnalysis || null,
          },
      images: Array.isArray(images) ? images : [],
    }),
  });

  if (Array.isArray(res.generations)) state.data.generations = res.generations;
  if (res.generation) {
    state.lastGeneration = res.generation;
    switchMainView("studio");
    switchMode(isArt ? "article" : "post");
    if ($("studioSubType") && [...$("studioSubType").options].some((o) => o.value === effSubType)) {
      $("studioSubType").value = effSubType;
      syncSubTypeDependentUi();
    }
    saveWorkspaceDraft({ lastGenerationId: res.generation.id });
    renderAll();
    displayGeneration(res.generation);
    $("mainEditor")?.focus();
    showToast(`「${myChar?.name || "自分"}」の制作画面に複製して開きました`);
  }
}

function hasValidTwoAxisData(ta) {
  if (!ta || typeof ta !== "object") return false;
  const k = ta.kokugo || {};
  const b = ta.buzz || {};
  return Boolean(
    k.summary || k.rhythmAndTempo || k.wordChoice || k.sentenceEnding ||
    b.summary || b.hookMechanism || b.emotionalArc || b.saveShareTrigger
  );
}

function renderTwoAxisWidgetHtml(twoAxis, { titleLabel = "2軸分析データ（国語表現面 × バズ面）" } = {}) {
  const hasData = hasValidTwoAxisData(twoAxis);
  if (!hasData) {
    return `
      <div class="two-axis-empty">
        <div>
          <strong style="display:inline-flex;align-items:center;gap:5px;color:var(--text);">${ico("sparkle", 14)} ${escapeHtml(titleLabel)}</strong>
          <div class="sub-note" style="margin-top:2px;">「国語表現面（リズム・語彙・語尾）」と「バズ面（1行目フック・感情曲線・保存要因）」をボタン1つでAI解剖＆DB保存します。</div>
        </div>
        <button class="btn btn-primary btn-sm btn-run-two-axis" type="button">
          ${ico("sparkle", 13)} <span>AIで2軸分析する</span>
        </button>
      </div>`;
  }

  const k = twoAxis.kokugo || {};
  const b = twoAxis.buzz || {};
  const phrases = Array.isArray(k.effectivePhrases) ? k.effectivePhrases.filter(Boolean) : [];
  return `
    <div class="two-axis-head">
      <strong style="font-size:13px;display:inline-flex;align-items:center;gap:6px;">
        ${ico("sparkle", 14)} ${escapeHtml(titleLabel)}
      </strong>
      <button class="btn btn-secondary btn-sm btn-run-two-axis" type="button" data-tip="現在の本文で2軸分析を再実行して保存">
        ${ico("refresh", 12)} <span>2軸AI再分析</span>
      </button>
    </div>
    <div class="two-axis-grid">
      <div class="two-axis-col axis-kokugo">
        <div class="two-axis-col-title"><span class="tag tag-jade">国語表現面</span><span>文章の呼吸・語彙・リズム</span></div>
        ${k.summary ? `<div class="two-axis-summary">${escapeHtml(k.summary)}</div>` : ""}
        ${k.rhythmAndTempo ? `<div class="two-axis-kv"><span>リズム・間</span><span>${escapeHtml(k.rhythmAndTempo)}</span></div>` : ""}
        ${k.wordChoice ? `<div class="two-axis-kv"><span>語彙・具体度</span><span>${escapeHtml(k.wordChoice)}</span></div>` : ""}
        ${k.sentenceEnding ? `<div class="two-axis-kv"><span>語尾・断言力</span><span>${escapeHtml(k.sentenceEnding)}</span></div>` : ""}
        ${
          phrases.length
            ? `<div class="two-axis-phrases">${phrases.map((p) => `<span class="two-axis-phrase-chip">「${escapeHtml(p)}」</span>`).join("")}</div>`
            : ""
        }
      </div>
      <div class="two-axis-col axis-buzz">
        <div class="two-axis-col-title"><span class="tag tag-accent">バズ面</span><span>フック・感情曲線・拡散構造</span></div>
        ${b.summary ? `<div class="two-axis-summary">${escapeHtml(b.summary)}</div>` : ""}
        ${b.hookMechanism ? `<div class="two-axis-kv"><span>1行目フック</span><span>${escapeHtml(b.hookMechanism)}</span></div>` : ""}
        ${b.emotionalArc ? `<div class="two-axis-kv"><span>感情の動き</span><span>${escapeHtml(b.emotionalArc)}</span></div>` : ""}
        ${b.saveShareTrigger ? `<div class="two-axis-kv"><span>保存・拡散軸</span><span>${escapeHtml(b.saveShareTrigger)}</span></div>` : ""}
        ${b.funnelRole ? `<div class="two-axis-kv"><span>ファネル役割</span><span>${escapeHtml(b.funnelRole)}</span></div>` : ""}
      </div>
    </div>`;
}

function bindTwoAxisAnalyzeButton(containerEl, { targetKind = "", targetId = "", getText, mediaType = "post", title = "", onUpdated } = {}) {
  if (!containerEl) return;
  const btn = containerEl.querySelector(".btn-run-two-axis");
  if (!btn) return;
  btn.addEventListener("click", () =>
    withSpinnerCheck(btn, async () => {
      const text = typeof getText === "function" ? String(getText() || "").trim() : "";
      if (!text && !targetId) {
        showToast("分析する本文を入力してください");
        return;
      }
      const prefs = loadBrowserPrefs();
      const res = await api("/api/analyze-two-axis", {
        method: "POST",
        body: JSON.stringify({
          targetKind,
          targetId,
          text,
          mediaType,
          title,
          geminiModel: prefs.geminiModel || state.config?.geminiModel || null,
        }),
      });
      if (Array.isArray(res.posts)) state.data.posts = res.posts;
      if (Array.isArray(res.generations)) state.data.generations = res.generations;
      if (Array.isArray(res.sharedPatterns)) state.data.sharedPatterns = res.sharedPatterns;
      if (typeof onUpdated === "function") {
        onUpdated(res.twoAxisAnalysis);
      } else {
        containerEl.innerHTML = renderTwoAxisWidgetHtml(res.twoAxisAnalysis);
        bindTwoAxisAnalyzeButton(containerEl, { targetKind, targetId, getText, mediaType, title, onUpdated });
      }
      showToast("国語表現面×バズ面の2軸分析を保存しました");
    })
  );
}

function extractHeadlineAndSubFromText(rawText = "") {
  const lines = String(rawText || "")
    .split(/\r?\n/)
    .map((l) => l.replace(/^#+\s*/, "").replace(/^[・\-*●■▶︎]+\s*/, "").trim())
    .filter((l) => l && !l.startsWith("![") && !l.startsWith("<!--"));
  const main = (lines[0] || "").slice(0, 22);
  const sub = (lines[1] || "").slice(0, 24);
  return { main, sub };
}

function syncCharAvatarStatusUi() {
  const c = getActiveCharacter();
  const customArt = state.articleCustomCharImg;
  const statusEl = $("articleCharAvatarStatus");
  if (statusEl) {
    if (customArt?.dataUrl) {
      statusEl.textContent = `個別画像: ${customArt.name || "設定済"}`;
    } else if (c?.avatarDataUrl) {
      statusEl.textContent = `${c.name} の登録アイコンを使用`;
    } else {
      statusEl.textContent = c?.characterVisualNote
        ? `外見メモ反映（設定画面で画像登録も可）`
        : "キャラ設定でアイコン登録可（未登録でもAI描画可）";
    }
  }
  $("btnClearArticleCustomCharImg")?.classList.toggle("hidden", !customArt?.dataUrl);

  const qPrev = $("quickThumbCharPreview");
  const customQ = state.quickThumbCharImg;
  if (qPrev) {
    const activeUrl = customQ?.dataUrl || c?.avatarDataUrl || "";
    if (activeUrl) {
      qPrev.innerHTML = `<span style="display:inline-flex;align-items:center;gap:6px;"><img src="${escapeHtml(activeUrl)}" alt="" style="width:24px;height:24px;border-radius:50%;object-fit:cover;" /><span>${escapeHtml(customQ ? `個別指定: ${customQ.name}` : `${c?.name || "キャラ"}のアイコンを使用`)}</span></span>`;
    } else {
      qPrev.textContent = c?.characterVisualNote
        ? `外見メモ「${c.characterVisualNote.slice(0, 24)}」を使用`
        : "キャラ設定でアイコン登録するとそのまま登場します";
    }
  }
  $("btnClearQuickThumbCharImg")?.classList.toggle("hidden", !customQ?.dataUrl);

  const qRefPrev = $("quickThumbRefPreview");
  const qRefHint = $("quickThumbRefEmptyHint");
  if (qRefPrev) {
    const refObj = state.quickThumbRefImage || state.globalRefImages[0] || null;
    if (refObj?.dataUrl) {
      qRefPrev.classList.remove("hidden");
      qRefHint?.classList.add("hidden");
      qRefPrev.innerHTML = `
        <div class="ref-thumb-chip">
          <img src="${escapeHtml(refObj.dataUrl)}" alt="お手本" data-zoom="${escapeHtml(refObj.dataUrl)}" />
          <span>お手本: ${escapeHtml((refObj.name || "参考サムネ").slice(0, 14))}</span>
          <button class="link-btn" id="btnClearQuickThumbRef" type="button">✕</button>
        </div>`;
      qRefPrev.querySelector("img[data-zoom]")?.addEventListener("click", (e) => openLightbox(e.target.dataset.zoom));
      qRefPrev.querySelector("#btnClearQuickThumbRef")?.addEventListener("click", () => {
        if (state.quickThumbRefImage) state.quickThumbRefImage = null;
        else state.globalRefImages.shift();
        renderGlobalRefThumbs();
        syncCharAvatarStatusUi();
      });
    } else {
      qRefPrev.classList.add("hidden");
      qRefPrev.innerHTML = "";
      qRefHint?.classList.remove("hidden");
    }
  }
}

async function runQuickThumbnailGeneration({ source = "studio", triggerBtn = null } = {}) {
  const isComposer = source === "composer";
  const size = (isComposer ? $("articleThumbnailRatio")?.value : $("quickThumbSize")?.value) || "1280x670";
  const charStyle = (isComposer ? $("articleCharStyle")?.value : $("quickThumbCharStyle")?.value) || "none";
  const fontPreset = (isComposer ? $("articleFontPreset")?.value : $("quickThumbFontPreset")?.value) || "bold_gothic";
  const fontCustom = ($("articleFontCustom")?.value || "").trim();
  const thumbMainText = (isComposer ? $("articleThumbMainText")?.value : $("quickThumbMainText")?.value || "").trim();
  const thumbSubText = (isComposer ? $("articleThumbSubText")?.value : $("quickThumbSubText")?.value || "").trim();
  const thumbTextNote = (isComposer ? $("articleThumbTextNote")?.value : $("quickThumbTextNote")?.value || "").trim();

  const sourceText = isComposer
    ? ($("articleTopic")?.value || $("mainEditor")?.value || thumbMainText || "").trim()
    : ($("mainEditor")?.value || $("articleTopic")?.value || $("postDraft")?.value || thumbMainText || "").trim();

  if (!sourceText && !thumbMainText) {
    showToast("サムネイルにする元ネタまたはサムネ文字を入力してください");
    return;
  }

  const outBox = isComposer ? $("composerQuickThumbPreview") : $("quickThumbOutputArea");
  const engine = getSelectedImageEngine();
  const refUrls = [];
  if (!isComposer && state.quickThumbRefImage?.dataUrl) refUrls.push(state.quickThumbRefImage.dataUrl);
  for (const gRef of state.globalRefImages) {
    if (gRef?.dataUrl && refUrls.length < 2) refUrls.push(gRef.dataUrl);
  }
  const activeChar = getActiveCharacter();
  const charImageDataUrl = isComposer
    ? state.articleCustomCharImg?.dataUrl || activeChar?.avatarDataUrl || ""
    : state.quickThumbCharImg?.dataUrl || activeChar?.avatarDataUrl || "";

  if (outBox) {
    outBox.classList.remove("hidden");
    outBox.innerHTML = `<span class="sub-note">${escapeHtml(engine.label)} でサムネイル（${escapeHtml(size === "1280x670" ? "note 1280×670px" : size)}）を一発生成しています...</span>`;
  }
  if (triggerBtn) triggerBtn.disabled = true;

  try {
    const res = await api("/api/images/generate", {
      method: "POST",
      body: JSON.stringify({
        quickThumbnail: true,
        provider: engine.provider,
        imageModel: engine.imageModel,
        characterId: state.activeCharId,
        text: sourceText,
        title: thumbMainText || firstLineOf(sourceText),
        size,
        fontPreset,
        fontCustom,
        charStyle,
        charVisualNote: activeChar?.characterVisualNote || "",
        charImageDataUrl: charStyle !== "none" ? charImageDataUrl : "",
        thumbMainText,
        thumbSubText,
        thumbTextNote,
        referenceImageDataUrls: refUrls,
        generationId: state.lastGeneration?.id || null,
        slot: "IMAGE_1",
        role: size === "1280x670" ? "note見出しサムネイル (1280×670)" : "サムネイル",
      }),
    });

    const img = res.image;
    if (img?.imageUrl && ["1280x670", "9:16", "16:9", "5:2"].includes(size)) {
      img.imageUrl = await ensureExactXAspectDataUrl(img.imageUrl, size);
    }

    if (Array.isArray(res.generations)) {
      state.data.generations = res.generations;
      const updatedGen = res.generations.find((g) => g.id === state.lastGeneration?.id);
      if (updatedGen) {
        state.lastGeneration = updatedGen;
        const lastSlotImg = (updatedGen.images || []).filter((x) => (x.slot || "IMAGE_1") === "IMAGE_1");
        if (lastSlotImg.length && img?.imageUrl) {
          lastSlotImg[lastSlotImg.length - 1].imageUrl = img.imageUrl;
        }
        if (updatedGen.mode === "article" && Array.isArray(updatedGen.result?.imagePrompts)) {
          state.slotActiveVersionIdx.IMAGE_1 = Math.max(0, lastSlotImg.length - 1);
          renderStoryboard(updatedGen.result.imagePrompts, updatedGen.images || []);
        }
      }
    }

    const dlName = size === "1280x670" ? `note-thumbnail-1280x670-${Date.now()}.png` : img?.filename || `thumbnail-${Date.now()}.png`;
    if (outBox && img?.imageUrl) {
      outBox.classList.remove("hidden");
      outBox.innerHTML = `
        <img src="${escapeHtml(img.imageUrl)}" alt="生成サムネイル" data-zoom="${escapeHtml(img.imageUrl)}" title="クリックで拡大確認" />
        <div style="display:flex;flex-direction:column;gap:6px;flex:1;min-width:180px;">
          <div>
            <span class="tag tag-jade">${size === "1280x670" ? "note公式 1280×670px" : escapeHtml(size)}</span>
            ${charStyle !== "none" ? `<span class="tag tag-accent">キャラ登場済</span>` : ""}
          </div>
          <div class="sub-note">クリックで拡大プレビューできます。文字や構図を変えて何度でも再生成可能です。</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-primary btn-sm btn-dl-quick-thumb" type="button">${ico("download", 14)} PNGをダウンロード</button>
          </div>
        </div>`;
      outBox.querySelector("img[data-zoom]")?.addEventListener("click", (e) => openLightbox(e.target.dataset.zoom));
      outBox.querySelector(".btn-dl-quick-thumb")?.addEventListener("click", () => {
        triggerImageDownload(img.imageUrl, dlName);
      });
    }
    showToast(size === "1280x670" ? "note見出しサムネイル（1280×670px）を生成しました！" : "サムネイルを一発生成しました！");
  } catch (err) {
    if (outBox) {
      outBox.classList.remove("hidden");
      outBox.innerHTML = `<span style="color:var(--accent);font-size:12.5px;">サムネイル生成エラー: ${escapeHtml(err.message)}</span>`;
    }
    showToast(err.message);
  } finally {
    if (triggerBtn) triggerBtn.disabled = false;
  }
}

function renderComposerPersona() {
  const c = getActiveCharacter();
  if (!c) return;
  const bg = sealColorFor(c.id);
  const memoCount = state.data.revisions.filter((r) => r.characterId === c.id).length;

  const applyAvatarEl = (el) => {
    if (!el) return;
    if (c.avatarDataUrl) {
      el.innerHTML = `<img src="${escapeHtml(c.avatarDataUrl)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%;display:block;" />`;
      el.style.background = "transparent";
      el.style.padding = "0";
      el.style.overflow = "hidden";
    } else {
      el.textContent = sealInitial(c.name);
      el.style.background = bg;
    }
  };

  applyAvatarEl($("composerAvatar"));
  $("composerPersonaName").textContent = c.name;
  $("composerPersonaSub").textContent = `${c.handle || "ID未設定"} ・ 一人称「${c.firstPerson}」`;
  $("composerMemoryBadge").textContent = `学習メモ ${memoCount}件`;

  applyAvatarEl($("previewAvatar"));
  $("previewName").textContent = c.name;
  $("previewHandle").textContent = c.handle || "";
}

/* ============================================================================
 * 「左に1行目リスト × 右にそのポスト全文が出現」マスター・ディテール骨格エクスプローラー
 *  - 左の行にカーソルを止める（ホバー）→ 右側にそのポスト全文とテンプレが即座に出現
 *  - クリック（タップ）→ 作成で使う骨格として選択ロック
 *  - タップを外す（選択解除）→ ロックが外れ、自動的に「1つ下のポスト」が右側に出現！
 * ============================================================================ */
function renderSkeletonExplorerCommon({
  pool,
  listEl,
  previewEl,
  previewIdKey,
  allowDelete = true,
}) {
  if (!pool.length) {
    listEl.innerHTML = `<div style="padding:16px;" class="sub-note">まだバズ投稿がストックされていません。右上の「＋ バズ投稿をここへ追加」から集めておくと、いつでも逆張り・引用・変換に使えます。</div>`;
    previewEl.innerHTML = `<div class="sub-note">バズ投稿をストックすると、ここに全文と1クリック作成ボタンが表示されます。</div>`;
    return;
  }

  // 有効なプレビュー対象IDを確保
  if (!state[previewIdKey] || !pool.some((p) => p.id === state[previewIdKey])) {
    state[previewIdKey] = state.selectedPatternIds.find((id) => pool.some((p) => p.id === id)) || pool[0].id;
  }

  const prevScrollTop = listEl.scrollTop;
  listEl.innerHTML = pool
    .map((p, idx) => {
      const isPinned = state.selectedPatternIds.includes(p.id);
      const isPreviewing = p.id === state[previewIdKey];
      const oneLine = p.firstLine || firstLineOf(p.samplePost || p.template || p.title);
      const handlePart = p.sourceHandle ? `${p.sourceHandle} · ` : "";
      const typeLabel = `${handlePart}${p.targetType === "article" ? "バズ記事" : "バズ投稿"}`;
      return `
      <button
        class="fl-row ${isPinned ? "pinned" : ""} ${isPreviewing ? "previewing" : ""} ${p.pinnedTop ? "top-pinned" : ""}"
        data-pat-id="${escapeHtml(p.id)}"
        data-idx="${idx}"
        type="button"
      >
        <span class="fl-check">${isPinned ? "✓" : ""}</span>
        <div style="min-width:0;flex:1;">
          <div class="fl-text">${p.pinnedTop ? `${ico("pin", 12)} ` : ""}${escapeHtml(oneLine)}</div>
          <div class="fl-submeta">
            <span>${escapeHtml(typeLabel)}</span>
            ${p.authorName ? `<span>・${escapeHtml(p.authorName)}</span>` : ""}
            ${p.visibility === "private" ? `<span style="color:var(--amber);">・個人限定</span>` : ""}
            ${p.sourceNote ? `<span>・${escapeHtml(String(p.sourceNote).slice(0, 18))}</span>` : ""}
            ${isPinned ? `<span style="color:var(--accent);font-weight:700;">・参照選択中</span>` : ""}
          </div>
        </div>
      </button>`;
    })
    .join("");
  if (prevScrollTop > 0) {
    listEl.scrollTop = prevScrollTop;
  }

  const currentPat = pool.find((p) => p.id === state[previewIdKey]) || pool[0];
  renderSkeletonRightPane(currentPat, previewEl, allowDelete);

  listEl.querySelectorAll(".fl-row").forEach((row) => {
    const id = row.dataset.patId;
    const idx = Number(row.dataset.idx);

    // カーソルを止めたら（ホバー）そのポストが右側に出現（タッチ端末ではタップ優先）
    row.addEventListener("mouseenter", () => {
      if (window.matchMedia && !window.matchMedia("(hover: hover)").matches) return;
      if (state[previewIdKey] === id) return;
      state[previewIdKey] = id;
      listEl.querySelectorAll(".fl-row").forEach((r) => r.classList.toggle("previewing", r.dataset.patId === id));
      const hoveredPat = pool.find((p) => p.id === id);
      if (hoveredPat) renderSkeletonRightPane(hoveredPat, previewEl, allowDelete);
    });

    // クリック（タップ）で選択 ／ タップを外したら1つ下のポストが右側に出現！
    row.addEventListener("click", () => {
      const wasPinned = state.selectedPatternIds.includes(id);
      if (wasPinned) {
        // タップ解除 → 1つ下のポストへ自動でフォーカス移動！
        state.selectedPatternIds = state.selectedPatternIds.filter((x) => x !== id);
        const nextItem = pool[idx + 1] || pool[0];
        state[previewIdKey] = nextItem ? nextItem.id : null;
      } else {
        if (currentTargetType() === "article") {
          state.selectedPatternIds = [id];
        } else {
          state.selectedPatternIds = [...state.selectedPatternIds, id].slice(0, 5);
          if (state.selectedPatternIds.length > state.batchCount) {
            state.batchCount = state.selectedPatternIds.length <= 3 ? 3 : 5;
            renderBatchButtons();
          }
        }
        state[previewIdKey] = id;
      }
      renderStudioSkeletonExplorer();
      renderFullSkeletonExplorer();
      updateGenerateButtonLabel();
    });
  });
}

function renderSkeletonRightPane(pat, previewEl, allowDelete = true) {
  if (!pat) {
    previewEl.innerHTML = "";
    return;
  }
  const fullBody = pat.samplePost || pat.template || pat.structure || "";
  const isVirtualCorpus = Boolean(pat._fromCorpusFav);
  const isSeed = pat.ownerToken === "public_seed" || pat.memberKey === "seed";
  const canModifyPat = !isVirtualCorpus && (isSeed || pat.isMine !== false);
  const isEditing = canModifyPat && state.editingPatId === pat.id;

  previewEl.innerHTML = `
    <div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
        <div class="pill-group">
          <span class="tag tag-accent">${ico("flame", 12)} ${pat.targetType === "article" ? "バズ記事" : "バズ投稿"}</span>
          ${renderAuthorAndVisBadgesHtml(pat, { interactiveVisAttr: !isVirtualCorpus && !isSeed && pat.isMine !== false ? 'data-toggle-pat-vis="1"' : "" })}
          ${pat.pinnedTop ? `<span class="tag tag-jade">${ico("pin", 12)} 上部固定</span>` : ""}
          ${pat.sourceHandle ? `<span class="tag tag-jade">${escapeHtml(pat.sourceHandle)}</span>` : ""}
          ${pat.sourceNote ? `<span class="tag">${escapeHtml(String(pat.sourceNote).slice(0, 28))}</span>` : ""}
        </div>
        <div style="display:flex;align-items:center;gap:6px;">
          ${
            canModifyPat
              ? `<button class="btn-ico sm btn-pin-skel ${pat.pinnedTop ? "is-active" : ""}" type="button" data-tip="${pat.pinnedTop ? "上部ピン固定を解除" : "ストック上部にピン固定"}" aria-label="ピン固定">${ico("pin", 14)}</button>
                 <button class="btn-ico sm btn-edit-skel ${isEditing ? "is-active" : ""}" type="button" data-tip="${isEditing ? "編集を閉じる" : "1行目・本文を編集"}" aria-label="編集">${ico("edit", 14)}</button>`
              : isVirtualCorpus
                ? `<span class="sub-note">素材DBお気に入り</span>`
                : ""
          }
          ${allowDelete && !isVirtualCorpus && pat.isMine !== false && !isSeed ? `<button class="btn-ico sm danger btn-del-skel" data-id="${escapeHtml(pat.id)}" type="button" data-tip="ストックから削除" aria-label="削除">${ico("trash", 14)}</button>` : ""}
        </div>
      </div>
      ${
        isEditing
          ? `<div class="buzz-inline-editor">
               <div class="field">
                 <label style="font-size:11.5px;">一覧の1行目見出し（{穴埋め}も自由に書き換えられます）</label>
                 <input type="text" class="inp-edit-pat-first" value="${escapeHtml(pat.firstLine || firstLineOf(fullBody))}" />
               </div>
               <div class="field">
                 <label style="font-size:11.5px;">ストック本文・骨格全文</label>
                 <textarea class="std-input inp-edit-pat-body" rows="4">${escapeHtml(fullBody)}</textarea>
               </div>
               <div class="inline-grid-2">
                 <input type="text" class="inp-edit-pat-handle" value="${escapeHtml(pat.sourceHandle || "")}" placeholder="@投稿者ID（任意）" />
                 <input type="text" class="inp-edit-pat-note" value="${escapeHtml(pat.sourceNote || "")}" placeholder="メモ（例：3万いいね）" />
               </div>
               <div style="display:flex;justify-content:flex-end;gap:6px;">
                 <button class="btn-ico sm btn-cancel-edit-skel" type="button" data-tip="キャンセル" aria-label="キャンセル">${ico("close", 14)}</button>
                 <button class="btn btn-primary btn-sm btn-save-edit-skel" type="button">${ico("check", 14)} 保存</button>
               </div>
             </div>`
          : `<div class="fl-preview-body">${escapeHtml(fullBody)}</div>`
      }
      ${!isVirtualCorpus ? `<div class="two-axis-widget skel-two-axis-box">${renderTwoAxisWidgetHtml(pat.twoAxisAnalysis)}</div>` : ""}
    </div>
    <div class="fl-preview-actions" style="flex-wrap:wrap;">
      <button class="btn btn-primary btn-sm btn-remodel-from-buzz" type="button">
        ${ico("pen", 14)} お手本にして自分のキャラで書く
      </button>
      <button class="btn btn-secondary btn-sm btn-dup-from-buzz" type="button">
        ${ico("copy", 14)} 自分の制作画面に複製して開く
      </button>
      <button class="btn btn-secondary btn-sm btn-anti-from-buzz" type="button">
        ${ico("flame", 14)} 逆張り作成
      </button>
      <button class="btn btn-secondary btn-sm btn-quote-from-buzz" type="button">
        ${ico("quote", 14)} 引用にセット
      </button>
      <button class="btn-ico sm btn-copy-sample" type="button" data-tip="全文をコピー" aria-label="全文コピー">${ico("copy", 14)}</button>
    </div>
  `;

  previewEl.querySelector("[data-toggle-pat-vis]")?.addEventListener("click", async () => {
    const nextVis = pat.visibility === "private" ? "group" : "private";
    const res = await api(`/api/patterns/${encodeURIComponent(pat.id)}`, {
      method: "PUT",
      body: JSON.stringify({ visibility: nextVis }),
    });
    if (Array.isArray(res.sharedPatterns)) state.data.sharedPatterns = res.sharedPatterns;
    renderStudioSkeletonExplorer();
    renderFullSkeletonExplorer();
    showToast(nextVis === "private" ? "この骨格を「個人限定」に変更しました" : "この骨格を「チーム共有」に変更しました");
  });

  previewEl.querySelector(".btn-dup-from-buzz")?.addEventListener("click", () => {
    duplicateItemToMyStudio({
      text: fullBody,
      mediaType: pat.targetType === "article" ? "article" : "post",
      twoAxisAnalysis: pat.twoAxisAnalysis || null,
      sourceAuthor: pat.authorName || pat.sourceHandle || "",
    });
  });

  const skelTaBox = previewEl.querySelector(".skel-two-axis-box");
  if (skelTaBox && !isVirtualCorpus) {
    bindTwoAxisAnalyzeButton(skelTaBox, {
      targetKind: isSeed ? "" : "pattern",
      targetId: isSeed ? "" : pat.id,
      getText: () => fullBody,
      mediaType: pat.targetType === "article" ? "article" : "post",
      title: pat.firstLine || pat.title || "",
      onUpdated: (ta) => {
        pat.twoAxisAnalysis = ta;
        renderSkeletonRightPane(pat, previewEl, allowDelete);
      },
    });
  }

  previewEl.querySelector(".btn-pin-skel")?.addEventListener("click", async () => {
    try {
      const res = await api(`/api/patterns/${encodeURIComponent(pat.id)}`, {
        method: "PUT",
        body: JSON.stringify({ pinnedTop: !pat.pinnedTop }),
      });
      if (Array.isArray(res.sharedPatterns)) state.data.sharedPatterns = res.sharedPatterns;
      if (res.pattern?.id) state.studioPreviewPatId = res.pattern.id;
      renderStudioSkeletonExplorer();
      renderFullSkeletonExplorer();
      showToast(res.pattern?.pinnedTop ? "ストックの上部にピン固定しました" : "ピン固定を解除しました");
    } catch (err) {
      alert(err.message);
    }
  });

  previewEl.querySelector(".btn-edit-skel")?.addEventListener("click", () => {
    state.editingPatId = state.editingPatId === pat.id ? null : pat.id;
    renderSkeletonRightPane(pat, previewEl, allowDelete);
  });

  previewEl.querySelector(".btn-cancel-edit-skel")?.addEventListener("click", () => {
    state.editingPatId = null;
    renderSkeletonRightPane(pat, previewEl, allowDelete);
  });

  previewEl.querySelector(".btn-save-edit-skel")?.addEventListener("click", async (e) => {
    const saveBtn = e.currentTarget;
    await withSpinnerCheck(saveBtn, async () => {
      const nextFirst = previewEl.querySelector(".inp-edit-pat-first")?.value.trim() || "";
      const nextBody = previewEl.querySelector(".inp-edit-pat-body")?.value.trim() || "";
      const nextHandle = previewEl.querySelector(".inp-edit-pat-handle")?.value.trim() || "";
      const nextNote = previewEl.querySelector(".inp-edit-pat-note")?.value.trim() || "";
      const res = await api(`/api/patterns/${encodeURIComponent(pat.id)}`, {
        method: "PUT",
        body: JSON.stringify({
          firstLine: nextFirst || firstLineOf(nextBody),
          samplePost: nextBody,
          template: nextBody,
          sourceHandle: nextHandle,
          sourceNote: nextNote,
        }),
      });
      if (Array.isArray(res.sharedPatterns)) state.data.sharedPatterns = res.sharedPatterns;
      if (res.pattern?.id) state.studioPreviewPatId = res.pattern.id;
      state.editingPatId = null;
      renderStudioSkeletonExplorer();
      renderFullSkeletonExplorer();
      showToast("バズ投稿ストックの内容を更新しました");
    });
  });

  previewEl.querySelector(".btn-copy-sample")?.addEventListener("click", async () => {
    await navigator.clipboard.writeText(fullBody);
    showToast("バズ投稿全文をコピーしました");
  });

  previewEl.querySelector(".btn-quote-from-buzz")?.addEventListener("click", () => {
    switchMainView("studio");
    switchMode("quote");
    if ($("quoteSourceHandle") && pat.sourceHandle) {
      $("quoteSourceHandle").value = pat.sourceHandle;
    }
    if ($("quoteSourcePost")) {
      $("quoteSourcePost").value = fullBody;
    }
    saveWorkspaceDraft();
    $("quoteMyTake")?.focus();
    showToast("引用ポスト欄にバズ投稿をセットしました");
  });

  previewEl.querySelector(".btn-remodel-from-buzz")?.addEventListener("click", () => {
    useItemAsModelWithMyChar({
      text: fullBody,
      mediaType: pat.targetType === "article" ? "article" : "post",
      authorName: pat.authorName || pat.sourceHandle || "",
    });
  });

  previewEl.querySelector(".btn-anti-from-buzz")?.addEventListener("click", () => {
    switchMainView("studio");
    if (state.antiLevel === "off") {
      state.antiLevel = "sharp";
    }
    renderAntiModeControls();
    if (pat.targetType === "article") {
      switchMode("article");
      $("referenceArticle").value = fullBody;
      if ($("antiTargetClaim")) $("antiTargetClaim").value = firstLineOf(fullBody).slice(0, 120);
      $("articleTopic").focus();
    } else if (pat.sourceHandle || state.activeMode === "quote") {
      switchMode("quote");
      if ($("quoteSourceHandle")) $("quoteSourceHandle").value = pat.sourceHandle || $("quoteSourceHandle").value || "";
      if ($("quoteSourcePost")) $("quoteSourcePost").value = fullBody;
      if ($("quoteAngle")) $("quoteAngle").value = "逆張り・アンチテーゼ（元投稿の主張をひっくり返す）";
      $("antiCustomNote")?.focus();
    } else {
      switchMode("post");
      if ($("antiTargetClaim")) $("antiTargetClaim").value = fullBody.slice(0, 280);
      if (!$("postDraft").value.trim()) {
        $("postDraft").value = `【逆張り元バズ投稿】\n${fullBody}\n\n【自分の逆張りポイント・本音】\n`;
      }
      $("antiCustomNote")?.focus();
    }
    saveWorkspaceDraft();
    showToast("アンチ・逆張りモードをONにしました！強さや共感加減を自由に選んで作成できます");
  });

  previewEl.querySelector(".btn-del-skel")?.addEventListener("click", async () => {
    if (!confirm("このバズ投稿ストックを削除しますか？")) return;
    const res = await api(`/api/patterns/${pat.id}`, { method: "DELETE" });
    state.data.sharedPatterns = res.sharedPatterns;
    state.selectedPatternIds = state.selectedPatternIds.filter((x) => x !== pat.id);
    renderAll();
    showToast("ストックから削除しました");
  });
}

function currentTargetType() {
  return state.activeMode === "article" ? "article" : "post";
}

const BUZZ_PANEL_PREFS_KEY = "honjin_buzz_panel_prefs_v1";

function loadBuzzPanelPrefs() {
  try {
    const raw = JSON.parse(localStorage.getItem(BUZZ_PANEL_PREFS_KEY) || "{}");
    if (raw && typeof raw === "object") {
      if (["all", "pinned_top", "manual_only", "with_corpus_fav"].includes(raw.filter)) {
        state.buzzPanelFilter = raw.filter;
      }
      if (["sm", "md", "lg"].includes(raw.size)) {
        state.buzzPanelSize = raw.size;
      }
      if (typeof raw.defaultCollapsed === "boolean") {
        state.buzzPanelDefaultCollapsed = raw.defaultCollapsed;
      }
    }
  } catch {}
}

function saveBuzzPanelPrefs() {
  try {
    localStorage.setItem(
      BUZZ_PANEL_PREFS_KEY,
      JSON.stringify({
        filter: state.buzzPanelFilter,
        size: state.buzzPanelSize,
        defaultCollapsed: state.buzzPanelDefaultCollapsed,
      })
    );
  } catch {}
}

function syncBuzzCustomControls() {
  const card = $("studioTopSkeletonCard");
  if (card) {
    card.classList.toggle("size-sm", state.buzzPanelSize === "sm");
    card.classList.toggle("size-lg", state.buzzPanelSize === "lg");
  }
  document.querySelectorAll("#buzzFilterPills [data-bfilter]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.bfilter === state.buzzPanelFilter);
  });
  document.querySelectorAll("#buzzSizePills [data-bsize]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.bsize === state.buzzPanelSize);
  });
  if ($("chkBuzzDefaultCollapsed")) {
    $("chkBuzzDefaultCollapsed").checked = Boolean(state.buzzPanelDefaultCollapsed);
  }
}

function renderStudioSkeletonExplorer() {
  syncBuzzCustomControls();
  const tType = currentTargetType();
  let pool = (state.data?.sharedPatterns || []).filter((p) => (p.targetType || "post") === tType);

  if (state.buzzPanelFilter === "pinned_top") {
    pool = pool.filter((p) => Boolean(p.pinnedTop));
  } else if (state.buzzPanelFilter === "manual_only") {
    pool = pool.filter(
      (p) => Boolean(p.pinnedTop) || (!p.autoExtracted && !String(p.sourceNote || "").includes("自動保存"))
    );
  } else if (state.buzzPanelFilter === "with_corpus_fav") {
    if (!state.corpusLoadedOnce && typeof loadCorpusList === "function") {
      loadCorpusList();
    }
    const favCorpus = (state.corpusItems || [])
      .filter((c) => c.liked && (tType === "article" ? c.itemType === "article" : c.itemType !== "article"))
      .map((c) => ({
        id: `cfav_${c.id}`,
        _fromCorpusFav: true,
        targetType: tType,
        pinnedTop: true,
        firstLine: c.title || firstLineOf(c.originalText),
        samplePost: c.originalText,
        template: c.originalText,
        sourceHandle: c.sourceHandle || "",
        sourceNote: "素材DBお気に入り",
      }));
    pool = [...favCorpus, ...pool];
  }

  pool = [...pool].sort((a, b) => (b.pinnedTop ? 1 : 0) - (a.pinnedTop ? 1 : 0));

  const validIds = new Set(pool.map((p) => p.id));
  state.selectedPatternIds = state.selectedPatternIds.filter((id) => validIds.has(id));

  const selectedCount = state.selectedPatternIds.length;
  $("studioSelectedCountBadge").textContent =
    selectedCount > 0 ? `${selectedCount}件適用中` : `ストック ${pool.length}件`;
  $("btnStudioRefDrawerToggle")?.classList.toggle("has-selection", selectedCount > 0);

  renderSkeletonExplorerCommon({
    pool,
    listEl: $("studioFlList"),
    previewEl: $("studioFlPreview"),
    previewIdKey: "studioPreviewPatId",
    allowDelete: true,
  });
}

function renderFullSkeletonExplorer() {
  const all = state.data?.sharedPatterns || [];
  const memberVal = $("skeletonMemberFilter")?.value || "all";
  const visVal = $("skeletonVisibilityFilter")?.value || "all";
  const pool = all.filter((p) => {
    if (state.skeletonTabFilter !== "all" && (p.targetType || "post") !== state.skeletonTabFilter) return false;
    if (!matchesMemberAndVisibilityFilter(p, { memberVal, visVal })) return false;
    return true;
  });

  renderSkeletonExplorerCommon({
    pool,
    listEl: $("fullSkeletonList"),
    previewEl: $("fullSkeletonPreview"),
    previewIdKey: "fullPreviewPatId",
    allowDelete: true,
  });
}

/* ===== Studio Controls ===== */
function syncAdvActiveBadge() {
  const hasInputs = ["optAudience", "optCta", "optConstraints", "optExtraFacts"].some(
    (k) => $(k)?.value.trim()
  );
  const nonDefaultRoute = Boolean(state.activeRouteId && state.activeRouteId !== "attention");
  $("advActiveBadge")?.classList.toggle("hidden", !(hasInputs || nonDefaultRoute));
}

function renderRouteChips() {
  const routes = state.knowledge.routes || [];
  const wrap = $("routeChips");
  wrap.innerHTML = routes
    .map((r) => {
      const meta = ROUTE_META[r.id] || { label: r.id, desc: r.goal };
      const active = r.id === state.activeRouteId ? "active" : "";
      return `<button class="route-chip ${active}" data-route="${escapeHtml(r.id)}" type="button">${escapeHtml(meta.label)}</button>`;
    })
    .join("");

  $("routeCaption").textContent = ROUTE_META[state.activeRouteId]?.desc || "";
  syncAdvActiveBadge();

  wrap.querySelectorAll(".route-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeRouteId = btn.dataset.route;
      renderRouteChips();
    });
  });
}

function renderBatchButtons() {
  $("batchFieldWrap").classList.toggle("hidden", state.activeMode === "article");
  document.querySelectorAll(".batch-btn").forEach((btn) => {
    btn.classList.toggle("active", Number(btn.dataset.batch) === state.batchCount);
  });
}

function renderHistorySelect() {
  const gens = state.data.generations || [];
  const sel = $("historySelect");
  if (!gens.length) {
    sel.classList.add("hidden");
    return;
  }
  sel.classList.remove("hidden");
  sel.innerHTML =
    `<option value="">最近の制作履歴（${gens.length}件）</option>` +
    gens
      .map((g) => {
        const label = `[${g.subType || g.mode}] ${firstLineOf(extractGenMainText(g)).slice(0, 22)}`;
        return `<option value="${escapeHtml(g.id)}" ${state.lastGeneration?.id === g.id ? "selected" : ""}>${escapeHtml(label)}</option>`;
      })
      .join("");
}

function getUnifiedPastItems() {
  const gens = (state.data?.generations || []).map((g) => ({
    uid: `gen:${g.id}`,
    sourceKind: "generation",
    rawId: g.id,
    mediaType: g.mode === "article" || g.mediaType === "article" ? "article" : "post",
    subType: g.subType || (g.mode === "article" ? "𝕏記事" : "短文ポスト"),
    outcome: "normal",
    characterId: g.characterId || "",
    characterName: g.characterName || state.data.characters.find((c) => c.id === g.characterId)?.name || "",
    authorName: g.authorName || g.characterName || "",
    memberKey: g.memberKey || "",
    isMine: g.isMine !== false,
    visibility: g.visibility || "group",
    twoAxisAnalysis: g.result?.twoAxisAnalysis || null,
    content: extractGenMainText(g),
    images: Array.isArray(g.images) ? g.images : [],
    createdAt: g.updatedAt || g.createdAt || "",
    genRef: g,
  }));

  const stocks = (state.data?.posts || []).map((p) => ({
    uid: `post:${p.id}`,
    sourceKind: "stock",
    rawId: p.id,
    mediaType: p.mediaType === "article" ? "article" : "post",
    subType: p.subType || p.category || (p.mediaType === "article" ? "𝕏記事" : "短文ポスト"),
    outcome: p.outcome || "normal",
    characterId: p.characterId || "",
    characterName: state.data.characters.find((c) => c.id === p.characterId)?.name || "",
    authorName: p.authorName || "",
    memberKey: p.memberKey || "",
    isMine: p.isMine !== false,
    visibility: p.visibility || "group",
    twoAxisAnalysis: p.twoAxisAnalysis || null,
    content: p.content || "",
    images: [],
    createdAt: p.updatedAt || p.createdAt || "",
    postRef: p,
  }));

  return [...gens, ...stocks].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}

function renderQuickResumeBar() {
  const bar = $("quickResumeBar");
  if (!bar) return;
  const all = getUnifiedPastItems();
  const pastPosts = all.filter((x) => x.mediaType === "post");
  const pastArticles = all.filter((x) => x.mediaType === "article");

  if (!all.length) {
    bar.classList.add("hidden");
    return;
  }
  bar.classList.remove("hidden");

  const postSel = $("quickResumePostSelect");
  const artSel = $("quickResumeArticleSelect");

  postSel.innerHTML =
    `<option value="">過去のポストを開く（${pastPosts.length}件）</option>` +
    pastPosts
      .slice(0, 40)
      .map((item) => {
        const mark = state.lastGeneration && item.uid === `gen:${state.lastGeneration.id}` ? "● " : "";
        return `<option value="${escapeHtml(item.uid)}">${escapeHtml(`${mark}[${item.subType}] ${firstLineOf(item.content).slice(0, 22)}`)}</option>`;
      })
      .join("");

  artSel.innerHTML =
    `<option value="">過去の記事を開く（${pastArticles.length}件）</option>` +
    pastArticles
      .slice(0, 40)
      .map((item) => {
        const imgBadge = item.images.length ? `${item.images.length} ` : "";
        const mark = state.lastGeneration && item.uid === `gen:${state.lastGeneration.id}` ? "● " : "";
        return `<option value="${escapeHtml(item.uid)}">${escapeHtml(`${mark}${imgBadge}${firstLineOf(item.content).slice(0, 22)}`)}</option>`;
      })
      .join("");
}

function buildDefaultArticleImagePrompts(articleText = "", char = null) {
  const headline = firstLineOf(articleText);
  const styleRule =
    char?.imageStyleRule ||
    "手書きノートまとめ（グラレコ風／白罫線ノート・手書き風マーカー・蛍光ペン・フロー図・赤チェック）。スマホで見やすい余白とコントラスト。";
  return [
    {
      slot: "IMAGE_1",
      role: "サムネイル（記事冒頭）",
      placement: "記事冒頭",
      size: "1536x1024",
      prompt: `記事タイトル「${headline}」の内容が一目で伝わるサムネイル図解。${styleRule}`,
    },
    {
      slot: "IMAGE_2",
      role: "本文図解1（課題と原因の比較）",
      placement: "本文中盤",
      size: "1536x1024",
      prompt: `「${headline}」におけるBefore（消耗・失敗パターン）とAfter（解決する仕組み）を左右対比でわかりやすく整理した図解。${styleRule}`,
    },
    {
      slot: "IMAGE_3",
      role: "本文図解2（実践ステップまとめ）",
      placement: "本文後半",
      size: "1536x1024",
      prompt: `「${headline}」を今日から実践する3ステップのフロー図まとめ。${styleRule}`,
    },
  ];
}

async function resumeWorkItemInStudio(uid) {
  const all = getUnifiedPastItems();
  const item = all.find((x) => x.uid === uid);
  if (!item) return;

  // 他メンバーの制作履歴・ストックを開く場合は安全のため自分のキャラ名義へ自動複製して開く
  if (item.isMine === false) {
    return duplicateItemToMyStudio({
      text: item.content,
      mediaType: item.mediaType,
      subType: item.subType,
      twoAxisAnalysis: item.twoAxisAnalysis,
      images: item.images,
      sourceAuthor: item.authorName,
    });
  }

  let targetGen = item.genRef || null;

  // ストック記事・ポストでまだ制作セッションがない場合は、そのまま編集＆画像生成できる制作セッションを作る
  if (!targetGen && item.postRef) {
    const p = item.postRef;
    const isArt = p.mediaType === "article";
    const char = state.data.characters.find((c) => c.id === p.characterId) || getActiveCharacter();
    const res = await api("/api/generations", {
      method: "POST",
      body: JSON.stringify({
        mode: isArt ? "article" : "post",
        subType: p.subType || (isArt ? "𝕏記事" : "短文ポスト"),
        characterId: char?.id || state.activeCharId,
        characterName: char?.name || "",
        inputSummary: firstLineOf(p.content).slice(0, 80),
        inputs: isArt ? { topic: firstLineOf(p.content) } : { draft: p.content },
        result: isArt
          ? {
              titles: [firstLineOf(p.content)],
              articleMarkdown: p.content,
              mainDraft: p.content,
              imagePrompts: buildDefaultArticleImagePrompts(p.content, char),
              derivativePosts: [],
            }
          : {
              mainDraft: p.content,
              drafts: [{ patternTitle: p.subType || "ポスト", content: p.content, hookAlternatives: [] }],
            },
      }),
    });
    targetGen = res.generation;
    state.data.generations = res.generations;
  }

  if (!targetGen) return;

  switchMainView("studio");
  const nextMode =
    targetGen.mode === "article"
      ? "article"
      : targetGen.mode === "funnel" || Array.isArray(targetGen.result?.funnelItems)
        ? "funnel"
        : targetGen.mode === "quote"
          ? "quote"
          : targetGen.mode === "remodel"
            ? "remodel"
            : "post";
  if (nextMode === "funnel") {
    const restoredPack = targetGen.result?.funnelPackType || targetGen.inputs?.packType || "openchat";
    if (FUNNEL_PACK_META[restoredPack]) {
      state.funnelPackType = restoredPack;
    }
  }
  switchMode(nextMode);

  if (targetGen.characterId && state.data.characters.some((c) => c.id === targetGen.characterId)) {
    state.activeCharId = targetGen.characterId;
  }
  if (targetGen.subType && $("studioSubType") && [...$("studioSubType").options].some((o) => o.value === targetGen.subType)) {
    $("studioSubType").value = targetGen.subType;
  }
  if (targetGen.inputs?.threadCount) {
    state.threadCount = Math.min(15, Math.max(2, Number(targetGen.inputs.threadCount) || 5));
  }
  syncSubTypeDependentUi();

  // 左側の入力欄も当時の内容に戻す（追記・再生成しやすくする）
  const inp = targetGen.inputs || {};
  if (nextMode === "article") {
    if (inp.topic) $("articleTopic").value = inp.topic;
    if (inp.referenceArticle !== undefined) $("referenceArticle").value = inp.referenceArticle || "";
  } else if (nextMode === "funnel") {
    if (inp.packType && FUNNEL_PACK_META[inp.packType]) {
      selectFunnelPackType(inp.packType, { skipSave: true });
    }
    if (inp.productOrTheme !== undefined && $("funnelProductTheme")) $("funnelProductTheme").value = inp.productOrTheme || "";
    if (inp.targetPain !== undefined && $("funnelTargetPain")) $("funnelTargetPain").value = inp.targetPain || "";
    if (inp.benefitGiveaway !== undefined && $("funnelBenefitGiveaway")) $("funnelBenefitGiveaway").value = inp.benefitGiveaway || "";
    if (inp.inviteUrl !== undefined && $("funnelInviteUrl")) $("funnelInviteUrl").value = inp.inviteUrl || "";
    if (inp.funnelToneAngle && $("funnelToneAngle")) $("funnelToneAngle").value = inp.funnelToneAngle;
    if (inp.urgencyNote !== undefined && $("funnelUrgencyNote")) $("funnelUrgencyNote").value = inp.urgencyNote || "";
  } else if (nextMode === "quote") {
    const restoredUrl = inp.quoteSourceUrl || parseClientXStatusUrl(inp.quoteSourcePost || "")?.canonicalUrl || "";
    if ($("quoteSourceUrl")) {
      $("quoteSourceUrl").value = restoredUrl;
    }
    if (inp.quoteSourceHandle !== undefined && $("quoteSourceHandle")) {
      $("quoteSourceHandle").value = inp.quoteSourceHandle || "";
    }
    if (inp.quoteSourcePost !== undefined && $("quoteSourcePost")) {
      $("quoteSourcePost").value = inp.quoteSourcePost || "";
    }
    if (inp.quoteAngle && $("quoteAngle")) $("quoteAngle").value = inp.quoteAngle;
    if (inp.quoteMyTake !== undefined && $("quoteMyTake")) $("quoteMyTake").value = inp.quoteMyTake || "";
  } else if (nextMode === "remodel") {
    if (inp.referencePost !== undefined) $("remodelReference").value = inp.referencePost || "";
    if (inp.newTopic) $("remodelTopic").value = inp.newTopic;
  } else if (inp.draft) {
    $("postDraft").value = inp.draft;
  }

  state.lastGeneration = targetGen;
  saveWorkspaceDraft({ lastGenerationId: targetGen.id, activeMode: nextMode, activeCharId: state.activeCharId });
  renderAll();
  displayGeneration(targetGen);
  showToast(
    targetGen.mode === "article"
      ? "過去の記事を復元しました（続きの編集・画像の再DL・再生成ができます）"
      : "過去のポストを制作画面に復元しました"
  );
}

const DB_SUB_VIEWS = ["skeletons", "vault-kb", "posts", "memos", "dictionary"];
const SETTINGS_SUB_VIEWS = ["characters", "group", "app-settings", "billing"];

function switchMainView(viewName) {
  let topTab = viewName;
  let targetSection = viewName;

  if (viewName === "db") {
    topTab = "db";
    targetSection = state.activeDbSub || "skeletons";
  } else if (DB_SUB_VIEWS.includes(viewName)) {
    topTab = "db";
    state.activeDbSub = viewName;
    targetSection = viewName;
  } else if (viewName === "settings") {
    topTab = "settings";
    targetSection = state.activeSettingsSub || "characters";
  } else if (SETTINGS_SUB_VIEWS.includes(viewName)) {
    topTab = "settings";
    state.activeSettingsSub = viewName;
    targetSection = viewName;
  }

  document.querySelectorAll(".nav-tab").forEach((b) => b.classList.toggle("active", b.dataset.view === topTab));
  document.querySelectorAll("#mobileBottomNav .mnav-item").forEach((b) =>
    b.classList.toggle("active", b.dataset.view === topTab)
  );
  if (window.innerWidth <= 768) {
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  const dbNav = $("dbHubNav");
  if (dbNav) {
    dbNav.classList.toggle("hidden", topTab !== "db");
    dbNav.querySelectorAll(".hub-subtab").forEach((b) => {
      b.classList.toggle("active", b.dataset.dbsub === state.activeDbSub);
    });
  }

  const setNav = $("settingsHubNav");
  if (setNav) {
    setNav.classList.toggle("hidden", topTab !== "settings");
    setNav.querySelectorAll(".hub-subtab").forEach((b) => {
      b.classList.toggle("active", b.dataset.setsub === state.activeSettingsSub);
    });
  }

  document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === `view-${targetSection}`));

  if (targetSection === "skeletons" && !state.corpusLoadedOnce) {
    loadCorpusList();
  }
  if (targetSection === "vault-kb") {
    loadVaultKbList();
  }
  if (targetSection === "campaigns") {
    if (!state.activeCampaign && state.campaignsSummary?.length) {
      loadCampaignDetail(state.campaignsSummary[0].id);
    } else {
      renderCampaignsView();
    }
  }
  if (targetSection === "billing") {
    renderBillingView();
    loadBillingStatus({ silent: true });
  }
  if (targetSection === "app-settings" && state.config?.isAdmin === true) {
    loadAdminTrialInsights({ silent: true });
  }
  if (state.bootReady || targetSection === "billing") {
    const syncMode =
      topTab === "studio"
        ? state.activeMode || "post"
        : topTab === "db" || topTab === "settings"
          ? targetSection
          : "";
    syncWorkspaceViewState(topTab, syncMode);
  }
  requestAnimationFrame(syncTabInkBars);
}

function isFunnelGeneration(gen) {
  return Boolean(
    gen &&
      (gen.mode === "funnel" || (Array.isArray(gen.result?.funnelItems) && gen.result.funnelItems.length > 0))
  );
}

function syncFunnelPackPillsUi() {
  const activePack = FUNNEL_PACK_META[state.funnelPackType] ? state.funnelPackType : "openchat";
  state.funnelPackType = activePack;
  document.querySelectorAll("#funnelPackTypePills .funnel-pack-pill").forEach((btn) => {
    const isAct = btn.dataset.pack === activePack;
    btn.classList.toggle("active", isAct);
    btn.setAttribute("aria-checked", isAct ? "true" : "false");
  });
}

function selectFunnelPackType(packType, { skipSave = false } = {}) {
  const nextPack = FUNNEL_PACK_META[packType] ? packType : "openchat";
  state.funnelPackType = nextPack;
  syncFunnelPackPillsUi();
  if (state.activeMode === "funnel" && $("saveStockSubType")) {
    $("saveStockSubType").value = FUNNEL_PACK_META[nextPack].subType;
  }
  updateGenerateButtonLabel();
  if (!skipSave) {
    saveWorkspaceDraft({ funnelPackType: nextPack });
  }
}

function applyFunnelSample(packType = state.funnelPackType) {
  const safePack = FUNNEL_PACK_META[packType] ? packType : "openchat";
  selectFunnelPackType(safePack, { skipSave: true });
  const preset = FUNNEL_SAMPLE_PRESETS[safePack] || FUNNEL_SAMPLE_PRESETS.openchat;
  if ($("funnelProductTheme")) $("funnelProductTheme").value = preset.productOrTheme || "";
  if ($("funnelTargetPain")) $("funnelTargetPain").value = preset.targetPain || "";
  if ($("funnelBenefitGiveaway")) $("funnelBenefitGiveaway").value = preset.benefitGiveaway || "";
  if ($("funnelToneAngle") && preset.funnelToneAngle) $("funnelToneAngle").value = preset.funnelToneAngle;
  if ($("funnelUrgencyNote")) $("funnelUrgencyNote").value = preset.urgencyNote || "";
  saveWorkspaceDraft();
  $("funnelProductTheme")?.focus();
  showToast(`「${FUNNEL_PACK_META[safePack].subType}」の実践サンプルを入力しました`);
}

function syncSubTypeDependentUi() {
  const sub = $("studioSubType")?.value || "";
  const isArt = state.activeMode === "article";
  const isQuote = state.activeMode === "quote";
  const isFunnel = state.activeMode === "funnel";
  const isThread = !isArt && !isQuote && !isFunnel && sub === "スレッド";
  $("studioSubTypeField")?.classList.toggle("hidden", isQuote || isFunnel);
  $("batchFieldWrap")?.classList.toggle("hidden", isArt || isThread || isFunnel);
  $("threadCountFieldWrap")?.classList.toggle("hidden", !isThread || isFunnel);
  const inlineCtrl = document.querySelector(".composer-inline-controls");
  inlineCtrl?.classList.toggle("hidden", isFunnel);
  $("studioAntiModeBox")?.classList.toggle("hidden", isFunnel);
  $("advDetails")?.classList.toggle("hidden", isFunnel);
  $("btnPreviewPrompt")?.classList.toggle("hidden", isFunnel);
  if ($("batchFieldLabel")) {
    $("batchFieldLabel").textContent = isQuote ? "作成する案数" : "作成する本数";
  }
  $("studioTopSkeletonCard")?.classList.toggle("hidden", isQuote || isFunnel);
  document.querySelectorAll("#threadCountSwitch .batch-btn[data-thread]").forEach((btn) => {
    btn.classList.toggle("active", Number(btn.dataset.thread) === state.threadCount);
  });
  if ($("threadCountInput") && Number($("threadCountInput").value) !== state.threadCount) {
    $("threadCountInput").value = String(state.threadCount);
  }
  if (isArt && sub === "note記事") {
    if ($("articleThumbnailRatio")) $("articleThumbnailRatio").value = "1280x670";
    if ($("quickThumbSize")) $("quickThumbSize").value = "1280x670";
  }
  updateGenerateButtonLabel();
  updateStudioPostButtonLabel();
}

function setTextWithVibeFlap(el, nextText) {
  if (!el) return;
  if (el.textContent === nextText) return;
  el.textContent = nextText;
  el.classList.remove("vibe-flap-anim");
  void el.offsetWidth;
  el.classList.add("vibe-flap-anim");
}

function updateGenerateButtonLabel() {
  const el = $("btnGenerateLabel");
  if (state.activeStudioAbort) {
    if (el) el.textContent = "⏹ 作成を途中停止する";
    return;
  }
  if (state.activeMode === "funnel") {
    const packMeta = FUNNEL_PACK_META[state.funnelPackType] || FUNNEL_PACK_META.openchat;
    setTextWithVibeFlap(el, packMeta.btnLabel);
    return;
  }
  const isThread = state.activeMode !== "article" && state.activeMode !== "quote" && $("studioSubType")?.value === "スレッド";
  let nextLabel = "";
  if (isThread) {
    nextLabel = `${state.threadCount}本のスレッドを作成する`;
  } else if (state.activeMode === "post") {
    if (state.mediaRecorder && state.mediaRecorder.state === "recording") {
      nextLabel = `録音を完了して${state.batchCount}本まとめて作成する`;
    } else if (state.audioDataUrl) {
      nextLabel = `録音した音声から${state.batchCount}本まとめて作成する`;
    } else {
      nextLabel = state.batchCount > 1 ? `${state.batchCount}本まとめて作成する` : "ポストを作成する";
    }
  } else if (state.activeMode === "quote") {
    nextLabel = state.batchCount > 1 ? `引用ポストを${state.batchCount}本まとめて作成する` : "引用ポストを作成する";
  } else if (state.activeMode === "remodel") {
    nextLabel = state.batchCount > 1 ? `骨格を使って${state.batchCount}本まとめて作成する` : "骨格を使って作成する";
  } else {
    nextLabel = $("chkIncludeDerivativePosts")?.checked
      ? "記事 ＋ 図解案 ＋ 派生ポスト3本を一括作成する"
      : "記事と図解案を作成する";
  }
  setTextWithVibeFlap(el, nextLabel);
}

function switchMode(mode) {
  state.activeMode = mode;
  document.querySelectorAll(".mode-btn").forEach((b) => b.classList.toggle("active", b.dataset.mode === mode));
  $("composerPostPanel")?.classList.toggle("hidden", mode !== "post");
  $("composerQuotePanel")?.classList.toggle("hidden", mode !== "quote");
  $("composerRemodelPanel")?.classList.toggle("hidden", mode !== "remodel");
  $("composerArticlePanel")?.classList.toggle("hidden", mode !== "article");
  $("composerFunnelPanel")?.classList.toggle("hidden", mode !== "funnel");
  syncFunnelPackPillsUi();
  populateSubTypeSelects();
  if (mode === "quote" && $("studioSubType")) {
    $("studioSubType").value = "引用リポスト";
  }
  renderStudioSkeletonExplorer();
  renderBatchButtons();
  syncSubTypeDependentUi();
  saveWorkspaceDraft({ activeMode: mode });
  if (state.bootReady) {
    syncWorkspaceViewState("studio", mode);
  }
  requestAnimationFrame(syncTabInkBars);
}

function renderAntiModeControls() {
  const level = state.antiLevel || "off";
  const isOn = level !== "off";
  $("studioAntiModeBox")?.classList.toggle("is-anti-active", isOn);
  $("antiActiveTag")?.classList.toggle("hidden", !isOn);
  $("antiModeDetailBox")?.classList.toggle("hidden", !isOn);
  document.querySelectorAll("#antiModePills .anti-pill").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.anti === level);
  });
}

/* ===== 生成処理 ===== */
function buildStudioPayload() {
  const audienceScene = $("optAudience").value.trim();
  const cta = $("optCta").value.trim();
  const constraints = $("optConstraints").value.trim();
  const extraFacts = $("optExtraFacts").value.trim();
  const antiLevel = state.antiLevel || "off";
  const antiCustomNote = ($("antiCustomNote")?.value || "").trim();
  const antiTargetClaim = ($("antiTargetClaim")?.value || "").trim();
  const vkbEnabled = $("chkStudioVaultKbEnabled") ? Boolean($("chkStudioVaultKbEnabled").checked) : true;
  const vkbPatternId = ($("studioVaultKbPatternSelect")?.value || "").trim();
  const vkbFilterTags = ($("studioVaultKbTagInput")?.value || "")
    .split(/[,、\s]+/)
    .map((s) => s.trim().replace(/^#+/, ""))
    .filter(Boolean);
  const visibility = $("studioVisibilitySelect")?.value === "private" ? "private" : "group";
  const antiFields = {
    visibility,
    antiLevel,
    antiCustomNote,
    antiTargetClaim,
    vaultKbOptions: {
      enabled: vkbEnabled,
      patternKbId: vkbPatternId,
      filterTags: vkbFilterTags,
    },
  };
  const subType = $("studioSubType").value;
  const isThread = state.activeMode !== "article" && state.activeMode !== "quote" && subType === "スレッド";
  const effectiveBatch = isThread ? state.threadCount : Math.max(state.batchCount, state.selectedPatternIds.length || 1);

  const subTypeHint =
    subType === "引用リポスト"
      ? "140字前後の引用リポスト向け（元投稿に自分の判断を1段足す自然な長さ）"
      : subType === "長文ポスト"
        ? "400〜800字程度の読み応えある長文ポスト"
        : subType === "スレッド"
          ? "一続きの自然な文章として読めるスレッド構成"
          : "140〜350字目安の読みやすいポスト。1行目で断言する。";

  if (state.activeMode === "post") {
    const geminiModel = loadBrowserPrefs().geminiModel || state.config?.geminiModel || null;
    if (state.audioDataUrl) {
      return {
        mode: "voice",
        geminiModel,
        subType,
        characterId: state.activeCharId,
        routeId: state.activeRouteId,
        selectedPatternIds: state.selectedPatternIds,
        batchCount: effectiveBatch,
        threadCount: isThread ? state.threadCount : undefined,
        transcriptText: $("postDraft").value,
        audioDataUrl: state.audioDataUrl,
        cta,
        constraints: constraints || subTypeHint,
        ...antiFields,
      };
    }
    return {
      mode: "post",
      geminiModel,
      subType,
      characterId: state.activeCharId,
      routeId: state.activeRouteId,
      selectedPatternIds: state.selectedPatternIds,
      batchCount: effectiveBatch,
      threadCount: isThread ? state.threadCount : undefined,
      draft: $("postDraft").value,
      audienceScene,
      cta,
      extraFacts,
      constraints: constraints || subTypeHint,
      ...antiFields,
    };
  }

  const geminiModel = loadBrowserPrefs().geminiModel || state.config?.geminiModel || null;
  if (state.activeMode === "quote") {
    return {
      mode: "quote",
      geminiModel,
      subType: "引用リポスト",
      characterId: state.activeCharId,
      routeId: state.activeRouteId,
      selectedPatternIds: state.selectedPatternIds,
      batchCount: effectiveBatch,
      quoteSourceUrl: ($("quoteSourceUrl")?.value || "").trim(),
      quoteSourceHandle: ($("quoteSourceHandle")?.value || "").trim(),
      quoteSourcePost: $("quoteSourcePost")?.value || "",
      quoteAngle: $("quoteAngle")?.value || "おまかせ（複数切り口で作成）",
      quoteMyTake: ($("quoteMyTake")?.value || "").trim(),
      audienceScene,
      cta,
      extraFacts,
      constraints: constraints || "90〜200字目安で元投稿に1段価値を足す自然な引用リポスト。1行目で言い切る。",
      ...antiFields,
    };
  }

  if (state.activeMode === "remodel") {
    return {
      mode: "remodel",
      geminiModel,
      subType,
      characterId: state.activeCharId,
      routeId: state.activeRouteId,
      selectedPatternIds: state.selectedPatternIds,
      batchCount: effectiveBatch,
      threadCount: isThread ? state.threadCount : undefined,
      referencePost: $("remodelReference").value,
      newTopic: $("remodelTopic").value,
      constraints: constraints || `${subTypeHint}（骨格とリズムだけ借りて自分の言葉にする）`,
      ...antiFields,
    };
  }

  return {
    mode: "article",
    geminiModel,
    subType,
    characterId: state.activeCharId,
    routeId: state.activeRouteId,
    selectedPatternIds: state.selectedPatternIds,
    topic: $("articleTopic").value,
    referenceArticle: $("referenceArticle").value,
    referenceImageDataUrls: state.globalRefImages.map((x) => x.dataUrl),
    articleFormat: `${subType} ／ ${$("articleFormat").value}`,
    imageCount: Number($("articleImageCount").value) || 3,
    thumbnailRatio: $("articleThumbnailRatio")?.value || (subType === "note記事" ? "1280x670" : "9:16"),
    bodyImageRatio: "16:9",
    fontPreset: $("articleFontPreset")?.value || "bold_gothic",
    fontCustom: ($("articleFontCustom")?.value || "").trim(),
    charStyle: $("articleCharStyle")?.value || "none",
    charVisualNote: getActiveCharacter()?.characterVisualNote || "",
    thumbMainText: ($("articleThumbMainText")?.value || "").trim(),
    thumbSubText: ($("articleThumbSubText")?.value || "").trim(),
    thumbTextNote: ($("articleThumbTextNote")?.value || "").trim(),
    includeDerivativePosts: $("chkIncludeDerivativePosts").checked,
    audioDataUrl: state.audioDataUrl || undefined,
    audienceScene,
    cta,
    ...antiFields,
  };
}

function setStudioError(msg) {
  const box = $("studioError");
  if (!msg) {
    box.classList.add("hidden");
    box.textContent = "";
    return;
  }
  box.textContent = msg;
  box.classList.remove("hidden");
  box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  showToast(`${String(msg).slice(0, 48)}`);
}

const STUDIO_CANCEL_TOAST = "AI作成を途中停止しました（後続のAPIトークン消費をカットしました）";

function isUserAbortError(err, manualFlag = false) {
  return Boolean(
    manualFlag ||
      err?.name === "AbortError" ||
      /abort|aborted|canceled|cancelled/i.test(String(err?.message || ""))
  );
}

function enterStudioGeneratingUi(abortCtrl) {
  state.activeStudioAbort = abortCtrl;
  state.studioAbortedByUser = false;
  const btn = $("btnGenerate");
  if (btn) {
    btn.disabled = false;
    btn.classList.add("is-canceling-mode");
  }
  const lbl = $("btnGenerateLabel");
  if (lbl) {
    lbl.textContent = "⏹ 作成を途中停止する";
  }
}

function exitStudioGeneratingUi() {
  state.activeStudioAbort = null;
  state.studioAbortedByUser = false;
  const btn = $("btnGenerate");
  if (btn) {
    btn.disabled = false;
    btn.classList.remove("is-canceling-mode");
  }
  updateGenerateButtonLabel();
}

function cancelActiveStudioGeneration() {
  if (!state.activeStudioAbort) return false;
  state.studioAbortedByUser = true;
  try {
    state.activeStudioAbort.abort();
  } catch {}
  return true;
}

function cancelActiveSelectionRewrite() {
  if (!state.activeRewriteAbort) return false;
  state.rewriteAbortedByUser = true;
  try {
    state.activeRewriteAbort.abort();
  } catch {}
  return true;
}

function cancelActiveCrossExpand() {
  if (!state.activeCrossExpandAbort) return false;
  state.crossExpandAbortedByUser = true;
  try {
    state.activeCrossExpandAbort.abort();
  } catch {}
  return true;
}

async function handleGenerate() {
  if (state.activeStudioAbort) {
    cancelActiveStudioGeneration();
    return;
  }
  setStudioError("");

  if (state.speechRecognition) {
    state.speechRecognition.stop();
    state.speechRecognition = null;
    $("btnWebSpeech").classList.remove("recording", "is-active");
    $("btnWebSpeech").innerHTML = ico("waveform", 15);
    $("btnWebSpeech").dataset.tip = "音声でリアルタイム文字入力";
  }
  if (state.mediaRecorder && state.mediaRecorder.state === "recording") {
    await stopActiveRecording();
  }

  if (state.activeMode === "funnel") {
    const productOrTheme = ($("funnelProductTheme")?.value || "").trim();
    if (!productOrTheme) {
      shakeField($("funnelProductTheme"));
      return setStudioError("「オプチャのテーマ・企画名・売りたい商品・核ネタ」を入力するか、「1秒おまかせサンプル」を押してください。");
    }
    const packType = FUNNEL_PACK_META[state.funnelPackType] ? state.funnelPackType : "openchat";
    const packMeta = FUNNEL_PACK_META[packType];
    const visibility = $("studioVisibilitySelect")?.value === "private" ? "private" : "group";
    const geminiModel =
      $("studioQuickModelSelect")?.value || loadBrowserPrefs().geminiModel || state.config?.geminiModel || undefined;
    const funnelReqBody = {
      characterId: state.activeCharId,
      groupId: state.activeGroupId || undefined,
      visibility,
      packType,
      productOrTheme,
      targetPain: ($("funnelTargetPain")?.value || "").trim(),
      benefitGiveaway: ($("funnelBenefitGiveaway")?.value || "").trim(),
      inviteUrl: ($("funnelInviteUrl")?.value || "").trim(),
      urgencyNote: ($("funnelUrgencyNote")?.value || "").trim(),
      funnelToneAngle: ($("funnelToneAngle")?.value || "おまかせ（高CVR構成）").trim(),
      geminiModel,
    };

    const studioAbort = new AbortController();
    enterStudioGeneratingUi(studioAbort);
    $("autoSavedBanner").classList.add("hidden");
    $("starterState").classList.add("hidden");
    $("resultState").classList.add("hidden");
    $("loadingState").classList.remove("hidden");
    $("loadingLabel").textContent = packMeta.loadingLabel;
    startVibeLiveEngine({ mode: "funnel", subType: packMeta.subType, batchCount: packType === "funnel_full" ? 6 : 5 });

    try {
      const res = await api("/api/funnel/generate", {
        method: "POST",
        body: JSON.stringify(funnelReqBody),
        signal: studioAbort.signal,
      });
      await finishVibeLiveEngine();

      if (Array.isArray(res.generations)) {
        state.data.generations = res.generations;
      }
      const items = Array.isArray(res.items) ? res.items : res.generation?.result?.funnelItems || [];
      let gen = res.generation;
      if (gen) {
        gen.result = gen.result || {};
        if (!Array.isArray(gen.result.funnelItems) && items.length) {
          gen.result.funnelItems = items;
        }
        if (!gen.result.funnelStrategyNote && res.funnelStrategyNote) {
          gen.result.funnelStrategyNote = res.funnelStrategyNote;
        }
        if (!gen.result.funnelSummaryTitle && res.summaryTitle) {
          gen.result.funnelSummaryTitle = res.summaryTitle;
        }
        if (!gen.result.funnelPackType) {
          gen.result.funnelPackType = res.packType || packType;
        }
      } else {
        gen = {
          id: `funnel_${Date.now()}`,
          mode: "funnel",
          subType: packMeta.subType,
          characterId: state.activeCharId,
          inputs: funnelReqBody,
          result: {
            mainDraft: items[0]?.content || "",
            drafts: items.map((it) => ({
              patternTitle: `${it.badge || ""}｜${it.title || ""}`,
              rhythmNote: it.stage || "",
              content: it.content || "",
              hookAlternatives: [],
            })),
            funnelPackType: res.packType || packType,
            funnelSummaryTitle: res.summaryTitle || packMeta.subType,
            funnelStrategyNote: res.funnelStrategyNote || "",
            funnelItems: items,
          },
        };
      }

      state.lastGeneration = gen;
      state.generatedImageMap = {};
      saveWorkspaceDraft({ lastGenerationId: gen.id });

      displayGeneration(gen);
      if (state.draftItems[0]?.content && $("mainEditor")) {
        streamTextIntoTextarea($("mainEditor"), state.draftItems[0].content);
      }
      try {
        renderAll();
      } catch (uiErr) {
        console.error("[renderAll error]", uiErr);
      }
      celebrateFirstTime("first_funnel_gen");
      showToast(`${packMeta.subType}を作成しました`);
    } catch (err) {
      const aborted = isUserAbortError(err, state.studioAbortedByUser || studioAbort.signal.aborted);
      stopVibeLiveEngine();
      $("loadingState").classList.add("hidden");
      if (state.lastGeneration) {
        $("resultState").classList.remove("hidden");
      } else {
        $("starterState").classList.remove("hidden");
      }
      if (aborted) {
        setStudioError("");
        showToast(STUDIO_CANCEL_TOAST);
      } else {
        setStudioError(err.message);
      }
    } finally {
      exitStudioGeneratingUi();
    }
    return;
  }

  const payload = buildStudioPayload();

  if (payload.mode === "post" && !payload.draft.trim()) {
    shakeField($("postDraft"));
    return setStudioError("書きたい内容を入れるか、「録音してそのまま作成」を押してください。");
  }
  if (payload.mode === "quote" && !payload.quoteSourcePost.trim()) {
    const parsedUrl = parseClientXStatusUrl(payload.quoteSourceUrl || "");
    if (parsedUrl) {
      const fetched = await fetchAndPopulateQuoteFromUrl(parsedUrl.canonicalUrl, { silentIfAlreadyFilled: true });
      if (fetched?.ok && fetched.text) {
        payload.quoteSourcePost = fetched.text;
        payload.quoteSourceUrl = fetched.url || parsedUrl.canonicalUrl;
        if (fetched.handle && !payload.quoteSourceHandle) {
          payload.quoteSourceHandle = fetched.handle;
        }
      }
    }
    if (!payload.quoteSourcePost.trim() && !parsedUrl) {
      shakeField($("quoteSourceUrl"));
      return setStudioError("「どのポストに引用しますか？」に相手のポストURLを貼るか、元ポスト本文を入力してください。");
    }
  }
  if (payload.mode === "remodel" && !payload.newTopic.trim()) {
    shakeField($("remodelTopic"));
    return setStudioError("「今回書きたい自分のネタ」を入力してください。");
  }
  if (
    payload.mode === "remodel" &&
    !payload.referencePost.trim() &&
    payload.selectedPatternIds.length === 0 &&
    !payload.vaultKbOptions?.patternKbId
  ) {
    shakeField($("remodelReference"));
    return setStudioError("上の「バズ投稿ストック」や「ナレッジの型」から選ぶか、参考にしたいバズ投稿を貼ってください。");
  }
  if (payload.mode === "article" && !payload.topic.trim()) {
    shakeField($("articleTopic"));
    return setStudioError("記事のテーマ・内容メモを入力してください。");
  }

  const studioAbort = new AbortController();
  enterStudioGeneratingUi(studioAbort);
  $("autoSavedBanner").classList.add("hidden");
  $("starterState").classList.add("hidden");
  $("resultState").classList.add("hidden");
  $("loadingState").classList.remove("hidden");
  const loadingMsg =
    payload.mode === "article"
      ? "記事本文・図解プロンプト・派生ポストを作成しています..."
      : payload.subType === "スレッド"
        ? `${payload.batchCount}本の連続スレッドを作成しています...`
        : `${payload.batchCount}パターンの原稿をまとめて作成しています...`;
  $("loadingLabel").textContent = loadingMsg;
  startVibeLiveEngine(payload);

  try {
    const res = await apiGenerateWithLiveStream(payload, { signal: studioAbort.signal });
    await finishVibeLiveEngine();

    // 音声添付からそのまま文字化された全文が返った場合、入力欄にも残して絶対に失われないようにする
    const returnedTranscript = String(res.generation?.result?.transcript || "").trim();
    if (returnedTranscript && payload.audioDataUrl) {
      const targetId =
        payload.mode === "article"
          ? "articleTopic"
          : payload.mode === "quote"
          ? "quoteMyTake"
          : payload.mode === "remodel"
          ? "remodelTopic"
          : "postDraft";
      const box = $(targetId);
      if (box && !box.value.includes(returnedTranscript.slice(0, 20))) {
        box.value = box.value.trim() ? `${box.value.trim()}\n${returnedTranscript}` : returnedTranscript;
        saveWorkspaceDraft();
      }
    }

    if (Array.isArray(res.sharedPatterns)) state.data.sharedPatterns = res.sharedPatterns;
    if (Array.isArray(res.generations)) state.data.generations = res.generations;
    if (Array.isArray(res.knowledgeAssets)) state.data.knowledgeAssets = res.knowledgeAssets;
    if (res.dailySummary) state.data.dailySummary = res.dailySummary;
    state.lastGeneration = res.generation;
    state.generatedImageMap = {};
    if (payload.mode === "post") {
      state.selectedPatternIds = [];
      if ($("antiTargetClaim")) $("antiTargetClaim").value = "";
      saveWorkspaceDraft({ lastGenerationId: res.generation.id, antiTargetClaim: "" });
    } else {
      saveWorkspaceDraft({ lastGenerationId: res.generation.id });
    }

    displayGeneration(res.generation);
    if (state.draftItems[0]?.content && $("mainEditor")) {
      streamTextIntoTextarea($("mainEditor"), state.draftItems[0].content);
    }
    try {
      renderAll();
    } catch (uiErr) {
      console.error("[renderAll error]", uiErr);
    }
    celebrateFirstTime("first_post_gen");

    if (state.draftItems.length === 0) {
      setStudioError("AIから有効な本文を取得できませんでした。もう一度作成ボタンを押してください。");
    }

    const bannerMsgs = [];
    if (res.autoSavedPatterns?.length) {
      const firstLines = res.autoSavedPatterns
        .map((p) => `「${String(p.firstLine || p.title || "").replace(/\s+/g, " ").trim().slice(0, 16)}…」`)
        .join(" ");
      bannerMsgs.push(`骨格 ${firstLines} 追加`);
    }
    if (res.autoSavedAssets > 0) {
      const scopeLabel = getActiveGroup()?.name ? `${getActiveGroup().name}` : "個人";
      bannerMsgs.push(`${scopeLabel}へ知識 ${res.autoSavedAssets}件蓄積`);
    }
    if (bannerMsgs.length) {
      const banner = $("autoSavedBanner");
      const summaryLine = `＋ ${bannerMsgs.join(" ／ ")}`;
      banner.textContent = summaryLine;
      banner.title = summaryLine;
      banner.classList.remove("hidden");
    }
    showToast("作成が完了しました");
  } catch (err) {
    const aborted = isUserAbortError(err, state.studioAbortedByUser || studioAbort.signal.aborted);
    stopVibeLiveEngine();
    $("loadingState").classList.add("hidden");
    if (state.lastGeneration) {
      $("resultState").classList.remove("hidden");
    } else {
      $("starterState").classList.remove("hidden");
    }
    if (aborted) {
      setStudioError("");
      showToast(STUDIO_CANCEL_TOAST);
    } else {
      setStudioError(err.message);
    }
  } finally {
    exitStudioGeneratingUi();
  }
}

async function handlePreviewPrompt() {
  setStudioError("");
  const payload = buildStudioPayload();
  try {
    const res = await api("/api/preview-prompt", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const badges = [
      `キャラ：${res.meta.characterName}`,
      `出力数：${res.meta.batchCount}本`,
      `学習メモ参照：${res.meta.memoryUsed.revisions}件`,
      ...(Array.isArray(res.meta.usedVaultKnowledge) && res.meta.usedVaultKnowledge.length
        ? [`Vaultナレッジ：${res.meta.usedVaultKnowledge.length}件`]
        : []),
      `合計 ${res.promptLength.toLocaleString()}字`,
    ];
    $("promptModalBadges").innerHTML = badges.map((t) => `<span class="tag tag-accent">${escapeHtml(t)}</span>`).join("");
    $("promptModalText").textContent = `【システム指示】\n${res.systemInstruction}\n\n────────────────────\n\n【ユーザープロンプト】\n${res.userPrompt}`;
    $("promptModal").classList.remove("hidden");
  } catch (err) {
    setStudioError(err.message);
  }
}

/* ===== 生成結果表示 ===== */
function normalizeDisplayNewlines(raw = "") {
  let text = String(raw || "");
  if (!text) return "";
  text = text.replace(/\\r\\n/g, "\n").replace(/\\n/g, "\n");
  text = text.replace(/https?:\/\/[^\s"'<>()]+|(\/n){2,}|\/n(?![a-zA-Z0-9_])/g, (match) => {
    if (match.startsWith("http://") || match.startsWith("https://")) return match;
    return "\n".repeat(match.length / 2);
  });
  return text.replace(/\r\n?/g, "\n");
}

function buildDraftItemsFromResult(gen) {
  const r = gen.result || {};
  if (gen.mode === "article") {
    const text = normalizeDisplayNewlines(r.articleMarkdown || r.mainDraft || "");
    return [
      {
        label: "完成記事",
        patternTitle: r.chosenMainPattern || "記事",
        rhythmNote: "",
        hooks: Array.isArray(r.titles) ? r.titles : [],
        content: text,
        originalContent: text,
      },
    ];
  }

  if (isFunnelGeneration(gen)) {
    const fItems = Array.isArray(r.funnelItems) ? r.funnelItems : [];
    const savedDrafts = Array.isArray(r.drafts) ? r.drafts : [];
    return fItems
      .map((it, idx) => {
        if (!it) return null;
        const text = savedDrafts[idx]?.content || it.content || "";
        return {
          label: it.badge || `Step ${idx + 1}`,
          patternTitle: it.title || firstLineOf(text).slice(0, 22),
          rhythmNote: it.stage || "",
          hooks: [],
          content: text,
          originalContent: text,
          funnelStep: {
            ...it,
            content: text,
          },
        };
      })
      .filter(Boolean);
  }

  const items = [];
  const isThreadGen = gen.subType === "スレッド";
  if (Array.isArray(r.drafts) && r.drafts.length > 0) {
    r.drafts.forEach((d, idx) => {
      if (!d || !d.content) return;
      items.push({
        label: isThreadGen ? `${idx + 1}/${r.drafts.length}本目` : `${idx + 1}本目`,
        patternTitle: firstLineOf(d.content).slice(0, 20),
        rhythmNote: d.rhythmNote || "",
        hooks:
          Array.isArray(d.hookAlternatives) && d.hookAlternatives.length
            ? d.hookAlternatives
            : idx === 0 && Array.isArray(r.hooks)
              ? r.hooks
              : [],
        content: d.content,
        originalContent: d.content,
      });
    });
  }

  if (!items.length && r.mainDraft) {
    items.push({
      label: "案1",
      patternTitle: firstLineOf(r.mainDraft).slice(0, 20),
      rhythmNote: "",
      hooks: Array.isArray(r.hooks) ? r.hooks : [],
      content: r.mainDraft,
      originalContent: r.mainDraft,
    });
    if (r.altDraft) {
      items.push({
        label: "別案",
        patternTitle: firstLineOf(r.altDraft).slice(0, 20),
        rhythmNote: "",
        hooks: [],
        content: r.altDraft,
        originalContent: r.altDraft,
      });
    }
  }
  return items;
}

function displayGeneration(gen) {
  $("starterState").classList.add("hidden");
  $("loadingState").classList.add("hidden");
  $("canvasTopbar").classList.remove("hidden");
  $("resultState").classList.remove("hidden");

  const r = gen.result || {};
  const isArticle = gen.mode === "article";
  state.draftItems = buildDraftItemsFromResult(gen);
  state.activeDraftIdx = 0;

  if (gen.subType) {
    $("saveStockSubType").value = gen.subType;
  }

  const genChar = state.data.characters.find((c) => c.id === gen.characterId) || getActiveCharacter();
  if (genChar) {
    $("previewAvatar").textContent = sealInitial(genChar.name);
    $("previewAvatar").style.background = sealColorFor(genChar.id);
    $("previewName").textContent = genChar.name;
    $("previewHandle").textContent = genChar.handle || "";
  }

  $("appliedSummaryBadge").textContent = isArticle
    ? `${gen.subType || "記事"}`
    : isFunnelGeneration(gen)
      ? `${gen.subType || "オプチャ・ファネル"} ・ 全${state.draftItems.length}ステップ`
      : `${gen.subType || "ポスト"} ・ ${state.draftItems.length}本作成`;

  renderDraftTabs();
  selectActiveDraft(0);
  renderFunnelStepsDeck(gen);
  renderBatchOverview();
  updateStudioPostButtonLabel();
  renderUsedVaultKbBanner(gen);

  // 作成者バッジ ＆ 公開範囲ワンクリック切替ピル
  const authorBadgeEl = $("activeGenAuthorBadge");
  const visBtnEl = $("btnToggleActiveGenVisibility");
  if (authorBadgeEl) {
    if (gen.authorName || getActiveGroup()) {
      authorBadgeEl.classList.remove("hidden");
      authorBadgeEl.textContent = `作成: ${gen.authorName || genChar?.name || "自分"}`;
    } else {
      authorBadgeEl.classList.add("hidden");
    }
  }
  if (visBtnEl) {
    if (gen.id && gen.isMine !== false) {
      const curVis = gen.visibility === "private" ? "private" : "group";
      visBtnEl.classList.remove("hidden", "is-private", "is-group");
      visBtnEl.classList.add(curVis === "private" ? "is-private" : "is-group");
      visBtnEl.innerHTML = `${ico(curVis === "private" ? "lock" : "users", 11)} <span>${curVis === "private" ? "個人限定" : "チーム共有"}</span>`;
    } else {
      visBtnEl.classList.add("hidden");
    }
  }

  // サムネイル一発生成スタジオのサイズ・開閉同期（note記事のときは自動で1280×670をセット）
  const qThumbCard = $("quickThumbStudioCard");
  if (qThumbCard) {
    if (gen.subType === "note記事") {
      if ($("quickThumbSize")) $("quickThumbSize").value = "1280x670";
      qThumbCard.open = true;
    } else if (isArticle && $("quickThumbSize") && gen.inputs?.thumbnailRatio) {
      $("quickThumbSize").value = gen.inputs.thumbnailRatio;
    }
  }

  // 国語表現面 × バズ面 2軸分析カード表示
  const studioTaCard = $("studioTwoAxisCard");
  if (studioTaCard) {
    studioTaCard.innerHTML = renderTwoAxisWidgetHtml(r.twoAxisAnalysis, {
      titleLabel: "この原稿の2軸分析（国語表現面 × バズ面）",
    });
    bindTwoAxisAnalyzeButton(studioTaCard, {
      targetKind: gen.id ? "generation" : "",
      targetId: gen.id || "",
      getText: () => $("mainEditor")?.value || extractGenMainText(gen),
      mediaType: isArticle ? "article" : "post",
      title: firstLineOf($("mainEditor")?.value || ""),
      onUpdated: (ta) => {
        gen.result = gen.result || {};
        gen.result.twoAxisAnalysis = ta;
        displayGeneration(gen);
      },
    });
  }

  if (gen.subType === "note記事" && $("quickThumbSize")) {
    $("quickThumbSize").value = "1280x670";
  }
  syncCharAvatarStatusUi();

  if (isArticle) {
    if (!Array.isArray(r.imagePrompts) || !r.imagePrompts.length) {
      r.imagePrompts = buildDefaultArticleImagePrompts(r.articleMarkdown || r.mainDraft || "", genChar);
    }
    $("storyboardCard").classList.remove("hidden");
    renderStoryboard(r.imagePrompts, gen.images || []);
  } else {
    $("storyboardCard").classList.add("hidden");
  }

  if (isArticle && Array.isArray(r.derivativePosts) && r.derivativePosts.length) {
    $("derivativePostsCard").classList.remove("hidden");
    renderDerivativePosts(r.derivativePosts);
  } else {
    $("derivativePostsCard").classList.add("hidden");
  }

  if (r.transcript || r.coreMessage) {
    $("transcriptCard").classList.remove("hidden");
    $("transcriptBody").textContent = `${r.coreMessage ? `【要点】\n${r.coreMessage}\n\n` : ""}${r.transcript ? `【文字起こし】\n${r.transcript}` : ""}`;
  } else {
    $("transcriptCard").classList.add("hidden");
  }

  if (Array.isArray(r.factCheckWarnings) && r.factCheckWarnings.length) {
    $("warningsBox").classList.remove("hidden");
    $("warningsBox").textContent = `事実確認の注意：\n・${r.factCheckWarnings.join("\n・")}`;
  } else {
    $("warningsBox").classList.add("hidden");
  }
}

function renderDraftTabs() {
  const tabsWrap = $("draftVariantTabs");
  tabsWrap.innerHTML = state.draftItems
    .map((item, idx) => {
      const active = idx === state.activeDraftIdx ? "active" : "";
      return `<button class="draft-tab ${active}" data-didx="${idx}" type="button">${escapeHtml(item.label)}</button>`;
    })
    .join("");

  tabsWrap.querySelectorAll(".draft-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      saveCurrentEditorToDraftItem();
      selectActiveDraft(Number(btn.dataset.didx));
    });
  });
}

function saveCurrentEditorToDraftItem() {
  const cur = state.draftItems[state.activeDraftIdx];
  if (!cur) return;
  const val = $("mainEditor").value;
  cur.content = val;
  if (cur.funnelStep) {
    cur.funnelStep.content = val;
  }
  if (isFunnelGeneration(state.lastGeneration) && Array.isArray(state.lastGeneration.result?.funnelItems)) {
    const targetStep = state.lastGeneration.result.funnelItems[state.activeDraftIdx];
    if (targetStep) targetStep.content = val;
  }
}

function selectActiveDraft(idx) {
  state.activeDraftIdx = idx;
  const item = state.draftItems[idx];
  if (!item) return;

  document.querySelectorAll("#draftVariantTabs .draft-tab").forEach((b, i) => b.classList.toggle("active", i === idx));

  const isArticle = state.lastGeneration?.mode === "article";
  if (Array.isArray(item.hooks) && item.hooks.length) {
    $("hooksCard").classList.remove("hidden");
    $("hooksTitle").textContent = isArticle
      ? "タイトル候補（クリックで冒頭に反映）"
      : `${item.label}の1行目別案（クリックで1行目を差し替え）`;
    $("hooksList").innerHTML = item.hooks
      .map(
        (h, i) => `
      <button class="hook-option" data-hidx="${i}" type="button">
        <span class="tag tag-accent">案${i + 1}</span>
        <span>${escapeHtml(h)}</span>
      </button>`
      )
      .join("");

    $("hooksList").querySelectorAll(".hook-option").forEach((btn) => {
      btn.addEventListener("click", () => {
        $("hooksList").querySelectorAll(".hook-option").forEach((x) => x.classList.remove("selected"));
        btn.classList.add("selected");
        const chosen = item.hooks[Number(btn.dataset.hidx)];
        const ed = $("mainEditor");
        if (isArticle) {
          ed.value = `# ${chosen}\n\n${ed.value.replace(/^#\s+.+\n+/, "")}`;
        } else {
          const lines = ed.value.split("\n");
          lines[0] = chosen;
          ed.value = lines.join("\n");
        }
        item.content = ed.value;
        updateEditorMeterAndDiff();
        renderBatchOverview();
        showToast("1行目を差し替えました");
      });
    });
  } else {
    $("hooksCard").classList.add("hidden");
  }

  const ed = $("mainEditor");
  ed.classList.toggle("article-mode", isArticle);
  ed.value = item.content;
  updateEditorMeterAndDiff();
  syncFunnelDeckActiveStepHighlight();
}

function syncFunnelDeckActiveStepHighlight() {
  const deck = $("funnelStepsDeck");
  if (!deck || deck.classList.contains("hidden")) return;
  deck.querySelectorAll(".funnel-step-card").forEach((card) => {
    const fidx = Number(card.dataset.fidx);
    const isAct = fidx === state.activeDraftIdx;
    card.classList.toggle("is-editing", isAct);
    const tagSlot = card.querySelector(".funnel-step-editing-slot");
    if (tagSlot) {
      tagSlot.innerHTML = isAct ? `<span class="funnel-step-editing-tag">現在エディタで％診断中</span>` : "";
    }
  });
}

function syncFunnelDeckActiveStepBodyLive() {
  const deck = $("funnelStepsDeck");
  if (!deck || deck.classList.contains("hidden")) return;
  const activeCard = deck.querySelector(`.funnel-step-card[data-fidx="${state.activeDraftIdx}"]`);
  const bodyEl = activeCard?.querySelector(".funnel-step-body");
  if (bodyEl && $("mainEditor")) {
    bodyEl.textContent = $("mainEditor").value;
  }
}

function triggerOneSecCopyCheck(btn, defaultLabel = "コピー", copiedLabel = "✓ コピー完了") {
  if (!btn) return;
  clearTimeout(btn._copyCheckTimer);
  btn.classList.add("is-copied");
  btn.innerHTML = `${ico("check", 13)}<span>${escapeHtml(copiedLabel)}</span>`;
  btn._copyCheckTimer = setTimeout(() => {
    btn.classList.remove("is-copied");
    btn.innerHTML = `${ico("copy", 13)}<span>${escapeHtml(defaultLabel)}</span>`;
  }, 1050);
}

function renderFunnelStepsDeck(gen) {
  const deck = $("funnelStepsDeck");
  if (!deck) return;
  if (!isFunnelGeneration(gen)) {
    deck.classList.add("hidden");
    deck.innerHTML = "";
    return;
  }

  const r = gen.result || {};
  const rawSteps = Array.isArray(r.funnelItems) ? r.funnelItems : [];
  const steps = rawSteps.map((st, idx) => {
    const draftOverride = state.draftItems[idx]?.content;
    return {
      ...st,
      content: draftOverride !== undefined ? draftOverride : st.content || "",
    };
  });

  if (!steps.length) {
    deck.classList.add("hidden");
    deck.innerHTML = "";
    return;
  }

  const summaryTitle = r.funnelSummaryTitle || gen.subType || "ファネル導線・オプチャ誘導ステップ一覧";
  const strategyNote =
    r.funnelStrategyNote ||
    "タイムライン本投稿では外部URLを排除してインプ低下を防ぎ、リプ欄・部屋内配信・成約案内へと温度感を落とさず引き上げる導線構成です。";

  deck.classList.remove("hidden");
  deck.innerHTML = `
    <div class="funnel-deck-header">
      <div class="funnel-deck-title-group">
        <div class="funnel-deck-kicker">
          <span class="tag tag-accent">${ico("users", 12)} <span>${escapeHtml(gen.subType || "導線パック")}</span></span>
          <span class="tag tag-jade">全${steps.length}ステップ</span>
        </div>
        <h3 class="funnel-deck-title">${escapeHtml(summaryTitle)}</h3>
      </div>
      <button id="btnCopyAllFunnelSteps" class="btn btn-secondary btn-sm funnel-action-btn" type="button">
        ${ico("copy", 13)}<span>全ステップを一括コピー</span>
      </button>
    </div>

    <div class="funnel-strategy-banner">
      <span class="funnel-strategy-label">${ico("target", 13)}<span>この導線の狙い・成約ロジック</span></span>
      <div class="funnel-strategy-text">${escapeHtml(strategyNote)}</div>
    </div>

    <div class="funnel-timeline-list">
      ${steps
        .map((st, idx) => {
          const isEditing = idx === state.activeDraftIdx;
          const hasUrl =
            /https?:\/\/|\[ここに/.test(String(st.content || "")) ||
            /リプ|固定|オファー|成約|リマインド|案内/.test(`${st.badge || ""} ${st.stage || ""}`);
          return `
            <article class="funnel-step-card ${isEditing ? "is-editing" : ""}" data-fidx="${idx}" style="--stagger-idx:${idx}">
              <div class="funnel-step-head">
                <div class="funnel-step-meta">
                  <span class="funnel-step-num">${idx + 1}</span>
                  <span class="funnel-step-badge ${hasUrl ? "has-url" : ""}">${escapeHtml(st.badge || `Step ${idx + 1}`)}</span>
                  ${st.stage ? `<span class="funnel-step-stage">${escapeHtml(st.stage)}</span>` : ""}
                </div>
                <span class="funnel-step-editing-slot">${
                  isEditing ? `<span class="funnel-step-editing-tag">現在エディタで％診断中</span>` : ""
                }</span>
              </div>
              ${st.title ? `<h4 class="funnel-step-title">${escapeHtml(st.title)}</h4>` : ""}
              <div class="funnel-step-body">${escapeHtml(st.content || "")}</div>
              <div class="funnel-step-footer">
                ${
                  st.tip
                    ? `<div class="funnel-step-tip">${ico("sparkle", 13)}<span><strong>運用ポイント:</strong> ${escapeHtml(st.tip)}</span></div>`
                    : `<div class="funnel-step-tip"></div>`
                }
                <div class="funnel-step-actions">
                  <button class="btn btn-secondary btn-sm funnel-action-btn btn-copy-funnel-step" data-fidx="${idx}" type="button">
                    ${ico("copy", 13)}<span>コピー</span>
                  </button>
                  <button class="btn btn-primary btn-sm funnel-action-btn btn-edit-funnel-step" data-fidx="${idx}" type="button">
                    ${ico("edit", 13)}<span>エディタで調整・％診断</span>
                  </button>
                </div>
              </div>
            </article>
          `;
        })
        .join("")}
    </div>
  `;

  $("btnCopyAllFunnelSteps")?.addEventListener("click", async (ev) => {
    const btn = ev.currentTarget;
    saveCurrentEditorToDraftItem();
    const formattedAll = steps
      .map((st, i) => {
        const latestBody = state.draftItems[i]?.content ?? st.content ?? "";
        const head = `━━━ [${i + 1}/${steps.length}] ${st.badge || `Step ${i + 1}`}${st.title ? `｜${st.title}` : ""} ━━━`;
        const stageLine = st.stage ? `（用途: ${st.stage}）\n` : "";
        return `${head}\n${stageLine}${latestBody}`;
      })
      .join("\n\n");
    await navigator.clipboard.writeText(formattedAll);
    triggerOneSecCopyCheck(btn, "全ステップを一括コピー", "✓ 全ステップコピー完了");
    showToast(`全${steps.length}ステップをまとめてコピーしました`);
  });

  deck.querySelectorAll(".btn-copy-funnel-step").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const idx = Number(btn.dataset.fidx);
      saveCurrentEditorToDraftItem();
      const textToCopy = state.draftItems[idx]?.content ?? steps[idx]?.content ?? "";
      await navigator.clipboard.writeText(textToCopy);
      triggerOneSecCopyCheck(btn, "コピー", "✓ コピー完了");
      showToast(`「${steps[idx]?.badge || `ステップ${idx + 1}`}」をコピーしました`);
    });
  });

  deck.querySelectorAll(".btn-edit-funnel-step").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.fidx);
      saveCurrentEditorToDraftItem();
      selectActiveDraft(idx);
      const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const editorCard = document.querySelector("#resultState .x-card") || $("mainEditor");
      editorCard?.scrollIntoView({ behavior: reduced ? "instant" : "smooth", block: "start" });
      setTimeout(() => {
        $("mainEditor")?.focus({ preventScroll: true });
      }, reduced ? 0 : 220);
      showToast(`「${steps[idx]?.badge || `ステップ${idx + 1}`}」をエディタへ読み込みました（4軸％診断・部分AI再生成が使えます）`);
    });
  });
}

function renderBatchOverview() {
  const isArticle = state.lastGeneration?.mode === "article";
  if (isArticle || isFunnelGeneration(state.lastGeneration) || state.draftItems.length <= 1) {
    $("batchOverviewCard").classList.add("hidden");
    return;
  }

  $("batchOverviewCard").classList.remove("hidden");
  const isThreadView = state.lastGeneration?.subType === "スレッド";
  $("batchOverviewTitle").textContent = isThreadView
    ? `作成したスレッド全${state.draftItems.length}本（上から順番にコピー・投稿できます）`
    : `まとめて作成した全${state.draftItems.length}本（個別にそのままコピーできます）`;
  const list = $("batchCardsList");
  const isQuoteBatch = isCurrentStudioQuote();
  const postBatchBtnLabel = isQuoteBatch ? "引用投稿" : "𝕏 投稿";
  list.innerHTML = state.draftItems
    .map(
      (d, idx) => `
    <div class="batch-item-card ${idx === state.activeDraftIdx ? "selected" : ""}">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
        <span class="tag tag-accent">${escapeHtml(d.label)}</span>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button class="btn btn-secondary btn-sm btn-focus-batch" data-bidx="${idx}" type="button">上の枠で編集</button>
          <button class="btn btn-dark btn-sm btn-copy-batch" data-bidx="${idx}" type="button">コピー</button>
          <button class="btn btn-primary btn-sm btn-post-batch" data-bidx="${idx}" type="button">${postBatchBtnLabel}</button>
        </div>
      </div>
      <div style="white-space:pre-wrap;font-size:13.5px;">${escapeHtml(d.content)}</div>
      <div class="part-pick-row">
        <span class="sub-note" style="font-size:11px;">合成トレイへ拾う:</span>
        <button class="filter-pill btn-pick-mix-part" data-bidx="${idx}" data-part="hook" type="button">＋ ① 1行目</button>
        <button class="filter-pill btn-pick-mix-part" data-bidx="${idx}" data-part="body" type="button">＋ ② 展開</button>
        <button class="filter-pill btn-pick-mix-part" data-bidx="${idx}" data-part="closing" type="button">＋ ③ 締め</button>
      </div>
    </div>`
    )
    .join("");

  list.querySelectorAll(".btn-focus-batch").forEach((btn) => {
    btn.addEventListener("click", () => {
      saveCurrentEditorToDraftItem();
      selectActiveDraft(Number(btn.dataset.bidx));
      $("mainEditor").focus();
      renderBatchOverview();
    });
  });

  list.querySelectorAll(".btn-pick-mix-part").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = state.draftItems[Number(btn.dataset.bidx)];
      if (!item || typeof pickDraftPartIntoMixTray !== "function") return;
      pickDraftPartIntoMixTray(item, btn.dataset.part || "hook");
    });
  });

  list.querySelectorAll(".btn-copy-batch").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const item = state.draftItems[Number(btn.dataset.bidx)];
      if (!item) return;
      await navigator.clipboard.writeText(item.content);
      showToast(`${item.label}をコピーしました`);
    });
  });

  list.querySelectorAll(".btn-post-batch").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = state.draftItems[Number(btn.dataset.bidx)];
      if (!item) return;
      if (isCurrentStudioQuote()) {
        const qCtx = resolveActiveQuoteContext();
        openSendConfirmModal({
          kind: "quote",
          text: item.content,
          recipientHandle: qCtx.handle,
          quoteUrl: qCtx.url,
        });
      } else {
        openSendConfirmModal({ kind: "post", text: item.content });
      }
    });
  });
}

function renderDerivativePosts(posts) {
  const list = $("derivativePostsList");
  list.innerHTML = posts
    .map(
      (p, idx) => `
    <div class="batch-item-card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
        <div class="pill-group">
          <span class="tag tag-accent">派生ポスト ${idx + 1}</span>
          ${p.purpose ? `<span class="tag">${escapeHtml(p.purpose)}</span>` : ""}
        </div>
        <button class="btn btn-dark btn-sm btn-copy-deriv" data-idx="${idx}" type="button">コピー</button>
      </div>
      <div style="white-space:pre-wrap;font-size:13.5px;">${escapeHtml(p.content || "")}</div>
    </div>`
    )
    .join("");

  list.querySelectorAll(".btn-copy-deriv").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const p = posts[Number(btn.dataset.idx)];
      if (!p) return;
      await navigator.clipboard.writeText(p.content || "");
      showToast("派生ポストをコピーしました");
    });
  });
}

function updateEditorMeterAndDiff() {
  const val = $("mainEditor").value;
  const len = val.length;
  const isArticle = state.lastGeneration?.mode === "article";
  const targetMax = isArticle ? 3500 : 140;
  const pct = Math.min(100, Math.round((len / targetMax) * 100));
  const remaining = targetMax - len;
  const isNearOrOver = !isArticle && remaining < 10;

  const lbl = $("charCountLabel");
  lbl.textContent = isArticle
    ? `${len.toLocaleString()}字`
    : remaining < 0
      ? `${len}字（140字を${Math.abs(remaining)}字超過）`
      : isNearOrOver
        ? `${len}字（残り${remaining}字）`
        : `${len}字（短文目安 140字）`;
  lbl.classList.toggle("char-near-limit", isNearOrOver);
  const fill = $("charMeterFill");
  fill.style.width = `${pct}%`;
  renderXLeftDock();
  fill.style.background = !isArticle && len > 140 ? "#dc2626" : isNearOrOver ? "#f59e0b" : "var(--gold)";

  const curItem = state.draftItems[state.activeDraftIdx];
  const edited = curItem && curItem.originalContent && val.trim() !== curItem.originalContent.trim();
  $("learningBanner").classList.toggle("edited", Boolean(edited));
  $("learningBannerTitle").textContent = edited
    ? `手直しを検知しました — コピー・投稿時に差分が自動学習され、3回重なるとルール昇格を提案します`
    : "文章を手直ししたら学習メモに残せます";

  if (typeof syncEditorSafetyAndFoldPreview === "function") {
    syncEditorSafetyAndFoldPreview();
  }
  if (typeof renderStudioPromoBanner === "function") {
    renderStudioPromoBanner();
  }
  if (typeof renderCharacterXListsBar === "function") {
    renderCharacterXListsBar();
  }
  if (typeof renderStarterHubPanel === "function") {
    renderStarterHubPanel();
  }
}

/* ===== 図解画像生成（Gemini / GPT） ===== */
function getSelectedImageEngine() {
  const raw = $("storyboardEngineSelect")?.value || "gemini:gemini-3-pro-image";
  const [provider, imageModel] = raw.split(":");
  const label = provider === "openai" ? `GPT (${imageModel})` : `Gemini (${imageModel})`;
  return { provider, imageModel, label };
}

function renderStoryboard(imagePrompts, existingImages = []) {
  state.generatedImageMap = {};
  state.slotImageHistoryMap = {};

  for (const img of existingImages) {
    const sl = img.slot || "IMAGE_1";
    if (!state.slotImageHistoryMap[sl]) state.slotImageHistoryMap[sl] = [];
    state.slotImageHistoryMap[sl].push(img);
    state.generatedImageMap[sl] = img;
  }

  for (const [sl, list] of Object.entries(state.slotImageHistoryMap)) {
    const activeIdx =
      state.slotActiveVersionIdx[sl] !== undefined && list[state.slotActiveVersionIdx[sl]]
        ? state.slotActiveVersionIdx[sl]
        : list.length - 1;
    state.slotActiveVersionIdx[sl] = activeIdx;
    state.generatedImageMap[sl] = list[activeIdx];
  }

  const grid = $("storyboardGrid");
  grid.innerHTML = imagePrompts
    .map((item, idx) => {
      const slot = item.slot || `IMAGE_${idx + 1}`;
      const history = state.slotImageHistoryMap[slot] || [];
      const activeIdx = state.slotActiveVersionIdx[slot] ?? history.length - 1;
      const saved = history[activeIdx] || null;
      const slotRef = state.slotRefImageMap[slot] || null;

      const previewHtml = saved
        ? `<img src="${escapeHtml(saved.imageUrl)}" alt="${escapeHtml(item.role || slot)}" data-zoom="${escapeHtml(saved.imageUrl)}" title="クリックで拡大表示" />`
        : `<span>未生成（${escapeHtml(item.placement || "本文挿入")}）</span>`;

      const versionBarHtml =
        history.length > 0
          ? `<div class="shot-versions">
               <span class="sub-note">生成履歴:</span>
               ${history
                 .map(
                   (ver, vIdx) =>
                     `<button class="ver-pill ${vIdx === activeIdx ? "active" : ""}" data-vidx="${vIdx}" type="button">v${vIdx + 1}${vIdx === history.length - 1 ? " (最新)" : ""}</button>`
                 )
                 .join("")}
             </div>`
          : "";

      const slotRefHtml = slotRef
        ? `<div class="ref-thumb-chip" style="margin-top:4px;">
             <img src="${escapeHtml(slotRef.dataUrl)}" alt="お手本" data-zoom="${escapeHtml(slotRef.dataUrl)}" />
             <span>この枠のお手本: ${escapeHtml(slotRef.name.slice(0, 12))}</span>
             <button class="link-btn btn-clear-slot-ref" type="button">✕</button>
           </div>`
        : "";

      const isFirstThumb = idx === 0 || /サムネ/i.test(String(item.role || ""));
      const defaultShotSize = item.size || (isFirstThumb ? $("articleThumbnailRatio")?.value || "9:16" : "16:9");
      const curFontPreset = item.fontPreset || $("articleFontPreset")?.value || "bold_gothic";

      return `
      <div class="shot-card" data-idx="${idx}" data-slot="${escapeHtml(slot)}">
        <div class="shot-preview">${previewHtml}</div>
        <div class="shot-body">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
            <strong style="font-size:12.5px;">${escapeHtml(item.role || `図解 ${idx + 1}`)}</strong>
            <div style="display:inline-flex;gap:5px;align-items:center;flex-wrap:wrap;">
              <select class="shot-size" style="width:auto;padding:3px 7px;font-size:11.5px;" aria-label="画像比率">
                <option value="1280x670" ${defaultShotSize === "1280x670" ? "selected" : ""}>note見出し(1280×670)</option>
                <option value="9:16" ${defaultShotSize === "9:16" ? "selected" : ""}>9:16 縦長(Xサムネ)</option>
                <option value="16:9" ${defaultShotSize === "16:9" ? "selected" : ""}>16:9 横長(X標準)</option>
                <option value="5:2" ${defaultShotSize === "5:2" ? "selected" : ""}>5:2 ワイド(X記事カバー)</option>
                <option value="1536x1024" ${defaultShotSize === "1536x1024" ? "selected" : ""}>3:2 横長</option>
                <option value="1024x1024" ${defaultShotSize === "1024x1024" ? "selected" : ""}>1:1 正方形</option>
                <option value="1024x1536" ${defaultShotSize === "1024x1536" ? "selected" : ""}>2:3 縦長</option>
              </select>
              <select class="shot-font-preset" style="width:auto;padding:3px 7px;font-size:11.5px;" aria-label="文字フォントデザイン">
                <option value="bold_gothic" ${curFontPreset === "bold_gothic" ? "selected" : ""}>極太ゴシック</option>
                <option value="luxury_mincho" ${curFontPreset === "luxury_mincho" ? "selected" : ""}>高級明朝体</option>
                <option value="hand_marker" ${curFontPreset === "hand_marker" ? "selected" : ""}>手書きマーカー</option>
                <option value="round_gothic" ${curFontPreset === "round_gothic" ? "selected" : ""}>丸ゴシック</option>
                <option value="brush_impact" ${curFontPreset === "brush_impact" ? "selected" : ""}>筆文字・毛筆</option>
                <option value="modern_sans" ${curFontPreset === "modern_sans" ? "selected" : ""}>モダンサンセリフ</option>
              </select>
            </div>
          </div>

          ${versionBarHtml}

          <div class="field" style="margin-top:4px;">
            <input class="shot-regen-note" type="text" placeholder="再生成・修正の指定（例：文字を大きく / 白ノート風に / 赤と紺に）" style="font-size:12px;padding:6px 8px;" />
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
            <label class="tool-chip" style="cursor:pointer;font-size:11.5px;padding:3px 8px;">
              ${ico("image", 13)} 参考画像を指定
              <input class="shot-ref-input" type="file" accept="image/*" hidden />
            </label>
            <details style="flex:1;min-width:120px;">
              <summary style="font-size:11.5px;color:var(--text-muted);cursor:pointer;text-align:right;">基本プロンプトを編集</summary>
              <textarea class="std-input shot-prompt" rows="3" style="margin-top:6px;font-size:12px;">${escapeHtml(item.prompt || "")}</textarea>
            </details>
          </div>
          <div class="shot-ref-holder">${slotRefHtml}</div>

          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-top:4px;">
            <span class="shot-download-area">
              ${
                saved
                  ? `<button class="btn-ico sm btn-dl-shot" type="button" data-tip="PNG画像をダウンロード" aria-label="PNGダウンロード">${ico("download", 14)}</button>`
                  : ""
              }
            </span>
            <button class="btn btn-primary btn-sm btn-gen-shot" type="button">${saved ? "指定して再生成" : "画像を生成"}</button>
          </div>
        </div>
      </div>`;
    })
    .join("");

  grid.querySelectorAll(".shot-card").forEach((card) => {
    const idx = Number(card.dataset.idx);
    const slot = card.dataset.slot;
    const item = imagePrompts[idx];

    card.querySelector(".btn-gen-shot").addEventListener("click", () => generateShot(card, item));
    card.querySelector("img[data-zoom]")?.addEventListener("click", (e) => openLightbox(e.target.dataset.zoom));

    card.querySelector(".btn-dl-shot")?.addEventListener("click", () => {
      const cur = state.generatedImageMap[slot];
      if (cur) triggerImageDownload(cur.imageUrl, cur.filename || `${slot}.png`);
    });

    card.querySelectorAll(".ver-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        state.slotActiveVersionIdx[slot] = Number(pill.dataset.vidx);
        renderStoryboard(state.lastGeneration?.result?.imagePrompts || imagePrompts, state.lastGeneration?.images || existingImages);
      });
    });

    card.querySelector(".shot-prompt")?.addEventListener("input", (e) => {
      if (item) item.prompt = e.target.value;
      scheduleGenerationAutoSave();
    });

    card.querySelector(".shot-ref-input")?.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const dataUrl = await compressImageFileToDataUrl(file);
      state.slotRefImageMap[slot] = { name: file.name || "お手本画像", dataUrl };
      renderStoryboard(state.lastGeneration?.result?.imagePrompts || imagePrompts, state.lastGeneration?.images || existingImages);
      showToast(`${item.role || slot} に真似したい画像をセットしました`);
    });

    card.querySelector(".btn-clear-slot-ref")?.addEventListener("click", () => {
      delete state.slotRefImageMap[slot];
      renderStoryboard(state.lastGeneration?.result?.imagePrompts || imagePrompts, state.lastGeneration?.images || existingImages);
    });
  });
}

async function ensureExactXAspectDataUrl(dataUrl, requestedSize) {
  const ratioTargets = {
    "1280x670": { w: 1280, h: 670, r: 1280 / 670, exactPixels: true },
    "9:16": { w: 1080, h: 1920, r: 9 / 16 },
    "16:9": { w: 1600, h: 900, r: 16 / 9 },
    "5:2": { w: 1500, h: 600, r: 5 / 2 },
  };
  const spec = ratioTargets[requestedSize];
  if (!spec || !String(dataUrl || "").startsWith("data:image/")) return dataUrl;
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const srcR = img.naturalWidth / Math.max(1, img.naturalHeight);
      if (!spec.exactPixels && Math.abs(srcR - spec.r) / spec.r <= 0.035) {
        resolve(dataUrl);
        return;
      }
      if (spec.exactPixels && img.naturalWidth === spec.w && img.naturalHeight === spec.h) {
        resolve(dataUrl);
        return;
      }
      const canvas = document.createElement("canvas");
      canvas.width = spec.w;
      canvas.height = spec.h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return resolve(dataUrl);
      // 中央基準で指定アスペクト比へ精密フィット（安全余白設計により文字切れなし）
      let sx = 0;
      let sy = 0;
      let sw = img.naturalWidth;
      let sh = img.naturalHeight;
      if (srcR > spec.r) {
        sw = Math.round(img.naturalHeight * spec.r);
        sx = Math.round((img.naturalWidth - sw) / 2);
      } else {
        sh = Math.round(img.naturalWidth / spec.r);
        sy = Math.round((img.naturalHeight - sh) / 2);
      }
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, spec.w, spec.h);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

async function generateShot(card, item) {
  const btn = card.querySelector(".btn-gen-shot");
  const preview = card.querySelector(".shot-preview");
  const promptEl = card.querySelector(".shot-prompt");
  const regenEl = card.querySelector(".shot-regen-note");
  const prompt = (promptEl ? promptEl.value : item?.prompt || "").trim();
  const regenInstruction = (regenEl ? regenEl.value : "").trim();
  const size = card.querySelector(".shot-size").value;
  const fontPreset = card.querySelector(".shot-font-preset")?.value || $("articleFontPreset")?.value || "bold_gothic";
  const fontCustom = ($("articleFontCustom")?.value || "").trim();
  const slot = card.dataset.slot;
  const engine = getSelectedImageEngine();

  if (!prompt) return;
  if (item) {
    item.size = size;
    item.fontPreset = fontPreset;
  }

  const slotRef = state.slotRefImageMap[slot];
  const refUrls = [
    ...(slotRef ? [slotRef.dataUrl] : []),
    ...state.globalRefImages.map((x) => x.dataUrl),
  ].slice(0, 3);

  btn.disabled = true;
  btn.textContent = "生成中...";
  preview.innerHTML = `<span>${escapeHtml(engine.label)}（${escapeHtml(size)}）で描画中...</span>`;

  const isThumbSlot = slot === "IMAGE_1" || /サムネ/i.test(String(item?.role || ""));
  const activeChar = getActiveCharacter();
  const charStyle = isThumbSlot ? ($("articleCharStyle")?.value || "none") : "none";
  const charImageDataUrl =
    isThumbSlot && charStyle !== "none"
      ? state.articleCustomCharImg?.dataUrl || activeChar?.avatarDataUrl || ""
      : "";

  try {
    const res = await api("/api/images/generate", {
      method: "POST",
      body: JSON.stringify({
        provider: engine.provider,
        imageModel: engine.imageModel,
        characterId: state.activeCharId,
        prompt,
        regenInstruction,
        referenceImageDataUrls: refUrls,
        charStyle,
        charVisualNote: activeChar?.characterVisualNote || "",
        charImageDataUrl,
        thumbMainText: isThumbSlot ? ($("articleThumbMainText")?.value || "").trim() : "",
        thumbSubText: isThumbSlot ? ($("articleThumbSubText")?.value || "").trim() : "",
        thumbTextNote: isThumbSlot ? ($("articleThumbTextNote")?.value || "").trim() : "",
        size,
        fontPreset,
        fontCustom,
        quality: "medium",
        generationId: state.lastGeneration?.id || null,
        slot,
        role: item?.role || "",
      }),
    });
    const img = res.image;
    if (img?.imageUrl && ["1280x670", "9:16", "16:9", "5:2"].includes(size)) {
      img.imageUrl = await ensureExactXAspectDataUrl(img.imageUrl, size);
    }
    if (Array.isArray(res.generations)) {
      state.data.generations = res.generations;
      const updatedGen = res.generations.find((g) => g.id === state.lastGeneration?.id);
      if (updatedGen) state.lastGeneration = updatedGen;
    } else if (state.lastGeneration) {
      state.lastGeneration.images = Array.isArray(state.lastGeneration.images) ? state.lastGeneration.images : [];
      state.lastGeneration.images.push(img);
    }

    const histLen = (state.lastGeneration?.images || []).filter((x) => (x.slot || "IMAGE_1") === slot).length;
    state.slotActiveVersionIdx[slot] = Math.max(0, histLen - 1);

    renderStoryboard(state.lastGeneration?.result?.imagePrompts || [item], state.lastGeneration?.images || [img]);
    renderQuickResumeBar();
    showToast("画像を生成・保存しました（いつでも再ダウンロードできます）");
  } catch (err) {
    preview.innerHTML = `<span style="color:var(--accent);padding:10px;text-align:center;">${escapeHtml(err.message)}</span>`;
    btn.textContent = "再試行";
    btn.disabled = false;
  }
}

function openLightbox(url) {
  $("lightboxImg").src = url;
  $("imageLightbox").classList.remove("hidden");
}

/* ===== 音声録音 ===== */
function attachAudioDataUrl(dataUrl, label) {
  state.audioDataUrl = dataUrl;
  state.audioFileName = label;
  $("audioAttachmentName").textContent = label;
  $("audioPreview").src = dataUrl;
  $("audioAttachmentBar").classList.remove("hidden");
  $("btnGenerate").disabled = false;
  updateGenerateButtonLabel();
}

function clearAudioAttachment() {
  state.audioDataUrl = null;
  state.audioFileName = "";
  $("audioPreview").removeAttribute("src");
  $("audioAttachmentBar").classList.add("hidden");
  updateGenerateButtonLabel();
}

function stopVoiceWaveformMonitor() {
  if (state._voiceRafId) {
    cancelAnimationFrame(state._voiceRafId);
    state._voiceRafId = null;
  }
  if (state._voiceAudioCtx) {
    try {
      state._voiceAudioCtx.close();
    } catch {}
    state._voiceAudioCtx = null;
  }
  const wf = $("liveVoiceWaveform");
  if (wf) {
    wf.classList.add("hidden");
    wf.querySelectorAll("span").forEach((s) => {
      s.style.height = "5px";
    });
  }
}

function startVoiceWaveformMonitor(stream) {
  const wf = $("liveVoiceWaveform");
  if (!wf) return;
  wf.classList.remove("hidden");
  const bars = [...wf.querySelectorAll("span")];
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx || !stream) throw new Error("no AudioContext");
    const ctx = new AudioCtx();
    const src = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 64;
    src.connect(analyser);
    state._voiceAudioCtx = ctx;
    const data = new Uint8Array(analyser.frequencyBinCount);
    const draw = () => {
      analyser.getByteFrequencyData(data);
      bars.forEach((bar, i) => {
        const v = data[(i * 2 + 1) % data.length] || 0;
        const h = Math.max(4, Math.min(20, Math.round(4 + (v / 255) * 16)));
        bar.style.height = `${h}px`;
      });
      state._voiceRafId = requestAnimationFrame(draw);
    };
    draw();
  } catch {
    let phase = 0;
    const drawFallback = () => {
      phase += 0.25;
      bars.forEach((bar, i) => {
        const h = Math.round(6 + Math.abs(Math.sin(phase + i * 0.8)) * 12);
        bar.style.height = `${h}px`;
      });
      state._voiceRafId = requestAnimationFrame(drawFallback);
    };
    drawFallback();
  }
}

function stopActiveRecording() {
  stopVoiceWaveformMonitor();
  return new Promise((resolve) => {
    const mr = state.mediaRecorder;
    if (!mr || mr.state !== "recording") {
      resolve();
      return;
    }
    state._onRecordingReady = resolve;
    mr.stop();
    $("btnRecordToggle").classList.remove("recording");
    clearInterval(state._recTimer);
    $("recordBtnLabel").textContent = "録音して作成";
  });
}

async function toggleRecording() {
  const btn = $("btnRecordToggle");
  if (state.mediaRecorder && state.mediaRecorder.state === "recording") {
    await stopActiveRecording();
    return;
  }

  try {
    setStudioError("");
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    state.audioChunks = [];
    const mr = new MediaRecorder(stream);
    state.mediaRecorder = mr;
    mr.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) state.audioChunks.push(e.data);
    };
    mr.onstop = () => {
      stopVoiceWaveformMonitor();
      clearInterval(state._recTimer);
      stream.getTracks().forEach((t) => t.stop());
      const rawMime = (mr.mimeType || "audio/webm").split(";")[0];
      const blob = new Blob(state.audioChunks, { type: rawMime || "audio/webm" });
      const reader = new FileReader();
      reader.onloadend = () => {
        attachAudioDataUrl(reader.result, `録音データ（${Math.max(1, Math.round(blob.size / 1024))}KB）`);
        showToast("録音が完了しました。そのまま作成ボタンを押せます");
        if (state._onRecordingReady) {
          const done = state._onRecordingReady;
          state._onRecordingReady = null;
          done();
        }
      };
      reader.readAsDataURL(blob);
    };
    mr.start(250);
    btn.classList.add("recording");
    startVoiceWaveformMonitor(stream);
    let sec = 0;
    $("recordBtnLabel").textContent = "録音停止 (0:00)";
    clearInterval(state._recTimer);
    state._recTimer = setInterval(() => {
      sec += 1;
      $("recordBtnLabel").textContent = `録音停止 (${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")})`;
    }, 1000);
    updateGenerateButtonLabel();
  } catch (err) {
    setStudioError(`マイクを起動できませんでした: ${err.message}`);
  }
}

function toggleWebSpeech() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    return setStudioError("このブラウザはリアルタイム文字入力に未対応です。左の「録音して作成」を使ってください。");
  }
  const btn = $("btnWebSpeech");
  if (state.speechRecognition) {
    state.speechRecognition.stop();
    state.speechRecognition = null;
    btn.classList.remove("recording", "is-active");
    btn.innerHTML = ico("waveform", 15);
    btn.dataset.tip = "音声でリアルタイム文字入力";
    return;
  }
  const rec = new SR();
  rec.lang = "ja-JP";
  rec.continuous = true;
  rec.interimResults = false;
  rec.onresult = (e) => {
    for (let i = e.resultIndex; i < e.results.length; i += 1) {
      if (e.results[i].isFinal) {
        const ta = $("postDraft");
        ta.value += (ta.value ? "\n" : "") + e.results[i][0].transcript;
      }
    }
  };
  rec.onend = () => {
    state.speechRecognition = null;
    btn.classList.remove("recording", "is-active");
    btn.innerHTML = ico("waveform", 15);
    btn.dataset.tip = "音声でリアルタイム文字入力";
  };
  rec.start();
  state.speechRecognition = rec;
  btn.classList.add("recording", "is-active");
  btn.innerHTML = ico("pause", 15);
  btn.dataset.tip = "音声入力を停止";
}

/* ============================================================================
 * VIEW 3: 過去のポスト・記事（AI生成作＋登録ストック統合・制作画面への1クリック復帰・画像再DL）
 * ============================================================================ */
function renderStockExplorer() {
  const listEl = $("stockFlList");
  const detailEl = $("stockFlDetail");
  const subFilter = $("postsSubTypeFilter").value;
  const outFilter = $("postsOutcomeFilter").value;
  const memberVal = $("postsMemberFilter")?.value || "all";
  const visVal = $("postsVisibilityFilter")?.value || "all";
  const onlyCurrent = $("chkPostsCurrentChar").checked;

  const unified = getUnifiedPastItems().filter((item) => {
    if (onlyCurrent && item.characterId !== state.activeCharId) return false;
    if (!matchesMemberAndVisibilityFilter(item, { memberVal, visVal })) return false;
    if (state.postsMediaFilter === "post" && item.mediaType !== "post") return false;
    if (state.postsMediaFilter === "article" && item.mediaType !== "article") return false;
    if (state.postsMediaFilter === "stock_only" && item.sourceKind !== "stock") return false;
    if (subFilter !== "all" && item.subType !== subFilter) return false;
    if (outFilter !== "all" && item.outcome !== outFilter) return false;
    return true;
  });

  if (state.postsSort === "liked") {
    unified.sort((a, b) => Number(isFavoritedItem(b.uid)) - Number(isFavoritedItem(a.uid)));
  } else if (state.postsSort === "oldest") {
    unified.sort((a, b) => String(a.createdAt || "").localeCompare(String(b.createdAt || "")));
  } else if (state.postsSort === "imp_desc") {
    unified.sort((a, b) => (Number(b.postRef?.impressions || 0) || 0) - (Number(a.postRef?.impressions || 0) || 0));
  } else {
    unified.sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
  }

  if (!unified.length) {
    listEl.innerHTML = `<div style="padding:16px;" class="sub-note">該当する過去のポスト・記事はまだありません。</div>`;
    detailEl.innerHTML = `<div class="sub-note">執筆本陣で作成すると自動でここに残り、いつでも続きの編集や画像の再生成に戻れます。</div>`;
    return;
  }

  if (!state.stockActiveId || !unified.some((x) => x.uid === state.stockActiveId)) {
    state.stockActiveId = unified[0].uid;
  }

  const outcomeLabels = {
    buzz: "伸びた・手本",
    normal: "作成済",
    draft: "下書き",
    flop: "伸び悩み",
  };

  const prevStockScroll = listEl.scrollTop;
  listEl.innerHTML = unified
    .map((item, idx) => {
      const line1 = firstLineOf(item.content);
      const isPinned = state.stockPinnedId === item.uid;
      const isPrev = state.stockActiveId === item.uid;
      const dateLabel = item.createdAt ? String(item.createdAt).slice(5, 16).replace("T", " ") : "";
      const imgCount = item.images?.length || 0;
      return `
      <button class="fl-row ${isPinned ? "pinned" : ""} ${isPrev ? "previewing" : ""}" data-uid="${escapeHtml(item.uid)}" data-idx="${idx}" type="button">
        <span class="fl-check">${isPinned ? "✓" : ""}</span>
        <div style="min-width:0;flex:1;">
          <div class="fl-text">${escapeHtml(line1)}</div>
          <div class="fl-submeta">
            <span class="tag ${item.mediaType === "article" ? "tag-accent" : ""}">${escapeHtml(item.subType)}</span>
            ${item.authorName ? `<span class="tag">${ico("user", 10)} ${escapeHtml(item.authorName)}</span>` : ""}
            ${item.visibility === "private" ? `<span class="tag" style="color:var(--amber);">${ico("lock", 10)} 個人限定</span>` : ""}
            ${hasValidTwoAxisData(item.twoAxisAnalysis) ? `<span class="tag tag-jade">2軸分析済</span>` : ""}
            ${imgCount ? `<span class="tag tag-jade">${ico("image", 12)} 画像${imgCount}枚</span>` : ""}
            <span>${escapeHtml(item.sourceKind === "generation" ? "制作履歴" : outcomeLabels[item.outcome] || "ストック")}</span>
            ${item.characterName ? `<span>・${escapeHtml(item.characterName)}</span>` : ""}
            ${dateLabel ? `<span>・${escapeHtml(dateLabel)}</span>` : ""}
          </div>
        </div>
      </button>`;
    })
    .join("");
  if (prevStockScroll > 0) listEl.scrollTop = prevStockScroll;

  const curItem = unified.find((x) => x.uid === state.stockActiveId) || unified[0];
  if (curItem.sourceKind === "generation") {
    renderGenerationOrganizeDetail(curItem.genRef, detailEl);
  } else {
    renderStockItemDetail(curItem.postRef, detailEl);
  }

  listEl.querySelectorAll(".fl-row").forEach((row) => {
    const uid = row.dataset.uid;
    const idx = Number(row.dataset.idx);

    row.addEventListener("mouseenter", () => {
      if (window.matchMedia && !window.matchMedia("(hover: hover)").matches) return;
      if (state.stockPinnedId) return;
      state.stockActiveId = uid;
      listEl.querySelectorAll(".fl-row").forEach((r) => r.classList.toggle("previewing", r.dataset.uid === uid));
      const found = unified.find((x) => x.uid === uid);
      if (!found) return;
      if (found.sourceKind === "generation") renderGenerationOrganizeDetail(found.genRef, detailEl);
      else renderStockItemDetail(found.postRef, detailEl);
    });

    row.addEventListener("click", () => {
      if (state.stockPinnedId === uid) {
        state.stockPinnedId = null;
        const next = unified[idx + 1] || unified[0];
        state.stockActiveId = next ? next.uid : null;
      } else {
        state.stockPinnedId = uid;
        state.stockActiveId = uid;
      }
      renderStockExplorer();
    });
  });
}

function extractGenMainText(gen) {
  const r = gen.result || {};
  if (gen.mode === "article") return r.articleMarkdown || r.mainDraft || "";
  if (isFunnelGeneration(gen) && Array.isArray(r.funnelItems) && r.funnelItems.length) {
    return r.funnelItems
      .map((it, i) => `【${it.badge || `Step ${i + 1}`}${it.title ? `｜${it.title}` : ""}】\n${it.content || ""}`)
      .join("\n\n");
  }
  if (Array.isArray(r.drafts) && r.drafts[0]?.content) {
    return r.drafts.map((d, i) => `【${i + 1}本目】\n${d.content}`).join("\n\n");
  }
  return r.mainDraft || "";
}

function renderGenerationOrganizeDetail(gen, detailEl) {
  const text = extractGenMainText(gen);
  const allSubTypes = [...ALL_POST_SUBTYPES, ...ARTICLE_SUBTYPES, ...FUNNEL_SUBTYPES];
  const imgs = Array.isArray(gen.images) ? gen.images : [];
  const imgsHtml = imgs.length
    ? `<div>
         <strong style="font-size:12.5px;">生成済みの画像（クリックで拡大・何度でも再ダウンロード可能）</strong>
         <div class="past-img-strip">
           ${imgs
             .map(
               (im, i) => `
             <div class="past-img-card">
               <img src="${escapeHtml(im.imageUrl)}" alt="${escapeHtml(im.role || im.slot || "")}" data-zoom="${escapeHtml(im.imageUrl)}" />
               <div style="font-size:11px;font-weight:700;">${escapeHtml(im.role || im.slot || `画像${i + 1}`)}</div>
               <button class="btn btn-secondary btn-sm btn-dl-past-img" data-iidx="${i}" type="button">PNG保存</button>
             </div>`
             )
             .join("")}
         </div>
       </div>`
    : "";

  const isMineGen = gen.isMine !== false;
  detailEl.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:10px;">
      <div class="team-reuse-bar">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          ${renderAuthorAndVisBadgesHtml(gen, { interactiveVisAttr: isMineGen ? 'id="btnToggleDetailGenVis"' : "" })}
          <strong>${gen.mode === "article" ? "記事の制作データ" : "ポストの制作データ"}</strong>
        </div>
        <div class="team-reuse-actions">
          <button class="btn btn-primary btn-sm" id="btnGenUseAsModel" type="button">${ico("pen", 13)} お手本にして自分のキャラで書く</button>
          <button class="btn btn-secondary btn-sm" id="btnGenDuplicateStudio" type="button">${ico("copy", 13)} 自分の制作画面に複製して開く</button>
          ${isMineGen ? `<button class="btn btn-secondary btn-sm" id="btnResumeGenStudio" type="button">元の制作画面に戻る</button>` : ""}
          ${isMineGen ? `<button class="link-btn" id="btnDelGenItem" type="button">削除</button>` : ""}
        </div>
      </div>
      ${imgsHtml}
      <div class="inline-grid-3">
        <div class="field">
          <label>媒体</label>
          <select id="orgGenMedia">
            <option value="post" ${gen.mode !== "article" ? "selected" : ""}>ポスト</option>
            <option value="article" ${gen.mode === "article" ? "selected" : ""}>記事</option>
          </select>
        </div>
        <div class="field">
          <label>種類</label>
          <select id="orgGenSubType">
            ${allSubTypes.map((s) => `<option value="${escapeHtml(s)}" ${s === gen.subType ? "selected" : ""}>${escapeHtml(s)}</option>`).join("")}
          </select>
        </div>
        <div class="field">
          <label>手本ストック評価</label>
          <select id="orgGenOutcome">
            <option value="buzz">伸びた・手本として登録</option>
            <option value="normal" selected>公開済・通常</option>
            <option value="draft">下書き</option>
          </select>
        </div>
      </div>
      <textarea id="orgGenContent" class="std-input" rows="10" ${isMineGen ? "" : "readonly"}>${escapeHtml(text)}</textarea>
      <div id="genDetailTwoAxisBox" class="two-axis-widget">${renderTwoAxisWidgetHtml(gen.result?.twoAxisAnalysis)}</div>
    </div>
    <div class="fl-preview-actions">
      <button class="btn-ico sm" id="btnCopyGenBody" type="button" data-tip="全文をコピー" aria-label="全文コピー">${ico("copy", 14)}</button>
      <button class="btn btn-secondary btn-sm" id="btnPromoteGenToStock" type="button">${ico("bookmark", 14)} 自分の手本ストックに登録</button>
    </div>
  `;

  $("btnResumeGenStudio")?.addEventListener("click", () => resumeWorkItemInStudio(`gen:${gen.id}`));
  $("btnGenUseAsModel")?.addEventListener("click", () => {
    useItemAsModelWithMyChar({
      text: $("orgGenContent")?.value || text,
      mediaType: gen.mode === "article" ? "article" : "post",
      subType: gen.subType || "",
      authorName: gen.authorName || gen.characterName || "",
    });
  });
  $("btnGenDuplicateStudio")?.addEventListener("click", () => {
    duplicateItemToMyStudio({
      text: $("orgGenContent")?.value || text,
      mediaType: gen.mode === "article" ? "article" : "post",
      subType: gen.subType || "",
      twoAxisAnalysis: gen.result?.twoAxisAnalysis || null,
      images: gen.images || [],
      sourceAuthor: gen.authorName || gen.characterName || "",
    });
  });
  $("btnToggleDetailGenVis")?.addEventListener("click", async () => {
    const nextVis = gen.visibility === "private" ? "group" : "private";
    const res = await api(`/api/generations/${gen.id}`, {
      method: "PUT",
      body: JSON.stringify({ visibility: nextVis }),
    });
    if (Array.isArray(res.generations)) state.data.generations = res.generations;
    if (res.generation && state.lastGeneration?.id === gen.id) state.lastGeneration = res.generation;
    renderStockExplorer();
    showToast(nextVis === "private" ? "個人限定（非公開）に変更しました" : "チーム共有に変更しました");
  });
  bindTwoAxisAnalyzeButton($("genDetailTwoAxisBox"), {
    targetKind: "generation",
    targetId: gen.id,
    getText: () => $("orgGenContent")?.value || text,
    mediaType: gen.mode === "article" ? "article" : "post",
    title: firstLineOf(text),
    onUpdated: (ta) => {
      gen.result = gen.result || {};
      gen.result.twoAxisAnalysis = ta;
      renderStockExplorer();
    },
  });

  detailEl.querySelectorAll("img[data-zoom]").forEach((im) => {
    im.addEventListener("click", () => openLightbox(im.dataset.zoom));
  });
  detailEl.querySelectorAll(".btn-dl-past-img").forEach((btn) => {
    btn.addEventListener("click", () => {
      const im = imgs[Number(btn.dataset.iidx)];
      if (im) triggerImageDownload(im.imageUrl, im.filename || "diagram.png");
    });
  });

  $("btnCopyGenBody").addEventListener("click", async () => {
    await navigator.clipboard.writeText($("orgGenContent").value);
    showToast("コピーしました");
  });

  $("btnPromoteGenToStock").addEventListener("click", async () => {
    const outVal = $("orgGenOutcome").value;
    const res = await api("/api/posts", {
      method: "POST",
      body: JSON.stringify({
        characterId: state.activeCharId || gen.characterId,
        mediaType: $("orgGenMedia").value,
        subType: $("orgGenSubType").value,
        outcome: outVal,
        visibility: outVal === "draft" ? "private" : "group",
        content: $("orgGenContent").value,
        twoAxisAnalysis: gen.result?.twoAxisAnalysis || null,
        memo: "制作履歴から手本登録",
      }),
    });
    state.data.posts = res.posts;
    renderAll();
    showToast("手本ストックに登録しました");
  });

  $("btnDelGenItem")?.addEventListener("click", async (e) => {
    if (!e._fromHold && !confirm("この制作履歴を削除しますか？")) return;
    const res = await api(`/api/generations/${gen.id}`, { method: "DELETE" });
    state.data.generations = res.generations;
    if (state.lastGeneration?.id === gen.id) {
      state.lastGeneration = res.generations[0] || null;
      if (state.lastGeneration) displayGeneration(state.lastGeneration);
    }
    state.stockActiveId = null;
    state.stockPinnedId = null;
    renderAll();
    showToast("削除しました");
  });
}

function renderStockItemDetail(post, detailEl) {
  const allSubTypes = [...ALL_POST_SUBTYPES, ...ARTICLE_SUBTYPES, ...FUNNEL_SUBTYPES];
  const isMinePost = post.isMine !== false;
  detailEl.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:10px;">
      <div class="team-reuse-bar">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          ${renderAuthorAndVisBadgesHtml(post, { interactiveVisAttr: isMinePost ? 'id="btnToggleStockPostVis"' : "" })}
          <strong>過去の${post.mediaType === "article" ? "記事" : "ポスト"}（ストック）</strong>
        </div>
        <div class="team-reuse-actions">
          <button class="btn btn-primary btn-sm" id="btnPostUseAsModel" type="button">${ico("pen", 13)} お手本にして自分のキャラで書く</button>
          <button class="btn btn-secondary btn-sm" id="btnPostDuplicateStudio" type="button">${ico("copy", 13)} 自分の制作画面に複製して開く</button>
          ${isMinePost ? `<button class="btn-ico sm danger" id="btnDeleteStockPost" type="button" data-tip="削除（長押し）" aria-label="削除">${ico("trash", 14)}</button>` : ""}
        </div>
      </div>
      <div class="inline-grid-3">
        <div class="field">
          <label>媒体</label>
          <select id="editPostMedia" ${isMinePost ? "" : "disabled"}>
            <option value="post" ${post.mediaType !== "article" ? "selected" : ""}>ポスト</option>
            <option value="article" ${post.mediaType === "article" ? "selected" : ""}>記事</option>
          </select>
        </div>
        <div class="field">
          <label>種類</label>
          <select id="editPostSubType" ${isMinePost ? "" : "disabled"}>
            ${allSubTypes.map((s) => `<option value="${escapeHtml(s)}" ${(post.subType || post.category) === s ? "selected" : ""}>${escapeHtml(s)}</option>`).join("")}
          </select>
        </div>
        <div class="field">
          <label>評価区分</label>
          <select id="editPostOutcome" ${isMinePost ? "" : "disabled"}>
            <option value="buzz" ${post.outcome === "buzz" ? "selected" : ""}>伸びた・手本</option>
            <option value="normal" ${post.outcome === "normal" ? "selected" : ""}>公開済・通常</option>
            <option value="draft" ${post.outcome === "draft" ? "selected" : ""}>下書き</option>
            <option value="flop" ${post.outcome === "flop" ? "selected" : ""}>伸び悩み（反面教師）</option>
          </select>
        </div>
      </div>
      <textarea id="editPostContent" class="std-input" rows="9" ${isMinePost ? "" : "readonly"}>${escapeHtml(post.content)}</textarea>
      <input id="editPostMemo" type="text" value="${escapeHtml(post.memo || "")}" placeholder="メモ（勝因・用途など）" ${isMinePost ? "" : "readonly"} />
      <div id="stockPostTwoAxisBox" class="two-axis-widget">${renderTwoAxisWidgetHtml(post.twoAxisAnalysis)}</div>
    </div>
    <div class="fl-preview-actions">
      <button class="btn-ico sm" id="btnCopyStockPost" type="button" data-tip="全文をコピー" aria-label="全文コピー">${ico("copy", 14)}</button>
      <button class="btn btn-secondary btn-sm" id="btnAddStockToSkeleton" type="button">${ico("flame", 14)} バズストックに追加</button>
      ${isMinePost ? `<button class="btn btn-primary btn-sm" id="btnUpdateStockPost" type="button">${ico("check", 14)} 保存</button>` : ""}
    </div>
  `;

  $("btnCopyStockPost").addEventListener("click", async () => {
    await navigator.clipboard.writeText($("editPostContent").value);
    showToast("コピーしました");
  });

  $("btnPostUseAsModel")?.addEventListener("click", () => {
    useItemAsModelWithMyChar({
      text: $("editPostContent")?.value || post.content,
      mediaType: post.mediaType === "article" ? "article" : "post",
      subType: post.subType || "",
      authorName: post.authorName || "",
    });
  });

  $("btnPostDuplicateStudio")?.addEventListener("click", () => {
    duplicateItemToMyStudio({
      text: $("editPostContent")?.value || post.content,
      mediaType: post.mediaType === "article" ? "article" : "post",
      subType: post.subType || "",
      twoAxisAnalysis: post.twoAxisAnalysis || null,
      sourceAuthor: post.authorName || "",
    });
  });

  $("btnToggleStockPostVis")?.addEventListener("click", async () => {
    const nextVis = post.visibility === "private" ? "group" : "private";
    const res = await api(`/api/posts/${post.id}`, {
      method: "PUT",
      body: JSON.stringify({ visibility: nextVis }),
    });
    if (Array.isArray(res.posts)) state.data.posts = res.posts;
    renderStockExplorer();
    showToast(nextVis === "private" ? "個人限定（下書き非公開）に変更しました" : "チーム共有に変更しました");
  });

  bindTwoAxisAnalyzeButton($("stockPostTwoAxisBox"), {
    targetKind: "post",
    targetId: post.id,
    getText: () => $("editPostContent")?.value || post.content,
    mediaType: post.mediaType === "article" ? "article" : "post",
    title: post.title || firstLineOf(post.content),
    onUpdated: (ta) => {
      post.twoAxisAnalysis = ta;
      renderStockExplorer();
    },
  });

  $("btnAddStockToSkeleton").addEventListener("click", async () => {
    const body = $("editPostContent").value.trim();
    if (!body) return;
    const res = await api("/api/patterns", {
      method: "POST",
      body: JSON.stringify({
        targetType: $("editPostMedia").value === "article" ? "article" : "post",
        firstLine: firstLineOf(body),
        samplePost: body,
        template: body,
        sourceNote: "投稿・記事ストックから追加",
      }),
    });
    state.data.sharedPatterns = res.sharedPatterns;
    renderAll();
    showToast("骨格リスト（1行目選択肢）に追加しました");
  });

  $("btnUpdateStockPost")?.addEventListener("click", async () => {
    const res = await api(`/api/posts/${post.id}`, {
      method: "PUT",
      body: JSON.stringify({
        mediaType: $("editPostMedia").value,
        subType: $("editPostSubType").value,
        outcome: $("editPostOutcome").value,
        content: $("editPostContent").value,
        memo: $("editPostMemo").value,
      }),
    });
    state.data.posts = res.posts;
    renderAll();
    showToast("分類と内容を更新しました");
  });

  $("btnDeleteStockPost")?.addEventListener("click", async (e) => {
    if (!e._fromHold && !confirm("この投稿・記事を削除しますか？")) return;
    const res = await api(`/api/posts/${post.id}`, { method: "DELETE" });
    state.data.posts = res.posts;
    state.stockActiveId = null;
    state.stockPinnedId = null;
    renderAll();
    showToast("削除しました");
  });
}

/* ============================================================================
 * VIEW 4: 学習メモ（既存ルール全件収録 ＋ 自由追加・削除）
 * ============================================================================ */
const BROAD_MEMO_FORMAT_TAGS = new Set([
  "X記事",
  "Xポスト",
  "Xリプ",
  "新規開拓リプ",
  "引用リポスト",
  "海外記事",
  "海外X記事",
  "教育スレッド",
  "note記事",
  "長文ポスト",
]);

function renderMemoPromotionCandidates() {
  const promoBox = $("memoPromotionCandidates");
  if (!promoBox) return;
  const activeChar = getActiveCharacter();
  if (!activeChar) {
    promoBox.classList.add("hidden");
    return;
  }

  const fixedRulesText = String(activeChar.fixedRules || "");
  const charRevs = (state.data?.revisions || []).filter(
    (r) => !r.characterId || r.characterId === activeChar.id
  );

  const tagBuckets = new Map();
  for (const r of charRevs) {
    const promotedSet = new Set(Array.isArray(r.promotedTags) ? r.promotedTags : []);
    for (const rawTag of Array.isArray(r.tags) ? r.tags : []) {
      const t = String(rawTag || "").trim();
      if (!t || BROAD_MEMO_FORMAT_TAGS.has(t)) continue;
      if (promotedSet.has(t) || fixedRulesText.includes(`【昇格ルール：${t}】`)) continue;
      if (!tagBuckets.has(t)) tagBuckets.set(t, []);
      tagBuckets.get(t).push(r);
    }
  }

  const candidates = [...tagBuckets.entries()]
    .filter(([, items]) => items.length >= 3)
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, 4);

  if (!candidates.length) {
    promoBox.classList.add("hidden");
    promoBox.innerHTML = "";
    return;
  }

  promoBox.classList.remove("hidden");
  promoBox.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
      <strong style="font-size:13.5px;display:inline-flex;align-items:center;gap:6px;">
        ${ico("bolt", 15)} 固定ルールへの昇格候補（同じ指摘が3回以上蓄積 — 判断基準R4）
      </strong>
      <span class="sub-note">昇格先：${escapeHtml(activeChar.name)} の固定ルール</span>
    </div>
    <div class="memo-promo-list">
      ${candidates
        .map(([tag, items], idx) => {
          const sampleRule = String(items[0]?.reason || items[0]?.after || "")
            .replace(/\s+/g, " ")
            .trim()
            .slice(0, 130);
          return `
          <div class="memo-promo-row" data-pidx="${idx}">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span class="tag tag-accent">#${escapeHtml(tag)}（${items.length}件蓄積）</span>
              <span class="sub-note">直近例：${escapeHtml(items[0]?.title || "")}</span>
            </div>
            <div class="memo-promo-controls">
              <input type="text" class="promo-rule-input" value="${escapeHtml(sampleRule)}" />
              <button class="btn btn-primary btn-sm btn-promote-memo-rule" data-tag="${escapeHtml(tag)}" data-pidx="${idx}" type="button">
                ${ico("bolt", 13)} 固定ルールへ昇格
              </button>
            </div>
          </div>`;
        })
        .join("")}
    </div>
  `;

  promoBox.querySelectorAll(".btn-promote-memo-rule").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.pidx);
      const pair = candidates[idx];
      if (!pair) return;
      const [tag, items] = pair;
      const row = btn.closest(".memo-promo-row");
      const ruleText = row?.querySelector(".promo-rule-input")?.value.trim() || "";
      if (!ruleText) return showToast("昇格するルール文を入力してください");
      withSpinnerCheck(btn, async () => {
        const res = await api("/api/revisions/promote-rule", {
          method: "POST",
          body: JSON.stringify({
            characterId: activeChar.id,
            tag,
            ruleText,
            revisionIds: items.map((x) => x.id),
          }),
        });
        if (Array.isArray(res.characters)) state.data.characters = res.characters;
        if (Array.isArray(res.revisions)) state.data.revisions = res.revisions;
        if (state.editingCharId === activeChar.id && res.character) {
          loadCharacterToEditor(res.character);
        }
        renderAll();
        showToast(`「#${tag}」を ${activeChar.name} の固定ルールへ昇格しました`);
      });
    });
  });
}

function renderMemosView() {
  renderMemoPromotionCandidates();
  const onlyChar = $("chkMemosCurrentChar").checked;
  const q = ($("memoSearch").value || "").trim().toLowerCase();
  const memberVal = $("memoMemberFilter")?.value || "all";
  const visVal = $("memoVisibilityFilter")?.value || "all";

  const list = (state.data.revisions || []).filter((r) => {
    if (!matchesMemberAndVisibilityFilter(r, { memberVal, visVal })) return false;
    if (onlyChar && r.characterId && r.characterId !== state.activeCharId) return false;
    if (state.memoScopeFilter !== "all" && (r.targetScope || "共通") !== state.memoScopeFilter) return false;
    const tagStr = Array.isArray(r.tags) ? r.tags.join(" ") : "";
    if (q && !`${r.title} ${r.before} ${r.after} ${r.reason} ${r.authorName || ""} ${tagStr}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const grid = $("memosGrid");
  if (!list.length) {
    grid.innerHTML = `<div class="card sub-info-card">一致する学習メモがありません。「＋ 学習メモを追加」からいつでも登録できます。</div>`;
    return;
  }

  grid.innerHTML = list
    .map((r) => {
      const charName = state.data.characters.find((c) => c.id === r.characterId)?.name || "共通";
      const isMine = r.isMine !== false && r.ownerToken !== "public_seed";
      const isEditing = isMine && state.editingMemoId === r.id;
      if (isEditing) {
        return `
        <article class="item-card" data-memo-card="${escapeHtml(r.id)}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">
            <strong style="font-size:13.5px;display:inline-flex;align-items:center;gap:5px;">${ico("edit", 14)}学習メモを編集（DB同期）</strong>
            <button class="btn-ico sm btn-cancel-edit-memo" type="button" data-tip="閉じる" aria-label="閉じる">${ico("close", 14)}</button>
          </div>
          <div class="inline-grid-3" style="margin-bottom:6px;">
            <select class="edit-memo-scope">
              ${["共通", "ポスト", "記事", "引用リポスト", "リプ"]
                .map((s) => `<option value="${s}" ${(r.targetScope || "共通") === s ? "selected" : ""}>${s}</option>`)
                .join("")}
            </select>
            <select class="edit-memo-type">
              ${["執筆ルール", "修正履歴", "言い換え辞書"]
                .map((t) => `<option value="${t}" ${(r.memoType || "執筆ルール") === t ? "selected" : ""}>${t}</option>`)
                .join("")}
            </select>
            <select class="edit-memo-vis">
              <option value="group" ${r.visibility !== "private" ? "selected" : ""}>チーム共有</option>
              <option value="private" ${r.visibility === "private" ? "selected" : ""}>個人限定</option>
            </select>
          </div>
          <input class="edit-memo-title" type="text" value="${escapeHtml(r.title || "")}" placeholder="見出し（任意）" style="margin-bottom:6px;" />
          <textarea class="std-input edit-memo-before" rows="2" placeholder="避けたいNG文・修正前（任意）" style="margin-bottom:6px;">${escapeHtml(r.before || "")}</textarea>
          <textarea class="std-input edit-memo-after" rows="3" placeholder="守らせたいルール・採用表現（必須）" style="margin-bottom:6px;">${escapeHtml(r.after || "")}</textarea>
          <input class="edit-memo-reason" type="text" value="${escapeHtml(r.reason || "")}" placeholder="補足・理由（任意）" style="margin-bottom:8px;" />
          <div style="display:flex;justify-content:flex-end;gap:6px;">
            <button class="btn-ico sm btn-cancel-edit-memo" type="button" data-tip="キャンセル" aria-label="キャンセル">${ico("close", 14)}</button>
            <button class="btn btn-primary btn-sm btn-save-edit-memo" data-id="${escapeHtml(r.id)}" type="button">${ico("check", 14)} DBに保存</button>
          </div>
        </article>`;
      }
      return `
      <article class="item-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
          <div class="pill-group">
            <span class="tag tag-accent">${escapeHtml(r.targetScope || "共通")}</span>
            <span class="tag">${escapeHtml(r.memoType || "ルール")}</span>
            ${renderAuthorAndVisBadgesHtml(r, { interactiveVisAttr: isMine ? `data-toggle-memo-vis="${escapeHtml(r.id)}"` : "" })}
            <span class="sub-note">${escapeHtml(charName)}</span>
          </div>
          <div style="display:flex;align-items:center;gap:6px;">
            ${
              isMine
                ? `<button class="btn-ico sm btn-edit-memo" data-id="${escapeHtml(r.id)}" type="button" data-tip="学習メモを編集" aria-label="編集">${ico("edit", 14)}</button>
                   <button class="btn-ico sm danger btn-del-memo" data-id="${escapeHtml(r.id)}" type="button" data-tip="学習メモを削除" aria-label="削除">${ico("trash", 14)}</button>`
                : `<button class="btn btn-secondary btn-sm btn-clone-memo-mine" data-id="${escapeHtml(r.id)}" type="button" data-tip="自分のキャラ用ルールとして取り込む">${ico("copy", 12)} 自分用に複製</button>`
            }
          </div>
        </div>
        ${r.title ? `<strong style="font-size:13.5px;">${escapeHtml(r.title)}</strong>` : ""}
        ${r.before ? `<div class="diff-ng"><strong>NG・修正前：</strong>${escapeHtml(r.before)}</div>` : ""}
        <div class="diff-ok"><strong>採用ルール・表現：</strong>${escapeHtml(r.after)}</div>
        ${r.reason ? `<div class="sub-note">${escapeHtml(r.reason)}</div>` : ""}
        ${
          Array.isArray(r.tags) && r.tags.length
            ? `<div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:4px;">${r.tags
                .slice(0, 6)
                .map((t) => `<span class="tag" style="font-size:10.5px;">#${escapeHtml(t)}</span>`)
                .join("")}</div>`
            : ""
        }
      </article>`;
    })
    .join("");

  grid.querySelectorAll("[data-toggle-memo-vis]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.toggleMemoVis;
      const cur = (state.data.revisions || []).find((x) => x.id === id);
      if (!cur) return;
      const nextVis = cur.visibility === "private" ? "group" : "private";
      const res = await api(`/api/revisions/${encodeURIComponent(id)}`, {
        method: "PUT",
        body: JSON.stringify({ visibility: nextVis }),
      });
      state.data.revisions = res.revisions;
      renderMemosView();
      showToast(nextVis === "private" ? "個人限定に変更しました" : "チーム共有に変更しました");
    });
  });

  grid.querySelectorAll(".btn-clone-memo-mine").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const src = (state.data.revisions || []).find((x) => x.id === btn.dataset.id);
      if (!src) return;
      const res = await api("/api/revisions", {
        method: "POST",
        body: JSON.stringify({
          characterId: state.activeCharId,
          targetScope: src.targetScope || "共通",
          memoType: src.memoType || "執筆ルール",
          title: src.title || "",
          before: src.before || "",
          after: src.after || "",
          reason: src.reason ? `${src.reason}（${src.authorName || "メンバー"}より複製）` : `${src.authorName || "メンバー"}の学習メモから複製`,
          tags: src.tags || [],
          visibility: "group",
        }),
      });
      state.data.revisions = res.revisions;
      renderAll();
      showToast(`「${getActiveCharacter()?.name || "自分"}」の学習メモへ複製しました`);
    });
  });

  grid.querySelectorAll(".btn-edit-memo").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.editingMemoId = btn.dataset.id;
      renderMemosView();
    });
  });

  grid.querySelectorAll(".btn-cancel-edit-memo").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.editingMemoId = null;
      renderMemosView();
    });
  });

  grid.querySelectorAll(".btn-save-edit-memo").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const card = btn.closest("[data-memo-card]");
      if (!card) return;
      const after = card.querySelector(".edit-memo-after")?.value.trim() || "";
      if (!after) return showToast("守らせたいルール・採用表現を入力してください");
      await withSpinnerCheck(btn, async () => {
        const res = await api(`/api/revisions/${encodeURIComponent(btn.dataset.id)}`, {
          method: "PUT",
          body: JSON.stringify({
            targetScope: card.querySelector(".edit-memo-scope")?.value || "共通",
            memoType: card.querySelector(".edit-memo-type")?.value || "執筆ルール",
            visibility: card.querySelector(".edit-memo-vis")?.value || "group",
            title: card.querySelector(".edit-memo-title")?.value.trim() || "",
            before: card.querySelector(".edit-memo-before")?.value.trim() || "",
            after,
            reason: card.querySelector(".edit-memo-reason")?.value.trim() || "",
          }),
        });
        state.data.revisions = res.revisions;
        state.editingMemoId = null;
        renderAll();
        showToast("学習メモを更新してDBに同期しました");
      });
    });
  });

  grid.querySelectorAll(".btn-del-memo").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("この学習メモをDBから削除しますか？")) return;
      const res = await api(`/api/revisions/${btn.dataset.id}`, { method: "DELETE" });
      state.data.revisions = res.revisions;
      renderAll();
      showToast("学習メモを削除しました");
    });
  });
}

/* ============================================================================
 * VIEW 5: ナレッジ辞書（V2-T-018 等の管理IDなし・日本語クリーン表示）
 * ============================================================================ */
function populateDictCategories() {
  const sel = $("dictCategorySelect");
  if (!sel) return;
  const techMods = state.knowledge?.techniqueModules || [];
  const lexCats = state.knowledge?.lexiconCategories || [];
  if (state.dictType === "techniques") {
    sel.classList.remove("hidden");
    sel.innerHTML =
      `<option value="all">すべての分野（${techMods.length}分野）</option>` +
      techMods
        .map((m) => `<option value="${escapeHtml(m.key)}">${escapeHtml(m.title)}（${m.count || 0}）</option>`)
        .join("");
  } else if (state.dictType === "lexicon") {
    sel.classList.remove("hidden");
    sel.innerHTML =
      `<option value="all">すべての語彙分類（${lexCats.length}分類）</option>` +
      lexCats
        .map((c) => `<option value="${escapeHtml(c.key)}">${escapeHtml(c.title)}（${c.count || 0}語）</option>`)
        .join("");
  } else {
    sel.classList.add("hidden");
  }
  state.dictCategory = "all";
}

function renderDictionaryView() {
  const q = ($("dictSearch").value || "").trim().toLowerCase();
  const cat = $("dictCategorySelect").value || "all";
  const grid = $("dictGrid");
  const cards = [];

  if (state.dictType === "techniques") {
    for (const m of state.knowledge.techniqueModules || []) {
      if (cat !== "all" && m.key !== cat) continue;
      for (const it of m.items) {
        const hay = `${m.title} ${it.title} ${it.summary} ${it.formula} ${it.example}`.toLowerCase();
        if (q && !hay.includes(q)) continue;
        cards.push(`
          <article class="item-card">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="tag tag-accent">${escapeHtml(m.title)}</span>
              ${it.formula ? `<button class="btn-ico sm btn-copy-dict" data-copy="${escapeHtml(it.formula)}" type="button" data-tip="型をコピー" aria-label="型をコピー">${ico("copy", 14)}</button>` : ""}
            </div>
            <strong style="font-size:14px;">${escapeHtml(it.title)}</strong>
            ${it.summary ? `<div style="font-size:13px;color:var(--text-secondary);">${escapeHtml(it.summary)}</div>` : ""}
            ${it.formula ? `<div class="fl-preview-template" style="margin-top:4px;"><strong>使える型：</strong>${escapeHtml(it.formula)}</div>` : ""}
          </article>`);
      }
    }
  } else if (state.dictType === "lexicon") {
    for (const c of state.knowledge.lexiconCategories || []) {
      if (cat !== "all" && c.key !== cat) continue;
      const filteredWords = q ? c.words.filter((w) => w.toLowerCase().includes(q)) : c.words;
      if (!filteredWords.length) continue;
      cards.push(`
        <article class="item-card">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong style="font-size:14.5px;">${escapeHtml(c.title)}</strong>
            <span class="tag">${filteredWords.length}語</span>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:4px;">
            ${filteredWords
              .map(
                (w) =>
                  `<button class="tool-chip btn-copy-dict" data-copy="${escapeHtml(w)}" type="button" title="クリックでコピー">${escapeHtml(w)}</button>`
              )
              .join("")}
          </div>
        </article>`);
    }
  } else {
    for (const m of state.knowledge.micCases || []) {
      const hay = `${m.title} ${m.summary} ${m.phrases.map((p) => p.phrase + p.role).join(" ")}`.toLowerCase();
      if (q && !hay.includes(q)) continue;
      cards.push(`
        <article class="item-card">
          <strong style="font-size:14.5px;">${escapeHtml(m.title)}</strong>
          <div class="sub-note">${escapeHtml(m.summary)}</div>
          <div style="display:flex;flex-direction:column;gap:6px;margin-top:4px;">
            ${m.phrases
              .map(
                (p) =>
                  `<div class="fl-preview-template" style="margin:0;"><strong>「${escapeHtml(p.phrase)}」</strong><br/><span>${escapeHtml(p.role)}</span></div>`
              )
              .join("")}
          </div>
        </article>`);
    }
  }

  if (state.knowledge?.stats?.protected) {
    grid.innerHTML = `<div class="card sub-info-card">内部語彙・技法モジュールはシステム保護により非公開です（AI執筆時にサーバー内部で自動適用されます）。</div>`;
    return;
  }
  grid.innerHTML = cards.slice(0, 90).join("") || `<div class="card sub-info-card">一致する項目がありません。</div>`;

  grid.querySelectorAll(".btn-copy-dict").forEach((btn) => {
    btn.addEventListener("click", async () => {
      await navigator.clipboard.writeText(btn.dataset.copy || "");
      showToast(`「${btn.dataset.copy}」をコピーしました`);
    });
  });
}

/* ============================================================================
 * VIEW 6: 自分のキャラ設定
 * ============================================================================ */
function syncEditingCharAvatarPreviewUi() {
  const url = state.editingCharAvatarDataUrl || "";
  const imgEl = $("charAvatarImg");
  const phEl = $("charAvatarPlaceholder");
  if (imgEl) {
    imgEl.src = url;
    imgEl.classList.toggle("hidden", !url);
  }
  if (phEl) {
    phEl.classList.toggle("hidden", Boolean(url));
  }
  $("btnClearCharAvatar")?.classList.toggle("hidden", !url);
}

function renderCharactersView() {
  const list = $("charSidebarList");
  list.innerHTML = state.data.characters
    .map((c) => {
      const selected = c.id === state.editingCharId ? "selected" : "";
      const bg = sealColorFor(c.id);
      const memos = state.data.revisions.filter((r) => r.characterId === c.id).length;
      const sealBox = c.avatarDataUrl
        ? `<div class="avatar-seal" style="width:34px;height:34px;padding:0;overflow:hidden;background:transparent;"><img src="${escapeHtml(c.avatarDataUrl)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%;display:block;" /></div>`
        : `<div class="avatar-seal" style="width:34px;height:34px;font-size:14px;background:${bg}">${escapeHtml(sealInitial(c.name))}</div>`;
      return `
      <div class="persona-list-card ${selected}" data-id="${escapeHtml(c.id)}">
        ${sealBox}
        <div style="min-width:0;flex:1;">
          <div style="font-weight:700;font-size:14px;">${escapeHtml(c.name)}</div>
          <div class="sub-note">${escapeHtml(c.handle || "ID未設定")} ・ 学習メモ ${memos}件${
            c.avatarDataUrl ? " ・ 🖼️アイコン済" : ""
          }${
            c.xListUrls && /x\.com\/i\/lists\/|twitter\.com\/i\/lists\//i.test(c.xListUrls) ? " ・ 📋リスト登録済" : ""
          }</div>
        </div>
      </div>`;
    })
    .join("");

  list.querySelectorAll(".persona-list-card").forEach((card) => {
    card.addEventListener("click", () => {
      const c = state.data.characters.find((x) => x.id === card.dataset.id);
      if (c) loadCharacterToEditor(c);
    });
  });
}

function loadCharacterToEditor(char) {
  state.editingCharId = char?.id || null;
  state.editingCharAvatarDataUrl = char?.avatarDataUrl || "";
  renderCharactersView();
  syncEditingCharAvatarPreviewUi();
  $("charEditorHeading").textContent = char ? `キャラクター設定：${char.name}` : "新しいキャラクターの作成";
  $("charId").value = char?.id || "";
  $("charName").value = char?.name || "";
  $("charHandle").value = char?.handle || "";
  $("charFirstPerson").value = char?.firstPerson || "私";
  $("charTone").value = char?.tone || "";
  $("charSampleWriting").value = char?.sampleWriting || "";
  $("charIdeology").value = char?.ideology || "";
  $("charFacts").value = char?.verifiedFacts || "";
  $("charNgWords").value = char?.ngWords || "";
  $("charFixedRules").value = char?.fixedRules || "";
  $("charImageStyle").value =
    char?.imageStyleRule ||
    "手書きノートまとめ（グラレコ風／白罫線ノート・手書き風マーカー・蛍光ペン・フロー図・赤チェック）。スマホで見やすい余白とコントラスト。不要な章番号は入れない。";
  if ($("charVisualNote")) {
    $("charVisualNote").value = char?.characterVisualNote || "";
  }
  if ($("charDmOfferGoal")) {
    $("charDmOfferGoal").value = char?.dmOfferGoal || "";
  }
  if ($("charXListUrls")) {
    $("charXListUrls").value = char?.xListUrls || "";
  }
  if ($("charWatchHandles")) {
    $("charWatchHandles").value = char?.watchHandles || "";
  }
  if ($("charXClientId")) {
    const prefs = loadBrowserPrefs();
    $("charXClientId").value = prefs.xClientId || "";
  }
  if ($("charXOAuthCallbackHint")) {
    $("charXOAuthCallbackHint").textContent = `Callback URI: ${location.origin}/api/x/oauth/callback`;
  }
  renderCharXOAuthStatus(char);
  $("btnDeleteCharacter").classList.toggle("hidden", !char || state.data.characters.length <= 1);
}

/* ===== サンプル投入 ===== */
function applySample(type) {
  if (type === "post") {
    switchMode("post");
    state.batchCount = 3;
    renderBatchButtons();
    updateGenerateButtonLabel();
    $("postDraft").value =
      "みんなChatGPTやClaudeに課金して毎回1から指示を打ってるけど、それ新しい労働になってる。1つのAIに過去バズ投稿と学習メモと骨格を溜めて、キャラだけ切り替えて一括で出せばいい。";
    $("postDraft").focus();
  } else if (type === "remodel") {
    switchMode("remodel");
    state.batchCount = 3;
    renderBatchButtons();
    updateGenerateButtonLabel();
    $("remodelReference").value =
      "「プロンプト勉強」なし\n「毎回1からの長文指示」なし\n「外注ライター待ち」なし\n\nこれだけで毎日の発信時間が9割減った。\n\nやったのは『伸びた投稿の1行目と骨格』を1つの箱に自動で溜まるようにしただけ。";
    $("remodelTopic").value =
      "クライアント全員で使える独自ライティングAIを作って、生成するたび骨格が勝手に溜まり、誰でもワンクリックで量産できる仕組み。";
    $("remodelTopic").focus();
  } else if (type === "article") {
    switchMode("article");
    state.activeRouteId = "save";
    renderRouteChips();
    $("articleTopic").value =
      "SNS運用で毎回1本ずつAIに指示を打つ『AI労働』から抜け出す方法。①1行目リストで骨格を選んで一括作成する仕組み、②キャラ切替、③記事1回で図解と告知ポスト3本まで同時作成する手順。";
    $("articleTopic").focus();
  } else if (type === "funnel") {
    switchMode("funnel");
    applyFunnelSample(state.funnelPackType || "openchat");
    return;
  }
  showToast("入力欄にサンプルを入れました。そのまま作成ボタンで試せます");
}

/* ===== イベント結線 ===== */
function bindEvents() {
  initTheme();
  $("btnThemeToggle").addEventListener("click", toggleTheme);
  document.querySelectorAll("#textureThemePills .texture-theme-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [t, tex] = String(btn.dataset.texTheme || "dark:shrine").split(":");
      applyThemeAndTexture(t, tex === "paper" ? "shrine" : tex);
      showToast(`外観テーマを「${btn.textContent.trim()}」に切り替えました`);
    });
  });
  syncTextureThemePills();

  document.querySelectorAll(".nav-tab").forEach((btn) => {
    btn.addEventListener("click", () => switchMainView(btn.dataset.view));
  });

  document.querySelectorAll("#mobileBottomNav .mnav-item").forEach((btn) => {
    btn.addEventListener("click", () => switchMainView(btn.dataset.view));
  });

  document.querySelectorAll("#dbHubNav .hub-subtab").forEach((btn) => {
    btn.addEventListener("click", () => switchMainView(btn.dataset.dbsub));
  });

  document.querySelectorAll("#settingsHubNav .hub-subtab").forEach((btn) => {
    btn.addEventListener("click", () => switchMainView(btn.dataset.setsub));
  });

  $("btnHubOpenApiSettings")?.addEventListener("click", () => $("settingsModal")?.classList.remove("hidden"));
  $("btnHubOpenAuthModal")?.addEventListener("click", () => $("authModal")?.classList.remove("hidden"));
  $("btnHubOpenManual")?.addEventListener("click", () => $("btnOpenInfoModal")?.click());
  $("btnHubToggleTheme")?.addEventListener("click", toggleTheme);
  $("btnHubOpenBillingTab")?.addEventListener("click", () => switchMainView("billing"));
  bindStripeBillingEvents();

  $("btnSyncMemosNow")?.addEventListener("click", (e) =>
    withSpinnerCheck(e.currentTarget, async () => {
      const boot = await api("/api/bootstrap");
      if (boot.data) {
        state.data = boot.data;
      }
      renderAll();
      showToast(`DBから最新の学習メモを同期しました（${state.data.revisions?.length || 0}件）`);
    })
  );

  const syncBuzzCollapseBtn = () => {
    const collapsed = Boolean(state.studioSkeletonCollapsed);
    $("studioTopSkeletonCard")?.classList.toggle("is-drawer-closed", collapsed);
    $("studioSkeletonBody")?.classList.toggle("hidden", collapsed);
    $("btnStudioRefDrawerToggle")?.classList.toggle("is-active", !collapsed);
    if ($("buzzDrawerChevron")) {
      $("buzzDrawerChevron").innerHTML = ico(collapsed ? "chevronDown" : "chevronUp", 13);
    }
    const tBtn = $("btnToggleStudioSkeleton");
    if (tBtn) {
      tBtn.innerHTML = ico(collapsed ? "chevronDown" : "chevronUp", 14);
    }
  };

  loadBuzzPanelPrefs();
  state.studioSkeletonCollapsed = Boolean(state.buzzPanelDefaultCollapsed);
  syncBuzzCollapseBtn();
  syncBuzzCustomControls();

  $("btnToggleBuzzCustom")?.addEventListener("click", () => {
    const bar = $("studioBuzzCustomBar");
    bar?.classList.toggle("hidden");
    $("btnToggleBuzzCustom")?.classList.toggle("is-active", bar && !bar.classList.contains("hidden"));
  });

  document.querySelectorAll("#buzzFilterPills [data-bfilter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.buzzPanelFilter = btn.dataset.bfilter || "all";
      saveBuzzPanelPrefs();
      renderStudioSkeletonExplorer();
    });
  });

  document.querySelectorAll("#buzzSizePills [data-bsize]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.buzzPanelSize = btn.dataset.bsize || "md";
      saveBuzzPanelPrefs();
      if (state.studioSkeletonCollapsed) {
        state.studioSkeletonCollapsed = false;
        $("studioSkeletonBody")?.classList.remove("hidden");
        syncBuzzCollapseBtn();
      }
      syncBuzzCustomControls();
    });
  });

  $("chkBuzzDefaultCollapsed")?.addEventListener("change", (e) => {
    state.buzzPanelDefaultCollapsed = Boolean(e.target.checked);
    saveBuzzPanelPrefs();
    showToast(
      state.buzzPanelDefaultCollapsed
        ? "次回起動時からバズ投稿ストックをたたんだ状態で開きます"
        : "次回起動時からバズ投稿ストックを開いた状態で表示します"
    );
  });

  $("btnCleanupAutoBuzz")?.addEventListener("click", async () => {
    if (!confirm("生成時に自動保存された不要な骨格ストック（ピン固定していないもの）を一括整理しますか？\n※ご自身で追加したバズ投稿やピン固定済みの項目は消えません。")) {
      return;
    }
    try {
      const res = await api("/api/patterns/cleanup-auto", { method: "POST" });
      if (Array.isArray(res.sharedPatterns)) {
        state.data.sharedPatterns = res.sharedPatterns;
      }
      renderAll();
      showToast(`自動保存ストックを ${res.removedCount || 0}件 整理しました`);
    } catch (err) {
      alert(err.message);
    }
  });

  $("btnJumpToDbBuzz")?.addEventListener("click", () => {
    switchMainView("skeletons");
  });

  document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchMode(btn.dataset.mode));
  });

  document.querySelectorAll("#funnelPackTypePills .funnel-pack-pill").forEach((btn) => {
    btn.addEventListener("click", () => selectFunnelPackType(btn.dataset.pack || "openchat"));
  });

  $("btnApplyFunnelSample")?.addEventListener("click", () => {
    applyFunnelSample(state.funnelPackType || "openchat");
  });

  $("btnStarterOpenFunnel")?.addEventListener("click", () => {
    switchMode("funnel");
    $("funnelProductTheme")?.focus();
  });

  $("btnStarterSampleFunnel")?.addEventListener("click", () => {
    applySample("funnel");
  });

  const toggleStudioBuzzDrawer = () => {
    state.studioSkeletonCollapsed = !state.studioSkeletonCollapsed;
    syncBuzzCollapseBtn();
  };

  $("btnToggleStudioSkeleton")?.addEventListener("click", toggleStudioBuzzDrawer);
  $("btnStudioRefDrawerToggle")?.addEventListener("click", toggleStudioBuzzDrawer);

  $("btnToggleQuickBuzzAdd")?.addEventListener("click", () => {
    const drawer = $("quickBuzzAddDrawer");
    if (!drawer) return;
    drawer.classList.toggle("hidden");
    if (!drawer.classList.contains("hidden")) {
      $("quickBuzzBody")?.focus();
    }
  });

  $("btnCancelQuickBuzzAdd")?.addEventListener("click", () => {
    $("quickBuzzAddDrawer")?.classList.add("hidden");
  });

  $("btnSubmitQuickBuzzAdd")?.addEventListener("click", async () => {
    const rawBody = ($("quickBuzzBody")?.value || "").trim();
    const sourceHandle = ($("quickBuzzHandle")?.value || "").trim();
    const sourceNote = ($("quickBuzzNote")?.value || "").trim() || "バズ投稿ストック";
    if (!rawBody) {
      return showToast("ストックしたいバズ投稿の本文を入力してください");
    }
    const blocks = rawBody
      .split(/\r?\n\s*---\s*\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    const btn = $("btnSubmitQuickBuzzAdd");
    btn.disabled = true;
    try {
      const targetType = state.activeMode === "article" ? "article" : "post";
      const items = blocks.map((samplePost) => ({
        targetType,
        samplePost,
        template: samplePost,
        sourceHandle,
        sourceNote,
      }));
      const res = await api("/api/patterns", {
        method: "POST",
        body: JSON.stringify({ items }),
      });
      if (Array.isArray(res.sharedPatterns)) {
        state.data.sharedPatterns = res.sharedPatterns;
      }
      if (res.pattern?.id) {
        state.studioPreviewPatId = res.pattern.id;
      }
      $("quickBuzzBody").value = "";
      $("quickBuzzNote").value = "";
      $("quickBuzzAddDrawer")?.classList.add("hidden");
      if (state.studioSkeletonCollapsed) {
        state.studioSkeletonCollapsed = false;
        $("studioSkeletonBody")?.classList.remove("hidden");
        syncBuzzCollapseBtn();
      }
      renderAll();
      showToast(`バズ投稿を ${res.createdCount || items.length}件 ストックしました`);
    } catch (err) {
      alert(err.message);
    } finally {
      btn.disabled = false;
    }
  });

  document.querySelectorAll("#antiModePills .anti-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.antiLevel = btn.dataset.anti || "off";
      renderAntiModeControls();
      saveWorkspaceDraft();
    });
  });

  document.querySelectorAll("#antiNuanceChips .anti-nuance-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const inp = $("antiCustomNote");
      if (!inp) return;
      const text = chip.dataset.nuance || "";
      inp.value = inp.value.trim() ? `${inp.value.trim()} ／ ${text}` : text;
      saveWorkspaceDraft();
      inp.focus();
    });
  });

  ["antiCustomNote", "antiTargetClaim"].forEach((id) => {
    $(id)?.addEventListener("input", () => saveWorkspaceDraft());
  });

  $("btnEditActiveChar").addEventListener("click", () => {
    switchMainView("characters");
    loadCharacterToEditor(getActiveCharacter());
  });

  document.querySelectorAll("#batchSwitch .batch-btn[data-batch]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.batchCount = Number(btn.dataset.batch) || 3;
      renderBatchButtons();
      updateGenerateButtonLabel();
    });
  });

  document.querySelectorAll("#threadCountSwitch .batch-btn[data-thread]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.threadCount = Math.min(15, Math.max(2, Number(btn.dataset.thread) || 5));
      syncSubTypeDependentUi();
      saveWorkspaceDraft();
    });
  });

  const handleThreadInputChange = () => {
    const val = Number($("threadCountInput")?.value);
    if (!Number.isFinite(val)) return;
    state.threadCount = Math.min(15, Math.max(2, Math.round(val)));
    document.querySelectorAll("#threadCountSwitch .batch-btn[data-thread]").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.thread) === state.threadCount);
    });
    updateGenerateButtonLabel();
    saveWorkspaceDraft();
  };
  $("threadCountInput")?.addEventListener("input", handleThreadInputChange);
  $("threadCountInput")?.addEventListener("change", () => {
    handleThreadInputChange();
    syncSubTypeDependentUi();
  });

  $("studioSubType")?.addEventListener("change", () => {
    syncSubTypeDependentUi();
  });

  $("chkIncludeDerivativePosts").addEventListener("change", updateGenerateButtonLabel);

  document.querySelectorAll(".sample-card").forEach((card) => {
    card.addEventListener("click", () => applySample(card.dataset.sample));
  });

  ["optAudience", "optCta", "optConstraints", "optExtraFacts"].forEach((id) => {
    $(id)?.addEventListener("input", syncAdvActiveBadge);
  });

  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      if ($("view-studio").classList.contains("active") && !$("btnGenerate").disabled && !state.activeStudioAbort) {
        e.preventDefault();
        handleGenerate();
      }
    }
  });

  $("btnGenerate").addEventListener("click", handleGenerate);
  $("btnStopGeneration")?.addEventListener("click", () => cancelActiveStudioGeneration());
  $("btnPreviewPrompt").addEventListener("click", handlePreviewPrompt);

  $("historySelect").addEventListener("change", (e) => {
    if (!e.target.value) return;
    resumeWorkItemInStudio(`gen:${e.target.value}`);
  });

  $("quickResumePostSelect")?.addEventListener("change", (e) => {
    if (!e.target.value) return;
    resumeWorkItemInStudio(e.target.value);
    e.target.value = "";
  });

  $("quickResumeArticleSelect")?.addEventListener("change", (e) => {
    if (!e.target.value) return;
    resumeWorkItemInStudio(e.target.value);
    e.target.value = "";
  });

  $("btnOpenPastWorksTab")?.addEventListener("click", () => {
    switchMainView("posts");
  });

  const UNDO_BLANK_STORAGE_KEY = "honjin_undo_blank_v1";

  const captureBlankUndoSnapshot = () => {
    const snap = {
      savedAt: Date.now(),
      activeMode: state.activeMode,
      studioSubType: $("studioSubType")?.value || "",
      batchCount: state.batchCount,
      threadCount: state.threadCount,
      antiLevel: state.antiLevel,
      postDraft: $("postDraft")?.value || "",
      quoteSourceUrl: $("quoteSourceUrl")?.value || "",
      quoteSourceHandle: $("quoteSourceHandle")?.value || "",
      quoteSourcePost: $("quoteSourcePost")?.value || "",
      quoteAngle: $("quoteAngle")?.value || "",
      quoteMyTake: $("quoteMyTake")?.value || "",
      remodelSourceUrl: $("remodelSourceUrl")?.value || "",
      remodelReference: $("remodelReference")?.value || "",
      remodelTopic: $("remodelTopic")?.value || "",
      articleTopic: $("articleTopic")?.value || "",
      referenceArticle: $("referenceArticle")?.value || "",
      funnelPackType: state.funnelPackType || "openchat",
      funnelProductTheme: $("funnelProductTheme")?.value || "",
      funnelTargetPain: $("funnelTargetPain")?.value || "",
      funnelBenefitGiveaway: $("funnelBenefitGiveaway")?.value || "",
      funnelInviteUrl: $("funnelInviteUrl")?.value || "",
      funnelToneAngle: $("funnelToneAngle")?.value || "おまかせ（高CVR構成）",
      funnelUrgencyNote: $("funnelUrgencyNote")?.value || "",
      antiTargetClaim: $("antiTargetClaim")?.value || "",
      antiCustomNote: $("antiCustomNote")?.value || "",
      optAudience: $("optAudience")?.value || "",
      optCta: $("optCta")?.value || "",
      optConstraints: $("optConstraints")?.value || "",
      optExtraFacts: $("optExtraFacts")?.value || "",
      selectedPatternIds: [...(state.selectedPatternIds || [])],
      articleLoadedFiles: [...(state.articleLoadedFiles || [])],
      remodelFetchedThread: JSON.parse(JSON.stringify(state.remodelFetchedThread || [])),
      remodelUseCount: state.remodelUseCount || 1,
      quoteFetchedThread: JSON.parse(JSON.stringify(state.quoteFetchedThread || [])),
      quoteUseCount: state.quoteUseCount || 1,
      lastGeneration: state.lastGeneration ? JSON.parse(JSON.stringify(state.lastGeneration)) : null,
      draftItems: JSON.parse(JSON.stringify(state.draftItems || [])),
      activeDraftIdx: state.activeDraftIdx || 0,
      mainEditorValue: $("mainEditor")?.value || "",
      generatedImageMap: { ...(state.generatedImageMap || {}) },
    };
    state.undoBlankSnapshot = snap;
    try {
      const slim = { ...snap, generatedImageMap: {} };
      sessionStorage.setItem(UNDO_BLANK_STORAGE_KEY, JSON.stringify(slim));
    } catch {}
  };

  const restoreFromBlankUndoSnapshot = () => {
    let snap = state.undoBlankSnapshot;
    if (!snap) {
      try {
        snap = JSON.parse(sessionStorage.getItem(UNDO_BLANK_STORAGE_KEY) || "null");
      } catch {
        snap = null;
      }
    }
    if (!snap) {
      showToast("復元できる直前のデータがありません");
      return;
    }

    if (snap.activeMode) switchMode(snap.activeMode);
    if (snap.studioSubType && $("studioSubType")) $("studioSubType").value = snap.studioSubType;
    if (snap.batchCount) state.batchCount = snap.batchCount;
    if (snap.threadCount) state.threadCount = snap.threadCount;
    if (snap.antiLevel) state.antiLevel = snap.antiLevel;

    if ($("postDraft")) $("postDraft").value = snap.postDraft || "";
    if ($("quoteSourceUrl")) $("quoteSourceUrl").value = snap.quoteSourceUrl || "";
    if ($("quoteSourceHandle")) $("quoteSourceHandle").value = snap.quoteSourceHandle || "";
    if ($("quoteSourcePost")) $("quoteSourcePost").value = snap.quoteSourcePost || "";
    if ($("quoteAngle") && snap.quoteAngle) $("quoteAngle").value = snap.quoteAngle;
    if ($("quoteMyTake")) $("quoteMyTake").value = snap.quoteMyTake || "";
    if ($("remodelSourceUrl")) $("remodelSourceUrl").value = snap.remodelSourceUrl || "";
    if ($("remodelReference")) $("remodelReference").value = snap.remodelReference || "";
    if ($("remodelTopic")) $("remodelTopic").value = snap.remodelTopic || "";
    if ($("articleTopic")) $("articleTopic").value = snap.articleTopic || "";
    if ($("referenceArticle")) $("referenceArticle").value = snap.referenceArticle || "";
    if (snap.funnelPackType && FUNNEL_PACK_META[snap.funnelPackType]) {
      selectFunnelPackType(snap.funnelPackType, { skipSave: true });
    }
    if ($("funnelProductTheme")) $("funnelProductTheme").value = snap.funnelProductTheme || "";
    if ($("funnelTargetPain")) $("funnelTargetPain").value = snap.funnelTargetPain || "";
    if ($("funnelBenefitGiveaway")) $("funnelBenefitGiveaway").value = snap.funnelBenefitGiveaway || "";
    if ($("funnelInviteUrl")) $("funnelInviteUrl").value = snap.funnelInviteUrl || "";
    if ($("funnelToneAngle") && snap.funnelToneAngle) $("funnelToneAngle").value = snap.funnelToneAngle;
    if ($("funnelUrgencyNote")) $("funnelUrgencyNote").value = snap.funnelUrgencyNote || "";
    if ($("antiTargetClaim")) $("antiTargetClaim").value = snap.antiTargetClaim || "";
    if ($("antiCustomNote")) $("antiCustomNote").value = snap.antiCustomNote || "";
    if ($("optAudience")) $("optAudience").value = snap.optAudience || "";
    if ($("optCta")) $("optCta").value = snap.optCta || "";
    if ($("optConstraints")) $("optConstraints").value = snap.optConstraints || "";
    if ($("optExtraFacts")) $("optExtraFacts").value = snap.optExtraFacts || "";

    state.selectedPatternIds = [...(snap.selectedPatternIds || [])];
    state.articleLoadedFiles = [...(snap.articleLoadedFiles || [])];
    state.remodelFetchedThread = snap.remodelFetchedThread || [];
    state.remodelUseCount = snap.remodelUseCount || 1;
    state.quoteFetchedThread = snap.quoteFetchedThread || [];
    state.quoteUseCount = snap.quoteUseCount || 1;
    state.generatedImageMap = { ...(snap.generatedImageMap || {}) };

    renderArticleLoadedFilesBar();
    renderAntiModeControls();
    renderBatchButtons();
    if (typeof syncSubTypeDependentUi === "function") syncSubTypeDependentUi();
    renderStudioSkeletonExplorer();
    renderThreadInspectorUi("remodel");
    renderThreadInspectorUi("quote");
    syncAdvActiveBadge();

    if (snap.lastGeneration) {
      state.lastGeneration = snap.lastGeneration;
      displayGeneration(snap.lastGeneration);
      if (Array.isArray(snap.draftItems) && snap.draftItems.length) {
        state.draftItems = snap.draftItems;
        selectActiveDraft(Math.min(snap.activeDraftIdx || 0, snap.draftItems.length - 1));
      }
      if (snap.mainEditorValue && $("mainEditor")) {
        $("mainEditor").value = snap.mainEditorValue;
        saveCurrentEditorToDraftItem();
        updateEditorMeterAndDiff();
      }
    }

    saveWorkspaceDraft({ lastGenerationId: snap.lastGeneration?.id || null });
    state.undoBlankSnapshot = null;
    try {
      sessionStorage.removeItem(UNDO_BLANK_STORAGE_KEY);
    } catch {}
    $("undoBlankBanner")?.classList.add("hidden");
    showToast("白紙にする直前の入力・原稿をそのまま復元しました");
  };

  // リロード直後でも未消化の白紙Undoスナップショットがあれば復元バーを表示
  try {
    if (sessionStorage.getItem(UNDO_BLANK_STORAGE_KEY)) {
      $("undoBlankBanner")?.classList.remove("hidden");
    }
  } catch {}

  $("btnRestoreFromBlank")?.addEventListener("click", restoreFromBlankUndoSnapshot);
  $("btnDismissUndoBlank")?.addEventListener("click", () => {
    $("undoBlankBanner")?.classList.add("hidden");
    state.undoBlankSnapshot = null;
    try {
      sessionStorage.removeItem(UNDO_BLANK_STORAGE_KEY);
    } catch {}
  });

  $("btnNewBlankStudio")?.addEventListener("click", () => {
    captureBlankUndoSnapshot();
    $("postDraft").value = "";
    if ($("quoteSourceUrl")) $("quoteSourceUrl").value = "";
    if ($("quoteUrlFetchStatus")) $("quoteUrlFetchStatus").textContent = "";
    if ($("quoteSourcePost")) $("quoteSourcePost").value = "";
    if ($("quoteMyTake")) $("quoteMyTake").value = "";
    if ($("remodelSourceUrl")) $("remodelSourceUrl").value = "";
    if ($("remodelUrlFetchStatus")) $("remodelUrlFetchStatus").textContent = "";
    $("remodelReference").value = "";
    $("remodelTopic").value = "";
    $("articleTopic").value = "";
    $("referenceArticle").value = "";
    if ($("funnelProductTheme")) $("funnelProductTheme").value = "";
    if ($("funnelTargetPain")) $("funnelTargetPain").value = "";
    if ($("funnelBenefitGiveaway")) $("funnelBenefitGiveaway").value = "";
    if ($("funnelInviteUrl")) $("funnelInviteUrl").value = "";
    if ($("funnelUrgencyNote")) $("funnelUrgencyNote").value = "";
    if ($("antiTargetClaim")) $("antiTargetClaim").value = "";
    if ($("antiCustomNote")) $("antiCustomNote").value = "";
    state.selectedPatternIds = [];
    state.articleLoadedFiles = [];
    state.remodelFetchedThread = [];
    state.remodelUseCount = 1;
    state.quoteFetchedThread = [];
    state.quoteUseCount = 1;
    renderThreadInspectorUi("remodel");
    renderThreadInspectorUi("quote");
    renderArticleLoadedFilesBar();
    state.lastGeneration = null;
    state.generatedImageMap = {};
    saveWorkspaceDraft({
      lastGenerationId: null,
      postDraft: "",
      quoteSourceUrl: "",
      quoteSourcePost: "",
      quoteMyTake: "",
      remodelReference: "",
      remodelTopic: "",
      articleTopic: "",
      referenceArticle: "",
      funnelProductTheme: "",
      funnelTargetPain: "",
      funnelBenefitGiveaway: "",
      funnelInviteUrl: "",
      funnelUrgencyNote: "",
      antiTargetClaim: "",
      antiCustomNote: "",
    });
    renderStudioSkeletonExplorer();
    updateGenerateButtonLabel();
    if ($("funnelStepsDeck")) {
      $("funnelStepsDeck").classList.add("hidden");
      $("funnelStepsDeck").innerHTML = "";
    }
    $("resultState").classList.add("hidden");
    $("canvasTopbar").classList.add("hidden");
    $("starterState").classList.remove("hidden");
    $("undoBlankBanner")?.classList.remove("hidden");
    updateStudioPostButtonLabel();
    showToast("白紙に切り替えました（上部の「直前の状態に戻す」から1クリックで復元できます）");
  });

  [
    "postDraft",
    "quoteSourceUrl",
    "quoteSourceHandle",
    "quoteSourcePost",
    "quoteMyTake",
    "remodelReference",
    "remodelTopic",
    "articleTopic",
    "referenceArticle",
    "funnelProductTheme",
    "funnelTargetPain",
    "funnelBenefitGiveaway",
    "funnelInviteUrl",
    "funnelUrgencyNote",
    "optAudience",
    "optCta",
    "optConstraints",
    "optExtraFacts",
  ].forEach((id) => {
    $(id)?.addEventListener("input", () => saveWorkspaceDraft());
  });
  $("quoteAngle")?.addEventListener("change", () => saveWorkspaceDraft());
  $("funnelToneAngle")?.addEventListener("change", () => saveWorkspaceDraft());

  $("quoteSourceUrl")?.addEventListener("paste", () => {
    setTimeout(() => {
      const val = $("quoteSourceUrl")?.value || "";
      if (parseClientXStatusUrl(val)) {
        fetchAndPopulateQuoteFromUrl(val, { overwriteHandle: true });
      }
    }, 30);
  });
  $("quoteSourceUrl")?.addEventListener("change", () => {
    const val = ($("quoteSourceUrl")?.value || "").trim();
    if (parseClientXStatusUrl(val)) {
      fetchAndPopulateQuoteFromUrl(val, { overwriteHandle: true });
    } else if ($("quoteUrlFetchStatus") && !val) {
      $("quoteUrlFetchStatus").textContent = "";
    }
  });
  $("btnFetchQuoteUrl")?.addEventListener("click", () => {
    const val = ($("quoteSourceUrl")?.value || "").trim();
    fetchAndPopulateQuoteFromUrl(val, { overwriteHandle: true });
  });
  $("btnGrabLiveQuotePost")?.addEventListener("click", () => {
    if (window.parent !== window) {
      window.parent.postMessage({ type: "HONJIN_EXT_REQUEST_QUOTE_POST" }, "*");
    } else {
      showToast("Chromeサイドパネル拡張から開くと左の𝕏画面から1クリックで取得できます");
    }
  });
  const syncQuoteUrlFromSourcePost = () => {
    const raw = ($("quoteSourcePost")?.value || "").trim();
    const parsed = parseClientXStatusUrl(raw);
    if (!parsed) return;
    if ($("quoteSourceUrl") && !$("quoteSourceUrl").value.trim()) {
      $("quoteSourceUrl").value = parsed.canonicalUrl;
      saveWorkspaceDraft();
    }
    const stripped = raw.replace(/https?:\/\/\S+/gi, "").trim();
    if (!stripped) {
      fetchAndPopulateQuoteFromUrl(parsed.canonicalUrl, { overwriteHandle: false });
    }
  };
  $("quoteSourcePost")?.addEventListener("paste", () => setTimeout(syncQuoteUrlFromSourcePost, 30));
  $("quoteSourcePost")?.addEventListener("change", syncQuoteUrlFromSourcePost);

  // 引用RPのスレッド個数コントロール
  $("btnQuoteThreadDec")?.addEventListener("click", () => {
    state.quoteUseCount = Math.max(1, (state.quoteUseCount || 1) - 1);
    applyFetchedThreadSelection("quote");
  });
  $("btnQuoteThreadInc")?.addEventListener("click", () => {
    state.quoteUseCount = Math.min(state.quoteFetchedThread.length || 1, (state.quoteUseCount || 1) + 1);
    if (state.quoteFetchedThread[state.quoteUseCount - 1]) {
      state.quoteFetchedThread[state.quoteUseCount - 1].enabled = true;
    }
    applyFetchedThreadSelection("quote");
  });
  $("quoteThreadCountInput")?.addEventListener("change", (e) => {
    state.quoteUseCount = Math.max(1, Math.min(state.quoteFetchedThread.length || 1, Number(e.target.value) || 1));
    applyFetchedThreadSelection("quote");
  });
  $("btnQuoteThreadAll")?.addEventListener("click", () => {
    state.quoteFetchedThread.forEach((it) => { it.enabled = true; });
    state.quoteUseCount = state.quoteFetchedThread.length || 1;
    applyFetchedThreadSelection("quote");
  });

  // バズ変換のURL読込 ＆ 親投稿・本人スレッド個数コントロール
  $("remodelSourceUrl")?.addEventListener("paste", () => {
    setTimeout(() => {
      const val = ($("remodelSourceUrl")?.value || "").trim();
      if (parseClientXStatusUrl(val)) {
        fetchAndPopulateRemodelFromUrl(val);
      }
    }, 30);
  });
  $("remodelSourceUrl")?.addEventListener("change", () => {
    const val = ($("remodelSourceUrl")?.value || "").trim();
    if (parseClientXStatusUrl(val)) {
      fetchAndPopulateRemodelFromUrl(val);
    } else if (!val && $("remodelUrlFetchStatus")) {
      $("remodelUrlFetchStatus").textContent = "";
    }
  });
  $("btnFetchRemodelUrl")?.addEventListener("click", () => {
    const val = ($("remodelSourceUrl")?.value || "").trim();
    fetchAndPopulateRemodelFromUrl(val);
  });
  $("btnGrabLiveRemodelPost")?.addEventListener("click", () => {
    if (window.parent !== window) {
      window.parent.postMessage({ type: "HONJIN_EXT_REQUEST_QUOTE_POST", target: "remodel" }, "*");
    } else {
      showToast("Chromeサイドパネル拡張から開くと左のX画面から1クリックで取得できます");
    }
  });
  // 本文欄に直接URLだけを貼った場合も自動でスタイル＆スレッド読込を実行
  const syncRemodelUrlFromTextarea = () => {
    const raw = ($("remodelReference")?.value || "").trim();
    const parsed = parseClientXStatusUrl(raw);
    if (!parsed) return;
    const stripped = raw.replace(/https?:\/\/\S+/gi, "").trim();
    if (!stripped) {
      if ($("remodelSourceUrl")) $("remodelSourceUrl").value = parsed.canonicalUrl;
      fetchAndPopulateRemodelFromUrl(parsed.canonicalUrl);
    }
  };
  $("remodelReference")?.addEventListener("paste", () => setTimeout(syncRemodelUrlFromTextarea, 30));
  $("remodelReference")?.addEventListener("change", syncRemodelUrlFromTextarea);

  $("btnRemodelThreadOnly1")?.addEventListener("click", () => {
    if (state.remodelFetchedThread[0]) state.remodelFetchedThread[0].enabled = true;
    state.remodelUseCount = 1;
    applyFetchedThreadSelection("remodel");
  });
  $("btnRemodelThreadDec")?.addEventListener("click", () => {
    state.remodelUseCount = Math.max(1, (state.remodelUseCount || 1) - 1);
    applyFetchedThreadSelection("remodel");
  });
  $("btnRemodelThreadInc")?.addEventListener("click", () => {
    state.remodelUseCount = Math.min(state.remodelFetchedThread.length || 1, (state.remodelUseCount || 1) + 1);
    if (state.remodelFetchedThread[state.remodelUseCount - 1]) {
      state.remodelFetchedThread[state.remodelUseCount - 1].enabled = true;
    }
    applyFetchedThreadSelection("remodel");
  });
  $("remodelThreadCountInput")?.addEventListener("change", (e) => {
    const nextN = Math.max(1, Math.min(state.remodelFetchedThread.length || 1, Number(e.target.value) || 1));
    for (let i = 0; i < nextN; i += 1) {
      if (state.remodelFetchedThread[i]) state.remodelFetchedThread[i].enabled = true;
    }
    state.remodelUseCount = nextN;
    applyFetchedThreadSelection("remodel");
  });
  $("btnRemodelThreadAll")?.addEventListener("click", () => {
    state.remodelFetchedThread.forEach((it) => { it.enabled = true; });
    state.remodelUseCount = state.remodelFetchedThread.length || 1;
    applyFetchedThreadSelection("remodel");
  });
  $("btnAppendRemodelReply")?.addEventListener("click", async () => {
    const appendVal = ($("remodelAppendReplyUrl")?.value || "").trim();
    if (!appendVal) return showToast("結合したいスレッド末尾のリプURLを入力してください");
    await fetchAndPopulateRemodelFromUrl(appendVal, { appendMode: true });
    if ($("remodelAppendReplyUrl")) $("remodelAppendReplyUrl").value = "";
  });
  $("saveStockSubType")?.addEventListener("change", () => {
    updateStudioPostButtonLabel();
    renderBatchOverview();
  });

  $("mainEditor").addEventListener("input", () => {
    saveCurrentEditorToDraftItem();
    updateEditorMeterAndDiff();
    syncFunnelDeckActiveStepBodyLive();
    renderBatchOverview();
    scheduleGenerationAutoSave();
  });

  $("btnCopyMain").addEventListener("click", async () => {
    const val = $("mainEditor").value;
    await navigator.clipboard.writeText(val);
    if (typeof autoCaptureManualEditRevision === "function") {
      autoCaptureManualEditRevision(val).catch(() => {});
    }
    showToast("本文をコピーしました");
  });

  $("btnToggleActiveGenVisibility")?.addEventListener("click", async () => {
    const gen = state.lastGeneration;
    if (!gen?.id || gen.isMine === false) return;
    const nextVis = gen.visibility === "private" ? "group" : "private";
    const res = await api(`/api/generations/${encodeURIComponent(gen.id)}`, {
      method: "PUT",
      body: JSON.stringify({ visibility: nextVis }),
    });
    if (Array.isArray(res.generations)) state.data.generations = res.generations;
    if (res.generation) state.lastGeneration = res.generation;
    else gen.visibility = nextVis;
    displayGeneration(state.lastGeneration);
    renderStockExplorer();
    showToast(nextVis === "private" ? "この制作履歴を「個人限定」に変更しました" : "この制作履歴を「チーム共有」に変更しました");
  });

  $("btnSaveEditorAsSkeleton").addEventListener("click", async () => {
    const body = $("mainEditor").value.trim();
    if (!body) return;
    const isArt = state.lastGeneration?.mode === "article";
    const vis = state.lastGeneration?.visibility || $("studioVisibilitySelect")?.value || "group";
    const res = await api("/api/patterns", {
      method: "POST",
      body: JSON.stringify({
        targetType: isArt ? "article" : "post",
        firstLine: firstLineOf(body),
        samplePost: body,
        template: body,
        sourceNote: "作成画面から登録",
        visibility: vis,
        twoAxisAnalysis: state.lastGeneration?.result?.twoAxisAnalysis || null,
      }),
    });
    state.data.sharedPatterns = res.sharedPatterns;
    renderAll();
    showToast("1行目骨格リストに追加しました");
  });

  $("btnCopyAllBatch").addEventListener("click", async () => {
    saveCurrentEditorToDraftItem();
    const joined = state.draftItems.map((d) => `【${d.label}】\n${d.content}`).join("\n\n──────────\n\n");
    await navigator.clipboard.writeText(joined);
    showToast(`全${state.draftItems.length}本をまとめてコピーしました`);
  });

  $("btnSaveToStock").addEventListener("click", async () => {
    const content = $("mainEditor").value.trim();
    if (!content) return;
    const subType = $("saveStockSubType").value;
    const isArt = ARTICLE_SUBTYPES.includes(subType);
    const vis = state.lastGeneration?.visibility || $("studioVisibilitySelect")?.value || "group";
    const res = await api("/api/posts", {
      method: "POST",
      body: JSON.stringify({
        characterId: state.activeCharId,
        mediaType: isArt ? "article" : "post",
        subType,
        outcome: vis === "private" ? "draft" : "normal",
        visibility: vis,
        content,
        memo: "作成画面からストック保存",
        twoAxisAnalysis: state.lastGeneration?.result?.twoAxisAnalysis || null,
      }),
    });
    state.data.posts = res.posts;
    if (Array.isArray(res.knowledgeAssets)) state.data.knowledgeAssets = res.knowledgeAssets;
    if (res.dailySummary) state.data.dailySummary = res.dailySummary;
    renderAll();
    showToast(`「${subType}」として履歴ストックに保存しました`);
  });

  $("btnSaveRevision").addEventListener("click", async () => {
    const after = $("mainEditor").value.trim();
    if (!after) return;
    const curItem = state.draftItems[state.activeDraftIdx];
    const before = curItem?.originalContent && curItem.originalContent !== after ? curItem.originalContent : "";
    const vis = $("studioVisibilitySelect")?.value || "group";
    const res = await api("/api/revisions", {
      method: "POST",
      body: JSON.stringify({
        characterId: state.activeCharId,
        memoType: before ? "修正履歴" : "執筆ルール",
        targetScope: state.lastGeneration?.mode === "article" ? "記事" : "ポスト",
        visibility: vis,
        before,
        after,
        reason: $("revisionReasonInput").value.trim(),
      }),
    });
    state.data.revisions = res.revisions;
    if (curItem) curItem.originalContent = after;
    $("revisionReasonInput").value = "";
    updateEditorMeterAndDiff();
    renderAll();
    showToast("学習メモに保存しました");
  });

  // Images & Reference Image Uploads + Markdown (.md/.txt) Article File Uploads
  function renderArticleLoadedFilesBar() {
    const bar = $("articleLoadedFilesBar");
    if (!bar) return;
    if (!state.articleLoadedFiles.length) {
      bar.classList.add("hidden");
      bar.innerHTML = "";
      return;
    }
    bar.classList.remove("hidden");
    bar.innerHTML = state.articleLoadedFiles
      .map(
        (f, idx) => `
        <div class="ref-thumb-chip">
          <span>${escapeHtml(f.name)} (${f.chars.toLocaleString()}字)</span>
          <button class="link-btn btn-rm-mdfile" data-fidx="${idx}" type="button">✕</button>
        </div>`
      )
      .join("");
    bar.querySelectorAll(".btn-rm-mdfile").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.articleLoadedFiles.splice(Number(btn.dataset.fidx), 1);
        renderArticleLoadedFilesBar();
      });
    });
  }

  async function readTextFilesIntoTextarea(fileList, targetId, { showChips = false } = {}) {
    const files = [...(fileList || [])].filter(Boolean);
    if (!files.length) return;
    const imgFiles = files.filter((f) => f.type && f.type.startsWith("image/"));
    if (imgFiles.length) {
      await addGlobalRefFiles(imgFiles);
    }
    const textFiles = files.filter(
      (f) =>
        !(f.type && f.type.startsWith("image/")) &&
        (/\.(md|markdown|txt|text|csv|json|yml|yaml)$/i.test(f.name || "") || (f.type || "").startsWith("text/"))
    );
    if (!textFiles.length) {
      if (!imgFiles.length) {
        showToast(".md / .txt などのテキストファイルを選択してください");
      }
      return;
    }

    const chunks = [];
    for (const file of textFiles) {
      if (file.size > 2 * 1024 * 1024) {
        showToast(`${file.name} は2MBを超えているためスキップしました`);
        continue;
      }
      const text = (await file.text()).replace(/\r\n/g, "\n").trim();
      if (!text) continue;
      chunks.push(textFiles.length > 1 ? `<!-- ファイル: ${file.name} -->\n${text}` : text);
      if (showChips) {
        state.articleLoadedFiles.push({ name: file.name, chars: text.length });
      }
    }
    if (!chunks.length) return;

    const target = $(targetId);
    if (target) {
      const existing = target.value.trim();
      const combined = chunks.join("\n\n---\n\n");
      target.value = existing ? `${existing}\n\n---\n\n${combined}` : combined;
      saveWorkspaceDraft();
    }
    if (showChips) renderArticleLoadedFilesBar();
    showToast(`${textFiles.length}件のファイルを読み込みました`);
  }

  $("articleMdFileInput")?.addEventListener("change", (e) => {
    readTextFilesIntoTextarea(e.target.files, "articleTopic", { showChips: true });
    e.target.value = "";
  });
  $("refArticleMdFileInput")?.addEventListener("change", (e) => {
    readTextFilesIntoTextarea(e.target.files, "referenceArticle", { showChips: false });
    e.target.value = "";
  });

  const bindTextDropTarget = (boxEl, targetId, showChips) => {
    if (!boxEl) return;
    boxEl.addEventListener("dragover", (e) => {
      e.preventDefault();
      boxEl.classList.add("dragover");
    });
    boxEl.addEventListener("dragleave", () => boxEl.classList.remove("dragover"));
    boxEl.addEventListener("drop", (e) => {
      e.preventDefault();
      boxEl.classList.remove("dragover");
      if (e.dataTransfer?.files?.length) {
        readTextFilesIntoTextarea(e.dataTransfer.files, targetId, { showChips });
      }
    });
  };
  bindTextDropTarget($("articleTopicDropBox"), "articleTopic", true);
  bindTextDropTarget($("referenceArticle"), "referenceArticle", false);

  $("refImageUploadInput")?.addEventListener("change", (e) => {
    addGlobalRefFiles(e.target.files);
    e.target.value = "";
  });
  $("storyboardRefInput")?.addEventListener("change", (e) => {
    addGlobalRefFiles(e.target.files);
    e.target.value = "";
  });

  ["refImageDropzone", "storyboardRefBar"].forEach((zoneId) => {
    const zone = $(zoneId);
    if (!zone) return;
    zone.addEventListener("dragover", (e) => {
      e.preventDefault();
      zone.classList.add("dragover");
    });
    zone.addEventListener("dragleave", () => zone.classList.remove("dragover"));
    zone.addEventListener("drop", (e) => {
      e.preventDefault();
      zone.classList.remove("dragover");
      if (e.dataTransfer?.files?.length) addGlobalRefFiles(e.dataTransfer.files);
    });
  });

  document.addEventListener("paste", (e) => {
    if (!$("view-studio").classList.contains("active")) return;
    const items = [...(e.clipboardData?.items || [])];
    const imgFiles = items.filter((it) => it.type.startsWith("image/")).map((it) => it.getAsFile()).filter(Boolean);
    if (imgFiles.length) {
      addGlobalRefFiles(imgFiles);
    }
  });

  // サムネイル一発生成＆note対応（キャラ画像・お手本サムネ・文字自動抽出）イベント
  $("articleCustomCharImgInput")?.addEventListener("change", async (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f || !f.type.startsWith("image/")) return;
    const dataUrl = await compressImageFileToDataUrl(f, 640);
    state.articleCustomCharImg = { name: f.name || "キャラ画像", dataUrl };
    if ($("articleCharStyle") && $("articleCharStyle").value === "none") {
      $("articleCharStyle").value = "icon_badge";
    }
    syncCharAvatarStatusUi();
    showToast("サムネイル登場用のキャラ画像をセットしました");
  });
  $("btnClearArticleCustomCharImg")?.addEventListener("click", () => {
    state.articleCustomCharImg = null;
    syncCharAvatarStatusUi();
  });
  $("btnAutoFillArticleThumbText")?.addEventListener("click", () => {
    const src = ($("articleTopic")?.value || $("mainEditor")?.value || "").trim();
    if (!src) return showToast("先に記事の元ネタを入力してください");
    const { main, sub } = extractHeadlineAndSubFromText(src);
    if ($("articleThumbMainText") && main) $("articleThumbMainText").value = main;
    if ($("articleThumbSubText") && sub) $("articleThumbSubText").value = sub;
    showToast("元ネタからサムネ見出し文字を抽出しました");
  });
  $("btnQuickThumbFromComposer")?.addEventListener("click", (e) => {
    runQuickThumbnailGeneration({ source: "composer", triggerBtn: e.currentTarget });
  });

  const setQuickThumbRefFromFile = async (file) => {
    if (!file || !file.type?.startsWith("image/")) return;
    const dataUrl = await compressImageFileToDataUrl(file, 1280);
    state.quickThumbRefImage = { name: file.name || "お手本サムネ", dataUrl };
    syncCharAvatarStatusUi();
    showToast("真似するお手本サムネイルをセットしました");
  };
  $("quickThumbRefInput")?.addEventListener("change", (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (f) setQuickThumbRefFromFile(f);
  });
  const qRefDrop = $("quickThumbRefDrop");
  if (qRefDrop) {
    qRefDrop.addEventListener("dragover", (e) => {
      e.preventDefault();
      qRefDrop.classList.add("dragover");
    });
    qRefDrop.addEventListener("dragleave", () => qRefDrop.classList.remove("dragover"));
    qRefDrop.addEventListener("drop", (e) => {
      e.preventDefault();
      qRefDrop.classList.remove("dragover");
      const f = [...(e.dataTransfer?.files || [])].find((x) => x.type?.startsWith("image/"));
      if (f) setQuickThumbRefFromFile(f);
    });
  }
  $("quickThumbCharImgInput")?.addEventListener("change", async (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f || !f.type.startsWith("image/")) return;
    const dataUrl = await compressImageFileToDataUrl(f, 640);
    state.quickThumbCharImg = { name: f.name || "キャラ画像", dataUrl };
    if ($("quickThumbCharStyle") && $("quickThumbCharStyle").value === "none") {
      $("quickThumbCharStyle").value = "icon_badge";
    }
    syncCharAvatarStatusUi();
    showToast("登場させるキャラ画像をセットしました");
  });
  $("btnClearQuickThumbCharImg")?.addEventListener("click", () => {
    state.quickThumbCharImg = null;
    syncCharAvatarStatusUi();
  });
  $("btnExtractEditorThumbText")?.addEventListener("click", () => {
    const src = ($("mainEditor")?.value || $("articleTopic")?.value || "").trim();
    if (!src) return showToast("先に原稿を作成するか入力してください");
    const { main, sub } = extractHeadlineAndSubFromText(src);
    if ($("quickThumbMainText") && main) $("quickThumbMainText").value = main;
    if ($("quickThumbSubText") && sub) $("quickThumbSubText").value = sub;
    showToast("原稿からサムネ見出し文字を抽出しました");
  });
  $("btnRunQuickThumbnail")?.addEventListener("click", (e) => {
    runQuickThumbnailGeneration({ source: "studio", triggerBtn: e.currentTarget });
  });

  $("btnAddStoryboardSlot")?.addEventListener("click", () => {
    if (!state.lastGeneration) return;
    state.lastGeneration.result = state.lastGeneration.result || {};
    const prompts = state.lastGeneration.result.imagePrompts || [];
    const nextNum = prompts.length + 1;
    const char = getActiveCharacter();
    prompts.push({
      slot: `IMAGE_${nextNum}`,
      role: `追加図解 ${nextNum}`,
      placement: "本文追加用",
      size: "1536x1024",
      prompt: `「${firstLineOf($("mainEditor").value)}」の要点をわかりやすく整理した手書きノートまとめ図解。${char?.imageStyleRule || ""}`,
    });
    state.lastGeneration.result.imagePrompts = prompts;
    renderStoryboard(prompts, state.lastGeneration.images || []);
    scheduleGenerationAutoSave();
    showToast("図解枠を1枚追加しました");
  });

  $("btnGenerateAllImages").addEventListener("click", async () => {
    const cards = [...document.querySelectorAll("#storyboardGrid .shot-card")];
    const prompts = state.lastGeneration?.result?.imagePrompts || [];
    await Promise.all(cards.map((card, i) => generateShot(card, prompts[i])));
  });

  $("btnCopyArticleWithImages").addEventListener("click", async () => {
    let md = $("mainEditor").value;
    for (const [slot, img] of Object.entries(state.generatedImageMap)) {
      const fullUrl = String(img.imageUrl || "").startsWith("data:") || String(img.imageUrl || "").startsWith("http")
        ? img.imageUrl
        : `${location.origin}${img.imageUrl}`;
      const tag = `![${slot}](${fullUrl})`;
      if (md.includes(`<!-- ${slot} -->`)) {
        md = md.replace(`<!-- ${slot} -->`, tag);
      } else {
        md += `\n\n${tag}`;
      }
    }
    await navigator.clipboard.writeText(md);
    showToast("画像入りMarkdownをコピーしました");
  });

  // Audio
  $("btnRecordToggle").addEventListener("click", toggleRecording);
  $("btnWebSpeech").addEventListener("click", toggleWebSpeech);
  $("btnClearAudio").addEventListener("click", clearAudioAttachment);

  $("audioFileInput").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => attachAudioDataUrl(reader.result, `${file.name}（${Math.round(file.size / 1024)}KB）`);
    reader.readAsDataURL(file);
  });

  // Skeletons View
  $("skeletonTabFilter").querySelectorAll(".filter-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      $("skeletonTabFilter").querySelectorAll(".filter-pill").forEach((p) => p.classList.toggle("active", p === pill));
      state.skeletonTabFilter = pill.dataset.sktype;
      renderFullSkeletonExplorer();
    });
  });

  $("btnToggleBulkImport").addEventListener("click", () => {
    $("addPatternDrawer").classList.add("hidden");
    $("bulkPatternDrawer").classList.toggle("hidden");
  });
  $("btnCancelBulkImport").addEventListener("click", () => $("bulkPatternDrawer").classList.add("hidden"));
  $("btnSubmitBulkImport").addEventListener("click", async () => {
    const btn = $("btnSubmitBulkImport");
    const content = $("bulkContent").value.trim();
    if (!content) return alert("本文を貼り付けてください。");
    btn.disabled = true;
    btn.textContent = "抽出中...";
    try {
      const res = await api("/api/patterns/bulk-extract", {
        method: "POST",
        body: JSON.stringify({
          targetType: $("bulkTargetType").value,
          content,
          memo: $("bulkMemo").value,
        }),
      });
      state.data.sharedPatterns = res.sharedPatterns;
      $("bulkContent").value = "";
      $("bulkMemo").value = "";
      $("bulkPatternDrawer").classList.add("hidden");
      renderAll();
      showToast(`${res.createdCount}件の1行目骨格を追加しました`);
    } catch (err) {
      alert(err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "一括抽出して追加する";
    }
  });

  $("skeletonMemberFilter")?.addEventListener("change", renderFullSkeletonExplorer);
  $("skeletonVisibilityFilter")?.addEventListener("change", renderFullSkeletonExplorer);
  $("btnToggleAddPattern").addEventListener("click", () => {
    $("bulkPatternDrawer").classList.add("hidden");
    $("addPatternDrawer").classList.toggle("hidden");
  });
  $("btnCancelAddPattern").addEventListener("click", () => $("addPatternDrawer").classList.add("hidden"));
  $("btnSubmitAddPattern").addEventListener("click", async () => {
    try {
      const res = await api("/api/patterns", {
        method: "POST",
        body: JSON.stringify({
          targetType: $("patTargetType").value,
          firstLine: $("patFirstLine").value,
          samplePost: $("patSamplePost").value,
          template: $("patTemplate").value,
          visibility: $("patVisibility")?.value || "group",
        }),
      });
      state.data.sharedPatterns = res.sharedPatterns;
      $("patFirstLine").value = "";
      $("patSamplePost").value = "";
      $("patTemplate").value = "";
      $("addPatternDrawer").classList.add("hidden");
      renderAll();
      showToast("骨格リストに追加しました");
    } catch (err) {
      alert(err.message);
    }
  });

  // Posts & Articles Stock View
  $("postsMediaFilter").querySelectorAll(".filter-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      $("postsMediaFilter").querySelectorAll(".filter-pill").forEach((p) => p.classList.toggle("active", p === pill));
      state.postsMediaFilter = pill.dataset.mtype;
      state.stockActiveId = null;
      state.stockPinnedId = null;
      renderStockExplorer();
    });
  });
  $("postsSubTypeFilter").addEventListener("change", renderStockExplorer);
  $("postsOutcomeFilter").addEventListener("change", renderStockExplorer);
  $("postsMemberFilter")?.addEventListener("change", renderStockExplorer);
  $("postsVisibilityFilter")?.addEventListener("change", renderStockExplorer);
  $("chkPostsCurrentChar").addEventListener("change", renderStockExplorer);
  $("newPostOutcome")?.addEventListener("change", (e) => {
    if ($("newPostVisibility") && e.target.value === "draft") {
      $("newPostVisibility").value = "private";
    }
  });

  $("btnToggleAddPost").addEventListener("click", () => $("addPostDrawer").classList.toggle("hidden"));
  $("btnCancelAddPost").addEventListener("click", () => $("addPostDrawer").classList.add("hidden"));
  $("btnSubmitAddPost").addEventListener("click", async () => {
    try {
      const res = await api("/api/posts", {
        method: "POST",
        body: JSON.stringify({
          characterId: state.activeCharId,
          mediaType: $("newPostMediaType").value,
          subType: $("newPostSubType").value,
          outcome: $("newPostOutcome").value,
          visibility: $("newPostVisibility")?.value || ($("newPostOutcome").value === "draft" ? "private" : "group"),
          impressions: Number($("newPostImp").value) || 0,
          content: $("newPostContent").value,
          memo: $("newPostMemo").value,
        }),
      });
      state.data.posts = res.posts;
      if (Array.isArray(res.knowledgeAssets)) state.data.knowledgeAssets = res.knowledgeAssets;
      if (res.dailySummary) state.data.dailySummary = res.dailySummary;
      $("newPostContent").value = "";
      $("newPostMemo").value = "";
      $("addPostDrawer").classList.add("hidden");
      renderAll();
      showToast("保存しました");
    } catch (err) {
      alert(err.message);
    }
  });

  // Learning Memos View
  $("memoScopeFilter").querySelectorAll(".filter-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      $("memoScopeFilter").querySelectorAll(".filter-pill").forEach((p) => p.classList.toggle("active", p === pill));
      state.memoScopeFilter = pill.dataset.scope;
      renderMemosView();
    });
  });
  $("memoSearch").addEventListener("input", renderMemosView);
  $("memoMemberFilter")?.addEventListener("change", renderMemosView);
  $("memoVisibilityFilter")?.addEventListener("change", renderMemosView);
  $("chkMemosCurrentChar").addEventListener("change", renderMemosView);

  $("btnToggleAddMemo").addEventListener("click", () => $("addMemoDrawer").classList.toggle("hidden"));
  $("btnCancelAddMemo").addEventListener("click", () => $("addMemoDrawer").classList.add("hidden"));
  $("btnSubmitAddMemo").addEventListener("click", async () => {
    try {
      const res = await api("/api/revisions", {
        method: "POST",
        body: JSON.stringify({
          characterId: state.activeCharId,
          targetScope: $("newMemoScope").value,
          memoType: $("newMemoType").value,
          visibility: $("newMemoVisibility")?.value || "group",
          title: $("newMemoTitle").value,
          before: $("newMemoBefore").value,
          after: $("newMemoAfter").value,
          reason: $("newMemoReason").value,
          tags: $("newMemoTags")?.value || "",
        }),
      });
      state.data.revisions = res.revisions;
      $("newMemoTitle").value = "";
      $("newMemoBefore").value = "";
      $("newMemoAfter").value = "";
      $("newMemoReason").value = "";
      if ($("newMemoTags")) $("newMemoTags").value = "";
      $("addMemoDrawer").classList.add("hidden");
      renderAll();
      showToast("学習メモを追加しました");
    } catch (err) {
      alert(err.message);
    }
  });

  // Dictionary View
  $("dictTypeTabs").querySelectorAll(".filter-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      $("dictTypeTabs").querySelectorAll(".filter-pill").forEach((p) => p.classList.toggle("active", p === pill));
      state.dictType = pill.dataset.dtype;
      populateDictCategories();
      renderDictionaryView();
    });
  });
  $("dictCategorySelect").addEventListener("change", renderDictionaryView);
  $("dictSearch").addEventListener("input", renderDictionaryView);

  // Characters View
  $("charAvatarFileInput")?.addEventListener("change", async (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f || !f.type.startsWith("image/")) return;
    state.editingCharAvatarDataUrl = await compressImageFileToDataUrl(f, 512);
    syncEditingCharAvatarPreviewUi();
    showToast("キャラアイコン画像を読み込みました（「保存」で確定します）");
  });
  $("btnClearCharAvatar")?.addEventListener("click", () => {
    state.editingCharAvatarDataUrl = "";
    syncEditingCharAvatarPreviewUi();
  });

  $("btnNewCharacter").addEventListener("click", () => loadCharacterToEditor(null));
  $("btnSaveCharacter").addEventListener("click", () =>
    withSpinnerCheck($("btnSaveCharacter"), async () => {
      try {
        const res = await api("/api/characters", {
          method: "POST",
          body: JSON.stringify({
            id: $("charId").value || undefined,
            name: $("charName").value,
            handle: $("charHandle").value,
            firstPerson: $("charFirstPerson").value,
            tone: $("charTone").value,
            sampleWriting: $("charSampleWriting").value,
            ideology: $("charIdeology").value,
            verifiedFacts: $("charFacts").value,
            ngWords: $("charNgWords").value,
            fixedRules: $("charFixedRules").value,
            imageStyleRule: $("charImageStyle").value,
            avatarDataUrl: state.editingCharAvatarDataUrl || "",
            characterVisualNote: $("charVisualNote") ? $("charVisualNote").value : "",
            dmOfferGoal: $("charDmOfferGoal") ? $("charDmOfferGoal").value : "",
            xListUrls: $("charXListUrls") ? $("charXListUrls").value : "",
            watchHandles: $("charWatchHandles") ? $("charWatchHandles").value : "",
          }),
        });
        state.data.characters = res.characters;
        state.activeCharId = res.character.id;
        loadCharacterToEditor(res.character);
        renderAll();
        showToast("キャラクター設定を保存しました");
      } catch (err) {
        alert(err.message);
        throw err;
      }
    })
  );

  $("btnDeleteCharacter").addEventListener("click", async (e) => {
    const id = $("charId").value;
    if (!id || (!e._fromHold && !confirm("このキャラクターを削除しますか？"))) return;
    try {
      const res = await api(`/api/characters/${id}`, { method: "DELETE" });
      state.data.characters = res.characters;
      state.activeCharId = res.characters[0]?.id || null;
      loadCharacterToEditor(getActiveCharacter());
      renderAll();
      showToast("削除しました");
    } catch (err) {
      alert(err.message);
    }
  });

  // Modals
  $("btnOpenSettings").addEventListener("click", () => $("settingsModal").classList.remove("hidden"));

  let currentManualSec = "all";
  function renderInfoManualModal(secId = "all") {
    currentManualSec = secId || "all";
    const doc = state.manual;
    if (!doc) return;
    if ($("infoManualVersionBadge")) {
      $("infoManualVersionBadge").textContent = `v${doc.version || "1.0.0"}`;
    }
    if ($("infoManualReleaseSummary")) {
      $("infoManualReleaseSummary").textContent = doc.releaseTitle
        ? `最新更新: ${doc.releaseTitle}${doc.releasedJst ? `（${doc.releasedJst}）` : ""}`
        : "最新の機能変更に合わせて説明書も自動更新されます";
    }
    if ($("btnOpenManualPdf")) {
      $("btnOpenManualPdf").href = `/manual.pdf?v=${encodeURIComponent(state.clientBuildId || doc.buildId || Date.now())}`;
    }

    const tabsEl = $("infoManualTabs");
    const bodyEl = $("infoManualBody");
    const sections = Array.isArray(doc.sections) ? doc.sections : [];
    if (tabsEl) {
      tabsEl.innerHTML =
        `<button class="filter-pill ${currentManualSec === "all" ? "active" : ""}" data-msec="all" type="button">すべて</button>` +
        sections
          .map(
            (s) =>
              `<button class="filter-pill ${currentManualSec === s.id ? "active" : ""}" data-msec="${escapeHtml(s.id)}" type="button">${escapeHtml(s.icon || "")} ${escapeHtml(s.title.replace(/^\d+\.\s*/, "").split("（")[0])}</button>`
          )
          .join("");
      tabsEl.querySelectorAll("[data-msec]").forEach((btn) => {
        btn.addEventListener("click", () => renderInfoManualModal(btn.dataset.msec || "all"));
      });
    }

    if (bodyEl) {
      const targetSecs = currentManualSec === "all" ? sections : sections.filter((s) => s.id === currentManualSec);
      const highlightsBox =
        currentManualSec === "all" && Array.isArray(doc.highlights) && doc.highlights.length
          ? `<div class="manual-sec-card" style="background:var(--jade-soft);border-color:var(--jade-border);">
              <h4>最新アップデート内容（v${escapeHtml(doc.version)}）</h4>
              <ol style="list-style:disc;">${doc.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("")}</ol>
            </div>`
          : "";
      bodyEl.innerHTML =
        highlightsBox +
        targetSecs
          .map(
            (s) => `
          <div class="manual-sec-card">
            <h4>${escapeHtml(s.icon || "")} ${escapeHtml(s.title)}</h4>
            <p>${escapeHtml(s.summary || "")}</p>
            <ol>${(s.steps || []).map((st) => `<li>${escapeHtml(st)}</li>`).join("")}</ol>
          </div>`
          )
          .join("");
    }
  }

  async function openInfoManualModal(secId = "all") {
    if (!state.manual) {
      try {
        state.manual = await api("/api/manual");
      } catch {
        // fallback empty
      }
    }
    renderInfoManualModal(secId);
    $("infoManualModal")?.classList.remove("hidden");
  }

  $("btnOpenInfoModal")?.addEventListener("click", () => openInfoManualModal("all"));
  document.querySelectorAll(".btn-open-info-sec").forEach((btn) => {
    btn.addEventListener("click", () => openInfoManualModal(btn.dataset.sec || "all"));
  });
  $("btnCopyManualUrl")?.addEventListener("click", async () => {
    const url = `${window.location.origin}/manual.pdf`;
    await navigator.clipboard.writeText(url).catch(() => {});
    showToast("共有用PDF説明書のURLをコピーしました");
  });

  document.querySelectorAll("[data-close]").forEach((el) => {
    el.addEventListener("click", () => $(el.dataset.close).classList.add("hidden"));
  });

  $("btnClearBrowserKeys")?.addEventListener("click", () => {
    clearBrowserKeys();
    $("inputGeminiKey").value = "";
    if ($("inputAnthropicKey")) $("inputAnthropicKey").value = "";
    $("inputOpenAIKey").value = "";
    if ($("inputXaiKey")) $("inputXaiKey").value = "";
    renderApiStatus();
    showToast("このブラウザに保存していたAPIキーを消去しました");
  });

  document.querySelectorAll("#llmPresetPills .llm-preset-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      const m = String(btn.dataset.model || "").trim();
      if (!m) return;
      if ($("inputGeminiModel")) $("inputGeminiModel").value = m;
      syncPresetPillsSelection(m);
    });
  });

  $("inputGeminiModel")?.addEventListener("input", (e) => {
    syncPresetPillsSelection(e.target.value);
  });

  $("studioQuickModelSelect")?.addEventListener("change", async (e) => {
    const nextModel = String(e.target.value || "").trim();
    if (!nextModel) return;
    saveBrowserPrefs({ geminiModel: nextModel });
    if (!state.config?.publicByokOnly) {
      api("/api/settings", {
        method: "POST",
        body: JSON.stringify({ geminiModel: nextModel }),
      }).catch(() => {});
    }
    renderApiStatus();
    showToast(`執筆AIを「${nextModel}」に切り替えました`);
  });

  $("btnStudioOpenKeyModal")?.addEventListener("click", () => {
    $("settingsModal")?.classList.remove("hidden");
  });

  $("btnSaveSettings").addEventListener("click", () =>
    withSpinnerCheck($("btnSaveSettings"), async () => {
      try {
        const patch = {
          geminiKey: $("inputGeminiKey").value,
          anthropicKey: $("inputAnthropicKey") ? $("inputAnthropicKey").value : "",
          openaiKey: $("inputOpenAIKey").value,
          xaiKey: $("inputXaiKey") ? $("inputXaiKey").value : "",
          geminiModel: $("inputGeminiModel").value,
          imageProvider: $("inputImageProvider").value,
          geminiImageModel: $("inputGeminiImageModel").value,
          openaiImageModel: $("inputOpenAIImageModel").value,
          passcode: $("inputAccessPasscode") ? $("inputAccessPasscode") : "",
        };
        if (typeof patch.passcode !== "string") {
          patch.passcode = $("inputAccessPasscode") ? $("inputAccessPasscode").value : "";
        }
        saveBrowserPrefs(patch);

        if (!state.config?.publicByokOnly) {
          const res = await api("/api/settings", {
            method: "POST",
            body: JSON.stringify({
              geminiApiKey: patch.geminiKey,
              anthropicApiKey: patch.anthropicKey,
              openaiApiKey: patch.openaiKey,
              xaiApiKey: patch.xaiKey,
              geminiModel: patch.geminiModel,
              imageProvider: patch.imageProvider,
              geminiImageModel: patch.geminiImageModel,
              openaiImageModel: patch.openaiImageModel,
            }),
          });
          state.config = res.config;
        } else {
          const boot = await api("/api/bootstrap");
          state.config = boot.config;
          state.auth = boot.auth || state.auth;
          state.data = boot.data;
        }

        $("inputGeminiKey").value = "";
        if ($("inputAnthropicKey")) $("inputAnthropicKey").value = "";
        $("inputOpenAIKey").value = "";
        if ($("inputXaiKey")) $("inputXaiKey").value = "";
        renderAll();
        $("settingsModal").classList.add("hidden");
        showToast("ご自身のブラウザに設定を保存しました");
      } catch (err) {
        alert(err.message);
        throw err;
      }
    })
  );

  bindAllInOneUpgradeEvents();
  bindGroupAndCockpitEvents();
}

/* ============================================================================
 * オールインワン拡張：Googleログイン・左𝕏分割・安全投稿確認・DM営業CRM
 * ============================================================================ */
const DM_STATUS_META = {
  uncontacted: { label: "未接触", cls: "" },
  replied_public: { label: "リプ接触済", cls: "tag-accent" },
  dm_sent: { label: "初回DM済", cls: "tag-accent" },
  dm_replied: { label: "返信あり", cls: "tag-jade" },
  won: { label: "成約・仲間化", cls: "tag-jade" },
  skipped: { label: "見送り", cls: "" },
};

const DM_MSG_TABS = [
  { key: "publicReplyToWarmUp", label: "① DM誘導リプ（公開）", kind: "reply" },
  { key: "communityInviteDm", label: "② 界隈勧誘 1通目DM", kind: "dm" },
  { key: "salesPitchDm", label: "③ 課題解決・営業 1通目DM", kind: "dm" },
  { key: "followUpDm", label: "④ 返信後の2通目切り返しDM", kind: "dm" },
  { key: "closingOfferDm", label: "⑤ 個別相談・成約クロージングDM", kind: "dm" },
];

const BUILTIN_GOOGLE_CLIENT_ID =
  "932261310029-820qtjpb8gamhdi0i6gerp6qami7r4c9.apps.googleusercontent.com";
const SAVED_ACCOUNTS_KEY = "honjin_saved_accounts_v1";

function getAccountIdFromUser(user = {}) {
  if (!user || typeof user !== "object") return "";
  const rawSub = String(user.sub || "").trim();
  if (!rawSub) return "";
  if (user.provider === "quick" || rawSub.startsWith("q_") || rawSub.startsWith("g_")) {
    return rawSub;
  }
  return `g_${rawSub}`;
}

function loadSavedAccounts() {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVED_ACCOUNTS_KEY) || "[]");
    return Array.isArray(raw) ? raw.filter((a) => a && typeof a === "object" && a.id) : [];
  } catch {
    return [];
  }
}

function saveSavedAccountsList(list = []) {
  try {
    localStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(list.slice(0, 15)));
  } catch {}
}

function upsertSavedAccount(user, sessionToken = "") {
  const acctId = getAccountIdFromUser(user);
  if (!acctId) return;
  const list = loadSavedAccounts();
  const prev = list.find((a) => a.id === acctId);
  const provider = user.provider === "quick" || acctId.startsWith("q_") ? "quick" : "google";
  const email = String(user.email || prev?.email || "").trim().toLowerCase();
  const entry = {
    id: acctId,
    provider,
    sub: String(user.sub || prev?.sub || ""),
    name: String(user.name || email || prev?.name || "ユーザー"),
    email,
    picture: String(user.picture || prev?.picture || ""),
    sessionToken: String(sessionToken || prev?.sessionToken || ""),
    lastUsedAt: new Date().toISOString(),
  };
  const rest = list.filter((a) => {
    if (a.id === acctId) return false;
    if (email && a.provider === provider && String(a.email || "").toLowerCase() === email) return false;
    return true;
  });
  saveSavedAccountsList([entry, ...rest]);
}

function clearSavedAccountToken(accountId = "") {
  if (!accountId) return;
  const next = loadSavedAccounts().map((a) => (a.id === accountId ? { ...a, sessionToken: "" } : a));
  saveSavedAccountsList(next);
}

function removeSavedAccount(accountId = "") {
  if (!accountId) return;
  saveSavedAccountsList(loadSavedAccounts().filter((a) => a.id !== accountId));
}

function applyAuthenticatedPayload(res, cid = "") {
  const effCid = cid || getEffectiveGoogleClientId();
  saveBrowserPrefs({ sessionToken: res.sessionToken || "" });
  state.auth = { loggedIn: true, user: res.user, googleClientId: effCid };
  upsertSavedAccount(res.user, res.sessionToken || "");
  if (res.data) {
    state.data = res.data;
    state.data.dmLeads = Array.isArray(state.data.dmLeads) ? state.data.dmLeads : [];
    state.data.xConnections = Array.isArray(state.data.xConnections) ? state.data.xConnections : [];
    state.data.groups = Array.isArray(state.data.groups) ? state.data.groups : [];
    state.data.knowledgeAssets = Array.isArray(state.data.knowledgeAssets) ? state.data.knowledgeAssets : [];
    state.activeGroupId = res.data.activeGroupId || "";
    if (!state.data.characters.some((c) => c.id === state.activeCharId)) {
      state.activeCharId = state.data.characters[0]?.id || null;
    }
    state.editingCharId = state.activeCharId;
  }
  renderAll();
  loadCharacterToEditor(getActiveCharacter());
}

function initCrossTabAuthSync() {
  if (initCrossTabAuthSync._bound) return;
  initCrossTabAuthSync._bound = true;
  const refreshFromTab = async (payload = {}) => {
    if (payload.ok === false && payload.errorMessage) {
      $("authModal")?.classList.remove("hidden");
      showGoogleLoginError(payload.errorMessage);
      return;
    }
    try {
      const boot = await api("/api/bootstrap");
      state.auth = boot.auth || state.auth;
      if (state.auth?.loggedIn && state.auth?.user) {
        upsertSavedAccount(state.auth.user, loadBrowserPrefs().sessionToken || "");
      }
      state.data = boot.data || state.data;
      renderAll();
      $("authModal")?.classList.add("hidden");
      if (state.auth?.user) {
        showToast(`「${state.auth.user.name || state.auth.user.email}」でログインしました！`);
      }
    } catch {}
  };
  try {
    if (typeof BroadcastChannel !== "undefined") {
      const bc = new BroadcastChannel("honjin_auth_channel");
      bc.addEventListener("message", (ev) => {
        if (ev?.data?.type === "HONJIN_AUTH_UPDATED") {
          refreshFromTab(ev.data);
        }
      });
    }
  } catch {}
}

function getEffectiveGoogleClientId() {
  const prefs = loadBrowserPrefs();
  return String(
    prefs.googleClientId || state.auth?.googleClientId || state.config?.googleClientId || BUILTIN_GOOGLE_CLIENT_ID
  ).trim();
}

function renderSavedAccountsList() {
  const section = $("savedAccountsSection");
  const listEl = $("savedAccountsList");
  const clearBtn = $("btnClearSavedAccounts");
  if (!section || !listEl) return;

  const loggedIn = Boolean(state.auth?.loggedIn && state.auth?.user);
  const currentId = loggedIn ? getAccountIdFromUser(state.auth.user) : "";
  if (loggedIn && state.auth.user) {
    upsertSavedAccount(state.auth.user, loadBrowserPrefs().sessionToken || "");
  }

  const accounts = loadSavedAccounts();
  if (!accounts.length) {
    section.classList.add("hidden");
    listEl.innerHTML = "";
    return;
  }

  section.classList.remove("hidden");
  clearBtn?.classList.toggle("hidden", accounts.length <= (loggedIn ? 1 : 0));

  const sorted = [...accounts].sort((a, b) => {
    if (a.id === currentId) return -1;
    if (b.id === currentId) return 1;
    return String(b.lastUsedAt || "").localeCompare(String(a.lastUsedAt || ""));
  });

  listEl.innerHTML = sorted
    .map((acc) => {
      const isCurrent = acc.id === currentId;
      const badgeLabel = acc.provider === "quick" ? "IDログイン" : "Google";
      const subText = acc.email && acc.email !== acc.name ? `${badgeLabel} · ${acc.email}` : badgeLabel;
      const initial = String(acc.name || acc.email || "U").trim().slice(0, 1).toUpperCase();
      const avatarHtml = acc.picture
        ? `<img src="${escapeHtml(acc.picture)}" alt="" class="saved-account-avatar" />`
        : `<div class="saved-account-avatar">${escapeHtml(initial)}</div>`;

      let actionHtml = "";
      if (isCurrent) {
        actionHtml = `
          <span class="tag tag-jade" style="font-size:11px;">使用中</span>
          <button class="btn btn-danger-ghost btn-sm" data-acc-action="logout" data-acc-id="${escapeHtml(acc.id)}" type="button" style="padding:3px 8px;font-size:11.5px;">ログアウト</button>`;
      } else if (acc.sessionToken) {
        actionHtml = `
          <button class="btn btn-primary btn-sm" data-acc-action="switch" data-acc-id="${escapeHtml(acc.id)}" type="button" style="padding:4px 10px;font-size:12px;">切替</button>
          <button class="icon-btn" data-acc-action="remove" data-acc-id="${escapeHtml(acc.id)}" type="button" title="この端末の一覧から外す" style="width:26px;height:26px;font-size:12px;">✕</button>`;
      } else {
        actionHtml = `
          <button class="btn btn-secondary btn-sm" data-acc-action="relogin" data-acc-id="${escapeHtml(acc.id)}" type="button" style="padding:4px 10px;font-size:12px;">再ログイン</button>
          <button class="icon-btn" data-acc-action="remove" data-acc-id="${escapeHtml(acc.id)}" type="button" title="この端末の一覧から外す" style="width:26px;height:26px;font-size:12px;">✕</button>`;
      }

      return `
        <div class="saved-account-row ${isCurrent ? "is-active" : ""}">
          <div class="saved-account-main">
            ${avatarHtml}
            <div class="saved-account-meta">
              <div class="saved-account-name">${escapeHtml(acc.name || acc.email || "アカウント")}</div>
              <div class="saved-account-sub">${escapeHtml(subText)}</div>
            </div>
          </div>
          <div class="saved-account-actions">${actionHtml}</div>
        </div>`;
    })
    .join("");

  listEl.querySelectorAll("[data-acc-action]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const act = btn.dataset.accAction;
      const aid = btn.dataset.accId || "";
      if (act === "logout") {
        await performLogout();
      } else if (act === "switch") {
        await switchSavedAccount(aid, btn);
      } else if (act === "relogin") {
        const found = loadSavedAccounts().find((x) => x.id === aid);
        if (found) await reloginSavedAccount(found);
      } else if (act === "remove") {
        removeSavedAccount(aid);
        renderSavedAccountsList();
        showToast("アカウント一覧から外しました");
      }
    });
  });
}

async function switchSavedAccount(accountId, triggerBtn = null) {
  const acc = loadSavedAccounts().find((a) => a.id === accountId);
  if (!acc) return;
  if (!acc.sessionToken) {
    await reloginSavedAccount(acc);
    return;
  }
  if (triggerBtn) {
    triggerBtn.disabled = true;
    triggerBtn.textContent = "切替中…";
  }
  try {
    saveWorkspaceDraft();
    const res = await api("/api/auth/switch", {
      method: "POST",
      body: JSON.stringify({ targetSessionToken: acc.sessionToken }),
    });
    applyAuthenticatedPayload(res);
    $("authModal")?.classList.add("hidden");
    showToast(`「${res.user?.name || acc.name}」に切り替えました！`);
  } catch (err) {
    clearSavedAccountToken(accountId);
    renderSavedAccountsList();
    showToast("ログイン期限が切れていたため再認証へ進みます");
    await reloginSavedAccount(acc);
  } finally {
    if (triggerBtn) {
      triggerBtn.disabled = false;
      triggerBtn.textContent = "切替";
    }
  }
}

async function reloginSavedAccount(acc) {
  if (!acc) return;
  if (acc.provider === "quick") {
    if ($("quickLoginDetails")) $("quickLoginDetails").open = true;
    if ($("quickLoginId")) $("quickLoginId").value = acc.email || acc.name || "";
    setTimeout(() => $("quickLoginPassword")?.focus(), 50);
    return;
  }
  await startGoogleRedirectLogin({ loginHint: acc.email || "" });
}

async function performLogout() {
  const currentId = state.auth?.user ? getAccountIdFromUser(state.auth.user) : "";
  await api("/api/auth/logout", { method: "POST" }).catch(() => {});
  try {
    window.google?.accounts?.id?.disableAutoSelect?.();
  } catch {}
  if (currentId) clearSavedAccountToken(currentId);
  saveBrowserPrefs({ sessionToken: "" });
  state.activeGroupId = "";
  saveWorkspaceDraft({ activeGroupId: "" });
  state.auth = { loggedIn: false, user: null, googleClientId: getEffectiveGoogleClientId() };
  const boot = await api("/api/bootstrap");
  state.data = boot.data;
  renderAll();
  showToast("ログアウトしました（一覧からいつでも再ログイン・切替できます）");
}

function renderAuthStatus() {
  const loggedIn = Boolean(state.auth?.loggedIn && state.auth?.user);
  const user = state.auth?.user || {};

  if ($("authHeaderLabel")) {
    $("authHeaderLabel").textContent = loggedIn
      ? String(user.name || user.email || "ログイン中").slice(0, 10)
      : "未ログイン";
  }
  $("btnOpenAuthModal")?.classList.toggle("is-active", loggedIn);

  if ($("authOriginExample")) {
    $("authOriginExample").textContent = location.origin;
  }
  if ($("authRedirectUriExample")) {
    $("authRedirectUriExample").textContent = `${location.origin}/api/auth/google/callback`;
  }

  const cid = getEffectiveGoogleClientId();
  if ($("inputGoogleClientId") && !$("inputGoogleClientId").value && cid) {
    $("inputGoogleClientId").value = cid;
  }

  if ($("quickLoginDetails")) {
    $("quickLoginDetails").open = !loggedIn;
  }

  renderSavedAccountsList();
  renderGoogleSignInButton();
}

async function handleQuickLoginSubmit() {
  const loginId = ($("quickLoginId")?.value || "").trim();
  const password = $("quickLoginPassword")?.value || "";
  const errBox = $("quickLoginError");
  const btn = $("btnQuickLogin");
  if (errBox) errBox.classList.add("hidden");

  if (loginId.length < 2) {
    shakeField($("quickLoginId"));
    if (errBox) {
      errBox.textContent = "ID（またはメールアドレス）を2文字以上で入力してください。";
      errBox.classList.remove("hidden");
    }
    return;
  }
  if (password.length < 4) {
    shakeField($("quickLoginPassword"));
    if (errBox) {
      errBox.textContent = "パスワードは4文字以上で入力してください。";
      errBox.classList.remove("hidden");
    }
    return;
  }

  btn.disabled = true;
  btn.textContent = "ログイン中...";
  try {
    const res = await api("/api/auth/quick", {
      method: "POST",
      body: JSON.stringify({
        loginId,
        password,
        anonOwnerToken: getOwnerToken(),
      }),
    });
    $("quickLoginPassword").value = "";
    applyAuthenticatedPayload(res);
    $("authModal")?.classList.add("hidden");
    showToast(
      res.isNewUser
        ? `アカウント「${res.user?.name}」を作成してログインしました！`
        : `「${res.user?.name}」でログインしました！`
    );
  } catch (err) {
    if (errBox) {
      errBox.textContent = err.message;
      errBox.classList.remove("hidden");
    } else {
      alert(err.message);
    }
  } finally {
    btn.disabled = false;
    btn.textContent = "ログインする（初回はそのまま自動登録）";
  }
}

function showGoogleLoginError(rawReason = "") {
  const errBox = $("googleLoginErrorBox");
  if (!errBox) return;
  const reason = String(rawReason || "");
  let msg = reason || "Googleログインを完了できませんでした。";
  if (/origin_mismatch|redirect_uri_mismatch/i.test(reason)) {
    msg = `Google Cloud Console の「承認済みのリダイレクト URI」に「${window.location.origin}/api/auth/google/callback」が未登録です。下の「Google Cloud 認証URLの確認」からURIをコピーして1回登録すると、全Googleアカウント一覧からログインできるようになります。`;
    if ($("googleSetupDetails")) $("googleSetupDetails").open = true;
  }
  errBox.textContent = msg;
  errBox.classList.remove("hidden");
}

async function startGoogleRedirectLogin({ loginHint = "", buttonEl = null } = {}) {
  const cid = getEffectiveGoogleClientId();
  if (!cid) {
    showGoogleLoginError("下の「Google Client ID変更」に xxxx.apps.googleusercontent.com を入力してください。");
    return;
  }
  $("googleLoginErrorBox")?.classList.add("hidden");
  if (buttonEl) {
    buttonEl.disabled = true;
    buttonEl.textContent = "Googleのアカウント選択画面へ移動中…";
  }
  try {
    try {
      saveCurrentEditorToDraftItem();
    } catch {}
    saveWorkspaceDraft();
    try {
      if (typeof saveSafetySnapshotBeforeUpdate === "function") {
        saveSafetySnapshotBeforeUpdate();
      }
    } catch {}

    const isEmbedded = window.self !== window.top;
    const res = await api("/api/auth/google/start", {
      method: "POST",
      body: JSON.stringify({
        googleClientId: cid,
        anonOwnerToken: getOwnerToken(),
        loginHint,
        mode: isEmbedded ? "tab" : "redirect",
      }),
    });

    if (!res?.authorizeUrl) {
      throw new Error("Google認証URLの生成に失敗しました。");
    }

    if (isEmbedded) {
      window.open(res.authorizeUrl, "_blank", "noopener");
      if (buttonEl) {
        buttonEl.disabled = false;
        buttonEl.textContent = "別タブでGoogleアカウント選択を開きました";
      }
      return;
    }

    // ポップアップを使わず同一ウィンドウでGoogle公式の「アカウントの選択（全ログイン中アカウント一覧）」へ遷移
    window.location.assign(res.authorizeUrl);
  } catch (err) {
    showGoogleLoginError(err?.message || "Google認証の開始に失敗しました。");
    if (buttonEl) {
      buttonEl.disabled = false;
      renderGoogleSignInButton(true);
    }
  }
}

function renderGoogleSignInButton(force = false) {
  const container = $("googleSignInBtnContainer");
  if (!container) return;
  const cid = getEffectiveGoogleClientId();
  const loggedIn = Boolean(state.auth?.loggedIn && state.auth?.user);
  const renderKey = `${cid}__${loggedIn ? "in" : "out"}`;

  if (!cid) {
    container.dataset.renderedCid = "";
    container.innerHTML = `<div class="sub-note" style="padding:8px 10px;background:var(--surface-subtle);border-radius:8px;border:1px dashed var(--border-strong);">下の「Google Client ID変更」に <code>xxxx.apps.googleusercontent.com</code> を保存すると、ここにGoogleアカウント選択ボタンが表示されます。</div>`;
    return;
  }
  if (!force && container.dataset.renderedCid === renderKey) return;
  container.dataset.renderedCid = renderKey;
  container.innerHTML = "";

  const btn = document.createElement("button");
  btn.id = "btnGoogleSelectAccountLogin";
  btn.type = "button";
  btn.className = "btn-google-redirect";
  btn.innerHTML = `
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true" style="flex-shrink:0;">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
    </svg>
    <span>${loggedIn ? "別のGoogleアカウントを表示して切替・追加" : "Googleアカウント一覧を表示してログイン"}</span>
  `;
  btn.addEventListener("click", () => startGoogleRedirectLogin({ buttonEl: btn }));
  container.appendChild(btn);
}

async function handleGoogleAuthPayload(authPayload) {
  const errBox = $("googleLoginErrorBox");
  if (errBox) errBox.classList.add("hidden");
  try {
    const cid = getEffectiveGoogleClientId();
    const res = await api("/api/auth/google", {
      method: "POST",
      body: JSON.stringify({
        ...authPayload,
        googleClientId: cid,
        anonOwnerToken: getOwnerToken(),
      }),
    });
    applyAuthenticatedPayload(res, cid);
    $("authModal")?.classList.add("hidden");
    showToast(`${res.user?.name || "Googleアカウント"} で安全ログインしました`);
  } catch (err) {
    showGoogleLoginError(err.message);
  }
}

async function handleGoogleCredentialResponse(response) {
  return handleGoogleAuthPayload({ idToken: response.credential });
}

function getCharXConnection(charId) {
  return (state.data?.xConnections || []).find((x) => x.characterId === charId) || null;
}

function renderCharXOAuthStatus(char) {
  const row = $("charXOAuthBadgeRow");
  const disBtn = $("btnDisconnectCharXOAuth");
  if (!row) return;
  if (!char?.id) {
    row.innerHTML = `<span class="sub-note">キャラクターを一度保存してから連携できます。</span>`;
    disBtn?.classList.add("hidden");
    return;
  }
  const conn = getCharXConnection(char.id);
  if (conn) {
    row.innerHTML = `<span class="tag tag-jade">OAuth連携済: ${escapeHtml(conn.xUsername || conn.xName || "𝕏アカウント")}</span>`;
    disBtn?.classList.remove("hidden");
  } else {
    row.innerHTML = `<span class="tag">未連携（0円の「確認して𝕏画面を開く」モードで動作中）</span>`;
    disBtn?.classList.add("hidden");
  }
}

function toggleXSplit(forceState) {
  state.xSplitOpen = typeof forceState === "boolean" ? forceState : !state.xSplitOpen;
  $("appSplitShell")?.classList.toggle("split-open", state.xSplitOpen);
  $("xLeftDock")?.classList.toggle("hidden", !state.xSplitOpen);
  if ($("btnToggleXSplit")) {
    $("btnToggleXSplit").classList.toggle("is-active", state.xSplitOpen);
    $("btnToggleXSplit").dataset.tip = state.xSplitOpen
      ? "左のXデッキを閉じる"
      : "左側にXプレビュー＆連携デッキを並べる";
  }
  renderXLeftDock();
}

function renderXLeftDock() {
  const dock = $("xLeftDock");
  if (!dock) return;
  const char = getActiveCharacter();
  if (!char) return;
  const bg = sealColorFor(char.id);
  const conn = getCharXConnection(char.id);
  const cleanSelfHandle = String(char.handle || "").replace(/^@+/, "");

  $("xDockAvatar").textContent = sealInitial(char.name);
  $("xDockAvatar").style.background = bg;
  $("xDockCharName").textContent = char.name;
  $("xDockCharHandle").textContent = char.handle || "ID未設定";
  $("xDockConnBadge").textContent = conn
    ? `OAuth連携済 (${conn.xUsername || "API可"})`
    : "確認送信モード(0円)";
  $("xDockConnBadge").className = `tag ${conn ? "tag-jade" : ""}`;

  if ($("xDockProfileLink")) {
    $("xDockProfileLink").href = cleanSelfHandle ? `https://x.com/${cleanSelfHandle}` : "https://x.com/home";
  }

  // Chromeサイドパネル接続表示 & アカウント誤爆チェック
  $("sidePanelConnectedView")?.classList.toggle("hidden", !state.sidePanelConnected);
  $("sidePanelGuideView")?.classList.toggle("hidden", state.sidePanelConnected);
  $("btnGrabLiveQuotePost")?.classList.toggle("hidden", !state.sidePanelConnected);
  if (state.sidePanelConnected) {
    $("liveXTabHandle").textContent = state.liveXTabHandle || "x.com表示中";
    const warn = $("liveXMatchWarning");
    if (
      state.liveXTabHandle &&
      cleanSelfHandle &&
      state.liveXTabHandle.replace(/^@+/, "").toLowerCase() !== cleanSelfHandle.toLowerCase()
    ) {
      warn.textContent = `誤爆注意：左の𝕏は ${state.liveXTabHandle} でログイン中ですが、右は ${char.handle} が選択されています！`;
      warn.classList.remove("hidden");
    } else {
      warn.classList.add("hidden");
    }
  }

  // スマホ実寸プレビュー更新
  $("xDockTweetAvatar").textContent = sealInitial(char.name);
  $("xDockTweetAvatar").style.background = bg;
  $("xDockTweetName").textContent = char.name;
  $("xDockTweetHandle").textContent = `${char.handle || "@your_account"} · 今`;

  const rawBody = ($("mainEditor")?.value || $("postDraft")?.value || "").trim();
  $("xDockTweetBody").textContent =
    rawBody || "右のエディタで文章を作成・編集すると、スマホの𝕏タイムラインでの見え方がここにリアルタイム表示されます。";
  $("xDockCharCounter").textContent = `${rawBody.length}字`;
  $("xDockFoldNotice")?.classList.toggle("hidden", rawBody.length <= 140);

  const firstImg = Object.values(state.generatedImageMap || {})[0];
  if (firstImg?.imageUrl) {
    $("xDockTweetImage").src = firstImg.imageUrl;
    $("xDockTweetImageWrap")?.classList.remove("hidden");
  } else {
    $("xDockTweetImageWrap")?.classList.add("hidden");
  }
}

function popoutSideBySideWindows() {
  const sw = window.screen?.availWidth || 1440;
  const sh = window.screen?.availHeight || 900;
  const leftW = Math.max(480, Math.floor(sw * 0.48));
  window.open(
    "https://x.com/home",
    "honjin_x_left_window",
    `width=${leftW},height=${sh},left=0,top=0,noopener=no`
  );
  showToast("左半分に𝕏ウィンドウを開きました。右側に執筆本陣を並べて使えます");
}

function findLocalCrossContacts(handle) {
  const clean = String(handle || "").replace(/^@+/, "").toLowerCase();
  if (!clean) return [];
  return (state.data?.dmLeads || []).filter(
    (l) => String(l.handle || "").replace(/^@+/, "").toLowerCase() === clean
  );
}

function syncQuoteModalUi() {
  const ctx = state.pendingSendContext;
  if (!ctx || ctx.kind !== "quote") return;
  const parsed = parseClientXStatusUrl($("sendConfirmQuoteUrl")?.value || "");
  const char = getActiveCharacter();
  const conn = char ? getCharXConnection(char.id) : null;
  const hintEl = $("sendConfirmQuoteHint");
  const profileLink = $("sendConfirmOpenTargetProfile");
  const targetHandle = parsed?.handle || ctx.recipientHandle || "";
  const cleanTarget = targetHandle.replace(/^@+/, "");

  if (parsed) {
    ctx.quoteUrl = parsed.canonicalUrl;
    ctx.quoteTweetId = parsed.tweetId;
    if ($("quoteSourceUrl") && !$("quoteSourceUrl").value.trim()) {
      $("quoteSourceUrl").value = parsed.canonicalUrl;
      saveWorkspaceDraft();
    }
    if (hintEl) {
      hintEl.style.color = "var(--jade)";
      hintEl.style.fontWeight = "700";
      hintEl.textContent = `${parsed.canonicalUrl} を引用した状態で𝕏の投稿画面を開きます（最終のポストボタンは自分で押します）`;
    }
    if (profileLink) profileLink.classList.add("hidden");
    if ($("btnExecuteSafeIntent")) {
      $("btnExecuteSafeIntent").textContent = "確認OK：相手のポストを引用した状態で𝕏投稿画面を開く（0円・最終ボタンは自分で押す）";
    }
    if ($("btnExecuteXOAuthPost")) {
      $("btnExecuteXOAuthPost").textContent = "確認OK：連携済み X OAuth API で今すぐ引用リポストする";
      $("btnExecuteXOAuthPost").classList.toggle("hidden", !conn);
    }
  } else {
    ctx.quoteUrl = "";
    ctx.quoteTweetId = "";
    if (hintEl) {
      hintEl.style.color = "var(--accent)";
      hintEl.style.fontWeight = "700";
      hintEl.textContent =
        "引用元ポストのURLが未入力です。このまま開くと通常のポストになるため、上の欄に相手のポストURL（https://x.com/.../status/...）を貼り付けてください。";
    }
    if (profileLink) {
      if (cleanTarget) {
        profileLink.href = `https://x.com/${encodeURIComponent(cleanTarget)}`;
        profileLink.textContent = `@${cleanTarget} の𝕏を開いてポストURLをコピー `;
        profileLink.classList.remove("hidden");
      } else {
        profileLink.classList.add("hidden");
      }
    }
    if ($("btnExecuteSafeIntent")) {
      $("btnExecuteSafeIntent").textContent = "確認OK：本文をコピーして𝕏の送信画面にセットする（URL未入力のため通常ポスト）";
    }
    if ($("btnExecuteXOAuthPost")) {
      $("btnExecuteXOAuthPost").classList.add("hidden");
    }
  }
}

function openSendConfirmModal({ kind = "post", text = "", recipientHandle = "", quoteUrl = "", leadId = null, messageKey = "" }) {
  const cleanText = String(text || "").trim();
  if (!cleanText) {
    showToast("送信する本文が空です");
    return;
  }
  const char = getActiveCharacter();
  if (!char) return;

  const parsedInit = kind === "quote" ? parseClientXStatusUrl(quoteUrl || "") : null;
  state.pendingSendContext = {
    kind,
    recipientHandle,
    quoteUrl: parsedInit?.canonicalUrl || "",
    quoteTweetId: parsedInit?.tweetId || "",
    leadId,
    messageKey,
  };

  const kindMap = {
    post: "𝕏 ポスト投稿前確認",
    quote: "引用リポスト投稿前確認",
    reply: "公開リプ送信前確認",
    dm: "DM送信前確認",
  };
  $("sendConfirmKindBadge").textContent = kindMap[kind] || "送信前確認";
  $("sendConfirmSender").textContent = `${char.name} (${char.handle || "ID未設定"})`;

  const recRow = $("sendConfirmRecipientRow");
  if (recipientHandle) {
    recRow.classList.remove("hidden");
    $("sendConfirmRecipient").textContent = recipientHandle.startsWith("@") ? recipientHandle : `@${recipientHandle}`;
  } else {
    recRow.classList.add("hidden");
  }

  // 左画面アカウント照合
  const liveBadge = $("sendConfirmLiveAccountBadge");
  if (state.sidePanelConnected && state.liveXTabHandle) {
    const match =
      !char.handle ||
      state.liveXTabHandle.replace(/^@+/, "").toLowerCase() === char.handle.replace(/^@+/, "").toLowerCase();
    liveBadge.textContent = match
      ? `左𝕏ログイン一致 (${state.liveXTabHandle})`
      : `左𝕏は別垢 (${state.liveXTabHandle})！要切替`;
    liveBadge.className = `tag ${match ? "tag-jade" : "tag-accent"}`;
  } else {
    liveBadge.textContent = "𝕏画面で送信元アカウントを確認してください";
    liveBadge.className = "tag";
  }

  // 他アカウント重複接触チェック
  const crossAlert = $("sendConfirmCrossAlert");
  if (recipientHandle) {
    const others = findLocalCrossContacts(recipientHandle).filter((l) => l.senderCharacterId !== char.id);
    if (others.length) {
      crossAlert.textContent = `複数垢重複アラート：この相手（${recipientHandle}）には別キャラ「${others.map((o) => `${o.senderCharacterName}(${DM_STATUS_META[o.status]?.label || o.status})`).join(" / ")}」のカルテが存在します！同時営業になっていないか確認してください。`;
      crossAlert.classList.remove("hidden");
    } else {
      crossAlert.classList.add("hidden");
    }
  } else {
    crossAlert.classList.add("hidden");
  }

  // 投稿前・安全＆AI臭 1秒スコアリング診断 ＋ 同一相手への同日2回リプ警告
  if (typeof autoCaptureManualEditRevision === "function" && (kind === "post" || kind === "quote")) {
    autoCaptureManualEditRevision(cleanText).catch(() => {});
  }
  const sameDayBadge = $("sendConfirmSameDayBadge");
  if (sameDayBadge) {
    if (recipientHandle && typeof getTodayReplyCountForHandle === "function") {
      const sentToday = getTodayReplyCountForHandle(recipientHandle);
      if (sentToday >= 2) {
        sameDayBadge.className = "tag tag-accent";
        sameDayBadge.textContent = `⛔ 本日すでに${sentToday}回送信済（SOP同日2回上限！）`;
        sameDayBadge.classList.remove("hidden");
      } else if (sentToday === 1) {
        sameDayBadge.className = "tag tag-amber";
        sameDayBadge.textContent = "本日1回送信済（あと1回まで）";
        sameDayBadge.classList.remove("hidden");
      } else {
        sameDayBadge.classList.add("hidden");
      }
    } else {
      sameDayBadge.classList.add("hidden");
    }
  }

  const safetyBox = $("sendConfirmSafetyBox");
  const evalRes =
    typeof evaluateClientPostSafety === "function"
      ? evaluateClientPostSafety(cleanText, { character: char, kind })
      : null;
  if (evalRes && evalRes.issues.length > 0) {
    safetyBox.className = evalRes.level === "red" ? "alert-box alert-error" : "alert-box alert-warn";
    safetyBox.style.background = "";
    safetyBox.style.borderColor = "";
    safetyBox.textContent = `【投稿前チェック ${evalRes.score}点】\n` + evalRes.issues.map((i) => `・${i.label}`).join("\n");
    safetyBox.classList.remove("hidden");
  } else {
    safetyBox.className = "alert-box";
    safetyBox.style.background = "var(--jade-soft)";
    safetyBox.style.borderColor = "var(--jade-border)";
    safetyBox.textContent = `🟢 安全・高フック診断クリア（${evalRes ? evalRes.score : 100}点 / 送信元キャラの色と宛先を目視確認してください）`;
    safetyBox.classList.remove("hidden");
  }

  $("sendConfirmText").value = cleanText;
  const confirmRem = 140 - cleanText.length;
  $("sendConfirmCharCount").textContent =
    (kind === "post" || kind === "quote") && confirmRem < 10
      ? `（${cleanText.length}字 / 残り${confirmRem}字）`
      : `（${cleanText.length}字）`;
  $("sendConfirmCharCount").classList.toggle("char-near-limit", (kind === "post" || kind === "quote") && confirmRem < 10);

  const conn = getCharXConnection(char.id);
  const quoteBox = $("sendConfirmQuoteBox");
  if (kind === "quote") {
    quoteBox?.classList.remove("hidden");
    if ($("sendConfirmQuoteUrl")) {
      $("sendConfirmQuoteUrl").value = parsedInit?.canonicalUrl || String(quoteUrl || "").trim();
    }
    syncQuoteModalUi();
  } else {
    quoteBox?.classList.add("hidden");
    if ($("btnExecuteSafeIntent")) {
      $("btnExecuteSafeIntent").textContent = "確認OK：本文をコピーして𝕏の送信画面にセットする（0円・最終ボタンは自分で押す）";
    }
    if ($("btnExecuteXOAuthPost")) {
      $("btnExecuteXOAuthPost").textContent = "確認OK：連携済み X OAuth API で今すぐ直接投稿する";
      $("btnExecuteXOAuthPost").classList.toggle("hidden", !(conn && (kind === "post" || kind === "reply")));
    }
  }

  $("sendConfirmModal").classList.remove("hidden");
}

async function recordLeadContactIfNeeded(ctx, finalText) {
  if (!ctx?.leadId) return;
  const char = getActiveCharacter();
  const nextStatus = ctx.kind === "reply" ? "replied_public" : "dm_sent";
  try {
    const res = await api(`/api/dm/leads/${ctx.leadId}`, {
      method: "PUT",
      body: JSON.stringify({
        status: nextStatus,
        messages: ctx.messageKey ? { [ctx.messageKey]: finalText } : undefined,
        contactEntry: {
          action: nextStatus,
          senderCharacterId: char?.id || "",
          senderCharacterName: char?.name || "",
          senderHandle: char?.handle || "",
          note: finalText.slice(0, 80),
        },
      }),
    });
    if (Array.isArray(res.dmLeads)) state.data.dmLeads = res.dmLeads;
    renderDmView();
    renderNavBadges();
  } catch {
    // non-fatal
  }
}

async function executeSafeXIntent() {
  const ctx = state.pendingSendContext;
  if (!ctx) return;
  const finalText = $("sendConfirmText").value.trim();
  if (!finalText) return;

  let composeText = finalText;
  let isDirectQuote = false;
  if (ctx.kind === "quote") {
    const parsedQuote = parseClientXStatusUrl($("sendConfirmQuoteUrl")?.value || ctx.quoteUrl || "");
    if (parsedQuote?.canonicalUrl) {
      isDirectQuote = true;
      const alreadyHasUrl = finalText.includes(parsedQuote.tweetId);
      composeText = alreadyHasUrl ? finalText.trimEnd() : `${finalText.trimEnd()}\n${parsedQuote.canonicalUrl}`;
    }
  }

  await navigator.clipboard.writeText(composeText).catch(() => {});

  if (state.sidePanelConnected && window.parent !== window) {
    window.parent.postMessage(
      {
        type: "HONJIN_EXT_INJECT_TEXT",
        kind: ctx.kind === "dm" ? "dm" : "post",
        text: composeText,
        recipientHandle: ctx.recipientHandle || "",
      },
      "*"
    );
    await recordLeadContactIfNeeded(ctx, finalText);
    $("sendConfirmModal").classList.add("hidden");
    showToast("左の𝕏画面へ本文をセット＆コピーしました（最終送信ボタンはご自身で押してください）");
    return;
  }

  if (ctx.kind === "dm" && ctx.recipientHandle) {
    const clean = ctx.recipientHandle.replace(/^@+/, "");
    window.open(`https://x.com/${encodeURIComponent(clean)}`, "_blank", "noopener");
    await recordLeadContactIfNeeded(ctx, finalText);
    $("sendConfirmModal").classList.add("hidden");
    showToast(`@${clean} のプロフィールを開きました（DM本文はコピー済みなので封筒アイコン→⌘Vで貼れます）`);
    return;
  }

  const intentUrl = `https://x.com/intent/post?text=${encodeURIComponent(composeText)}`;
  window.open(intentUrl, "_blank", "noopener");
  await recordLeadContactIfNeeded(ctx, finalText);
  $("sendConfirmModal").classList.add("hidden");
  showToast(
    isDirectQuote
      ? "相手のポストを引用した状態で𝕏画面を開きました（最終のポストボタンをご自身で押してください）"
      : "𝕏の投稿確認画面を開きました（最終のポストボタンをご自身で押してください）"
  );
}

async function executeDirectXOAuthPost() {
  const ctx = state.pendingSendContext;
  const char = getActiveCharacter();
  if (!ctx || !char) return;
  const finalText = $("sendConfirmText").value.trim();
  if (!finalText) return;

  const btn = $("btnExecuteXOAuthPost");
  btn.disabled = true;
  btn.textContent = "𝕏 APIで送信中...";
  try {
    const res = await api("/api/x/post", {
      method: "POST",
      body: JSON.stringify({
        characterId: char.id,
        text: finalText,
        quoteTweetId: ctx.kind === "quote" ? ctx.quoteTweetId || "" : "",
        humanConfirmed: true,
      }),
    });
    await recordLeadContactIfNeeded(ctx, finalText);
    $("sendConfirmModal").classList.add("hidden");
    showToast(`${res.xUsername || char.name} から投稿しました！`);
    if (res.url) window.open(res.url, "_blank", "noopener");
  } catch (err) {
    alert(err.message);
  } finally {
    btn.disabled = false;
    btn.textContent =
      ctx.kind === "quote"
        ? "確認OK：連携済み X OAuth API で今すぐ引用リポストする"
        : "確認OK：連携済み X OAuth API で今すぐ直接投稿する";
  }
}

/* ===== DM営業・アカウント解剖 CRM ===== */
function renderDmView() {
  const char = getActiveCharacter();
  if (!char || !$("dmSenderLabel")) return;

  const bg = sealColorFor(char.id);
  $("dmSenderAvatar").textContent = sealInitial(char.name);
  $("dmSenderAvatar").style.background = bg;
  $("dmSenderLabel").textContent = `${char.name} (${char.handle || "ID未設定"})`;

  const goalInput = $("dmCampaignGoal");
  if (goalInput && (!goalInput.dataset.charSynced || goalInput.dataset.charSynced !== char.id)) {
    goalInput.value = char.dmOfferGoal || "";
    goalInput.dataset.charSynced = char.id;
  }

  const allLeads = state.data?.dmLeads || [];
  const q = ($("dmSearchInput")?.value || "").trim().toLowerCase();
  const onlyCurChar = Boolean($("chkDmCurrentChar")?.checked);

  const filtered = allLeads.filter((l) => {
    if (state.dmStatusFilter !== "all" && l.status !== state.dmStatusFilter) return false;
    if (onlyCurChar && l.senderCharacterId !== char.id) return false;
    if (q) {
      const hay = [
        l.handle,
        l.displayName,
        l.personaSummary,
        ...(l.strengths || []),
        ...(l.weaknesses || []),
        ...(l.buyingTriggers || []),
        l.memo,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const listEl = $("dmLeadList");
  const detailEl = $("dmLeadDetail");
  if (!listEl || !detailEl) return;

  if (!filtered.length) {
    listEl.innerHTML = `<div style="padding:18px;" class="sub-note">まだ営業カルテがありません。上の入力欄に相手の <code>@ID</code> を入れるか、Chrome横並びで「左のX画面から20件読取」を押すとここに蓄積されます。</div>`;
    detailEl.innerHTML = `<div class="sub-note" style="padding:18px;">左の一覧から相手を選ぶと、直近20ポスト分析・購買トリガー抽出と「DM誘導リプ／界隈勧誘／本命営業／切り返し／成約クロージング」の5段階DMが表示されます。</div>`;
    return;
  }

  if (!state.dmActiveLeadId || !filtered.some((l) => l.id === state.dmActiveLeadId)) {
    state.dmActiveLeadId = filtered[0].id;
  }

  listEl.innerHTML = filtered
    .map((l) => {
      const active = l.id === state.dmActiveLeadId ? "previewing" : "";
      const st = DM_STATUS_META[l.status] || DM_STATUS_META.uncontacted;
      const crossCount = findLocalCrossContacts(l.handle).length;
      const rank = ["S", "A", "B"].includes(l.priorityRank) ? l.priorityRank : "A";
      const postCnt = Array.isArray(l.rawProfile?.recentPosts) ? l.rawProfile.recentPosts.length : 0;
      return `
      <div class="fl-row ${active}" data-lead-id="${escapeHtml(l.id)}">
        <span class="dm-rank-badge dm-rank-${rank}">${rank}</span>
        <div class="fl-main">
          <div class="fl-text">${escapeHtml(l.handle)} ${l.displayName ? `・ ${escapeHtml(l.displayName)}` : ""}</div>
          <div class="fl-sub">
            <span class="tag ${st.cls}">${escapeHtml(st.label)}</span>
            ${postCnt ? `<span class="tag">${postCnt}件分析</span>` : ""}
            <span>担当: ${escapeHtml(l.senderCharacterName || "未設定")}</span>
            ${crossCount > 1 ? `<span class="tag tag-accent">複数垢記録(${crossCount})</span>` : ""}
          </div>
        </div>
      </div>`;
    })
    .join("");

  listEl.querySelectorAll(".fl-row[data-lead-id]").forEach((row) => {
    row.addEventListener("click", () => {
      state.dmActiveLeadId = row.dataset.leadId;
      renderDmView();
    });
  });

  const activeLead = filtered.find((l) => l.id === state.dmActiveLeadId) || filtered[0];
  renderDmLeadDetail(activeLead, detailEl);
}

function renderDmLeadDetail(lead, detailEl) {
  const cleanHandle = String(lead.handle || "").replace(/^@+/, "");
  const crossContacts = findLocalCrossContacts(lead.handle).filter((x) => x.id !== lead.id);
  const rank = ["S", "A", "B"].includes(lead.priorityRank) ? lead.priorityRank : "A";
  const curTabMeta = DM_MSG_TABS.find((t) => t.key === state.dmActiveMsgTab) || DM_MSG_TABS[1];
  const curMsgText = lead.messages?.[curTabMeta.key] || "";
  const recentPosts = Array.isArray(lead.rawProfile?.recentPosts) ? lead.rawProfile.recentPosts : [];
  const buyingTriggers = Array.isArray(lead.buyingTriggers) ? lead.buyingTriggers.filter(Boolean) : [];
  const topHookPosts = Array.isArray(lead.topHookPosts) ? lead.topHookPosts.filter((hp) => hp?.postRef || hp?.whyUse) : [];

  const statusOptions = Object.entries(DM_STATUS_META)
    .map(
      ([k, v]) => `<option value="${k}" ${lead.status === k ? "selected" : ""}>ステータス：${escapeHtml(v.label)}</option>`
    )
    .join("");

  detailEl.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;margin-bottom:8px;">
      <div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="dm-rank-badge dm-rank-${rank}">${rank}</span>
          <a href="https://x.com/${encodeURIComponent(cleanHandle)}" target="_blank" rel="noopener noreferrer" style="font-size:17px;font-weight:900;color:var(--text-primary);text-decoration:underline;">
            ${escapeHtml(lead.handle)} ${lead.displayName ? `（${escapeHtml(lead.displayName)}）` : ""}
          </a>
          <span class="tag">担当：${escapeHtml(lead.senderCharacterName || "")}</span>
          ${lead.fetchSource ? `<span class="tag">${escapeHtml(lead.fetchSource)}</span>` : ""}
          ${recentPosts.length ? `<span class="tag tag-jade">直近${recentPosts.length}ポスト取得済</span>` : ""}
        </div>
        <div class="sub-note" style="margin-top:4px;">${escapeHtml(lead.personaSummary || "")}</div>
        ${lead.priorityReason ? `<div class="sub-note" style="color:var(--accent);font-weight:700;margin-top:2px;">判定理由：${escapeHtml(lead.priorityReason)}</div>` : ""}
      </div>
      <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
        <select id="dmDetailStatusSelect" style="width:auto;padding:5px 10px;font-size:12.5px;font-weight:700;">
          ${statusOptions}
        </select>
        <button id="btnReanalyzeDmLead" class="btn-ico sm" type="button" data-tip="直近20ポストを再取得してDMを再設計" aria-label="再分析">${ico("refresh", 14)}</button>
        <button id="btnDeleteDmLead" class="btn-ico sm danger" type="button" data-tip="この営業カルテを削除" aria-label="削除">${ico("trash", 14)}</button>
      </div>
    </div>

    ${
      crossContacts.length
        ? `<div class="alert-box alert-warn" style="margin-bottom:10px;font-size:12px;">
            他アカウントでの分析・接触記録があります：${crossContacts
              .map((c) => `${escapeHtml(c.senderCharacterName)}（${escapeHtml(DM_STATUS_META[c.status]?.label || c.status)}）`)
              .join(" ／ ")}
          </div>`
        : ""
    }

    <div class="dm-carte-grid">
      <div class="dm-carte-box">
        <strong style="color:var(--jade);display:inline-flex;align-items:center;gap:5px;">${ico("check", 14)}相手の強み・褒める具体ポイント</strong>
        <ul>
          ${(lead.strengths || []).map((s) => `<li>${escapeHtml(s)}</li>`).join("") || "<li>データなし</li>"}
        </ul>
      </div>
      <div class="dm-carte-box">
        <strong style="color:var(--accent);display:inline-flex;align-items:center;gap:5px;">${ico("target", 14)}弱み・営業の刺し口（ボトルネック）</strong>
        <ul>
          ${(lead.weaknesses || []).map((w) => `<li>${escapeHtml(w)}</li>`).join("") || "<li>データなし</li>"}
        </ul>
      </div>
    </div>

    ${
      buyingTriggers.length || topHookPosts.length
        ? `<div class="dm-triggers-box">
            ${
              buyingTriggers.length
                ? `<div style="margin-bottom:${topHookPosts.length ? "8px" : "0"};">
                    <strong style="color:var(--accent);display:inline-flex;align-items:center;gap:5px;font-size:12.5px;">${ico("bolt", 14)}直近20ポストから特定した購買・返信トリガー</strong>
                    <ul style="margin:5px 0 0;padding-left:18px;font-size:12.5px;line-height:1.6;">
                      ${buyingTriggers.map((bt) => `<li>${escapeHtml(bt)}</li>`).join("")}
                    </ul>
                  </div>`
                : ""
            }
            ${
              topHookPosts.length
                ? `<div>
                    <strong style="color:var(--jade);display:inline-flex;align-items:center;gap:5px;font-size:12.5px;">${ico("message", 14)}会話の入り口に最適な投稿フック</strong>
                    <ul style="margin:5px 0 0;padding-left:18px;font-size:12.5px;line-height:1.6;">
                      ${topHookPosts
                        .map(
                          (hp) =>
                            `<li><strong>${escapeHtml(hp.postRef || "")}</strong>${hp.whyUse ? ` — ${escapeHtml(hp.whyUse)}` : ""}</li>`
                        )
                        .join("")}
                    </ul>
                  </div>`
                : ""
            }
          </div>`
        : ""
    }

    <div class="dm-carte-box" style="margin-bottom:12px;">
      <div><strong>一番効く切り口：</strong> ${escapeHtml(lead.bestAngle || "")}</div>
      ${lead.recommendedStep ? `<div style="margin-top:4px;"><strong>推奨ステップ：</strong> ${escapeHtml(lead.recommendedStep)}</div>` : ""}
    </div>

    ${
      recentPosts.length
        ? `<details class="dm-posts-drawer">
            <summary>
              <span style="display:inline-flex;align-items:center;gap:6px;">
                ${ico("fileText", 14)} 取得した直近ポスト一覧（${recentPosts.length}件）— クリックで展開・引用RPへ転用
              </span>
            </summary>
            <div class="dm-posts-scroll">
              ${recentPosts
                .map((p, idx) => {
                  const pText = typeof p === "string" ? p : String(p?.text || "").trim();
                  const pDate = typeof p === "object" && p?.date ? String(p.date) : "";
                  const pCtx = typeof p === "object" && p?.engagementOrContext ? String(p.engagementOrContext) : "";
                  const pUrl = typeof p === "object" && p?.url ? String(p.url) : "";
                  return `
                  <div class="dm-post-row">
                    <div class="dm-post-meta">
                      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                        <span class="tag">#${idx + 1}</span>
                        ${pDate ? `<span>${escapeHtml(pDate.slice(0, 16))}</span>` : ""}
                        ${pCtx ? `<span class="sub-note">${escapeHtml(pCtx.slice(0, 60))}</span>` : ""}
                        ${pUrl ? `<a href="${escapeHtml(pUrl)}" target="_blank" rel="noopener noreferrer" class="sub-note" style="text-decoration:underline;">元投稿を開く</a>` : ""}
                      </div>
                      <div style="display:flex;align-items:center;gap:5px;">
                        <button class="btn btn-secondary btn-sm btn-quote-from-dm-post" data-pidx="${idx}" type="button" style="padding:3px 8px;font-size:11.5px;">
                          ${ico("quote", 12)} 引用作成へ
                        </button>
                        <button class="btn-ico sm btn-copy-dm-post" data-pidx="${idx}" type="button" data-tip="この投稿本文をコピー" aria-label="投稿コピー">${ico("copy", 12)}</button>
                      </div>
                    </div>
                    <div class="dm-post-body">${escapeHtml(pText)}</div>
                  </div>`;
                })
                .join("")}
            </div>
          </details>`
        : ""
    }

    <div class="dm-msg-tabs">
      ${DM_MSG_TABS.map(
        (t) => `
        <button class="filter-pill ${t.key === curTabMeta.key ? "active" : ""}" data-msgkey="${t.key}" type="button">
          ${escapeHtml(t.label)}
        </button>`
      ).join("")}
    </div>

    <textarea id="dmMessageEditor" class="std-input" rows="6" style="font-size:14px;line-height:1.68;margin-bottom:8px;">${escapeHtml(curMsgText)}</textarea>

    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
      <div style="display:flex;gap:6px;align-items:center;">
        <button id="btnSaveDmMessageEdit" class="btn btn-secondary btn-sm" type="button">${ico("check", 14)} 保存</button>
        <button id="btnCopyDmMessage" class="btn-ico sm" type="button" data-tip="本文をコピー" aria-label="本文コピー">${ico("copy", 14)}</button>
      </div>
      <button id="btnLaunchDmSafeSend" class="btn btn-primary" type="button">
        ${curTabMeta.kind === "reply" ? `${ico("message", 14)} 確認して公開リプへ` : `${ico("send", 14)} 確認してDM画面へ`}
      </button>
    </div>

    <div class="field">
      <label for="dmLeadMemoInput">商談・返信メモ（自動保存）</label>
      <input id="dmLeadMemoInput" type="text" value="${escapeHtml(lead.memo || "")}" placeholder="例：固定ポストのnote導線について返信あり・金曜Zoom予定" />
    </div>

    ${
      Array.isArray(lead.contactHistory) && lead.contactHistory.length
        ? `<div style="margin-top:10px;font-size:12px;color:var(--text-muted);">
            <strong>接触履歴：</strong>
            ${lead.contactHistory
              .slice(0, 5)
              .map(
                (h) =>
                  `<div>・${new Date(h.at).toLocaleString("ja-JP")} [${escapeHtml(h.senderCharacterName)}] ${escapeHtml(DM_STATUS_META[h.action]?.label || h.action)} — ${escapeHtml(h.note || "")}</div>`
              )
              .join("")}
          </div>`
        : ""
    }
  `;

  detailEl.querySelectorAll("[data-msgkey]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.dmActiveMsgTab = btn.dataset.msgkey;
      renderDmLeadDetail(lead, detailEl);
    });
  });

  detailEl.querySelectorAll(".btn-copy-dm-post").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const p = recentPosts[Number(btn.dataset.pidx)];
      const pText = typeof p === "string" ? p : String(p?.text || "").trim();
      if (!pText) return;
      await navigator.clipboard.writeText(pText);
      showToast("投稿本文をコピーしました");
    });
  });

  detailEl.querySelectorAll(".btn-quote-from-dm-post").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = recentPosts[Number(btn.dataset.pidx)];
      const pText = typeof p === "string" ? p : String(p?.text || "").trim();
      const pUrl = typeof p === "object" && p?.url ? String(p.url) : "";
      switchMainView("studio");
      switchMode("quote");
      if ($("quoteSourceUrl")) $("quoteSourceUrl").value = pUrl;
      if ($("quoteManualDetails")) $("quoteManualDetails").open = true;
      if ($("quoteSourceHandle")) $("quoteSourceHandle").value = lead.handle || "";
      if ($("quoteSourcePost")) $("quoteSourcePost").value = pText;
      saveWorkspaceDraft();
      showToast(`${lead.handle} の投稿を引用作成にセットしました`);
    });
  });

  $("dmDetailStatusSelect")?.addEventListener("change", async (e) => {
    const res = await api(`/api/dm/leads/${lead.id}`, {
      method: "PUT",
      body: JSON.stringify({ status: e.target.value }),
    });
    state.data.dmLeads = res.dmLeads;
    renderDmView();
    showToast("ステータスを更新しました");
  });

  $("btnReanalyzeDmLead")?.addEventListener("click", async () => {
    const reBtn = $("btnReanalyzeDmLead");
    const statusEl = $("dmAnalyzeStatus");
    if (reBtn) reBtn.disabled = true;
    if (statusEl) statusEl.textContent = `${lead.handle} の直近20ポストを再取得してDMを再設計中...`;
    try {
      const res = await runSingleDmAnalysis({
        targetHandle: lead.handle,
        scrapedProfile: null,
        manualNotes: ($("dmManualNotes")?.value || "").trim(),
      });
      state.data.dmLeads = res.dmLeads;
      state.dmActiveLeadId = res.lead?.id || lead.id;
      renderDmView();
      if (statusEl) statusEl.textContent = `${lead.handle} の最新投稿から営業カルテを更新しました`;
      showToast(`${lead.handle} を最新投稿で再分析しました`);
    } catch (err) {
      if ($("dmErrorBox")) {
        $("dmErrorBox").textContent = err.message;
        $("dmErrorBox").classList.remove("hidden");
      }
      if (statusEl) statusEl.textContent = "";
    } finally {
      if (reBtn) reBtn.disabled = false;
    }
  });

  $("btnDeleteDmLead")?.addEventListener("click", async () => {
    if (!confirm(`${lead.handle} の営業カルテを削除しますか？`)) return;
    const res = await api(`/api/dm/leads/${lead.id}`, { method: "DELETE" });
    state.data.dmLeads = res.dmLeads;
    state.dmActiveLeadId = null;
    renderDmView();
    renderNavBadges();
    showToast("削除しました");
  });

  $("btnSaveDmMessageEdit")?.addEventListener("click", async () => {
    const edited = $("dmMessageEditor").value.trim();
    const res = await api(`/api/dm/leads/${lead.id}`, {
      method: "PUT",
      body: JSON.stringify({ messages: { [curTabMeta.key]: edited } }),
    });
    state.data.dmLeads = res.dmLeads;
    renderDmView();
    showToast("編集した文面を保存しました");
  });

  $("btnCopyDmMessage")?.addEventListener("click", async () => {
    const edited = $("dmMessageEditor").value.trim();
    await navigator.clipboard.writeText(edited);
    showToast("文面をコピーしました");
  });

  $("btnLaunchDmSafeSend")?.addEventListener("click", () => {
    const edited = $("dmMessageEditor").value.trim();
    openSendConfirmModal({
      kind: curTabMeta.kind,
      text: edited,
      recipientHandle: lead.handle,
      leadId: lead.id,
      messageKey: curTabMeta.key,
    });
  });

  $("dmLeadMemoInput")?.addEventListener("change", async (e) => {
    const res = await api(`/api/dm/leads/${lead.id}`, {
      method: "PUT",
      body: JSON.stringify({ memo: e.target.value }),
    });
    state.data.dmLeads = res.dmLeads;
    showToast("メモを保存しました");
  });
}

async function runSingleDmAnalysis({ targetHandle, scrapedProfile = null, manualNotes = "" }) {
  const char = getActiveCharacter();
  const prefs = loadBrowserPrefs();
  const postLimit = Number($("dmPostLimitSelect")?.value) || 20;
  return api("/api/dm/analyze", {
    method: "POST",
    body: JSON.stringify({
      characterId: char?.id || "",
      targetHandle,
      postLimit,
      campaignGoal: $("dmCampaignGoal")?.value || char?.dmOfferGoal || "",
      approachType: $("dmApproachType")?.value || "auto",
      antiLevel: $("dmAntiLevel")?.value || "off",
      antiCustomNote: ($("dmAntiCustomNote")?.value || "").trim(),
      scrapedProfile,
      manualNotes,
      geminiModel: prefs.geminiModel || state.config?.geminiModel || "gemini-2.5-pro",
    }),
  });
}

async function handleAnalyzeDmTargets(scrapedProfile = null) {
  const rawInput = ($("dmTargetInput")?.value || "").trim();
  const manualNotes = ($("dmManualNotes")?.value || "").trim();
  const targets = scrapedProfile
    ? [scrapedProfile.handle || rawInput || "画面読取アカウント"]
    : rawInput
        .split(/[,\n、\s]+/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 10);

  if (!targets.length && !manualNotes) {
    $("dmErrorBox").textContent = "分析したい相手の @アカウントID（またはXのURL）を入力するか、左のX画面読み取りボタンを押してください。";
    $("dmErrorBox").classList.remove("hidden");
    return;
  }

  $("dmErrorBox").classList.add("hidden");
  const btn = $("btnAnalyzeDmTarget");
  const statusEl = $("dmAnalyzeStatus");
  btn.disabled = true;

  const listToRun = targets.length ? targets : ["手動貼付アカウント"];
  try {
    let lastLead = null;
    for (let i = 0; i < listToRun.length; i += 1) {
      const t = listToRun[i];
      statusEl.textContent = `(${i + 1}/${listToRun.length}) ${t} を解剖＆DM作成中...`;
      const res = await runSingleDmAnalysis({
        targetHandle: t === "手動貼付アカウント" ? "" : t,
        scrapedProfile: i === 0 ? scrapedProfile : null,
        manualNotes,
      });
      state.data.dmLeads = res.dmLeads;
      lastLead = res.lead;
      state.dmActiveLeadId = res.lead?.id || state.dmActiveLeadId;
      renderDmView();
      renderNavBadges();
    }
    statusEl.textContent = `${listToRun.length}件の営業カルテ＆DM作成が完了しました`;
    if (lastLead) showToast(`${lastLead.handle} の営業カルテを作成しました`);
  } catch (err) {
    $("dmErrorBox").textContent = err.message;
    $("dmErrorBox").classList.remove("hidden");
    statusEl.textContent = "";
  } finally {
    btn.disabled = false;
  }
}

function bindAllInOneUpgradeEvents() {
  // PWA Service Worker & Install Prompt
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    state.deferredPwaPrompt = e;
    $("btnInstallPwa")?.classList.remove("hidden");
  });
  $("btnInstallPwa")?.addEventListener("click", async () => {
    if (!state.deferredPwaPrompt) return;
    state.deferredPwaPrompt.prompt();
    await state.deferredPwaPrompt.userChoice.catch(() => {});
    state.deferredPwaPrompt = null;
    $("btnInstallPwa")?.classList.add("hidden");
  });

  // 左X分割画面トグル & ウィンドウ横並び
  $("btnToggleXSplit")?.addEventListener("click", () => toggleXSplit());
  $("btnCloseXSplit")?.addEventListener("click", () => toggleXSplit(false));
  $("btnOpenSidePanelGuide")?.addEventListener("click", () => $("authModal")?.classList.remove("hidden"));
  $("btnPopoutSideBySide")?.addEventListener("click", popoutSideBySideWindows);
  $("btnModalSideBySide")?.addEventListener("click", popoutSideBySideWindows);

  // かんたん3秒ログイン & Google認証モーダル
  $("btnOpenAuthModal")?.addEventListener("click", () => {
    renderAuthStatus();
    $("authModal")?.classList.remove("hidden");
  });
  $("btnQuickLogin")?.addEventListener("click", handleQuickLoginSubmit);
  ["quickLoginId", "quickLoginPassword"].forEach((id) => {
    $(id)?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleQuickLoginSubmit();
      }
    });
  });
  $("btnSaveGoogleClientId")?.addEventListener("click", async () => {
    const cid = ($("inputGoogleClientId")?.value || "").trim();
    saveBrowserPrefs({ googleClientId: cid });
    if (!state.config?.publicByokOnly && cid) {
      await api("/api/settings", { method: "POST", body: JSON.stringify({ googleClientId: cid }) }).catch(() => {});
    }
    $("googleSignInBtnContainer").dataset.renderedCid = "";
    renderAuthStatus();
    showToast("Google Client IDを保存しました。上のボタンからログインできます");
  });
  $("btnCopyAuthOrigin")?.addEventListener("click", async () => {
    await navigator.clipboard.writeText(window.location.origin);
    showToast("生成元URLをコピーしました");
  });
  $("btnCopyAuthRedirectUri")?.addEventListener("click", async () => {
    await navigator.clipboard.writeText(`${window.location.origin}/api/auth/google/callback`);
    showToast("承認済みのリダイレクト URI をコピーしました");
  });
  $("btnClearSavedAccounts")?.addEventListener("click", () => {
    const loggedIn = Boolean(state.auth?.loggedIn && state.auth?.user);
    const currentId = loggedIn ? getAccountIdFromUser(state.auth.user) : "";
    saveSavedAccountsList(currentId ? loadSavedAccounts().filter((a) => a.id === currentId) : []);
    renderSavedAccountsList();
    showToast("他の保存アカウントを一覧からクリアしました");
  });
  $("btnLogoutGoogle")?.addEventListener("click", performLogout);

  // 送信前安全確認モーダル起動
  const openStudioSendConfirm = (text) => {
    if (isCurrentStudioQuote()) {
      const qCtx = resolveActiveQuoteContext();
      openSendConfirmModal({
        kind: "quote",
        text,
        recipientHandle: qCtx.handle,
        quoteUrl: qCtx.url,
      });
    } else {
      openSendConfirmModal({ kind: "post", text });
    }
  };
  $("btnStudioPostToX")?.addEventListener("click", () => {
    openStudioSendConfirm($("mainEditor").value);
  });
  $("btnDockPostToX")?.addEventListener("click", () => {
    openStudioSendConfirm($("mainEditor").value || $("postDraft").value);
  });
  $("sendConfirmText")?.addEventListener("input", (e) => {
    $("sendConfirmCharCount").textContent = `（${e.target.value.length}字）`;
  });
  $("sendConfirmQuoteUrl")?.addEventListener("input", syncQuoteModalUi);
  $("btnExecuteSafeIntent")?.addEventListener("click", executeSafeXIntent);
  $("btnExecuteXOAuthPost")?.addEventListener("click", executeDirectXOAuthPost);

  // 左Xドックからの引用作成・DM分析ショートカット
  $("btnXDockToQuote")?.addEventListener("click", () => {
    const val = ($("xDockTargetInput")?.value || "").trim();
    switchMainView("studio");
    switchMode("quote");
    const parsed = parseClientXStatusUrl(val);
    if (parsed) {
      fetchAndPopulateQuoteFromUrl(parsed.canonicalUrl, { overwriteHandle: true });
    } else if (val) {
      const clean = val.replace(/^@+/, "").trim();
      if (clean && $("quoteSourceHandle")) {
        $("quoteSourceHandle").value = `@${clean}`;
      }
      $("quoteSourcePost")?.focus();
    } else {
      $("quoteSourceUrl")?.focus();
    }
    saveWorkspaceDraft();
  });
  $("btnXDockToDm")?.addEventListener("click", () => {
    const val = ($("xDockTargetInput")?.value || "").trim();
    switchMainView("dm");
    if (val) {
      $("dmTargetInput").value = val;
      handleAnalyzeDmTargets();
    }
  });

  // キャラ別の X OAuth 2.0 PKCE 連携
  $("btnConnectCharXOAuth")?.addEventListener("click", async () => {
    const charId = $("charId").value;
    const clientId = ($("charXClientId")?.value || "").trim();
    const clientSecret = ($("charXClientSecret")?.value || "").trim();
    if (!charId) return alert("先にキャラクターを保存してください。");
    if (!clientId) return alert("X Developer Portal の Client ID を入力してください。");
    saveBrowserPrefs({ xClientId: clientId });
    try {
      const res = await api("/api/x/oauth/start", {
        method: "POST",
        body: JSON.stringify({ characterId: charId, clientId, clientSecret }),
      });
      window.open(res.authorizeUrl, "honjin_x_oauth_popup", "width=580,height=720");
    } catch (err) {
      alert(err.message);
    }
  });
  $("btnDisconnectCharXOAuth")?.addEventListener("click", async () => {
    const charId = $("charId").value;
    if (!charId) return;
    const res = await api(`/api/x/connections/${charId}`, { method: "DELETE" });
    state.data.xConnections = res.xConnections || [];
    renderCharXOAuthStatus(state.data.characters.find((c) => c.id === charId));
    renderXLeftDock();
    showToast("𝕏 OAuth連携を解除しました");
  });

  // DM営業タブイベント
  $("dmPostLimitSelect")?.addEventListener("change", (e) => {
    const n = Number(e.target.value) || 20;
    const analyzeBtn = $("btnAnalyzeDmTarget");
    if (analyzeBtn) {
      analyzeBtn.innerHTML = `${ico("search", 15)} 直近${n}ポストから解剖＆DM作成`;
    }
  });
  $("btnAnalyzeDmTarget")?.addEventListener("click", () => handleAnalyzeDmTargets(null));
  const requestSidePanelScrape = () => {
    if (window.parent !== window) {
      window.parent.postMessage({ type: "HONJIN_EXT_REQUEST_SCRAPE" }, "*");
    } else {
      $("authModal")?.classList.remove("hidden");
      showToast("Chromeサイドパネル拡張から開くと左の𝕏画面を0円で1クリック読み取りできます");
    }
  };
  $("btnScrapeFromSidePanel")?.addEventListener("click", requestSidePanelScrape);
  $("btnDockGrabXProfile")?.addEventListener("click", requestSidePanelScrape);
  $("btnDockInjectXText")?.addEventListener("click", () => {
    const txt = $("mainEditor").value || $("postDraft").value;
    if (isCurrentStudioQuote()) {
      const qCtx = resolveActiveQuoteContext();
      openSendConfirmModal({ kind: "quote", text: txt, recipientHandle: qCtx.handle, quoteUrl: qCtx.url });
    } else {
      openSendConfirmModal({ kind: "post", text: txt });
    }
  });

  $("dmStatusFilter")?.querySelectorAll(".filter-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      $("dmStatusFilter").querySelectorAll(".filter-pill").forEach((p) => p.classList.toggle("active", p === pill));
      state.dmStatusFilter = pill.dataset.dmstatus;
      renderDmView();
    });
  });
  $("dmSearchInput")?.addEventListener("input", renderDmView);
  $("chkDmCurrentChar")?.addEventListener("change", renderDmView);

  // Chromeサイドパネル拡張 & X OAuth ポップアップからの postMessage 受信（厳密オリジン検証）
  window.addEventListener("message", async (event) => {
    const origin = String(event.origin || "");
    const isExtOrigin = origin.startsWith("chrome-extension://");
    const isSelfOrigin = origin === window.location.origin;
    const msg = event.data || {};
    if (msg.type === "HONJIN_EXT_STATUS") {
      if (!isExtOrigin) return;
      state.sidePanelConnected = true;
      state.liveXTabHandle = msg.loggedInHandle || "";
      state.liveXTabUrl = msg.currentUrl || "";
      renderXLeftDock();
    } else if (msg.type === "HONJIN_EXT_SCRAPED_QUOTE_POST") {
      if (!isExtOrigin) return;
      if (!msg.ok) {
        showToast(msg.error || "左の𝕏画面から引用元ポストを取得できませんでした");
        return;
      }
      switchMainView("studio");
      switchMode("quote");
      if (msg.url && $("quoteSourceUrl")) {
        const parsed = parseClientXStatusUrl(msg.url);
        $("quoteSourceUrl").value = parsed?.canonicalUrl || msg.url;
      }
      if (msg.handle && $("quoteSourceHandle")) {
        $("quoteSourceHandle").value = msg.handle;
      }
      if (msg.text && $("quoteSourcePost")) {
        $("quoteSourcePost").value = msg.text;
      }
      if ($("quoteUrlFetchStatus")) {
        $("quoteUrlFetchStatus").textContent = "左の𝕏画面から引用元URL・@ID・本文を取り込みました";
      }
      saveWorkspaceDraft();
      showToast("左の𝕏画面から引用元ポストを取得しました");
    } else if (msg.type === "HONJIN_EXT_SCRAPED_PROFILE" && msg.profile) {
      if (!isExtOrigin) return;
      state.sidePanelConnected = true;
      if (msg.profile.loggedInHandle) state.liveXTabHandle = msg.profile.loggedInHandle;
      switchMainView("dm");
      if (msg.profile.handle) $("dmTargetInput").value = msg.profile.handle;
      showToast(`左の𝕏画面から ${msg.profile.handle || "アカウント"} を読み取りました！分析を開始します`);
      handleAnalyzeDmTargets(msg.profile);
    } else if (msg.type === "HONJIN_EXT_SCRAPED_REPLY_FEED") {
      if (!isExtOrigin) return;
      if (!msg.ok || !Array.isArray(msg.items) || !msg.items.length) {
        showToast(msg.error || "左の𝕏画面からリプ対象ポストを取得できませんでした");
        return;
      }
      switchMainView("reply");
      mergeDiscoveredReplyQueueItems(msg.items, "左𝕏画面(0円)");
      showToast(`左の𝕏画面から ${msg.items.length}件のリプ候補を取り込みました`);
    } else if (msg.type === "HONJIN_EXT_INJECT_RESULT") {
      if (!isExtOrigin) return;
      if (!msg.ok && msg.error) {
        showToast(msg.error);
      }
    } else if (msg.type === "HONJIN_X_OAUTH_SUCCESS") {
      if (!isSelfOrigin) return;
      const boot = await api("/api/bootstrap");
      state.data = boot.data;
      renderCharXOAuthStatus(state.data.characters.find((c) => c.id === state.editingCharId));
      renderXLeftDock();
      showToast(`${msg.xUsername || "𝕏アカウント"} のOAuth連携が完了しました！`);
    }
  });

  if (window.parent !== window) {
    window.parent.postMessage({ type: "HONJIN_EXT_PING" }, "*");
  }
}

/* ============================================================================
 * グループ閉域ナレッジ蓄積・引用元アカウント・日次コックピット・Muse連携
 * ============================================================================ */
function getActiveGroup() {
  const groups = state.data?.groups || [];
  if (!state.activeGroupId) return null;
  return groups.find((g) => g.id === state.activeGroupId) || null;
}

function renderHeaderGroupBadge() {
  const activeGroup = getActiveGroup();
  if ($("headerGroupLabel")) {
    $("headerGroupLabel").textContent = activeGroup ? activeGroup.name : "個人";
  }
  const gIcon = $("headerGroupIcon");
  if (gIcon) {
    gIcon.dataset.ico = activeGroup ? "users" : "lock";
    gIcon.dataset.icoRendered = "";
    hydrateUiIcons($("btnHeaderGroupSwitch") || document);
  }
  if ($("cockpitGroupBadge")) {
    $("cockpitGroupBadge").textContent = activeGroup ? `蓄積先: ${activeGroup.name}` : "個人モード";
  }
  if ($("cockpitAssetsBadge")) {
    $("cockpitAssetsBadge").textContent = `蓄積資産 ${(state.data?.knowledgeAssets || []).length}件`;
  }
}

function renderDailyCockpit() {
  const ds = state.data?.dailySummary;
  if (!ds) return;
  if ($("cockpitDateLabel")) $("cockpitDateLabel").textContent = ds.dateKey || "";
  if ($("cockpitPostCount")) $("cockpitPostCount").textContent = `${ds.posts?.count || 0} / ${ds.posts?.target || 3}`;
  if ($("cockpitQuoteCount")) $("cockpitQuoteCount").textContent = `${ds.quotes?.count || 0} / ${ds.quotes?.target || 3}`;
  if ($("cockpitArticleCount")) {
    $("cockpitArticleCount").textContent = `${ds.articles?.count || 0} / ${ds.articles?.target || 1}`;
  }
  $("btnCockpitPost")?.classList.toggle("done", (ds.posts?.count || 0) >= (ds.posts?.target || 3));
  $("btnCockpitQuote")?.classList.toggle("done", (ds.quotes?.count || 0) >= (ds.quotes?.target || 3));
  $("btnCockpitArticle")?.classList.toggle("done", (ds.articles?.count || 0) >= (ds.articles?.target || 1));

  const m = ds.muse || {};
  const mMorning = Number(m.morning || 0);
  const mNoon = Number(m.noon || 0);
  const mNight = Number(m.night || 0);
  const mTotal = mMorning + mNoon + mNight;
  if ($("cockpitMuseMorning")) $("cockpitMuseMorning").textContent = String(mMorning);
  if ($("cockpitMuseNoon")) $("cockpitMuseNoon").textContent = String(mNoon);
  if ($("cockpitMuseNight")) $("cockpitMuseNight").textContent = String(mNight);
  document.querySelectorAll(".muse-slot-btn[data-muse-slot]").forEach((btn) => {
    const slot = btn.dataset.museSlot;
    btn.classList.toggle("done", (Number(m[slot]) || 0) >= 30);
  });

  if ($("navReplyBadge")) $("navReplyBadge").textContent = String(mTotal);
  if ($("mNavReplyBadge")) {
    $("mNavReplyBadge").textContent = String(mTotal);
    $("mNavReplyBadge").classList.toggle("is-zero", mTotal <= 0);
  }
  renderReplyMuseView();
}

function renderReplyMuseView() {
  const m = state.data?.dailySummary?.muse || { morning: 0, noon: 0, night: 0 };
  const mMorning = Number(m.morning || 0);
  const mNoon = Number(m.noon || 0);
  const mNight = Number(m.night || 0);
  const mTotal = mMorning + mNoon + mNight;
  const pct = Math.min(100, Math.round((mTotal / 90) * 100));

  if ($("replyMuseTotalText")) $("replyMuseTotalText").textContent = `${mTotal} / 90件（${pct}%）`;
  if ($("replyMuseProgressFill")) $("replyMuseProgressFill").style.width = `${pct}%`;
  if ($("replySlotMorningVal")) $("replySlotMorningVal").textContent = `${mMorning} / 30`;
  if ($("replySlotNoonVal")) $("replySlotNoonVal").textContent = `${mNoon} / 30`;
  if ($("replySlotNightVal")) $("replySlotNightVal").textContent = `${mNight} / 30`;

  document.querySelectorAll(".reply-slot-box[data-slot-box]").forEach((box) => {
    const k = box.dataset.slotBox;
    const val = k === "morning" ? mMorning : k === "noon" ? mNoon : mNight;
    box.classList.toggle("is-done", val >= 30);
  });

  const char = getActiveCharacter();
  if ($("replyActiveCharBadge")) {
    $("replyActiveCharBadge").textContent = char ? `${char.name}${char.handle ? ` (${char.handle})` : ""}` : "キャラ未選択";
  }
  const grp = getActiveGroup();
  if ($("replyMuseGroupTag")) {
    $("replyMuseGroupTag").textContent = grp ? `グループ連携: ${grp.name}` : "個人モード";
  }
  if ($("museExportPreview")) {
    $("museExportPreview").value = buildClientMuseExportText();
  }
  renderReplyQueuePanel();
}

const REPLY_WATCH_STORAGE_KEY = "honjin_reply_watch_cfg_v1";
const REPLY_SENT_IDS_KEY = "honjin_reply_sent_tweet_ids_v1";

function loadReplyWatchCfg() {
  try {
    return JSON.parse(localStorage.getItem(REPLY_WATCH_STORAGE_KEY) || "{}") || {};
  } catch {
    return {};
  }
}

function saveReplyWatchCfg(patch = {}) {
  const next = { ...loadReplyWatchCfg(), ...patch };
  try {
    localStorage.setItem(REPLY_WATCH_STORAGE_KEY, JSON.stringify(next));
  } catch {}
  return next;
}

function loadSentReplyTweetIds() {
  try {
    const arr = JSON.parse(localStorage.getItem(REPLY_SENT_IDS_KEY) || "[]");
    return new Set(Array.isArray(arr) ? arr.map(String) : []);
  } catch {
    return new Set();
  }
}

const REPLY_SENT_LOG_KEY = "honjin_reply_pace_log_v1";

function loadReplyPaceEvents() {
  try {
    const raw = JSON.parse(localStorage.getItem(REPLY_SENT_LOG_KEY) || "[]");
    const cutoff = Date.now() - 36 * 3600 * 1000;
    return Array.isArray(raw) ? raw.filter((e) => e && Number(e.ts) > cutoff) : [];
  } catch {
    return [];
  }
}

function getTodayReplyCountForHandle(handle = "") {
  const norm = String(handle || "").trim().replace(/^@+/, "").toLowerCase();
  if (!norm) return 0;
  const todayKey = getTodayJstKeyClient();
  return loadReplyPaceEvents().filter((e) => e.dateKey === todayKey && e.handle === norm).length;
}

function recordSentReplyTweetId(tweetId = "", handle = "") {
  const clean = String(tweetId || "").trim();
  if (clean) {
    const set = loadSentReplyTweetIds();
    set.add(clean);
    try {
      localStorage.setItem(REPLY_SENT_IDS_KEY, JSON.stringify([...set].slice(-500)));
    } catch {}
  }
  const normHandle = String(handle || "").trim().replace(/^@+/, "").toLowerCase();
  const events = loadReplyPaceEvents();
  events.push({
    ts: Date.now(),
    dateKey: getTodayJstKeyClient(),
    tweetId: clean,
    handle: normHandle,
  });
  try {
    localStorage.setItem(REPLY_SENT_LOG_KEY, JSON.stringify(events.slice(-300)));
  } catch {}
  if (typeof renderReplyPaceMakerBar === "function") {
    renderReplyPaceMakerBar();
  }
}

function renderReplyPaceMakerBar() {
  const bar = $("replyPaceMakerBar");
  const summaryEl = $("replyPaceSummaryText");
  const elapsedEl = $("replyLastSentElapsed");
  if (!bar || !summaryEl) return;

  const events = loadReplyPaceEvents();
  const now = Date.now();
  const lastHourCount = events.filter((e) => now - Number(e.ts) <= 3600 * 1000).length;
  const lastEvent = events[events.length - 1] || null;

  bar.classList.remove("pace-safe", "pace-warn", "pace-danger");
  if (lastHourCount >= 15) {
    bar.classList.add("pace-danger");
    summaryEl.textContent = `🔴 送信ペース警告：直近60分で ${lastHourCount}件送信（制限リスク大！少し時間を空けて分散してください）`;
  } else if (lastHourCount >= 9) {
    bar.classList.add("pace-warn");
    summaryEl.textContent = `🟡 送信ペース注意：直近60分で ${lastHourCount}件送信（1〜2分ずつ間隔を空けると安全です）`;
  } else {
    bar.classList.add("pace-safe");
    summaryEl.textContent = `🟢 送信ペース：安全圏（直近60分 ${lastHourCount}件 ／ 推奨: 7:00-22:00に分散送信）`;
  }

  if (elapsedEl) {
    if (lastEvent) {
      const diffMin = Math.max(0, Math.floor((now - Number(lastEvent.ts)) / 60000));
      elapsedEl.textContent =
        diffMin === 0 ? "最終リプ送信：1分以内 ／ 同日2回上限ガード稼働中" : `最終リプ送信：${diffMin}分前 ／ 同日2回上限ガード稼働中`;
    } else {
      elapsedEl.textContent = "SOP保護：同一相手への同日2回超えリプを自動警告";
    }
  }
}

function mergeDiscoveredReplyQueueItems(rawItems = [], sourceLabel = "") {
  if (!Array.isArray(state.replyQueue)) state.replyQueue = [];
  const sentSet = loadSentReplyTweetIds();
  const existingKeys = new Set(state.replyQueue.map((q) => q.tweetId || q.id));
  let added = 0;

  for (const it of rawItems || []) {
    if (!it || !it.text) continue;
    const tid = String(it.tweetId || "").trim();
    if (tid && (sentSet.has(tid) || existingKeys.has(tid))) continue;
    const id = String(it.id || (tid ? `rc_${tid}` : `rc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`));
    if (existingKeys.has(id)) continue;
    existingKeys.add(tid || id);
    state.replyQueue.push({
      id,
      tweetId: tid,
      handle: String(it.handle || "").trim(),
      authorName: String(it.authorName || "").trim(),
      url: String(it.url || "").trim(),
      text: String(it.text || "").trim(),
      dateOrContext: String(it.dateOrContext || sourceLabel || "").trim(),
      replyText: "",
      altReplyText: "",
      activeVariant: "main",
      reason: "",
      safetyLevel: "green",
      safetyNote: "",
      checked: true,
      status: "pending", // pending | ready | sending | sent | failed
      sentUrl: "",
      errorMsg: "",
    });
    added += 1;
  }
  renderReplyQueuePanel();
  return added;
}

function renderReplyQueuePanel() {
  const char = getActiveCharacter();
  const conn = char?.id ? getCharXConnection(char.id) : null;
  const statusEl = $("replyDirectSendStatus");
  if (statusEl) {
    if (conn) {
      statusEl.className = "tag tag-jade";
      statusEl.textContent = `✅ 𝕏直接リプ送信OK (${conn.xUsername || char?.handle || "連携済"})`;
    } else {
      statusEl.className = "tag";
      statusEl.textContent = "𝕏 OAuth未連携（𝕏返信画面オープン送信で動作）";
    }
  }

  renderReplyPaceMakerBar();
  const queue = Array.isArray(state.replyQueue) ? state.replyQueue : [];
  const readyChecked = queue.filter((q) => q.checked && q.replyText.trim() && q.status !== "sent").length;
  const sentCount = queue.filter((q) => q.status === "sent").length;
  if ($("replyQueueStatsText")) {
    $("replyQueueStatsText").textContent = `キュー ${queue.length}件（選択中 ${readyChecked}件 ／ 送信済 ${sentCount}件）`;
  }

  const list = $("replyQueueList");
  if (!list) return;
  if (!queue.length) {
    list.innerHTML = `<div class="sub-note" style="padding:16px;text-align:center;border:1px dashed var(--border);border-radius:10px;">
      上の「① 一括収集」または「左の𝕏画面から0円収集」でリプ対象を集めると、ここに送信キューが並びます（送信済み投稿への重複リプは自動で除外されます）。
    </div>`;
    return;
  }

  list.innerHTML = queue
    .map((q, idx) => {
      const isSent = q.status === "sent";
      const isYellow = q.safetyLevel === "yellow";
      const len = (q.replyText || "").length;
      const badge = isSent
        ? `<span class="tag tag-jade">✅ 送信済</span>`
        : q.status === "sending"
          ? `<span class="tag tag-accent">送信中...</span>`
          : isYellow
            ? `<span class="tag" style="background:var(--amber-soft);color:var(--amber);">🟡 要確認</span>`
            : q.replyText
              ? `<span class="tag tag-jade">🟢 送信準備OK</span>`
              : `<span class="tag">未生成</span>`;
      const directBtnHtml = conn && q.tweetId && !isSent
        ? `<button class="btn btn-primary btn-sm btn-rq-direct-send" data-idx="${idx}" type="button">${ico("send", 13)} 直接リプ送信</button>`
        : "";
      const sentLinkHtml = q.sentUrl
        ? `<a class="btn btn-secondary btn-sm" href="${escapeHtml(q.sentUrl)}" target="_blank" rel="noopener noreferrer">送信リプを見る</a>`
        : "";

      const sameDayCount = q.handle ? getTodayReplyCountForHandle(q.handle) : 0;
      if (sameDayCount >= 2 && !isSent && q.checked) {
        q.checked = false;
      }
      const sameDayChip =
        !isSent && sameDayCount >= 2
          ? `<span class="tag tag-accent">⛔ 本日${sameDayCount}回済(SOP上限)</span>`
          : !isSent && sameDayCount === 1
            ? `<span class="tag tag-amber">本日1回済</span>`
            : "";

      return `
        <div class="reply-queue-item ${isSent ? "is-sent" : ""} ${isYellow && !isSent ? "is-yellow" : ""}" style="animation-delay:${Math.min(idx * 35, 280)}ms;">
          <div class="reply-queue-item-head">
            <label style="display:inline-flex;align-items:center;gap:7px;cursor:pointer;margin:0;">
              <input type="checkbox" class="rq-check" data-idx="${idx}" ${q.checked && !isSent ? "checked" : ""} ${isSent ? "disabled" : ""} />
              <strong style="font-size:13px;">${escapeHtml(q.handle || q.authorName || `候補 #${idx + 1}`)}</strong>
              ${sameDayChip}
              ${q.dateOrContext ? `<span class="sub-note" style="font-size:11px;">${escapeHtml(q.dateOrContext)}</span>` : ""}
            </label>
            <div style="display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;">
              ${badge}
              ${q.url ? `<a class="link-quiet-btn" href="${escapeHtml(q.url)}" target="_blank" rel="noopener noreferrer" style="font-size:11.5px;">元ポスト</a>` : ""}
              <button class="btn-ico sm btn-rq-remove" data-idx="${idx}" type="button" data-tip="キューから除外" aria-label="除外">${ico("close", 13)}</button>
            </div>
          </div>
          <div class="reply-queue-source-post">${escapeHtml(q.text)}</div>
          ${q.safetyNote ? `<div class="sub-note" style="color:var(--amber);margin-bottom:6px;font-size:11.5px;">⚠️ ${escapeHtml(q.safetyNote)}</div>` : ""}
          ${q.errorMsg ? `<div class="sub-note" style="color:var(--accent);margin-bottom:6px;font-size:11.5px;">エラー: ${escapeHtml(q.errorMsg)}</div>` : ""}
          <textarea class="std-input reply-queue-edit-area rq-textarea" data-idx="${idx}" ${isSent ? "readonly" : ""} placeholder="「② キュー全件にリプ案を一括作成」を押すとここに自然なリプ案が入ります（手直しも自由）">${escapeHtml(q.replyText || "")}</textarea>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span class="sub-note reply-queue-char-count ${len > 130 ? "is-warn" : ""}" style="font-size:11.5px;">${len} / 140字</span>
              ${q.reason ? `<span class="sub-note" style="font-size:11.5px;">${escapeHtml(q.reason)}</span>` : ""}
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${q.altReplyText && !isSent ? `<button class="btn btn-secondary btn-sm btn-rq-swap" data-idx="${idx}" type="button">別案に切替</button>` : ""}
              ${!isSent ? `<button class="btn btn-secondary btn-sm btn-rq-copy" data-idx="${idx}" type="button">${ico("copy", 12)} コピー</button>` : ""}
              ${!isSent ? `<button class="btn btn-secondary btn-sm btn-rq-open-x" data-idx="${idx}" type="button">${ico("send", 12)} 𝕏返信画面</button>` : ""}
              ${directBtnHtml}
              ${sentLinkHtml}
            </div>
          </div>
        </div>`;
    })
    .join("");

  list.querySelectorAll(".rq-check").forEach((el) => {
    el.addEventListener("change", () => {
      const q = queue[Number(el.dataset.idx)];
      if (q) q.checked = el.checked;
      renderReplyQueuePanel();
    });
  });

  list.querySelectorAll(".rq-textarea").forEach((ta) => {
    ta.addEventListener("input", () => {
      const idx = Number(ta.dataset.idx);
      const q = queue[idx];
      if (!q) return;
      q.replyText = ta.value;
      const counter = ta.parentElement?.querySelector(".reply-queue-char-count");
      if (counter) {
        counter.textContent = `${ta.value.length} / 140字`;
        counter.classList.toggle("is-warn", ta.value.length > 130);
      }
    });
  });

  list.querySelectorAll(".btn-rq-swap").forEach((btn) => {
    btn.addEventListener("click", () => {
      const q = queue[Number(btn.dataset.idx)];
      if (!q || !q.altReplyText) return;
      const prev = q.replyText;
      q.replyText = q.altReplyText;
      q.altReplyText = prev;
      renderReplyQueuePanel();
    });
  });

  list.querySelectorAll(".btn-rq-remove").forEach((btn) => {
    btn.addEventListener("click", () => {
      queue.splice(Number(btn.dataset.idx), 1);
      renderReplyQueuePanel();
    });
  });

  list.querySelectorAll(".btn-rq-copy").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const q = queue[Number(btn.dataset.idx)];
      if (!q?.replyText?.trim()) return showToast("リプ本文が空です");
      await navigator.clipboard.writeText(q.replyText.trim()).catch(() => {});
      showToast("リプ本文をコピーしました");
    });
  });

  list.querySelectorAll(".btn-rq-open-x").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const q = queue[Number(btn.dataset.idx)];
      if (!q?.replyText?.trim()) return showToast("先にリプ案を作成してください");
      await navigator.clipboard.writeText(q.replyText.trim()).catch(() => {});
      const qs = new URLSearchParams({ text: q.replyText.trim() });
      if (q.tweetId) qs.set("in_reply_to", q.tweetId);
      window.open(`https://x.com/intent/tweet?${qs.toString()}`, "_blank", "noopener,noreferrer");
      q.status = "sent";
      q.checked = false;
      recordSentReplyTweetId(q.tweetId, q.handle);
      const slot = inferCurrentJstMuseSlot();
      const cur = Number(state.data?.dailySummary?.muse?.[slot] || 0);
      updateMuseSlotValue(slot, Math.min(30, cur + 1)).catch(() => {});
      renderReplyQueuePanel();
      showToast("𝕏返信画面を開き、送信進捗を +1 記録しました");
    });
  });

  list.querySelectorAll(".btn-rq-direct-send").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const q = queue[Number(btn.dataset.idx)];
      if (!q) return;
      await sendSingleQueueReplyDirect(q, false);
    });
  });
}

async function sendSingleQueueReplyDirect(q, skipConfirm = false) {
  const char = getActiveCharacter();
  const conn = char?.id ? getCharXConnection(char.id) : null;
  if (!conn) {
    showToast("このキャラは𝕏 OAuth未連携です。「𝕏返信画面」ボタンか、設定から𝕏連携してください");
    return false;
  }
  const text = String(q.replyText || "").trim();
  if (!text || !q.tweetId) {
    showToast("リプ本文または返信先の投稿IDが不足しています");
    return false;
  }
  if (!skipConfirm) {
    const todayCnt = q.handle ? getTodayReplyCountForHandle(q.handle) : 0;
    const sopWarn = todayCnt >= 2 ? `\n⚠️【SOP注意】この相手（${q.handle}）には本日すでに${todayCnt}回リプ送信済みです（1人同日2回ルール超過）！\n` : "";
    const ok = confirm(
      `【送信前の最終確認】${sopWarn}\n送信元: ${conn.xUsername || char.name}\n返信先: ${q.handle || q.tweetId}\n\n${text}\n\nこのリプをXへ直接送信してよろしいですか？`
    );
    if (!ok) return false;
  }
  q.status = "sending";
  q.errorMsg = "";
  renderReplyQueuePanel();
  try {
    const res = await api("/api/x/post", {
      method: "POST",
      body: JSON.stringify({
        characterId: char.id,
        text,
        replyToTweetId: q.tweetId,
        humanConfirmed: true,
      }),
    });
    q.status = "sent";
    q.checked = false;
    q.sentUrl = res.url || "";
    recordSentReplyTweetId(q.tweetId, q.handle);
    const slot = inferCurrentJstMuseSlot();
    const cur = Number(state.data?.dailySummary?.muse?.[slot] || 0);
    await updateMuseSlotValue(slot, Math.min(30, cur + 1));
    renderReplyQueuePanel();
    if (!skipConfirm) showToast(`${q.handle || "相手"} へ直接リプを送信しました！(+1記録)`);
    return true;
  } catch (err) {
    q.status = "failed";
    q.errorMsg = err.message || "送信失敗";
    renderReplyQueuePanel();
    if (!skipConfirm) alert(err.message);
    return false;
  }
}

async function updateMuseSlotValue(slot, nextVal) {
  const safeVal = Math.max(0, Math.min(99, Number(nextVal) || 0));
  const patch = {};
  if (slot === "morning") patch.museMorning = safeVal;
  if (slot === "noon") patch.museNoon = safeVal;
  if (slot === "night") patch.museNight = safeVal;
  const res = await api("/api/daily-log", {
    method: "POST",
    body: JSON.stringify(patch),
  });
  if (res.dailyLog) state.data.dailyLog = res.dailyLog;
  if (res.dailySummary) state.data.dailySummary = res.dailySummary;
  state.memberDailyFetchKey = "";
  renderDailyCockpit();
}

function inferCurrentJstMuseSlot() {
  const jstHour = new Date(Date.now() + 9 * 3600 * 1000).getUTCHours();
  if (jstHour < 11) return "morning";
  if (jstHour < 17) return "noon";
  return "night";
}

function renderReplyCandidates(out = {}) {
  const list = $("replyResultsList");
  const banner = $("replyTargetSummaryBanner");
  if (!list) return;
  const replies = Array.isArray(out.replies) ? out.replies : [];
  if (banner) {
    if (out.targetSummary || out.safetyNote) {
      banner.classList.remove("hidden");
      banner.innerHTML = [
        out.targetSummary ? `<strong>拾った核心：</strong>${escapeHtml(out.targetSummary)}` : "",
        out.safetyNote ? `<span style="margin-left:8px;color:var(--amber);">※${escapeHtml(out.safetyNote)}</span>` : "",
        out.model ? `<span class="tag" style="margin-left:8px;">${escapeHtml(out.model)}</span>` : "",
      ]
        .filter(Boolean)
        .join("");
    } else {
      banner.classList.add("hidden");
    }
  }
  if (!replies.length) {
    list.innerHTML = `<div class="sub-note" style="padding:16px;text-align:center;">リプ案が生成されませんでした。もう一度お試しください。</div>`;
    return;
  }

  const tweetId = String(out.tweetId || "").trim();
  list.innerHTML = replies
    .map(
      (r, idx) => `
      <div class="reply-candidate-card" style="animation-delay:${idx * 55}ms;">
        <div class="reply-candidate-head">
          <span class="tag tag-accent">${escapeHtml(r.angleLabel || `案${idx + 1}`)}</span>
          <span class="sub-note" style="font-size:11.5px;">${r.text.length}字</span>
        </div>
        <div class="reply-candidate-body">${escapeHtml(r.text)}</div>
        <div class="reply-candidate-foot">
          <span class="sub-note" style="font-size:11.5px;flex:1;min-width:160px;">${escapeHtml(r.why || "")}</span>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button class="btn btn-secondary btn-sm btn-reply-copy" data-idx="${idx}" type="button">
              ${ico("copy", 13)} コピー
            </button>
            <button class="btn btn-secondary btn-sm btn-reply-open-x" data-idx="${idx}" type="button" data-tip="確認画面としてXの返信欄を開きます">
              ${ico("send", 13)} 𝕏返信を開く
            </button>
            <button class="btn btn-primary btn-sm btn-reply-count-one" data-idx="${idx}" type="button" data-tip="送信完了として今日のMuseカウントを+1">
              ✓ 送信済(+1)
            </button>
          </div>
        </div>
      </div>`
    )
    .join("");

  list.querySelectorAll(".btn-reply-copy").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const r = replies[Number(btn.dataset.idx)];
      if (!r?.text) return;
      await navigator.clipboard.writeText(r.text).catch(() => {});
      const prev = btn.innerHTML;
      btn.innerHTML = `${ico("check", 13)} コピー済`;
      setTimeout(() => {
        btn.innerHTML = prev;
      }, 1100);
      showToast("リプ文をコピーしました");
    });
  });

  list.querySelectorAll(".btn-reply-open-x").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const r = replies[Number(btn.dataset.idx)];
      if (!r?.text) return;
      await navigator.clipboard.writeText(r.text).catch(() => {});
      const qs = new URLSearchParams({ text: r.text });
      if (tweetId) qs.set("in_reply_to", tweetId);
      window.open(`https://x.com/intent/tweet?${qs.toString()}`, "_blank", "noopener,noreferrer");
      showToast("Xの返信確認画面を開きました（本文もコピー済）");
    });
  });

  list.querySelectorAll(".btn-reply-count-one").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const slot = inferCurrentJstMuseSlot();
      const cur = Number(state.data?.dailySummary?.muse?.[slot] || 0);
      btn.disabled = true;
      try {
        await updateMuseSlotValue(slot, Math.min(30, cur + 1));
        const slotJa = slot === "morning" ? "朝" : slot === "noon" ? "昼" : "晩";
        showToast(`${slotJa}枠のリプ進捗を +1 記録しました`);
      } finally {
        btn.disabled = false;
      }
    });
  });
}

function bindReplyMuseEvents() {
  $("btnJumpToReplyMuse")?.addEventListener("click", () => switchMainView("reply"));
  $("btnReplyJumpGroup")?.addEventListener("click", () => switchMainView("group"));
  $("btnReplyOpenCharXAuth")?.addEventListener("click", () => switchMainView("characters"));

  const savedWatch = loadReplyWatchCfg();
  if ($("replyWatchHandlesInput") && savedWatch.handles) {
    $("replyWatchHandlesInput").value = savedWatch.handles;
  }
  if ($("replyWatchKeywordsInput") && savedWatch.keywords) {
    $("replyWatchKeywordsInput").value = savedWatch.keywords;
  }
  $("replyWatchHandlesInput")?.addEventListener("input", (e) => saveReplyWatchCfg({ handles: e.target.value }));
  $("replyWatchKeywordsInput")?.addEventListener("input", (e) => saveReplyWatchCfg({ keywords: e.target.value }));

  $("btnReplyLoadCharWatches")?.addEventListener("click", () => {
    const activeChar = getActiveCharacter();
    const raw = String(activeChar?.watchHandles || "").trim();
    if (!raw) {
      return showToast(`「${activeChar?.name || "このキャラ"}」の固定巡回垢が未登録です（自分のキャラ設定から登録できます）`);
    }
    if ($("replyWatchHandlesInput")) $("replyWatchHandlesInput").value = raw;
    saveReplyWatchCfg({ handles: raw });
    showToast(`${activeChar.name} の固定巡回アカウントを読み込みました`);
  });

  $("btnReplyLoadGroupWatches")?.addEventListener("click", () => {
    const watches = (state.data?.knowledgeAssets || [])
      .filter((a) => a.kind === "watch_account")
      .map((a) => String(a.text || "").trim())
      .filter(Boolean);
    if (!watches.length) {
      return showToast("グループにウォッチアカウントがまだ登録されていません");
    }
    const val = [...new Set(watches)].slice(0, 12).join(", ");
    if ($("replyWatchHandlesInput")) $("replyWatchHandlesInput").value = val;
    saveReplyWatchCfg({ handles: val });
    showToast(`グループから ${Math.min(12, watches.length)}アカウントを読み込みました`);
  });

  $("btnReplyScrapeFromExt")?.addEventListener("click", () => {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: "HONJIN_EXT_REQUEST_REPLY_FEED", limit: 15 }, "*");
      showToast("左の𝕏画面からリプ候補を読み取っています...");
    } else {
      showToast("Chromeサイドパネル拡張（左𝕏・右執筆本陣）で開くと0円でタイムライン一括読取できます");
    }
  });

  $("btnReplyDiscoverQueue")?.addEventListener("click", async () => {
    const activeChar = getActiveCharacter();
    const charLists = typeof parseCharacterXLists === "function" ? parseCharacterXLists(activeChar?.xListUrls || "") : [];
    const charHandlesRaw = String(activeChar?.watchHandles || "").trim();

    const handlesRaw = ($("replyWatchHandlesInput")?.value || "").trim() || charHandlesRaw;
    const keywords = ($("replyWatchKeywordsInput")?.value || "").trim();
    const urlsRaw = ($("replyBulkUrlsInput")?.value || "").trim();
    const handles = handlesRaw
      .split(/[,\n、\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const urls = urlsRaw
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter((s) => /^https?:\/\//i.test(s));
    const listUrls = charLists.map((l) => l.url);

    if (!handles.length && !keywords && !urls.length && !listUrls.length) {
      shakeField($("replyWatchHandlesInput"));
      return showToast("キャラ設定に𝕏リストURLを貼るか、巡回アカウント（@ID）・URLを入力してください");
    }

    const btn = $("btnReplyDiscoverQueue");
    const errBox = $("replyQueueErrorBox");
    errBox?.classList.add("hidden");
    const origHtml = btn.innerHTML;
    btn.disabled = true;
    btn.textContent = "収集中...";
    try {
      const res = await api("/api/reply/discover", {
        method: "POST",
        body: JSON.stringify({
          handles,
          keywords,
          urls,
          listUrls,
          excludeTweetIds: [...loadSentReplyTweetIds()],
          maxItems: 12,
        }),
      });
      const added = mergeDiscoveredReplyQueueItems(res.items || [], res.sourceSummary || "");
      if (added > 0) {
        if ($("replyBulkUrlsInput")) $("replyBulkUrlsInput").value = "";
        showToast(`${added}件のリプ候補ポストをキューに追加しました（${res.sourceSummary || "収集済"}）`);
      } else {
        showToast("新しく追加できる未送信ポストが見つかりませんでした（Grokキー設定またはURL貼付・左𝕏読取をお試しください）");
      }
    } catch (err) {
      if (errBox) {
        errBox.textContent = err.message || "収集に失敗しました。";
        errBox.classList.remove("hidden");
      }
    } finally {
      btn.disabled = false;
      btn.innerHTML = origHtml;
    }
  });

  $("btnReplyBatchGenerate")?.addEventListener("click", async () => {
    renderReplyPaceMakerBar();
  const queue = Array.isArray(state.replyQueue) ? state.replyQueue : [];
    const targets = queue.filter((q) => q.status !== "sent" && !q.replyText.trim()).slice(0, 10);
    const fallbackTargets = targets.length ? targets : queue.filter((q) => q.status !== "sent").slice(0, 10);
    if (!fallbackTargets.length) {
      return showToast("先に「① 一括収集」でリプ対象ポストをキューに入れてください");
    }
    const btn = $("btnReplyBatchGenerate");
    const errBox = $("replyQueueErrorBox");
    errBox?.classList.add("hidden");
    const origHtml = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<span class="ai-thinking-dots"><i></i><i></i><i></i></span> <span>${fallbackTargets.length}件を一括作成中...</span>`;
    try {
      const prefs = loadBrowserPrefs();
      const char = getActiveCharacter();
      const res = await api("/api/reply/batch-generate", {
        method: "POST",
        body: JSON.stringify({
          characterId: char?.id || "",
          posts: fallbackTargets.map((q) => ({ id: q.id, handle: q.handle, text: q.text })),
          replyStyle: $("replyStyleSelect")?.value || "balanced",
          antiLevel: $("museAntiLevel")?.value || "off",
          antiCustomNote: ($("museAntiCustomNote")?.value || "").trim(),
          geminiModel: prefs.geminiModel || state.config?.geminiModel || "",
        }),
      });
      const byId = new Map((res.results || []).map((r) => [String(r.id), r]));
      let filled = 0;
      for (const q of fallbackTargets) {
        const hit = byId.get(q.id);
        if (hit && hit.replyText) {
          q.replyText = hit.replyText;
          q.altReplyText = hit.altReplyText || "";
          q.reason = hit.reason || "";
          q.safetyLevel = hit.safetyLevel === "yellow" ? "yellow" : "green";
          q.safetyNote = hit.safetyNote || "";
          q.checked = q.safetyLevel === "green";
          q.status = "ready";
          filled += 1;
        }
      }
      renderReplyQueuePanel();
      showToast(`${filled}件の自然なリプ案を一括作成しました（内容を確認して送信できます）`);
    } catch (err) {
      if (errBox) {
        errBox.textContent = err.message || "一括作成に失敗しました。";
        errBox.classList.remove("hidden");
      }
    } finally {
      btn.disabled = false;
      btn.innerHTML = origHtml;
    }
  });

  $("btnReplySendCheckedBatch")?.addEventListener("click", async () => {
    renderReplyPaceMakerBar();
  const queue = Array.isArray(state.replyQueue) ? state.replyQueue : [];
    const targets = queue.filter((q) => q.checked && q.replyText.trim() && q.status !== "sent");
    if (!targets.length) {
      return showToast("送信対象のチェック済みリプ案がありません");
    }
    const char = getActiveCharacter();
    const conn = char?.id ? getCharXConnection(char.id) : null;
    if (!conn) {
      showToast("一括直接送信には「𝕏連携設定（OAuth）」が必要です。未連携時は各カードの「𝕏返信画面」から送信できます");
      return;
    }
    const validTargets = targets.filter((q) => q.tweetId);
    if (!validTargets.length) {
      return showToast("返信先の投稿ID（URL）がある項目を選択してください");
    }
    const previewLines = validTargets
      .slice(0, 6)
      .map((q, i) => `${i + 1}. ${q.handle || q.tweetId}: ${q.replyText.trim().slice(0, 42)}${q.replyText.length > 42 ? "…" : ""}`)
      .join("\n");
    const ok = confirm(
      `【一括リプ送信の最終確認】\n\n送信元: ${conn.xUsername || char.name}\n送信件数: ${validTargets.length}件（安全間隔を空けて順次送信）\n\n${previewLines}${validTargets.length > 6 ? `\n…ほか ${validTargets.length - 6}件` : ""}\n\n全件の本文を確認のうえ、送信を承認しますか？`
    );
    if (!ok) return;

    const btn = $("btnReplySendCheckedBatch");
    const origHtml = btn.innerHTML;
    btn.disabled = true;
    let sentOk = 0;
    try {
      for (let i = 0; i < validTargets.length; i += 1) {
        btn.textContent = `送信中 (${i + 1}/${validTargets.length})...`;
        const success = await sendSingleQueueReplyDirect(validTargets[i], true);
        if (success) sentOk += 1;
        if (i < validTargets.length - 1) {
          await new Promise((r) => setTimeout(r, 1800));
        }
      }
      showToast(`${sentOk} / ${validTargets.length}件のリプ送信を完了しました！`);
    } finally {
      btn.disabled = false;
      btn.innerHTML = origHtml;
    }
  });

  $("btnReplyClearQueue")?.addEventListener("click", () => {
    state.replyQueue = [];
    renderReplyQueuePanel();
    showToast("リプ送信キューをクリアしました");
  });

  document.querySelectorAll(".reply-muse-delta").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const slot = btn.dataset.slot;
      const delta = Number(btn.dataset.delta || 1);
      const cur = Number(state.data?.dailySummary?.muse?.[slot] || 0);
      await updateMuseSlotValue(slot, Math.min(30, cur + delta));
    });
  });

  document.querySelectorAll(".reply-muse-set").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const slot = btn.dataset.slot;
      const val = Number(btn.dataset.val || 0);
      await updateMuseSlotValue(slot, val);
    });
  });

  $("btnReplyFetchUrl")?.addEventListener("click", async () => {
    const rawUrl = ($("replyTargetUrl")?.value || "").trim();
    if (!rawUrl) return showToast("相手のXポストURLを入力してください");
    const btn = $("btnReplyFetchUrl");
    const origHtml = btn.innerHTML;
    btn.disabled = true;
    btn.textContent = "取得中...";
    $("replyErrorBox")?.classList.add("hidden");
    try {
      const res = await api(`/api/x/oembed?url=${encodeURIComponent(rawUrl)}`);
      if (res?.text && $("replyTargetPostText")) {
        $("replyTargetPostText").value = res.text;
      }
      if (res?.handle && $("replyTargetHandle")) {
        $("replyTargetHandle").value = res.handle;
      }
      showToast("相手ポストの本文を取得しました");
    } catch (err) {
      if ($("replyErrorBox")) {
        $("replyErrorBox").textContent = err.message || "URLからの本文取得に失敗しました。本文を直接貼り付けてお試しください。";
        $("replyErrorBox").classList.remove("hidden");
      }
    } finally {
      btn.disabled = false;
      btn.innerHTML = origHtml;
    }
  });

  const triggerGenerateReplies = async () => {
    const targetUrl = ($("replyTargetUrl")?.value || "").trim();
    const targetPostText = ($("replyTargetPostText")?.value || "").trim();
    if (!targetPostText && !targetUrl) {
      shakeField($("replyTargetPostText"));
      return showToast("相手のポストURLまたは本文を入力してください");
    }
    const btn = $("btnGenerateReplies");
    const errBox = $("replyErrorBox");
    errBox?.classList.add("hidden");
    const origHtml = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<span class="ai-thinking-dots"><i></i><i></i><i></i></span> <span>3案を作成中...</span>`;
    try {
      const prefs = loadBrowserPrefs();
      const char = getActiveCharacter();
      const res = await api("/api/reply/generate", {
        method: "POST",
        body: JSON.stringify({
          characterId: char?.id || "",
          targetUrl,
          targetHandle: ($("replyTargetHandle")?.value || "").trim(),
          targetPostText,
          myAngle: ($("replyMyAngle")?.value || "").trim(),
          replyStyle: $("replyStyleSelect")?.value || "balanced",
          antiLevel: $("museAntiLevel")?.value || "off",
          antiCustomNote: ($("museAntiCustomNote")?.value || "").trim(),
          geminiModel: prefs.geminiModel || state.config?.geminiModel || "",
        }),
      });
      if (res.targetPostText && $("replyTargetPostText") && !$("replyTargetPostText").value.trim()) {
        $("replyTargetPostText").value = res.targetPostText;
      }
      if (res.targetHandle && $("replyTargetHandle") && !$("replyTargetHandle").value.trim()) {
        $("replyTargetHandle").value = res.targetHandle;
      }
      renderReplyCandidates(res);
      showToast("リプ案を3パターン作成しました");
    } catch (err) {
      if (errBox) {
        errBox.textContent = err.message || "リプ案の作成に失敗しました。";
        errBox.classList.remove("hidden");
      }
    } finally {
      btn.disabled = false;
      btn.innerHTML = origHtml;
    }
  };

  $("btnGenerateReplies")?.addEventListener("click", triggerGenerateReplies);
  $("replyTargetPostText")?.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      triggerGenerateReplies();
    }
  });
}

function renderQuoteWatchChips() {
  const wrap = $("quoteWatchChips");
  if (!wrap) return;
  const watches = (state.data?.knowledgeAssets || []).filter((a) => a.kind === "watch_account").slice(0, 12);
  if (!watches.length) {
    wrap.innerHTML = "";
    return;
  }
  wrap.innerHTML = watches
    .map(
      (w) =>
        `<button class="tool-chip btn-pick-watch" data-handle="${escapeHtml(w.text)}" type="button">${escapeHtml(w.text)} (${w.useCount || 1})</button>`
    )
    .join("");
  wrap.querySelectorAll(".btn-pick-watch").forEach((btn) => {
    btn.addEventListener("click", () => {
      if ($("quoteSourceHandle")) {
        $("quoteSourceHandle").value = btn.dataset.handle || "";
        saveWorkspaceDraft();
      }
      $("quoteSourcePost")?.focus();
    });
  });
}

function buildClientMuseExportText() {
  const char = getActiveCharacter();
  const activeGroup = getActiveGroup();
  const assets = state.data?.knowledgeAssets || [];
  const sorted = [...assets].sort((a, b) => (Number(b.useCount) || 1) - (Number(a.useCount) || 1));
  const keywords = sorted.filter((a) => a.kind === "keyword").slice(0, 20);
  const expressions = sorted.filter((a) => a.kind === "expression").slice(0, 15);
  const watches = sorted.filter((a) => a.kind === "watch_account").slice(0, 15);
  const museAntiLevel = $("museAntiLevel")?.value || "off";
  const museAntiNote = ($("museAntiCustomNote")?.value || "").trim();

  const antiRuleMap = {
    empathy_flip: "最初に相手の投稿へ一度共感を示した上で、「ただ実務では逆なことも多いですよね」と逆張りの本音を1点添える。",
    mild: "攻撃せず穏やかに「一般的にはそう言われますが、実は逆のケースもありますよね」と知的な違和感・別視点を添える。",
    sharp: "世間のテンプレ綺麗事には迎合せず、現場のリアルな逆張り視点をキレよく端的にぶつける（口調は下記キャラ設定を厳守）。",
    extreme: "主流の浅い定説をバッサリ否定する強烈な逆張りスタンスで切り込む（個人への人格攻撃は避け、主張・風潮に対して最大火力で逆張りし、口調は下記キャラ設定を厳守）。",
  };

  const lines = [
    `【Muse 自動リプ用 キャラクター＆グループ辞書（${activeGroup ? activeGroup.name : "個人モード"}）】`,
    "",
    "■ リプ運用ルール（朝30・昼30・晩30）",
    "- 相手の投稿内容を具体的に1点拾い、「なるほど」「勉強になります」だけの定型文は使わない。",
    "- 1〜3文でテンポよく返し、会話が続く余白または共感＋現場のひとことを添える。",
    ...(museAntiLevel !== "off" || museAntiNote
      ? [
          `- 【アンチ・逆張りモード発動】: ${antiRuleMap[museAntiLevel] || "主流意見に対して逆張りの切り口で返す。"}`,
          ...(museAntiNote ? [`- 逆張り・共感バランスの直接指定: ${museAntiNote}`] : []),
          "- ※口調・語尾は必ず下記のキャラクター設定を100%維持すること。",
        ]
      : []),
    "",
  ];
  if (char) {
    lines.push(
      "■ 発信者キャラクター",
      `- 名前 / ID: ${char.name || "未設定"} (${char.handle || ""})`,
      `- 一人称: ${char.firstPerson || "私"}`,
      `- 口調・文体: ${char.tone || ""}`,
      `- NGワード: ${char.ngWords || "なし"}`,
      ""
    );
  }
  if (keywords.length) {
    lines.push("■ グループ蓄積キーワード", ...keywords.map((k) => `・${k.text}（${k.useCount || 1}回）`), "");
  }
  if (expressions.length) {
    lines.push(
      "■ 蓄積された国語力・言い回し",
      ...expressions.map((ex) => `・${ex.text}${ex.why ? ` // ${ex.why}` : ""}`),
      ""
    );
  }
  if (watches.length) {
    lines.push("■ ウォッチ・交流アカウント", ...watches.map((w) => `・${w.text}`), "");
  }
  return lines.join("\n").trim();
}

const ASSET_KIND_LABEL = {
  keyword: "キーワード",
  expression: "国語力・表現",
  knowledge_log: "ナレッジ実績",
  watch_account: "引用元アカウント",
};

function renderGroupView() {
  const pillsWrap = $("groupSwitchPills");
  const detailBox = $("activeGroupDetailBox");
  const grid = $("groupAssetsGrid");
  if (!pillsWrap || !grid) return;

  const groups = state.data?.groups || [];
  const activeGroup = getActiveGroup();

  pillsWrap.innerHTML =
    `<button class="filter-pill ${!activeGroup ? "active" : ""}" data-gid="" type="button">${ico("lock", 13)} 個人モード（自分だけ）</button>` +
    groups
      .map(
        (g) =>
          `<button class="filter-pill ${activeGroup?.id === g.id ? "active" : ""}" data-gid="${escapeHtml(g.id)}" type="button">${ico("users", 13)} ${escapeHtml(g.name)} (${g.memberCount || 1}名)</button>`
      )
      .join("");

  pillsWrap.querySelectorAll(".filter-pill").forEach((btn) => {
    btn.addEventListener("click", () => switchActiveGroup(btn.dataset.gid || ""));
  });

  if (detailBox) {
    if (activeGroup) {
      detailBox.classList.remove("hidden");
      const memberTags = (activeGroup.members || [])
        .map((m) => `<span class="tag">${escapeHtml(m.displayName)}${m.role === "owner" ? "(作成)" : ""}</span>`)
        .join(" ");
      detailBox.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
          <div>
            <strong>グループ名：${escapeHtml(activeGroup.name)}</strong>
            <span class="sub-note" style="margin-left:8px;">このメンバー間だけで蓄積・共有されます</span>
          </div>
          <button id="btnLeaveActiveGroup" class="btn btn-danger-ghost btn-sm" type="button">このグループを退出</button>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
          <span>招待コード：</span>
          <code style="font-size:14px;font-weight:800;padding:3px 9px;background:var(--surface);border:1px solid var(--border-strong);border-radius:6px;">${escapeHtml(activeGroup.inviteCode)}</code>
          <button id="btnCopyGroupInvite" class="btn-ico sm" type="button" data-tip="招待コードをコピー" aria-label="コピー">${ico("copy", 14)}</button>
          ${activeGroup.myRole === "owner" ? `<button id="btnRotateGroupInvite" class="btn-ico sm" type="button" data-tip="招待コードを再発行" aria-label="再発行">${ico("refresh", 14)}</button>` : ""}
        </div>
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <span class="sub-note">参加メンバー：</span>${memberTags}
        </div>
      `;
      $("btnCopyGroupInvite")?.addEventListener("click", async () => {
        await navigator.clipboard.writeText(activeGroup.inviteCode || "");
        showToast("招待コードをコピーしました");
      });
      $("btnRotateGroupInvite")?.addEventListener("click", async () => {
        if (!confirm("招待コードを再発行すると古いコードは無効になります。続行しますか？")) return;
        try {
          const res = await api(`/api/groups/${activeGroup.id}/rotate-invite`, { method: "POST", body: "{}" });
          if (Array.isArray(res.groups)) state.data.groups = res.groups;
          renderAll();
          showToast(`新しい招待コードを発行しました: ${res.group?.inviteCode || ""}`);
        } catch (err) {
          alert(err.message);
        }
      });
      $("btnLeaveActiveGroup")?.addEventListener("click", async () => {
        if (!confirm(`グループ「${activeGroup.name}」から退出しますか？`)) return;
        const res = await api(`/api/groups/${activeGroup.id}/leave`, { method: "POST", body: "{}" });
        state.data.groups = res.groups || [];
        state.activeGroupId = "";
        saveWorkspaceDraft({ activeGroupId: "" });
        state.data.knowledgeAssets = res.knowledgeAssets || [];
        if (Array.isArray(res.sharedPatterns)) state.data.sharedPatterns = res.sharedPatterns;
        renderAll();
        showToast("グループから退出しました");
      });
    } else {
      detailBox.classList.add("hidden");
      detailBox.innerHTML = "";
    }
  }

  if ($("museExportPreview")) {
    $("museExportPreview").value = buildClientMuseExportText();
  }

  renderGroupMemberDailyBoard();
  const defaultBoardGroupId = state.memberDailyGroupId || activeGroup?.id || groups[0]?.id || "";
  if (defaultBoardGroupId) {
    ensureGroupMemberDailyLoaded(defaultBoardGroupId, state.memberDailyDate || "");
  }

  const assets = state.data?.knowledgeAssets || [];
  const q = (state.groupAssetSearch || "").trim().toLowerCase();
  const memberVal = $("groupAssetMemberFilter")?.value || "all";
  const filtered = assets.filter((a) => {
    if (!matchesMemberAndVisibilityFilter(a, { memberVal, visVal: "all" })) return false;
    if (state.groupAssetFilter !== "all" && a.kind !== state.groupAssetFilter) return false;
    if (q) {
      const hay = `${a.text || ""} ${a.category || ""} ${a.why || ""} ${a.authorName || ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (!filtered.length) {
    grid.innerHTML = `<div class="sub-note" style="padding:18px;grid-column:1/-1;text-align:center;">まだ蓄積された資産がありません。ポスト・引用・記事を作成するか、右上の「Muse取り込み」または「＋ 手動で資産を追加」から育てられます。</div>`;
    return;
  }

  grid.innerHTML = filtered
    .map(
      (a) => `
    <div class="card asset-card">
      <div class="asset-card-head">
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
          <span class="tag tag-accent">${escapeHtml(ASSET_KIND_LABEL[a.kind] || a.kind)}</span>
          ${a.category ? `<span class="tag">${escapeHtml(a.category)}</span>` : ""}
          <span class="tag tag-jade">使用 ${a.useCount || 1}回</span>
        </div>
        ${a.isMine !== false || state.config?.isAdmin ? `<button class="btn-ico sm danger btn-del-asset" data-aid="${escapeHtml(a.id)}" type="button" data-tip="資産を削除" aria-label="削除">${ico("trash", 13)}</button>` : ""}
      </div>
      <div style="font-weight:800;font-size:14.5px;line-height:1.45;">${escapeHtml(a.text)}</div>
      ${a.why ? `<div class="sub-note">${escapeHtml(a.why)}</div>` : ""}
      ${a.example ? `<div class="memo-after" style="font-size:12px;">${escapeHtml(a.example)}</div>` : ""}
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:auto;">
        <span class="sub-note">${a.authorName ? `登録: ${escapeHtml(a.authorName)}` : ""}</span>
        <button class="btn btn-secondary btn-sm btn-use-asset" data-aid="${escapeHtml(a.id)}" type="button">
          ${a.kind === "watch_account" ? "引用RPで使う" : "これで書く"}
        </button>
      </div>
    </div>`
    )
    .join("");

  grid.querySelectorAll(".btn-del-asset").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const res = await api(`/api/knowledge-assets/${btn.dataset.aid}`, { method: "DELETE" });
      state.data.knowledgeAssets = res.knowledgeAssets || [];
      renderAll();
      showToast("資産を削除しました");
    });
  });

  grid.querySelectorAll(".btn-use-asset").forEach((btn) => {
    btn.addEventListener("click", () => {
      const asset = assets.find((x) => x.id === btn.dataset.aid);
      if (!asset) return;
      switchMainView("studio");
      if (asset.kind === "watch_account") {
        switchMode("quote");
        if ($("quoteSourceHandle")) $("quoteSourceHandle").value = asset.text;
        $("quoteSourcePost")?.focus();
      } else {
        switchMode("post");
        const cur = $("postDraft").value.trim();
        $("postDraft").value = cur ? `${cur}\n${asset.text}` : asset.text;
        $("postDraft").focus();
      }
      saveWorkspaceDraft();
    });
  });
}

async function switchActiveGroup(groupId) {
  state.activeGroupId = groupId || "";
  if (groupId) state.memberDailyGroupId = groupId;
  state.memberDailyFetchKey = "";
  state.corpusLoadedOnce = false;
  saveWorkspaceDraft({ activeGroupId: state.activeGroupId });
  const res = await api("/api/bootstrap");
  state.data = res.data;
  state.campaignsSummary = Array.isArray(res.data?.campaignsSummary) ? res.data.campaignsSummary : state.campaignsSummary;
  state.activeGroupId = res.data?.activeGroupId || "";
  renderAll();
  if ($("view-skeletons")?.classList.contains("active")) {
    loadCorpusList();
  }
  const g = getActiveGroup();
  showToast(g ? `グループ「${g.name}」に切り替えました` : "個人モードに切り替えました");
}

function getTodayJstKeyClient() {
  return new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10);
}

function shiftDateKeyJst(dateKey, deltaDays) {
  const base = /^\d{4}-\d{2}-\d{2}$/.test(String(dateKey || "")) ? dateKey : getTodayJstKeyClient();
  const ms = Date.parse(`${base}T00:00:00Z`) + deltaDays * 86_400_000;
  return new Date(ms).toISOString().slice(0, 10);
}

async function ensureGroupMemberDailyLoaded(groupId, dateKey = "", force = false) {
  const gid = String(groupId || "").trim();
  if (!gid) {
    state.memberDailyReport = null;
    renderGroupMemberDailyBoard();
    return;
  }
  const targetDate = /^\d{4}-\d{2}-\d{2}$/.test(String(dateKey || "")) ? dateKey : getTodayJstKeyClient();
  const fetchKey = `${gid}::${targetDate}`;
  if (!force && state.memberDailyFetchKey === fetchKey && state.memberDailyReport) {
    renderGroupMemberDailyBoard();
    return;
  }
  if (state.memberDailyLoading && !force) return;
  state.memberDailyLoading = true;
  state.memberDailyGroupId = gid;
  state.memberDailyDate = targetDate;
  renderGroupMemberDailyBoard();

  try {
    const report = await api(`/api/groups/${encodeURIComponent(gid)}/member-daily?date=${encodeURIComponent(targetDate)}&days=14`);
    state.memberDailyReport = report;
    state.memberDailyFetchKey = `${gid}::${report.selectedDate || targetDate}`;
    state.memberDailyDate = report.selectedDate || targetDate;
  } catch (err) {
    console.warn("member-daily fetch failed:", err);
  } finally {
    state.memberDailyLoading = false;
    renderGroupMemberDailyBoard();
  }
}

async function promptRenameGroupMember(groupId, memberKey = "", currentName = "") {
  const gid = String(groupId || "").trim();
  if (!gid) return;
  const next = prompt("グループ内で表示するメンバー名を入力してください（例：織田 / そうた / TAKESI / よっしー）", currentName || "");
  if (next === null) return;
  const clean = next.trim();
  if (!clean) return alert("表示名を入力してください。");
  try {
    const res = await api(`/api/groups/${encodeURIComponent(gid)}/member-name`, {
      method: "POST",
      body: JSON.stringify({ displayName: clean, memberKey }),
    });
    if (Array.isArray(res.groups)) state.data.groups = res.groups;
    await ensureGroupMemberDailyLoaded(gid, state.memberDailyDate || getTodayJstKeyClient(), true);
    renderGroupView();
    showToast(`表示名を「${clean}」に更新しました`);
  } catch (err) {
    alert(err.message);
  }
}

function renderGroupMemberDailyBoard() {
  const card = $("groupMemberDailyCard");
  const groupSel = $("memberDailyGroupSelect");
  const editMyBtn = $("btnEditMyMemberName");
  const dateInp = $("memberDailyDateInput");
  const summaryStrip = $("memberDailySummaryStrip");
  const listEl = $("memberDailyCardsList");
  const matrixSec = $("memberDailyMatrixSection");
  const matrixWrap = $("memberDailyMatrixWrap");
  if (!card || !listEl || !summaryStrip) return;

  const groups = state.data?.groups || [];
  if (!groups.length) {
    groupSel?.classList.add("hidden");
    editMyBtn?.classList.add("hidden");
    matrixSec?.classList.add("hidden");
    summaryStrip.innerHTML = "";
    listEl.innerHTML = `<div class="sub-note" style="padding:14px;text-align:center;">上の「新しいグループを作る」または「招待コードで参加する」からグループに参加すると、メンバーごとの1日の蓄積がここに表示されます。</div>`;
    return;
  }

  const targetGid =
    groups.find((g) => g.id === state.memberDailyGroupId)?.id ||
    getActiveGroup()?.id ||
    groups[0].id;
  state.memberDailyGroupId = targetGid;
  const targetGroupObj = groups.find((g) => g.id === targetGid) || groups[0];
  const canManageNames = Boolean(state.config?.isAdmin || targetGroupObj?.myRole === "owner");

  if (groupSel) {
    groupSel.classList.remove("hidden");
    groupSel.innerHTML = groups
      .map(
        (g) =>
          `<option value="${escapeHtml(g.id)}" ${g.id === targetGid ? "selected" : ""}>対象: ${escapeHtml(g.name)} (${g.memberCount || 1}名)</option>`
      )
      .join("");
  }
  editMyBtn?.classList.remove("hidden");

  const curDate = state.memberDailyDate || getTodayJstKeyClient();
  if (dateInp && dateInp.value !== curDate) {
    dateInp.value = curDate;
  }

  const report = state.memberDailyReport && state.memberDailyReport.groupId === targetGid ? state.memberDailyReport : null;
  if (!report) {
    summaryStrip.innerHTML = "";
    listEl.innerHTML = `<div class="sub-note" style="padding:16px;text-align:center;">${state.memberDailyLoading ? "参加メンバーの蓄積データを集計しています..." : "集計データを読み込んでいます..."}</div>`;
    matrixSec?.classList.add("hidden");
    return;
  }

  const isToday = report.selectedDate === report.todayKey;
  summaryStrip.innerHTML = `
    <div class="member-kpi-box">
      <span class="member-kpi-label">表示中の日付 (JST)</span>
      <span class="member-kpi-val" style="font-size:14.5px;">${escapeHtml(report.selectedDate)}${isToday ? ` <span style="white-space:nowrap;font-size:12px;color:var(--accent);">今日</span>` : ""}</span>
    </div>
    <div class="member-kpi-box">
      <span class="member-kpi-label">当日稼働メンバー</span>
      <span class="member-kpi-val">${report.activeMemberCountOnDate} / ${report.memberCount}名</span>
    </div>
    <div class="member-kpi-box">
      <span class="member-kpi-label">1日のチーム蓄積合計</span>
      <span class="member-kpi-val is-accent">${report.groupDayAccumTotal}件</span>
    </div>
    <div class="member-kpi-box">
      <span class="member-kpi-label">1日のMuseリプ合計</span>
      <span class="member-kpi-val">${report.groupDayMuseTotal}回</span>
    </div>
  `;

  const members = Array.isArray(report.members) ? report.members : [];
  const maxScore = Math.max(
    5,
    ...members.map((m) => Number(m.dayAccumCount || 0) + Math.min(3, Math.ceil(Number(m.dayMuseTotal || 0) / 30)))
  );

  listEl.innerHTML = members
    .map((m, idx) => {
      const b = m.breakdown || {};
      const dayAccum = Number(m.dayAccumCount || 0);
      const dayMuse = Number(m.dayMuseTotal || 0);
      const isActive = dayAccum > 0 || dayMuse > 0;
      const barPct = isActive
        ? Math.max(8, Math.min(100, Math.round(((dayAccum + Math.min(3, Math.ceil(dayMuse / 30))) / maxScore) * 100)))
        : 0;
      const canRenameThis = Boolean(m.isMe || canManageNames);
      const items = Array.isArray(m.recentItems) ? m.recentItems : [];

      const pills = [
        { label: `ポスト ${b.postCount || 0}`, active: (b.postCount || 0) > 0 },
        { label: `引用 ${b.quoteCount || 0}`, active: (b.quoteCount || 0) > 0 },
        { label: `記事 ${b.articleCount || 0}`, active: (b.articleCount || 0) > 0 },
        { label: `バズ骨格 +${b.patternCount || 0}`, active: (b.patternCount || 0) > 0 },
        { label: `学習メモ +${b.revisionCount || 0}`, active: (b.revisionCount || 0) > 0 },
        { label: `素材庫 +${b.corpusCount || 0}`, active: (b.corpusCount || 0) > 0 },
        { label: `表現・KW +${b.assetCount || 0}`, active: (b.assetCount || 0) > 0 },
        { label: `DM分析 ${b.dmCount || 0}`, active: (b.dmCount || 0) > 0 },
        {
          label: `Muse ${dayMuse} (朝${b.museMorning || 0}/昼${b.museNoon || 0}/夜${b.museNight || 0})`,
          active: dayMuse > 0,
          isMuse: true,
        },
      ];

      return `
        <div class="member-daily-row-card ${isActive ? "is-active-today" : ""}">
          <div class="member-daily-row-top">
            <div class="member-ident-wrap">
              <span class="member-seal-avatar idx-${idx % 5}">${escapeHtml(sealInitial(m.displayName))}</span>
              <span class="member-name-text">${escapeHtml(m.displayName)}</span>
              ${m.isMe ? `<span class="tag tag-jade">自分</span>` : ""}
              <span class="tag">${m.role === "owner" ? "作成者" : "コード参加"}</span>
              ${
                canRenameThis
                  ? `<button class="btn-ico sm btn-rename-member" data-mkey="${escapeHtml(m.memberKey)}" data-mname="${escapeHtml(m.displayName)}" type="button" data-tip="このメンバーの表示名を変更" aria-label="表示名変更">${ico("edit", 12)}</button>`
                  : ""
              }
            </div>
            <div class="member-score-wrap">
              <span class="member-score-main">当日蓄積 ${dayAccum}件</span>
              ${dayMuse > 0 ? `<span class="tag tag-jade">Muse ${dayMuse}回</span>` : ""}
              <span class="sub-note">累計 ${Number(m.allTimeAccumCount || 0)}件</span>
            </div>
          </div>

          <div class="member-progress-track">
            <div class="member-progress-fill" style="width:${barPct}%;"></div>
          </div>

          <div class="member-cat-pills">
            ${pills
              .map(
                (p) =>
                  `<span class="member-cat-pill ${p.active ? "has-val" : ""} ${p.isMuse ? "is-muse" : ""}">${escapeHtml(p.label)}</span>`
              )
              .join("")}
          </div>

          ${
            items.length > 0 || m.dayNote
              ? `<details class="member-items-details">
                  <summary>${ico("chevronRight", 13)}<span>この日に蓄積した中身を見る（${items.length}件${m.dayNote ? "＋日次メモ" : ""}）</span></summary>
                  <div class="member-items-list">
                    ${
                      m.dayNote
                        ? `<div class="member-item-line"><span class="member-item-kind">日次メモ</span><span class="member-item-text">${escapeHtml(m.dayNote)}</span></div>`
                        : ""
                    }
                    ${items
                      .map(
                        (it) => `
                        <div class="member-item-line">
                          ${it.timeJst ? `<span class="member-item-time">${escapeHtml(it.timeJst)}</span>` : ""}
                          <span class="member-item-kind">${escapeHtml(it.label || it.kind)}</span>
                          <span class="member-item-text" title="${escapeHtml(it.text)}">${escapeHtml(it.text)}</span>
                        </div>`
                      )
                      .join("")}
                  </div>
                </details>`
              : ""
          }
        </div>
      `;
    })
    .join("");

  listEl.querySelectorAll(".btn-rename-member").forEach((btn) => {
    btn.addEventListener("click", () => {
      promptRenameGroupMember(targetGid, btn.dataset.mkey || "", btn.dataset.mname || "");
    });
  });

  // 直近14日間マトリクス描画
  const matrix = Array.isArray(report.dateMatrix) ? report.dateMatrix : [];
  if (matrixSec && matrixWrap && matrix.length > 0 && members.length > 0) {
    matrixSec.classList.remove("hidden");
    const headCols = matrix
      .map((col) => {
        const shortMd = col.dateKey.slice(5).replace("-", "/");
        const isSel = col.dateKey === report.selectedDate;
        const isT = col.dateKey === report.todayKey;
        return `<th class="${isSel ? "member-matrix-col-selected" : ""}">
          <button class="member-matrix-date-btn" data-dkey="${escapeHtml(col.dateKey)}" type="button">${escapeHtml(shortMd)}${isT ? " 今日" : ""}</button>
        </th>`;
      })
      .join("");

    const bodyRows = members
      .map((m) => {
        const cells = matrix
          .map((col) => {
            const cell = col.byMember?.[m.memberKey] || { accum: 0, muse: 0 };
            const acc = Number(cell.accum || 0);
            const muse = Number(cell.muse || 0);
            const lv = acc >= 8 ? 3 : acc >= 3 ? 2 : acc >= 1 || muse > 0 ? 1 : 0;
            const isSel = col.dateKey === report.selectedDate;
            const tip = `${m.displayName} (${col.dateKey}): 蓄積 ${acc}件 / Muse ${muse}回`;
            const label = acc > 0 ? String(acc) : muse > 0 ? `M${muse}` : "-";
            return `<td class="${isSel ? "member-matrix-col-selected" : ""}">
              <span class="matrix-cell-badge lv-${lv}" data-dkey="${escapeHtml(col.dateKey)}" data-tip="${escapeHtml(tip)}">${escapeHtml(label)}</span>
            </td>`;
          })
          .join("");
        return `<tr><td>${escapeHtml(m.displayName)}</td>${cells}</tr>`;
      })
      .join("");

    const totalCells = matrix
      .map((col) => {
        const isSel = col.dateKey === report.selectedDate;
        return `<td class="${isSel ? "member-matrix-col-selected" : ""}" style="font-weight:800;color:var(--text-secondary);">${Number(col.groupAccum || 0)}</td>`;
      })
      .join("");

    matrixWrap.innerHTML = `
      <table class="member-matrix-table">
        <thead><tr><th>メンバー</th>${headCols}</tr></thead>
        <tbody>
          ${bodyRows}
          <tr style="background:var(--surface-subtle);"><td>チーム合計</td>${totalCells}</tr>
        </tbody>
      </table>
    `;

    matrixWrap.querySelectorAll("[data-dkey]").forEach((el) => {
      el.addEventListener("click", () => {
        const dk = el.getAttribute("data-dkey");
        if (dk) ensureGroupMemberDailyLoaded(targetGid, dk, true);
      });
    });
  } else {
    matrixSec?.classList.add("hidden");
  }

  hydrateUiIcons(card);
}

function bindGroupAndCockpitEvents() {
  $("btnHeaderGroupSwitch")?.addEventListener("click", () => switchMainView("group"));
  $("cockpitGroupBadge")?.addEventListener("click", () => switchMainView("group"));
  $("btnJumpMemberDailyBoard")?.addEventListener("click", () => {
    switchMainView("group");
    setTimeout(() => {
      $("groupMemberDailyCard")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  });

  $("memberDailyGroupSelect")?.addEventListener("change", (e) => {
    const gid = e.target.value || "";
    state.memberDailyGroupId = gid;
    ensureGroupMemberDailyLoaded(gid, state.memberDailyDate || getTodayJstKeyClient(), true);
  });

  $("memberDailyDateInput")?.addEventListener("change", (e) => {
    const dk = e.target.value || getTodayJstKeyClient();
    ensureGroupMemberDailyLoaded(state.memberDailyGroupId, dk, true);
  });

  $("btnMemberDayPrev")?.addEventListener("click", () => {
    const nextDk = shiftDateKeyJst(state.memberDailyDate || getTodayJstKeyClient(), -1);
    ensureGroupMemberDailyLoaded(state.memberDailyGroupId, nextDk, true);
  });

  $("btnMemberDayNext")?.addEventListener("click", () => {
    const nextDk = shiftDateKeyJst(state.memberDailyDate || getTodayJstKeyClient(), 1);
    ensureGroupMemberDailyLoaded(state.memberDailyGroupId, nextDk, true);
  });

  $("btnMemberDayToday")?.addEventListener("click", () => {
    ensureGroupMemberDailyLoaded(state.memberDailyGroupId, getTodayJstKeyClient(), true);
  });

  $("btnRefreshMemberDaily")?.addEventListener("click", () => {
    ensureGroupMemberDailyLoaded(state.memberDailyGroupId, state.memberDailyDate || getTodayJstKeyClient(), true);
    showToast("参加メンバーの蓄積状況を更新しました");
  });

  $("btnEditMyMemberName")?.addEventListener("click", () => {
    const me = state.memberDailyReport?.members?.find((m) => m.isMe);
    promptRenameGroupMember(state.memberDailyGroupId, me?.memberKey || "", me?.displayName || getActiveCharacter()?.name || "");
  });

  $("btnCockpitPost")?.addEventListener("click", () => {
    switchMainView("studio");
    switchMode("post");
    $("postDraft")?.focus();
  });
  $("btnCockpitQuote")?.addEventListener("click", () => {
    switchMainView("studio");
    switchMode("quote");
    $("quoteSourcePost")?.focus();
  });
  $("btnCockpitArticle")?.addEventListener("click", () => {
    switchMainView("studio");
    switchMode("article");
    $("articleTopic")?.focus();
  });

  document.querySelectorAll(".muse-slot-btn[data-muse-slot]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const slot = btn.dataset.museSlot;
      const m = state.data?.dailySummary?.muse || { morning: 0, noon: 0, night: 0 };
      const cur = Number(m[slot]) || 0;
      const next = cur >= 30 ? 0 : Math.min(30, cur + 10);
      const patch = {};
      if (slot === "morning") patch.museMorning = next;
      if (slot === "noon") patch.museNoon = next;
      if (slot === "night") patch.museNight = next;
      const res = await api("/api/daily-log", {
        method: "POST",
        body: JSON.stringify(patch),
      });
      if (res.dailyLog) state.data.dailyLog = res.dailyLog;
      if (res.dailySummary) state.data.dailySummary = res.dailySummary;
      state.memberDailyFetchKey = "";
      renderDailyCockpit();
    });
  });

  $("btnCreateGroup")?.addEventListener("click", async () => {
    const name = ($("inputNewGroupName")?.value || "").trim();
    if (!name) return alert("グループ名を入力してください。");
    try {
      const res = await api("/api/groups", {
        method: "POST",
        body: JSON.stringify({ name, displayName: getActiveCharacter()?.name || "" }),
      });
      state.data.groups = res.groups || [];
      state.activeGroupId = res.activeGroupId || res.group?.id || "";
      state.data.knowledgeAssets = res.knowledgeAssets || [];
      if (Array.isArray(res.sharedPatterns)) state.data.sharedPatterns = res.sharedPatterns;
      saveWorkspaceDraft({ activeGroupId: state.activeGroupId });
      $("inputNewGroupName").value = "";
      renderAll();
      showToast(`グループ「${res.group?.name}」を作成しました（招待コード: ${res.group?.inviteCode}）`);
    } catch (err) {
      alert(err.message);
    }
  });

  $("btnJoinGroup")?.addEventListener("click", async () => {
    const inviteCode = ($("inputJoinInviteCode")?.value || "").trim();
    if (!inviteCode) return alert("招待コードを入力してください。");
    const customMemberName = ($("inputJoinMemberName")?.value || "").trim();
    try {
      const res = await api("/api/groups/join", {
        method: "POST",
        body: JSON.stringify({ inviteCode, displayName: customMemberName || getActiveCharacter()?.name || "" }),
      });
      state.data.groups = res.groups || [];
      state.activeGroupId = res.activeGroupId || res.group?.id || "";
      state.memberDailyGroupId = res.group?.id || state.activeGroupId;
      state.memberDailyFetchKey = "";
      state.data.knowledgeAssets = res.knowledgeAssets || [];
      if (Array.isArray(res.sharedPatterns)) state.data.sharedPatterns = res.sharedPatterns;
      saveWorkspaceDraft({ activeGroupId: state.activeGroupId });
      $("inputJoinInviteCode").value = "";
      if ($("inputJoinMemberName")) $("inputJoinMemberName").value = "";
      renderAll();
      showToast(`グループ「${res.group?.name}」に参加しました`);
    } catch (err) {
      alert(err.message);
    }
  });

  $("groupAssetFilterTabs")?.querySelectorAll(".filter-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      $("groupAssetFilterTabs").querySelectorAll(".filter-pill").forEach((p) => p.classList.toggle("active", p === pill));
      state.groupAssetFilter = pill.dataset.kind || "all";
      renderGroupView();
    });
  });

  $("groupAssetSearch")?.addEventListener("input", (e) => {
    state.groupAssetSearch = e.target.value || "";
    renderGroupView();
  });
  $("groupAssetMemberFilter")?.addEventListener("change", renderGroupView);

  $("btnToggleAddAsset")?.addEventListener("click", () => $("addAssetDrawer")?.classList.toggle("hidden"));
  $("btnCancelAddAsset")?.addEventListener("click", () => $("addAssetDrawer")?.classList.add("hidden"));
  $("btnSubmitAddAsset")?.addEventListener("click", async () => {
    const text = ($("newAssetText")?.value || "").trim();
    if (!text) return alert("キーワード・表現・アカウントを入力してください。");
    try {
      const res = await api("/api/knowledge-assets", {
        method: "POST",
        body: JSON.stringify({
          kind: $("newAssetKind")?.value || "keyword",
          text,
          why: ($("newAssetWhy")?.value || "").trim(),
        }),
      });
      state.data.knowledgeAssets = res.knowledgeAssets || [];
      state.memberDailyFetchKey = "";
      $("newAssetText").value = "";
      $("newAssetWhy").value = "";
      $("addAssetDrawer")?.classList.add("hidden");
      renderAll();
      showToast("グループ資産へ追加しました");
    } catch (err) {
      alert(err.message);
    }
  });

  $("museAntiLevel")?.addEventListener("change", () => {
    if ($("museExportPreview")) $("museExportPreview").value = buildClientMuseExportText();
  });
  $("museAntiCustomNote")?.addEventListener("input", () => {
    if ($("museExportPreview")) $("museExportPreview").value = buildClientMuseExportText();
  });

  $("btnCopyMuseExport")?.addEventListener("click", async () => {
    const txt = $("museExportPreview")?.value || buildClientMuseExportText();
    await navigator.clipboard.writeText(txt);
    showToast("Muse設定用テキストをコピーしました");
  });

  $("btnImportMuseAssets")?.addEventListener("click", async () => {
    const text = ($("museImportText")?.value || "").trim();
    if (!text) return alert("Museのリプや反応があった投稿を貼り付けてください。");
    const btn = $("btnImportMuseAssets");
    btn.disabled = true;
    btn.textContent = "抽出中...";
    try {
      const res = await api("/api/knowledge-assets/import-muse", {
        method: "POST",
        body: JSON.stringify({ text, sourceType: "muse_reply" }),
      });
      state.data.knowledgeAssets = res.knowledgeAssets || [];
      $("museImportText").value = "";
      renderAll();
      showToast(`${res.extractedCount || 0}件のキーワード・国語力表現をグループへ蓄積しました`);
    } catch (err) {
      alert(err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "自動抽出してグループへ蓄積";
    }
  });

  bindReplyMuseEvents();
  bindUpdateAndBackupEvents();
  bindCorpusAndCampaignEvents();
  initMicroAnimations30();
}

/* ============================================================================
 * アップデート通知（今すぐ / 閉じたら自動更新）＆ データ絶対保全・非破壊復元
 * ============================================================================ */
async function clearStaticCachesOnly() {
  try {
    if ("serviceWorker" in navigator) {
      const reg = await navigator.serviceWorker.getRegistration().catch(() => null);
      if (reg?.waiting) {
        reg.waiting.postMessage({ type: "SKIP_WAITING" });
      }
      await reg?.update().catch(() => {});
    }
    if ("caches" in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    }
  } catch {
    // localStorage / Cookie は絶対に消さない
  }
}

async function flushUserWorkBeforeUpdate() {
  saveWorkspaceDraft();
  try {
    const editorVal = $("mainEditor")?.value;
    if (typeof editorVal === "string" && editorVal.trim()) {
      localStorage.setItem(
        SAFETY_SNAPSHOT_KEY,
        JSON.stringify({
          generationId: state.lastGeneration?.id || "",
          activeDraftIdx: state.activeDraftIdx || 0,
          content: editorVal,
          savedAt: Date.now(),
        })
      );
    }
  } catch {}

  const gen = state.lastGeneration;
  if (gen?.id) {
    clearTimeout(scheduleGenerationAutoSave._t);
    try {
      saveCurrentEditorToDraftItem();
      const isArticle = gen.mode === "article";
      if (isFunnelGeneration(gen) && Array.isArray(gen.result?.funnelItems)) {
        state.draftItems.forEach((d, idx) => {
          if (gen.result.funnelItems[idx]) {
            gen.result.funnelItems[idx].content = d.content;
          }
        });
      }
      const body = isArticle
        ? {
            articleMarkdown: $("mainEditor").value,
            imagePrompts: gen.result?.imagePrompts || [],
            subType: $("saveStockSubType")?.value || gen.subType,
          }
        : {
            drafts: state.draftItems.map((d) => ({
              patternTitle: d.patternTitle || "",
              rhythmNote: d.rhythmNote || "",
              hookAlternatives: d.hooks || [],
              content: d.content,
            })),
            ...(isFunnelGeneration(gen) && Array.isArray(gen.result?.funnelItems)
              ? { funnelItems: gen.result.funnelItems }
              : {}),
            subType: $("saveStockSubType")?.value || gen.subType,
          };
      await Promise.race([
        api(`/api/generations/${gen.id}`, { method: "PUT", body: JSON.stringify(body) }),
        new Promise((resolve) => setTimeout(resolve, 2000)),
      ]);
    } catch {}
  }
}

function restoreSafetySnapshotIfNeeded() {
  try {
    const raw = localStorage.getItem(SAFETY_SNAPSHOT_KEY);
    if (!raw) return;
    localStorage.removeItem(SAFETY_SNAPSHOT_KEY);
    const snap = JSON.parse(raw);
    if (!snap || Date.now() - Number(snap.savedAt || 0) > 1000 * 60 * 60 * 24) return;
    if (!snap.content || !$("mainEditor")) return;
    if (snap.generationId && state.lastGeneration?.id === snap.generationId) {
      if ($("mainEditor").value !== snap.content) {
        $("mainEditor").value = snap.content;
        saveCurrentEditorToDraftItem();
        updateEditorMeterAndDiff();
      }
    }
  } catch {}
}

async function applyUpdateNow(targetBuildId = "") {
  const btnNow = $("btnUpdateNow");
  if (btnNow) {
    btnNow.disabled = true;
    btnNow.textContent = "更新を準備中（データ保護中）...";
  }
  await flushUserWorkBeforeUpdate();
  localStorage.removeItem(UPDATE_DEFERRED_KEY);
  localStorage.setItem(UPDATE_JUST_APPLIED_KEY, targetBuildId || state.availableRelease?.buildId || "latest");
  await clearStaticCachesOnly();
  window.location.reload();
}

function renderUpdateBanner(release, { forceShow = false } = {}) {
  const banner = $("updateBanner");
  const chip = $("btnPendingUpdateChip");
  if (!banner || !release) return;

  const deferredBuild = localStorage.getItem(UPDATE_DEFERRED_KEY);
  const isDeferred = Boolean(deferredBuild && deferredBuild === release.buildId);
  if (chip) chip.classList.toggle("hidden", !isDeferred);

  if (!forceShow && (isDeferred || state.updateDismissedBuildId === release.buildId)) {
    banner.classList.add("hidden");
    return;
  }

  if ($("updateBannerVersion")) {
    $("updateBannerVersion").textContent = release.version ? `v${release.version}` : "最新版";
  }
  if ($("updateBannerTitle")) {
    $("updateBannerTitle").textContent = release.title || "機能追加と使いやすさの改善が含まれています";
  }
  if ($("updateBannerHighlights")) {
    const list = Array.isArray(release.highlights) ? release.highlights : [];
    $("updateBannerHighlights").innerHTML = list.map((h) => `<li>${escapeHtml(h)}</li>`).join("");
  }
  banner.classList.remove("hidden");
}

async function checkForAppUpdate({ manual = false } = {}) {
  try {
    const res = await fetch("/api/version", { cache: "no-store" });
    if (!res.ok) return;
    const serverRel = await res.json();
    if (!serverRel?.buildId) return;

    if (!state.clientBuildId) {
      state.clientBuildId = serverRel.buildId;
      return;
    }

    if (serverRel.buildId !== state.clientBuildId) {
      state.availableRelease = serverRel;
      renderUpdateBanner(serverRel, { forceShow: manual });
      if (manual) {
        showToast("新しいアップデートが見つかりました！");
      }
    } else {
      $("updateBanner")?.classList.add("hidden");
      $("btnPendingUpdateChip")?.classList.add("hidden");
      if (manual) {
        showToast(`すでに最新バージョンです（v${serverRel.version}）`);
      }
    }
  } catch {
    if (manual) showToast("アップデート確認に失敗しました（通信状態をご確認ください）");
  }
}

let updateWatcherStarted = false;
let lastUpdateCheckAt = 0;

function startUpdateWatcher() {
  if (updateWatcherStarted) return;
  updateWatcherStarted = true;

  const throttledCheck = () => {
    const now = Date.now();
    if (now - lastUpdateCheckAt < 30_000) return;
    lastUpdateCheckAt = now;
    checkForAppUpdate({ manual: false });
  };

  setInterval(throttledCheck, 180_000);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") throttledCheck();
  });
  window.addEventListener("pagehide", () => {
    saveWorkspaceDraft();
    if (localStorage.getItem(UPDATE_DEFERRED_KEY)) {
      clearStaticCachesOnly();
    }
  });
}

/* ============================================================================
 * 素材データベース（CSV / MD一括取込・個別検索・派生実績） ＆ 1ヶ月100本企画エンジン
 * ============================================================================ */

const CORPUS_TYPE_LABELS = {
  short: "通常ポスト",
  long: "長文ポスト",
  thread: "スレッド",
  quote: "引用ポスト",
  article: "記事",
};

const CORPUS_FUNNEL_LABELS = {
  all: "全段階対応",
  awareness: "認知・興味",
  education: "教育・常識破壊",
  trust: "信頼・比較",
  conversion: "販売・オファー",
};

const CSV_MAPPING_FIELDS = [
  { key: "originalText", label: "原文（必須）" },
  { key: "contentType", label: "種別" },
  { key: "funnelFit", label: "ファネル段階" },
  { key: "whatWorked", label: "何が良かったか" },
  { key: "buzzFactor", label: "バズった要因" },
  { key: "growthPoint", label: "伸びたポイント" },
  { key: "hookType", label: "フックの型" },
  { key: "derivativeText", label: "派生バズ投稿" },
  { key: "derivativeWhy", label: "派生で伸びた理由・実績" },
  { key: "impressions", label: "インプ数" },
  { key: "likes", label: "いいね数" },
  { key: "bookmarks", label: "保存数" },
  { key: "tags", label: "タグ" },
  { key: "sourceUrl", label: "元URL" },
];

async function readTextFileSmartEncoding(file) {
  const buf = await file.arrayBuffer();
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(buf);
  } catch {
    try {
      return new TextDecoder("shift-jis").decode(buf);
    } catch {
      return new TextDecoder("utf-8").decode(buf);
    }
  }
}

function parseClientDelimitedText(rawText = "") {
  const cleanText = String(rawText || "").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  if (!cleanText.trim()) return { delimiter: ",", rows: [] };
  const firstLine = cleanText.split("\n")[0] || "";
  const delimiter = (firstLine.match(/\t/g) || []).length > (firstLine.match(/,/g) || []).length ? "\t" : ",";
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < cleanText.length; i += 1) {
    const ch = cleanText[i];
    const next = cleanText[i + 1];
    if (inQuotes) {
      if (ch === '"') {
        if (next === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      if (row.some((c) => String(c || "").trim() !== "")) rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  row.push(field);
  if (row.some((c) => String(c || "").trim() !== "")) rows.push(row);
  return { delimiter, rows };
}

function guessClientCsvMapping(headers = []) {
  const mapping = {};
  CSV_MAPPING_FIELDS.forEach((f) => {
    mapping[f.key] = "";
  });
  const norm = headers.map((h, idx) => ({ idx, low: String(h ?? "").trim().toLowerCase() }));
  const find = (res) => {
    for (const re of res) {
      const hit = norm.find((h) => re.test(h.low));
      if (hit) return String(hit.idx);
    }
    return "";
  };
  mapping.originalText = find([/^原文$/, /元投稿|投稿本文|元ポスト|original|text|body|content|本文/]);
  mapping.contentType = find([/種別|タイプ|形式|type|format|media/]);
  mapping.funnelFit = find([/ファネル|段階|目的|funnel|stage/]);
  mapping.whatWorked = find([/何が良かった|良かった点|魅力|what.?worked|good/]);
  mapping.buzzFactor = find([/バズ要因|バズった要因|バズ理由|buzz/]);
  mapping.growthPoint = find([/伸びたポイント|伸びポイント|構成|growth|insight|分析/]);
  mapping.hookType = find([/フック|1行目|hook/]);
  mapping.derivativeText = find([/派生.*投稿|派生.*本文|模倣.*投稿|derivative.*text|derived/]);
  mapping.derivativeWhy = find([/派生.*理由|派生.*実績|派生.*要因|derivative.*(why|metric)/]);
  mapping.impressions = find([/インプ|imp|表示回数|view/]);
  mapping.likes = find([/いいね|like|fav/]);
  mapping.bookmarks = find([/保存|ブックマーク|bookmark|save/]);
  mapping.tags = find([/タグ|キーワード|tag|keyword|テーマ/]);
  mapping.sourceUrl = find([/url|リンク|link/]);
  if (!mapping.originalText && norm.length > 0) mapping.originalText = "0";
  return mapping;
}

function switchBuzzDbSubTab(tabName) {
  state.buzzDbSubTab = tabName;
  document.querySelectorAll("#buzzDbSubTabs .filter-pill").forEach((b) => {
    b.classList.toggle("active", b.dataset.bdbtab === tabName);
  });
  ["corpus", "import", "skeletons"].forEach((name) => {
    $(`subpanel-${name}`)?.classList.toggle("hidden", name !== tabName);
  });
  if (tabName === "corpus" && !state.corpusLoadedOnce) {
    loadCorpusList();
  }
}

async function loadCorpusList() {
  const listEl = $("corpusListPane");
  if (listEl) listEl.innerHTML = buildSkeletonListHtml(5);
  try {
    const q = encodeURIComponent(($("corpusSearchInput")?.value || "").trim());
    const type = encodeURIComponent($("corpusTypeFilter")?.value || "all");
    const funnel = encodeURIComponent($("corpusFunnelFilter")?.value || "all");
    const member = encodeURIComponent($("corpusMemberFilter")?.value || "all");
    const visibility = encodeURIComponent($("corpusVisibilityFilter")?.value || "all");
    const hasDeriv = $("chkCorpusHasDeriv")?.checked ? "1" : "0";
    const res = await api(
      `/api/corpus?q=${q}&type=${type}&funnel=${funnel}&member=${member}&visibility=${visibility}&hasDerivatives=${hasDeriv}&limit=150`
    );
    state.corpusItems = Array.isArray(res.items) ? res.items : [];
    state.corpusTotalFiltered = Number(res.totalFiltered || 0);
    state.corpusTotalAll = Number(res.totalAll || 0);
    state.corpusCountsByType = res.countsByType || {};
    state.corpusLoadedOnce = true;
    if (!state.activeCorpusId || !state.corpusItems.some((c) => c.id === state.activeCorpusId)) {
      state.activeCorpusId = state.corpusItems[0]?.id || null;
    }
    renderCorpusExplorer();
    renderNavBadges();
  } catch (err) {
    showToast(`素材DBの取得に失敗しました: ${err.message}`);
  }
}

function renderCorpusExplorer() {
  const listEl = $("corpusListPane");
  const detailEl = $("corpusDetailPane");
  if (!listEl || !detailEl) return;

  if (!state.corpusItems.length) {
    listEl.innerHTML = `<div style="padding:18px;color:var(--text-muted);font-size:13px;">まだ素材がありません。「CSV / MD一括取込」または「＋ 素材を1件追加」から登録できます。</div>`;
    detailEl.innerHTML = `<div style="padding:20px;color:var(--text-muted);font-size:13px;">ここに素材の原文・バズ要因・派生実績が表示されます。</div>`;
    return;
  }

  const sortedItems = [...state.corpusItems];
  if (state.corpusSort === "liked") {
    sortedItems.sort((a, b) => Number(isFavoritedItem(b.id)) - Number(isFavoritedItem(a.id)));
  } else if (state.corpusSort === "imp_desc") {
    sortedItems.sort((a, b) => (Number(b.metrics?.impressions || 0) || 0) - (Number(a.metrics?.impressions || 0) || 0));
  } else if (state.corpusSort === "deriv_desc") {
    sortedItems.sort((a, b) => (b.derivatives?.length || 0) - (a.derivatives?.length || 0));
  } else {
    sortedItems.sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")));
  }

  const prevCorpusScroll = listEl.scrollTop;
  listEl.innerHTML = sortedItems
    .map((item) => {
      const active = item.id === state.activeCorpusId ? "active" : "";
      const typeLabel = CORPUS_TYPE_LABELS[item.contentType] || item.contentType;
      const derivCount = Array.isArray(item.derivatives) ? item.derivatives.length : 0;
      const imp = item.metrics?.impressions ? `${Number(item.metrics.impressions).toLocaleString()} imp` : "";
      const liked = isFavoritedItem(item.id);
      const has2Axis = hasValidTwoAxisData(item.twoAxisAnalysis);
      const isMine = item.isMine !== false && item.ownerToken !== "public_seed";
      return `
      <div class="fl-row-swipe-wrap" ${isMine ? `data-swipe-id="${escapeHtml(item.id)}"` : ""}>
        <div class="fl-row ${active}" data-corpid="${escapeHtml(item.id)}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:3px;flex-wrap:wrap;">
            <div style="display:inline-flex;align-items:center;gap:4px;flex-wrap:wrap;">
              <span class="type-badge t-${escapeHtml(item.contentType)}">${escapeHtml(typeLabel)}</span>
              ${item.authorName ? `<span class="sub-note" style="font-size:10.5px;">${escapeHtml(item.authorName)}</span>` : ""}
              ${item.visibility === "private" ? `<span style="font-size:10.5px;color:var(--amber);font-weight:700;">個人限定</span>` : ""}
              ${has2Axis ? `<span class="tag tag-jade" style="font-size:10px;padding:1px 5px;">2軸済</span>` : ""}
            </div>
            <div style="display:flex;align-items:center;gap:5px;">
              <span style="font-size:11px;color:var(--text-muted);">
                ${imp ? `${escapeHtml(imp)} ・ ` : ""}${derivCount ? `派生${derivCount}件` : CORPUS_FUNNEL_LABELS[item.funnelFit] || "全段階"}
              </span>
              <button class="btn-like-heart ${liked ? "is-liked" : ""}" data-like-id="${escapeHtml(item.id)}" type="button" data-tip="お気に入り" aria-label="お気に入り">${ico(liked ? "heartFill" : "heart", 13)}</button>
            </div>
          </div>
          <div class="fl-title">${escapeHtml(item.title || "無題素材")}</div>
        </div>
        ${isMine ? `<button class="swipe-delete-action" data-swipe-del="${escapeHtml(item.id)}" type="button">削除</button>` : ""}
      </div>`;
    })
    .join("");
  if (prevCorpusScroll > 0) listEl.scrollTop = prevCorpusScroll;

  listEl.querySelectorAll(".fl-row[data-corpid]").forEach((row) => {
    row.addEventListener("click", () => {
      state.activeCorpusId = row.dataset.corpid;
      renderCorpusExplorer();
    });
  });

  listEl.querySelectorAll(".btn-like-heart[data-like-id]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleFavoriteWithBurst(btn.dataset.likeId, btn);
    });
  });

  attachSwipeToDelete(listEl, async (id) => {
    await api(`/api/corpus/${encodeURIComponent(id)}`, { method: "DELETE" });
    await loadCorpusList();
    showToast("素材を削除しました");
  });

  const activeItem = state.corpusItems.find((c) => c.id === state.activeCorpusId) || state.corpusItems[0];
  if (!activeItem) return;

  const isMine = activeItem.isMine !== false && activeItem.ownerToken !== "public_seed";
  const isArtCorpus = activeItem.contentType === "article";
  const a = activeItem.analysis || {};
  const m = activeItem.metrics || {};
  const derivs = Array.isArray(activeItem.derivatives) ? activeItem.derivatives : [];
  const derivHtml = derivs.length
    ? derivs
        .map(
          (d, idx) => `
      <div class="strategy-box" style="margin-bottom:8px;">
        <div style="display:flex;justify-content:space-between;font-size:11.5px;color:var(--text-muted);margin-bottom:4px;">
          <strong>派生成功例 #${idx + 1}</strong>
          <span>${escapeHtml(d.metricsNote || "")}</span>
        </div>
        <div style="white-space:pre-wrap;font-size:13px;margin-bottom:4px;">${escapeHtml(d.text)}</div>
        ${d.whyWorked ? `<div style="font-size:12px;color:var(--text-secondary);">伸びた理由: ${escapeHtml(d.whyWorked)}</div>` : ""}
      </div>`
        )
        .join("")
    : `<div style="font-size:12.5px;color:var(--text-muted);margin-bottom:8px;">まだ派生投稿の実績はありません。下から追加できます。</div>`;

  detailEl.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div class="team-reuse-bar">
        <div class="pill-group">
          <span class="type-badge t-${escapeHtml(activeItem.contentType)}">${escapeHtml(CORPUS_TYPE_LABELS[activeItem.contentType] || activeItem.contentType)}</span>
          <span class="tag">${escapeHtml(CORPUS_FUNNEL_LABELS[activeItem.funnelFit] || "全段階対応")}</span>
          ${renderAuthorAndVisBadgesHtml(activeItem, { interactiveVisAttr: isMine ? 'id="btnToggleCorpusVis"' : "" })}
          ${(activeItem.tags || []).map((t) => `<span class="tag">#${escapeHtml(t)}</span>`).join("")}
        </div>
        <div class="team-reuse-actions">
          <button id="btnCorpusSendStudio" class="btn btn-primary btn-sm" type="button">
            ${ico("pen", 14)} <span>お手本にして自分のキャラで書く</span>
          </button>
          <button id="btnCorpusDuplicateMine" class="btn btn-secondary btn-sm" type="button">
            ${ico("copy", 14)} <span>自分の制作画面に複製して開く</span>
          </button>
          ${isMine ? `<button id="btnCorpusDelete" class="btn-ico sm danger" type="button" data-tip="素材を削除（長押し）" aria-label="削除">${ico("trash", 14)}</button>` : ""}
        </div>
      </div>

      <!-- 国語表現面 × バズ面 2軸AI分析カード -->
      <div id="corpusTwoAxisBox" class="card two-axis-card">${renderTwoAxisWidgetHtml(activeItem.twoAxisAnalysis)}</div>

      <div class="inline-grid-3">
        <div class="field">
          <label>種別</label>
          <select id="editCorpusType" ${isMine ? "" : "disabled"}>
            ${Object.entries(CORPUS_TYPE_LABELS)
              .map(([k, lbl]) => `<option value="${k}" ${activeItem.contentType === k ? "selected" : ""}>${lbl}</option>`)
              .join("")}
          </select>
        </div>
        <div class="field">
          <label>ファネル向き</label>
          <select id="editCorpusFunnel" ${isMine ? "" : "disabled"}>
            ${Object.entries(CORPUS_FUNNEL_LABELS)
              .map(([k, lbl]) => `<option value="${k}" ${activeItem.funnelFit === k ? "selected" : ""}>${lbl}</option>`)
              .join("")}
          </select>
        </div>
        <div class="field">
          <label>タグ（カンマ区切り）</label>
          <input id="editCorpusTags" type="text" value="${escapeHtml((activeItem.tags || []).join(", "))}" ${isMine ? "" : "readonly"} />
        </div>
      </div>

      <div class="field">
        <label>原文（インプ:${m.impressions ?? "-"} / いいね:${m.likes ?? "-"} / 保存:${m.bookmarks ?? "-"}）</label>
        <textarea id="editCorpusOriginal" class="std-input" rows="6" ${isMine ? "" : "readonly"}>${escapeHtml(activeItem.originalText || "")}</textarea>
      </div>

      <div class="inline-grid-2">
        <div class="field">
          <label>何が良かったか</label>
          <textarea id="editCorpusWhatWorked" class="std-input" rows="2" ${isMine ? "" : "readonly"}>${escapeHtml(a.whatWorked || "")}</textarea>
        </div>
        <div class="field">
          <label>バズった要因</label>
          <textarea id="editCorpusBuzzFactor" class="std-input" rows="2" ${isMine ? "" : "readonly"}>${escapeHtml(a.buzzFactor || "")}</textarea>
        </div>
      </div>
      <div class="inline-grid-2">
        <div class="field">
          <label>伸びたポイント・構成</label>
          <textarea id="editCorpusGrowthPoint" class="std-input" rows="2" ${isMine ? "" : "readonly"}>${escapeHtml(a.growthPoint || "")}</textarea>
        </div>
        <div class="field">
          <label>1行目フックの型</label>
          <textarea id="editCorpusHookType" class="std-input" rows="2" ${isMine ? "" : "readonly"}>${escapeHtml(a.hookType || "")}</textarea>
        </div>
      </div>

      ${
        isMine
          ? `<div style="display:flex;justify-content:flex-end;">
               <button id="btnCorpusSaveEdit" class="btn btn-primary btn-sm" type="button">${ico("check", 14)} 分析・原文を保存</button>
             </div>`
          : ""
      }

      <div style="border-top:1px solid var(--border);padding-top:10px;">
        <strong style="font-size:13.5px;display:block;margin-bottom:8px;">この原文を模倣して伸びた派生投稿（${derivs.length}件）</strong>
        ${derivHtml}
        ${
          isMine
            ? `<div class="inline-grid-2" style="margin-top:8px;">
                 <textarea id="addDerivText" class="std-input" rows="2" placeholder="新しく伸びた派生投稿の本文を貼る"></textarea>
                 <div style="display:flex;flex-direction:column;gap:6px;">
                   <input id="addDerivWhy" type="text" placeholder="なぜ伸びたか・インプ等の実績メモ" />
                   <button id="btnAddCorpusDeriv" class="btn btn-secondary btn-sm" type="button">＋ 派生実績を追加保存</button>
                 </div>
               </div>`
            : ""
        }
      </div>
    </div>`;

  bindTwoAxisAnalyzeButton($("corpusTwoAxisBox"), {
    targetKind: "corpus",
    targetId: activeItem.id,
    getText: () => $("editCorpusOriginal")?.value || activeItem.originalText || "",
    mediaType: isArtCorpus ? "article" : "post",
    title: activeItem.title || "",
    onUpdated: (ta) => {
      activeItem.twoAxisAnalysis = ta;
      renderCorpusExplorer();
    },
  });

  $("btnToggleCorpusVis")?.addEventListener("click", async () => {
    const nextVis = activeItem.visibility === "private" ? "group" : "private";
    await api(`/api/corpus/${encodeURIComponent(activeItem.id)}`, {
      method: "PUT",
      body: JSON.stringify({ ...activeItem, visibility: nextVis }),
    });
    await loadCorpusList();
    showToast(nextVis === "private" ? "個人限定に変更しました" : "チーム共有に変更しました");
  });

  $("btnCorpusSendStudio")?.addEventListener("click", () => {
    useItemAsModelWithMyChar({
      text: $("editCorpusOriginal")?.value || activeItem.originalText || "",
      mediaType: isArtCorpus ? "article" : "post",
      subType: isArtCorpus ? "𝕏記事" : activeItem.contentType === "thread" ? "スレッド" : activeItem.contentType === "long" ? "長文ポスト" : "短文ポスト",
      authorName: activeItem.authorName || "",
    });
  });

  $("btnCorpusDuplicateMine")?.addEventListener("click", async () => {
    await duplicateItemToMyStudio({
      text: $("editCorpusOriginal")?.value || activeItem.originalText || "",
      mediaType: isArtCorpus ? "article" : "post",
      subType: isArtCorpus ? "𝕏記事" : activeItem.contentType === "thread" ? "スレッド" : activeItem.contentType === "long" ? "長文ポスト" : "短文ポスト",
      twoAxisAnalysis: activeItem.twoAxisAnalysis || null,
      sourceAuthor: activeItem.authorName || "",
    });
  });

  $("btnCorpusSaveEdit")?.addEventListener("click", async () => {
    try {
      const payload = {
        ...activeItem,
        contentType: $("editCorpusType").value,
        funnelFit: $("editCorpusFunnel").value,
        tags: $("editCorpusTags").value,
        originalText: $("editCorpusOriginal").value,
        analysis: {
          ...(activeItem.analysis || {}),
          whatWorked: $("editCorpusWhatWorked").value,
          buzzFactor: $("editCorpusBuzzFactor").value,
          growthPoint: $("editCorpusGrowthPoint").value,
          hookType: $("editCorpusHookType").value,
        },
      };
      await api(`/api/corpus/${encodeURIComponent(activeItem.id)}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      await loadCorpusList();
      showToast("素材データを更新しました");
    } catch (err) {
      alert(err.message);
    }
  });

  $("btnAddCorpusDeriv")?.addEventListener("click", async () => {
    const text = ($("addDerivText")?.value || "").trim();
    const whyWorked = ($("addDerivWhy")?.value || "").trim();
    if (!text) return showToast("派生投稿の本文を入力してください");
    try {
      const nextDerivs = [
        ...(activeItem.derivatives || []),
        { text, whyWorked, metricsNote: "", createdAt: new Date().toISOString() },
      ];
      await api(`/api/corpus/${encodeURIComponent(activeItem.id)}`, {
        method: "PUT",
        body: JSON.stringify({ ...activeItem, derivatives: nextDerivs }),
      });
      await loadCorpusList();
      showToast("派生バズ実績を追加しました");
    } catch (err) {
      alert(err.message);
    }
  });

  $("btnCorpusDelete")?.addEventListener("click", async (e) => {
    if (!e._fromHold && !confirm(`素材「${activeItem.title}」を削除しますか？`)) return;
    try {
      await api(`/api/corpus/${encodeURIComponent(activeItem.id)}`, { method: "DELETE" });
      await loadCorpusList();
      showToast("素材を削除しました");
    } catch (err) {
      alert(err.message);
    }
  });
}

function renderCsvMappingCard() {
  const card = $("csvMappingCard");
  if (!card) return;
  const parsed = state.csvImportParsed;
  if (!parsed || !parsed.rows?.length) {
    card.classList.add("hidden");
    return;
  }
  card.classList.remove("hidden");
  const headers = parsed.headers || [];
  const dataRows = parsed.dataRows || [];
  $("csvMappingTitle").textContent = `CSV列の対応づけ（${parsed.fileName} ／ ${dataRows.length}件検出）`;

  const optHtml = (selectedIdx) =>
    `<option value="">（使わない）</option>` +
    headers
      .map(
        (h, i) =>
          `<option value="${i}" ${String(selectedIdx) === String(i) ? "selected" : ""}>列${i + 1}: ${escapeHtml(String(h || "").slice(0, 24))}</option>`
      )
      .join("");

  $("csvMappingGrid").innerHTML = CSV_MAPPING_FIELDS.map(
    (f) => `
    <div class="field">
      <label>${escapeHtml(f.label)}</label>
      <select class="csv-map-select" data-mapkey="${f.key}">
        ${optHtml(state.csvImportMapping[f.key] ?? "")}
      </select>
    </div>`
  ).join("");

  $("csvMappingGrid").querySelectorAll(".csv-map-select").forEach((sel) => {
    sel.addEventListener("change", () => {
      state.csvImportMapping[sel.dataset.mapkey] = sel.value;
    });
  });

  const previewRows = dataRows.slice(0, 3);
  $("csvPreviewWrap").innerHTML = `
    <table class="csv-preview-table">
      <thead><tr>${headers.map((h, i) => `<th>列${i + 1}: ${escapeHtml(String(h || ""))}</th>`).join("")}</tr></thead>
      <tbody>
        ${previewRows
          .map((r) => `<tr>${headers.map((_, i) => `<td>${escapeHtml(String(r[i] ?? "").slice(0, 80))}</td>`).join("")}</tr>`)
          .join("")}
      </tbody>
    </table>`;
}

function renderMdBatchCard() {
  const card = $("mdBatchCard");
  if (!card) return;
  const files = state.mdBatchFiles || [];
  if (!files.length) {
    card.classList.add("hidden");
    return;
  }
  card.classList.remove("hidden");
  $("mdBatchTitle").textContent = `Markdown / テキスト一括プレビュー（${files.length}ファイル）`;
  $("mdBatchPreviewList").innerHTML = files
    .map(
      (f) => `
    <div class="strategy-box">
      <strong>${escapeHtml(f.name)}</strong>（${f.content.length}字）
      <div style="font-size:12px;color:var(--text-muted);margin-top:3px;">${escapeHtml(f.content.slice(0, 120).replace(/\n+/g, " "))}</div>
    </div>`
    )
    .join("");
}

async function handleCorpusImportFiles(fileList) {
  const files = [...(fileList || [])];
  if (!files.length) return;
  const csvFiles = files.filter((f) => /\.(csv|tsv)$/i.test(f.name));
  const mdFiles = files.filter((f) => /\.(md|txt)$/i.test(f.name));

  if (csvFiles.length) {
    const firstCsv = csvFiles[0];
    const text = await readTextFileSmartEncoding(firstCsv);
    const { rows } = parseClientDelimitedText(text);
    if (rows.length < 1) {
      showToast("CSV内にデータ行が見つかりませんでした");
    } else {
      const headers = rows[0];
      const dataRows = rows.length > 1 ? rows.slice(1) : rows;
      state.csvImportParsed = { fileName: firstCsv.name, headers, dataRows, rows };
      state.csvImportMapping = guessClientCsvMapping(headers);
      renderCsvMappingCard();
    }
  }

  if (mdFiles.length) {
    const loaded = [];
    for (const f of mdFiles) {
      const content = await readTextFileSmartEncoding(f);
      if (content.trim()) loaded.push({ name: f.name, content });
    }
    state.mdBatchFiles = loaded;
    renderMdBatchCard();
  }
}

/* ==================== 1ヶ月100本企画ビュー ==================== */

function getCampaignMixInputsFromUi() {
  return {
    characterId: state.activeCharId || getActiveCharacter()?.id || "",
    keywordTheme: ($("campKeywordTheme")?.value || "").trim(),
    trendOutlook: ($("campTrendOutlook")?.value || "").trim(),
    targetPersona: ($("campTargetPersona")?.value || "").trim(),
    productOffer: ($("campProductOffer")?.value || "").trim(),
    extraRule: ($("campExtraRule")?.value || "").trim(),
    daysCount: Number($("campDaysCount")?.value || 30),
    mixCounts: {
      short: Number($("campMixShort")?.value || 0),
      long: Number($("campMixLong")?.value || 0),
      thread: Number($("campMixThread")?.value || 0),
      quote: Number($("campMixQuote")?.value || 0),
      article: Number($("campMixArticle")?.value || 0),
    },
  };
}

function updateCampaignMixTotalUi() {
  const m = getCampaignMixInputsFromUi().mixCounts;
  const total = (m.short || 0) + (m.long || 0) + (m.thread || 0) + (m.quote || 0) + (m.article || 0);
  if ($("campMixTotalLabel")) $("campMixTotalLabel").textContent = String(total);
}

function fillCampaignInputsToUi(campaign = null) {
  if (!campaign) {
    if ($("campKeywordTheme")) $("campKeywordTheme").value = "";
    if ($("campTrendOutlook")) $("campTrendOutlook").value = "";
    if ($("campTargetPersona")) $("campTargetPersona").value = "";
    if ($("campProductOffer")) $("campProductOffer").value = "";
    if ($("campExtraRule")) $("campExtraRule").value = "";
    if ($("campDaysCount")) $("campDaysCount").value = "30";
    if ($("campMixShort")) $("campMixShort").value = "54";
    if ($("campMixLong")) $("campMixLong").value = "16";
    if ($("campMixThread")) $("campMixThread").value = "10";
    if ($("campMixQuote")) $("campMixQuote").value = "16";
    if ($("campMixArticle")) $("campMixArticle").value = "4";
    updateCampaignMixTotalUi();
    return;
  }
  const inp = campaign.inputs || {};
  const mix = inp.mixCounts || {};
  if ($("campKeywordTheme")) $("campKeywordTheme").value = inp.keywordTheme || "";
  if ($("campTrendOutlook")) $("campTrendOutlook").value = inp.trendOutlook || "";
  if ($("campTargetPersona")) $("campTargetPersona").value = inp.targetPersona || "";
  if ($("campProductOffer")) $("campProductOffer").value = inp.productOffer || "";
  if ($("campExtraRule")) $("campExtraRule").value = inp.extraRule || "";
  if ($("campDaysCount")) $("campDaysCount").value = String(inp.daysCount || 30);
  if ($("campMixShort")) $("campMixShort").value = String(mix.short ?? 54);
  if ($("campMixLong")) $("campMixLong").value = String(mix.long ?? 16);
  if ($("campMixThread")) $("campMixThread").value = String(mix.thread ?? 10);
  if ($("campMixQuote")) $("campMixQuote").value = String(mix.quote ?? 16);
  if ($("campMixArticle")) $("campMixArticle").value = String(mix.article ?? 4);
  updateCampaignMixTotalUi();
}

async function loadCampaignDetail(campaignId) {
  if (!campaignId) {
    state.activeCampaign = null;
    state.activeCampaignItems = [];
    state.activeCampaignItemId = null;
    fillCampaignInputsToUi(null);
    if ($("campaignStep1Box")) $("campaignStep1Box").open = true;
    renderCampaignsView();
    return;
  }
  try {
    const res = await api(`/api/campaigns/${encodeURIComponent(campaignId)}`);
    state.activeCampaign = res.campaign;
    state.activeCampaignItems = Array.isArray(res.items) ? res.items : [];
    state.activeCampaignItemId = state.activeCampaignItems[0]?.id || null;
    fillCampaignInputsToUi(res.campaign);
    if ($("campaignStep1Box") && state.activeCampaignItems.length > 0) {
      $("campaignStep1Box").open = false;
    }
    renderCampaignsView();
  } catch (err) {
    showToast(`企画の読込に失敗しました: ${err.message}`);
  }
}

function renderCampaignsView() {
  const select = $("campaignSelect");
  if (select) {
    const camps = state.campaignsSummary || [];
    select.innerHTML =
      `<option value="">＋ 新しい1ヶ月企画を作成</option>` +
      camps
        .map((c) => {
          const p = c.progress || {};
          const suffix = p.totalCount ? ` (${p.doneCount || 0}/${p.totalCount})` : "";
          return `<option value="${escapeHtml(c.id)}" ${state.activeCampaign?.id === c.id ? "selected" : ""}>${escapeHtml(c.title || "無題企画")}${suffix}</option>`;
        })
        .join("");
  }

  const camp = state.activeCampaign;
  const items = state.activeCampaignItems || [];
  $("btnDeleteCampaign")?.classList.toggle("hidden", !camp);
  $("btnExportCampaignCsv")?.classList.toggle("hidden", items.length === 0);
  $("btnExportCampaignMd")?.classList.toggle("hidden", items.length === 0);

  if ($("campaignStep1Badge")) {
    $("campaignStep1Badge").textContent = camp ? "設計済" : "未作成";
  }

  const step2 = $("campaignStep2Box");
  const step3 = $("campaignStep3Box");
  if (!camp) {
    step2?.classList.add("hidden");
    step3?.classList.add("hidden");
    return;
  }

  step2?.classList.remove("hidden");
  const st = camp.strategy || {};
  if ($("campStrategyTitle")) $("campStrategyTitle").textContent = camp.title || st.campaignTitle || "1ヶ月戦略";
  if ($("campStrategyCharTag")) $("campStrategyCharTag").textContent = camp.characterName || "";
  if ($("campBlueprintStatusLabel")) {
    $("campBlueprintStatusLabel").textContent = items.length ? `骨子 ${items.length}枠 作成済` : "次のステップ：30日カレンダー骨子を作成";
  }
  if ($("btnGenerateBlueprint")) {
    $("btnGenerateBlueprint").textContent = items.length ? "② カレンダー骨子を作り直す" : "② 30日間・カレンダー骨子を作成";
  }

  const weeksHtml = (st.weeklyPlan || [])
    .map(
      (w) => `
    <div class="strategy-box">
      <h4>${escapeHtml(w.stageLabel || `Week ${w.week}`)}</h4>
      <div style="margin-bottom:4px;"><strong>狙い:</strong> ${escapeHtml(w.goal || "")}</div>
      <div style="color:var(--text-secondary);font-size:12px;">${(w.mainTopics || []).map((t) => `・${escapeHtml(t)}`).join("<br>")}</div>
    </div>`
    )
    .join("");

  const quotesHtml = (st.quoteStrategy || [])
    .map((q) => `<li><strong>${escapeHtml(q.patternName || "")}:</strong> ${escapeHtml(q.targetPostType || "")} → ${escapeHtml(q.howToAngle || "")}</li>`)
    .join("");

  if ($("campStrategyContent")) {
    $("campStrategyContent").innerHTML = `
      <div class="strategy-summary-grid">
        <div class="strategy-box">
          <h4>1ヶ月コンセプト ＆ トレンド橋渡し</h4>
          <div>${escapeHtml(st.coreConcept || "")}</div>
          <div style="margin-top:6px;color:var(--text-secondary);">${escapeHtml(st.trendBridge || "")}</div>
        </div>
        <div class="strategy-box">
          <h4>ターゲット心理 ＆ 引用・記事導線</h4>
          <div><strong>悩み:</strong> ${escapeHtml(st.targetPainMap?.surfacePain || "")} ／ <strong>本音:</strong> ${escapeHtml(st.targetPainMap?.hiddenDesire || "")}</div>
          ${quotesHtml ? `<ul style="margin:5px 0 0 16px;padding:0;font-size:12px;">${quotesHtml}</ul>` : ""}
          ${st.articleStrategy ? `<div style="margin-top:5px;font-size:12px;color:var(--text-secondary);"><strong>記事戦略:</strong> ${escapeHtml(st.articleStrategy)}</div>` : ""}
        </div>
      </div>
      <div class="strategy-weeks-grid">${weeksHtml}</div>`;
  }

  if (!items.length) {
    step3?.classList.add("hidden");
    return;
  }
  step3?.classList.remove("hidden");

  const doneCount = items.filter((it) => it.status !== "planned").length;
  const totalCount = items.length;
  const pct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
  if ($("campProgressText")) $("campProgressText").textContent = `本文生成：${doneCount} / ${totalCount} 本（${pct}%）`;
  if ($("campProgressFill")) $("campProgressFill").style.width = `${pct}%`;

  const btnStart = $("btnStartBatchGen");
  const btnPause = $("btnPauseBatchGen");
  if (btnStart) {
    btnStart.disabled = state.campaignBatchRunning || doneCount >= totalCount;
    btnStart.textContent =
      doneCount >= totalCount
        ? "全枠の本文生成が完了しました"
        : doneCount > 0
          ? `続きから再開（残り${totalCount - doneCount}本）`
          : "本文を順次生成スタート";
  }
  if (btnPause) {
    btnPause.classList.toggle("hidden", !state.campaignBatchRunning);
  }

  const weekFilter = state.campaignWeekFilter || "all";
  const typeFilter = state.campaignTypeFilter || "all";
  const statusFilter = state.campaignStatusFilter || "all";

  const filteredItems = items.filter((it) => {
    const wk = Math.min(4, Math.ceil(Number(it.dayNumber || 1) / 7));
    if (weekFilter !== "all" && String(wk) !== String(weekFilter)) return false;
    if (typeFilter !== "all" && it.itemType !== typeFilter) return false;
    if (statusFilter === "planned" && it.status !== "planned") return false;
    if (statusFilter === "done" && (it.status === "planned" || it.status === "posted")) return false;
    if (statusFilter === "posted" && it.status !== "posted") return false;
    return true;
  });

  if (state.campaignSort === "planned_first") {
    filteredItems.sort((a, b) => (a.status === "planned" ? 0 : 1) - (b.status === "planned" ? 0 : 1) || a.slotIndex - b.slotIndex);
  } else if (state.campaignSort === "done_first") {
    filteredItems.sort((a, b) => (a.status !== "planned" ? 0 : 1) - (b.status !== "planned" ? 0 : 1) || a.slotIndex - b.slotIndex);
  } else if (state.campaignSort === "type") {
    filteredItems.sort((a, b) => String(a.itemType).localeCompare(String(b.itemType)) || a.slotIndex - b.slotIndex);
  } else {
    filteredItems.sort((a, b) => Number(a.slotIndex || 0) - Number(b.slotIndex || 0));
  }

  if (!state.activeCampaignItemId || !filteredItems.some((it) => it.id === state.activeCampaignItemId)) {
    state.activeCampaignItemId = filteredItems[0]?.id || null;
  }

  const listEl = $("campaignSlotList");
  const detailEl = $("campaignSlotDetail");
  if (!listEl || !detailEl) return;

  if (!filteredItems.length) {
    listEl.innerHTML = `<div style="padding:18px;font-size:13px;color:var(--text-muted);">条件に一致する枠がありません。</div>`;
    detailEl.innerHTML = "";
    return;
  }

  let lastDay = -1;
  listEl.innerHTML = filteredItems
    .map((it) => {
      const dayHeader =
        it.dayNumber !== lastDay
          ? `<div class="day-group-header">Day ${it.dayNumber}</div>`
          : "";
      lastDay = it.dayNumber;
      const active = it.id === state.activeCampaignItemId ? "active" : "";
      const typeLabel = CORPUS_TYPE_LABELS[it.itemType] || it.itemType;
      const statusIcon =
        it.status === "posted"
          ? `<span style="color:var(--jade);" data-tip="投稿済">${ico("send", 13)}</span>`
          : it.status !== "planned"
            ? `<span style="color:var(--jade);" data-tip="生成済">${ico("check", 13)}</span>`
            : `<span style="color:var(--text-muted);" data-tip="未生成">${ico("clock", 13)}</span>`;
      const previewTitle =
        it.bodyText
          ? String(it.bodyText).split(/\r?\n/)[0].replace(/^#+\s*/, "").slice(0, 44)
          : it.brief?.angleTitle || "骨子設計中";
      return `
      ${dayHeader}
      <div class="fl-row ${active}" data-ciid="${escapeHtml(it.id)}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:3px;">
          <div style="display:flex;align-items:center;gap:5px;">
            <span class="type-badge t-${escapeHtml(it.itemType)}">${escapeHtml(typeLabel)}</span>
            <span style="font-size:11px;color:var(--text-muted);">#${it.slotIndex} ${escapeHtml(it.timeLabel || "")}</span>
          </div>
          <span style="font-size:11px;">${statusIcon}</span>
        </div>
        <div class="fl-title">${escapeHtml(previewTitle)}</div>
        ${it.corpusTitle ? `<div style="font-size:11px;color:var(--text-muted);margin-top:2px;display:flex;align-items:center;gap:4px;">${ico("database", 11)} ${escapeHtml(it.corpusTitle.slice(0, 28))}</div>` : ""}
      </div>`;
    })
    .join("");

  listEl.querySelectorAll(".fl-row[data-ciid]").forEach((row) => {
    row.addEventListener("click", () => {
      state.activeCampaignItemId = row.dataset.ciid;
      renderCampaignsView();
    });
  });

  const activeItem = filteredItems.find((it) => it.id === state.activeCampaignItemId) || filteredItems[0];
  if (!activeItem) return;

  const brief = activeItem.brief || {};
  const isQuote = activeItem.itemType === "quote";
  const isArticle = activeItem.itemType === "article";
  const funnelLabel =
    { awareness: "認知・興味", education: "教育・常識破壊", trust: "信頼・比較", conversion: "販売・オファー" }[
      activeItem.funnelStage
    ] || activeItem.funnelStage;

  detailEl.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:11px;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <span class="type-badge t-${escapeHtml(activeItem.itemType)}">${escapeHtml(CORPUS_TYPE_LABELS[activeItem.itemType] || activeItem.itemType)}</span>
          <strong>Day ${activeItem.dayNumber}（${escapeHtml(activeItem.timeLabel || "")}）/#${activeItem.slotIndex}</strong>
          <span class="tag">${escapeHtml(funnelLabel)}</span>
          ${activeItem.corpusTitle ? `<span class="tag">お手本: ${escapeHtml(activeItem.corpusTitle.slice(0, 26))}</span>` : ""}
        </div>
        <select id="slotStatusSelect" style="width:auto;padding:4px 8px;font-size:12px;">
          <option value="planned" ${activeItem.status === "planned" ? "selected" : ""}>未生成</option>
          <option value="done" ${activeItem.status === "done" || activeItem.status === "edited" ? "selected" : ""}>生成済</option>
          <option value="posted" ${activeItem.status === "posted" ? "selected" : ""}>投稿済</option>
        </select>
      </div>

      <div class="strategy-box">
        <div><strong>切り口:</strong> ${escapeHtml(brief.angleTitle || "未設計")}</div>
        ${brief.hookIdea ? `<div style="margin-top:3px;"><strong>1行目フック方針:</strong> ${escapeHtml(brief.hookIdea)}</div>` : ""}
        ${brief.keyPoint ? `<div style="margin-top:3px;color:var(--text-secondary);"><strong>核心:</strong> ${escapeHtml(brief.keyPoint)}</div>` : ""}
        ${brief.articleOutline ? `<div style="margin-top:5px;white-space:pre-wrap;font-size:12px;"><strong>記事構成案:</strong>\n${escapeHtml(brief.articleOutline)}</div>` : ""}
      </div>

      ${
        isQuote
          ? `<div class="strategy-box" style="border-color:var(--amber-border);">
              <div><strong>狙う引用元ポスト条件 ＆ 絡み方:</strong></div>
              <div style="margin:4px 0 8px;font-size:12.5px;">${escapeHtml(brief.quoteTargetRule || "")}</div>
              <div class="field">
                <label>実際に引用する相手の𝕏ポストURL（貼っておくと確認画面でそのまま引用カードが開きます）</label>
                <input id="slotQuoteUrlInput" type="url" value="${escapeHtml(activeItem.quoteUrl || "")}" placeholder="https://x.com/username/status/..." />
              </div>
            </div>`
          : ""
      }

      <div class="field">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <label>生成本文（直接編集できます）</label>
          <span id="slotCharCounter" style="font-size:12px;color:var(--text-muted);">${(activeItem.bodyText || "").length}字</span>
        </div>
        <textarea id="slotBodyEditor" class="std-input" rows="${isArticle || activeItem.itemType === "thread" ? 12 : 8}" placeholder="まだ本文が生成されていません。「本文を順次生成スタート」または「この1枠だけ生成」を押してください。">${escapeHtml(activeItem.bodyText || "")}</textarea>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
        <div style="display:flex;gap:6px;align-items:center;">
          <button id="btnSlotRegenOne" class="btn-ico sm" type="button" data-tip="この1枠だけ生成・書き直し" aria-label="1枠再生成">${ico("refresh", 14)}</button>
          <button id="btnSlotSave" class="btn btn-secondary btn-sm" type="button">${ico("check", 14)} 保存</button>
        </div>
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
          <button id="btnSlotCopy" class="btn-ico sm" type="button" data-tip="本文をコピー" aria-label="コピー">${ico("copy", 14)}</button>
          ${
            isArticle
              ? `<button id="btnSlotOpenArticleStudio" class="btn btn-primary btn-sm" type="button">${ico("fileText", 14)} 執筆本陣で全文＋図解作成</button>`
              : `<button id="btnSlotOpenStudio" class="btn-ico sm" type="button" data-tip="執筆本陣エディタへ開いて手直し" aria-label="執筆本陣で手直し">${ico("pen", 14)}</button>
                 <button id="btnSlotPostX" class="btn btn-primary btn-sm" type="button">${ico("xLogo", 14)} 確認して投稿</button>`
          }
        </div>
      </div>
    </div>`;

  $("slotBodyEditor")?.addEventListener("input", () => {
    const counter = $("slotCharCounter");
    if (!counter) return;
    const len = $("slotBodyEditor").value.length;
    const isShortish = activeItem.itemType === "short" || activeItem.itemType === "quote";
    const rem = 140 - len;
    counter.textContent = isShortish && rem < 10 ? `${len}字（残り${rem}字）` : `${len}字`;
    counter.classList.toggle("char-near-limit", isShortish && rem < 10);
  });

  const saveSlotPatch = async (extra = {}) => {
    const patch = {
      bodyText: $("slotBodyEditor")?.value ?? activeItem.bodyText,
      status: $("slotStatusSelect")?.value || activeItem.status,
      ...(isQuote && $("slotQuoteUrlInput") ? { quoteUrl: $("slotQuoteUrlInput").value.trim() } : {}),
      ...extra,
    };
    const res = await api(`/api/campaigns/${encodeURIComponent(camp.id)}/items/${encodeURIComponent(activeItem.id)}`, {
      method: "PUT",
      body: JSON.stringify(patch),
    });
    const idx = state.activeCampaignItems.findIndex((it) => it.id === activeItem.id);
    if (idx >= 0 && res.item) state.activeCampaignItems[idx] = res.item;
    if (res.campaign) state.activeCampaign = res.campaign;
    renderCampaignsView();
    return res.item;
  };

  $("slotStatusSelect")?.addEventListener("change", () => saveSlotPatch().then(() => showToast("ステータスを更新しました")));
  $("btnSlotSave")?.addEventListener("click", () => saveSlotPatch({ status: "edited" }).then(() => showToast("編集内容を保存しました")));
  $("btnSlotCopy")?.addEventListener("click", async () => {
    const txt = ($("slotBodyEditor")?.value || "").trim();
    if (!txt) return showToast("本文が空です");
    await navigator.clipboard?.writeText(txt);
    showToast("本文をコピーしました");
  });

  $("btnSlotRegenOne")?.addEventListener("click", async () => {
    const btn = $("btnSlotRegenOne");
    btn.disabled = true;
    btn.textContent = "生成中...";
    try {
      const res = await api(`/api/campaigns/${encodeURIComponent(camp.id)}/generate-batch`, {
        method: "POST",
        body: JSON.stringify({ slotIds: [activeItem.id], geminiModel: loadBrowserPrefs().geminiModel || undefined }),
      });
      if (res.campaign) state.activeCampaign = res.campaign;
      for (const u of res.updatedItems || []) {
        const idx = state.activeCampaignItems.findIndex((it) => it.id === u.id);
        if (idx >= 0) state.activeCampaignItems[idx] = u;
      }
      renderCampaignsView();
      const updatedOne = state.activeCampaignItems.find((it) => it.id === activeItem.id);
      if (updatedOne?.bodyText && $("slotBodyEditor")) {
        streamTextIntoTextarea($("slotBodyEditor"), updatedOne.bodyText);
      }
      showToast(`枠 #${activeItem.slotIndex} を生成しました`);
    } catch (err) {
      alert(err.message);
    } finally {
      btn.disabled = false;
      btn.innerHTML = ico("refresh", 14);
    }
  });

  $("btnSlotOpenStudio")?.addEventListener("click", () => {
    const txt = ($("slotBodyEditor")?.value || "").trim();
    if (!txt) return showToast("先に本文を生成してください");
    state.lastGeneration = null;
    switchMainView("studio");
    switchMode(isQuote ? "quote" : "post");
    if ($("saveStockSubType")) {
      $("saveStockSubType").value = isQuote
        ? "引用リポスト"
        : activeItem.itemType === "thread"
          ? "スレッド"
          : activeItem.itemType === "long"
            ? "長文ポスト"
            : "短文ポスト";
    }
    if (isQuote && $("quoteSourceUrl")) {
      $("quoteSourceUrl").value = ($("slotQuoteUrlInput")?.value || activeItem.quoteUrl || "").trim();
    }
    $("mainEditor").value = txt;
    updateEditorMeterAndDiff();
    updateStudioPostButtonLabel();
    $("resultState")?.classList.remove("hidden");
    $("emptyState")?.classList.add("hidden");
    showToast("執筆本陣エディタへセットしました");
  });

  $("btnSlotOpenArticleStudio")?.addEventListener("click", () => {
    const txt = ($("slotBodyEditor")?.value || brief.articleOutline || "").trim();
    switchMainView("studio");
    switchMode("article");
    if ($("articleTopic")) {
      $("articleTopic").value = [
        `【企画テーマ】${camp.inputs?.keywordTheme || ""}`,
        `【ターゲット】${camp.inputs?.targetPersona || ""}`,
        `【販売商品・導線】${camp.inputs?.productOffer || ""}`,
        "",
        txt,
      ].join("\n");
    }
    showToast("記事構成を執筆本陣の記事モードへセットしました");
  });

  $("btnSlotPostX")?.addEventListener("click", async () => {
    const txt = ($("slotBodyEditor")?.value || "").trim();
    if (!txt) return showToast("先に本文を生成してください");
    const quoteUrl = isQuote && $("slotQuoteUrlInput") ? $("slotQuoteUrlInput").value.trim() : "";
    await saveSlotPatch();
    openSendConfirmModal({
      kind: isQuote ? "quote" : "post",
      text: txt,
      quoteUrl,
    });
  });
}

function downloadCampaignCsv() {
  const camp = state.activeCampaign;
  const items = state.activeCampaignItems || [];
  if (!camp || !items.length) return;
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const headers = ["Day", "枠番号", "時間帯", "ファネル", "種別", "切り口", "参照素材", "引用狙い目条件", "引用URL", "本文", "ステータス"];
  const rows = items.map((it) => [
    it.dayNumber,
    it.slotIndex,
    it.timeLabel || "",
    it.funnelStage || "",
    CORPUS_TYPE_LABELS[it.itemType] || it.itemType,
    it.brief?.angleTitle || "",
    it.corpusTitle || "",
    it.brief?.quoteTargetRule || "",
    it.quoteUrl || "",
    it.bodyText || "",
    it.status || "",
  ]);
  const csv = "\uFEFF" + [headers.map(esc).join(","), ...rows.map((r) => r.map(esc).join(","))].join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `campaign-${camp.id}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function downloadCampaignMarkdown() {
  const camp = state.activeCampaign;
  const items = state.activeCampaignItems || [];
  if (!camp || !items.length) return;
  const st = camp.strategy || {};
  const lines = [
    `# ${camp.title || "1ヶ月100本戦略"}`,
    "",
    `- キーワード: ${camp.inputs?.keywordTheme || ""}`,
    `- ターゲット: ${camp.inputs?.targetPersona || ""}`,
    `- 商品・導線: ${camp.inputs?.productOffer || ""}`,
    "",
    `## 全体コンセプト`,
    st.coreConcept || "",
    "",
    `## 投稿一覧（全${items.length}枠）`,
  ];
  for (const it of items) {
    lines.push(
      `\n### Day ${it.dayNumber} #${it.slotIndex} [${CORPUS_TYPE_LABELS[it.itemType] || it.itemType}] ${it.brief?.angleTitle || ""}`,
      it.brief?.quoteTargetRule ? `- 引用狙い目: ${it.brief.quoteTargetRule}` : "",
      "",
      it.bodyText || "（未生成）"
    );
  }
  const blob = new Blob([lines.filter((x) => x !== undefined).join("\n")], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `campaign-${camp.id}.md`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function bindCorpusAndCampaignEvents() {
  // 素材DBサブタブ
  document.querySelectorAll("#buzzDbSubTabs .filter-pill").forEach((btn) => {
    btn.addEventListener("click", () => switchBuzzDbSubTab(btn.dataset.bdbtab));
  });
  $("btnGoCorpusImport")?.addEventListener("click", () => switchBuzzDbSubTab("import"));
  $("btnToggleAddCorpus")?.addEventListener("click", () => $("addCorpusDrawer")?.classList.toggle("hidden"));
  $("btnCancelAddCorpus")?.addEventListener("click", () => $("addCorpusDrawer")?.classList.add("hidden"));

  let corpusSearchTimer = null;
  $("corpusSearchInput")?.addEventListener("input", () => {
    clearTimeout(corpusSearchTimer);
    corpusSearchTimer = setTimeout(loadCorpusList, 250);
  });
  $("corpusTypeFilter")?.addEventListener("change", loadCorpusList);
  $("corpusFunnelFilter")?.addEventListener("change", loadCorpusList);
  $("corpusMemberFilter")?.addEventListener("change", loadCorpusList);
  $("corpusVisibilityFilter")?.addEventListener("change", loadCorpusList);
  $("chkCorpusHasDeriv")?.addEventListener("change", loadCorpusList);

  $("btnSubmitAddCorpus")?.addEventListener("click", async () => {
    const originalText = ($("newCorpusOriginal")?.value || "").trim();
    if (!originalText) {
      shakeField($("newCorpusOriginal"));
      return showToast("原文を入力してください");
    }
    try {
      await api("/api/corpus", {
        method: "POST",
        body: JSON.stringify({
          contentType: $("newCorpusType").value,
          funnelFit: $("newCorpusFunnel").value,
          visibility: $("newCorpusVisibility")?.value || "group",
          tags: $("newCorpusTags").value,
          impressions: $("newCorpusImp").value,
          originalText,
          whatWorked: $("newCorpusWhatWorked").value,
          buzzFactor: $("newCorpusBuzzFactor").value,
          growthPoint: $("newCorpusGrowthPoint").value,
          derivativeText: $("newCorpusDerivText").value,
          derivativeWhy: $("newCorpusDerivWhy").value,
        }),
      });
      $("newCorpusOriginal").value = "";
      $("newCorpusWhatWorked").value = "";
      $("newCorpusBuzzFactor").value = "";
      $("newCorpusGrowthPoint").value = "";
      $("newCorpusDerivText").value = "";
      $("newCorpusDerivWhy").value = "";
      $("addCorpusDrawer")?.classList.add("hidden");
      await loadCorpusList();
      showToast("素材DBに1件追加しました");
    } catch (err) {
      alert(err.message);
    }
  });

  // CSV / MD 一括取込
  $("corpusImportFileInput")?.addEventListener("change", async (e) => {
    await handleCorpusImportFiles(e.target.files);
    e.target.value = "";
  });

  const dropZone = $("corpusDropZone");
  if (dropZone) {
    dropZone.addEventListener("click", () => $("corpusImportFileInput")?.click());
    dropZone.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropZone.classList.add("is-dragover");
    });
    dropZone.addEventListener("dragleave", () => dropZone.classList.remove("is-dragover"));
    dropZone.addEventListener("drop", async (e) => {
      e.preventDefault();
      dropZone.classList.remove("is-dragover");
      await handleCorpusImportFiles(e.dataTransfer?.files);
    });
  }

  $("btnExecuteCsvImport")?.addEventListener("click", async () => {
    const parsed = state.csvImportParsed;
    if (!parsed?.dataRows?.length) return;
    if (state.csvImportMapping.originalText === "" || state.csvImportMapping.originalText === undefined) {
      return showToast("「原文（必須）」の列を選択してください");
    }
    const map = state.csvImportMapping;
    const defType = $("importDefaultType")?.value || "";
    const defFunnel = $("importDefaultFunnel")?.value || "all";
    const extraTags = ($("importExtraTags")?.value || "").trim();

    const items = parsed.dataRows
      .map((row) => {
        const pick = (k) => {
          const idx = map[k];
          return idx !== "" && idx !== undefined ? String(row[Number(idx)] ?? "").trim() : "";
        };
        const originalText = pick("originalText");
        if (!originalText) return null;
        return {
          originalText,
          contentType: pick("contentType") || defType,
          funnelFit: pick("funnelFit") || defFunnel,
          whatWorked: pick("whatWorked"),
          buzzFactor: pick("buzzFactor"),
          growthPoint: pick("growthPoint"),
          hookType: pick("hookType"),
          derivativeText: pick("derivativeText"),
          derivativeWhy: pick("derivativeWhy"),
          impressions: pick("impressions"),
          likes: pick("likes"),
          bookmarks: pick("bookmarks"),
          tags: [pick("tags"), extraTags].filter(Boolean).join(","),
          sourceUrl: pick("sourceUrl"),
        };
      })
      .filter(Boolean);

    if (!items.length) return showToast("取り込める行がありませんでした");

    const btn = $("btnExecuteCsvImport");
    btn.disabled = true;
    $("csvImportProgressBarWrap")?.classList.remove("hidden");
    if ($("csvImportProgressFill")) $("csvImportProgressFill").style.width = "6%";
    try {
      let totalAdded = 0;
      let totalUpdated = 0;
      for (let i = 0; i < items.length; i += 250) {
        const chunk = items.slice(i, i + 250);
        const doneSoFar = Math.min(i + 250, items.length);
        const pct = Math.max(10, Math.round((doneSoFar / items.length) * 100));
        if ($("csvImportProgressFill")) $("csvImportProgressFill").style.width = `${pct}%`;
        if ($("csvImportProgressLabel")) {
          $("csvImportProgressLabel").textContent = `登録中 ${doneSoFar} / ${items.length} 件 (${pct}%)...`;
        }
        const res = await api("/api/corpus/import", {
          method: "POST",
          body: JSON.stringify({ items: chunk }),
        });
        totalAdded += Number(res.addedCount || 0);
        totalUpdated += Number(res.updatedCount || 0);
      }
      state.csvImportParsed = null;
      renderCsvMappingCard();
      await loadCorpusList();
      switchBuzzDbSubTab("corpus");
      celebrateFirstTime("first_corpus_import");
      showToast(`CSV取込完了：新規 ${totalAdded}件 ／ 更新 ${totalUpdated}件`);
    } catch (err) {
      alert(err.message);
    } finally {
      btn.disabled = false;
      $("csvImportProgressBarWrap")?.classList.add("hidden");
      if ($("csvImportProgressFill")) $("csvImportProgressFill").style.width = "0%";
      if ($("csvImportProgressLabel")) $("csvImportProgressLabel").textContent = "";
    }
  });

  $("btnExecuteMdImport")?.addEventListener("click", async () => {
    if (!state.mdBatchFiles?.length) return;
    const btn = $("btnExecuteMdImport");
    btn.disabled = true;
    try {
      const res = await api("/api/corpus/import", {
        method: "POST",
        body: JSON.stringify({
          markdownFiles: state.mdBatchFiles,
          defaultContentType: $("importDefaultType")?.value || "",
          defaultFunnelFit: $("importDefaultFunnel")?.value || "all",
          extraTags: ($("importExtraTags")?.value || "").trim(),
        }),
      });
      state.mdBatchFiles = [];
      renderMdBatchCard();
      await loadCorpusList();
      switchBuzzDbSubTab("corpus");
      celebrateFirstTime("first_corpus_import");
      showToast(`MD一括取込完了：新規 ${res.addedCount || 0}件 ／ 更新 ${res.updatedCount || 0}件`);
    } catch (err) {
      alert(err.message);
    } finally {
      btn.disabled = false;
    }
  });

  // 1ヶ月100本企画イベント
  document.querySelectorAll(".camp-mix-input").forEach((inp) => {
    inp.addEventListener("input", updateCampaignMixTotalUi);
  });

  $("campaignSelect")?.addEventListener("change", (e) => {
    loadCampaignDetail(e.target.value);
  });

  $("btnNewCampaign")?.addEventListener("click", () => {
    loadCampaignDetail("");
  });

  $("btnDeleteCampaign")?.addEventListener("click", async (e) => {
    if (!state.activeCampaign) return;
    if (!e._fromHold && !confirm(`企画「${state.activeCampaign.title}」と100枠データを削除しますか？`)) return;
    try {
      const res = await api(`/api/campaigns/${encodeURIComponent(state.activeCampaign.id)}`, { method: "DELETE" });
      state.campaignsSummary = res.campaignsSummary || [];
      loadCampaignDetail("");
      renderNavBadges();
      showToast("企画を削除しました");
    } catch (err) {
      alert(err.message);
    }
  });

  $("btnExportCampaignCsv")?.addEventListener("click", downloadCampaignCsv);
  $("btnExportCampaignMd")?.addEventListener("click", downloadCampaignMarkdown);

  $("btnGenerateStrategy")?.addEventListener("click", async () => {
    const inputs = getCampaignMixInputsFromUi();
    if (!inputs.keywordTheme && !inputs.productOffer) {
      shakeField($("campKeywordTheme"));
      return showToast("「狙うキーワード・テーマ」または「売りたい商品」を入力してください");
    }
    const btn = $("btnGenerateStrategy");
    btn.disabled = true;
    btn.textContent = "① 戦略を設計中...";
    try {
      const res = await api("/api/campaigns", {
        method: "POST",
        body: JSON.stringify({
          ...inputs,
          geminiModel: loadBrowserPrefs().geminiModel || undefined,
        }),
      });
      state.activeCampaign = res.campaign;
      state.activeCampaignItems = [];
      state.activeCampaignItemId = null;
      state.campaignsSummary = res.campaignsSummary || [res.campaign, ...(state.campaignsSummary || [])];
      if ($("campaignStep1Box")) $("campaignStep1Box").open = false;
      renderAll();
      celebrateFirstTime("first_campaign_created");
      showToast(`1ヶ月全体戦略を設計しました（参照素材 ${res.matchedCorpusCount || 0}件）`);
    } catch (err) {
      alert(err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "① 1ヶ月戦略を設計する";
    }
  });

  $("btnGenerateBlueprint")?.addEventListener("click", async () => {
    const camp = state.activeCampaign;
    if (!camp) return;
    if (state.activeCampaignItems.length > 0 && !confirm("既存の枠を作り直しますか？（生成済みの本文もリセットされます）")) {
      return;
    }
    const btn = $("btnGenerateBlueprint");
    btn.disabled = true;
    const mix = camp.inputs?.mixCounts || {};
    const total = Math.max(
      1,
      (Number(mix.short) || 0) +
        (Number(mix.long) || 0) +
        (Number(mix.thread) || 0) +
        (Number(mix.quote) || 0) +
        (Number(mix.article) || 0) || 100
    );
    const model = loadBrowserPrefs().geminiModel || undefined;
    try {
      let reset = true;
      for (let start = 1; start <= total; start += 50) {
        const end = Math.min(total, start + 49);
        btn.textContent = `骨子生成中 (${start}〜${end}/${total})...`;
        const res = await api(`/api/campaigns/${encodeURIComponent(camp.id)}/blueprint`, {
          method: "POST",
          body: JSON.stringify({ reset, slotStart: start, slotEnd: end, geminiModel: model }),
        });
        reset = false;
        state.activeCampaign = res.campaign;
        state.activeCampaignItems = res.items || [];
        renderCampaignsView();
      }
      state.activeCampaignItemId = state.activeCampaignItems[0]?.id || null;
      renderCampaignsView();
      showToast(`${state.activeCampaignItems.length}枠のカレンダー骨子を作成しました`);
    } catch (err) {
      alert(err.message);
    } finally {
      btn.disabled = false;
      renderCampaignsView();
    }
  });

  $("btnStartBatchGen")?.addEventListener("click", async () => {
    const camp = state.activeCampaign;
    if (!camp || state.campaignBatchRunning) return;
    state.campaignBatchRunning = true;
    renderCampaignsView();
    const model = loadBrowserPrefs().geminiModel || undefined;
    try {
      while (state.campaignBatchRunning) {
        const remaining = (state.activeCampaignItems || []).filter((it) => it.status === "planned").length;
        if (remaining === 0) break;
        if ($("campBatchRunNote")) {
          $("campBatchRunNote").textContent = `AI執筆中（残り ${remaining} 本）...`;
        }
        const res = await api(`/api/campaigns/${encodeURIComponent(camp.id)}/generate-batch`, {
          method: "POST",
          body: JSON.stringify({ batchSize: 5, geminiModel: model }),
        });
        if (res.campaign) state.activeCampaign = res.campaign;
        for (const u of res.updatedItems || []) {
          const idx = state.activeCampaignItems.findIndex((it) => it.id === u.id);
          if (idx >= 0) state.activeCampaignItems[idx] = u;
        }
        const sIdx = (state.campaignsSummary || []).findIndex((c) => c.id === camp.id);
        if (sIdx >= 0 && res.campaign) state.campaignsSummary[sIdx] = res.campaign;
        renderCampaignsView();
        if (!res.updatedItems?.length || Number(res.remainingCount || 0) === 0) break;
      }
      if (state.campaignBatchRunning) {
        celebrateFirstTime("first_campaign_all_done");
        showToast("全枠の本文生成が完了しました！");
      } else {
        showToast("生成を一時停止しました（次回「続きから再開」で途中から進められます）");
      }
    } catch (err) {
      showToast(`一時停止しました: ${err.message}`);
    } finally {
      state.campaignBatchRunning = false;
      if ($("campBatchRunNote")) $("campBatchRunNote").textContent = "";
      renderCampaignsView();
    }
  });

  $("btnPauseBatchGen")?.addEventListener("click", () => {
    state.campaignBatchRunning = false;
    if ($("campBatchRunNote")) $("campBatchRunNote").textContent = "現在のバッチ完了後に停止します...";
  });

  document.querySelectorAll("#campWeekFilter .filter-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.campaignWeekFilter = btn.dataset.cweek;
      document.querySelectorAll("#campWeekFilter .filter-pill").forEach((b) => {
        b.classList.toggle("active", b.dataset.cweek === state.campaignWeekFilter);
      });
      renderCampaignsView();
    });
  });

  $("campTypeFilter")?.addEventListener("change", (e) => {
    state.campaignTypeFilter = e.target.value;
    renderCampaignsView();
  });

  $("campStatusFilter")?.addEventListener("change", (e) => {
    state.campaignStatusFilter = e.target.value;
    renderCampaignsView();
  });
}

/* ============================================================================
 * UI/UX マイクロアニメーション30選 エンジン (initMicroAnimations30)
 * ============================================================================ */

const FAVORITES_STORAGE_KEY = "honjin_favorites_v1";
const MILESTONES_STORAGE_KEY = "honjin_milestones_v1";

function loadFavoritesSet() {
  try {
    return new Set(JSON.parse(localStorage.getItem(FAVORITES_STORAGE_KEY) || "[]"));
  } catch {
    return new Set();
  }
}

function isFavoritedItem(id) {
  return Boolean(id && loadFavoritesSet().has(String(id)));
}

function toggleFavoriteWithBurst(id, btnEl) {
  if (!id) return;
  const set = loadFavoritesSet();
  const key = String(id);
  const nowLiked = !set.has(key);
  if (nowLiked) set.add(key);
  else set.delete(key);
  try {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify([...set].slice(-500)));
  } catch {}

  if (btnEl) {
    btnEl.classList.toggle("is-liked", nowLiked);
    btnEl.innerHTML = ico(nowLiked ? "heartFill" : "heart", 13);
    if (nowLiked) {
      btnEl.classList.remove("is-bursting");
      void btnEl.offsetWidth;
      btnEl.classList.add("is-bursting");
      const rect = btnEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const colors = ["#e11d48", "#f59e0b", "#ec4899", "#fb7185", "#fbbf24", "#38bdf8"];
      for (let i = 0; i < 6; i += 1) {
        const dot = document.createElement("span");
        dot.className = "like-burst-dot";
        const angle = (Math.PI * 2 * i) / 6;
        dot.style.left = `${cx - 3}px`;
        dot.style.top = `${cy - 3}px`;
        dot.style.background = colors[i % colors.length];
        dot.style.setProperty("--tx", `${Math.round(Math.cos(angle) * 22)}px`);
        dot.style.setProperty("--ty", `${Math.round(Math.sin(angle) * 22)}px`);
        document.body.appendChild(dot);
        setTimeout(() => dot.remove(), 540);
      }
    }
  }
}

function buildSkeletonListHtml(count = 5) {
  return `<div class="skeleton-list-wrap">${Array.from({ length: count })
    .map(
      (_, i) => `
      <div class="skeleton-card-row">
        <div class="shimmer-line" style="width:${i % 2 === 0 ? "38%" : "28%"};height:11px;margin-bottom:8px;"></div>
        <div class="shimmer-line" style="width:${i % 2 === 0 ? "88%" : "74%"};height:14px;margin-bottom:0;"></div>
      </div>`
    )
    .join("")}</div>`;
}

function shakeField(el) {
  if (!el) return;
  el.classList.remove("is-shaking");
  void el.offsetWidth;
  el.classList.add("is-shaking");
  try {
    el.focus({ preventScroll: false });
  } catch {}
  setTimeout(() => el.classList.remove("is-shaking"), 420);
}

function celebrateFirstTime(milestoneKey) {
  if (!milestoneKey) return;
  try {
    const done = JSON.parse(localStorage.getItem(MILESTONES_STORAGE_KEY) || "{}");
    if (done[milestoneKey]) return;
    done[milestoneKey] = new Date().toISOString();
    localStorage.setItem(MILESTONES_STORAGE_KEY, JSON.stringify(done));
  } catch {
    return;
  }

  const canvas = document.createElement("canvas");
  canvas.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9998;";
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  const colors = ["#ef4444", "#f59e0b", "#10b981", "#3b82f6", "#ec4899", "#eab308"];
  const pieces = Array.from({ length: 75 }, () => ({
    x: canvas.width * (0.2 + Math.random() * 0.6),
    y: canvas.height * 0.25,
    vx: (Math.random() - 0.5) * 12,
    vy: -Math.random() * 11 - 3,
    w: 6 + Math.random() * 6,
    h: 4 + Math.random() * 5,
    rot: Math.random() * Math.PI,
    vrot: (Math.random() - 0.5) * 0.25,
    color: colors[Math.floor(Math.random() * colors.length)],
  }));

  const start = performance.now();
  const tick = (now) => {
    const elapsed = now - start;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of pieces) {
      p.vy += 0.34;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vrot;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, 1 - elapsed / 1850);
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    if (elapsed < 1850) {
      requestAnimationFrame(tick);
    } else {
      canvas.remove();
    }
  };
  requestAnimationFrame(tick);
}

function streamTextIntoTextarea(textarea, fullText) {
  if (!textarea || typeof fullText !== "string") return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches || fullText.length < 10) {
    textarea.value = fullText;
    return;
  }
  if (textarea._streamTimer) {
    clearInterval(textarea._streamTimer);
    textarea._streamTimer = null;
  }
  let aborted = false;
  const abort = () => {
    aborted = true;
    clearInterval(textarea._streamTimer);
    textarea._streamTimer = null;
    textarea.classList.remove("is-streaming");
    textarea.value = fullText;
    textarea.removeEventListener("input", abort);
    textarea.removeEventListener("pointerdown", abort);
  };
  textarea.addEventListener("input", abort, { once: true });
  textarea.addEventListener("pointerdown", abort, { once: true });

  textarea.value = "";
  textarea.classList.add("is-streaming");
  let idx = 0;
  const step = Math.max(4, Math.ceil(fullText.length / 26));
  textarea._streamTimer = setInterval(() => {
    if (aborted) return;
    idx = Math.min(fullText.length, idx + step);
    textarea.value = fullText.slice(0, idx);
    if (idx >= fullText.length) {
      clearInterval(textarea._streamTimer);
      textarea._streamTimer = null;
      textarea.classList.remove("is-streaming");
      textarea.removeEventListener("input", abort);
      textarea.removeEventListener("pointerdown", abort);
    }
  }, 18);
}

function flashCopyCheck(btn) {
  if (!btn || btn.dataset.copyLock === "1") return;
  btn.dataset.copyLock = "1";
  const origHtml = btn.innerHTML;
  const isIconOnly = btn.classList.contains("btn-ico");
  btn.classList.add("is-copied-ok");
  btn.innerHTML = isIconOnly
    ? `<svg class="draw-check-svg" style="width:14px;height:14px;" viewBox="0 0 24 24"><path style="stroke:#fff;" d="M5 13l4 4L19 7"/></svg>`
    : `<svg class="draw-check-svg" style="width:13px;height:13px;" viewBox="0 0 24 24"><path style="stroke:#fff;" d="M5 13l4 4L19 7"/></svg><span>コピー完了</span>`;
  setTimeout(() => {
    btn.classList.remove("is-copied-ok");
    btn.innerHTML = origHtml;
    btn.dataset.copyLock = "";
  }, 1000);
}

async function withSpinnerCheck(btn, fn) {
  if (!btn || btn.disabled) return;
  const origHtml = btn.innerHTML;
  const isIconOnly = btn.classList.contains("btn-ico");
  btn.disabled = true;
  btn.innerHTML = isIconOnly
    ? `<span class="ui-btn-spinner"></span>`
    : `<span class="ui-btn-spinner"></span><span>保存中...</span>`;
  try {
    await fn();
    btn.classList.add("is-copied-ok");
    btn.innerHTML = isIconOnly
      ? `<svg class="draw-check-svg" style="width:14px;height:14px;" viewBox="0 0 24 24"><path style="stroke:#fff;" d="M5 13l4 4L19 7"/></svg>`
      : `<svg class="draw-check-svg" style="width:14px;height:14px;" viewBox="0 0 24 24"><path style="stroke:#fff;" d="M5 13l4 4L19 7"/></svg><span>完了</span>`;
    setTimeout(() => {
      btn.classList.remove("is-copied-ok");
      btn.innerHTML = origHtml;
      btn.disabled = false;
    }, 900);
  } catch {
    btn.innerHTML = origHtml;
    btn.disabled = false;
  }
}

function attachSwipeToDelete(containerEl, onDelete) {
  if (!containerEl) return;
  containerEl.querySelectorAll(".fl-row-swipe-wrap").forEach((wrap) => {
    const id = wrap.dataset.swipeId;
    const row = wrap.querySelector(".fl-row");
    const delBtn = wrap.querySelector(".swipe-delete-action");
    if (!row || !delBtn) return;

    let startX = 0;
    let dragging = false;

    row.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      startX = e.clientX;
      dragging = true;
    });
    row.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      if (dx < -38) {
        containerEl.querySelectorAll(".fl-row-swipe-wrap.is-swiped").forEach((w) => {
          if (w !== wrap) w.classList.remove("is-swiped");
        });
        wrap.classList.add("is-swiped");
        dragging = false;
      } else if (dx > 28) {
        wrap.classList.remove("is-swiped");
        dragging = false;
      }
    });
    const endDrag = () => {
      dragging = false;
    };
    row.addEventListener("pointerup", endDrag);
    row.addEventListener("pointercancel", endDrag);

    delBtn.addEventListener("click", async (e) => {
      e.stopPropagation();
      delBtn.disabled = true;
      delBtn.textContent = "...";
      try {
        await onDelete(id);
      } catch (err) {
        delBtn.disabled = false;
        delBtn.textContent = "削除";
        alert(err.message);
      }
    });
  });
}

let _vibeEngineRaf = 0;
let _vibeEngineStartTs = 0;
let _vibeStreamState = {
  chars: 0,
  thoughtChars: 0,
  phase: "routing",
  model: "",
  targetChars: 1200,
  displayPct: 3,
  lastFrameTs: 0,
};

function updateVibeLiveStreamProgress(info = {}) {
  if (typeof info.chars === "number") _vibeStreamState.chars = info.chars;
  if (typeof info.thoughtChars === "number") _vibeStreamState.thoughtChars = info.thoughtChars;
  if (info.phase) _vibeStreamState.phase = info.phase;
  if (info.model && $("vibeEngineTitle")) {
    _vibeStreamState.model = info.model;
    $("vibeEngineTitle").textContent = `honjin-engine — ${info.model} (live-stream)`;
  }
}

async function apiGenerateWithLiveStream(payload, { signal } = {}) {
  const prefs = loadBrowserPrefs();
  const trialToken = getActiveTrialToken();
  const headers = {
    "Content-Type": "application/json",
    "X-Owner-Token": getOwnerToken(),
    "X-Stream-Progress": "1",
  };
  if (trialToken) headers["X-Trial-Token"] = trialToken;
  if (prefs.geminiKey) headers["X-User-Gemini-Key"] = prefs.geminiKey;
  if (prefs.anthropicKey) headers["X-User-Anthropic-Key"] = prefs.anthropicKey;
  if (prefs.openaiKey) headers["X-User-OpenAI-Key"] = prefs.openaiKey;
  if (prefs.xaiKey) headers["X-User-Xai-Key"] = prefs.xaiKey;
  if (prefs.passcode) headers["X-Access-Passcode"] = prefs.passcode;
  if (prefs.sessionToken && !trialToken) headers.Authorization = `Bearer ${prefs.sessionToken}`;
  if (state.activeGroupId && !trialToken) headers["X-Honjin-Group-Id"] = state.activeGroupId;

  const makeAbortErr = () => {
    const e = new Error("Aborted");
    e.name = "AbortError";
    return e;
  };
  if (signal?.aborted) throw makeAbortErr();

  const res = await fetch("/api/generate", {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
    signal,
  });

  if (!res.ok) {
    const errObj = await res.json().catch(() => ({}));
    if (errObj?.trialExpired) showTrialExpiredLock(errObj.trialMessage || errObj.error);
    throw new Error(errObj?.error || `エラーが発生しました (HTTP ${res.status})`);
  }

  if (!res.body || typeof res.body.getReader !== "function") {
    const plain = await res.json();
    if (signal?.aborted) throw makeAbortErr();
    if (plain?.__streamError) throw new Error(plain.__streamError);
    return plain?.__final ? plain.data : plain;
  }

  const reader = res.body.getReader();
  const onAbortStream = () => {
    reader.cancel().catch(() => {});
  };
  if (signal) {
    if (signal.aborted) {
      await reader.cancel().catch(() => {});
      throw makeAbortErr();
    }
    signal.addEventListener("abort", onAbortStream, { once: true });
  }

  const decoder = new TextDecoder("utf-8");
  let buf = "";
  let finalData = null;

  const handleLine = (line) => {
    const t = line.trim();
    if (!t) return;
    let parsed = null;
    try {
      parsed = JSON.parse(t);
    } catch {
      return;
    }
    if (parsed.__streamError) {
      throw new Error(parsed.__streamError);
    }
    if (parsed.__progress) {
      updateVibeLiveStreamProgress(parsed);
    } else if (parsed.__final) {
      finalData = parsed.data;
    } else if (parsed.generation) {
      finalData = parsed;
    }
  };

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (signal?.aborted) throw makeAbortErr();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      const lines = buf.split(/\r?\n/);
      buf = lines.pop() || "";
      for (const line of lines) handleLine(line);
    }
    if (signal?.aborted) throw makeAbortErr();
    buf += decoder.decode();
    if (buf.trim()) {
      for (const line of buf.split(/\r?\n/)) handleLine(line);
    }
  } finally {
    if (signal) {
      signal.removeEventListener("abort", onAbortStream);
    }
  }

  if (signal?.aborted) throw makeAbortErr();
  if (!finalData) {
    throw new Error("ストリーム応答の受信が完了しませんでした。もう一度お試しください。");
  }
  return finalData;
}

function renderVibeEngineProgress(pct, elapsedSec) {
  const clamped = Math.max(0, Math.min(100, pct));
  if ($("vibeEngineBar")) $("vibeEngineBar").style.width = `${clamped.toFixed(1)}%`;
  if ($("vibeEngineOrb")) $("vibeEngineOrb").style.left = `${clamped.toFixed(1)}%`;
  if ($("vibeEnginePct")) {
    $("vibeEnginePct").textContent =
      clamped >= 100 ? "100%" : clamped >= 90 ? `${clamped.toFixed(1)}%` : `${Math.round(clamped)}%`;
  }
  if ($("vibeEngineElapsed")) {
    const charInfo = _vibeStreamState.chars > 0 ? `${_vibeStreamState.chars.toLocaleString()}字 · ` : "";
    $("vibeEngineElapsed").textContent = `${charInfo}${elapsedSec.toFixed(1)}s`;
  }
  if ($("vibeLiveStreamMeta")) {
    const st = _vibeStreamState;
    let phaseLabel = "プロファイル・2nd-Brainナレッジを照合中...";
    if (clamped >= 100) {
      phaseLabel = "生成完了";
    } else if (st.chars > 0) {
      if (st.phase === "derivatives") phaseLabel = `告知・派生ポストをリアルタイム生成中（${st.chars.toLocaleString()}字 出力済）`;
      else if (st.phase === "images") phaseLabel = `Xサムネイル・図解プロンプトを生成中（${st.chars.toLocaleString()}字 出力済）`;
      else if (st.phase === "finishing") phaseLabel = `骨格抽出・最終チェック中（${st.chars.toLocaleString()}字 出力済）`;
      else phaseLabel = `あなたの生文章を織り込んで本文を執筆中（${st.chars.toLocaleString()}字 出力済）`;
    } else if (st.thoughtChars > 0) {
      phaseLabel = `AIが構成と切り口を組み立て中（思考 ${st.thoughtChars.toLocaleString()}字）`;
    }
    $("vibeLiveStreamMeta").textContent = phaseLabel;
  }
  const stepsWrap = $("vibeEngineSteps");
  if (stepsWrap) {
    const rows = stepsWrap.querySelectorAll(".vibe-step");
    rows.forEach((row, idx) => {
      const mark = row.querySelector(".vibe-step-mark");
      const doneAt = idx === 0 ? 16 : idx === 1 ? 34 : 99.9;
      const activeAt = idx === 0 ? 0 : idx === 1 ? 16 : 34;
      const isDone = clamped >= doneAt;
      const isActive = !isDone && clamped >= activeAt;
      row.classList.toggle("is-done", isDone);
      row.classList.toggle("is-active", isActive);
      if (mark) mark.textContent = isDone ? "✓" : isActive ? ">" : "·";
    });
  }
}

function startVibeLiveEngine(payload = {}) {
  cancelAnimationFrame(_vibeEngineRaf);
  const prefs = loadBrowserPrefs();
  const modelName = prefs.geminiModel || state.config?.geminiModel || "gemini-3.5-flash-lite";
  const isArt = payload.mode === "article";
  const isFunnel = payload.mode === "funnel";
  _vibeStreamState = {
    chars: 0,
    thoughtChars: 0,
    phase: "routing",
    model: modelName,
    targetChars: isArt ? 5200 : isFunnel ? 2200 : Math.max(700, (Number(payload.batchCount) || 3) * 340),
    displayPct: 3,
    lastFrameTs: performance.now(),
  };
  if ($("vibeEngineTitle")) {
    $("vibeEngineTitle").textContent = `honjin-engine — ${modelName} (live-stream)`;
  }
  const stepsWrap = $("vibeEngineSteps");
  if (stepsWrap) {
    const stepLabels = isArt
      ? [
          "本人の生文章・キャラ文体・NGワードを照合",
          "厳選記事骨格・Obsidianナレッジをルーティング",
          "記事本文・サムネ/図解案・派生ポストをリアルタイム受信中",
        ]
      : isFunnel
        ? [
            "キャラ文体・NGワード・一人称プロファイルを照合",
            "X本投稿(URL除外)〜リプ欄〜部屋内教育〜成約の導線を構築",
            "全ステップ原稿・運用ポイントをリアルタイム生成中",
          ]
        : [
            "本人の生文章・キャラ文体・一人称を照合",
            "バズ骨格・Obsidianナレッジ・学習メモをルーティング",
            "1行目フックと複数案をリアルタイム受信中",
          ];
    stepsWrap.innerHTML = stepLabels
      .map(
        (txt, i) =>
          `<div class="vibe-step" data-vstep="${i}"><span class="vibe-step-mark">·</span><span>${escapeHtml(txt)}</span></div>`
      )
      .join("");
  }

  _vibeEngineStartTs = performance.now();
  const tick = (now) => {
    const dt = Math.min(0.1, Math.max(0.001, (now - (_vibeStreamState.lastFrameTs || now)) / 1000));
    _vibeStreamState.lastFrameTs = now;
    const elapsedSec = Math.max(0, (now - _vibeEngineStartTs) / 1000);
    const st = _vibeStreamState;

    // 実ストリーム文字数と工程に連動し、95%でピタッと止まらず99.4%まで常に滑らかに伸び続けるカーブ
    let targetPct = 4;
    if (st.chars > 0) {
      const charProgress = st.chars / (st.chars + st.targetChars * 0.62);
      targetPct = 34 + 62.5 * charProgress;
      if (st.phase === "images") targetPct = Math.max(targetPct, 78);
      if (st.phase === "derivatives") targetPct = Math.max(targetPct, 88);
      if (st.phase === "finishing") targetPct = Math.max(targetPct, 94.5);
    } else if (st.thoughtChars > 0) {
      targetPct = 16 + 18 * (st.thoughtChars / (st.thoughtChars + 850));
    } else {
      targetPct = 4 + 24 * (elapsedSec / (elapsedSec + (isArt ? 7.5 : 3.0)));
    }

    // パケット間の微小時間も完全に止まらないよう緩やかな前進ドリフトを加算（上限99.4%）
    const gentleFloor = st.displayPct + dt * (st.displayPct < 85 ? 0.55 : st.displayPct < 96 ? 0.22 : 0.07);
    const desired = Math.min(99.4, Math.max(targetPct, gentleFloor));
    st.displayPct += (desired - st.displayPct) * Math.min(1, dt * 4.8);

    renderVibeEngineProgress(st.displayPct, elapsedSec);
    _vibeEngineRaf = requestAnimationFrame(tick);
  };
  renderVibeEngineProgress(3, 0);
  _vibeEngineRaf = requestAnimationFrame(tick);
}

function stopVibeLiveEngine() {
  cancelAnimationFrame(_vibeEngineRaf);
  _vibeEngineRaf = 0;
}

function finishVibeLiveEngine() {
  stopVibeLiveEngine();
  const elapsedSec = _vibeEngineStartTs ? Math.max(0.2, (performance.now() - _vibeEngineStartTs) / 1000) : 1.0;
  renderVibeEngineProgress(100, elapsedSec);
  return new Promise((resolve) => setTimeout(resolve, 140));
}

function syncTabInkBars() {
  const glassSelectors = [".main-nav", ".mode-switch"];
  glassSelectors.forEach((sel) => {
    const container = document.querySelector(sel);
    if (!container) return;
    container.classList.add("has-glass-pill");
    let pill = container.querySelector(":scope > .vibe-glass-pill");
    if (!pill) {
      pill = document.createElement("span");
      pill.className = "vibe-glass-pill";
      container.appendChild(pill);
    }
    const active = container.querySelector(".active");
    if (!active || container.offsetParent === null) {
      pill.style.opacity = "0";
      return;
    }
    pill.style.opacity = "1";
    pill.style.top = `${active.offsetTop}px`;
    pill.style.height = `${active.offsetHeight}px`;
    pill.style.width = `${active.offsetWidth}px`;
    pill.style.transform = `translateX(${active.offsetLeft}px)`;
  });

  const selectors = [
    "#dbHubNav .hub-subnav-tabs",
    "#settingsHubNav .hub-subnav-tabs",
    "#buzzDbSubTabs",
    "#campWeekFilter",
    "#postsMediaFilter",
    "#skeletonTabFilter",
    "#memoScopeFilter",
    "#dictTypeTabs",
  ];
  selectors.forEach((sel) => {
    const container = document.querySelector(sel);
    if (!container) return;
    container.classList.add("has-ink-bar");
    let bar = container.querySelector(":scope > .tab-ink-bar");
    if (!bar) {
      bar = document.createElement("span");
      bar.className = "tab-ink-bar";
      container.appendChild(bar);
    }
    const active = container.querySelector(".active");
    if (!active || container.offsetParent === null) {
      bar.style.opacity = "0";
      return;
    }
    bar.style.opacity = "1";
    bar.style.bottom = "auto";
    bar.style.top = `${active.offsetTop + active.offsetHeight - 3}px`;
    bar.style.width = `${active.offsetWidth}px`;
    bar.style.transform = `translateX(${active.offsetLeft}px)`;
  });
}

function applyHoldToDeleteButton(btn) {
  if (!btn || btn.dataset.holdBound === "1") return;
  btn.dataset.holdBound = "1";
  btn.classList.add("hold-delete-btn");
  if (!btn.title) btn.title = "長押し（約0.8秒）で削除します";

  if (!btn.querySelector(".hold-ring-svg")) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "hold-ring-svg");
    svg.setAttribute("viewBox", "0 0 120 44");
    svg.setAttribute("preserveAspectRatio", "none");
    const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    rect.setAttribute("class", "hold-ring-rect");
    rect.setAttribute("x", "2");
    rect.setAttribute("y", "2");
    rect.setAttribute("width", "116");
    rect.setAttribute("height", "40");
    svg.appendChild(rect);
    btn.appendChild(svg);
  }

  let timer = null;
  let completed = false;

  const cancelHold = () => {
    clearTimeout(timer);
    timer = null;
    btn.classList.remove("is-holding");
  };

  btn.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    completed = false;
    btn.classList.add("is-holding");
    clearTimeout(timer);
    timer = setTimeout(() => {
      completed = true;
      btn.classList.remove("is-holding");
      const evt = new MouseEvent("click", { bubbles: true, cancelable: true });
      evt._fromHold = true;
      btn.dispatchEvent(evt);
    }, 820);
  });

  ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => {
    btn.addEventListener(ev, () => {
      if (btn.classList.contains("is-holding") && !completed) {
        cancelHold();
      }
    });
  });

  btn.addEventListener(
    "click",
    (e) => {
      if (e._fromHold) {
        completed = false;
        return;
      }
      if (e.isTrusted && !completed) {
        e.preventDefault();
        e.stopImmediatePropagation();
        showToast("削除するにはボタンを長押ししてください");
      }
    },
    true
  );
}

function initMicroAnimations30() {
  initFloatingTooltips();
  hydrateUiIcons();

  // ② リップル ＆ ㉘ コピーボタン1秒✓
  document.addEventListener("pointerdown", (e) => {
    const target = e.target.closest(".btn, .btn-ico, .nav-tab, .hub-subtab, .mode-btn, .filter-pill, .batch-btn, .anti-pill, .tool-chip");
    if (!target || target.disabled) return;
    const rect = target.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const rip = document.createElement("span");
    rip.className = "ui-ripple";
    rip.style.width = `${size}px`;
    rip.style.height = `${size}px`;
    rip.style.left = `${e.clientX - rect.left - size / 2}px`;
    rip.style.top = `${e.clientY - rect.top - size / 2}px`;
    target.appendChild(rip);
    setTimeout(() => rip.remove(), 500);
  });

  document.addEventListener("click", (e) => {
    const copyBtn = e.target.closest(
      "#btnCopyMain, #btnCopyAllBatch, #btnCopyArticleWithImages, #btnCopyGenBody, #btnCopyStockPost, #btnSlotCopy, #btnCopyMuseExport, #btnCopyManualUrl, #btnCopyAuthOrigin, #btnCopyAuthRedirectUri, #btnCopyGroupInvite, .btn-copy-sample, .btn-copy-deriv, .btn-copy-dict"
    );
    if (copyBtn) {
      flashCopyCheck(copyBtn);
    }
  });

  // ⑤ 長押し削除の自動装着（動的DOMも対象）
  const HOLD_DELETE_SELECTOR = "#btnDeleteCampaign, #btnCorpusDelete, #btnDeleteCharacter, #btnDelGenItem, #btnDeleteStockPost";
  const bindDynamicUi = () => {
    hydrateUiIcons();
    document.querySelectorAll(HOLD_DELETE_SELECTOR).forEach(applyHoldToDeleteButton);

    // ⑨ スタッガー表示（初回リスト描画時のみ適用し、選択クリック時の再描画チラつきを防止）
    ["#corpusListPane", "#campaignSlotList", "#stockFlList", "#fullSkeletonList", "#memosGrid", "#dictGrid", "#groupAssetsGrid"].forEach((sel) => {
      const container = document.querySelector(sel);
      if (!container || container.dataset.staggerInit === "1") return;
      const validChildren = [...container.children].filter(
        (ch) => !ch.classList.contains("skeleton-list-wrap") && !ch.classList.contains("day-group-header")
      );
      if (!validChildren.length) return;
      container.dataset.staggerInit = "1";
      validChildren.slice(0, 14).forEach((child, idx) => {
        child.dataset.staggered = "1";
        child.style.setProperty("--stagger-i", String(idx));
        child.classList.add("stagger-item");
      });
    });

    // ⑩ 画像のぼかし読み込み
    document.querySelectorAll("img").forEach((img) => {
      if (img.dataset.blurBound === "1") return;
      img.dataset.blurBound = "1";
      img.classList.add("blur-load-img");
      if (img.complete && img.naturalWidth > 0) {
        img.classList.add("is-loaded");
      } else {
        img.addEventListener("load", () => img.classList.add("is-loaded"), { once: true });
      }
    });

    // Vibe Motion マウス追従ラジアル・スポットライト装着
    document
      .querySelectorAll(".sample-card, .cost-kpi-box, .item-card, .persona-list-card, .x-card, .strategy-week-card")
      .forEach((card) => card.classList.add("vibe-spotlight"));

    syncTabInkBars();
  };

  let _spotRaf = 0;
  document.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "touch" || _spotRaf) return;
      const card = e.target.closest?.(".vibe-spotlight");
      if (!card) return;
      const cx = e.clientX;
      const cy = e.clientY;
      _spotRaf = requestAnimationFrame(() => {
        _spotRaf = 0;
        const r = card.getBoundingClientRect();
        card.style.setProperty("--spot-x", `${Math.round(cx - r.left)}px`);
        card.style.setProperty("--spot-y", `${Math.round(cy - r.top)}px`);
      });
    },
    { passive: true }
  );

  const mo = new MutationObserver(() => {
    clearTimeout(mo._t);
    mo._t = setTimeout(bindDynamicUi, 20);
  });
  mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  bindDynamicUi();
  window.addEventListener("resize", syncTabInkBars);

  // ⑯ フローティングラベル ＆ ⑰ パスワード強度
  const syncFloat = (inp) => {
    const wrap = inp.closest(".floating-field");
    if (wrap) wrap.classList.toggle("has-val", Boolean(inp.value));
  };
  document.querySelectorAll(".floating-field input").forEach((inp) => {
    syncFloat(inp);
    inp.addEventListener("input", () => syncFloat(inp));
    inp.addEventListener("change", () => syncFloat(inp));
  });

  const pwInp = $("quickLoginPassword");
  const pwWrap = $("passwordStrengthWrap");
  const pwLbl = $("passwordStrengthLabel");
  if (pwInp && pwWrap && pwLbl) {
    pwInp.addEventListener("input", () => {
      const v = pwInp.value || "";
      if (!v) {
        pwWrap.classList.add("hidden");
        return;
      }
      pwWrap.classList.remove("hidden");
      let score = 1;
      if (v.length >= 6) score += 1;
      if (v.length >= 10 || (/[a-zA-Z]/.test(v) && /\d/.test(v))) score += 1;
      if (v.length >= 12 && /[^a-zA-Z0-9]/.test(v)) score += 1;
      score = Math.min(4, score);
      pwWrap.dataset.level = String(score);
      pwLbl.textContent = ["", "弱い", "普通", "良好", "強力"][score];
    });
  }

  // ⑱ 送信確認モーダルの残り10文字赤表示
  $("sendConfirmText")?.addEventListener("input", () => {
    const val = $("sendConfirmText").value || "";
    const kind = state.pendingSendContext?.kind || "post";
    const isShort = kind === "post" || kind === "quote";
    const rem = 140 - val.length;
    const lbl = $("sendConfirmCharCount");
    if (!lbl) return;
    lbl.textContent = isShort && rem < 10 ? `（${val.length}字 / 残り${rem}字）` : `（${val.length}字）`;
    lbl.classList.toggle("char-near-limit", isShort && rem < 10);
  });

  // ⑲ 縦回転ステッパー（数値入力に−/＋を装着）
  ["#threadCountInput", "#campDaysCount", ".camp-mix-input"].forEach((sel) => {
    document.querySelectorAll(sel).forEach((inp) => {
      if (inp.closest(".ui-stepper-wrap")) return;
      const wrap = document.createElement("div");
      wrap.className = "ui-stepper-wrap";
      inp.parentNode.insertBefore(wrap, inp);
      const minus = document.createElement("button");
      minus.type = "button";
      minus.className = "ui-stepper-btn";
      minus.textContent = "−";
      const plus = document.createElement("button");
      plus.type = "button";
      plus.className = "ui-stepper-btn";
      plus.textContent = "＋";
      wrap.appendChild(minus);
      wrap.appendChild(inp);
      wrap.appendChild(plus);

      const stepVal = (delta) => {
        const min = inp.min !== "" ? Number(inp.min) : 0;
        const max = inp.max !== "" ? Number(inp.max) : 999;
        const cur = Number(inp.value || 0);
        const next = Math.max(min, Math.min(max, cur + delta));
        if (next === cur) return;
        inp.value = String(next);
        inp.classList.remove("roll-up", "roll-down");
        void inp.offsetWidth;
        inp.classList.add(delta > 0 ? "roll-up" : "roll-down");
        inp.dispatchEvent(new Event("input", { bubbles: true }));
        inp.dispatchEvent(new Event("change", { bubbles: true }));
      };
      minus.addEventListener("click", () => stepVal(-1));
      plus.addEventListener("click", () => stepVal(1));
    });
  });

  // ⑳ 検索欄の展開
  document.querySelectorAll("[data-expand-search]").forEach((box) => {
    const btn = box.querySelector(".expand-search-btn");
    const inp = box.querySelector("input");
    if (!btn || !inp) return;
    if (inp.value) box.classList.add("is-open");
    btn.addEventListener("click", () => {
      box.classList.add("is-open");
      inp.focus();
    });
    inp.addEventListener("blur", () => {
      if (!inp.value.trim()) box.classList.remove("is-open");
    });
  });

  // ㉑ 並び替えボトムシート
  const SORT_OPTIONS = {
    corpus: {
      title: "素材DBの並び替え",
      getCurrent: () => state.corpusSort,
      apply: (val) => {
        state.corpusSort = val;
        renderCorpusExplorer();
      },
      options: [
        { val: "newest", label: "更新が新しい順" },
        { val: "imp_desc", label: "インプレッションが高い順" },
        { val: "deriv_desc", label: "派生成功例が多い順" },
        { val: "liked", label: "お気に入り優先" },
      ],
    },
    posts: {
      title: "過去のポスト・記事の並び替え",
      getCurrent: () => state.postsSort,
      apply: (val) => {
        state.postsSort = val;
        renderStockExplorer();
      },
      options: [
        { val: "newest", label: "新しい順" },
        { val: "oldest", label: "古い順" },
        { val: "imp_desc", label: "インプレッション順" },
      ],
    },
    campaigns: {
      title: "1ヶ月カレンダー枠の並び替え",
      getCurrent: () => state.campaignSort,
      apply: (val) => {
        state.campaignSort = val;
        renderCampaignsView();
      },
      options: [
        { val: "day_asc", label: "Day 1〜30（投稿順）" },
        { val: "planned_first", label: "未生成を先頭に表示" },
        { val: "done_first", label: "生成済みを先頭に表示" },
        { val: "type", label: "種別ごとにまとめる" },
      ],
    },
  };

  const sheet = $("sortBottomSheet");
  const closeSheet = () => sheet?.classList.add("hidden");
  sheet?.querySelectorAll("[data-close-sheet]").forEach((el) => el.addEventListener("click", closeSheet));
  document.querySelectorAll(".btn-open-sort-sheet").forEach((btn) => {
    btn.addEventListener("click", () => {
      const ctx = SORT_OPTIONS[btn.dataset.sortctx];
      if (!ctx || !sheet) return;
      $("sortBottomSheetTitle").textContent = ctx.title;
      const cur = ctx.getCurrent();
      $("sortBottomSheetList").innerHTML = ctx.options
        .map(
          (op) => `
          <button class="bottom-sheet-item ${op.val === cur ? "active" : ""}" data-sortval="${op.val}" type="button">
            <span>${escapeHtml(op.label)}</span>
            ${op.val === cur ? `<svg class="draw-check-svg" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg>` : ""}
          </button>`
        )
        .join("");
      $("sortBottomSheetList").querySelectorAll(".bottom-sheet-item").forEach((itemBtn) => {
        itemBtn.addEventListener("click", () => {
          ctx.apply(itemBtn.dataset.sortval);
          closeSheet();
          showToast("並び替えを反映しました");
        });
      });
      sheet.classList.remove("hidden");
    });
  });

  // ㉚ すべてのテキストエリア・ドロップ領域へのファイルドロップ発光
  ["#articleTopicDropBox", "#refImageDropzone", "#corpusDropZone"].forEach((sel) => {
    const el = document.querySelector(sel);
    if (!el) return;
    el.addEventListener("dragenter", () => el.classList.add("is-dragover"));
    el.addEventListener("dragleave", (e) => {
      if (!el.contains(e.relatedTarget)) el.classList.remove("is-dragover");
    });
    el.addEventListener("drop", () => el.classList.remove("is-dragover"));
  });

  // @kaijucode 00:00-00:04 ピル ⇄ フォーカスカード ロロデックス展開
  document.querySelectorAll("#kaijuFocusDeck .kaiju-pill-bar").forEach((bar) => {
    const activate = () => {
      const item = bar.closest(".kaiju-deck-item");
      if (!item) return;
      document.querySelectorAll("#kaijuFocusDeck .kaiju-deck-item").forEach((sib) => {
        sib.classList.toggle("is-expanded", sib === item);
      });
      item.classList.remove("kaiju-squash");
      void item.offsetWidth;
      item.classList.add("kaiju-squash");
    };
    bar.addEventListener("click", activate);
    bar.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        activate();
      }
    });
  });

  // @kaijucode 00:10-00:15 エスプレッソ Contribution モザイク ⇄ 内訳モーフィング展開
  $("btnToggleContribMorph")?.addEventListener("click", () => {
    const card = $("honjinContribWidget");
    if (!card) return;
    const nextOpen = !card.classList.contains("is-breakdown-open");
    card.classList.toggle("is-breakdown-open", nextOpen);
    $("btnToggleContribMorph")?.setAttribute("aria-expanded", nextOpen ? "true" : "false");
    const morph = $("kaijuContribMorphSheet");
    if (morph) {
      morph.classList.remove("kaiju-squash");
      void morph.offsetWidth;
      morph.classList.add("kaiju-squash");
    }
  });

  // @kaijucode Trick #9 接触時の体積保存 Squash & Stretch バウンス
  document.addEventListener("click", (e) => {
    const sq = e.target.closest(".anti-pill, .batch-btn, .cockpit-pill, .hook-option, .kaiju-action-pill");
    if (!sq) return;
    sq.classList.remove("kaiju-squash");
    void sq.offsetWidth;
    sq.classList.add("kaiju-squash");
  });
}

function renderKaijuContribWidget() {
  const grid = $("kaijuHeatmapGrid");
  const totalEl = $("kaijuContribTotalLabel");
  const stackEl = $("kaijuContribAvatarStack");
  const rowsEl = $("kaijuContribRows");
  if (!grid || !totalEl || !stackEl || !rowsEl) return;

  const gens = state.data?.generations || [];
  const posts = state.data?.posts || state.data?.stockPosts || [];
  const patterns = state.data?.sharedPatterns || [];
  const revisions = state.data?.revisions || [];
  const corpusCount = state.corpusLoadedOnce
    ? Number(state.corpusTotalAll || 0)
    : Number(state.data?.corpusCount || 0);

  const workCount = gens.length + posts.length;
  const dbTotal = patterns.length + corpusCount;
  const revTotal = revisions.length;
  const grandTotal = workCount + dbTotal + revTotal;

  totalEl.textContent = `${grandTotal.toLocaleString()} contributions in 2nd-Brain`;

  // 日付バケット集計 ＋ Trick #6 Seeded Random で安定したモザイク密度を描画（90セル = 18×5）
  const dayCounts = new Map();
  const bumpDate = (iso) => {
    if (!iso) return;
    const key = String(iso).slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(key)) {
      dayCounts.set(key, (dayCounts.get(key) || 0) + 1);
    }
  };
  gens.forEach((g) => bumpDate(g.createdAt || g.updatedAt));
  posts.forEach((p) => bumpDate(p.createdAt));
  revisions.forEach((r) => bumpDate(r.createdAt));
  patterns.forEach((p) => bumpDate(p.createdAt));

  const cells = [];
  const totalCells = 90;
  const nowMs = Date.now();
  const baseDensity = Math.min(0.68, Math.max(0.22, grandTotal / 480));
  for (let i = 0; i < totalCells; i += 1) {
    const dayOffset = totalCells - 1 - i;
    const dKey = new Date(nowMs - dayOffset * 86400000).toISOString().slice(0, 10);
    const realHits = dayCounts.get(dKey) || 0;
    // 決定論シード乱数（リロードごとにぶれない）
    const seed = Math.sin((i + 1) * 12.9898 + grandTotal * 0.13) * 43758.5453;
    const frac = seed - Math.floor(seed);
    let lv = 0;
    if (realHits >= 6) lv = 4;
    else if (realHits >= 3) lv = 3;
    else if (realHits >= 1) lv = 2;
    else if (frac < baseDensity) {
      lv = frac < baseDensity * 0.24 ? 4 : frac < baseDensity * 0.52 ? 3 : frac < baseDensity * 0.78 ? 2 : 1;
    }
    cells.push(`<span class="kaiju-heat-cell ${lv ? `lv-${lv}` : ""}" title="${dKey}"></span>`);
  }
  grid.innerHTML = cells.join("");

  const activeChar = getActiveCharacter();
  const charInitial = sealInitial(activeChar?.name || "織");
  const breakdown = [
    { badge: charInitial, color: "#e07456", label: `${activeChar?.name || "執筆"}（原稿・過去作）`, count: workCount },
    { badge: "骨", color: "#748b4b", label: "素材DB・バズ骨格ストック", count: dbTotal },
    { badge: "学", color: "#d89756", label: "修正履歴・文体学習メモ", count: revTotal },
  ];

  stackEl.innerHTML = breakdown
    .map(
      (b) =>
        `<span class="kaiju-stack-dot" style="background:${b.color};">${escapeHtml(b.badge)}</span>`
    )
    .join("");

  rowsEl.innerHTML = breakdown
    .map(
      (b) => `
      <div class="kaiju-bd-row">
        <div class="kaiju-bd-left">
          <span class="kaiju-stack-dot" style="margin-left:0;background:${b.color};">${escapeHtml(b.badge)}</span>
          <span>${escapeHtml(b.label)}</span>
        </div>
        <span class="kaiju-bd-num">${b.count.toLocaleString()}</span>
      </div>`
    )
    .join("");
}

function bindUpdateAndBackupEvents() {
  $("btnUpdateNow")?.addEventListener("click", () => {
    applyUpdateNow(state.availableRelease?.buildId || "");
  });

  $("btnUpdateOnClose")?.addEventListener("click", () => {
    const bid = state.availableRelease?.buildId || "pending";
    localStorage.setItem(UPDATE_DEFERRED_KEY, bid);
    saveWorkspaceDraft();
    $("updateBanner")?.classList.add("hidden");
    $("btnPendingUpdateChip")?.classList.remove("hidden");
    showToast("了解です！今の作業をそのまま続けられます。画面を閉じて次に開いた時に自動で更新されます");
  });

  $("btnUpdateDismiss")?.addEventListener("click", () => {
    state.updateDismissedBuildId = state.availableRelease?.buildId || "";
    $("updateBanner")?.classList.add("hidden");
  });

  $("btnPendingUpdateChip")?.addEventListener("click", () => {
    if (state.availableRelease) {
      renderUpdateBanner(state.availableRelease, { forceShow: true });
    }
  });

  $("btnCheckUpdateManual")?.addEventListener("click", () => {
    checkForAppUpdate({ manual: true });
  });

  $("btnExportUserBackup")?.addEventListener("click", async () => {
    try {
      const backup = await api("/api/backup/export");
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `honjin-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      showToast("データのバックアップファイルを保存しました");
    } catch (err) {
      alert(err.message);
    }
  });

  $("inputImportUserBackup")?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const rawText = await file.text();
      const parsed = JSON.parse(rawText);
      const res = await api("/api/backup/import", {
        method: "POST",
        body: JSON.stringify({ backup: parsed }),
      });
      if (res.data) {
        state.data = res.data;
        state.campaignsSummary = Array.isArray(res.data?.campaignsSummary) ? res.data.campaignsSummary : state.campaignsSummary;
        state.corpusLoadedOnce = false;
      }
      renderAll();
      const a = res.added || {};
      showToast(
        `安全復元完了（既存データは保持）: 投稿+${a.posts || 0} / メモ+${a.revisions || 0} / 骨格+${a.patterns || 0} / 素材+${a.corpusItems || 0} / 企画+${a.campaigns || 0}`
      );
    } catch (err) {
      alert(`復元に失敗しました: ${err.message}`);
    }
  });
}

/* ============================================================================
 * 期限付きトライアル保護UI・1日ごとの使用料金グラフ・選択部分AI再生成
 * ============================================================================ */
function formatJstDateTimeShort(ms) {
  if (!ms) return "";
  const d = new Date(Number(ms) + 9 * 3600 * 1000);
  const iso = d.toISOString();
  return `${iso.slice(0, 10).replace(/-/g, "/")} ${iso.slice(11, 16)}`;
}

function defaultTrialExpiryLocalValue(mode = "dec7") {
  const now = new Date();
  if (mode === "dec7") {
    const year = now.getFullYear();
    const target = new Date(`${year}-12-07T23:59:00+09:00`);
    if (target.getTime() > Date.now() + 3600 * 1000) {
      return `${year}-12-07T23:59`;
    }
  }
  const addDays = Number(mode) || 7;
  const future = new Date(Date.now() + addDays * 86400000 + 9 * 3600 * 1000);
  return `${future.toISOString().slice(0, 10)}T23:59`;
}

function syncSecurityAndTrialUi() {
  const isAdmin = Boolean(state.config?.isAdmin);
  const isTrial = Boolean(state.config?.isTrial);
  const canManageLocalVaultFs = Boolean((isAdmin || !state.config?.publicByokOnly) && !isTrial);
  const canUseVaultKb = Boolean((canManageLocalVaultFs || state.activeGroupId) && !isTrial);

  // 非管理者・トライアル時は「プロンプトを見る」ボタンやローカルFS設定を保護しつつ、グループ参加メンバーは共有ナレッジを利用可能
  $("btnPreviewPrompt")?.classList.toggle("hidden", (!isAdmin && Boolean(state.config?.publicByokOnly)) || state.activeMode === "funnel");
  $("adminTrialManagerCard")?.classList.toggle("hidden", !isAdmin);
  $("adminStripeConfigCard")?.classList.toggle("hidden", !isAdmin);
  if (!isAdmin) {
    document.getElementById("admLiveMonitorRoot")?.remove();
  } else {
    renderAdminTrialInsightsMonitor();
  }
  $("studioVaultKbBar")?.classList.toggle("hidden", !canUseVaultKb);
  $("vaultKbSettingsCard")?.classList.toggle("hidden", !canManageLocalVaultFs);
  $("btnVkbBrowserSync")?.classList.toggle("hidden", !canManageLocalVaultFs);
  $("tabBtnVaultKb")?.classList.toggle("hidden", !canUseVaultKb);

  if (canUseVaultKb && !state.vaultKbInitialLoaded) {
    state.vaultKbInitialLoaded = true;
    loadVaultKbList({ silent: true });
  }

  if (isAdmin && $("trialExpiresInput") && !$("trialExpiresInput").value) {
    $("trialExpiresInput").value = defaultTrialExpiryLocalValue("dec7");
  }

  if (isTrial) {
    const info = state.config?.trialInfo || {};
    $("trialModeTopNotice")?.classList.remove("hidden");
    if ($("trialTopLabel")) {
      $("trialTopLabel").textContent = info.label ? `トライアル利用中（${info.label}）` : "お試しトライアル利用中";
    }
    if ($("trialTopMeta")) {
      const expTxt = info.expiresAt ? `有効期限: ${formatJstDateTimeShort(info.expiresAt)} まで` : "";
      const remTxt =
        typeof info.remainingDailyCalls === "number"
          ? `本日残り ${info.remainingDailyCalls}/${info.maxDailyCalls}回`
          : "";
      $("trialTopMeta").textContent = [expTxt, remTxt].filter(Boolean).join(" ・ ");
    }
    $("btnHeaderGroupSwitch")?.classList.add("hidden");
    $("btnOpenAuthModal")?.classList.add("hidden");
    $("btnExportUserBackup")?.classList.add("hidden");
  } else {
    $("trialModeTopNotice")?.classList.add("hidden");
  }
}

async function loadDailyCostReport(days = state.dailyCostDays || 14) {
  state.dailyCostDays = days;
  document.querySelectorAll("#dailyCostRangeTabs [data-costdays]").forEach((btn) => {
    btn.classList.toggle("active", Number(btn.dataset.costdays) === Number(days));
  });
  try {
    const res = await api(`/api/usage/daily?days=${encodeURIComponent(days)}`);
    state.dailyCostReport = res;
    renderCostSummary();
    renderDailyCostReport();
  } catch {
    // ignore non-critical meter error
  }
}

function renderDailyCostReport() {
  const rep = state.dailyCostReport;
  const barsEl = $("dailyCostBars");
  const tblWrap = $("dailyCostTableWrap");
  if (!rep || !barsEl || !tblWrap) return;

  const daysDesc = Array.isArray(rep.days) ? rep.days : [];
  const daysChron = [...daysDesc].reverse();
  const maxJpy = Math.max(10, ...daysChron.map((d) => Number(d.totalJpy) || 0));

  barsEl.innerHTML = daysChron
    .map((d) => {
      const val = Math.round(Number(d.totalJpy) || 0);
      const hPct = val > 0 ? Math.max(8, Math.round((val / maxJpy) * 74)) : 3;
      const mmdd = String(d.dateKey || "").slice(5).replace("-", "/");
      return `
        <div class="dc-bar-col" title="${escapeHtml(d.dateKey)}: 約 ¥${val}">
          <span class="dc-bar-val">${val > 0 ? `¥${val}` : ""}</span>
          <div class="dc-bar-stack ${val === 0 ? "is-zero" : ""}" style="height:${hPct}px;"></div>
          <span class="dc-bar-date">${escapeHtml(mmdd)}</span>
        </div>`;
    })
    .join("");

  const hasAnyTrial = daysDesc.some((d) => Number(d.trialJpy) > 0);
  tblWrap.innerHTML = `
    <table class="daily-cost-table">
      <thead>
        <tr>
          <th>日付 (JST)</th>
          <th>利用内訳</th>
          ${hasAnyTrial ? "<th>トライアル分</th>" : ""}
          <th style="text-align:right;">1日の概算料金</th>
        </tr>
      </thead>
      <tbody>
        ${daysDesc
          .map((d) => {
            const parts = [];
            if (d.postCalls) parts.push(`ポスト ${d.postCalls}回`);
            if (d.rewriteCalls) parts.push(`部分再生成 ${d.rewriteCalls}回`);
            if (d.articleCalls) parts.push(`記事 ${d.articleCalls}回`);
            if (d.imageCount) parts.push(`図解 ${d.imageCount}枚`);
            if (d.dmCalls) parts.push(`DM解剖 ${d.dmCalls}回`);
            const detailTxt = parts.length ? parts.join(" ・ ") : "利用なし";
            const tot = Math.round((Number(d.totalJpy) || 0) * 10) / 10;
            const trJpy = Math.round((Number(d.trialJpy) || 0) * 10) / 10;
            return `
              <tr>
                <td><strong>${escapeHtml(d.dateKey)}</strong>${d.dateKey === rep.todayKey ? ' <span class="tag tag-accent" style="font-size:10px;">今日</span>' : ""}</td>
                <td class="sub-note">${escapeHtml(detailTxt)}</td>
                ${hasAnyTrial ? `<td>${trJpy > 0 ? `約 ¥${trJpy}` : "-"}</td>` : ""}
                <td style="text-align:right;font-weight:800;font-variant-numeric:tabular-nums;">${tot > 0 ? `約 ¥${tot.toLocaleString()}` : "¥0"}</td>
              </tr>`;
          })
          .join("")}
      </tbody>
    </table>`;
}

async function loadAdminTrialLinks() {
  if (!state.config?.isAdmin) return;
  try {
    const res = await api("/api/admin/trial-links");
    state.adminTrialLinks = Array.isArray(res.links) ? res.links : [];
    renderAdminTrialLinks();
  } catch {}
}

function renderAdminTrialLinks() {
  const wrap = $("adminTrialLinksList");
  if (!wrap) return;
  const list = state.adminTrialLinks || [];
  if (!list.length) {
    wrap.innerHTML = `<div class="sub-note">まだ発行済みのトライアルURLはありません。上のフォームから有効期限を決めて1クリックで発行できます。</div>`;
    return;
  }
  wrap.innerHTML = list
    .map((lk) => {
      const statusBadge =
        lk.status === "active"
          ? `<span class="tag tag-jade">有効</span>`
          : lk.status === "revoked"
            ? `<span class="tag" style="background:var(--surface-muted);">停止済</span>`
            : `<span class="tag tag-accent">期限切れ</span>`;
      const modeTxt =
        lk.keyMode === "byok"
          ? "各自キー入力(¥0・人数無制限)"
          : `利用 ${lk.uniqueUsers || 0}人 ・ 本日計 ${lk.todayCalls}回（1人上限 ${lk.maxDailyCalls}回/日） ・ 累計 約¥${lk.totalJpy}/¥${lk.maxTotalJpy}`;
      return `
        <div class="trial-link-row ${lk.status !== "active" ? "is-inactive" : ""}">
          <div style="min-width:0;flex:1;">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              ${statusBadge}
              <strong style="font-size:13px;">${escapeHtml(lk.label)}</strong>
              <span class="sub-note">期限: ${escapeHtml(formatJstDateTimeShort(lk.expiresAt))} まで</span>
            </div>
            <div class="sub-note" style="margin-top:2px;">${escapeHtml(modeTxt)} ／ 総実行 ${lk.totalCalls}回</div>
          </div>
          <div style="display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;">
            ${lk.shareUrl && lk.status === "active" ? `<button class="btn btn-secondary btn-sm btn-copy-trial-url" data-url="${escapeHtml(lk.shareUrl)}" type="button">${ico("copy", 13)} URLコピー</button>` : ""}
            ${lk.status === "active" ? `<button class="btn btn-secondary btn-sm btn-revoke-trial" data-id="${escapeHtml(lk.id)}" type="button">即時停止</button>` : ""}
            <button class="btn-ico sm danger btn-delete-trial" data-id="${escapeHtml(lk.id)}" type="button" data-tip="履歴から削除" aria-label="削除">${ico("trash", 14)}</button>
          </div>
        </div>`;
    })
    .join("");

  wrap.querySelectorAll(".btn-copy-trial-url").forEach((btn) => {
    btn.addEventListener("click", async () => {
      await navigator.clipboard.writeText(btn.dataset.url || "");
      showToast("トライアルURLをコピーしました");
    });
  });
  wrap.querySelectorAll(".btn-revoke-trial").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("このトライアルURLを今すぐ停止しますか？（相手は即座にアクセスできなくなります）")) return;
      const res = await api(`/api/admin/trial-links/${encodeURIComponent(btn.dataset.id)}/revoke`, { method: "POST" });
      state.adminTrialLinks = res.links || [];
      renderAdminTrialLinks();
      showToast("トライアルURLを停止しました");
    });
  });
  wrap.querySelectorAll(".btn-delete-trial").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("このトライアルURL記録を完全に削除しますか？")) return;
      const res = await api(`/api/admin/trial-links/${encodeURIComponent(btn.dataset.id)}`, { method: "DELETE" });
      state.adminTrialLinks = res.links || [];
      renderAdminTrialLinks();
      showToast("トライアルURLを削除しました");
    });
  });
}

function captureOrExpandEditorSelection() {
  const ed = $("mainEditor");
  if (!ed || !ed.value) return null;
  const val = ed.value;
  let start = ed.selectionStart ?? 0;
  let end = ed.selectionEnd ?? 0;
  if (end - start >= 2) {
    return { start, end, text: val.slice(start, end) };
  }
  // 未選択時はカーソルがある行（空行なら先頭行）を自動選択してスマホでも1タップで使えるようにする
  let lineStart = val.lastIndexOf("\n", Math.max(0, start - 1)) + 1;
  let lineEnd = val.indexOf("\n", start);
  if (lineEnd === -1) lineEnd = val.length;
  if (val.slice(lineStart, lineEnd).trim().length < 2) {
    const firstNonEmpty = val.split("\n").find((l) => l.trim().length >= 2) || val.slice(0, Math.min(80, val.length));
    lineStart = Math.max(0, val.indexOf(firstNonEmpty));
    lineEnd = lineStart + firstNonEmpty.length;
  }
  ed.focus();
  ed.setSelectionRange(lineStart, lineEnd);
  return { start: lineStart, end: lineEnd, text: val.slice(lineStart, lineEnd) };
}

function updateSelectionRewriteUiFromRange(range) {
  if (!range || !range.text.trim()) return;
  state.selRewriteRange = range;
  const oneLine = range.text.replace(/\s+/g, " ").trim();
  if ($("selRewriteSnippet")) {
    $("selRewriteSnippet").textContent = `「${oneLine.slice(0, 34)}${oneLine.length > 34 ? "…" : ""}」（${range.text.length}字）`;
  }
  $("selectionRewritePanel")?.classList.remove("hidden");
}

async function handleRunSelectionRewrite() {
  const ed = $("mainEditor");
  if (!ed) return;
  const range = state.selRewriteRange || captureOrExpandEditorSelection();
  if (!range || !range.text.trim()) {
    return showToast("エディタ内の書き直したい部分を選択してください");
  }
  updateSelectionRewriteUiFromRange(range);

  const activePresetBtn = document.querySelector("#selRewritePresetPills .filter-pill.active");
  const presetInst = activePresetBtn?.dataset.rwpreset || "";
  const customInst = ($("selRewriteCustomInput")?.value || "").trim();
  const instruction = [presetInst, customInst].filter(Boolean).join(" ／ ");

  const full = ed.value || "";
  const beforeContext = full.slice(Math.max(0, range.start - 360), range.start);
  const afterContext = full.slice(range.end, Math.min(full.length, range.end + 360));
  const prefs = loadBrowserPrefs();

  const btn = $("btnRunSelectionRewrite");
  const lbl = $("btnRunSelectionRewriteLabel");
  if (state.activeRewriteAbort) {
    cancelActiveSelectionRewrite();
    return;
  }
  const rwAbort = new AbortController();
  state.activeRewriteAbort = rwAbort;
  state.rewriteAbortedByUser = false;
  if (btn) {
    btn.disabled = false;
    btn.classList.add("is-canceling-mode");
  }
  if (lbl) lbl.textContent = "⏹ 途中停止";

  try {
    const res = await api("/api/rewrite-selection", {
      method: "POST",
      signal: rwAbort.signal,
      body: JSON.stringify({
        characterId: getActiveCharacter()?.id || "",
        selectedText: range.text,
        beforeContext,
        afterContext,
        instruction,
        count: 3,
        geminiModel: prefs.geminiModel || state.config?.geminiModel || "",
      }),
    });
    const cands = Array.isArray(res.candidates) ? res.candidates : [];
    const listEl = $("selRewriteCandidates");
    if (listEl) {
      listEl.classList.remove("hidden");
      listEl.innerHTML = cands
        .map(
          (c, i) => `
          <button class="sel-rw-cand-btn" data-cidx="${i}" type="button">
            <div class="sel-rw-cand-top">
              <span>${escapeHtml(c.label || `案${i + 1}`)}</span>
              <span>クリックでこの部分だけ差し替え</span>
            </div>
            <div class="sel-rw-cand-text">${escapeHtml(c.text || "")}</div>
          </button>`
        )
        .join("");

      listEl.querySelectorAll(".sel-rw-cand-btn").forEach((cBtn) => {
        cBtn.addEventListener("click", () => {
          const picked = cands[Number(cBtn.dataset.cidx)];
          if (!picked) return;
          const curVal = ed.value;
          state.selRewriteUndoValue = curVal;
          const s = Math.max(0, Math.min(curVal.length, state.selRewriteRange?.start ?? 0));
          const e = Math.max(s, Math.min(curVal.length, state.selRewriteRange?.end ?? s));
          const nextVal = curVal.slice(0, s) + picked.text + curVal.slice(e);
          ed.value = nextVal;
          const newEnd = s + picked.text.length;
          state.selRewriteRange = { start: s, end: newEnd, text: picked.text };
          ed.focus();
          ed.setSelectionRange(s, newEnd);
          updateSelectionRewriteUiFromRange(state.selRewriteRange);
          $("btnUndoSelectionRewrite")?.classList.remove("hidden");
          saveCurrentEditorToDraftItem();
          updateEditorMeterAndDiff();
          renderBatchOverview();
          scheduleGenerationAutoSave();
          showToast("選択した部分だけを差し替えました");
        });
      });
    }
    loadDailyCostReport(state.dailyCostDays || 14);
  } catch (err) {
    if (isUserAbortError(err, state.rewriteAbortedByUser || rwAbort.signal.aborted)) {
      showToast(STUDIO_CANCEL_TOAST);
    } else {
      showToast(err.message || "選択範囲の再生成に失敗しました。もう一度お試しください");
    }
  } finally {
    state.activeRewriteAbort = null;
    state.rewriteAbortedByUser = false;
    if (btn) {
      btn.disabled = false;
      btn.classList.remove("is-canceling-mode");
    }
    if (lbl) lbl.textContent = "3案出す";
  }
}

function bindTrialCostAndSelectionRewriteEvents() {
  // 日別コスト期間タブ
  document.querySelectorAll("#dailyCostRangeTabs [data-costdays]").forEach((btn) => {
    btn.addEventListener("click", () => {
      loadDailyCostReport(Number(btn.dataset.costdays) || 14);
    });
  });

  // トライアル期限クイックボタン
  document.querySelectorAll("[data-expdays]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if ($("trialExpiresInput")) {
        $("trialExpiresInput").value = defaultTrialExpiryLocalValue(btn.dataset.expdays);
      }
    });
  });

  $("trialKeyModeSelect")?.addEventListener("change", (e) => {
    $("trialQuotaFieldsWrap")?.classList.toggle("hidden", e.target.value === "byok");
  });

  $("btnCreateTrialLink")?.addEventListener("click", async () => {
    const rawExp = ($("trialExpiresInput")?.value || "").trim();
    if (!rawExp) return showToast("有効期限の日時を選択してください");
    // datetime-local の値を JST (+09:00) として解釈
    const expiresAt = Date.parse(rawExp.length === 16 ? `${rawExp}:59+09:00` : rawExp);
    if (!Number.isFinite(expiresAt) || expiresAt <= Date.now() + 60_000) {
      return showToast("現在より未来の日時を指定してください");
    }
    const prefs = loadBrowserPrefs();
    const keyMode = $("trialKeyModeSelect")?.value || "server_encrypted";
    const hasAnyBrowserKey = Boolean(prefs.geminiKey || prefs.anthropicKey || prefs.openaiKey || prefs.xaiKey);
    if (keyMode === "server_encrypted" && !hasAnyBrowserKey) {
      $("settingsModal")?.classList.remove("hidden");
      return showToast("すぐ試せるモードで発行するには、先にAPI設定モーダルでいずれかのAPIキーを保存してください");
    }
    const btn = $("btnCreateTrialLink");
    btn.disabled = true;
    try {
      const res = await api("/api/admin/trial-links", {
        method: "POST",
        body: JSON.stringify({
          label: ($("trialLabelInput")?.value || "").trim() || "お試しトライアル",
          expiresAt,
          keyMode,
          maxDailyCalls: Number($("trialMaxDailyInput")?.value) || 20,
          maxTotalJpy: Number($("trialMaxJpyInput")?.value) || 1000,
          lendGeminiKey: keyMode === "server_encrypted" ? prefs.geminiKey || "" : "",
          lendAnthropicKey: keyMode === "server_encrypted" ? prefs.anthropicKey || "" : "",
          lendOpenaiKey: keyMode === "server_encrypted" ? prefs.openaiKey || "" : "",
          lendXaiKey: keyMode === "server_encrypted" ? prefs.xaiKey || "" : "",
        }),
      });
      state.adminTrialLinks = res.links || [];
      renderAdminTrialLinks();
      if (res.shareUrl) {
        if ($("issuedTrialUrlInput")) $("issuedTrialUrlInput").value = res.shareUrl;
        $("issuedTrialUrlBox")?.classList.remove("hidden");
        try {
          await navigator.clipboard.writeText(res.shareUrl);
        } catch {}
        showToast("期限付きトライアルURLを発行し、コピーしました");
      }
    } catch (err) {
      alert(err.message);
    } finally {
      btn.disabled = false;
    }
  });

  $("btnCopyIssuedTrialUrl")?.addEventListener("click", async () => {
    const u = $("issuedTrialUrlInput")?.value || "";
    if (!u) return;
    await navigator.clipboard.writeText(u);
    showToast("トライアルURLをコピーしました");
  });

  // エディタ選択部分AI再生成
  const checkEditorSelection = () => {
    const ed = $("mainEditor");
    if (!ed) return;
    const s = ed.selectionStart ?? 0;
    const e = ed.selectionEnd ?? 0;
    if (e - s >= 2) {
      const text = ed.value.slice(s, e);
      if (text.trim().length >= 2) {
        updateSelectionRewriteUiFromRange({ start: s, end: e, text });
      }
    }
  };
  ["mouseup", "keyup", "touchend"].forEach((ev) => {
    $("mainEditor")?.addEventListener(ev, () => setTimeout(checkEditorSelection, 25));
  });

  $("btnOpenSelectionRewrite")?.addEventListener("click", () => {
    const r = captureOrExpandEditorSelection();
    if (!r) return showToast("先に原稿を作成するか入力してください");
    updateSelectionRewriteUiFromRange(r);
    handleRunSelectionRewrite();
  });

  $("btnCloseSelectionRewrite")?.addEventListener("click", () => {
    $("selectionRewritePanel")?.classList.add("hidden");
  });

  document.querySelectorAll("#selRewritePresetPills .filter-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      document.querySelectorAll("#selRewritePresetPills .filter-pill").forEach((p) => p.classList.toggle("active", p === pill));
    });
  });

  $("btnRunSelectionRewrite")?.addEventListener("click", handleRunSelectionRewrite);
  $("selRewriteCustomInput")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleRunSelectionRewrite();
    }
  });

  $("btnUndoSelectionRewrite")?.addEventListener("click", () => {
    const ed = $("mainEditor");
    if (!ed || typeof state.selRewriteUndoValue !== "string") return;
    ed.value = state.selRewriteUndoValue;
    state.selRewriteUndoValue = null;
    $("btnUndoSelectionRewrite")?.classList.add("hidden");
    saveCurrentEditorToDraftItem();
    updateEditorMeterAndDiff();
    renderBatchOverview();
    scheduleGenerationAutoSave();
    showToast("差し替え前の文章に戻しました");
  });
}

/* ============================================================================
 * Obsidian Vault ナレッジベース連携（X URL取込・構造化編集・型/方向性分離注入・フォルダ双方向同期）
 * ============================================================================ */
state.vaultKbItems = [];
state.vaultKbAllCatalog = [];
state.vaultKbTags = [];
state.vaultKbConfig = null;
state.vaultKbSelectedId = "";
state.vaultKbEditingItem = null;
state.vaultKbFilterType = "all";
state.vaultKbFilterStatus = "all";
state.vaultKbDirHandle = null;

function renderUsedVaultKbBanner(gen) {
  const banner = $("usedVaultKbBanner");
  if (!banner) return;
  const used = Array.isArray(gen?.usedVaultKnowledge) ? gen.usedVaultKnowledge : [];
  if (!used.length) {
    banner.classList.add("hidden");
    banner.innerHTML = "";
    return;
  }
  banner.classList.remove("hidden");
  banner.innerHTML =
    `<strong style="display:inline-flex;align-items:center;gap:4px;color:var(--accent);">${ico("database", 13)} 使用ナレッジ:</strong>` +
    used
      .map(
        (u) =>
          `<button class="used-vkb-chip ${u.role === "型" ? "is-pattern" : ""}" data-vkbid="${escapeHtml(u.id)}" type="button" data-tip="クリックして参照元のナレッジ詳細を開く">
            <span>[${escapeHtml(u.role || "参照")}]</span>
            <span>${escapeHtml(u.title)}</span>
          </button>`
      )
      .join("");

  banner.querySelectorAll(".used-vkb-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.vkbid;
      switchMainView("vault-kb");
      if (id) openVaultKbItem(id);
    });
  });
}

function renderStudioVaultKbSelector() {
  const sel = $("studioVaultKbPatternSelect");
  if (!sel) return;
  const curVal = sel.value || "";
  const pool = Array.isArray(state.vaultKbAllCatalog) && state.vaultKbAllCatalog.length
    ? state.vaultKbAllCatalog
    : state.vaultKbItems || [];

  sel.innerHTML =
    `<option value="">型指定なし（種別・タグから方向性を自動参照）</option>` +
    pool
      .map((it) => {
        const mark = it.status === "draft" ? "[下書き] " : "";
        return `<option value="${escapeHtml(it.id)}" ${it.id === curVal ? "selected" : ""}>${escapeHtml(mark)}[${escapeHtml(it.type)}] ${escapeHtml(it.title)}</option>`;
      })
      .join("");
}

function renderVaultKbSettingsStats() {
  const cfg = state.vaultKbConfig || state.data?.vaultKbConfig;
  if (!cfg) return;
  if ($("vaultKbRootPathInput") && document.activeElement !== $("vaultKbRootPathInput")) {
    $("vaultKbRootPathInput").value = cfg.rootPath || "/Users/od/2nd-Brain/03_知識ベース/執筆本陣ナレッジ";
  }
  if ($("vkbRootBadge")) {
    const syncNote = cfg.localFsAvailable
      ? "ローカル直結"
      : state.vaultKbDirHandle
      ? "Macフォルダ接続中"
      : cfg.pendingFsSyncCount > 0
      ? `未書き出し ${cfg.pendingFsSyncCount}件`
      : "D1インデックス同期";
    $("vkbRootBadge").textContent = `${cfg.rootPath || ""}（全${cfg.totalCount || 0}件 / 確定${cfg.verifiedCount || 0}件 / ${syncNote}）`;
  }
  if ($("vaultKbSettingsStats")) {
    $("vaultKbSettingsStats").textContent = `登録インデックス合計: ${cfg.totalCount || 0}件（確定済: ${cfg.verifiedCount || 0}件 ／ 未確定ドラフト: ${cfg.draftCount || 0}件）`;
  }
}

async function loadVaultKbList({ silent = false, rescan = false } = {}) {
  try {
    const memberVal = $("vkbMemberFilter")?.value || "all";
    const visVal = $("vkbVisibilityFilter")?.value || "all";
    const params = new URLSearchParams({
      type: state.vaultKbFilterType || "all",
      status: state.vaultKbFilterStatus || "all",
      member: memberVal,
      visibility: visVal,
      tag: $("vkbTagFilterSelect")?.value || "",
      q: ($("vkbSearchInput")?.value || "").trim(),
      minLikes: $("vkbMinLikes")?.value || "0",
      minViews: $("vkbMinViews")?.value || "0",
      minBookmarks: $("vkbMinBookmarks")?.value || "0",
      sort: $("vkbSortSelect")?.value || "newest",
    });
    if (rescan) params.set("rescan", "1");

    const res = await api(`/api/vault-kb?${params.toString()}`);
    state.vaultKbConfig = res.config || state.vaultKbConfig;
    state.vaultKbItems = Array.isArray(res.items) ? res.items : [];
    state.vaultKbTags = Array.isArray(res.allTags) ? res.allTags : [];

    const noFilterApplied =
      (state.vaultKbFilterType || "all") === "all" &&
      (state.vaultKbFilterStatus || "all") === "all" &&
      memberVal === "all" &&
      visVal === "all" &&
      !($("vkbTagFilterSelect")?.value || "") &&
      !($("vkbSearchInput")?.value || "").trim() &&
      !(Number($("vkbMinLikes")?.value) > 0) &&
      !(Number($("vkbMinViews")?.value) > 0) &&
      !(Number($("vkbMinBookmarks")?.value) > 0);
    if (noFilterApplied) {
      state.vaultKbAllCatalog = state.vaultKbItems;
    }

    renderVaultKbTagDropdown();
    renderStudioVaultKbSelector();
    renderVaultKbSettingsStats();
    renderNavBadges();
    renderVaultKbListPane();

    if (!state.vaultKbSelectedId && state.vaultKbItems.length > 0 && $("view-vault-kb")?.classList.contains("active")) {
      await openVaultKbItem(state.vaultKbItems[0].id);
    }
  } catch (err) {
    if (!silent) console.warn("Vault KB load warning:", err);
  }
}

function renderVaultKbTagDropdown() {
  const sel = $("vkbTagFilterSelect");
  if (!sel) return;
  const cur = sel.value || "";
  sel.innerHTML =
    `<option value="">すべてのタグ</option>` +
    (state.vaultKbTags || [])
      .map(
        (t) =>
          `<option value="${escapeHtml(t.tag)}" ${t.tag === cur ? "selected" : ""}>#${escapeHtml(t.tag)} (${t.count})</option>`
      )
      .join("");
}

function formatCompactMetricNum(n) {
  const v = Number(n) || 0;
  if (v >= 10000) return `${(v / 10000).toFixed(1).replace(/\.0$/, "")}万`;
  return v.toLocaleString();
}

function renderVaultKbListPane() {
  const pane = $("vkbListPane");
  if (!pane) return;
  const items = state.vaultKbItems || [];
  if (!items.length) {
    pane.innerHTML = `<div class="card" style="padding:18px;text-align:center;"><span class="sub-note">条件に一致するナレッジがありません。上のX URL欄から取り込むか、「手動で新規作成」または「ボールト同期」をお試しください。</span></div>`;
    return;
  }

  pane.innerHTML = items
    .map((it) => {
      const isSelected = it.id === state.vaultKbSelectedId;
      const isVerified = it.status === "verified";
      const creatorLabel = it.authorName || it.createdBy || "";
      const tagsHtml = (it.tags || [])
        .slice(0, 4)
        .map((t) => `<span class="tag" style="font-size:10.5px;padding:1px 6px;">#${escapeHtml(t)}</span>`)
        .join(" ");
      return `
        <div class="vkb-item-card ${isSelected ? "active" : ""}" data-vkbid="${escapeHtml(it.id)}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
            <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
              <span class="tag tag-accent">${escapeHtml(it.type)}</span>
              <span class="tag ${isVerified ? "tag-jade" : ""}">${isVerified ? "確定済" : "AI下書き"}</span>
              ${creatorLabel ? `<span class="sub-note" style="font-size:10.5px;">登録:${escapeHtml(creatorLabel)}</span>` : ""}
              ${it.visibility === "private" ? `<span style="font-size:10.5px;color:var(--amber);font-weight:700;">個人限定</span>` : ""}
            </div>
            <span class="sub-note" style="font-size:11px;">${escapeHtml(it.author || it.platform || "")}</span>
          </div>
          <div class="vkb-item-title">${escapeHtml(it.title)}</div>
          <div class="vkb-item-metrics">
            <span>表示 ${formatCompactMetricNum(it.views)}</span>
            <span>いいね ${formatCompactMetricNum(it.likes)}</span>
            <span>ブクマ ${formatCompactMetricNum(it.bookmarks)}</span>
            ${Number(it.saveRate) > 0 ? `<span style="color:var(--accent);font-weight:700;">保存率 ${it.saveRate}%</span>` : ""}
            <span>${escapeHtml(it.collectedAt || "")}</span>
          </div>
          ${tagsHtml ? `<div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:5px;">${tagsHtml}</div>` : ""}
        </div>
      `;
    })
    .join("");

  pane.querySelectorAll(".vkb-item-card").forEach((card) => {
    card.addEventListener("click", () => {
      openVaultKbItem(card.dataset.vkbid);
    });
  });
}

async function openVaultKbItem(id) {
  if (!id) return;
  state.vaultKbSelectedId = id;
  renderVaultKbListPane();
  try {
    const res = await api(`/api/vault-kb/${encodeURIComponent(id)}`);
    if (!res?.item) return;
    populateVaultKbEditor(res.item);
  } catch (err) {
    alert(err.message);
  }
}

function populateVaultKbEditor(item) {
  state.vaultKbEditingItem = item;
  $("vkbEmptyState")?.classList.add("hidden");
  $("vkbEditorBody")?.classList.remove("hidden");

  const isVerified = item.status === "verified";
  const isNew = !item.id;
  const canEdit = isNew || item.isMine !== false || Boolean(state.config?.isAdmin);
  if ($("vkbStatusBadge")) {
    $("vkbStatusBadge").textContent = isVerified ? "確定済（自動注入対象）" : "AI下書き（内容を確認して確定してください）";
    $("vkbStatusBadge").className = `tag ${isVerified ? "tag-jade" : "tag-accent"}`;
  }
  const authorBadge = $("vkbAuthorBadge");
  if (authorBadge) {
    const creator = item.authorName || item.createdBy || "";
    if (creator) {
      authorBadge.classList.remove("hidden");
      authorBadge.classList.toggle("is-other", item.isMine === false);
      authorBadge.textContent = `登録: ${creator}`;
    } else {
      authorBadge.classList.add("hidden");
    }
  }
  if ($("vkbEditVisibility")) {
    $("vkbEditVisibility").value = item.visibility === "private" ? "private" : "group";
    $("vkbEditVisibility").disabled = !canEdit;
  }
  $("btnSaveVkbDraft")?.classList.toggle("hidden", !canEdit);
  $("btnVerifySaveVkb")?.classList.toggle("hidden", !canEdit);
  $("btnDeleteVkbItem")?.classList.toggle("hidden", !canEdit);

  if ($("vkbRelPathLabel")) {
    $("vkbRelPathLabel").textContent = item.relPath || `${item.type || "バズポスト"}/新規.md`;
  }

  $("vkbEditTitle").value = item.title || "";
  $("vkbEditType").value = item.type || "バズポスト";
  $("vkbEditPlatform").value = item.platform || "X";
  $("vkbEditAuthor").value = item.author || "";
  $("vkbEditSourceUrl").value = item.sourceUrl || "";
  $("vkbEditCollectedAt").value = item.collectedAt || getTodayJstKeyClient();
  $("vkbEditViews").value = Number(item.views) || 0;
  $("vkbEditLikes").value = Number(item.likes) || 0;
  $("vkbEditBookmarks").value = Number(item.bookmarks) || 0;
  $("vkbEditTags").value = Array.isArray(item.tags) ? item.tags.join(", ") : "";
  $("vkbEditRawSource").value = item.rawSource || "";
  $("vkbEditVerbalization").value =
    item.verbalization ||
    "- **趣旨（方向性）**: \n- **型（構成・リズム）**: \n- **効いた表現**: ";
  $("vkbEditPorting").value = item.porting || "- ";
}

async function writeMdToConnectedBrowserDir(relPath, rawMarkdown) {
  if (!state.vaultKbDirHandle || !relPath || !rawMarkdown) return false;
  try {
    const parts = String(relPath).replace(/\\/g, "/").replace(/^\/+/, "").split("/").filter(Boolean);
    const fileName = parts.pop();
    if (!fileName) return false;
    let dir = state.vaultKbDirHandle;
    for (const folder of parts) {
      dir = await dir.getDirectoryHandle(folder, { create: true });
    }
    const fh = await dir.getFileHandle(fileName, { create: true });
    const writable = await fh.createWritable();
    await writable.write(rawMarkdown);
    await writable.close();
    return true;
  } catch (err) {
    console.warn("Browser FS write skipped:", err);
    return false;
  }
}

async function saveVaultKbFromEditor(nextStatus = "verified") {
  const title = ($("vkbEditTitle")?.value || "").trim();
  if (!title) {
    shakeField($("vkbEditTitle"));
    return alert("タイトルを入力してください。");
  }
  const payload = {
    title,
    type: $("vkbEditType")?.value || "バズポスト",
    status: nextStatus,
    visibility: $("vkbEditVisibility")?.value || "group",
    platform: $("vkbEditPlatform")?.value || "X",
    author: ($("vkbEditAuthor")?.value || "").trim(),
    sourceUrl: ($("vkbEditSourceUrl")?.value || "").trim(),
    collectedAt: $("vkbEditCollectedAt")?.value || getTodayJstKeyClient(),
    views: Math.max(0, Number($("vkbEditViews")?.value) || 0),
    likes: Math.max(0, Number($("vkbEditLikes")?.value) || 0),
    bookmarks: Math.max(0, Number($("vkbEditBookmarks")?.value) || 0),
    tags: ($("vkbEditTags")?.value || "")
      .split(/[,、]+/)
      .map((s) => s.trim().replace(/^#+/, ""))
      .filter(Boolean),
    rawSource: $("vkbEditRawSource")?.value || "",
    verbalization: $("vkbEditVerbalization")?.value || "",
    porting: $("vkbEditPorting")?.value || "",
  };

  const existingId = state.vaultKbEditingItem?.id || "";
  const method = existingId ? "PUT" : "POST";
  const endpoint = existingId ? `/api/vault-kb/${encodeURIComponent(existingId)}` : "/api/vault-kb";

  try {
    const res = await api(endpoint, {
      method,
      body: JSON.stringify(payload),
    });
    if (res.item) {
      if (state.vaultKbDirHandle && res.item.rawMarkdown && res.item.relPath) {
        const wrote = await writeMdToConnectedBrowserDir(res.item.relPath, res.item.rawMarkdown);
        if (wrote) {
          await api("/api/vault-kb/sync-fs", {
            method: "POST",
            body: JSON.stringify({ files: [], markSyncedIds: [res.item.id] }),
          }).catch(() => {});
        }
      }
      state.vaultKbSelectedId = res.item.id;
      populateVaultKbEditor(res.item);
    }
    await loadVaultKbList({ silent: true });
    showToast(nextStatus === "verified" ? "確定してボールト(.md)へ保存しました" : "下書きとして保存しました");
  } catch (err) {
    alert(err.message);
  }
}

async function handleVaultKbBrowserOrLocalSync() {
  // ローカルサーバー稼働時はNode側で直接再走査
  if (state.vaultKbConfig?.localFsAvailable || state.data?.vaultKbConfig?.localFsAvailable) {
    const res = await api("/api/vault-kb/rescan", { method: "POST", body: "{}" });
    state.vaultKbConfig = res.config;
    await loadVaultKbList({ silent: true });
    showToast(`ローカルボールトを再走査しました（${res.config?.totalCount || 0}件）`);
    return;
  }

  // Web/Cloudflare利用時: File System Access API で Mac上の Obsidian フォルダと直接 .md 双方向同期
  if (typeof window.showDirectoryPicker !== "function") {
    await loadVaultKbList({ rescan: true });
    showToast("MacのChromeで開くとローカルObsidianフォルダと直接.md同期できます（インデックスを更新しました）");
    return;
  }

  try {
    if (!state.vaultKbDirHandle) {
      state.vaultKbDirHandle = await window.showDirectoryPicker({ mode: "readwrite" });
    }
    const collectedFiles = [];
    const walkDir = async (dirHandle, prefix = "") => {
      for await (const [name, handle] of dirHandle.entries()) {
        if (name.startsWith(".")) continue;
        const rel = prefix ? `${prefix}/${name}` : name;
        if (handle.kind === "directory") {
          await walkDir(handle, rel);
        } else if (handle.kind === "file" && name.toLowerCase().endsWith(".md") && name.toLowerCase() !== "readme.md") {
          const file = await handle.getFile();
          const rawMarkdown = await file.text();
          collectedFiles.push({
            relPath: rel,
            rawMarkdown,
            mtimeMs: file.lastModified || Date.now(),
          });
        }
      }
    };
    await walkDir(state.vaultKbDirHandle);

    const syncRes = await api("/api/vault-kb/sync-fs", {
      method: "POST",
      body: JSON.stringify({
        files: collectedFiles,
        fullDirectoryScan: true,
      }),
    });

    const pending = Array.isArray(syncRes.pendingToWrite) ? syncRes.pendingToWrite : [];
    const writtenIds = [];
    for (const p of pending) {
      const ok = await writeMdToConnectedBrowserDir(p.relPath, p.rawMarkdown);
      if (ok) writtenIds.push(p.id);
    }
    if (writtenIds.length > 0) {
      await api("/api/vault-kb/sync-fs", {
        method: "POST",
        body: JSON.stringify({ files: [], markSyncedIds: writtenIds }),
      });
    }

    await loadVaultKbList({ silent: true });
    showToast(
      `Obsidianフォルダと同期完了（読込 ${collectedFiles.length}件${writtenIds.length ? ` ／ 新規.md書出 ${writtenIds.length}件` : ""}）`
    );
  } catch (err) {
    if (err?.name === "AbortError") return;
    alert(`フォルダ同期エラー: ${err.message}`);
  }
}

function bindVaultKbEvents() {
  $("btnStudioOpenVaultKb")?.addEventListener("click", () => switchMainView("vault-kb"));
  $("btnOpenVaultKbFromSettings")?.addEventListener("click", () => switchMainView("vault-kb"));

  $("chkStudioVaultKbEnabled")?.addEventListener("change", (e) => {
    $("studioVaultKbControls")?.classList.toggle("hidden", !e.target.checked);
  });

  $("btnVkbBrowserSync")?.addEventListener("click", handleVaultKbBrowserOrLocalSync);
  $("btnSettingsBrowserSyncVkb")?.addEventListener("click", handleVaultKbBrowserOrLocalSync);

  $("btnSaveVaultKbRoot")?.addEventListener("click", async () => {
    const rootPath = ($("vaultKbRootPathInput")?.value || "").trim();
    if (!rootPath) return alert("ルートフォルダパスを入力してください。");
    try {
      const res = await api("/api/vault-kb/config", {
        method: "POST",
        body: JSON.stringify({ rootPath }),
      });
      state.vaultKbConfig = res.config;
      await loadVaultKbList({ silent: true });
      showToast(`ナレッジのルートフォルダを更新しました（${res.config?.totalCount || 0}件）`);
    } catch (err) {
      alert(err.message);
    }
  });

  $("btnNewVaultKbManual")?.addEventListener("click", () => {
    state.vaultKbSelectedId = "";
    renderVaultKbListPane();
    populateVaultKbEditor({
      id: "",
      title: "",
      type: state.vaultKbFilterType !== "all" ? state.vaultKbFilterType : "バズポスト",
      status: "draft",
      platform: "X",
      author: "",
      sourceUrl: "",
      collectedAt: getTodayJstKeyClient(),
      views: 0,
      likes: 0,
      bookmarks: 0,
      tags: [],
      rawSource: "",
      verbalization: "- **趣旨（方向性）**: \n- **型（構成・リズム）**: \n- **効いた表現**: ",
      porting: "- ",
    });
    $("vkbEditTitle")?.focus();
  });

  $("btnIngestVaultKbUrl")?.addEventListener("click", async () => {
    const url = ($("vkbIngestUrlInput")?.value || "").trim();
    if (!url) {
      shakeField($("vkbIngestUrlInput"));
      return alert("取り込むX（Twitter）のポスト・スレッド・記事URLを入力してください。");
    }
    const btn = $("btnIngestVaultKbUrl");
    const prevHtml = btn.innerHTML;
    btn.disabled = true;
    btn.textContent = "全文＆数字取得・AI言語化中...";
    try {
      const res = await api("/api/vault-kb/ingest-url", {
        method: "POST",
        body: JSON.stringify({
          url,
          customType: $("vkbIngestTypeSelect")?.value || "",
          geminiModel: loadBrowserPrefs().geminiModel || null,
        }),
      });
      $("vkbIngestUrlInput").value = "";
      if (res.item) {
        if (state.vaultKbDirHandle && res.item.rawMarkdown && res.item.relPath) {
          const wrote = await writeMdToConnectedBrowserDir(res.item.relPath, res.item.rawMarkdown);
          if (wrote) {
            await api("/api/vault-kb/sync-fs", {
              method: "POST",
              body: JSON.stringify({ files: [], markSyncedIds: [res.item.id] }),
            }).catch(() => {});
          }
        }
        state.vaultKbSelectedId = res.item.id;
        populateVaultKbEditor(res.item);
      }
      await loadVaultKbList({ silent: true });
      const fm = res.fetchedMetrics || {};
      showToast(
        `取得＆AI下書き完了（表示 ${formatCompactMetricNum(fm.views)} / いいね ${formatCompactMetricNum(fm.likes)} / ブクマ ${formatCompactMetricNum(fm.bookmarks)}）— 右画面で確認して確定してください`
      );
    } catch (err) {
      alert(err.message);
    } finally {
      btn.disabled = false;
      btn.innerHTML = prevHtml;
      hydrateUiIcons(btn);
    }
  });

  $("btnSaveVkbDraft")?.addEventListener("click", () => saveVaultKbFromEditor("draft"));
  $("btnVerifySaveVkb")?.addEventListener("click", () => saveVaultKbFromEditor("verified"));

  $("btnDeleteVkbItem")?.addEventListener("click", async () => {
    const cur = state.vaultKbEditingItem;
    if (!cur?.id) {
      $("vkbEditorBody")?.classList.add("hidden");
      $("vkbEmptyState")?.classList.remove("hidden");
      return;
    }
    if (!confirm(`ナレッジ「${cur.title}」を削除しますか？`)) return;
    try {
      await api(`/api/vault-kb/${encodeURIComponent(cur.id)}`, { method: "DELETE" });
      state.vaultKbSelectedId = "";
      state.vaultKbEditingItem = null;
      $("vkbEditorBody")?.classList.add("hidden");
      $("vkbEmptyState")?.classList.remove("hidden");
      await loadVaultKbList({ silent: true });
      showToast("ナレッジを削除しました");
    } catch (err) {
      alert(err.message);
    }
  });

  $("btnUseVkbForStudio")?.addEventListener("click", () => {
    const cur = state.vaultKbEditingItem;
    const rawText = ($("vkbEditRawSource")?.value || cur?.rawSource || "").trim();
    const isArtType = ["バズ記事", "集客記事", "販売記事"].includes($("vkbEditType")?.value || cur?.type);
    switchMainView("studio");
    switchMode(isArtType ? "article" : rawText ? "remodel" : "post");
    if (rawText) {
      if (isArtType && $("referenceArticle")) {
        if ($("refArticleDetails")) $("refArticleDetails").open = true;
        $("referenceArticle").value = rawText;
      } else if (!isArtType && $("remodelReference")) {
        $("remodelReference").value = rawText;
      }
      saveWorkspaceDraft();
    }
    if (cur?.id) {
      if ($("chkStudioVaultKbEnabled")) {
        $("chkStudioVaultKbEnabled").checked = true;
        $("studioVaultKbControls")?.classList.remove("hidden");
      }
      renderStudioVaultKbSelector();
      if ($("studioVaultKbPatternSelect")) {
        $("studioVaultKbPatternSelect").value = cur.id;
      }
    }
    showToast(`「${cur?.title || "ナレッジ"}」をお手本にして「${getActiveCharacter()?.name || "自分のキャラ"}」で書ける状態にセットしました`);
  });

  $("btnDuplicateVkbStudio")?.addEventListener("click", async () => {
    const cur = state.vaultKbEditingItem;
    const rawText = ($("vkbEditRawSource")?.value || cur?.rawSource || "").trim();
    if (!rawText) return showToast("複製する原文が空です");
    const isArtType = ["バズ記事", "集客記事", "販売記事"].includes($("vkbEditType")?.value || cur?.type);
    const plat = $("vkbEditPlatform")?.value || cur?.platform || "X";
    await duplicateItemToMyStudio({
      text: rawText,
      mediaType: isArtType ? "article" : "post",
      subType: isArtType ? (plat === "note" ? "note記事" : "𝕏記事") : "短文ポスト",
      sourceAuthor: cur?.authorName || cur?.createdBy || cur?.author || "",
    });
  });

  document.querySelectorAll("#vkbTypeTabs .filter-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      document.querySelectorAll("#vkbTypeTabs .filter-pill").forEach((p) => p.classList.toggle("active", p === pill));
      state.vaultKbFilterType = pill.dataset.vkbtype || "all";
      loadVaultKbList();
    });
  });

  document.querySelectorAll("#vkbStatusTabs .filter-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      document.querySelectorAll("#vkbStatusTabs .filter-pill").forEach((p) => p.classList.toggle("active", p === pill));
      state.vaultKbFilterStatus = pill.dataset.vkbstatus || "all";
      loadVaultKbList();
    });
  });

  ["vkbTagFilterSelect", "vkbSortSelect", "vkbMemberFilter", "vkbVisibilityFilter"].forEach((id) => {
    $(id)?.addEventListener("change", () => loadVaultKbList());
  });

  let vkbTimer = null;
  ["vkbSearchInput", "vkbMinLikes", "vkbMinViews", "vkbMinBookmarks"].forEach((id) => {
    $(id)?.addEventListener("input", () => {
      clearTimeout(vkbTimer);
      vkbTimer = setTimeout(() => loadVaultKbList(), 220);
    });
  });
}

function bindUniversalVerbatimVoiceTools() {
  let activeRec = null;
  let activeBtn = null;
  let activeTimer = null;
  let activeChunks = [];

  document.querySelectorAll(".btn-verbatim-voice[data-voice-target]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const targetId = btn.dataset.voiceTarget;
      const targetBox = $(targetId);
      if (!targetBox) return;

      const labelEl = btn.querySelector(".verbatim-voice-label");

      // 録音中なら停止してそのまま文字化APIへ送信
      if (activeRec && activeRec.state === "recording" && activeBtn === btn) {
        activeRec.stop();
        return;
      }
      if (activeRec && activeRec.state === "recording") {
        activeRec.stop();
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        activeChunks = [];
        const mr = new MediaRecorder(stream);
        activeRec = mr;
        activeBtn = btn;
        const origLabel = labelEl ? labelEl.textContent : "音声文字化";

        mr.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) activeChunks.push(ev.data);
        };

        mr.onstop = () => {
          clearInterval(activeTimer);
          stream.getTracks().forEach((t) => t.stop());
          btn.classList.remove("is-recording");
          btn.disabled = true;
          if (labelEl) labelEl.textContent = "そのまま文字化中...";

          const rawMime = (mr.mimeType || "audio/webm").split(";")[0] || "audio/webm";
          const blob = new Blob(activeChunks, { type: rawMime });
          const reader = new FileReader();
          reader.onloadend = async () => {
            try {
              const prefs = loadBrowserPrefs();
              const res = await api("/api/transcribe", {
                method: "POST",
                body: JSON.stringify({
                  audioDataUrl: reader.result,
                  geminiModel: prefs.geminiModel || "",
                }),
              });
              const txt = String(res.transcript || "").trim();
              if (txt) {
                const cur = targetBox.value.trim();
                targetBox.value = cur ? `${cur}\n${txt}` : txt;
                targetBox.focus();
                saveWorkspaceDraft();
                showToast("話した内容をそのまま文字化して入力欄へ反映しました");
              }
            } catch (err) {
              alert(`文字起こしエラー: ${err.message}`);
            } finally {
              btn.disabled = false;
              if (labelEl) labelEl.textContent = origLabel;
              activeRec = null;
              activeBtn = null;
            }
          };
          reader.readAsDataURL(blob);
        };

        mr.start(250);
        btn.classList.add("is-recording");
        let sec = 0;
        if (labelEl) labelEl.textContent = "停止して文字化 (0:00)";
        activeTimer = setInterval(() => {
          sec += 1;
          if (labelEl) {
            labelEl.textContent = `停止して文字化 (${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")})`;
          }
        }, 1000);
      } catch (err) {
        alert(`マイクを起動できませんでした: ${err.message}`);
      }
    });
  });

  // 全モード共通：Web Speech API リアルタイム音声入力
  let activeSpeech = null;
  let activeSpeechBtn = null;
  document.querySelectorAll(".btn-any-speech[data-speech-target]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) {
        return alert("このブラウザはリアルタイム音声認識に未対応です。隣の「音声文字化」ボタンをご利用ください。");
      }
      if (activeSpeech && activeSpeechBtn === btn) {
        activeSpeech.stop();
        activeSpeech = null;
        btn.classList.remove("is-active");
        return;
      }
      if (activeSpeech) {
        activeSpeech.stop();
        activeSpeechBtn?.classList.remove("is-active");
      }
      const targetBox = $(btn.dataset.speechTarget);
      if (!targetBox) return;

      const rec = new SR();
      rec.lang = "ja-JP";
      rec.continuous = true;
      rec.interimResults = false;
      rec.onresult = (ev) => {
        let added = "";
        for (let i = ev.resultIndex; i < ev.results.length; i += 1) {
          if (ev.results[i].isFinal) added += ev.results[i][0].transcript;
        }
        if (added.trim()) {
          const cur = targetBox.value.trim();
          targetBox.value = cur ? `${cur}\n${added.trim()}` : added.trim();
          saveWorkspaceDraft();
        }
      };
      rec.onend = () => {
        btn.classList.remove("is-active");
        if (activeSpeech === rec) activeSpeech = null;
      };
      rec.start();
      activeSpeech = rec;
      activeSpeechBtn = btn;
      btn.classList.add("is-active");
      showToast("リアルタイム音声入力を開始しました（もう一度押すと停止）");
    });
  });
}

const honjinBootStartedAt = performance.now();
function dismissHonjinLaunchCurtainNow() {
  const curtain = $("honjinLaunchCurtain");
  if (!curtain || curtain.classList.contains("is-dismissed")) return;
  curtain.classList.add("is-dismissed");
  document.body.classList.remove("is-launching");
}

function completeHonjinLaunchCurtain(activeChar = null) {
  const curtain = $("honjinLaunchCurtain");
  if (!curtain || curtain.classList.contains("is-dismissed")) return;
  const bar = $("honjinLaunchBar");
  const statusEl = $("honjinLaunchStatus");
  const pctEl = $("honjinLaunchPct");
  if (bar) bar.classList.add("is-complete");
  if (statusEl) {
    statusEl.textContent = activeChar?.name
      ? `「${activeChar.name}」の陣立て完了 — いざ出陣`
      : "陣立て完了 — いざ出陣";
  }
  if (pctEl) pctEl.textContent = "出陣！";
  const elapsed = performance.now() - honjinBootStartedAt;
  const remainMs = Math.max(220, Math.min(520, 620 - elapsed));
  setTimeout(dismissHonjinLaunchCurtainNow, remainMs);
}

$("honjinLaunchCurtain")?.addEventListener("click", dismissHonjinLaunchCurtainNow);

const FIRST_LINE_HEDGE_CLIENT_RE = /(?:と思(?:う|います)|かもしれ(?:ない|ません)|ではないでしょうか|な気が(?:する|します)|かもしれん)/;
const AI_SMELL_CLIENT_WORDS = ["フィルタリング", "最適化", "ターゲット層", "シナジー", "パラダイム", "ソリューション"];
let xFoldManualExpanded = true;
const mixTrayState = { hook: "", body: "", closing: "" };
const capturedDiffHashes = new Set();

bindEvents();
bindTrialCostAndSelectionRewriteEvents();
bindVaultKbEvents();
bindUniversalVerbatimVoiceTools();
bindGeminiLiveStudio();
bindGlobalUxEnhancements();
bindXCreatorPowerPack();
switchMode("post");
bootstrap().catch((err) => {
  dismissHonjinLaunchCurtainNow();
  setStudioError(`データの読込に失敗しました: ${err.message}`);
});

/* ===== 全体UI/UX改善：Escキーモーダル閉じ・文字数リアルタイム表示・下書きクリア＆復元・自動伸縮 ===== */
function bindGlobalUxEnhancements() {
  // 1. Escキーで開いているボトムシート・モーダル閉じ、またはAI生成の途中停止
  document.addEventListener("keydown", (ev) => {
    if (ev.key !== "Escape" || ev.isComposing) return;
    if (state.activeCrossExpandAbort && !$("crossExpandModal")?.classList.contains("hidden")) {
      ev.preventDefault();
      cancelActiveCrossExpand();
      return;
    }
    const openSheet = document.querySelector(".bottom-sheet:not(.hidden)");
    if (openSheet) {
      openSheet.classList.add("hidden");
      openSheet.setAttribute("aria-hidden", "true");
      ev.preventDefault();
      return;
    }
    const openModals = Array.from(document.querySelectorAll(".modal:not(.hidden)"));
    if (openModals.length) {
      const topModal = openModals[openModals.length - 1];
      topModal.classList.add("hidden");
      ev.preventDefault();
      return;
    }
    if (state.activeStudioAbort) {
      ev.preventDefault();
      cancelActiveStudioGeneration();
      return;
    }
    if (state.activeRewriteAbort) {
      ev.preventDefault();
      cancelActiveSelectionRewrite();
    }
  });

  // 2. メイン下書き欄のリアルタイム文字数表示 ＆ ワンクリッククリア（直後復元対応） ＆ 自動高さフィット
  const draftEl = $("postDraft");
  const countEl = $("postDraftCharCount");
  const clearBtn = $("btnClearPostDraft");
  let lastClearedDraft = "";

  function syncDraftMeta() {
    if (!draftEl) return;
    const val = String(draftEl.value || "");
    const len = Array.from(val).length;
    if (countEl) {
      countEl.textContent = `${len}文字`;
      countEl.classList.toggle("is-near-limit", len >= 130 && len <= 140);
      countEl.classList.toggle("is-long", len > 140);
    }
    if (clearBtn) {
      if (len > 0) {
        clearBtn.textContent = "クリア";
        clearBtn.classList.remove("hidden");
      } else if (lastClearedDraft) {
        clearBtn.textContent = "元に戻す";
        clearBtn.classList.remove("hidden");
      } else {
        clearBtn.classList.add("hidden");
      }
    }
    // 入力量に応じて自然に高さを広げる（最小92px〜最大300px）
    draftEl.style.height = "auto";
    const nextH = Math.min(300, Math.max(92, draftEl.scrollHeight));
    draftEl.style.height = `${nextH}px`;
  }

  if (draftEl) {
    draftEl.addEventListener("input", () => {
      if (draftEl.value.trim()) lastClearedDraft = "";
      syncDraftMeta();
    });
    // プログラムからの値書き換え（音声文字化・Live反映・復元）後にも追従
    setTimeout(syncDraftMeta, 150);
    document.addEventListener("focusin", (e) => {
      if (e.target === draftEl) syncDraftMeta();
    });
  }

  clearBtn?.addEventListener("click", () => {
    if (!draftEl) return;
    if (draftEl.value.length > 0) {
      lastClearedDraft = draftEl.value;
      draftEl.value = "";
      saveWorkspaceDraft();
      syncDraftMeta();
      draftEl.focus();
      showToast("下書きをクリアしました（「元に戻す」で復元できます）");
    } else if (lastClearedDraft) {
      draftEl.value = lastClearedDraft;
      lastClearedDraft = "";
      saveWorkspaceDraft();
      syncDraftMeta();
      draftEl.focus();
      showToast("直前の下書きを復元しました");
    }
  });

  // 初期状態で sparkle アイコン等も確実に描画
  hydrateUiIcons(document);
}

/* ===== X発信者特化パワーパック（全9機能クライアント統合） ===== */
function computeClientXTimelineFold(text = "") {
  const raw = String(text || "").replace(/\r\n/g, "\n");
  if (!raw.trim()) return { willFold: false, visiblePart: "", hiddenPart: "" };
  const lines = raw.split("\n");
  let accWeight = 0;
  let visibleChars = 0;
  let folded = false;
  for (let li = 0; li < lines.length; li += 1) {
    if (li >= 5) {
      folded = true;
      break;
    }
    const line = lines[li];
    for (const ch of line) {
      const w = (ch.codePointAt(0) || 0) <= 0x00ff ? 1 : 2;
      if (accWeight + w > 280) {
        folded = true;
        break;
      }
      accWeight += w;
      visibleChars += ch.length;
    }
    if (folded) break;
    if (li < lines.length - 1) {
      if (li + 1 >= 5) {
        folded = true;
        break;
      }
      visibleChars += 1;
      accWeight += 2;
    }
  }
  const visiblePart = folded ? raw.slice(0, visibleChars).trimEnd() : raw;
  const hiddenPart = folded ? raw.slice(visibleChars).replace(/^\n+/, "") : "";
  return {
    willFold: folded && hiddenPart.trim().length > 0,
    visiblePart,
    hiddenPart,
  };
}

function collectAccumulatedMarketKeywords() {
  const bag = [];
  const pats = Array.isArray(state.data?.sharedPatterns) ? state.data.sharedPatterns.slice(0, 18) : [];
  for (const p of pats) {
    if (p.title) bag.push(p.title);
    if (p.firstLine) bag.push(p.firstLine.slice(0, 30));
  }
  const assets = Array.isArray(state.data?.knowledgeAssets) ? state.data.knowledgeAssets.slice(0, 24) : [];
  for (const a of assets) {
    if (a.text) bag.push(a.text);
  }
  const corpus = Array.isArray(state.data?.corpusItems) ? state.data.corpusItems.slice(0, 12) : [];
  for (const c of corpus) {
    if (c.title) bag.push(c.title);
    if (Array.isArray(c.tags)) bag.push(...c.tags);
  }
  return bag;
}

function evaluateClientFoldCliffhanger(fold = {}, rawText = "") {
  const raw = String(rawText || "").replace(/\r\n/g, "\n").trim();
  if (!raw) return { hasFold: false, pct: 0, label: "140字引き", status: "neutral", note: "" };

  if (!fold.willFold) {
    const lines = raw.split("\n").map((l) => l.trim()).filter(Boolean);
    const lastLine = lines[lines.length - 1] || "";
    let shortPct = 84;
    if (FIRST_LINE_HEDGE_CLIENT_RE.test(lastLine)) shortPct -= 22;
    if (/[？?！!]$|(?:だ|る|ない|いい|しろ|してみて|見てほしい|残しておく)。?$/.test(lastLine)) shortPct += 8;
    if (raw.length >= 45 && raw.length <= 138) shortPct += 4;
    shortPct = Math.max(35, Math.min(97, Math.round(shortPct)));
    return {
      hasFold: false,
      pct: shortPct,
      label: "短文キレ・余韻",
      status: shortPct >= 78 ? "excellent" : "good",
      note: "140字以内で折り畳まれず全文が一目で読める短文構成です",
    };
  }

  const visTrim = String(fold.visiblePart || "").trimEnd();
  const lastChar = visTrim.slice(-1);
  const tail28 = visTrim.slice(-28);
  const openQuotes = (visTrim.match(/[「『]/g) || []).length;
  const closeQuotes = (visTrim.match(/[」』]/g) || []).length;
  const endsSentenceClosed = /[。！？!?」』）)]$/.test(visTrim);
  const hasOpenLoopCue =
    /(?:実は|理由は|ただ、?|でも、?|しかし|問題は|結論から言うと|一番の沼|一番もったいない|多くの人が|真逆の|答えは|共通点は|決定的な差|これ、|なぜなら|次の\d|ここを間違)/.test(
      tail28
    );

  if (openQuotes > closeQuotes) {
    return {
      hasFold: true,
      pct: 96,
      label: "140字「さらに表示」引き",
      status: "excellent",
      note: "セリフ（「…」）の途中で折り返しており、続きを開かずにいられない強い引きです",
    };
  }

  if (!endsSentenceClosed) {
    const endsParticleOrComma =
      /[をはがにでともへのや、，・…〜ー]$|(?:から|まで|のに|けど|ても|たら|れば|ながら|つつ)$/.test(visTrim);
    const pct = endsParticleOrComma ? 95 : 91;
    return {
      hasFold: true,
      pct,
      label: "140字「さらに表示」引き",
      status: "excellent",
      note: endsParticleOrComma
        ? `「…${visTrim.slice(-10)}」と文途中の絶妙な切れ目で終わっており、「さらに表示」が高確率で押されます`
        : `「…${visTrim.slice(-10)}」と文の途中で折り返しており、自然に続きへ視線が吸い込まれます`,
    };
  }

  if (/[？?：:]$/.test(lastChar) || hasOpenLoopCue) {
    return {
      hasFold: true,
      pct: /[？?：:]$/.test(lastChar) ? 89 : 84,
      label: "140字「さらに表示」引き",
      status: "good",
      note: "折り返し直前に問いかけ・反転の引きがあり、続きへの興味が残っています",
    };
  }

  return {
    hasFold: true,
    pct: 54,
    label: "140字「さらに表示」引き",
    status: "weak",
    note: "140字手前で文が一度完結しています。折り返し直前を『実は〜、』や文途中切れにすると展開率が上がります",
  };
}

function evaluateClientMarketMatch(rawText = "", { character = {}, kind = "post" } = {}) {
  const raw = String(rawText || "").replace(/\r\n/g, "\n").trim();
  if (!raw) return { pct: 0, matchedTerms: [], note: "" };

  const domainSrc = [
    character?.ideology || "",
    character?.dmOfferGoal || "",
    character?.bio || "",
    character?.verifiedFacts || "",
    ...collectAccumulatedMarketKeywords(),
  ].join(" ");
  const rawMatches = domainSrc.match(/[一-龥々]{2,7}|[ァ-ヶー]{2,10}|[A-Za-z0-9]{2,12}/g) || [];
  const stop = new Set(["これ", "それ", "ため", "こと", "もの", "よう", "指定なし", "捏造禁止", "キャラクター", "アカウント", "ポスト", "ランク"]);
  const profileTerms = [...new Set(rawMatches.filter((w) => !stop.has(w)))].slice(0, 48);
  const matchedProfileTerms = profileTerms.filter((t) => t.length >= 2 && raw.includes(t));

  const painHits =
    raw.match(
      /悩み|詰ま|遠回り|沼|売れな|伸びな|疲|不安|止ま|迷|下書き|比較|消耗|ゼロ|反応|インプ|フォロワー|時間がない|続かない|失敗|営業|集客|単価|成約|相談|イライラ|もったいない/g
    ) || [];
  const contrastHits =
    raw.match(/実は|逆|勘違い|思い込|じゃない|と違う|ではなく|捨て|やめ|不要|なくても|のに|より先に|順番|本当は/g) || [];
  const mechanismHits =
    raw.match(
      /具体|手順|順番|仕組み|導線|固定ポスト|プロフ|1場面|言語化|一言|ステップ|理由|なぜなら|変える|置く|絞る|書く|作る|DM|LINE|オファー|コンセプト|フック|1行目|リプ|記事|スレッド/g
    ) || [];
  const benefitHits =
    raw.match(/売れる|届く|変わる|増える|入る|短縮|安定|再現|保存|高単価|成約率|\d+万|\d+%|\d+倍|\d+分|\d+件/g) || [];

  let pct = 52;
  if (painHits.length > 0) pct += Math.min(14, 8 + painHits.length * 2);
  if (contrastHits.length > 0) pct += Math.min(12, 7 + contrastHits.length * 2);
  if (mechanismHits.length > 0) pct += Math.min(13, 7 + mechanismHits.length * 2);
  if (benefitHits.length > 0) pct += Math.min(8, 4 + benefitHits.length * 2);
  if (matchedProfileTerms.length > 0) pct += Math.min(12, matchedProfileTerms.length * 3);

  if (painHits.length === 0 && mechanismHits.length === 0 && matchedProfileTerms.length === 0) {
    pct = Math.min(pct, 44);
  }
  if (kind === "article" && raw.length >= 800) pct += 4;
  pct = Math.max(32, Math.min(98, Math.round(pct)));

  const topMatched = [...new Set([...matchedProfileTerms.slice(0, 3), ...mechanismHits.slice(0, 2)])].slice(0, 3);
  let note = "";
  if (pct >= 85) {
    note = topMatched.length
      ? `界隈の悩み×反転×解決導線が噛み合っています（一致軸: ${topMatched.join("・")}）`
      : "界隈読者の痛みと解決の順番が明確で、プロフ遷移・保存を狙える内容です";
  } else if (pct >= 70) {
    const missing = !painHits.length
      ? "読者が詰まる具体場面"
      : !contrastHits.length
        ? "常識との対比（〜は逆）"
        : "今日試せる具体手順ワード";
    note = `市場テーマと合致しています（＋「${missing}」を1つ足すとさらに刺さります）`;
  } else {
    note = "抽象論寄りです。界隈の読者が抱える具体的な悩み場面や導線ワードを入れると市場マッチ度が上がります";
  }

  return { pct, matchedTerms: topMatched, note };
}

function evaluateClientPostSafety(text = "", { character = {}, kind = "post" } = {}) {
  const raw = String(text || "").replace(/\r\n/g, "\n").trim();
  if (!raw) {
    return {
      level: "neutral",
      score: 100,
      summary: "原稿の1行目フック・140字引き・市場マッチ度・AI臭を％診断します",
      issues: [],
      extractedUrls: [],
      fold: { willFold: false, visiblePart: "", hiddenPart: "" },
      metrics: null,
    };
  }
  const issues = [];
  let humanPct = 98;
  let safetyPenalty = 0;
  const nonEmptyLines = raw.split("\n").map((l) => l.trim()).filter(Boolean);
  const firstLine = nonEmptyLines[0] || "";

  let hookPct = 76;
  if (FIRST_LINE_HEDGE_CLIENT_RE.test(firstLine)) {
    hookPct -= 30;
    safetyPenalty += 16;
    issues.push({ severity: "yellow", label: "1行目に弱い語尾（〜と思う／〜かも）があります → 断言に変えると指止め率UP" });
  } else if (/(?:だ。?$|る。?$|ない。?$|しろ|結論|断言|実は|正直|[！!？?]$)/.test(firstLine)) {
    hookPct += 10;
  }
  if (/\d+|「.+?」|実は|逆|勘違い|もったいない|共通点|理由|罠|差/.test(firstLine)) {
    hookPct += 9;
  }
  if (firstLine.length >= 15 && firstLine.length <= 44) hookPct += 4;
  else if (firstLine.length < 8 || firstLine.length > 62) hookPct -= 8;
  hookPct = Math.max(25, Math.min(98, Math.round(hookPct)));

  if (/——|――|──|--/.test(raw)) {
    humanPct -= 32;
    safetyPenalty += 22;
    issues.push({ severity: "red", label: "AI特有のダッシュ記号（——）が含まれています" });
  }
  const bulletLines = raw.split("\n").filter((l) => /^\s*(?:[・･•\-*]|①|②|③|④|1\.|2\.|3\.)/.test(l));
  if (bulletLines.length >= 4 && kind !== "article") {
    humanPct -= 18;
    safetyPenalty += 10;
    issues.push({ severity: "yellow", label: `箇条書きが${bulletLines.length}行連続しています（会話の呼吸を挟むとAI臭が消えます）` });
  }
  const charNgList = String(character?.ngWords || "")
    .split(/[、,\n/／]+/)
    .map((s) => s.replace(/（.*?）/g, "").trim())
    .filter((s) => s && s.length >= 2 && !s.includes("捏造") && !s.includes("表現"));
  const hitCharNg = charNgList.filter((w) => raw.includes(w));
  const hitAiWords = AI_SMELL_CLIENT_WORDS.filter((w) => raw.includes(w));
  if (hitCharNg.length > 0) {
    humanPct -= 35;
    safetyPenalty += 30;
    issues.push({ severity: "red", label: `キャラ禁止ワード検出：「${hitCharNg.slice(0, 3).join("」「")}」` });
  } else if (hitAiWords.length > 0) {
    humanPct -= 16;
    safetyPenalty += 8;
    issues.push({ severity: "yellow", label: `硬い業界語（${hitAiWords.join("・")}）は具体的な場面・動作への言い換え推奨` });
  }

  const urls = raw.match(/https?:\/\/\S+/gi) || [];
  const externalUrls = urls.filter((u) => !/^https?:\/\/(?:www\.)?(?:x\.com|twitter\.com)\//i.test(u));
  if (externalUrls.length > 0 && (kind === "post" || kind === "reply")) {
    safetyPenalty += kind === "reply" ? 35 : 24;
    issues.push({
      severity: kind === "reply" ? "red" : "yellow",
      label:
        kind === "reply"
          ? "新規リプへのURL添付はスパム判定リスク大（SOP禁止）"
          : "本文への外部URL直貼りはインプが落ちます → 右のボタンでリプ欄へ分離推奨",
    });
  }

  const paragraphs = raw.split(/\n\s*\n/);
  if (kind !== "article" && paragraphs.some((p) => p.length >= 125 && p.split("\n").length >= 4)) {
    humanPct -= 12;
    safetyPenalty += 8;
    issues.push({ severity: "yellow", label: "改行のない長い塊があります（1〜2文ごとに空行推奨）" });
  }
  humanPct = Math.max(20, Math.min(99, Math.round(humanPct)));

  const fold = computeClientXTimelineFold(raw);
  const foldEval = evaluateClientFoldCliffhanger(fold, raw);
  const marketEval = evaluateClientMarketMatch(raw, { character, kind });

  if (kind === "post" && foldEval.hasFold && foldEval.status === "weak") {
    issues.push({ severity: "yellow", label: foldEval.note });
  }

  const weighted = hookPct * 0.28 + foldEval.pct * 0.26 + marketEval.pct * 0.26 + humanPct * 0.2 - safetyPenalty;
  const finalScore = Math.max(18, Math.min(99, Math.round(weighted)));
  const hasRed = issues.some((i) => i.severity === "red");
  const hasYellow = issues.some((i) => i.severity === "yellow");
  const level = hasRed ? "red" : hasYellow ? "yellow" : "green";
  const summary =
    level === "green"
      ? `総合スコア ${finalScore}%（安全・高フック ／ AI臭なし）`
      : `${level === "red" ? "要修正" : "改善ヒントあり"}（総合 ${finalScore}%）：${issues[0].label}`;

  return {
    level,
    score: finalScore,
    summary,
    issues,
    extractedUrls: externalUrls,
    fold,
    metrics: {
      hookPct,
      foldPullPct: foldEval.pct,
      foldPullLabel: foldEval.label,
      foldPullStatus: foldEval.status,
      foldPullNote: foldEval.note,
      hasFold: foldEval.hasFold,
      marketMatchPct: marketEval.pct,
      marketMatchNote: marketEval.note,
      humanPct,
    },
  };
}

function pctTierClass(pct) {
  if (pct >= 82) return "tier-high";
  if (pct >= 65) return "tier-mid";
  return "tier-low";
}

function syncEditorSafetyAndFoldPreview() {
  const ed = $("mainEditor");
  const bar = $("editorSafetySignalBar");
  const summaryEl = $("editorSafetySummary");
  const metricsGrid = $("editorSafetyMetricsGrid");
  const subHintEl = $("editorSafetySubHint");
  const splitBtn = $("btnSplitExternalUrl");
  const foldToggleBtn = $("btnToggleXFoldPreview");
  const foldBox = $("xFoldPreviewBox");
  const foldTag = $("xFoldStatusTag");
  const foldDivLabel = $("xFoldDividerLabel");
  if (!ed || !bar || !summaryEl) return;

  const isArticle = state.lastGeneration?.mode === "article";
  const char = getActiveCharacter() || {};
  const val = ed.value || "";
  const safety = evaluateClientPostSafety(val, { character: char, kind: isArticle ? "article" : "post" });

  bar.classList.remove("level-neutral", "level-green", "level-yellow", "level-red");
  bar.classList.add(`level-${safety.level}`);
  summaryEl.textContent = safety.summary;
  splitBtn?.classList.toggle("hidden", isArticle || safety.extractedUrls.length === 0);

  if (!safety.metrics || !val.trim()) {
    metricsGrid?.classList.add("hidden");
    subHintEl?.classList.add("hidden");
    foldToggleBtn?.classList.add("hidden");
    foldBox?.classList.add("hidden");
    return;
  }

  const m = safety.metrics;
  if (metricsGrid) {
    const items = [
      { name: "1行目フック力", pct: m.hookPct },
      { name: isArticle ? "導入構成の引き" : m.foldPullLabel, pct: m.foldPullPct },
      { name: "界隈・市場マッチ", pct: m.marketMatchPct },
      { name: "人間味(AI臭ゼロ)", pct: m.humanPct },
    ];
    metricsGrid.innerHTML = items
      .map((it) => {
        const tc = pctTierClass(it.pct);
        return `
        <div class="safety-metric-pill">
          <div class="safety-metric-head">
            <span class="safety-metric-name">${escapeHtml(it.name)}</span>
            <span class="safety-metric-val ${tc}">${it.pct}%</span>
          </div>
          <div class="safety-metric-track">
            <div class="safety-metric-fill ${tc}" style="width:${it.pct}%"></div>
          </div>
        </div>`;
      })
      .join("");
    metricsGrid.classList.remove("hidden");
  }

  if (subHintEl) {
    const hintParts = [];
    if (!isArticle && m.foldPullNote) {
      hintParts.push(`📱 折り返し診断: ${m.foldPullNote}`);
    }
    if (m.marketMatchNote) {
      hintParts.push(`🎯 市場分析: ${m.marketMatchNote}`);
    }
    subHintEl.textContent = hintParts.join(" ／ ");
    subHintEl.classList.toggle("hidden", hintParts.length === 0);
  }

  if (isArticle) {
    foldToggleBtn?.classList.add("hidden");
    foldBox?.classList.add("hidden");
    return;
  }

  const fold = safety.fold;
  if (fold.willFold) {
    foldToggleBtn?.classList.remove("hidden");
    foldToggleBtn.textContent = xFoldManualExpanded ? "折り返しプレビューを隠す" : "📱「さらに表示」切れ目を見る";
    if (foldTag) {
      foldTag.className = `tag ${m.foldPullPct >= 82 ? "tag-jade" : m.foldPullPct >= 68 ? "tag-accent" : "tag-amber"}`;
      foldTag.textContent =
        m.foldPullPct >= 85
          ? `🔥 引きの強さ ${m.foldPullPct}%（途中切れOK）`
          : m.foldPullPct >= 75
            ? `✨ 引き ${m.foldPullPct}%`
            : `⚠️ 引き ${m.foldPullPct}%（手前で完結）`;
    }
    if (foldDivLabel) {
      foldDivLabel.textContent =
        m.foldPullPct >= 85
          ? `▼ ここからスマホTLでは「…さらに表示」に隠れます（引き ${m.foldPullPct}%：続きが気になる絶妙な切れ目です）`
          : `▼ ここからスマホTLでは「…さらに表示」に隠れます（引き ${m.foldPullPct}%：上の行を未完の文・助詞切れにすると展開率UP）`;
    }
    if (xFoldManualExpanded && foldBox) {
      foldBox.classList.remove("hidden");
      $("xFoldVisibleText").textContent = fold.visiblePart;
      $("xFoldHiddenText").textContent = fold.hiddenPart;
    } else {
      foldBox?.classList.add("hidden");
    }
  } else {
    foldToggleBtn?.classList.add("hidden");
    foldBox?.classList.add("hidden");
  }
}

function splitClientDraftParts(text = "") {
  const raw = String(text || "").replace(/\r\n/g, "\n").trim();
  if (!raw) return { hook: "", body: "", closing: "" };
  const blocks = raw.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  if (blocks.length === 1) {
    const lines = blocks[0].split("\n").map((l) => l.trim()).filter(Boolean);
    if (lines.length === 1) return { hook: lines[0], body: "", closing: "" };
    if (lines.length === 2) return { hook: lines[0], body: "", closing: lines[1] };
    return { hook: lines[0], body: lines.slice(1, -1).join("\n"), closing: lines[lines.length - 1] };
  }
  if (blocks.length === 2) return { hook: blocks[0], body: "", closing: blocks[1] };
  return { hook: blocks[0], body: blocks.slice(1, -1).join("\n\n"), closing: blocks[blocks.length - 1] };
}

function renderMixTray() {
  const tray = $("draftMixTray");
  if (!tray) return;
  const hasAny = Boolean(mixTrayState.hook || mixTrayState.body || mixTrayState.closing);
  tray.classList.toggle("hidden", !hasAny);
  const syncSlot = (id, text, emptyMsg) => {
    const el = $(id);
    if (!el) return;
    el.textContent = text || emptyMsg;
    el.classList.toggle("is-empty", !text);
  };
  syncSlot("mixSlotHook", mixTrayState.hook, "下の各案から「＋ ① 1行目」を選択");
  syncSlot("mixSlotBody", mixTrayState.body, "下の各案から「＋ ② 展開」を選択");
  syncSlot("mixSlotClosing", mixTrayState.closing, "下の各案から「＋ ③ 締め」を選択");
}

function pickDraftPartIntoMixTray(draftItem, partKey) {
  const parts = splitClientDraftParts(draftItem?.content || "");
  if (partKey === "hook") mixTrayState.hook = parts.hook || draftItem.content;
  else if (partKey === "body") mixTrayState.body = parts.body || parts.closing || draftItem.content;
  else mixTrayState.closing = parts.closing || parts.hook || draftItem.content;
  renderMixTray();
  showToast(`${draftItem.label || "案"}のパーツを合成トレイへ追加しました`);
}

// 手直し差分の自動学習（判断基準R4・R5）＆ スタジオ直結3回蓄積ルール昇格バナー
function analyzeClientEditDiff(beforeText = "", afterText = "") {
  const b = String(beforeText || "").replace(/\r\n/g, "\n").trim();
  const a = String(afterText || "").replace(/\r\n/g, "\n").trim();
  if (!b || !a || b === a) return { meaningful: false, tags: [] };
  if (b.replace(/\s+/g, "") === a.replace(/\s+/g, "") && Math.abs(b.split("\n").length - a.split("\n").length) < 2) {
    return { meaningful: false, tags: [] };
  }
  const tags = [];
  const notes = [];
  const bFirst = (b.split("\n").find((x) => x.trim()) || "").trim();
  const aFirst = (a.split("\n").find((x) => x.trim()) || "").trim();

  if (FIRST_LINE_HEDGE_CLIENT_RE.test(b) && !FIRST_LINE_HEDGE_CLIENT_RE.test(a)) {
    tags.push("語尾ヘッジ削除");
    notes.push("「〜と思う／〜かも」等の曖昧な語尾を排除し、言い切り・断言にする");
  }
  if (/——|――|--/.test(b) && !/——|――|--/.test(a)) {
    tags.push("AIダッシュ削除");
    notes.push("ダッシュ記号（——）は使わず、句読点や改行で自然につなぐ");
  }
  if (bFirst && aFirst && bFirst !== aFirst) {
    tags.push("1行目フック強化");
    notes.push("1行目は抽象論を避け、初速で指が止まる強い言葉・具体ワードから始める");
  }
  if ((a.match(/\n\s*\n/g) || []).length >= (b.match(/\n\s*\n/g) || []).length + 2) {
    tags.push("改行リズム調整");
    notes.push("1〜2文ごとに空行を挟み、スマホで一目で読める余白リズムを作る");
  }
  if (a.length <= b.length * 0.85 && b.length - a.length >= 16) {
    tags.push("冗長表現の圧縮");
    notes.push("回りくどい前置きや説明を削り、歯切れのよい短文に凝縮する");
  }
  if ((a.match(/\d+/g) || []).length > (b.match(/\d+/g) || []).length) {
    tags.push("数字・具体例の追加");
    notes.push("抽象語の代わりに具体的な数字・期間・実体験を入れて説得力を出す");
  }
  if (!tags.length) {
    tags.push("言い回し・語尾の本人化");
    notes.push("AI特有の硬い表現を避け、本人が普段話す自然な語尾・言葉選びに揃える");
  }
  return {
    meaningful: true,
    tags,
    autoTitle: `自動学習: ${tags.slice(0, 2).join("・")}`,
    autoReason: notes.join(" ／ "),
  };
}

async function autoCaptureManualEditRevision(finalText) {
  const curItem = state.draftItems[state.activeDraftIdx];
  if (!curItem || !curItem.originalContent) return;
  const before = curItem.originalContent.trim();
  const after = String(finalText || "").trim();
  const sig = `${state.activeCharId}:${before.slice(0, 80)}->${after.slice(0, 80)}`;
  if (capturedDiffHashes.has(sig)) return;

  const diff = analyzeClientEditDiff(before, after);
  if (!diff.meaningful) return;
  capturedDiffHashes.add(sig);

  const res = await api("/api/revisions", {
    method: "POST",
    body: JSON.stringify({
      characterId: state.activeCharId,
      targetScope: state.lastGeneration?.mode === "article" ? "article" : "post",
      memoType: "rewrite_diff",
      title: diff.autoTitle,
      before,
      after,
      reason: diff.autoReason,
      tags: diff.tags.join(", "),
    }),
  });
  if (Array.isArray(res.revisions)) {
    state.data.revisions = res.revisions;
    renderNavBadges();
    renderStudioPromoBanner();
  }
}

function renderStudioPromoBanner() {
  const box = $("studioPromoBanner");
  if (!box) return;
  const activeChar = getActiveCharacter();
  if (!activeChar || !state.data?.revisions) {
    box.classList.add("hidden");
    return;
  }
  const fixedRulesText = String(activeChar.fixedRules || "");
  const charRevs = state.data.revisions.filter((r) => !r.characterId || r.characterId === activeChar.id);
  const tagBuckets = new Map();
  for (const r of charRevs) {
    const promotedSet = new Set(Array.isArray(r.promotedTags) ? r.promotedTags : []);
    for (const rawTag of Array.isArray(r.tags) ? r.tags : []) {
      const t = String(rawTag || "").trim();
      if (!t || BROAD_MEMO_FORMAT_TAGS.has(t)) continue;
      if (promotedSet.has(t) || fixedRulesText.includes(`【昇格ルール：${t}】`)) continue;
      if (!tagBuckets.has(t)) tagBuckets.set(t, []);
      tagBuckets.get(t).push(r);
    }
  }
  const topCandidate = [...tagBuckets.entries()]
    .filter(([, items]) => items.length >= 3)
    .sort((a, b) => b[1].length - a[1].length)[0];

  if (!topCandidate) {
    box.classList.add("hidden");
    return;
  }
  const [tag, items] = topCandidate;
  const sampleRule = String(items[0]?.reason || items[0]?.after || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);

  box.classList.remove("hidden");
  box.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
      <strong style="font-size:13px;display:inline-flex;align-items:center;gap:6px;">
        ${ico("bolt", 14)} 同じ手直し「#${escapeHtml(tag)}」が${items.length}回蓄積しました — ${escapeHtml(activeChar.name)}の恒久ルールへ昇格しますか？
      </strong>
      <span class="tag tag-accent">判断基準 R4・R5</span>
    </div>
    <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
      <input id="studioPromoRuleInput" class="std-input" type="text" value="${escapeHtml(sampleRule)}" style="flex:1;min-width:220px;font-size:12.5px;" />
      <button id="btnStudioPromoteRuleNow" class="btn btn-primary btn-sm" type="button">${ico("check", 13)} 1クリックで恒久ルール化</button>
    </div>
  `;

  $("btnStudioPromoteRuleNow")?.addEventListener("click", async () => {
    const ruleText = String($("studioPromoRuleInput")?.value || "").trim();
    if (!ruleText) return;
    try {
      const res = await api("/api/revisions/promote-rule", {
        method: "POST",
        body: JSON.stringify({
          characterId: activeChar.id,
          tag,
          ruleText,
          revisionIds: items.map((x) => x.id),
        }),
      });
      if (Array.isArray(res.characters)) state.data.characters = res.characters;
      if (Array.isArray(res.revisions)) state.data.revisions = res.revisions;
      renderAll();
      renderStudioPromoBanner();
      showToast(`「#${tag}」を ${activeChar.name} の固定ルールへ昇格しました！次回生成から自動適用されます`);
    } catch (err) {
      showToast(err.message || "ルール昇格に失敗しました");
    }
  });
}

// XアナリティクスCSV → Sランク勝ち骨格パーサ
function parseClientAnalyticsCsv(csvText = "") {
  const text = String(csvText || "").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const rows = [];
  let row = [];
  let field = "";
  let inQ = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQ) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else inQ = false;
      } else field += ch;
    } else if (ch === '"') inQ = true;
    else if (ch === "," || ch === "\t") {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      if (row.some((c) => c.trim() !== "")) rows.push(row);
      row = [];
      field = "";
    } else field += ch;
  }
  row.push(field);
  if (row.some((c) => c.trim() !== "")) rows.push(row);
  if (!rows.length) return [];

  const headers = rows[0].map((h) => h.trim());
  const dataRows = rows.slice(1);
  const findCol = (pats) => {
    for (const re of pats) {
      const idx = headers.findIndex((h) => re.test(String(h || "").trim()));
      if (idx !== -1) return idx;
    }
    return -1;
  };
  const num = (v) => {
    const n = Number(String(v || "").replace(/[,，%％\s]/g, ""));
    return Number.isFinite(n) && n >= 0 ? n : 0;
  };

  const textIdx = findCol([/^(?:ポスト本文|ツイート本文|投稿本文|本文|原文|post\s*text|tweet\s*text|text)$/i, /本文|post\s*text|tweet\s*text/i]);
  if (textIdx === -1) {
    throw new Error("CSV内に「ポスト本文（Post text）」列が見つかりませんでした。Xアナリティクスの投稿別CSVを選択してください。");
  }
  const impIdx = findCol([/インプレッション|インプ|impressions/i]);
  const engIdx = findCol([/エンゲージメント(?:数)?$|engagements?$/i]);
  const profIdx = findCol([/プロフィール|プロフ|profile\s*(?:clicks|visits)/i]);
  const bmIdx = findCol([/ブックマーク|保存|bookmarks?/i]);
  const likeIdx = findCol([/いいね|likes?/i]);
  const rtIdx = findCol([/リポスト|リツイート|reposts?|retweets?/i]);

  const scored = [];
  for (const r of dataRows) {
    const rawText = String(r[textIdx] || "").trim();
    if (!rawText || rawText.length < 18 || /^@[A-Za-z0-9_]+/.test(rawText)) continue;
    const impressions = impIdx !== -1 ? num(r[impIdx]) : 0;
    const likes = likeIdx !== -1 ? num(r[likeIdx]) : 0;
    const reposts = rtIdx !== -1 ? num(r[rtIdx]) : 0;
    const bookmarks = bmIdx !== -1 ? num(r[bmIdx]) : 0;
    const profileClicks = profIdx !== -1 ? num(r[profIdx]) : 0;
    const engagements = engIdx !== -1 ? num(r[engIdx]) : likes + reposts * 2 + bookmarks * 3 + profileClicks * 2;
    const denom = Math.max(impressions, 100);
    const erPct = (engagements / denom) * 100;
    const profileRatePct = (profileClicks / denom) * 100;
    const bookmarkRatePct = (bookmarks / denom) * 100;
    const winScore =
      Math.min(45, erPct * 5.5) +
      Math.min(40, profileRatePct * 26) +
      Math.min(40, bookmarkRatePct * 42) +
      Math.log10(Math.max(10, impressions)) * 6.5;
    const firstLine = (rawText.split(/\r?\n/).find((l) => l.trim()) || "").trim();
    const autoTags = ["Sランク勝ち骨格"];
    if (/\d/.test(firstLine)) autoTags.push("数字フック");
    if (bookmarkRatePct >= 0.4 || bookmarks >= 15) autoTags.push("高保存率");
    if (profileRatePct >= 0.8 || profileClicks >= 25) autoTags.push("高プロフ遷移");

    scored.push({
      text: rawText,
      firstLine,
      impressions,
      bookmarks,
      profileClicks,
      erPct: Math.round(erPct * 100) / 100,
      profileRatePct: Math.round(profileRatePct * 100) / 100,
      bookmarkRatePct: Math.round(bookmarkRatePct * 100) / 100,
      winScore: Math.round(winScore * 10) / 10,
      autoTags,
    });
  }
  scored.sort((a, b) => b.winScore - a.winScore);
  return scored.slice(0, 25).map((item, idx) => ({
    ...item,
    rank: idx < Math.max(3, Math.ceil(scored.length * 0.2)) || item.winScore >= 52 ? "S" : "A",
    checked: idx < Math.max(3, Math.ceil(scored.length * 0.2)) || item.winScore >= 52,
  }));
}

function bindXCreatorPowerPack() {
  // 1. 集中執筆モード
  const FOCUS_KEY = "honjin_focus_cockpit";
  const applyFocusMode = (enabled) => {
    document.body.classList.toggle("is-focus-cockpit", Boolean(enabled));
    const btn = $("btnFocusCockpitToggle");
    if (btn) {
      btn.classList.toggle("is-active", Boolean(enabled));
      btn.setAttribute("aria-pressed", enabled ? "true" : "false");
    }
    if ($("focusCockpitLabel")) {
      $("focusCockpitLabel").textContent = enabled ? "集中ON" : "集中";
    }
    try {
      localStorage.setItem(FOCUS_KEY, enabled ? "1" : "0");
    } catch {}
  };
  applyFocusMode(localStorage.getItem(FOCUS_KEY) === "1");
  $("btnFocusCockpitToggle")?.addEventListener("click", () => {
    const next = !document.body.classList.contains("is-focus-cockpit");
    applyFocusMode(next);
    showToast(next ? "集中執筆モードをONにしました（装飾を非表示）" : "通常表示に戻しました");
  });

  // 2. 外部URLのワンクリック「リプ欄分離」
  $("btnSplitExternalUrl")?.addEventListener("click", () => {
    const ed = $("mainEditor");
    if (!ed) return;
    const raw = ed.value;
    const urls = (raw.match(/https?:\/\/\S+/gi) || []).filter(
      (u) => !/^https?:\/\/(?:www\.)?(?:x\.com|twitter\.com)\//i.test(u)
    );
    if (!urls.length) return;
    let cleaned = raw;
    for (const u of urls) cleaned = cleaned.split(u).join("");
    cleaned = cleaned.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
    ed.value = `${cleaned}\n\n（※詳細はリプ欄に置いておきます）`;
    saveCurrentEditorToDraftItem();
    const selfReplyBox = $("editorSelfReplySplitBox");
    const selfReplyTa = $("splitSelfReplyTextarea");
    if (selfReplyBox && selfReplyTa) {
      selfReplyTa.value = `本編で触れた詳細リンクはこちらに置いておきます👇\n${urls.join("\n")}`;
      selfReplyBox.classList.remove("hidden");
    }
    updateEditorMeterAndDiff();
    renderBatchOverview();
    showToast("外部URLをリプ欄用に分離しました（本投稿のインプ低下を防ぎます）");
  });

  $("btnCopySplitSelfReply")?.addEventListener("click", async () => {
    const txt = String($("splitSelfReplyTextarea")?.value || "").trim();
    if (!txt) return;
    await navigator.clipboard.writeText(txt);
    showToast("リプ欄ぶら下げ用テキストをコピーしました");
  });

  $("btnToggleXFoldPreview")?.addEventListener("click", () => {
    xFoldManualExpanded = !xFoldManualExpanded;
    syncEditorSafetyAndFoldPreview();
  });

  // 3. パーツ合成トレイ操作
  $("btnApplyMixToEditor")?.addEventListener("click", () => {
    const merged = [mixTrayState.hook, mixTrayState.body, mixTrayState.closing].filter(Boolean).join("\n\n");
    if (!merged) return showToast("下の各案からパーツを1つ以上選んでください");
    const ed = $("mainEditor");
    if (ed) {
      ed.value = merged;
      saveCurrentEditorToDraftItem();
      updateEditorMeterAndDiff();
      renderBatchOverview();
      ed.focus();
      showToast("選択したパーツを合体してエディタへ反映しました！");
    }
  });

  $("btnClearMixTray")?.addEventListener("click", () => {
    mixTrayState.hook = "";
    mixTrayState.body = "";
    mixTrayState.closing = "";
    renderMixTray();
  });

  // 4. 1ネタ → X本投稿・リプ欄誘導・Threads 横展開モーダル
  $("btnOpenCrossExpand")?.addEventListener("click", () => {
    const src = String($("mainEditor")?.value || $("postDraft")?.value || "").trim();
    if ($("crossSourceTextarea")) $("crossSourceTextarea").value = src;
    $("crossExpandModal")?.classList.remove("hidden");
  });

  $("btnJumpToFunnelFromCross")?.addEventListener("click", () => {
    const src = String($("crossSourceTextarea")?.value || $("mainEditor")?.value || "").trim();
    const offerLabel = String($("crossOfferLabel")?.value || "").trim();
    const offerUrl = String($("crossOfferUrl")?.value || "").trim();
    $("crossExpandModal")?.classList.add("hidden");
    switchMainView("studio");
    switchMode("funnel");
    if (src && $("funnelProductTheme")) {
      $("funnelProductTheme").value = src;
    }
    if (offerLabel && $("funnelBenefitGiveaway") && !$("funnelBenefitGiveaway").value.trim()) {
      $("funnelBenefitGiveaway").value = offerLabel;
    }
    if (offerUrl && $("funnelInviteUrl")) {
      $("funnelInviteUrl").value = offerUrl;
    }
    saveWorkspaceDraft();
    $("funnelProductTheme")?.focus();
    showToast("オプチャ・ファネル作成スタジオへ内容を引き継ぎました");
  });

  $("btnRunCrossExpand")?.addEventListener("click", async () => {
    if (state.activeCrossExpandAbort) {
      cancelActiveCrossExpand();
      return;
    }
    const sourceText = String($("crossSourceTextarea")?.value || "").trim();
    if (!sourceText) return showToast("元になる原稿・メモを入力してください");
    const btn = $("btnRunCrossExpand");
    const lbl = $("btnRunCrossExpandLabel");
    const ceAbort = new AbortController();
    state.activeCrossExpandAbort = ceAbort;
    state.crossExpandAbortedByUser = false;
    if (btn) {
      btn.disabled = false;
      btn.classList.add("is-canceling-mode");
    }
    if (lbl) lbl.textContent = "⏹ 作成を途中停止する";
    try {
      const prefs = loadBrowserPrefs();
      const res = await api("/api/expand/crosspost", {
        method: "POST",
        signal: ceAbort.signal,
        body: JSON.stringify({
          characterId: state.activeCharId,
          sourceText,
          offerLabel: String($("crossOfferLabel")?.value || "").trim(),
          offerUrl: String($("crossOfferUrl")?.value || "").trim(),
          geminiModel: prefs.geminiModel || null,
        }),
      });
      if ($("crossOutXMain")) $("crossOutXMain").value = res.xMainPost || "";
      if ($("crossOutXReply")) $("crossOutXReply").value = res.xSelfReply || "";
      if ($("crossOutThreads")) $("crossOutThreads").value = res.threadsPost || "";
      $("crossExpandResults")?.classList.remove("hidden");
      showToast("X本投稿・リプ欄誘導・Threadsの3点セットを作成しました！");
    } catch (err) {
      if (isUserAbortError(err, state.crossExpandAbortedByUser || ceAbort.signal.aborted)) {
        showToast(STUDIO_CANCEL_TOAST);
      } else {
        showToast(err.message || "横展開の作成に失敗しました");
      }
    } finally {
      state.activeCrossExpandAbort = null;
      state.crossExpandAbortedByUser = false;
      if (btn) {
        btn.disabled = false;
        btn.classList.remove("is-canceling-mode");
      }
      if (lbl) lbl.textContent = "3媒体セットを一括作成する";
    }
  });

  document.querySelectorAll("[data-copy-cross]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const target = $(btn.dataset.copyCross);
      if (!target || !target.value.trim()) return;
      await navigator.clipboard.writeText(target.value.trim());
      showToast("コピーしました");
    });
  });

  $("btnCrossApplyXMain")?.addEventListener("click", () => {
    const txt = String($("crossOutXMain")?.value || "").trim();
    if (!txt) return;
    if ($("mainEditor")) {
      $("mainEditor").value = txt;
      saveCurrentEditorToDraftItem();
      updateEditorMeterAndDiff();
    }
    const repTxt = String($("crossOutXReply")?.value || "").trim();
    if (repTxt && $("splitSelfReplyTextarea") && $("editorSelfReplySplitBox")) {
      $("splitSelfReplyTextarea").value = repTxt;
      $("editorSelfReplySplitBox").classList.remove("hidden");
    }
    $("crossExpandModal")?.classList.add("hidden");
    showToast("X本投稿とリプ欄誘導文をスタジオへセットしました");
  });

  // 5. XアナリティクスCSV → Sランク勝ち骨格抽出＆DB登録
  let sRankCandidates = [];
  function renderSRankCandidates() {
    const area = $("sRankPreviewArea");
    const list = $("sRankCandidatesList");
    const lbl = $("sRankSummaryLabel");
    if (!area || !list) return;
    if (!sRankCandidates.length) {
      area.classList.add("hidden");
      return;
    }
    area.classList.remove("hidden");
    const sCount = sRankCandidates.filter((c) => c.rank === "S").length;
    const selCount = sRankCandidates.filter((c) => c.checked).length;
    if (lbl) {
      lbl.textContent = `抽出 ${sRankCandidates.length}件（★Sランク ${sCount}件 ／ 登録選択中 ${selCount}件）`;
    }
    list.innerHTML = sRankCandidates
      .map(
        (c, idx) => `
      <div class="srank-row-card rank-${c.rank}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <label style="display:inline-flex;align-items:center;gap:7px;cursor:pointer;font-size:12.5px;font-weight:800;">
            <input type="checkbox" class="srank-chk" data-sidx="${idx}" ${c.checked ? "checked" : ""} />
            <span class="tag ${c.rank === "S" ? "tag-accent" : "tag-jade"}">${c.rank === "S" ? "★ Sランク勝ち骨格" : "Aランク"}（スコア ${c.winScore}）</span>
          </label>
          <span class="sub-note" style="font-size:11.5px;">
            インプ ${c.impressions.toLocaleString()} ／ プロフ遷移率 ${c.profileRatePct}% ／ 保存率 ${c.bookmarkRatePct}% ／ ER ${c.erPct}%
          </span>
        </div>
        <div style="font-size:12.5px;white-space:pre-wrap;color:var(--text);">${escapeHtml(c.text.slice(0, 220))}${c.text.length > 220 ? "…" : ""}</div>
      </div>`
      )
      .join("");

    list.querySelectorAll(".srank-chk").forEach((chk) => {
      chk.addEventListener("change", () => {
        const item = sRankCandidates[Number(chk.dataset.sidx)];
        if (item) item.checked = chk.checked;
        renderSRankCandidates();
      });
    });
  }

  $("sRankCsvFileInput")?.addEventListener("change", async (ev) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    try {
      const csvText = await file.text();
      sRankCandidates = parseClientAnalyticsCsv(csvText);
      if (!sRankCandidates.length) {
        showToast("対象となる通常ポストが見つかりませんでした");
      } else {
        renderSRankCandidates();
        showToast(`アナリティクスCSVから勝ち投稿上位 ${sRankCandidates.length}件を自動採点しました！`);
      }
    } catch (err) {
      showToast(err.message || "CSVの解析に失敗しました");
    } finally {
      ev.target.value = "";
    }
  });

  $("btnClearSRankPreview")?.addEventListener("click", () => {
    sRankCandidates = [];
    renderSRankCandidates();
  });

  $("btnPromoteSRankSelected")?.addEventListener("click", async () => {
    const targets = sRankCandidates.filter((c) => c.checked);
    if (!targets.length) return showToast("登録する投稿にチェックを入れてください");
    const btn = $("btnPromoteSRankSelected");
    if (btn) btn.disabled = true;
    try {
      const items = targets.map((c) => ({
        itemType: c.text.length > 220 ? "long_post" : "short_post",
        funnelStage: c.profileRatePct >= 0.8 ? "trust" : "awareness",
        title: `【${c.rank}ランク】${c.firstLine.slice(0, 36)}`,
        originalText: c.text,
        impressions: c.impressions,
        likes: 0,
        bookmarks: c.bookmarks,
        whatWorked: `プロフ遷移率 ${c.profileRatePct}%・保存率 ${c.bookmarkRatePct}%・ER ${c.erPct}%（勝ちスコア ${c.winScore}）`,
        buzzFactor: c.autoTags.join(" / "),
        growthPoint: `1行目「${c.firstLine.slice(0, 32)}」からの展開構造`,
        tags: c.autoTags,
      }));
      await api("/api/corpus/import", {
        method: "POST",
        body: JSON.stringify({ items }),
      });
      // 上位Sランクは1行目・骨格ストック（/api/patterns）にも同時昇格
      for (const sItem of targets.filter((x) => x.rank === "S").slice(0, 8)) {
        await api("/api/patterns", {
          method: "POST",
          body: JSON.stringify({
            targetType: "post",
            category: "Sランク実績骨格",
            firstLine: sItem.firstLine,
            title: `★Sランク: ${sItem.firstLine.slice(0, 28)}`,
            structure: "アナリティクス高プロフ遷移・高保存率の実証骨格",
            samplePost: sItem.text,
          }),
        }).catch(() => {});
      }
      await bootstrap();
      sRankCandidates = [];
      renderSRankCandidates();
      showToast(`${targets.length}件の勝ち投稿を素材DB＆Sランク骨格ストックへ昇格登録しました！`);
    } catch (err) {
      showToast(err.message || "Sランク登録に失敗しました");
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  renderReplyPaceMakerBar();
  renderCharacterXListsBar();
  renderStarterHubPanel();
  $("btnStarterJumpSkeletonDb")?.addEventListener("click", () => {
    switchMainView("skeletons");
    state.buzzDbSubTab = "skeletons";
    if (typeof renderSkeletonsView === "function") renderSkeletonsView();
  });
  hydrateUiIcons(document);
}

/**
 * 右側初期待機キャンバス：直近の作成履歴（1クリック再開）＋ Sランク・人気勝ち骨格クイック選択
 */
function renderStarterHubPanel() {
  const histEl = $("starterRecentHistoryList");
  const patEl = $("starterQuickPatternsList");
  if (!histEl || !patEl) return;

  // 1. 直近の作成履歴（最大4件）
  const gens = Array.isArray(state.data?.generations) ? state.data.generations.slice(0, 4) : [];
  if (!gens.length) {
    histEl.innerHTML = `
      <div class="starter-empty-samples">
        <span class="sub-note" style="font-size:12px;">まだ作成履歴がありません。左の欄にメモを書くか、下のサンプルで1秒試せます：</span>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button class="btn btn-secondary btn-sm starter-sample-btn" data-sample="post" type="button">${ico("pen", 12)} 短文3本サンプル</button>
          <button class="btn btn-secondary btn-sm starter-sample-btn" data-sample="remodel" type="button">${ico("repeat", 12)} バズ変換サンプル</button>
          <button class="btn btn-secondary btn-sm starter-sample-btn" data-sample="article" type="button">${ico("fileText", 12)} 長文記事＋図解サンプル</button>
          <button class="btn btn-secondary btn-sm starter-sample-btn" data-sample="funnel" type="button">${ico("users", 12)} オプチャ・ファネルサンプル</button>
        </div>
      </div>
    `;
    histEl.querySelectorAll(".starter-sample-btn").forEach((btn) => {
      btn.addEventListener("click", () => applySample(btn.dataset.sample));
    });
  } else {
    histEl.innerHTML = gens
      .map((g) => {
        const preview = String(extractGenMainText(g) || "").replace(/\s+/g, " ").trim().slice(0, 110);
        const modeBadge =
          g.mode === "article"
            ? "長文記事"
            : g.mode === "funnel"
              ? g.subType || "オプチャ・ファネル"
              : g.subType || "ポスト";
        const dt = g.createdAt ? new Date(g.createdAt) : null;
        const timeStr = dt && !Number.isNaN(dt.getTime())
          ? `${dt.getMonth() + 1}/${dt.getDate()} ${String(dt.getHours()).padStart(2, "0")}:${String(dt.getMinutes()).padStart(2, "0")}`
          : "";
        return `
        <button class="starter-item-btn starter-resume-gen" data-gen-id="${escapeHtml(g.id)}" type="button">
          <div class="starter-item-top">
            <span class="tag tag-accent">${escapeHtml(modeBadge)}</span>
            <span class="sub-note">${escapeHtml(timeStr)} · クリックで続きを開く →</span>
          </div>
          <div class="starter-item-preview">${escapeHtml(preview || "（本文なし）")}</div>
        </button>`;
      })
      .join("");

    histEl.querySelectorAll(".starter-resume-gen").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.genId) resumeWorkItemInStudio(`gen:${btn.dataset.genId}`);
      });
    });
  }

  // 2. Sランク・人気勝ち骨格クイック選択（最大5件）
  const rawPats = Array.isArray(state.data?.sharedPatterns) ? [...state.data.sharedPatterns] : [];
  rawPats.sort((a, b) => {
    const aS = /Sランク/.test(`${a.category || ""} ${a.title || ""}`) ? 1 : 0;
    const bS = /Sランク/.test(`${b.category || ""} ${b.title || ""}`) ? 1 : 0;
    if (aS !== bS) return bS - aS;
    if (Boolean(a.pinnedTop) !== Boolean(b.pinnedTop)) return a.pinnedTop ? -1 : 1;
    return (Number(b.useCount) || 0) - (Number(a.useCount) || 0);
  });
  const topPats = rawPats.slice(0, 5);

  if (!topPats.length) {
    patEl.innerHTML = `<div class="sub-note" style="padding:10px;">骨格ストックがまだありません。DBタブからバズ投稿やアナリティクスCSVを取り込むとここに勝ち骨格が並びます。</div>`;
    return;
  }

  patEl.innerHTML = topPats
    .map((p) => {
      const isSelected = state.selectedPatternIds.includes(p.id);
      const isSRank = /Sランク/.test(`${p.category || ""} ${p.title || ""}`);
      const hookLine = p.firstLine || firstLineOf(p.samplePost || p.template || p.title || "");
      return `
      <button class="starter-item-btn starter-pick-pat ${isSelected ? "is-selected" : ""}" data-pat-id="${escapeHtml(p.id)}" type="button">
        <div class="starter-item-top">
          <span class="tag ${isSRank ? "tag-accent" : "tag-jade"}">${isSRank ? "★ Sランク勝ち骨格" : escapeHtml(p.category || "人気骨格")}</span>
          <span class="sub-note">${isSelected ? "✓ 選択中（もう一度押すと解除）" : `使用 ${Number(p.useCount) || 1}回 · クリックで骨格セット`}</span>
        </div>
        <div class="starter-item-preview">${escapeHtml(hookLine)}</div>
      </button>`;
    })
    .join("");

  patEl.querySelectorAll(".starter-pick-pat").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pid = btn.dataset.patId;
      if (!pid) return;
      const idx = state.selectedPatternIds.indexOf(pid);
      if (idx >= 0) {
        state.selectedPatternIds.splice(idx, 1);
        showToast("骨格の選択を解除しました");
      } else {
        state.selectedPatternIds = [pid];
        if (state.activeMode === "quote") switchMode("post");
        showToast("勝ち骨格をセットしました！左の欄にネタを書いて作成ボタンを押してください");
        $("postDraft")?.focus();
      }
      if (typeof renderStudioSkeletonPicker === "function") renderStudioSkeletonPicker();
      if (typeof updateGenerateButtonLabel === "function") updateGenerateButtonLabel();
      renderStarterHubPanel();
    });
  });
}

/**
 * キャラ設定の xListUrls テキスト（「リスト名 | https://x.com/i/lists/...」またはURL単体）をパース
 */
function parseCharacterXLists(rawText = "") {
  const lines = String(rawText || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const out = [];
  const seen = new Set();
  lines.forEach((line) => {
    const m = /(https?:\/\/(?:www\.|mobile\.)?(?:x\.com|twitter\.com)\/i\/lists\/(\d{5,26})[^\s]*)/i.exec(line);
    if (!m) return;
    const listId = m[2];
    if (seen.has(listId)) return;
    seen.add(listId);
    const canonicalUrl = `https://x.com/i/lists/${listId}`;
    const labelRaw = line
      .replace(m[1], "")
      .replace(/[|｜:：\-—]+/g, " ")
      .trim();
    const label = labelRaw || `絡みリスト #${out.length + 1}`;
    out.push({ listId, url: canonicalUrl, label });
  });
  return out;
}

async function collectFromCharacterXList(listEntry) {
  if (!listEntry?.url) return;
  if (state.sidePanelConnected && window.parent && window.parent !== window) {
    window.parent.postMessage(
      {
        type: "HONJIN_EXT_OPEN_AND_SCRAPE_LIST",
        url: listEntry.url,
        limit: 15,
      },
      "*"
    );
    showToast(`左の𝕏画面で「${listEntry.label}」を開き、最新ポストを0円自動収集しています...`);
    return;
  }

  showToast(`「${listEntry.label}」からリプ候補を収集しています...`);
  try {
    const res = await api("/api/reply/discover", {
      method: "POST",
      body: JSON.stringify({
        listUrls: [listEntry.url],
        excludeTweetIds: [...loadSentReplyTweetIds()],
        maxItems: 12,
      }),
    });
    const added = mergeDiscoveredReplyQueueItems(res.items || [], res.sourceSummary || listEntry.label);
    if (added > 0) {
      showToast(`「${listEntry.label}」から ${added}件のポストをキューに追加しました！`);
    } else {
      window.open(listEntry.url, "_blank", "noopener,noreferrer");
      showToast(`「${listEntry.label}」を別タブで開きました（非公開リストはChromeサイドパネル拡張で左画面から0円一括収集できます）`);
    }
  } catch {
    window.open(listEntry.url, "_blank", "noopener,noreferrer");
    showToast(`「${listEntry.label}」を新しいタブで開きました`);
  }
}

function renderCharacterXListsBar() {
  const bar = $("charXListsBar");
  const activeChar = getActiveCharacter();
  if (!bar || !activeChar) return;

  const lists = parseCharacterXLists(activeChar.xListUrls || "");
  if (!lists.length) {
    bar.innerHTML = `
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
        <span class="persona-gate-dot"></span>
        <span style="font-size:12.5px;font-weight:700;">${escapeHtml(activeChar.name)} の絡み先𝕏リスト：未設定</span>
        <span class="sub-note" style="font-size:11.5px;">（キャラごとにリストURLを貼っておくと1クリックで絡みに行けます）</span>
      </div>
      <button id="btnJumpCharListSetting" class="btn btn-secondary btn-sm" type="button">
        ${ico("plus", 13)} このキャラに𝕏リストURLを登録する
      </button>
    `;
    $("btnJumpCharListSetting")?.addEventListener("click", () => {
      switchMainView("characters");
      loadCharacterToEditor(activeChar);
      setTimeout(() => {
        $("charXListUrls")?.scrollIntoView({ behavior: "smooth", block: "center" });
        $("charXListUrls")?.focus();
      }, 120);
    });
    return;
  }

  bar.innerHTML = `
    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
      <span class="persona-gate-dot"></span>
      <strong style="font-size:12.5px;">${escapeHtml(activeChar.name)} の絡み先𝕏リスト：</strong>
      <div class="char-xlists-pills">
        ${lists
          .map(
            (l, idx) => `
          <div class="char-xlist-pill-group">
            <button class="char-xlist-collect-btn" data-lidx="${idx}" type="button" data-tip="このリストからリプ候補を収集（サイドパネル接続時は左画面で開いて0円収集）">
              ${ico("bolt", 12)} <span>${escapeHtml(l.label)}</span>
            </button>
            <a class="char-xlist-open-link" href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer" data-tip="𝕏でリストを別タブ表示">↗</a>
          </div>`
          )
          .join("")}
      </div>
    </div>
    <button id="btnEditCharListSetting" class="link-quiet-btn" type="button">リスト編集</button>
  `;

  bar.querySelectorAll(".char-xlist-collect-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const entry = lists[Number(btn.dataset.lidx)];
      if (entry) collectFromCharacterXList(entry);
    });
  });

  $("btnEditCharListSetting")?.addEventListener("click", () => {
    switchMainView("characters");
    loadCharacterToEditor(activeChar);
    setTimeout(() => {
      $("charXListUrls")?.scrollIntoView({ behavior: "smooth", block: "center" });
      $("charXListUrls")?.focus();
    }, 120);
  });

  const qChips = $("quoteWatchChips");
  if (qChips && lists.length) {
    const existingListLinks = qChips.querySelectorAll(".quote-char-xlist-chip");
    existingListLinks.forEach((el) => el.remove());
    lists.forEach((l) => {
      const a = document.createElement("a");
      a.className = "filter-pill quote-char-xlist-chip";
      a.href = l.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.style.textDecoration = "none";
      a.textContent = `📋 ${l.label} ↗`;
      qChips.prepend(a);
    });
  }
}

/* ===== Gemini 4 Live / Gemini 4 Live Translate 双方向音声スタジオ ===== */
function bindGeminiLiveStudio() {
  const TARGET_LABELS = {
    postDraft: "ポスト下書き欄へ反映",
    quoteMyTake: "引用メモ欄へ反映",
    remodelTopic: "変換ネタ欄へ反映",
    articleTopic: "記事の元ネタ欄へ反映",
    funnelProductTheme: "オプチャ・ファネル核ネタ欄へ反映",
  };

  const liveStudio = {
    mode: "live", // "live" | "translate"
    targetInputId: "postDraft",
    connecting: false,
    connected: false,
    setupComplete: false,
    ws: null,
    micStream: null,
    captureCtx: null,
    workletNode: null,
    workletBlobUrl: "",
    playCtx: null,
    playSources: new Set(),
    nextPlayTime: 0,
    micMuted: false,
    speakerMuted: false,
    turns: [],
    spectrumRaf: null,
    inputLevel: 0,
    outputLevel: 0,
  };

  function encodeBytesToBase64(uint8) {
    let binary = "";
    const chunkSize = 0x8000;
    for (let i = 0; i < uint8.length; i += chunkSize) {
      binary += String.fromCharCode.apply(null, uint8.subarray(i, i + chunkSize));
    }
    return btoa(binary);
  }

  function resampleFloat32ToInt16Pcm(input, inSampleRate, outSampleRate = 16000) {
    if (!input || !input.length) return new Int16Array(0);
    if (inSampleRate === outSampleRate) {
      const out = new Int16Array(input.length);
      for (let i = 0; i < input.length; i += 1) {
        const s = Math.max(-1, Math.min(1, input[i]));
        out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
      }
      return out;
    }
    const ratio = inSampleRate / outSampleRate;
    const outLength = Math.max(1, Math.round(input.length / ratio));
    const out = new Int16Array(outLength);
    for (let i = 0; i < outLength; i += 1) {
      const pos = i * ratio;
      const idx = Math.floor(pos);
      const frac = pos - idx;
      const s0 = input[idx] || 0;
      const s1 = input[Math.min(idx + 1, input.length - 1)] || 0;
      const sample = Math.max(-1, Math.min(1, s0 + (s1 - s0) * frac));
      out[i] = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
    }
    return out;
  }

  function updateLiveUiState(badgeText = "") {
    const headerBtn = $("btnOpenLiveModal");
    const headerLabel = $("liveHeaderLabel");
    const badge = $("liveStateBadge");
    const connectBtn = $("btnLiveConnectToggle");
    const connectLabel = $("liveConnectBtnLabel");
    const muteMicBtn = $("btnLiveMuteMic");
    const muteSpkBtn = $("btnLiveMuteSpeaker");
    const stage = $("liveOrbStage");
    const textRow = $("liveTextInputRow");
    const applyLabel = $("liveApplyTargetLabel");

    const isLive = liveStudio.connected;
    headerBtn?.classList.toggle("is-live", isLive);
    if (headerLabel) {
      headerLabel.textContent = isLive ? (liveStudio.mode === "translate" ? "通訳中" : "通話中") : "Live音声";
    }

    if (badge) {
      badge.classList.toggle("connecting", liveStudio.connecting && !isLive);
      badge.classList.toggle("active", isLive);
      if (badgeText) {
        badge.textContent = badgeText;
      } else if (liveStudio.connecting) {
        badge.textContent = "接続準備中...";
      } else if (isLive) {
        badge.textContent = liveStudio.mode === "translate" ? "70言語 同時通訳ON" : "0.39秒 音声壁打ちON";
      } else {
        badge.textContent = "待機中";
      }
    }

    if (connectBtn && connectLabel) {
      connectBtn.disabled = liveStudio.connecting;
      connectBtn.classList.toggle("is-connected", isLive);
      connectLabel.textContent = liveStudio.connecting
        ? "短命トークン接続中..."
        : isLive
          ? "セッションを終了"
          : liveStudio.mode === "translate"
            ? "同時通訳を開始"
            : "音声壁打ちを開始";
    }

    muteMicBtn?.classList.toggle("hidden", !isLive);
    muteSpkBtn?.classList.toggle("hidden", !isLive);
    if ($("liveMuteMicLabel")) {
      $("liveMuteMicLabel").textContent = liveStudio.micMuted ? "マイクミュート中" : "マイクON";
    }
    if ($("liveMuteSpeakerLabel")) {
      $("liveMuteSpeakerLabel").textContent = liveStudio.speakerMuted ? "音声出力OFF" : "音声出力ON";
    }

    stage?.classList.toggle("is-active", isLive);
    textRow?.classList.toggle("hidden", liveStudio.mode === "translate");
    if (applyLabel) {
      applyLabel.textContent = TARGET_LABELS[liveStudio.targetInputId] || "執筆欄へ反映する";
    }
  }

  function renderLiveTurns() {
    const listEl = $("liveTranscriptList");
    if (!listEl) return;
    if (!liveStudio.turns.length) {
      listEl.innerHTML = `<div class="live-transcript-empty">「${
        liveStudio.mode === "translate" ? "同時通訳を開始" : "音声壁打ちを開始"
      }」を押して話しかけると、リアルタイムで音声と文字起こしが表示されます。<br />※会話の途中でもそのまま声で割り込み（Barge-in）できます。</div>`;
      return;
    }
    listEl.innerHTML = liveStudio.turns
      .map((t) => {
        const who =
          t.role === "user"
            ? liveStudio.mode === "translate"
              ? `発話${t.lang ? ` (${escapeHtml(t.lang)})` : ""}`
              : "あなた"
            : liveStudio.mode === "translate"
              ? `通訳出力${t.lang ? ` (${escapeHtml(t.lang)})` : ""}`
              : "Gemini 4 Live";
        return `<div class="live-turn-item role-${t.role}">
          <div class="live-turn-meta"><span>${who}</span><span>${escapeHtml(t.ts || "")}</span></div>
          <div>${escapeHtml(t.text).replace(/\n/g, "<br />")}</div>
        </div>`;
      })
      .join("");
    listEl.scrollTop = listEl.scrollHeight;
  }

  function appendLiveTranscript(role, chunkText, langCode = "") {
    const cleanChunk = String(chunkText || "");
    if (!cleanChunk) return;
    const last = liveStudio.turns[liveStudio.turns.length - 1];
    // 別ロールが話し始めたら直前ターンを閉じる
    if (last && last.role !== role && !last.closed) {
      last.closed = true;
    }
    const activeTurn = liveStudio.turns[liveStudio.turns.length - 1];
    if (activeTurn && activeTurn.role === role && !activeTurn.closed) {
      activeTurn.text += cleanChunk;
      if (langCode) activeTurn.lang = langCode;
    } else {
      const now = new Date();
      const ts = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;
      liveStudio.turns.push({
        id: `lt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        role,
        text: cleanChunk,
        lang: langCode || "",
        closed: false,
        ts,
      });
    }
    renderLiveTurns();
  }

  function closeOpenTurns() {
    for (const t of liveStudio.turns) {
      t.closed = true;
    }
  }

  function stopAllLivePlayback() {
    for (const src of liveStudio.playSources) {
      try {
        src.stop();
      } catch {}
    }
    liveStudio.playSources.clear();
    liveStudio.nextPlayTime = 0;
    liveStudio.outputLevel = 0;
    $("liveOrbStage")?.classList.remove("is-speaking");
  }

  function playPcm24kBase64(b64Data) {
    if (!b64Data || liveStudio.speakerMuted) return;
    if (!liveStudio.playCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      liveStudio.playCtx = new Ctx({ sampleRate: 24000 });
    }
    const ctx = liveStudio.playCtx;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    let bin = "";
    try {
      bin = atob(b64Data);
    } catch {
      return;
    }
    const byteLen = bin.length - (bin.length % 2);
    if (byteLen <= 0) return;

    const bytes = new Uint8Array(byteLen);
    for (let i = 0; i < byteLen; i += 1) {
      bytes[i] = bin.charCodeAt(i);
    }
    const view = new DataView(bytes.buffer);
    const sampleCount = byteLen / 2;
    const floatSamples = new Float32Array(sampleCount);
    let energySum = 0;
    for (let i = 0; i < sampleCount; i += 1) {
      const s = view.getInt16(i * 2, true) / 32768;
      floatSamples[i] = s;
      energySum += Math.abs(s);
    }
    liveStudio.outputLevel = Math.min(1, (energySum / sampleCount) * 4.2);

    const audioBuf = ctx.createBuffer(1, sampleCount, 24000);
    audioBuf.getChannelData(0).set(floatSamples);

    const src = ctx.createBufferSource();
    src.buffer = audioBuf;
    src.connect(ctx.destination);

    const startAt = Math.max(ctx.currentTime + 0.015, liveStudio.nextPlayTime);
    liveStudio.nextPlayTime = startAt + audioBuf.duration;
    liveStudio.playSources.add(src);
    $("liveOrbStage")?.classList.add("is-speaking");

    src.onended = () => {
      liveStudio.playSources.delete(src);
      if (liveStudio.playSources.size === 0) {
        liveStudio.outputLevel = 0;
        $("liveOrbStage")?.classList.remove("is-speaking");
      }
    };
    src.start(startAt);
  }

  function startSpectrumLoop() {
    stopSpectrumLoop();
    const barsWrap = $("liveSpectrumBars");
    if (!barsWrap) return;
    const spans = Array.from(barsWrap.querySelectorAll("span"));
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      spans.forEach((sp, idx) => {
        sp.style.height = `${8 + (idx % 3) * 4}px`;
      });
      return;
    }
    const tick = () => {
      const energy = Math.max(liveStudio.inputLevel, liveStudio.outputLevel);
      const t = performance.now() / 130;
      spans.forEach((sp, idx) => {
        const wave = Math.abs(Math.sin(t + idx * 0.55));
        const h = liveStudio.connected ? Math.round(5 + energy * 24 * (0.45 + wave * 0.55)) : 6;
        sp.style.height = `${Math.min(30, Math.max(5, h))}px`;
      });
      liveStudio.inputLevel *= 0.86;
      liveStudio.outputLevel *= 0.9;
      if (liveStudio.connected) {
        liveStudio.spectrumRaf = requestAnimationFrame(tick);
      }
    };
    liveStudio.spectrumRaf = requestAnimationFrame(tick);
  }

  function stopSpectrumLoop() {
    if (liveStudio.spectrumRaf) {
      cancelAnimationFrame(liveStudio.spectrumRaf);
      liveStudio.spectrumRaf = null;
    }
    const barsWrap = $("liveSpectrumBars");
    if (barsWrap) {
      barsWrap.querySelectorAll("span").forEach((sp) => {
        sp.style.height = "6px";
      });
    }
  }

  function sendPcm16kInt16Chunk(int16Chunk) {
    if (
      !liveStudio.ws ||
      liveStudio.ws.readyState !== WebSocket.OPEN ||
      !liveStudio.setupComplete ||
      liveStudio.micMuted ||
      !int16Chunk?.length
    ) {
      return;
    }
    let absSum = 0;
    for (let i = 0; i < int16Chunk.length; i += 4) {
      absSum += Math.abs(int16Chunk[i]) / 32768;
    }
    liveStudio.inputLevel = Math.min(1, (absSum / Math.max(1, int16Chunk.length / 4)) * 5.0);

    const bytes = new Uint8Array(int16Chunk.buffer, int16Chunk.byteOffset, int16Chunk.byteLength);
    const b64 = encodeBytesToBase64(bytes);
    liveStudio.ws.send(
      JSON.stringify({
        realtimeInput: {
          audio: {
            data: b64,
            mimeType: "audio/pcm;rate=16000",
          },
        },
      })
    );
  }

  async function setupMicCapturePipeline() {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        channelCount: 1,
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });
    liveStudio.micStream = stream;

    const Ctx = window.AudioContext || window.webkitAudioContext;
    const captureCtx = new Ctx();
    liveStudio.captureCtx = captureCtx;
    if (captureCtx.state === "suspended") {
      await captureCtx.resume().catch(() => {});
    }
    const source = captureCtx.createMediaStreamSource(stream);

    if (captureCtx.audioWorklet) {
      try {
        const workletCode = `
          class HonjinPcm16kProcessor extends AudioWorkletProcessor {
            constructor() {
              super();
              this._buf = new Float32Array(0);
            }
            process(inputs) {
              const ch = inputs[0] && inputs[0][0];
              if (!ch || !ch.length) return true;
              const merged = new Float32Array(this._buf.length + ch.length);
              merged.set(this._buf, 0);
              merged.set(ch, this._buf.length);
              const ratio = sampleRate / 16000;
              const neededIn = Math.ceil(1600 * ratio);
              if (merged.length >= neededIn) {
                const slice = merged.subarray(0, neededIn);
                this._buf = merged.slice(neededIn);
                const out = new Int16Array(1600);
                for (let i = 0; i < 1600; i++) {
                  const pos = i * ratio;
                  const idx = Math.floor(pos);
                  const frac = pos - idx;
                  const s0 = slice[idx] || 0;
                  const s1 = slice[Math.min(idx + 1, slice.length - 1)] || 0;
                  const v = Math.max(-1, Math.min(1, s0 + (s1 - s0) * frac));
                  out[i] = v < 0 ? v * 0x8000 : v * 0x7fff;
                }
                this.port.postMessage(out.buffer, [out.buffer]);
              } else {
                this._buf = merged;
              }
              return true;
            }
          }
          registerProcessor("honjin-pcm16k-proc", HonjinPcm16kProcessor);
        `;
        const blob = new Blob([workletCode], { type: "application/javascript" });
        liveStudio.workletBlobUrl = URL.createObjectURL(blob);
        await captureCtx.audioWorklet.addModule(liveStudio.workletBlobUrl);
        const node = new AudioWorkletNode(captureCtx, "honjin-pcm16k-proc");
        node.port.onmessage = (ev) => {
          if (ev.data) {
            sendPcm16kInt16Chunk(new Int16Array(ev.data));
          }
        };
        const silentGain = captureCtx.createGain();
        silentGain.gain.value = 0;
        source.connect(node);
        node.connect(silentGain);
        silentGain.connect(captureCtx.destination);
        liveStudio.workletNode = node;
        return;
      } catch {}
    }

    // AudioWorklet非対応環境向けフォールバック
    const proc = captureCtx.createScriptProcessor(4096, 1, 1);
    proc.onaudioprocess = (ev) => {
      const inputData = ev.inputBuffer.getChannelData(0);
      const pcm16 = resampleFloat32ToInt16Pcm(inputData, captureCtx.sampleRate, 16000);
      sendPcm16kInt16Chunk(pcm16);
    };
    const silentGain = captureCtx.createGain();
    silentGain.gain.value = 0;
    source.connect(proc);
    proc.connect(silentGain);
    silentGain.connect(captureCtx.destination);
    liveStudio.workletNode = proc;
  }

  function disconnectLiveSession(reasonNote = "") {
    liveStudio.connecting = false;
    liveStudio.connected = false;
    liveStudio.setupComplete = false;
    $("liveThinkingIndicator")?.classList.add("hidden");
    stopAllLivePlayback();
    stopSpectrumLoop();

    if (liveStudio.ws) {
      try {
        liveStudio.ws.onclose = null;
        liveStudio.ws.onerror = null;
        liveStudio.ws.close();
      } catch {}
      liveStudio.ws = null;
    }
    if (liveStudio.workletNode) {
      try {
        liveStudio.workletNode.disconnect();
      } catch {}
      liveStudio.workletNode = null;
    }
    if (liveStudio.workletBlobUrl) {
      try {
        URL.revokeObjectURL(liveStudio.workletBlobUrl);
      } catch {}
      liveStudio.workletBlobUrl = "";
    }
    if (liveStudio.captureCtx) {
      try {
        liveStudio.captureCtx.close();
      } catch {}
      liveStudio.captureCtx = null;
    }
    if (liveStudio.micStream) {
      liveStudio.micStream.getTracks().forEach((tr) => {
        try {
          tr.stop();
        } catch {}
      });
      liveStudio.micStream = null;
    }
    closeOpenTurns();
    updateLiveUiState(reasonNote || "待機中");
  }

  async function startLiveSession() {
    if (liveStudio.connecting || liveStudio.connected) return;
    liveStudio.connecting = true;
    liveStudio.micMuted = false;
    liveStudio.speakerMuted = false;
    updateLiveUiState("短命トークン発行中...");

    // iOS/Safari 自動再生制限解除のためクリック同期タイミングで再生用AudioContextを準備
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx && !liveStudio.playCtx) {
        liveStudio.playCtx = new Ctx({ sampleRate: 24000 });
      }
      if (liveStudio.playCtx?.state === "suspended") {
        await liveStudio.playCtx.resume();
      }
    } catch {}

    try {
      // 1. マイク権限の取得と16kHzキャプチャ準備
      await setupMicCapturePipeline();

      // 2. 現在のターゲット入力欄の下書きを壁打ち文脈として取得
      const draftBox = $(liveStudio.targetInputId);
      const draftContext = draftBox ? String(draftBox.value || "").trim().slice(0, 1200) : "";
      const langSel = $("liveTranslateLangSelect")?.value || "en";
      const targetLanguageCode =
        langSel === "custom"
          ? String($("liveTranslateCustomLang")?.value || "en").trim() || "en"
          : langSel;
      const voiceName =
        liveStudio.mode === "translate"
          ? String($("liveTranslateVoiceSelect")?.value || "").trim()
          : String($("liveVoiceSelect")?.value || "Aoede").trim();

      // 3. バックエンドから短命トークン & セットアップJSONを取得
      const sessionInfo = await api("/api/live/session", {
        method: "POST",
        body: JSON.stringify({
          mode: liveStudio.mode,
          characterId: state.activeCharId || "",
          draftContext,
          targetLanguageCode,
          echoTargetLanguage: Boolean($("liveEchoTargetToggle")?.checked),
          voiceName,
          thinkingLevel: String($("liveThinkingSelect")?.value || "MINIMAL").trim(),
          enableGoogleSearch: Boolean($("liveSearchToggle")?.checked),
          customInstruction: String($("liveCustomInstruction")?.value || "").trim(),
        }),
      });

      // 4. Gemini Live API WebSocket 接続
      const ws = new WebSocket(sessionInfo.wsUrl);
      liveStudio.ws = ws;

      ws.onopen = () => {
        updateLiveUiState("セッション初期化中...");
        ws.send(JSON.stringify(sessionInfo.setupMessage));
      };

      ws.onmessage = async (event) => {
        let rawText = "";
        try {
          rawText = typeof event.data === "string" ? event.data : await event.data.text();
        } catch {
          return;
        }
        let msg = null;
        try {
          msg = JSON.parse(rawText);
        } catch {
          return;
        }

        if (msg.setupComplete !== undefined) {
          liveStudio.connecting = false;
          liveStudio.connected = true;
          liveStudio.setupComplete = true;
          updateLiveUiState(
            liveStudio.mode === "translate" ? "同時通訳中・お話しください" : "接続完了・お話しください"
          );
          startSpectrumLoop();
          showToast(
            liveStudio.mode === "translate"
              ? "Gemini 4 Live Translate（同時通訳）を開始しました"
              : "Gemini 4 Live（0.39秒 音声壁打ち）を開始しました"
          );
          return;
        }

        const sc = msg.serverContent;
        if (!sc) return;

        if (sc.interrupted) {
          stopAllLivePlayback();
          closeOpenTurns();
        }

        const iStatus = sc.interactionStatus || sc.interaction_status;
        if (iStatus === "IN_PROGRESS") {
          $("liveThinkingIndicator")?.classList.remove("hidden");
        } else if (iStatus === "IDLE") {
          $("liveThinkingIndicator")?.classList.add("hidden");
        }

        const inTr = sc.inputTranscription || sc.input_transcription;
        if (inTr?.text) {
          appendLiveTranscript("user", inTr.text, inTr.languageCode || inTr.language_code || "");
        }

        const outTr = sc.outputTranscription || sc.output_transcription;
        if (outTr?.text) {
          appendLiveTranscript("ai", outTr.text, outTr.languageCode || outTr.language_code || "");
        }

        const parts = sc.modelTurn?.parts || sc.model_turn?.parts || [];
        for (const part of parts) {
          const inline = part.inlineData || part.inline_data;
          if (inline?.data) {
            playPcm24kBase64(inline.data);
          } else if (part.text && !part.thought && !outTr?.text) {
            appendLiveTranscript("ai", part.text, "");
          }
        }

        if (sc.turnComplete || sc.turn_complete) {
          $("liveThinkingIndicator")?.classList.add("hidden");
          closeOpenTurns();
        }
      };

      ws.onerror = () => {
        showToast("Live音声のWebSocket通信でエラーが発生しました");
      };

      ws.onclose = (ev) => {
        const wasConnected = liveStudio.connected || liveStudio.connecting;
        const closeReason = ev?.reason ? `切断 (${ev.reason})` : "セッション終了";
        disconnectLiveSession(closeReason);
        if (wasConnected && ev?.code && ev.code !== 1000) {
          showToast(`Live音声セッションが終了しました (code: ${ev.code})`);
        }
      };
    } catch (err) {
      disconnectLiveSession("接続エラー");
      showToast(err.message || "Live音声セッションの開始に失敗しました");
    }
  }

  function switchLiveModeTab(nextMode) {
    const safeMode = nextMode === "translate" ? "translate" : "live";
    if (liveStudio.mode === safeMode) return;
    if (liveStudio.connected || liveStudio.connecting) {
      disconnectLiveSession("モード切替のため停止");
    }
    liveStudio.mode = safeMode;
    document.querySelectorAll("#liveModeTabs .live-mode-tab").forEach((btn) => {
      const active = btn.dataset.liveMode === safeMode;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    $("liveConfigLiveRow")?.classList.toggle("hidden", safeMode !== "live");
    $("liveConfigTranslateRow")?.classList.toggle("hidden", safeMode !== "translate");
    updateLiveUiState();
    renderLiveTurns();
  }

  function buildFormattedLiveExportText() {
    if (!liveStudio.turns.length) return "";
    if (liveStudio.mode === "translate") {
      // 同時通訳モードは翻訳出力テキストを優先し、なければ全発話を返す
      const aiOnly = liveStudio.turns
        .filter((t) => t.role === "ai" && t.text.trim())
        .map((t) => t.text.trim())
        .join("\n");
      if (aiOnly) return aiOnly;
    }
    return liveStudio.turns
      .filter((t) => t.text.trim())
      .map((t) => `${t.role === "user" ? "【自分】" : "【AI壁打ち】"} ${t.text.trim()}`)
      .join("\n");
  }

  function openLiveModal(targetInputId = "postDraft") {
    if (targetInputId && TARGET_LABELS[targetInputId]) {
      liveStudio.targetInputId = targetInputId;
    }
    updateLiveUiState();
    renderLiveTurns();
    $("liveStudioModal")?.classList.remove("hidden");
  }

  // イベント結線
  $("btnOpenLiveModal")?.addEventListener("click", () => openLiveModal(liveStudio.targetInputId));
  document.querySelectorAll(".btn-open-live-studio[data-live-target]").forEach((btn) => {
    btn.addEventListener("click", () => openLiveModal(btn.dataset.liveTarget || "postDraft"));
  });

  document.querySelectorAll("#liveModeTabs .live-mode-tab").forEach((btn) => {
    btn.addEventListener("click", () => switchLiveModeTab(btn.dataset.liveMode));
  });

  $("liveTranslateLangSelect")?.addEventListener("change", (ev) => {
    $("liveTranslateCustomLang")?.classList.toggle("hidden", ev.target.value !== "custom");
  });

  $("btnLiveConnectToggle")?.addEventListener("click", () => {
    if (liveStudio.connected || liveStudio.connecting) {
      disconnectLiveSession("待機中");
      showToast("Live音声セッションを終了しました");
    } else {
      startLiveSession();
    }
  });

  $("btnLiveMuteMic")?.addEventListener("click", () => {
    liveStudio.micMuted = !liveStudio.micMuted;
    updateLiveUiState();
  });

  $("btnLiveMuteSpeaker")?.addEventListener("click", () => {
    liveStudio.speakerMuted = !liveStudio.speakerMuted;
    if (liveStudio.speakerMuted) stopAllLivePlayback();
    updateLiveUiState();
  });

  function sendLiveSupplementText() {
    const inputEl = $("liveTextInput");
    const txt = String(inputEl?.value || "").trim();
    if (!txt) return;
    if (!liveStudio.ws || liveStudio.ws.readyState !== WebSocket.OPEN || !liveStudio.setupComplete) {
      showToast("先に「音声壁打ちを開始」で接続してください");
      return;
    }
    stopAllLivePlayback();
    appendLiveTranscript("user", txt, "");
    closeOpenTurns();
    liveStudio.ws.send(
      JSON.stringify({
        realtimeInput: {
          text: txt,
        },
      })
    );
    inputEl.value = "";
  }

  $("btnLiveSendText")?.addEventListener("click", sendLiveSupplementText);
  $("liveTextInput")?.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter" && !ev.isComposing) {
      ev.preventDefault();
      sendLiveSupplementText();
    }
  });

  $("btnLiveApplyToTarget")?.addEventListener("click", () => {
    const out = buildFormattedLiveExportText();
    if (!out) return showToast("反映する対話・通訳ログがまだありません");
    const box = $(liveStudio.targetInputId) || $("postDraft");
    if (!box) return;
    const cur = String(box.value || "").trim();
    box.value = cur ? `${cur}\n\n${out}` : out;
    saveWorkspaceDraft();
    $("liveStudioModal")?.classList.add("hidden");
    box.focus();
    showToast("執筆欄へ対話ログを反映しました");
  });

  $("btnLiveToPostStudio")?.addEventListener("click", () => {
    const out = buildFormattedLiveExportText();
    if (!out) return showToast("反映する対話・通訳ログがまだありません");
    switchMainView("studio");
    switchMode("post");
    const box = $("postDraft");
    if (box) {
      const cur = String(box.value || "").trim();
      box.value = cur ? `${cur}\n\n${out}` : out;
      saveWorkspaceDraft();
      box.focus();
    }
    $("liveStudioModal")?.classList.add("hidden");
    showToast("Xポスト下書き欄へセットしました。そのまま3本作成できます");
  });

  $("btnLiveToArticleStudio")?.addEventListener("click", () => {
    const out = buildFormattedLiveExportText();
    if (!out) return showToast("反映する対話・通訳ログがまだありません");
    switchMainView("studio");
    switchMode("article");
    const box = $("articleTopic");
    if (box) {
      const cur = String(box.value || "").trim();
      box.value = cur ? `${cur}\n\n${out}` : out;
      saveWorkspaceDraft();
      box.focus();
    }
    $("liveStudioModal")?.classList.add("hidden");
    showToast("長文記事の元ネタ欄へセットしました");
  });

  $("btnLiveCopyTranscript")?.addEventListener("click", async () => {
    const out = buildFormattedLiveExportText();
    if (!out) return showToast("コピーするログがまだありません");
    try {
      await navigator.clipboard.writeText(out);
      const lbl = $("liveCopyBtnLabel");
      if (lbl) {
        lbl.textContent = "✓ コピー完了";
        setTimeout(() => {
          lbl.textContent = "ログをコピー";
        }, 1100);
      }
      showToast("対話ログをクリップボードにコピーしました");
    } catch {
      showToast("コピーに失敗しました");
    }
  });

  $("btnLiveClearTranscript")?.addEventListener("click", () => {
    liveStudio.turns = [];
    renderLiveTurns();
  });

  hydrateUiIcons($("liveStudioModal") || document);
  hydrateUiIcons($("btnOpenLiveModal") || document);
  document.querySelectorAll(".btn-open-live-studio").forEach((el) => hydrateUiIcons(el));
}

/* ===== Stripe サブスクリプション課金・プラン管理・管理者設定 ===== */
function normalizeFrontendPlansList(rawPlans) {
  const order = ["free", "pro", "team"];
  const byId = {};
  if (Array.isArray(rawPlans)) {
    rawPlans.forEach((p) => {
      if (p && p.id) byId[p.id] = p;
    });
  } else if (rawPlans && typeof rawPlans === "object") {
    Object.entries(rawPlans).forEach(([k, v]) => {
      if (v && typeof v === "object") {
        byId[v.id || k] = { id: v.id || k, ...v };
      }
    });
  }
  return order.map((id) => {
    const def = CLIENT_DEFAULT_BILLING_PLANS[id];
    const src = byId[id] || {};
    return {
      id,
      name: String(src.name || def.name),
      priceMonthlyJpy:
        src.priceMonthlyJpy !== undefined && Number.isFinite(Number(src.priceMonthlyJpy))
          ? Math.max(0, Math.round(Number(src.priceMonthlyJpy)))
          : def.priceMonthlyJpy,
      badge: String(src.badge || def.badge || ""),
      stripePriceId: String(src.stripePriceId || ""),
      paymentLinkUrl: String(src.paymentLinkUrl || ""),
      features: Array.isArray(src.features) && src.features.length ? src.features : def.features,
    };
  });
}

function formatBillingPeriodEndDate(rawVal) {
  if (!rawVal) return "";
  let d = null;
  if (typeof rawVal === "number" || /^\d+$/.test(String(rawVal).trim())) {
    const num = Number(rawVal);
    d = new Date(num < 1e12 ? num * 1000 : num);
  } else {
    d = new Date(rawVal);
  }
  if (!d || Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}`;
}

async function loadBillingStatus({ silent = false } = {}) {
  try {
    const res = await api("/api/billing/status");
    state.billingStatus = res || null;
    state.billingLoadedOnce = true;
    renderBillingView();
    return res;
  } catch (err) {
    if (!silent) {
      showToast(err.message || "課金ステータスの取得に失敗しました");
    }
    renderBillingView();
    return null;
  }
}

async function handleStripeCheckoutSuccessReturn(sessionId = "") {
  try {
    if (sessionId) {
      const verifyRes = await api("/api/billing/verify-session", {
        method: "POST",
        body: JSON.stringify({ sessionId }),
      });
      if (verifyRes?.subscription || verifyRes?.config) {
        state.billingStatus = {
          ...(state.billingStatus || {}),
          ...verifyRes,
        };
      }
    }
    await loadBillingStatus({ silent: true });
    const planId = state.billingStatus?.subscription?.planId || "pro";
    const plans = normalizeFrontendPlansList(state.billingStatus?.config?.plans);
    const matchedPlan = plans.find((p) => p.id === planId);
    if ($("billingSuccessTitle") && matchedPlan) {
      $("billingSuccessTitle").textContent = `ご契約ありがとうございます！「${matchedPlan.name}」の全機能が即時有効化されました。`;
    }
    $("billingSuccessBanner")?.classList.remove("hidden");
    if (typeof celebrateFirstTime === "function") {
      celebrateFirstTime(`stripe_sub_activated_${sessionId || Date.now()}`);
    }
    showToast("Stripe決済が完了し、プランが即時有効化されました！");
  } catch (err) {
    await loadBillingStatus({ silent: true });
    showToast(err.message || "決済確認を実行しました。反映まで数秒かかる場合があります。");
  }
}

function renderBillingView() {
  const isAdmin = Boolean(state.config?.isAdmin);
  $("adminStripeConfigCard")?.classList.toggle("hidden", !isAdmin);

  const bStatus = state.billingStatus || {};
  const sub = bStatus.subscription || { planId: "free", status: "inactive" };
  const plans = normalizeFrontendPlansList(bStatus.config?.plans);
  const subStatus = String(sub.status || "inactive").toLowerCase();
  const activePaid =
    sub.planId &&
    sub.planId !== "free" &&
    ["active", "trialing", "past_due"].includes(subStatus);
  const currentPlanId = activePaid ? sub.planId : "free";
  const currentPlanObj = plans.find((p) => p.id === currentPlanId) || plans[0];

  // 設定サブナビのプランバッジ更新
  const navPlanBadge = $("navPlanBadge");
  if (navPlanBadge) {
    navPlanBadge.textContent = currentPlanId === "team" ? "Team" : currentPlanId === "pro" ? "Pro" : "Free";
    navPlanBadge.style.background =
      currentPlanId === "pro"
        ? "var(--gold-soft)"
        : currentPlanId === "team"
          ? "var(--accent-soft)"
          : "";
    navPlanBadge.style.color =
      currentPlanId === "pro" ? "var(--gold)" : currentPlanId === "team" ? "var(--accent)" : "";
  }

  // ① 現在の契約ステータスカード更新
  const planPill = $("billingCurrentPlanBadge");
  const stateTag = $("billingCurrentStateTag");
  const metaText = $("billingCurrentMetaText");
  const portalBtn = $("btnOpenStripePortal");

  if (planPill) {
    planPill.textContent = currentPlanObj.name;
    planPill.className = `billing-plan-pill plan-${currentPlanId}`;
  }
  if (stateTag) {
    if (activePaid && subStatus === "active") {
      stateTag.className = "tag tag-jade";
      stateTag.textContent = sub.cancelAtPeriodEnd ? "有効（次回更新で解約予定）" : "有効・契約中";
    } else if (activePaid && subStatus === "trialing") {
      stateTag.className = "tag tag-accent";
      stateTag.textContent = "トライアル期間中";
    } else if (subStatus === "past_due") {
      stateTag.className = "tag tag-amber";
      stateTag.textContent = "お支払い要確認";
    } else if (subStatus === "canceled") {
      stateTag.className = "tag";
      stateTag.textContent = "解約済（無料枠）";
    } else {
      stateTag.className = "tag";
      stateTag.textContent = "無料枠（未契約）";
    }
  }
  if (metaText) {
    const periodDateStr = formatBillingPeriodEndDate(sub.currentPeriodEnd);
    if (activePaid) {
      const dateNote = periodDateStr
        ? sub.cancelAtPeriodEnd
          ? `ご利用期限: ${periodDateStr} まで（自動更新停止済）`
          : `次回更新日: ${periodDateStr}`
        : "サブスクリプション有効";
      metaText.textContent = `${dateNote} ・ サーバーAI制限バイパス＆全スタジオ機能が解放されています。`;
    } else {
      metaText.textContent =
        "ご自身のAPIキー持ち込みで基本機能をご利用いただけます。Pro / Team へアップグレードすると全モード・サーバーAI枠が解放されます。";
    }
  }
  if (portalBtn) {
    const canOpenPortal = Boolean(sub.hasCustomerPortal || sub.stripeCustomerId || activePaid);
    portalBtn.classList.toggle("hidden", !canOpenPortal);
  }

  // ② 3プラン比較カード描画
  const grid = $("billingPlansGrid");
  if (grid) {
    grid.innerHTML = plans
      .map((plan, idx) => {
        const isCurrent = plan.id === currentPlanId;
        const isPro = plan.id === "pro";
        const isTeam = plan.id === "team";
        const tierClass = isPro ? "tier-pro" : isTeam ? "tier-team" : "tier-free";
        const ctaHtml =
          plan.id === "free"
            ? isCurrent
              ? `<button class="btn btn-secondary btn-stripe-checkout" type="button" disabled>現在ご利用中のプラン</button>`
              : `<button class="btn btn-secondary btn-stripe-checkout btn-card-open-portal" type="button">${ico("creditCard", 14)}<span>ポータルでプラン管理</span></button>`
            : isCurrent
              ? `<button class="btn btn-jade btn-stripe-checkout btn-card-open-portal" type="button">${ico("check", 14)}<span>ご契約中（領収書・管理）</span></button>`
              : `<button class="btn ${isPro ? "btn-stripe-gold" : "btn-primary"} btn-stripe-checkout btn-run-stripe-checkout" data-plan-id="${escapeHtml(plan.id)}" type="button">${ico("creditCard", 14)}<span>Stripeで申し込む</span></button>`;

        return `
          <article class="billing-plan-card ${tierClass} ${isCurrent ? "is-current-plan" : ""}" style="--stagger-idx:${idx}">
            <div class="billing-plan-top">
              <div class="billing-plan-badge-row">
                <span class="billing-plan-ribbon">${escapeHtml(plan.badge || (plan.id === "free" ? "基本" : "有料プラン"))}</span>
                ${isCurrent ? `<span class="tag tag-jade">現在のプラン</span>` : ""}
              </div>
              <h3 class="billing-plan-name">${escapeHtml(plan.name)}</h3>
              <div class="billing-plan-price-row">
                <span class="billing-plan-yen">¥</span>
                <span class="billing-plan-amount">${Number(plan.priceMonthlyJpy || 0).toLocaleString()}</span>
                <span class="billing-plan-period">/ 月（税込）</span>
              </div>
              <ul class="billing-plan-features">
                ${plan.features
                  .map(
                    (feat) => `
                  <li>
                    ${ico("check", 14)}
                    <span>${escapeHtml(feat)}</span>
                  </li>`
                  )
                  .join("")}
              </ul>
            </div>
            <div class="billing-plan-cta-wrap">
              ${ctaHtml}
            </div>
          </article>
        `;
      })
      .join("");

    grid.querySelectorAll(".btn-run-stripe-checkout").forEach((btn) => {
      btn.addEventListener("click", () => startStripeCheckout(btn.dataset.planId, btn));
    });
    grid.querySelectorAll(".btn-card-open-portal").forEach((btn) => {
      btn.addEventListener("click", () => openStripeCustomerPortal(btn));
    });
  }

  // ④ 管理者パネルの接続ステータス＆フォーム同期
  if (isAdmin) {
    const sc = bStatus.stripeConfigured || {};
    const setEnvChip = (elId, label, ready) => {
      const el = $(elId);
      if (!el) return;
      el.classList.toggle("is-ready", Boolean(ready));
      el.innerHTML = `<i class="status-dot ${ready ? "on" : ""}"></i><span>${escapeHtml(label)}: ${ready ? "設定済" : "未設定"}</span>`;
    };
    setEnvChip("flagStripeSecret", "STRIPE_SECRET_KEY", sc.hasSecretKey);
    setEnvChip("flagStripeWebhook", "STRIPE_WEBHOOK_SECRET", sc.hasWebhookSecret);
    setEnvChip(
      "flagStripePaymentLink",
      "Payment Link",
      sc.hasPaymentLinks || plans.some((p) => Boolean(p.paymentLinkUrl))
    );

    if ($("stripeWebhookUrlInput")) {
      $("stripeWebhookUrlInput").value = sc.webhookUrl || `${window.location.origin}/api/webhooks/stripe`;
    }

    if (!state.billingAdminDirty) {
      const proPlan = plans.find((p) => p.id === "pro") || CLIENT_DEFAULT_BILLING_PLANS.pro;
      const teamPlan = plans.find((p) => p.id === "team") || CLIENT_DEFAULT_BILLING_PLANS.team;
      if ($("stripeProNameInput")) $("stripeProNameInput").value = proPlan.name;
      if ($("stripeProPriceInput")) $("stripeProPriceInput").value = String(proPlan.priceMonthlyJpy);
      if ($("stripeProPriceIdInput")) $("stripeProPriceIdInput").value = proPlan.stripePriceId || "";
      if ($("stripeProPaymentLinkInput")) $("stripeProPaymentLinkInput").value = proPlan.paymentLinkUrl || "";
      if ($("stripeTeamNameInput")) $("stripeTeamNameInput").value = teamPlan.name;
      if ($("stripeTeamPriceInput")) $("stripeTeamPriceInput").value = String(teamPlan.priceMonthlyJpy);
      if ($("stripeTeamPriceIdInput")) $("stripeTeamPriceIdInput").value = teamPlan.stripePriceId || "";
      if ($("stripeTeamPaymentLinkInput")) $("stripeTeamPaymentLinkInput").value = teamPlan.paymentLinkUrl || "";
    }
  }
}

async function startStripeCheckout(planId, btnEl) {
  if (!planId || planId === "free") return;
  const origHtml = btnEl ? btnEl.innerHTML : "";
  if (btnEl) {
    btnEl.disabled = true;
    btnEl.innerHTML = `${ico("clock", 14)}<span>Stripe決済画面を準備中...</span>`;
  }
  try {
    const res = await api("/api/billing/checkout", {
      method: "POST",
      body: JSON.stringify({ planId }),
    });
    const targetUrl = res?.checkoutUrl || res?.url || "";
    if (!targetUrl) {
      throw new Error("Stripe決済URLを取得できませんでした。下の管理者パネルでSecret KeyまたはPayment Linkを設定してください。");
    }
    window.location.assign(targetUrl);
  } catch (err) {
    showToast(err.message || "まだStripe決済が設定されていません。管理者設定をご確認ください。");
    if (state.config?.isAdmin && $("adminStripeConfigCard")) {
      const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      $("adminStripeConfigCard").scrollIntoView({ behavior: reduced ? "instant" : "smooth", block: "start" });
    }
    if (btnEl) {
      btnEl.disabled = false;
      btnEl.innerHTML = origHtml;
    }
  }
}

async function openStripeCustomerPortal(btnEl) {
  const origHtml = btnEl ? btnEl.innerHTML : "";
  if (btnEl) {
    btnEl.disabled = true;
  }
  try {
    const res = await api("/api/billing/portal", {
      method: "POST",
      body: JSON.stringify({}),
    });
    const portalUrl = res?.portalUrl || res?.url || "";
    if (!portalUrl) {
      throw new Error("StripeカスタマーポータルURLを取得できませんでした。");
    }
    window.location.assign(portalUrl);
  } catch (err) {
    showToast(err.message || "カスタマーポータルを開けませんでした（Payment Linkのみ利用時はStripeメールから管理できます）");
    if (btnEl) {
      btnEl.disabled = false;
      if (origHtml) btnEl.innerHTML = origHtml;
    }
  }
}

async function saveAdminStripeConfig() {
  const btn = $("btnSaveStripeAdminConfig");
  const lbl = $("btnSaveStripeAdminConfigLabel");
  if (btn) btn.disabled = true;
  if (lbl) lbl.textContent = "保存中...";

  try {
    const secretKeyVal = String($("stripeAdminSecretKeyInput")?.value || "").trim();
    const webhookSecretVal = String($("stripeAdminWebhookSecretInput")?.value || "").trim();
    const publishableKeyVal = String($("stripeAdminPublishableKeyInput")?.value || "").trim();

    const proPlanPatch = {
      id: "pro",
      name: String($("stripeProNameInput")?.value || "").trim() || "Pro 個人プラン",
      priceMonthlyJpy: Math.max(100, Math.round(Number($("stripeProPriceInput")?.value) || 2980)),
      badge: "人気 No.1",
      stripePriceId: String($("stripeProPriceIdInput")?.value || "").trim(),
      paymentLinkUrl: String($("stripeProPaymentLinkInput")?.value || "").trim(),
      features: CLIENT_DEFAULT_BILLING_PLANS.pro.features,
    };
    const teamPlanPatch = {
      id: "team",
      name: String($("stripeTeamNameInput")?.value || "").trim() || "Team 組織・顧問プラン",
      priceMonthlyJpy: Math.max(100, Math.round(Number($("stripeTeamPriceInput")?.value) || 9800)),
      badge: "チーム共有",
      stripePriceId: String($("stripeTeamPriceIdInput")?.value || "").trim(),
      paymentLinkUrl: String($("stripeTeamPaymentLinkInput")?.value || "").trim(),
      features: CLIENT_DEFAULT_BILLING_PLANS.team.features,
    };

    const payload = {
      plans: {
        free: CLIENT_DEFAULT_BILLING_PLANS.free,
        pro: proPlanPatch,
        team: teamPlanPatch,
      },
      ...(secretKeyVal ? { stripeSecretKey: secretKeyVal, secretKey: secretKeyVal } : {}),
      ...(webhookSecretVal ? { stripeWebhookSecret: webhookSecretVal, webhookSecret: webhookSecretVal } : {}),
      ...(publishableKeyVal ? { stripePublishableKey: publishableKeyVal, publishableKey: publishableKeyVal } : {}),
    };

    const res = await api("/api/billing/config", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    if ($("stripeAdminSecretKeyInput")) $("stripeAdminSecretKeyInput").value = "";
    if ($("stripeAdminWebhookSecretInput")) $("stripeAdminWebhookSecretInput").value = "";
    state.billingAdminDirty = false;
    if (res?.config || res?.stripeConfigured) {
      state.billingStatus = {
        ...(state.billingStatus || {}),
        ...res,
      };
    }
    await loadBillingStatus({ silent: true });
    showToast("Stripe接続・プラン価格設定を保存しました");
  } catch (err) {
    showToast(err.message || "Stripe設定の保存に失敗しました");
  } finally {
    if (btn) btn.disabled = false;
    if (lbl) lbl.textContent = "Stripe接続・プラン設定を保存する";
  }
}

function bindStripeBillingEvents() {
  $("btnOpenStripePortal")?.addEventListener("click", (ev) => openStripeCustomerPortal(ev.currentTarget));
  $("btnRefreshBillingStatus")?.addEventListener("click", async () => {
    await loadBillingStatus({ silent: false });
    showToast("最新の契約ステータスを同期しました");
  });
  $("btnDismissBillingSuccess")?.addEventListener("click", () => {
    $("billingSuccessBanner")?.classList.add("hidden");
  });
  $("btnCopyStripeWebhookUrl")?.addEventListener("click", async (ev) => {
    const btn = ev.currentTarget;
    const val = String($("stripeWebhookUrlInput")?.value || `${window.location.origin}/api/webhooks/stripe`).trim();
    await navigator.clipboard.writeText(val);
    triggerOneSecCopyCheck(btn, "Webhook URLをコピー", "✓ コピー完了");
    showToast("Stripe Webhook URLをコピーしました");
  });
  [
    "stripeProNameInput",
    "stripeProPriceInput",
    "stripeProPriceIdInput",
    "stripeProPaymentLinkInput",
    "stripeTeamNameInput",
    "stripeTeamPriceInput",
    "stripeTeamPriceIdInput",
    "stripeTeamPaymentLinkInput",
  ].forEach((id) => {
    $(id)?.addEventListener("input", () => {
      state.billingAdminDirty = true;
    });
  });
  $("btnSaveStripeAdminConfig")?.addEventListener("click", saveAdminStripeConfig);
}

let _lastSyncedWorkspaceStateKey = "";
let _lastSyncedWorkspaceStateAt = 0;

function syncWorkspaceViewState(view = "", mode = "") {
  const trialToken = typeof getActiveTrialToken === "function" ? getActiveTrialToken() : "";
  const inTrial = Boolean(state.config?.trialMode || state.config?.isTrial || trialToken);
  if (!inTrial) return;
  const cleanView = String(view || "").trim();
  const cleanMode = String(mode || "").trim();
  if (!cleanView) return;
  const stateKey = `${cleanView}|${cleanMode}`;
  const now = Date.now();
  if (stateKey === _lastSyncedWorkspaceStateKey && now - _lastSyncedWorkspaceStateAt < 600) {
    return;
  }
  _lastSyncedWorkspaceStateKey = stateKey;
  _lastSyncedWorkspaceStateAt = now;

  const headers = {
    "Content-Type": "application/json",
    "X-Owner-Token": getOwnerToken(),
  };
  if (trialToken) headers["X-Trial-Token"] = trialToken;

  fetch("/api/ui/state", {
    method: "POST",
    headers,
    body: JSON.stringify({ view: cleanView, mode: cleanMode }),
    keepalive: true,
  }).catch(() => {});
}

function formatRelativeAgoJa(rawTs) {
  if (!rawTs) return "-";
  const d = typeof rawTs === "number" ? new Date(rawTs < 1e12 ? rawTs * 1000 : rawTs) : new Date(rawTs);
  if (Number.isNaN(d.getTime())) return "-";
  const diffSec = Math.max(0, Math.floor((Date.now() - d.getTime()) / 1000));
  if (diffSec < 45) return "たった今";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}分前`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}時間前`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}日前`;
}

async function loadAdminTrialInsights({ silent = true } = {}) {
  if (state.config?.isAdmin !== true) {
    document.getElementById("admLiveMonitorRoot")?.remove();
    return null;
  }
  try {
    const res = await api("/api/admin/trial-insights");
    state.adminTrialInsights = res?.insights || res || null;
    renderAdminTrialInsightsMonitor();
    return state.adminTrialInsights;
  } catch (err) {
    renderAdminTrialInsightsMonitor();
    if (!silent) {
      showToast(err.message || "最新状況の取得に失敗しました");
    }
    return null;
  }
}

function renderAdminTrialInsightsMonitor() {
  if (state.config?.isAdmin !== true) {
    document.getElementById("admLiveMonitorRoot")?.remove();
    return;
  }
  const hostCard = $("adminTrialManagerCard");
  if (!hostCard) return;

  let root = document.getElementById("admLiveMonitorRoot");
  if (!root) {
    root = document.createElement("div");
    root.id = "admLiveMonitorRoot";
    root.className = "adm-live-panel";
    hostCard.appendChild(root);
  }

  const ins = state.adminTrialInsights || {};
  const ov = ins.overview || {};
  const perLink = Array.isArray(ins.perLink) ? ins.perLink : [];
  const featList = Array.isArray(ins.featureBreakdown) ? ins.featureBreakdown : [];
  const visitors = Array.isArray(ins.visitors) ? ins.visitors : [];

  const activeNow = Number(ov.activeNowVisitors) || 0;
  const totalClicks = Number(ov.totalUrlClicks) || 0;
  const todayClicks = Number(ov.todayUrlClicks) || 0;
  const uniqueUsers = Number(ov.uniqueVisitors) || 0;
  const todayUnique = Number(ov.todayUniqueVisitors) || 0;
  const totalGens = Number(ov.totalGenerations) || 0;
  const actUsers = Number(ov.activatedVisitors) || 0;
  const actRate =
    ov.activationRatePct !== undefined
      ? Math.round(Number(ov.activationRatePct) || 0)
      : uniqueUsers > 0
        ? Math.round((actUsers / uniqueUsers) * 100)
        : 0;

  const maxFeatCount = Math.max(1, ...featList.map((f) => Number(f.count ?? f.totalCount) || 0));

  const perLinkRowsHtml = perLink.length
    ? perLink
        .map((lk) => {
          const stBadge = lk.disabled
            ? `<span class="tag">停止中</span>`
            : lk.isExpired
              ? `<span class="tag tag-accent">期限切</span>`
              : `<span class="tag tag-jade">稼働中</span>`;
          const topFeatTxt = Array.isArray(lk.topFeatures)
            ? lk.topFeatures
                .slice(0, 3)
                .map((x) => (typeof x === "string" ? x : `${x.label || x.action || ""}${x.count ? `(${x.count})` : ""}`))
                .filter(Boolean)
                .join(" · ")
            : String(lk.topFeatures || "-");
          const costStr = lk.totalCostJpy ? `（約¥${Math.round(Number(lk.totalCostJpy) * 10) / 10}）` : "";
          return `
            <tr>
              <td>
                <div style="display:flex;align-items:center;gap:6px;">
                  ${stBadge}
                  <strong>${escapeHtml(lk.label || lk.trialId || "共通トライアル")}</strong>
                </div>
              </td>
              <td style="font-variant-numeric:tabular-nums;"><strong>${Number(lk.urlClicks || 0).toLocaleString()}</strong>回 <span class="sub-note">（今日 ${Number(lk.todayClicks || 0)}）</span></td>
              <td style="font-variant-numeric:tabular-nums;"><strong>${Number(lk.uniqueUsers || 0).toLocaleString()}</strong>人 ${
                Number(lk.activeNow) > 0
                  ? `<span class="tag tag-jade" style="font-size:10.5px;">今 ${Number(lk.activeNow)}人</span>`
                  : ""
              }</td>
              <td style="font-variant-numeric:tabular-nums;"><strong>${Number(lk.totalGenerations || 0).toLocaleString()}</strong>回 <span class="sub-note">${escapeHtml(costStr)}</span></td>
              <td class="sub-note">${escapeHtml(topFeatTxt || "-")}</td>
              <td class="sub-note">${escapeHtml(lk.lastAccessAt ? formatRelativeAgoJa(lk.lastAccessAt) : "未アクセス")}</td>
            </tr>
          `;
        })
        .join("")
    : `<tr><td colspan="6" class="sub-note" style="text-align:center;padding:12px;">まだトライアルURLへのアクセス記録はありません（URLが踏まれると即座にカウントされます）</td></tr>`;

  const featBarsHtml = featList.length
    ? featList
        .slice(0, 10)
        .map((f) => {
          const cnt = Number(f.count ?? f.totalCount) || 0;
          const uCnt = Number(f.uniqueUsers ?? f.users) || 0;
          const pct = Math.max(4, Math.min(100, Math.round((cnt / maxFeatCount) * 100)));
          const fLabel = f.label || f.name || f.action || "操作";
          return `
            <div class="adm-bar-row">
              <div class="adm-bar-top">
                <strong>${escapeHtml(fLabel)}</strong>
                <span class="sub-note" style="font-variant-numeric:tabular-nums;"><strong>${cnt}</strong>回 ／ ${uCnt}人</span>
              </div>
              <div class="adm-bar-track">
                <div class="adm-bar-fill" style="width:${pct}%"></div>
              </div>
            </div>
          `;
        })
        .join("")
    : `<div class="sub-note">機能別の操作データが蓄積されるとここに内訳が表示されます。</div>`;

  const visitorsHtml = visitors.length
    ? visitors
        .slice(0, 50)
        .map((v, idx) => {
          const anonName = v.userLabel || v.anonLabel || v.label || `User #${idx + 1}`;
          const shortHash = v.visitorHash ? String(v.visitorHash).slice(0, 6) : "";
          const dev = v.device || "Web";
          const ago = formatRelativeAgoJa(v.lastSeenAt || v.firstSeenAt);
          const actions = Array.isArray(v.recentActions) ? v.recentActions : [];
          const trailStr = actions.length
            ? actions
                .slice(0, 8)
                .map((a) => {
                  if (typeof a === "string") return a;
                  return a.detail && !String(a.label || "").includes(a.detail)
                    ? `${a.label || a.action} (${a.detail})`
                    : a.label || a.action || "";
                })
                .filter(Boolean)
                .join(" ← ")
            : "URL到達";

          return `
            <div class="adm-feed-item ${v.isOnlineNow ? "is-online" : ""}">
              <div class="adm-feed-meta">
                <div style="display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  <i class="status-dot ${v.isOnlineNow ? "on" : ""}"></i>
                  <strong>${escapeHtml(anonName)}</strong>
                  ${shortHash ? `<span class="sub-note" style="font-family:monospace;">#${escapeHtml(shortHash)}</span>` : ""}
                  <span class="tag" style="font-size:10.5px;">${escapeHtml(dev)}</span>
                  ${v.trialLabel ? `<span class="tag tag-accent" style="font-size:10.5px;">${escapeHtml(v.trialLabel)}</span>` : ""}
                </div>
                <span class="sub-note">${escapeHtml(ago)} · 到達 ${Number(v.clickCount || 1)}回 · 生成 ${Number(v.generationCount || 0)}回</span>
              </div>
              <div class="adm-feed-trail">${escapeHtml(trailStr)}</div>
            </div>
          `;
        })
        .join("")
    : `<div class="sub-note">利用者がアクセスすると、ここに「User #1 [iPhone] — オプチャ・ファネル生成 ← ポスト作成 ← URL到達」の形式でリアルタイム表示されます。</div>`;

  root.innerHTML = `
    <div class="adm-live-head">
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
        <strong style="font-size:14.5px;display:inline-flex;align-items:center;gap:6px;">
          ${ico("eye", 15)}<span>トライアル稼働・URLクリック＆行動ライブモニター</span>
        </strong>
        <span class="tag tag-jade">管理者専用・ユーザー完全非表示</span>
      </div>
      <div style="display:inline-flex;align-items:center;gap:7px;flex-wrap:wrap;">
        <button id="btnRefreshAdminTrialInsights" class="btn btn-secondary btn-sm" type="button">
          ${ico("refresh", 13)}<span>最新状況に更新</span>
        </button>
        <a href="/api/admin/trial-report" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm" style="text-decoration:none;">
          ${ico("globe", 13)}<span>別タブで専用ライブ画面を開く</span>
        </a>
      </div>
    </div>

    <div class="adm-kpi-grid">
      <div class="adm-kpi-box ${activeNow > 0 ? "is-highlight" : ""}">
        <span class="adm-kpi-label"><i class="status-dot ${activeNow > 0 ? "on" : ""}"></i>現在オンライン（15分以内）</span>
        <div class="adm-kpi-val">${activeNow.toLocaleString()}人</div>
        <span class="adm-kpi-sub">今まさに画面を開いている人数</span>
      </div>
      <div class="adm-kpi-box">
        <span class="adm-kpi-label">${ico("link", 13)}URL踏まれた回数</span>
        <div class="adm-kpi-val">${totalClicks.toLocaleString()}回</div>
        <span class="adm-kpi-sub">本日 ${todayClicks.toLocaleString()}クリック</span>
      </div>
      <div class="adm-kpi-box">
        <span class="adm-kpi-label">${ico("users", 13)}ユニーク利用人数</span>
        <div class="adm-kpi-val">${uniqueUsers.toLocaleString()}人</div>
        <span class="adm-kpi-sub">本日 ${todayUnique.toLocaleString()}人が利用</span>
      </div>
      <div class="adm-kpi-box">
        <span class="adm-kpi-label">${ico("bolt", 13)}AI生成回数（稼働率）</span>
        <div class="adm-kpi-val">${totalGens.toLocaleString()}回 <span style="font-size:14px;color:var(--gold);">(${actRate}%)</span></div>
        <span class="adm-kpi-sub">1回以上AI生成を実行: ${actUsers.toLocaleString()}人</span>
      </div>
    </div>

    <div class="adm-link-table-wrap">
      <table class="adm-link-table">
        <thead>
          <tr>
            <th>トライアルURL</th>
            <th>URLクリック数</th>
            <th>ユニーク人数</th>
            <th>AI生成回数</th>
            <th>よく使われている機能</th>
            <th>最終アクセス</th>
          </tr>
        </thead>
        <tbody>${perLinkRowsHtml}</tbody>
      </table>
    </div>

    <div class="adm-split-2">
      <div class="adm-sub-box">
        <strong style="font-size:13px;display:inline-flex;align-items:center;gap:5px;">${ico("sliders", 13)}<span>機能別の利用内訳</span></strong>
        <div class="adm-bar-list">${featBarsHtml}</div>
      </div>
      <div class="adm-sub-box">
        <strong style="font-size:13px;display:inline-flex;align-items:center;gap:5px;">${ico("history", 13)}<span>利用者別のリアルタイム行動タイムライン（最新50名）</span></strong>
        <div class="adm-feed-list">${visitorsHtml}</div>
      </div>
    </div>
  `;

  $("btnRefreshAdminTrialInsights")?.addEventListener("click", async (ev) => {
    const btn = ev.currentTarget;
    btn.disabled = true;
    await loadAdminTrialInsights({ silent: false });
    btn.disabled = false;
    showToast("ライブモニターを最新状況に更新しました");
  });
}
