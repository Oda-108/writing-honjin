#!/usr/bin/env node
/**
 * 2nd-Brain の最新正本資産を「執筆本陣」Cloudflare D1（およびローカルデータ）へ一括冪等同期するスクリプト
 *
 * 同期対象:
 * 1. 令和の織田信長 (char_72afe958) の最新プロファイル（09_統合ライティングプロファイル.md ＋ 実バズ投稿原文サンプル）
 * 2. ルパン13世 (char_lupin_013) の執筆スタイル（02_ルパン13世/01_執筆スタイル(Style_Guidelines).md）
 * 3. 09_統合ライティングプロファイル.md の「人間の修正履歴」全件 ＋「薄い表現の置き換え」辞書 → revisions（学習メモ）
 * 4. 10_令和の織田信長_統合管理.xlsx「11_実ポスト」の実投稿 → posts（過去作手本）＆ corpus_items（素材DB）
 * 5. x-article-suite 厳選130本のX記事分析カード（A001〜A162）→ corpus_items（素材DB）＆ shared_patterns（記事骨格）
 * 6. 09_統合ライティングプロファイル.md「採用するフック」→ shared_patterns（ポスト骨格）
 */

import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const APP_ROOT = resolve(SCRIPT_DIR, "..");
const VAULT_ROOT = resolve(APP_ROOT, "../../..");

const ODA_OWNER_TOKEN = process.env.HONJIN_SYNC_OWNER || "u_5f5367340fa246b2";
const ODA_CHAR_ID = process.env.HONJIN_ODA_CHAR_ID || "char_72afe958";
const LUPIN_CHAR_ID = "char_lupin_013";
const TEAM_GROUP_ID = process.env.HONJIN_SYNC_GROUP || "grp_9d8c01a3";

const PROFILE_09_PATH = join(
  VAULT_ROOT,
  "00_システム/00_UserProfile/01_織田信長/09_統合ライティングプロファイル.md"
);
const XLSX_10_PATH = join(
  VAULT_ROOT,
  "00_システム/00_UserProfile/01_織田信長/10_令和の織田信長_統合管理.xlsx"
);
const LUPIN_STYLE_PATH = join(
  VAULT_ROOT,
  "00_システム/00_UserProfile/02_ルパン13世/01_執筆スタイル(Style_Guidelines).md"
);
const CORPUS_INDEX_PATH = join(
  VAULT_ROOT,
  "00_システム/コンテンツ制作/X記事スキル群/x-article-suite/references/corpus-index.md"
);
const ARTICLES_DIR = join(
  VAULT_ROOT,
  "00_システム/コンテンツ制作/X記事スキル群/x-article-suite/references/articles"
);

function shortHash(str) {
  return createHash("sha1").update(String(str)).digest("hex").slice(0, 10);
}

function sqlStr(val) {
  return `'${String(val ?? "").replace(/'/g, "''")}'`;
}

function normalizePatternKey(str = "") {
  return String(str || "")
    .toLowerCase()
    .replace(/（.*?）|\(.*?\)/g, "")
    .replace(/[「」『』【】\[\]・→\-_\s　。、,.!?！？]/g, "")
    .slice(0, 60);
}

function stripTrailingTco(text = "") {
  return String(text || "")
    .replace(/\s*https?:\/\/t\.co\/[A-Za-z0-9]+(\s*https?:\/\/t\.co\/[A-Za-z0-9]+)*\s*$/g, "")
    .trim();
}

function excelSerialToIso(serialRaw) {
  const n = Number(serialRaw);
  if (!Number.isFinite(n) || n < 40000) return "2026-07-15T09:00:00.000Z";
  const utcDays = Math.floor(n - 25569);
  const ms = utcDays * 86400 * 1000;
  return new Date(ms).toISOString();
}

