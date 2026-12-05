import { APP_RELEASE } from "./release-info.mjs";

function escHtml(str = "") {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * アプリ内の「使い方」モーダルおよび初心者向けリアル画面解説PDF説明書の単一の正本データ
 * （絵文字ゼロ規則準拠）
 */
export function buildManualDocument(release = APP_RELEASE) {
  const rel = release || APP_RELEASE || {};
  const releasedJst = rel.releasedAt
    ? new Date(new Date(rel.releasedAt).getTime() + 9 * 60 * 60 * 1000).toISOString().slice(0, 16).replace("T", " ") + " JST"
    : "";

  const sections = [
    {
      id: "overview",
      icon: "",
      badge: "全体マップ",
      title: "1. 最初に覚える画面の見方（全体5タブと基本レイアウト）",
      summary: "開いた瞬間に「左に入力・右に完成原稿」が並ぶシンプル設計です。迷ったら一番左の「執筆本陣」タブを押せばいつでも最初の画面に戻れます。",
      steps: [
        "【番号1】上部5つのメインタブ：「執筆本陣（毎日の投稿・記事作成）」「1monthローンチ（30日100本企画）」「DM（相手分析＆営業文作成）」「DB（過去作・バズ骨格・Obsidianナレッジ）」「設定（キャラ・グループ・API費用）」を切り替えます。",
        "【番号2】書き手キャラクター切替：複数のXアカウント（例：メイン垢／サブ垢）をワンクリックで切り替えられます。選んだキャラの一人称・口調・NGワードが自動で適用されます。",
        "【番号3】AI接続済（API設定）ボタン：最初に1回だけGemini APIキーを登録するボタンです。緑色の丸が点灯していれば準備完了です。",
        "【番号4】4つの執筆モード切替：「ポスト」「引用RP」「バズ変換」「記事」から、今作りたい種類を選びます。",
        "【番号5】赤いメイン作成ボタン：左側にメモを書くか声で喋ったら、この赤いボタンを押すだけで右側に完成原稿が出力されます（ショートカット：Command + Enter）。",
      ],
    },
    {
      id: "setup_api",
      icon: "",
      badge: "初回1分のみ",
      title: "2. はじめて使う時の初期設定（APIキー登録と自分のキャラ設定）",
      summary: "最初に1回だけGemini APIキーを入れて保存すれば、文章作成・音声文字化・サムネイル画像生成までこれ1つで動きます。",
      steps: [
        "【番号1】画面右上の「API設定（またはAI接続済）」ボタンを押して設定ウィンドウを開きます。",
        "【番号2】「Gemini APIキー」の入力欄に、Google AI Studioで取得したキー（AIza...）を貼り付けます（キーはご自身のブラウザ内に安全に保存され、他人に使われることはありません）。",
        "【番号3】一番下の赤い「設定を保存」ボタンを押します。右上の表示が緑色の「AI接続済」に変われば設定完了です。",
        "続けて自分の口調を登録したい場合は、上部「設定」タブ →「自分のキャラ設定」を開き、名前・@ID・一人称・普段の投稿サンプル・絶対に使わないNGワードを入れて「キャラクター設定を保存」を押します。",
      ],
    },
    {
      id: "post_create",
      icon: "",
      badge: "毎日使う基本操作",
      title: "3. ポスト・スレッド作成 ＆「音声をそのまま文字化」の使い方",
      summary: "箇条書きメモや、マイクに向かって喋った言葉をそのまま文字化して、1回で複数案（または連続スレッド）を作成できます。",
      steps: [
        "【番号1】「種類」（短文ポスト／長文ポスト／スレッド／教育ポスト／特典・告知）と「作成する本数」（1本／3本／5本）を選びます。「スレッド」を選んだ時は何連投にするか（2〜15本）を指定できます。",
        "【番号2】「書きたい内容・メモ」欄に伝えたいことを書きます。キーボードで打つのが面倒な時は「音声をそのまま文字化」ボタンを押して喋り、もう一度押して止めると、話した言葉が一字一句そのまま入力欄へ文字化されます（あなたの言葉が削られずそのまま本文に活きます）。",
        "【番号3】少し辛口に刺したい時は「切り口スタンス」から「共感→逆張り」「強め逆張り」などを選びます（通常は「標準」のままでOKです）。",
        "【番号4】下の赤い「3本まとめて作成する」ボタンを押すと、リアルタイム進捗バーが伸びて数秒〜十数秒で完成案が表示されます。",
      ],
    },
    {
      id: "edit_rewrite_post",
      icon: "",
      badge: "仕上げ・部分修正・投稿",
      title: "4. 1行だけ直す「部分AI再生成」・学習メモ蓄積・誤爆防止X投稿",
      summary: "気に入らない一文だけをピンポイントで3案出し直したり、手直しルールをAIに覚えさせてから安全にXへ投稿できます。",
      steps: [
        "【番号1】右側の「1本目 / 2本目 / 3本目」タブをクリックして、一番しっくりくる案を選びます（上の「1行目の別候補」をクリックすると冒頭1行目だけワンクリックで差し替わります）。",
        "【番号2】「この一文だけもう少し強くしたい」という時は、本文中の変えたい箇所をマウスでドラッグ選択し、右下の「部分AI再生成」ボタンを押します。前後の文脈を保ったまま3案出るので、好きな案をクリックするだけでその部分だけ綺麗に差し替わります（1クリックで元にも戻せます）。",
        "【番号3】自分で文章を手直しした時は、下の緑色の「保存（学習メモ）」ボタンを押しておくと、次回からAIが同じ修正を先回りして守るようになります。",
        "【番号4】右下の赤い「確認して投稿」ボタンを押すと誤爆防止チェック画面が開きます。発信アカウントと本文を確認してOKを押すと、Xの投稿画面に文章がセットされた状態で開きます（勝手に自動送信されることはありません）。",
      ],
    },
    {
      id: "quote_rp",
      icon: "",
      badge: "URLを貼るだけ",
      title: "5. 「引用RP」作成（相手のポストURLから元本文取得→引用投稿まで直結）",
      summary: "引用したい相手のポストURLを1本貼るだけで、元本文を読み込んで価値を1段足した引用リポストを作成します。",
      steps: [
        "【番号1】左上のモード切替から「引用RP」ボタンを押します。",
        "【番号2】「どのポストに引用しますか？」欄に、XのポストURL（https://x.com/.../status/...）を貼り付けて「取得」ボタンを押します。ブラウザログイン不要で相手の本文が自動取得されます。",
        "【番号3】「引用の切り口」を選び、「自分の主張・ひとことメモ」欄に自分の考えを1〜2行入れるか「音声文字化」で喋ります（ここに入れた自分の言葉がそのまま引用文の核になります）。",
        "【番号4】下の赤い作成ボタンを押し、完成後に「確認して引用投稿」を押すと、相手のポストを引用した状態でXの投稿画面がそのまま開きます。",
      ],
    },
    {
      id: "remodel_thread",
      icon: "",
      badge: "バズ構造トレース",
      title: "6. 「バズ変換」＆「スレッド取得個数の調節」（伸びた投稿の型だけ借りる）",
      summary: "伸びているXポストやスレッドのURLを貼り、親投稿と本人リプ欄のどこまで手本にするか自分で選んで自分のネタへ変換できます。",
      steps: [
        "【番号1】モード切替の「バズ変換」を押し、真似したいポストのURLを貼って「取得」ボタンを押します。",
        "【番号2】4行以上の投稿やスレッドの場合、無関係な他人リプを自動除外して「投稿者本人のリプ欄（ツリー続き）」まで全文一覧表示されます。「何個まで使うか（親のみ / - / + / 全件）」ボタンで、何本目のリプまで参考にするか自由に調節できます。",
        "【番号3】下の「書きたい自分のネタ・文章」欄に、今回自分が発信したいテーマや主張を入力します（音声文字化も使えます）。",
        "【番号4】赤い作成ボタンを押すと、参考ポストからは「1行目の入り・改行の間合い・展開リズム」だけを借り、中身は100%あなたの言葉で新しい投稿が完成します。",
      ],
    },
    {
      id: "article_916",
      icon: "",
      badge: "長文・9:16サムネ・図解",
      title: "7. 「記事」一括作成 ＋ 9:16サムネイル・フォントデザイン指定",
      summary: "自分の生文章や.mdファイルから、長文X記事・9:16縦型サムネイル・本文図解・告知用派生ポスト3本を1回で同時制作します。",
      steps: [
        "【番号1】モード切替の「記事」を押し、「自分の生文章・元ネタ」欄に書きたい内容をそのまま入力または音声文字化します（手元の .md / .txt ファイルのドラッグ＆ドロップにも対応。あなたが書いた言葉・具体例は削られず100%記事本文に組み込まれます）。",
        "【番号2】「Xサムネイル比率」（既定はX縦型サムネに最適な「9:16 縦長」、ほかに「16:9 横長」「5:2 X記事カバー」も選択可）と、「文字フォントデザイン」（極太ゴシック／高級明朝体／手書きマーカー／丸ゴシック／筆文字／モダンサンセリフ＋自由指定）を選びます。",
        "【番号3】赤い「記事＋図解案＋派生ポスト3本を一括作成する」を押すと、Live Engineに現在の出力文字数と工程がリアルタイム表示され、記事本文と図解プロンプトが完成します。",
        "【番号4】右下に並んだサムネイル・図解カードの「画像を生成」（または右上の「全図解を生成」）を押すと、指定した9:16比率とフォントデザインで見切れのない画像が生成され、ワンクリックでPNG保存できます。",
      ],
    },
    {
      id: "vault_kb",
      icon: "",
      badge: "Obsidianナレッジ連携",
      title: "8. 「DB ＞ Obsidianナレッジ」（XのURLから実績数字ごと知識化＆型指定）",
      summary: "XのURLを貼るだけで本文と実績数字（表示数・いいね・ブクマ・保存率）を自動取得し、AI言語化下書き→確定→執筆時の型指定まで繋げられます。",
      steps: [
        "【番号1】上部「DB」タブ →「Obsidianナレッジ」を開きます。",
        "【番号2】上部のURL欄にストックしたいXのURLを貼り、「取得してAI下書き保存」を押します。ログイン不要で全文と表示数・いいね・ブクマ数を取得し、AIが「趣旨・型・移植ポイント」を下書きします。",
        "【番号3】右側の編集画面で内容を確認・手直しし、赤い「確定して有効化 (.md保存)」を押すと、Obsidianボールトの該当サブフォルダ（バズポスト／バズ記事／集客記事／販売記事／型・考え方）へ .md ファイルとして確定保存されます。",
        "【番号4】「この型を真似て書く」ボタンを押すと、そのナレッジの『型』が執筆スタジオへ自動セットされ、生成後にはどのナレッジを参照したかが画面上部にバッジ表示されます。",
      ],
    },
    {
      id: "dm_launch",
      icon: "",
      badge: "営業自動化・100本企画",
      title: "9. 「DM」直近20投稿アカウント解剖 ＆「1monthローンチ」100本設計",
      summary: "見込み客の直近20投稿から刺さる切り口と5段階DMを一括作成するCRM機能と、30日間100枠のローンチ企画機能を備えています。",
      steps: [
        "【番号1】上部「DM」タブを押し、アプローチしたい相手の「@アカウントID（またはプロフィールURL）」を入力します。",
        "【番号2】赤い「分析＆DM作成」ボタンを押すと、相手の直近最大20投稿を読み取って強み・弱み・購買トリガーを特定します。",
        "【番号3】右側のカルテに「公開リプ → 界隈案内DM → 本命提案DM → 切り返しDM → 成約クロージングDM」の5段階文面が生成されるので、コピーまたは送信確認へ進めます（上部「1monthローンチ」タブからは30日間・最大100本の投稿計画と本文も5本ずつ一括生成できます）。",
      ],
    },
    {
      id: "group_daily",
      icon: "",
      badge: "チーム共有・日次管理",
      title: "10. 招待コード参加・「参加メンバー別の1日の蓄積ボード」・料金管理",
      summary: "招待コードで参加したチームメンバー全員の「1日の蓄積」がひと目で分かり、1日ごとのAPI概算料金も管理できます。",
      steps: [
        "【番号1】上部「設定」タブ →「グループ・Muse連携」を開き、共有された「招待コード」と自分の「表示名（例：そうた）」を入れて「参加」を押します。",
        "【番号2】すぐ下の「参加メンバー別の1日の蓄積」ボードに、メンバーごとの当日蓄積数（ポスト・引用・記事・バズ骨格・学習メモ・素材・表現・DM・Muse朝昼晩）と「この日に蓄積した中身」が時刻付きで一覧表示されます。",
        "【番号3】下部の「直近14日間マトリクス」の日付をクリックすると過去日の実績へ切り替わります。また「設定」→「APIキー・ログイン・保全」からは、1日ごとのAPI使用料金グラフや期限付きお試しトライアルURLの発行も行えます。",
      ],
    },
  ];

  return {
    title: "執筆本陣 はじめての完全操作ガイド",
    version: rel.version || "1.0.0",
    buildId: rel.buildId || "",
    releasedAt: rel.releasedAt || "",
    releasedJst,
    releaseTitle: rel.title || "",
    highlights: Array.isArray(rel.highlights) ? rel.highlights : [],
    sections,
  };
}

/**
 * Google Chrome Headless で A4 カラー図解付きPDF化するための印刷用 HTML を生成する
 * screenshotsMap: { [sectionId]: "data:image/jpeg;base64,..." } （省略時はテキスト版として動作）
 */
export function renderManualPrintableHtml(release = APP_RELEASE, screenshotsMap = {}) {
  const doc = buildManualDocument(release);

  const sectionsHtml = doc.sections
    .map((sec, idx) => {
      const imgDataUrl = screenshotsMap?.[sec.id] || "";
      const subImgDataUrl = screenshotsMap?.[`${sec.id}_sub`] || "";
      const stepsHtml = sec.steps
        .map((st, sIdx) => {
          const cleaned = st.replace(/^【番号\d+】/, "");
          const hasCallout = /^【番号(\d+)】/.exec(st);
          const numBadge = hasCallout
            ? `<span class="step-num is-callout">${escHtml(hasCallout[1])}</span>`
            : `<span class="step-num">${sIdx + 1}</span>`;
          return `<div class="step-row">${numBadge}<div class="step-text">${escHtml(cleaned)}</div></div>`;
        })
        .join("");

      return `
      <section class="sec-page-card ${idx > 0 ? "page-break-before" : ""}">
        <div class="sec-head-row">
          <span class="sec-badge">${escHtml(sec.badge || `STEP ${idx + 1}`)}</span>
          <h2>${escHtml(sec.title)}</h2>
        </div>
        <p class="sec-summary">${escHtml(sec.summary)}</p>

        ${
          imgDataUrl
            ? `<div class="shot-frame">
                <div class="shot-caption-bar">実際の操作画面（赤枠と赤丸の番号の順番に押すだけで操作できます）</div>
                <img src="${imgDataUrl}" alt="${escHtml(sec.title)}" class="manual-real-shot" />
              </div>`
            : ""
        }

        ${
          subImgDataUrl
            ? `<div class="shot-frame" style="margin-top:8px;">
                <div class="shot-caption-bar">生成後のサムネイル（9:16 縦長）＆ 図解カード画面</div>
                <img src="${subImgDataUrl}" alt="${escHtml(sec.title)} 結果画面" class="manual-real-shot" />
              </div>`
            : ""
        }

        <div class="steps-box">
          <div class="steps-box-title">どのボタンを押すか（操作手順）</div>
          ${stepsHtml}
        </div>
      </section>`;
    })
    .join("");

  return `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8" />
<title>${escHtml(doc.title)} (${escHtml(doc.version)})</title>
<style>
  @page { size: A4; margin: 11mm 12mm; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body {
    margin: 0;
    font-family: "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans JP", -apple-system, sans-serif;
    color: #1c1917;
    background: #ffffff;
    font-size: 9.6pt;
    line-height: 1.55;
  }
  .cover-hero {
    background: linear-gradient(135deg, #231815 0%, #3b231d 60%, #5c281e 100%);
    color: #ffffff;
    border-radius: 12px;
    padding: 18px 20px;
    margin-bottom: 12px;
    border-bottom: 4px solid #dc2626;
  }
  .cover-kicker {
    display: inline-block;
    font-size: 8pt;
    font-weight: 800;
    letter-spacing: 0.08em;
    color: #fde68a;
    background: rgba(255, 255, 255, 0.12);
    padding: 3px 9px;
    border-radius: 999px;
    margin-bottom: 6px;
  }
  h1 {
    margin: 0 0 6px;
    font-size: 18.5pt;
    font-weight: 900;
    letter-spacing: -0.01em;
    color: #ffffff;
  }
  .cover-lead {
    margin: 0 0 10px;
    font-size: 9.5pt;
    color: #f5f5f4;
    opacity: 0.94;
  }
  .meta-row {
    display: flex;
    gap: 14px;
    flex-wrap: wrap;
    font-size: 8.2pt;
    color: #e7e5e4;
    border-top: 1px solid rgba(255, 255, 255, 0.18);
    padding-top: 8px;
  }
  .three-step-strip {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
    margin-bottom: 12px;
  }
  .ts-box {
    background: #faf7f2;
    border: 1.5px solid #e2d9c8;
    border-top: 3px solid #c43c2b;
    border-radius: 9px;
    padding: 9px 11px;
  }
  .ts-num {
    font-size: 8pt;
    font-weight: 900;
    color: #c43c2b;
    display: block;
    margin-bottom: 2px;
  }
  .ts-title {
    font-size: 9.8pt;
    font-weight: 800;
    color: #1c1917;
    margin-bottom: 2px;
  }
  .ts-desc {
    font-size: 8.2pt;
    color: #57534e;
    line-height: 1.42;
  }
  .page-break-before {
    break-before: page;
    page-break-before: always;
  }
  .sec-page-card {
    border: 1.5px solid #e2dacb;
    border-radius: 11px;
    padding: 13px 15px;
    background: #ffffff;
    margin-bottom: 10px;
  }
  .sec-head-row {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 4px;
  }
  .sec-badge {
    font-size: 7.8pt;
    font-weight: 800;
    color: #ffffff;
    background: #c43c2b;
    padding: 2px 8px;
    border-radius: 999px;
    flex-shrink: 0;
  }
  h2 {
    margin: 0;
    font-size: 12.2pt;
    font-weight: 900;
    color: #1c1917;
  }
  .sec-summary {
    margin: 3px 0 9px;
    font-size: 9pt;
    color: #44403c;
  }
  .shot-frame {
    border: 1.5px solid #d6cdc0;
    border-radius: 9px;
    overflow: hidden;
    background: #f8fafc;
    margin-bottom: 10px;
  }
  .shot-caption-bar {
    background: #292524;
    color: #fef3c7;
    font-size: 7.8pt;
    font-weight: 700;
    padding: 4px 10px;
    letter-spacing: 0.02em;
  }
  .manual-real-shot {
    display: block;
    width: 100%;
    max-height: 116mm;
    object-fit: contain;
    background: #f5f3ee;
  }
  .steps-box {
    background: #fcfaf6;
    border: 1px solid #e7dfd1;
    border-radius: 9px;
    padding: 9px 12px;
  }
  .steps-box-title {
    font-size: 8.6pt;
    font-weight: 900;
    color: #991b1b;
    margin-bottom: 6px;
    letter-spacing: 0.03em;
  }
  .step-row {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    margin-bottom: 5px;
  }
  .step-row:last-child {
    margin-bottom: 0;
  }
  .step-num {
    width: 19px;
    height: 19px;
    border-radius: 50%;
    background: #57534e;
    color: #ffffff;
    font-size: 8.2pt;
    font-weight: 900;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    margin-top: 1px;
  }
  .step-num.is-callout {
    background: #dc2626;
    box-shadow: 0 1px 3px rgba(220, 38, 38, 0.35);
  }
  .step-text {
    font-size: 9pt;
    color: #1c1917;
    line-height: 1.5;
  }
  .footer-note {
    margin-top: 10px;
    text-align: center;
    font-size: 8pt;
    color: #78716c;
  }
</style>
</head>
<body>
  <div class="cover-hero">
    <span class="cover-kicker">WRITING HONJIN — BEGINNER'S VISUAL GUIDE</span>
    <h1>${escHtml(doc.title)}（リアル画面・ボタン解説付き）</h1>
    <p class="cover-lead">今日から初めて触る方でも迷わないよう、実際の画面に「どのボタンをどの順番で押すか（赤枠・番号付き）」をすべて図解しました。</p>
    <div class="meta-row">
      <span><strong>バージョン：</strong>v${escHtml(doc.version)}</span>
      ${doc.releasedJst ? `<span><strong>最終更新：</strong>${escHtml(doc.releasedJst)}</span>` : ""}
      <span><strong>WebアプリURL：</strong>https://writing-honjin.dearestdesign02-inc.workers.dev</span>
    </div>
  </div>

  <div class="three-step-strip">
    <div class="ts-box">
      <span class="ts-num">FIRST STEP 01</span>
      <div class="ts-title">初回1分でAIキーを保存</div>
      <div class="ts-desc">右上の「API設定」からGeminiキーを1回保存するだけですぐ使えます。</div>
    </div>
    <div class="ts-box">
      <span class="ts-num">DAILY STEP 02</span>
      <div class="ts-title">左側にメモか声で入力</div>
      <div class="ts-desc">箇条書き・XのURL・音声文字化のどれでもOK。あなたの言葉がそのまま活きます。</div>
    </div>
    <div class="ts-box">
      <span class="ts-num">DAILY STEP 03</span>
      <div class="ts-title">赤い作成ボタンを押す</div>
      <div class="ts-desc">右側に完成案が出ます。部分AI再生成で微調整してXへ安全にセット！</div>
    </div>
  </div>

  ${sectionsHtml}

  <div class="footer-note">執筆本陣 公式ビジュアル操作マニュアル — チームメンバー・クライアントへの共有資料としてそのまま配布いただけます。</div>
</body>
</html>`;
}
