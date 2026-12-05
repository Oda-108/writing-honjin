#!/usr/bin/env node

import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildPublicKnowledgeView, parseKnowledgeRawFiles } from "../lib/knowledge-core.mjs";
import { APP_RELEASE } from "../lib/release-info.mjs";
import { createPublicStarterCharacters } from "../lib/store.mjs";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const KNOWLEDGE_DIR = join(ROOT, "knowledge");
const PUBLIC_DIR = join(ROOT, "public");
const OUT_FILE = join(ROOT, "cloudflare", "seed-bundle.mjs");
const STATIC_OUT_FILE = join(ROOT, "cloudflare", "static-assets.mjs");

const [
  baseRulesRaw,
  routingRaw,
  techniquesRaw,
  lexiconRaw,
  micRaw,
  templateRaw,
] = await Promise.all([
  readFile(join(KNOWLEDGE_DIR, "00_アカウント基本設計・固定ルール.md"), "utf8"),
  readFile(join(KNOWLEDGE_DIR, "01_ルーティング設定_routing.json"), "utf8"),
  readFile(join(KNOWLEDGE_DIR, "02_技法モジュール_Technique_Modules_v2.md"), "utf8"),
  readFile(join(KNOWLEDGE_DIR, "03_機能別語彙辞書_StrongWord_Lexicon_v2.md"), "utf8"),
  readFile(join(KNOWLEDGE_DIR, "04_原文精読・ミクロ分析_MIC.md"), "utf8"),
  readFile(join(KNOWLEDGE_DIR, "05_投稿作成・依頼テンプレート.md"), "utf8"),
]);

// 公開バンドル向けに個人アカウント名・URL等が含まれないようノウハウ構造のみ抽出
const kbFull = parseKnowledgeRawFiles({
  baseRulesRaw: "",
  routingRaw,
  techniquesRaw,
  lexiconRaw,
  micRaw,
  templateRaw: "",
});

for (const mod of Object.values(kbFull.techniqueModules)) {
  delete mod.body;
}
for (const cat of Object.values(kbFull.lexiconCategories)) {
  delete cat.body;
  for (const it of cat.items) {
    delete it.block;
    delete it.usage;
  }
}

const kbForWorker = {
  routing: kbFull.routing,
  techniqueModules: kbFull.techniqueModules,
  lexiconCategories: kbFull.lexiconCategories,
  micCases: kbFull.micCases,
  stats: kbFull.stats,
  publicView: buildPublicKnowledgeView(kbFull),
};

const now = "2026-11-28T00:00:00.000Z";

const publicStarterRevisions = [
  {
    id: "rev_pub_1",
    ownerToken: "public_seed",
    characterId: "",
    memoType: "執筆ルール",
    targetScope: "共通",
    title: "1行目は曖昧にせず断言から入る",
    before: "〜だと思います / 〜かもしれません",
    after: "1行目で結論または場面を短く言い切る",
    reason: "タイムラインの最初の1秒で離脱されるのを防ぐため",
    tags: ["1行目", "フック"],
    createdAt: now,
  },
  {
    id: "rev_pub_2",
    ownerToken: "public_seed",
    characterId: "",
    memoType: "NG表現",
    targetScope: "共通",
    title: "AI特有の抽象語・三連並列を避ける",
    before: "本質・設計・価値提供が重要です",
    after: "読者が実際に画面の前で手が止まっている具体的な場面や動作に言い換える",
    reason: "誰が書いたか分からないAI臭を消すため",
    tags: ["AI臭除去", "具体化"],
    createdAt: now,
  },
  {
    id: "rev_pub_3",
    ownerToken: "public_seed",
    characterId: "",
    memoType: "執筆ルール",
    targetScope: "記事",
    title: "長文記事は比喩を1つ挟んでから手順に入る",
    before: "専門用語のまま機能や手順を並べる",
    after: "日常の身近な例え話（初対面のバイトとマニュアル棚のある事務所など）で全体像を見せてから具体手順へ入る",
    reason: "初心者でも途中で離脱せず最後まで読めるようにするため",
    tags: ["記事構成", "比喩"],
    createdAt: now,
  },
  {
    id: "rev_pub_4",
    ownerToken: "public_seed",
    characterId: "",
    memoType: "執筆ルール",
    targetScope: "ポスト",
    title: "1文に強い言葉は1つまでに絞る",
    before: "圧倒的で革命的な最強ノウハウを完全公開",
    after: "強い単語の前後には普通の話し言葉を置き、全体のリアリティを保つ",
    reason: "煽り口調になると信用が落ちるため",
    tags: ["トーン", "信頼感"],
    createdAt: now,
  },
];

