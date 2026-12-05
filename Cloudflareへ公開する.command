#!/usr/bin/env bash
cd "$(dirname "$0")"
bash ./deploy-cloudflare.sh
echo ""
read -r -p "Enterキーを押すとこのウィンドウを閉じます..." _