function readRealPostsFromXlsx(xlsxPath) {
  const py = `
import json, sys, zipfile, xml.etree.ElementTree as ET
with zipfile.ZipFile(sys.argv[1]) as z:
    ns = {"s": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
    shared = []
    if "xl/sharedStrings.xml" in z.namelist():
        sst = ET.fromstring(z.read("xl/sharedStrings.xml"))
        for si in sst.findall("s:si", ns):
            shared.append("".join(t.text or "" for t in si.findall(".//s:t", ns)))
    wb = ET.fromstring(z.read("xl/workbook.xml"))
    rels = ET.fromstring(z.read("xl/_rels/workbook.xml.rels"))
    rel_map = {r.attrib["Id"]: r.attrib["Target"] for r in rels}
    target_xml = "xl/worksheets/sheet12.xml"
    for sh in wb.findall(".//s:sheet", ns):
        if sh.attrib.get("name") == "11_実ポスト":
            rid = sh.attrib.get("{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id")
            if rid and rid in rel_map:
                t = rel_map[rid].lstrip("/")
                target_xml = t if t.startswith("xl/") else "xl/" + t
    sheet = ET.fromstring(z.read(target_xml))
    out = []
    for row in sheet.findall(".//s:row", ns):
        vals = {}
        for c in row.findall("s:c", ns):
            ref = "".join(ch for ch in c.attrib.get("r", "") if ch.isalpha())
            tp = c.attrib.get("t", "")
            v = c.find("s:v", ns)
            if tp == "s" and v is not None:
                vals[ref] = shared[int(v.text)]
            elif tp == "inlineStr":
                vals[ref] = "".join(x.text or "" for x in c.findall(".//s:t", ns))
            elif v is not None:
                vals[ref] = v.text or ""
        out.append(vals)
print(json.dumps(out, ensure_ascii=False))
`;
  const raw = execFileSync("python3", ["-c", py, xlsxPath], { encoding: "utf8", maxBuffer: 20 * 1024 * 1024 });
  const rows = JSON.parse(raw);
  const posts = [];
  for (const r of rows.slice(3)) {
    const kind = String(r.A || "").trim();
    if (kind !== "本投稿") continue;
    const postId = String(r.D || "").trim();
    const body = stripTrailingTco(r.F || "");
    if (!body || body.length < 18) continue;
    const url = String(r.G || "").trim();
    const impressions = Math.round(Number(r.H || 0) || 0);
    const likes = Math.round(Number(r.I || 0) || 0);
    const engagements = Math.round(Number(r.J || 0) || 0);
    const createdAt = excelSerialToIso(r.E);
    posts.push({ postId, body, url, impressions, likes, engagements, createdAt });
  }
  posts.sort((a, b) => b.impressions - a.impressions);
  return posts;
}