const publicStarterPatterns = [
  {
    id: "pat_pub_1",
    ownerToken: "public_seed",
    targetType: "post",
    firstLine: "「横の繋がり」なし / 「別垢からのいいね」なし / 「課金ブースト」なし",
    samplePost:
      "「横の繋がり」なし\n「別垢からのいいね」なし\n「課金ブースト」なし\n「特別な知名度」なし\n\nこの状態からでも、反応が取れる投稿は再現できた。\n\nやったのはセンス勝負じゃなくて、伸びた投稿の1行目と構成を分解して自分の言葉で回し続けただけ。",
    title: "「〇〇なし」の連続から結論を出す型",
    routeId: "attention",
    hookFormula: "当たり前だと思われている条件を『なし』で3〜4個連続で外す",
    rhythmRule: "冒頭3〜4行は短い『〇〇なし』を縦に並べ、1行空けて事実を1文で言い切る",
    structure: "1. 前提条件を『なし』で3〜4個並べる\n2. それでも出た結果を1行\n3. 実際にやった核心の行動1つ",
    whyItWorked: "『どうせ最初から強い人だけでしょ』という離脱を最初の3秒で止められる。",
    template:
      "「{常識の条件1}」なし\n「{常識の条件2}」なし\n「{常識の条件3}」なし\n\nこの状態でも{自分の確認済み実績・変化}。\n\nやったのは{核心の行動}だけ。",
    sourceNote: "初期ストック",
    useCount: 3,
    autoExtracted: false,
    createdAt: now,
    lastUsedAt: now,
  },
  {
    id: "pat_pub_2",
    ownerToken: "public_seed",
    targetType: "post",
    firstLine: "SNSで人生を変えるつもりが、SNSに人生を左右されてばかり。",
    samplePost:
      "SNSで人生を変えるつもりが、\n気づいたらSNSに人生を左右されてばかり。\n\n毎朝数字を見て落ち込んで、またゼロからネタを探して2時間溶ける。心当たりないですか？\n\n原因は気合い不足じゃなくて、毎回頭の中だけで書こうとしてること。型を1つ決めて溜めるだけで、この消耗は止まる。",
    title: "理想と現実の入れ替え1行目",
    routeId: "pain_scene",
    hookFormula: "1行目で『AでBを変えるつもりが、AにBを奪われてばかり』と逆転を描く",
    rhythmRule: "1〜2行目で対になる文を置き、空行のあとに日常のリアルな消耗場面を1つ挟む",
    structure: "1. 始めた目的と今の逆転状態\n2. 読者が思い当たる日常の1場面\n3. 本当の原因と抜け出す方法",
    whyItWorked: "専門用語ゼロで『自分のことだ』と手が止まる。",
    template:
      "{道具}で{理想}を手に入れるつもりが、\n気づいたら{道具}に{失っているもの}を奪われてばかり。\n\n{読者のリアルな消耗場面}。\n\n原因はシンプルで、{構造的な原因}。",
    sourceNote: "初期ストック",
    useCount: 2,
    autoExtracted: false,
    createdAt: now,
    lastUsedAt: now,
  },
  {
    id: "pat_pub_3",
    ownerToken: "public_seed",
    targetType: "post",
    firstLine: "「それもう知ってる」こう言ってる人ほど、手が止まってる。",
    samplePost:
      "「それもう知ってる」\n\nこう言ってる人ほど、いざ自分の投稿画面を開くと手が止まってる。\n\n知ってると、毎日自分の言葉で出せるはまったく別物。\n頭で覚えるのをやめて、すぐ引き出せる型として手元に置いた人から抜けていく。",
    title: "「それ知ってる」への図星カウンター",
    routeId: "consideration",
    hookFormula: "読者が心の中で言いそうなセリフを1行目のカギ括弧で先に出す",
    rhythmRule: "短いセリフ1行 → 空行 → 手が止まる具体場面 → 2行で結論",
    structure: "1. 口語セリフ『それ知ってる』\n2. 実際に手が止まっている場面\n3. 知っていると出来るの違い",
    whyItWorked: "情報収集ばかりで動けない層の図星を突いて保存される。",
    template:
      "「{読者が言いそうな言い訳}」\n\nこう言ってる人ほど、{実際に止まっている場面}で手が止まる。\n\n知ってると出来るはまったく別。\n{差がつく1ポイント}。",
    sourceNote: "初期ストック",
    useCount: 2,
    autoExtracted: false,
    createdAt: now,
    lastUsedAt: now,
  },
  {
    id: "pat_pub_4",
    ownerToken: "public_seed",
    targetType: "post",
    firstLine: "AIに1から毎回プロンプト打ってる人、正直それ労働になってる。",
    samplePost:
      "AIに1から毎回プロンプト打ってる人、正直それ労働になってる。\n\n「反応が良かった型」「避けたい表現」「手直しした履歴」を1つの場所に溜めておけば、テーマを入れるだけで自分の言葉になる。\n\n毎回プロンプトを工夫するより、AIに渡す自分の型を溜める方がずっとラク。",
    title: "当たり前作業への「それ労働になってる」断定",
    routeId: "save",
    hookFormula: "みんなが毎日やっている作業を1行目で『それ労働になってる』と言い切る",
    rhythmRule: "1行目断言 → 空行 → 自分がやっている仕組み → 1行の結論",
    structure: "1. 日常作業への違和感・労働認定\n2. 自分が回している具体的な仕組み\n3. 資産として残す結論",
    whyItWorked: "毎日時間を溶かしている発信者の実感に直撃し、ブックマークが伸びる。",
    template:
      "{みんなが毎回やっている作業}してる人、正直それ労働になってる。\n\n{溜めている資産}を1つの箱に集めておけば、{最小の操作}だけで回るようになる。\n\n{古いやり方}より、{新しいやり方}方がずっとラク。",
    sourceNote: "初期ストック",
    useCount: 4,
    autoExtracted: false,
    createdAt: now,
    lastUsedAt: now,
  },
  {
    id: "pat_pub_5",
    ownerToken: "public_seed",
    targetType: "post",
    firstLine: "本業後30分しかない人ほど、AIの入れ方で差がつく。",
    samplePost:
      "本業後30分しかない人ほど、AIの入れ方で差がつく。\n\n白紙の画面を開いて「今日なに書こう」から始めるから30分が溶ける。\n\n先に過去の伸びた型と自分の口調を置いておけば、座った瞬間に3本の下書きが出てる状態から始められる。ゼロから書かないだけで継続は一気に軽くなる。",
    title: "「本業後30分しかない人ほど〜」生活場面の切り取り",
    routeId: "desire",
    hookFormula: "時間がない読者のリアルな時間帯（本業後30分など）を1行目に置く",
    rhythmRule: "1行目25字以内で場面提示 → 時間が溶ける原因1行 → 軽くなる仕組み3行",
    structure: "1. 読者のリアルな時間制約の提示\n2. 今どこで時間が溶けているか\n3. 先回り準備でどれだけ軽くなるか",
    whyItWorked: "忙しい副業・個人事業主層が自分事として保存しやすい。",
    template:
      "{読者のリアルな時間制約}な人ほど、{テーマ}で差がつく。\n\n{毎回止まっている場面}から始めるから時間が溶ける。\n\n先に{準備しておく仕組み}を作っておけば、{軽くなった状態}から始められる。",
    sourceNote: "初期ストック",
    useCount: 2,
    autoExtracted: false,
    createdAt: now,
    lastUsedAt: now,
  },
  {
    id: "pat_pub_art_1",
    ownerToken: "public_seed",
    targetType: "article",
    firstLine: "AIで投稿を作っている人は、もう珍しくありません。",
    samplePost:
      "# ゼロから書く労働を卒業する。自分の型が溜まる発信ワークフロー\n\nAIで投稿を作っている人は、もう珍しくありません。\n\nタイムラインを見れば分かるはずです。綺麗に整った投稿が毎日流れてきて、どれも読みやすいのに、誰が書いたのか分からない。文章をAIで作れること自体には、もう差がつかなくなってきました。\n\nじゃあ、ここから差がつくのはどこか。答えはシンプルで、自分の型を覚えた仕組みに毎日の下書きを任せられるかどうかです。",
    title: "「もう珍しくありません」→ 本当に差がつく場所の定義",
    routeId: "save",
    hookFormula: "1行目で今の当たり前を静かに否定し、『じゃあどこで差がつくのか』で一気に引き込む",
    rhythmRule: "2〜3文ごとに自然な段落を作り、身近な比喩を挟んでから具体手順へ入る",
    structure:
      "1. 今の当たり前（AIで書くだけなら誰でもできる）\n2. ここから差がつく本当の分岐点\n3. 身近な比喩で仕組みの違いを伝える\n4. 今日から真似できる具体的ステップ\n5. まとめと案内",
    whyItWorked: "煽りなしで知的な納得感を作り、最後まで精読・保存される記事の勝ち骨格。",
    template:
      "# {具体的なメリットと対象が分かるタイトル}\n\n{今の当たり前}は、もう珍しくありません。\n\n{みんなが薄々感じている違和感}。\n\nじゃあ、ここから差がつくのはどこか。答えはシンプルで、{核心の結論}です。\n\n<!-- IMAGE_1 -->\n\n## いま多くの人が消耗している場所\n{具体場面}\n\n## 解決する仕組みの全体像\n<!-- IMAGE_2 -->\n{比喩と構造解説}\n\n## 今日から回す具体的な手順\n<!-- IMAGE_3 -->\n{手順}\n\n## まとめ\n{CTA}",
    sourceNote: "初期記事ストック",
    useCount: 4,
    autoExtracted: false,
    createdAt: now,
    lastUsedAt: now,
  },
  {
    id: "pat_pub_art_2",
    ownerToken: "public_seed",
    targetType: "article",
    firstLine: "いい商品を持っているのに売れない人は、説明が足りないのではなく順番が逆です。",
    samplePost:
      "# 自分のサービスを自然に選んでもらう一番シンプルな順番\n\nいい商品を持っているのに売れない人は、説明が足りないのではありません。伝える順番が逆になっています。\n\n多くの人は、機能やこだわりから話し始めます。でも読み手が最初に知りたいのは「それを使うと、自分のどの面倒が消えるのか」だけです。",
    title: "「売れないのは能力ではなく順番」現場課題からの解剖型",
    routeId: "consideration",
    hookFormula: "読者が悩んでいる原因を『能力不足ではなく順番の問題』と言い切って救いを作る",
    rhythmRule: "会話例と短い解説を交互に置き、中盤と末尾の2か所に自然な案内を置く",
    structure:
      "1. 現場でよくある失敗場面から入る\n2. 本当に詰まっていた原因の言語化（図解1）\n3. うまくいく人の具体例・言い換え比較（図解2）\n4. 自分の仕事に当てはめるチェック項目と案内",
    whyItWorked: "読者を責めずに改善点が明確になるため、相談や登録に繋がりやすい。",
    template:
      "# {読者の悩みを解くストレートなタイトル}\n\n{1行目の結論断言}\n\n{よくある失敗の具体場面}\n\n<!-- IMAGE_1 -->\n\n## 本当に詰まっていた原因\n{原因の解説}\n\n## うまくいく人の具体的なやり方\n<!-- IMAGE_2 -->\n{Before/Afterの具体例}\n\n## 今日から試す1ステップ\n{まとめとCTA}",
    sourceNote: "初期記事ストック",
    useCount: 2,
    autoExtracted: false,
    createdAt: now,
    lastUsedAt: now,
  },
];

