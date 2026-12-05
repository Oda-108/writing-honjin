# 執筆本陣（Writing AI Studio）

共通ノウハウ辞書（`knowledge/` 6ファイル）× 蓄積されていく1行目・骨格リスト × 利用者ごとのキャラクター＆学習メモを統合したライティングAIアプリです。

## 2つの使い方

### 1. 織田さんのMac専用モード（普段の自分用）
```bash
cd /Users/od/2nd-Brain/00_システム/ツール/writing-ai
npm start
```
- `http://127.0.0.1:4176` で開きます。
- ローカルの `.env.local` と `2nd-Brain` 内の学習メモ・過去ポスト資産を使ってすぐに執筆できます。

---

### 2. 誰でも使える一般公開モード（Cloudflare 無料枠 ／ 各自のAPIキー持ち込み）
**織田さんのAPIキーや個人データ（`.env.local`・`data/db.json`）は一切アップロードされません。**
開いた人がそれぞれ自分のブラウザに **自分の Gemini APIキー**（必要に応じて OpenAI APIキー）を入力して使うため、**他の人がいくら使っても織田さんへのAPI課金は0円**です。

#### 本番公開手順（初回のみ約2分）
ターミナルで以下を1行実行するだけです：
```bash
cd /Users/od/2nd-Brain/00_システム/ツール/writing-ai
bash deploy-cloudflare.sh
```
1. 初回のみブラウザが開くので、Cloudflare（無料アカウント可）でログインして「Allow」を押します。
2. D1データベース作成・テーブル初期化・デプロイが全自動で完了し、`https://writing-honjin.〇〇.workers.dev` の公開URLが発行されます。
3. 招待制（合言葉を知っているクライアント・チームだけ）にしたい場合は、`wrangler.toml` の `ACCESS_PASSCODE = "任意の合言葉"` のコメントを外して再度 `bash deploy-cloudflare.sh` を実行してください。

#### アカウント登録なしで「今すぐ一時URL」を出して試したい場合
Macが起動している間だけ使える一時URLを10秒で発行できます（こちらも `PUBLIC_BYOK_ONLY=1` で起動するため織田さんのAPIキーは一切使われません）：
```bash
cd /Users/od/2nd-Brain/00_システム/ツール/writing-ai
bash share-temporary.sh
```