function parseRevisionsAndHooksFrom09(mdText) {
  const hooks = [];
  const hookSec = mdText.match(/### 採用するフック\s+([\s\S]*?)\n### /);
  if (hookSec) {
    for (const line of hookSec[1].split(/\r?\n/)) {
      const m = line.match(/^-\s+(.+)$/);
      if (m) {
        const h = m[1].replace(/`/g, "").trim();
        if (h && !h.startsWith("ADHDのフックは")) hooks.push(h);
      }
    }
  }

  const replacements = [];
  const repSec = mdText.match(/### 薄い表現の置き換え\s+([\s\S]*?)\n### /);
  if (repSec) {
    for (const line of repSec[1].split(/\r?\n/)) {
      const m = line.match(/^\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|$/);
      if (!m) continue;
      const bad = m[1].trim();
      const good = m[2].trim();
      if (bad === "薄い表現" || bad.startsWith("---")) continue;
      replacements.push({ bad, good });
    }
  }

  // セクション9「人間の修正履歴」以降の ### 見出しブロックを全件抽出
  const sec9Idx = mdText.indexOf("## 9. 人間の修正履歴");
  const revSource = sec9Idx >= 0 ? mdText.slice(sec9Idx) : "";
  const blocks = revSource.split(/\n(?=###\s+\d{4}-\d{2}-\d{2}\s*\/)/g);
  const revisions = [];

  for (const blk of blocks) {
    const headMatch = blk.match(/^###\s+(\d{4}-\d{2}-\d{2})\s*\/\s*([^/\n]+?)\s*\/\s*([^\n]+)/);
    if (!headMatch) continue;
    const dateStr = headMatch[1].trim();
    const rawCat = headMatch[3].trim();

    const extractField = (labels) => {
      for (const lb of labels) {
        const re = new RegExp(`\\*\\*${lb}\\*\\*:\\s*([^\\n]+(?:\\n(?!\\*\\*|###|##)[^\\n]+)*)`);
        const m = blk.match(re);
        if (m) return m[1].trim();
      }
      return "";
    };

    let before = extractField(["修正前"]);
    let after = extractField(["修正後", "修正後の方針", "本人の明示指示", "本人の指定", "本人の追加指示", "確定した範囲", "確認できる方向性"]);
    const mix = extractField(["修正前→修正後", "修正前→修正後の方針", "表現の修正前→修正後", "見出しの修正前→修正後"]);
    if (!after && mix) {
      const parts = mix.split("→");
      if (parts.length >= 2) {
        if (!before) before = parts[0].trim();
        after = parts.slice(1).join("→").trim();
      } else {
        after = mix;
      }
    }
    const fixedPoint = extractField(["直された点", "本人の修正", "適用方法", "反映先"]);
    if (!after && fixedPoint) after = fixedPoint;
    if (!after) continue;

    // タグ抽出（URLや個人情報を含まないよう保護）
    const tagMatch = blk.match(/タグ:\s*([^\n]+)/);
    const tags = tagMatch
      ? tagMatch[1]
          .split(/[\/／,、]/)
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

    // プライベートな招待URLが含まれる場合はURL文字列を伏せて構造ルールのみ残す
    const cleanUrlNoise = (s) => String(s || "").replace(/https?:\/\/line\.me\/[^\s)]+/g, "[指定オープンチャットURL]").trim();
    before = cleanUrlNoise(before);
    after = cleanUrlNoise(after);
    const reasonClean = cleanUrlNoise(fixedPoint.replace(/\s*タグ:\s*[^\n]+$/, "").trim());

    let targetScope = "共通";
    if (/記事|サムネイル|note/i.test(rawCat)) targetScope = "記事";
    else if (/引用/i.test(rawCat)) targetScope = "引用リポスト";
    else if (/リプ|Oda Reply/i.test(rawCat)) targetScope = "リプ";
    else if (/ポスト|スレッド|フック|通知オン/i.test(rawCat)) targetScope = "ポスト";

    revisions.push({
      id: `rev_09_${shortHash(`${dateStr}:${rawCat}`)}`,
      dateStr,
      title: rawCat,
      targetScope,
      memoType: before ? "修正履歴" : "執筆ルール",
      before,
      after,
      reason: reasonClean,
      tags,
    });
  }

  return { hooks, replacements, revisions };
}

function parseCuratedArticles(indexPath, articlesDir) {
  const indexMd = readFileSync(indexPath, "utf8");
  const metaMap = new Map();
  for (const line of indexMd.split(/\r?\n/)) {
    const m = line.match(/^\|\s*\[(A\d+)\]\([^)]+\)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|$/);
    if (!m) continue;
    metaMap.set(m[1].trim(), {
      code: m[1].trim(),
      title: m[2].trim(),
      need: m[3].trim(),
      feature: m[4].trim(),
    });
  }

  const files = readdirSync(articlesDir).filter((f) => /^A\d+\.md$/.test(f)).sort();
  const items = [];

  for (const file of files) {
    const code = file.replace(/\.md$/, "");
    if (code === "A056") continue; // 収集台帳は除外
    const raw = readFileSync(join(articlesDir, file), "utf8");
    const meta = metaMap.get(code) || { code, title: code, need: "SNS集客・事業", feature: "記事構成" };
    if (/重複資料|重複候補|収集台帳/.test(meta.feature)) continue;

    const extractBulletLines = (secTitle) => {
      const idx = raw.indexOf(`## ${secTitle}`);
      if (idx < 0) return { desc: "", quotes: [] };
      const rest = raw.slice(idx + (`## ${secTitle}`).length);
      const nextSec = rest.search(/\n##\s+/);
      const block = nextSec >= 0 ? rest.slice(0, nextSec) : rest;
      const lines = block.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const quotes = [];
      const descLines = [];
      for (const l of lines) {
        const qm = l.match(/^-\s*\[L\d+\]\([^)]+\):\s*(.+)$/);
        if (qm) {
          quotes.push(qm[1].replace(/\*\*/g, "").trim());
        } else if (!l.startsWith("###") && !l.startsWith("以下は") && !l.startsWith("非空行の")) {
          descLines.push(l);
        }
      }
      return { desc: descLines.slice(0, 3).join(" "), quotes };
    };

    const secTop = extractBulletLines("タイトルと最初の3行");
    const secBody = extractBulletLines("本文の構造と合理的な説明");
    const secEmo = extractBulletLines("感情が動くポイントと心理的な働きかけ");
    const secCta = extractBulletLines("CTAとCTAまでの接続");

    const sampleQuotes = [...secTop.quotes.slice(0, 3), ...secBody.quotes.slice(0, 2)].filter(Boolean);
    const originalText = [
      `【タイトル】${meta.title}`,
      ...(sampleQuotes.length ? ["", ...sampleQuotes] : []),
    ].join("\n\n");

    let funnelFit = "education";
    if (/集客|販売|受注|価格|売れた|ローンチ|商談/.test(`${meta.need} ${meta.title}`)) {
      funnelFit = "conversion";
    } else if (/信頼|比較|経営|判断|本人らしさ/.test(`${meta.need} ${meta.feature}`)) {
      funnelFit = "trust";
    } else if (/初心者|始め方|ニュース|アニメ|ゲーム/.test(`${meta.need} ${meta.feature}`)) {
      funnelFit = "awareness";
    }

    items.push({
      code,
      title: meta.title,
      need: meta.need,
      feature: meta.feature,
      funnelFit,
      originalText,
      firstThreeDesc: secTop.desc,
      structureDesc: secBody.desc,
      emotionDesc: secEmo.desc,
      ctaDesc: secCta.desc,
      leadQuote: secTop.quotes[0] || meta.title,
    });
  }
  return items;
}

function main() {
  console.log("📖 2nd-Brain 正本ファイルを解析中...");
  const md09 = readFileSync(PROFILE_09_PATH, "utf8");
  const lupinMd = readFileSync(LUPIN_STYLE_PATH, "utf8");
  const realPosts = readRealPostsFromXlsx(XLSX_10_PATH);
  const { hooks, replacements, revisions } = parseRevisionsAndHooksFrom09(md09);
  const curatedArticles = parseCuratedArticles(CORPUS_INDEX_PATH, ARTICLES_DIR);

  console.log(
    `  ✓ 実ポスト: ${realPosts.length}件 / 09修正履歴: ${revisions.length}件 / 置き換え辞書: ${replacements.length}組 / 採用フック: ${hooks.length}件 / 厳選記事カード: ${curatedArticles.length}件`
  );

  const now = new Date().toISOString();
  const topSamplePosts = realPosts
    .filter((p) => p.body.length >= 45 && p.body.length <= 260)
    .slice(0, 4)
    .map((p) => p.body);

  // 1. 令和の織田信長 最新正本キャラクター
  const odaChar = {
    id: ODA_CHAR_ID,
    ownerToken: ODA_OWNER_TOKEN,
    name: "令和の織田信長",
    handle: "@oda_nobunaga10",
    firstPerson: "俺",
    tone: [
      "「令和の織田信長」はブランド名であり、歴史上の武将を演じるキャラではない（天下統一・家臣・軍勢・戦国・打首・拙者・ござる・お前さんは使わない）。",
      "一人称は「俺」が基本。結論を最初に短く言い切り、その後に読者が見たことのある具体場面・実際の動作・数字・短い比喩を置く。",
      "全文を無難なです・ます調で均さず、断言・会話調・フラットな説明を自然に混ぜる。驚きやツッコミの「w」「ww」は必要な箇所だけ使う（毎段落には置かない）。",
      "短いリプでは読点「、」と末尾の句点「。」を使わず、普通の現代語（〜っすね、〜ですねー）を土台に、一部のみ文末へ「ですな」「よきですな」等を薄く混ぜる。",
    ].join("\n"),
    ideology: [
      "AI・X・マーケ・事業を評論せず、自分で触って試した一次情報と判断だけを語る。",
      "AIの性能自慢から入らず、「読者の一日のどこが軽くなるか（本業後30分、相談前の説明し直し、固定ポストの離脱、レビュー待ち、迷い直し）」から入る。",
      "AIを小銭稼ぎで終わらせず、高単価商品・顧客の深い悩み・事業の売上とLTVへ接続する。",
      "伸びた投稿も失敗も、次に戻れる場所（Loop・型・判断基準）として残す。",
    ].join("\n"),
    verifiedFacts: [
      "・𝕏運用：1年で累計1,597万インプ／最初の3ヶ月で208万インプ／2ヶ月でフォロワー1,500人（𝕏独学1ヶ月6,000人超集客）／フォロワー7,700人超",
      "・事業実績：最高月3,000万／営業成約率38%超／X顧問コンサルティング・AIライティングスクール運営",
      "※ファイルや入力で確認できない数字・架空の体験談・第三者実績の本人転用・未指定の料金や成果保証は一切捏造しないこと。",
    ].join("\n"),
    ngWords:
      "ではなく、まず、、次の一手、設計、本質、有益です、AIがすごい、とにかく頑張る、行動すれば変わる、誰でもできます、〜かもしれません（1行目の曖昧表現）、——（全角ダッシュ）、天下統一、家臣、軍勢、打首、拙者、ござる、お前さん",
    fixedRules: [
      "・公開文で「ではなく」を使わない（Bを直接言い切るか、文を分ける）。段落の入りに定型的な「まず、」を置かない。",
      "・「残す」「戻す」「拾う」「回す」「つなぐ」は抽象のまま置かず、「何をメモする」「何を確認する」「どの一文を直す」まで実際の動作を書く。",
      "・AI構文の三連並列、体言止めの縦積み、番号付きチェックリスト化を避け、一続きの自然な日本語の呼吸で読ませる。",
      "・リンクを置く場合はMarkdown埋め込みにせず「説明文 URL」と同じ行に併記する。",
      "・X記事では市場の大きさと具体性を最重視し、タイトルは3案比較できるようにし、中盤と末尾に目的と一致する自然なCTAを置く。",
      "・プラットフォーム表記は「𝕏」。本筋に効かない経歴のまとめ説明は削り、主張の裏付けになる1場面だけを出す。",
    ].join("\n"),
    sampleWriting: topSamplePosts.join("\n\n---\n\n"),
    imageStyleRule:
      "手書きノートまとめ（グラレコ風／白罫線ノートまたは明るいStone編集デザイン・手書き風マーカー・フロー図・赤チェック）。黒背景やネオンの汎用AI図解は避け、表紙と本文画像の画風を統一する。不要な章番号や仮の【図：〜】文字は残さない。",
    dmOfferGoal:
      "𝕏顧問の個別相談（DM）、AIライティング・クライアントワーク領域のオープンチャット／無料note配布への自然な接続、同領域で発信する仲間・界隈への引き込み。煽りや押し売りはせず、相手の直近投稿の具体テーマとボトルネックから対等に対話を開く。",
    createdAt: "2026-11-29T08:41:52.293Z",
    updatedAt: now,
  };

  // 2. ルパン13世 キャラクター（02_ルパン13世）
  const lupinChar = {
    id: LUPIN_CHAR_ID,
    ownerToken: ODA_OWNER_TOKEN,
    name: "ルパン13世",
    handle: "@lupin_013",
    firstPerson: "俺",
    tone: [
      "カジュアルで情熱的、関西弁風の親しみやすい兄貴分メンターの声色に現実的な厳しさを混ぜる。",
      "一人称は「俺」、呼びかけは「〜よ」（例：「占い師よ」）。基本語尾は「〜ぜ」「〜だ」、否定・指摘は「〜なぁい」、行動喚起は「今日から〜してみなぁ」、締めは「誰でも取れるぜ」。",
      "厳しい現実を具体数字で突きつけつつ、必ず「今日からできる具体行動＋希望」で締める。",
    ].join("\n"),
    ideology:
      "占い師や個人事業主に対し、インプやフォロワー数の幻想を剥がし、リーチ率（2〜3割）と教育投稿・リスト獲得の現実的な数字から逆算して勝たせる兄貴分メンター。",
    verifiedFacts:
      "・フォロワー1,000人いても実際にポストが届くのは2〜3割（200〜300人）というアルゴリズム前提\n・毎日教育投稿5本→1週間で100リスト獲得の実践指導（※未確認の個人実績は捏造しない）",
    ngWords: "頑張れば大丈夫、〜ですよね、〜ましょう、たぶん、〜かも、希望のない批判だけの締め",
    fixedRules: [
      "・構成黄金パターン：①ターゲットの甘い考えを「」で引用 → ②「〜と思ってる〇〇よ、その考えが甘いぜ。」→ ③具体数字で厳しい現実（届いてなぁい）→ ④「今日から〜してみなぁ」→ ⑤「誰でも取れるぜ」で締める。",
      "・1文1行多めの短文改行リズムで単投稿として完結させる。",
    ].join("\n"),
    sampleWriting: [
      "「フォロワー増えてるし、そのうちリストも取れるだろ」",
      "って思ってる占い師よ、その考えが甘いぜ。",
      "",
      "フォロワーの2〜3割にしかポスト届いてなぁい。",
      "1000人いても見てるのは200〜300人。",
      "しかもXの都合でいつでも減る。",
      "",
      "今日から毎日教育投稿5本してみなぁ。",
      "1週間で100リスト、誰でも取れるぜ。",
    ].join("\n"),
    imageStyleRule: "シンプルで視認性の高い黒×ゴールド×赤アクセントの図解カード。数字の対比を一目で読めるレイアウト。",
    dmOfferGoal: "占い師・個人事業主向けの集客導線診断・リスト獲得の個別アドバイス案内",
    createdAt: now,
    updatedAt: now,
  };

  const sqlStatements = [];

  // Characters Upsert
  for (const ch of [odaChar, lupinChar]) {
    sqlStatements.push(
      `INSERT INTO characters (id, owner_token, data_json, updated_at) VALUES (${sqlStr(ch.id)}, ${sqlStr(ch.ownerToken)}, ${sqlStr(JSON.stringify(ch))}, ${sqlStr(now)})
       ON CONFLICT(id) DO UPDATE SET data_json = excluded.data_json, updated_at = excluded.updated_at;`
    );
  }

  // Revisions Upsert（09人間の修正履歴 ＋ 薄い表現の置き換え集約）
  const replacementSummary = {
    id: "rev_09_thin_words_dict",
    ownerToken: ODA_OWNER_TOKEN,
    groupId: TEAM_GROUP_ID,
    characterId: ODA_CHAR_ID,
    memoType: "言い換え辞書",
    targetScope: "共通",
    title: "薄いAI表現→織田の具体表現 置き換え辞書（09正本）",
    before: replacements.slice(0, 12).map((r) => `「${r.bad}」`).join(" / "),
    after: replacements.slice(0, 14).map((r) => `${r.bad} → ${r.good}`).join("\n"),
    reason: "抽象的な便利語・精神論を避け、止まる一工程や確認往復が減る具体表現へ変換する（09_統合ライティングプロファイル正本）",
    tags: ["日本語の自然さ", "抽象表現", "言い換え辞書"],
    createdAt: "2026-08-19T09:00:00.000Z",
    updatedAt: now,
  };

  const allRevsToSync = [
    replacementSummary,
    ...revisions.map((r) => ({
      id: r.id,
      ownerToken: ODA_OWNER_TOKEN,
      groupId: TEAM_GROUP_ID,
      characterId: ODA_CHAR_ID,
      memoType: r.memoType,
      targetScope: r.targetScope,
      title: r.title,
      before: r.before,
      after: r.after,
      reason: r.reason,
      tags: r.tags,
      createdAt: `${r.dateStr}T09:00:00.000Z`,
      updatedAt: now,
    })),
  ];

  for (const rev of allRevsToSync) {
    sqlStatements.push(
      `INSERT INTO revisions (id, owner_token, group_id, character_id, data_json, created_at)
       VALUES (${sqlStr(rev.id)}, ${sqlStr(rev.ownerToken)}, ${sqlStr(rev.groupId)}, ${sqlStr(rev.characterId)}, ${sqlStr(JSON.stringify(rev))}, ${sqlStr(rev.createdAt)})
       ON CONFLICT(id) DO UPDATE SET group_id = excluded.group_id, character_id = excluded.character_id, data_json = excluded.data_json;`
    );
  }

  // Posts Upsert（実ポスト上位80件を手本ストックへ投入）
  const topPostsForStock = realPosts.slice(0, 80);
  for (const p of topPostsForStock) {
    const pid = `post_oda_${p.postId || shortHash(p.body)}`;
    const isLong = p.body.length >= 160;
    const postObj = {
      id: pid,
      ownerToken: ODA_OWNER_TOKEN,
      characterId: ODA_CHAR_ID,
      mediaType: "post",
      subType: isLong ? "長文ポスト" : "短文ポスト",
      category: isLong ? "長文ポスト" : "短文ポスト",
      outcome: p.impressions >= 1000 ? "buzz" : "normal",
      impressions: p.impressions,
      likes: p.likes,
      engagements: p.engagements,
      sourceUrl: p.url,
      content: p.body,
      memo: `実ポスト実績: ${p.impressions.toLocaleString()} imp / いいね ${p.likes} / エンゲージ ${p.engagements}`,
      createdAt: p.createdAt,
      updatedAt: now,
    };
    sqlStatements.push(
      `INSERT INTO posts (id, owner_token, character_id, data_json, created_at)
       VALUES (${sqlStr(pid)}, ${sqlStr(ODA_OWNER_TOKEN)}, ${sqlStr(ODA_CHAR_ID)}, ${sqlStr(JSON.stringify(postObj))}, ${sqlStr(p.createdAt)})
       ON CONFLICT(id) DO UPDATE SET data_json = excluded.data_json;`
    );
  }

  // Corpus Items Upsert（厳選130記事カード ＋ 実バズ投稿上位60件）
  for (const art of curatedArticles) {
    const cid = `corp_2b_${art.code}`;
    const item = {
      id: cid,
      ownerToken: ODA_OWNER_TOKEN,
      groupId: TEAM_GROUP_ID,
      contentType: "article",
      funnelFit: art.funnelFit,
      title: `[${art.code}] ${art.title}`,
      originalText: art.originalText,
      sourceHandle: "",
      sourceUrl: "",
      tags: ["厳選X記事130選", art.need, art.feature].filter(Boolean),
      metrics: { impressions: 0, likes: 0, bookmarks: 0 },
      analysis: {
        whatWorked: art.firstThreeDesc || `需要「${art.need}」に対して「${art.feature}」で切り込む構成`,
        buzzFactor: art.emotionDesc || art.structureDesc || "",
        growthPoint: [art.structureDesc, art.ctaDesc ? `CTA接続: ${art.ctaDesc}` : ""].filter(Boolean).join(" ／ "),
        hookPattern: art.feature,
      },
      derivatives: [],
      useCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    const searchText = [
      item.title,
      item.originalText,
      item.analysis.whatWorked,
      item.analysis.buzzFactor,
      item.analysis.growthPoint,
      item.tags.join(" "),
    ]
      .join(" ")
      .toLowerCase()
      .slice(0, 4000);

    sqlStatements.push(
      `INSERT INTO corpus_items (id, owner_token, group_id, content_type, funnel_fit, title, search_text, data_json, use_count, updated_at)
       VALUES (${sqlStr(cid)}, ${sqlStr(ODA_OWNER_TOKEN)}, ${sqlStr(TEAM_GROUP_ID)}, 'article', ${sqlStr(art.funnelFit)}, ${sqlStr(item.title)}, ${sqlStr(searchText)}, ${sqlStr(JSON.stringify(item))}, 0, ${sqlStr(now)})
       ON CONFLICT(id) DO UPDATE SET group_id = excluded.group_id, funnel_fit = excluded.funnel_fit, title = excluded.title, search_text = excluded.search_text, data_json = excluded.data_json, updated_at = excluded.updated_at;`
    );
  }

  for (const p of realPosts.slice(0, 60)) {
    const cid = `corp_oda_${p.postId || shortHash(p.body)}`;
    const cType = p.body.length >= 160 ? "long" : "short";
    const firstLine = p.body.split(/\r?\n/).find((l) => l.trim()) || p.body.slice(0, 48);
    const item = {
      id: cid,
      ownerToken: ODA_OWNER_TOKEN,
      groupId: TEAM_GROUP_ID,
      contentType: cType,
      funnelFit: /相談|note|オプチャ|企画|配布/.test(p.body) ? "conversion" : p.body.length >= 140 ? "education" : "awareness",
      title: firstLine.slice(0, 64),
      originalText: p.body,
      sourceHandle: "@oda_nobunaga10",
      sourceUrl: p.url,
      tags: ["織田実ポスト", p.impressions >= 1500 ? "高反応実績" : "実運用原文"],
      metrics: { impressions: p.impressions, likes: p.likes, engagements: p.engagements },
      analysis: {
        whatWorked: `本人実投稿（${p.impressions.toLocaleString()} imp / エンゲージ ${p.engagements}）の生きた口調・改行リズム`,
        buzzFactor: "1行目の具体的な切り口と本人らしい自然な断言・会話感のバランス",
        growthPoint: "抽象論に逃げず実際の場面・体験・判断で言い切る構成",
        hookPattern: firstLine.slice(0, 40),
      },
      derivatives: [],
      useCount: 0,
      createdAt: p.createdAt,
      updatedAt: now,
    };
    const searchText = `${item.title} ${item.originalText} 織田実ポスト`.toLowerCase().slice(0, 3000);
    sqlStatements.push(
      `INSERT INTO corpus_items (id, owner_token, group_id, content_type, funnel_fit, title, search_text, data_json, use_count, updated_at)
       VALUES (${sqlStr(cid)}, ${sqlStr(ODA_OWNER_TOKEN)}, ${sqlStr(TEAM_GROUP_ID)}, ${sqlStr(cType)}, ${sqlStr(item.funnelFit)}, ${sqlStr(item.title)}, ${sqlStr(searchText)}, ${sqlStr(JSON.stringify(item))}, 0, ${sqlStr(now)})
       ON CONFLICT(id) DO UPDATE SET group_id = excluded.group_id, data_json = excluded.data_json, updated_at = excluded.updated_at;`
    );
  }

  // Shared Patterns Upsert（09採用フック ＋ 代表X記事骨格20選）
  for (const h of hooks.slice(0, 32)) {
    const pid = `pat_09hook_${shortHash(h)}`;
    const pat = {
      id: pid,
      ownerToken: ODA_OWNER_TOKEN,
      groupId: TEAM_GROUP_ID,
      targetType: "post",
      firstLine: h,
      samplePost: h,
      title: h.slice(0, 24),
      routeId: "pain_scene",
      hookFormula: "読者が止まる日常・実務の一工程から直接言い切る（09正本採用フック）",
      rhythmRule: "1行目断言 → 具体場面・動作 → 短い判断で締める",
      structure: "1. 止まりどころの断言 / 2. 具体的な場面・往復の描写 / 3. 先に渡す一工程の提示",
      whyItWorked: "AIの性能自慢ではなく読者の一日が軽くなる箇所を直接刺しているため",
      template: h,
      sourceHandle: "@oda_nobunaga10",
      sourceNote: "09正本・採用フック",
      pinnedTop: false,
      useCount: 1,
      autoExtracted: false,
      createdAt: now,
      lastUsedAt: now,
    };
    sqlStatements.push(
      `INSERT INTO shared_patterns (id, owner_token, group_id, target_type, first_line_key, data_json, use_count, last_used_at)
       VALUES (${sqlStr(pid)}, ${sqlStr(ODA_OWNER_TOKEN)}, ${sqlStr(TEAM_GROUP_ID)}, 'post', ${sqlStr(normalizePatternKey(h))}, ${sqlStr(JSON.stringify(pat))}, 1, ${sqlStr(now)})
       ON CONFLICT(id) DO UPDATE SET group_id = excluded.group_id, data_json = excluded.data_json, last_used_at = excluded.last_used_at;`
    );
  }

  for (const art of curatedArticles.slice(0, 24)) {
    const pid = `pat_xart_${art.code}`;
    const pat = {
      id: pid,
      ownerToken: ODA_OWNER_TOKEN,
      groupId: TEAM_GROUP_ID,
      targetType: "article",
      firstLine: art.title,
      samplePost: art.originalText,
      title: `[${art.feature}] ${art.title.slice(0, 18)}`,
      routeId: "save",
      hookFormula: art.firstThreeDesc || `${art.need} × ${art.feature}`,
      rhythmRule: "2〜4文の自然な段落運びとH2/H3階層で読ませるX記事構成",
      structure: art.structureDesc || `${art.feature} → 具体例・心理 → CTA接続`,
      whyItWorked: art.emotionDesc || `${art.need}の読者需要に具体例で応える構成`,
      template: `【構成型：${art.feature}（需要：${art.need}）】\n導入の方向性：${art.firstThreeDesc}\n本文展開：${art.structureDesc}\nCTA接続：${art.ctaDesc}`,
      sourceHandle: "",
      sourceNote: `厳選記事型 ${art.code}`,
      pinnedTop: false,
      useCount: 1,
      autoExtracted: false,
      createdAt: now,
      lastUsedAt: now,
    };
    sqlStatements.push(
      `INSERT INTO shared_patterns (id, owner_token, group_id, target_type, first_line_key, data_json, use_count, last_used_at)
       VALUES (${sqlStr(pid)}, ${sqlStr(ODA_OWNER_TOKEN)}, ${sqlStr(TEAM_GROUP_ID)}, 'article', ${sqlStr(normalizePatternKey(art.title))}, ${sqlStr(JSON.stringify(pat))}, 1, ${sqlStr(now)})
       ON CONFLICT(id) DO UPDATE SET group_id = excluded.group_id, data_json = excluded.data_json, last_used_at = excluded.last_used_at;`
    );
  }

  console.log(`🚀 合計 ${sqlStatements.length} 件のD1 Upsert SQLを生成しました。バッチ投入を開始します...`);

  const tmpDir = mkdtempSync(join(tmpdir(), "honjin-2b-sync-"));
  try {
    const CHUNK_SIZE = 45;
    for (let i = 0; i < sqlStatements.length; i += CHUNK_SIZE) {
      const slice = sqlStatements.slice(i, i + CHUNK_SIZE);
      const sqlFile = join(tmpDir, `batch_${Math.floor(i / CHUNK_SIZE)}.sql`);
      writeFileSync(sqlFile, slice.join("\n") + "\n", "utf8");
      process.stdout.write(
        `  → バッチ ${Math.floor(i / CHUNK_SIZE) + 1}/${Math.ceil(sqlStatements.length / CHUNK_SIZE)} (${slice.length}件)... `
      );
      execFileSync(
        "npx",
        ["--yes", "wrangler", "d1", "execute", "writing-honjin-db", "--remote", "--file", sqlFile],
        { cwd: APP_ROOT, stdio: "pipe" }
      );
      console.log("完了");
    }
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }

  console.log("✅ 2nd-Brain 正本データの Cloudflare D1 一括同期が完了しました！");
}

main();