const seedPayload = {
  knowledge: kbForWorker,
  starterCharacters: createPublicStarterCharacters(),
  starterRevisions: publicStarterRevisions,
  starterPatterns: publicStarterPatterns,
};

await mkdir(dirname(OUT_FILE), { recursive: true });
const content = `// Auto-generated by scripts/build-cloudflare-seed.mjs — DO NOT EDIT MANUALLY
// Contains ONLY clean public knowledge structures & starter templates (zero API keys, zero private Vault data)
export const SEED_BUNDLE = ${JSON.stringify(seedPayload)};
`;

await writeFile(OUT_FILE, content, "utf8");

const [indexHtmlRaw, stylesCss, appJs, pkgRaw] = await Promise.all([
  readFile(join(PUBLIC_DIR, "index.html"), "utf8"),
  readFile(join(PUBLIC_DIR, "styles.css"), "utf8"),
  readFile(join(PUBLIC_DIR, "app.js"), "utf8"),
  readFile(join(ROOT, "package.json"), "utf8"),
]);

const normalizedIndexHtml = indexHtmlRaw
  .replace(/\/styles\.css(?:\?v=[a-f0-9]+)?/g, "/styles.css")
  .replace(/\/app\.js(?:\?v=[a-f0-9]+)?/g, "/app.js");

