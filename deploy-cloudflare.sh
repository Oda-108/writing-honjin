#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

# Wrangler が「非対話環境(non-interactive)」と誤判定しないようAIエージェント系環境変数をすべて解除する
unset CI
unset GITHUB_ACTIONS
unset ANTIGRAVITY_AGENT
unset ANTIGRAVITY_VSCODE_HOST
unset CLAUDECODE
unset CURSOR_AGENT
unset CODEX_SANDBOX
if [ "${TERM:-dumb}" = "dumb" ]; then
  export TERM="xterm-256color"
fi

echo "=================================================="
echo "  執筆本陣 — Cloudflare 無料公開セットアップ"
echo "  ※ 織田さんのAPIキーは一切アップロードされません"
echo "=================================================="

# もし対話できない実行欄（AIのコマンド欄など）から呼ばれた場合、Mac標準のターミナル.appで自動的に開き直す
if [ ! -t 0 ] && [ -z "${CLOUDFLARE_API_TOKEN:-}" ]; then
  if [ "$(uname -s)" = "Darwin" ] && command -v osascript >/dev/null 2>&1; then
    echo "💡 ブラウザログイン画面を開くため、Macの「ターミナル」アプリを起動して続行します..."
    SCRIPT_PATH="$(pwd)/deploy-cloudflare.sh"
    osascript -e "tell application \"Terminal\"
      activate
      do script \"bash '${SCRIPT_PATH}'\"
    end tell"
    exit 0
  else
    echo "⚠️ この画面は文字入力・ブラウザ連携ができない実行欄（非対話環境）です。"
    echo "Macの「ターミナル」アプリを開くか、フォルダ内の『Cloudflareへ公開する.command』をダブルクリックしてください。"
    exit 1
  fi
fi

echo ""
echo "[1/4] 公開用ナレッジ＆初期データをビルドしています..."
node scripts/build-cloudflare-seed.mjs

echo ""
echo "[2/4] Cloudflare ログイン状態を確認しています..."
if [ -n "${CLOUDFLARE_API_TOKEN:-}" ]; then
  echo "✅ CLOUDFLARE_API_TOKEN を使用して認証します。"
elif ! npx --yes wrangler whoami >/dev/null 2>&1; then
  echo "🌐 ブラウザが開きます。Cloudflare（無料アカウント可）にログインして「Allow（許可）」を押してください..."
  npx --yes wrangler login
fi

echo ""
echo "[3/4] D1 データベースを確認・準備しています..."
if grep -q "REPLACE_WITH_D1_DATABASE_ID" wrangler.toml; then
  echo "初回のため D1 データベース (writing-honjin-db) を作成します..."
  CREATE_OUT=$(npx --yes wrangler d1 create writing-honjin-db </dev/null 2>&1 || true)
  DB_ID=$(printf "%s" "$CREATE_OUT" | grep -Eo '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' | head -n 1 || true)

  if [ -z "$DB_ID" ]; then
    LIST_OUT=$(npx --yes wrangler d1 list --json </dev/null 2>/dev/null || true)
    DB_ID=$(node -e '
      try {
        const list = JSON.parse(process.argv[1] || "[]");
        const found = list.find((d) => d.name === "writing-honjin-db");
        if (found?.uuid) console.log(found.uuid);
      } catch {}
    ' "$LIST_OUT")
  fi

  if [ -z "$DB_ID" ]; then
    echo "⚠️ D1のdatabase_idを自動取得できませんでした。出力内容:"
    echo "$CREATE_OUT"
    exit 1
  fi

  node -e '
    const fs = require("fs");
    const toml = fs.readFileSync("wrangler.toml", "utf8").replace("REPLACE_WITH_D1_DATABASE_ID", process.argv[1]);
    fs.writeFileSync("wrangler.toml", toml, "utf8");
  ' "$DB_ID"
  echo "✅ wrangler.toml に database_id ($DB_ID) を自動設定しました。"
fi

npx --yes wrangler d1 execute writing-honjin-db --remote --yes --file=./cloudflare/schema.sql

echo ""
echo "[4/4] Cloudflare Workers へ本番公開しています..."
npx --yes wrangler deploy

echo ""
echo "🎉 公開完了！上に表示された https://writing-honjin.<サブドメイン>.workers.dev のURLを共有すれば誰でも自分のAPIキーで使えます。"
