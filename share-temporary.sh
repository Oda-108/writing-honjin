#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

echo "=================================================="
echo "  執筆本陣 — 今すぐ一時URLでテスト共有（Cloudflared）"
echo "  ※ PUBLIC_BYOK_ONLY=1 のため、織田さんのAPIキーは一切使われません"
echo "=================================================="

PORT=4177
PUBLIC_BYOK_ONLY=1 WRITING_AI_PORT=$PORT node server.mjs &
SERVER_PID=$!
trap 'kill $SERVER_PID 2>/dev/null || true' EXIT

sleep 1
echo "一時公開URLを発行しています（Ctrl+C でいつでも閉じられます）..."
cloudflared tunnel --url "http://127.0.0.1:${PORT}"