const buildId = createHash("sha256")
  .update(normalizedIndexHtml)
  .update("\n")
  .update(stylesCss)
  .update("\n")
  .update(appJs)
  .digest("hex")
  .slice(0, 12);

const indexHtml = normalizedIndexHtml
  .replace(/\/styles\.css(?:\?v=[a-f0-9]+)?/g, `/styles.css?v=${buildId}`)
  .replace(/\/app\.js(?:\?v=[a-f0-9]+)?/g, `/app.js?v=${buildId}`);
if (indexHtml !== indexHtmlRaw) {
  await writeFile(join(PUBLIC_DIR, "index.html"), indexHtml, "utf8");
}

let pkgVersion = "1.0.0";
try {
  pkgVersion = JSON.parse(pkgRaw).version || pkgVersion;
} catch {}

const nowJstDate = new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10).replace(/-/g, ".");
const appRelease = {
  version: `${nowJstDate}-${buildId.slice(0, 6)}`,
  packageVersion: pkgVersion,
  buildId,
  releasedAt: new Date().toISOString(),
  title: APP_RELEASE?.title || "執筆本陣アップデート",
  highlights: Array.isArray(APP_RELEASE?.highlights) ? APP_RELEASE.highlights : [],
};

const releaseFileContent = `// Auto-updated by scripts/build-cloudflare-seed.mjs
export const APP_RELEASE = ${JSON.stringify(appRelease, null, 2)};
`;
await writeFile(join(ROOT, "lib", "release-info.mjs"), releaseFileContent, "utf8");

seedPayload.release = appRelease;
const contentWithRelease = `// Auto-generated by scripts/build-cloudflare-seed.mjs — DO NOT EDIT MANUALLY
// Contains ONLY clean public knowledge structures & starter templates (zero API keys, zero private Vault data)
export const SEED_BUNDLE = ${JSON.stringify(seedPayload)};
`;
await writeFile(OUT_FILE, contentWithRelease, "utf8");

const staticPayload = {
  "/index.html": { contentType: "text/html; charset=utf-8", body: indexHtml },
  "/styles.css": { contentType: "text/css; charset=utf-8", body: stylesCss },
  "/app.js": { contentType: "text/javascript; charset=utf-8", body: appJs },
};

const staticContent = `// Auto-generated by scripts/build-cloudflare-seed.mjs — DO NOT EDIT MANUALLY
export const STATIC_FILES = ${JSON.stringify(staticPayload)};
`;
await writeFile(STATIC_OUT_FILE, staticContent, "utf8");

console.log(`✅ Built ${OUT_FILE} (${Math.round(contentWithRelease.length / 1024)} KB) & ${STATIC_OUT_FILE} (${Math.round(staticContent.length / 1024)} KB) [buildId=${buildId}]`);
