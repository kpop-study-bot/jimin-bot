# ジミン先生 LINE家庭教師ボット 💜

BTSのジミンキャラクターの中学1年生向け家庭教師LINEボットです。

## セットアップ手順

### 1. 必要なもの
- LINE Channel ID ✅（取得済み）
- LINE Channel Secret ✅（取得済み）
- LINE Channel Access Token（下記で取得）
- Anthropic API Key（下記で取得）
- GitHubアカウント
- Railwayアカウント（無料）

---

### 2. LINE Channel Access Tokenの取得
1. [LINE Developers](https://developers.line.biz/) にログイン
2. 作成済みのチャンネルを開く
3. 「Messaging API設定」タブを開く
4. 一番下の「チャンネルアクセストークン」→「発行」ボタンをクリック
5. 表示されたトークンをコピーして保存

---

### 3. Anthropic API Keyの取得
1. [Anthropic Console](https://console.anthropic.com/) にアクセス
2. アカウント作成 or ログイン
3. 「API Keys」→「Create Key」
4. 表示されたキーをコピーして保存（一度しか表示されません！）

---

### 4. GitHubにアップロード
1. [GitHub](https://github.com) でリポジトリを新規作成（名前例：`jimin-bot`）
2. このフォルダのファイルをすべてアップロード
   - `index.js`
   - `package.json`
   - `.gitignore`
   - `.env.example`
   - `README.md`
   ※ `.env` ファイルはアップロードしない！

---

### 5. Railwayでデプロイ
1. [Railway](https://railway.app/) にアクセスしてGitHubアカウントでログイン
2. 「New Project」→「Deploy from GitHub repo」
3. 先ほど作ったリポジトリを選択
4. デプロイが始まったら「Variables」タブを開く
5. 以下の環境変数を追加：

| 変数名 | 値 |
|--------|-----|
| `LINE_CHANNEL_ACCESS_TOKEN` | LINEで発行したトークン |
| `LINE_CHANNEL_SECRET` | LINEのChannel Secret |
| `ANTHROPIC_API_KEY` | AnthropicのAPIキー |

6. 「Settings」タブ → 「Domains」→「Generate Domain」でURLを発行
7. 表示されたURL（例：`https://jimin-bot-xxx.railway.app`）をコピー

---

### 6. LINE WebhookのURL設定
1. LINE Developersに戻る
2. 「Messaging API設定」タブ
3. 「Webhook URL」に `https://jimin-bot-xxx.railway.app/webhook` を入力
4. 「検証」ボタンをクリック → 「成功」と出ればOK！
5. 「Webhookの利用」をオンにする
6. 「応答メッセージ」はオフにする（ボットが返信するので）

---

### 7. 完成！
LINEでボットのQRコードを読み込んで、娘さんとフレンドになれば使えます💜

---

## 注意事項
- Railwayの無料プランは月500時間まで（ほぼ毎日使っても足ります）
- Anthropic APIは従量課金（月数百円程度の見込み）
- 会話履歴はサーバー再起動でリセットされます（気になる場合はDBを追加）
