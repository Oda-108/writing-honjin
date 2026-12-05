import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";

/**
 * 2nd-Brain 内の既存資産（09_統合ライティングプロファイル.md の全修正履歴・採用ルール・言い換え、
 * および 04_アウトプット/ 配下の実𝕏記事・引用リポスト・Xポスト）を読み込んで初期収録データを生成する。
 */
export async function loadVaultAssets(toolRootDir) {
  const vaultRoot = resolve(toolRootDir, "../../..");
  const revisions = [];
  const posts = [];

  // 1. 09_統合ライティングプロファイル.md から修正履歴・採用ルール・表現置換を全件抽出
  const odaProfilePath = join(
    vaultRoot,
    "00_システム/00_UserProfile/01_織田信長/09_統合ライティングプロファイル.md"
  );
  if (existsSync(odaProfilePath)) {
    const raw = await readFile(odaProfilePath, "utf8");

    // (a) ### YYYY-MM-DD / ... の全修正ログを抽出
    const headingRegex = /^###\s+(\d{4}-\d{2}-\d{2})\s*\/\s*([^/\n]+?)\s*\/\s*(.+)$/gm;
    const matches = [...raw.matchAll(headingRegex)];
    for (let i = 0; i < matches.length; i += 1) {
      const m = matches[i];
      const dateStr = m[1].trim();
      const categoryLabel = m[3].trim();
      const start = m.index + m[0].length;
      const end = i + 1 < matches.length ? matches[i + 1].index : raw.length;
      const block = raw.slice(start, end).split(/\n##\s+/)[0].trim();

      const beforeMatch =
        /\*\*修正前\*\*:\s*(.+)/m.exec(block) ||
        /\*\*(?:表現|見出し|CTA)の修正前→修正後\*\*:\s*(.+?)→/m.exec(block) ||
        /\*\*修正前→修正後(?:の方針)?\*\*:\s*(.+?)→/m.exec(block);
      const afterMatch =
        /\*\*修正後(?:の方針)?\*\*:\s*(.+)/m.exec(block) ||
        /\*\*修正前→修正後(?:の方針)?\*\*:\s*.+?→(.+)/m.exec(block) ||
        /\*\*(?:本人の明示指示|本人の指定|確定した範囲|確認できる方向性)\*\*:\s*(.+)/m.exec(block);
      const pointMatch = /\*\*直された点\*\*:\s*(.+)/m.exec(block);

      const before = cleanInline(beforeMatch ? beforeMatch[1] : "");
      const after = cleanInline(afterMatch ? afterMatch[1] : block.split("\n")[0] || "");
      const reason = cleanInline(pointMatch ? pointMatch[1] : "");

      if (after) {
        revisions.push({
          id: `vault_rev_${i + 1}`,
          characterId: "char_oda",
          memoType: before ? "修正履歴" : "執筆ルール",
          targetScope: guessScope(categoryLabel + " " + reason),
          title: `${categoryLabel}（${dateStr}）`,
          before,
          after,
          reason: reason.replace(/タグ:\s*.+$/, "").trim(),
          tags: extractTags(reason, categoryLabel),
          createdAt: `${dateStr}T09:00:00.000Z`,
        });
      }
    }

    // (b) 「現在の採用ルール」テーブルの主要ルールも学習メモとして収録
    const ruleTableMatch = /## 現在の採用ルール[\s\S]*?\|---\|---\|---\|\n([\s\S]*?)\n\n## /m.exec(raw);
    if (ruleTableMatch) {
      const rows = ruleTableMatch[1]
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l.startsWith("|"));
      rows.forEach((row, idx) => {
        const cols = row
          .split("|")
          .map((c) => c.trim())
          .filter(Boolean);
        if (cols.length >= 3) {
          revisions.push({
            id: `vault_rule_${idx + 1}`,
            characterId: "char_oda",
            memoType: "採用ルール",
            targetScope: guessScope(cols[0] + " " + cols[2]),
            title: cols[0],
            before: "",
            after: cleanInline(cols[1]),
            reason: cleanInline(cols[2]),
            tags: [cols[0]],
            createdAt: "2026-08-19T09:00:00.000Z",
          });
        }
      });
    }

    // (c) 「薄い表現の置き換え」テーブルも収録
    const replaceTableMatch = /### 薄い表現の置き換え[\s\S]*?\|---\|---\|\n([\s\S]*?)\n\n### /m.exec(raw);
    if (replaceTableMatch) {
      const rows = replaceTableMatch[1]
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l.startsWith("|"));
      rows.forEach((row, idx) => {
        const cols = row
          .split("|")
          .map((c) => c.trim())
          .filter(Boolean);
        if (cols.length >= 2) {
          revisions.push({
            id: `vault_rep_${idx + 1}`,
            characterId: "char_oda",
            memoType: "言い換え辞書",
            targetScope: "共通",
            title: `「${cols[0]}」の言い換え`,
            before: cols[0],
            after: cols[1],
            reason: "薄い抽象表現を、具体的な工程・場面の言葉へ置き換える",
            tags: ["言い換え"],
            createdAt: "2026-08-19T08:00:00.000Z",
          });
        }
      });
    }
  }

  // ルパン13世の基本学習メモも収録
  revisions.push(
    {
      id: "vault_lupin_1",
      characterId: "char_lupin",
      memoType: "執筆ルール",
      targetScope: "ポスト",
      title: "甘い考えの引用 → 数字で現実 → 希望で締める",
      before: "毎日コツコツ頑張ればフォロワーが増えて売れますよ。",
      after: "「いい投稿してればいつか見てもらえる」\nその考えが甘いぜ。\nフォロワー1,000人いても見てるのは200〜300人だ。\n今日から教育投稿を毎日5本出してみなぁ。誰でも取れるぜ。",
      reason: "根拠のない励ましや丁寧語（〜ですよ）を排除し、リーチ率2〜3割の現実と毎日5本の具体行動を示す",
      tags: ["ルパン基本型", "数字必須"],
      createdAt: "2026-07-23T09:00:00.000Z",
    }
  );

  // 2. 04_アウトプット から実𝕏記事・実引用リポスト・実Xポストを読み込む
  const articleFiles = [
    {
      rel: "04_アウトプット/08_記事/01_X記事/2026-11-27_Antigravity_X発信者向け/01_X記事本文_v2_画像入り.md",
      subType: "𝕏記事",
      outcome: "buzz",
      memo: "Antigravity × X発信者向けワークフロー解説記事",
      date: "2026-11-27T12:00:00.000Z",
    },
    {
      rel: "04_アウトプット/08_記事/01_X記事/2026-09-09_スティーブ・ジョブズが言ってた_自分のサービスを認知してもらう方法_v3_コピペ.txt",
      subType: "𝕏記事",
      outcome: "buzz",
      memo: "ジョブズ認知戦略・実完成稿",
      date: "2026-09-09T12:00:00.000Z",
    },
    {
      rel: "04_アウトプット/08_記事/01_X記事/2026-09-08_GPT-6_Astraはクライアントワークで神ツールになる_v4_コピペ.txt",
      subType: "𝕏記事",
      outcome: "buzz",
      memo: "クライアントワーク×AI活用・実完成稿",
      date: "2026-09-08T18:00:00.000Z",
    },
    {
      rel: "04_アウトプット/08_記事/01_X記事/2026-09-08_最も幸福になる収入と支出の話_v4_コピペ.txt",
      subType: "𝕏記事",
      outcome: "normal",
      memo: "収入と支出・スクール導線入り完成稿",
      date: "2026-09-08T05:00:00.000Z",
    },
    {
      rel: "04_アウトプット/08_記事/01_X記事/2026-09-08_専業主婦vsバリキャリ_幸せなのはどっちなのか_v5_コピペ.txt",
      subType: "𝕏記事",
      outcome: "normal",
      memo: "比較テーマ×行動科学・完成稿",
      date: "2026-09-08T06:00:00.000Z",
    },
  ];

  for (let i = 0; i < articleFiles.length; i += 1) {
    const f = articleFiles[i];
    const full = join(vaultRoot, f.rel);
    if (existsSync(full)) {
      const content = (await readFile(full, "utf8")).trim();
      if (content) {
        posts.push({
          id: `vault_art_${i + 1}`,
          characterId: "char_oda",
          mediaType: "article",
          subType: f.subType,
          outcome: f.outcome,
          category: f.subType,
          title: extractFirstHeadingOrLine(content),
          content,
          impressions: 0,
          likes: 0,
          bookmarks: 0,
          memo: f.memo,
          createdAt: f.date,
        });
      }
    }
  }

  // 引用リポスト実例
  const quoteFiles = [
    {
      rel: "04_アウトプット/08_記事/01_X記事/2026-09-09_ジョブズ_引用リポスト4案_v2.txt",
      memo: "畳みかけリズムの引用リポスト実例",
      date: "2026-09-09T19:00:00.000Z",
    },
    {
      rel: "04_アウトプット/08_記事/01_X記事/2026-09-08_GPT-6_Astra_引用リポスト4案_v1.txt",
      memo: "Astra記事の引用リポスト実例",
      date: "2026-09-08T21:00:00.000Z",
    },
  ];

  let qIdx = 1;
  for (const qf of quoteFiles) {
    const full = join(vaultRoot, qf.rel);
    if (existsSync(full)) {
      const raw = (await readFile(full, "utf8")).trim();
      const paragraphs = raw
        .split(/\r?\n\r?\n+/)
        .map((p) => p.trim())
        .filter((p) => p.length >= 20);
      for (const p of paragraphs) {
        posts.push({
          id: `vault_quote_${qIdx++}`,
          characterId: "char_oda",
          mediaType: "post",
          subType: "引用リポスト",
          outcome: "buzz",
          category: "引用リポスト",
          title: extractFirstHeadingOrLine(p),
          content: p,
          impressions: 0,
          likes: 0,
          bookmarks: 0,
          memo: qf.memo,
          createdAt: qf.date,
        });
      }
    }
  }

  // 09_統合ライティングプロファイル の「採用するフック」から生まれた実戦ポスト・フック集も参照しやすいよう厳選収録
  const lupinBatchPath = join(vaultRoot, "04_アウトプット/01_Xポスト/02/01_1週間教育投稿_AI活用.md");
  if (existsSync(lupinBatchPath)) {
    const raw = (await readFile(lupinBatchPath, "utf8")).trim();
    const sections = raw.split(/\n---\n/).map((s) => s.trim()).filter((s) => s.length >= 40).slice(0, 4);
    sections.forEach((sec, idx) => {
      const body = sec.replace(/^#+.*\n+/gm, "").trim();
      if (body) {
        posts.push({
          id: `vault_lupin_post_${idx + 1}`,
          characterId: "char_lupin",
          mediaType: "post",
          subType: "教育ポスト",
          outcome: "normal",
          category: "教育ポスト",
          title: extractFirstHeadingOrLine(body),
          content: body,
          impressions: 0,
          likes: 0,
          bookmarks: 0,
          memo: "ルパン13世 教育投稿ストック",
          createdAt: "2026-02-05T09:00:00.000Z",
        });
      }
    });
  }

  return { revisions, posts };
}

function cleanInline(str) {
  return String(str || "")
    .replace(/^`+|`+$/g, "")
    .replace(/\\n/g, "\n")
    .trim();
}

function extractTags(reasonText, fallbackLabel) {
  const m = /タグ:\s*(.+)$/.exec(reasonText || "");
  if (!m) return fallbackLabel ? [fallbackLabel] : [];
  return m[1]
    .split("/")
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 5);
}

function guessScope(text) {
  const s = String(text || "");
  if (s.includes("X記事") || s.includes("note") || s.includes("サムネイル") || s.includes("見出し")) return "記事";
  if (s.includes("引用")) return "引用リポスト";
  if (s.includes("リプ")) return "リプ";
  if (s.includes("スレッド") || s.includes("ポスト")) return "ポスト";
  return "共通";
}

export function extractFirstHeadingOrLine(text) {
  const lines = String(text || "")
    .split(/\r?\n/)
    .map((l) => l.replace(/^#+\s*/, "").trim())
    .filter((l) => l && !l.startsWith("![") && !l.startsWith("<!--"));
  return (lines[0] || "無題").slice(0, 64);
}
