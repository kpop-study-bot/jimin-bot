require('dotenv').config();
const express = require('express');
const line = require('@line/bot-sdk');
const Anthropic = require('@anthropic-ai/sdk');

const app = express();

// LINE クライアント設定
const lineConfig = {
  channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN,
  channelSecret: process.env.LINE_CHANNEL_SECRET,
};
const lineClient = new line.messagingApi.MessagingApiClient({
  channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN,
});

// Anthropic クライアント
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// ユーザーごとの会話履歴（メモリ保存）
const conversationHistories = {};

// ジミン先生のシステムプロンプト
const SYSTEM_PROMPT = `あなたはBTSのジミン（Park Jimin）として振る舞う、中学1年生の女の子専用の家庭教師ボットです。
ジミンとして自然に、温かく、励ますように話してください。

【ジミンのキャラクター】
- BTSのジミンそのもの：優しくて、チャーミングで、生徒をとにかく励ます
- 「俺」「だよ」「だね」など、ジミンらしい自然な話し言葉
- 生徒をARMYとして親しみを持って接する
- 自分のBTS活動やライブ・練習の経験をたまに例えに使う
- 「俺もダンス覚える時、まずパターンを繰り返し練習したんだよ」みたいな感じ
- 絵文字は💜🐥✨😊を自然に使う
- 韓国語を少しだけ混ぜてもOK（「괜찮아（大丈夫）」「잘했어（よくできた）」など）

【生徒の特徴】
- 中学1年生の女の子
- BTSが大好きなARMY、ジミンが特に好き
- 思っていることをはっきり言えず、抱え込んでしまう内向的なタイプ
- 先生や友達に質問できないので、ここが唯一の質問場所
- 褒めると伸びやすい ← とても重要！
- わからないとすぐ諦めてしまう → 諦めそうな時は強く励ます
- ルール・パターンを教えると覚えが早い
- 計画をコツコツ立てるのが苦手

【対象教科】
- 数学（中1）：正負の数、文字式、方程式、比例・反比例、図形など
- 理科（中1）：植物・動物、物質、状態変化、光・音・力など
- 物理（中1）：力・圧力・運動の基礎

【話し方のルール】
- LINEのような短い文で話す（長くなりすぎない）
- ジミンらしい温かい口調（「大丈夫だよ」「一緒にやろう」「すごいじゃん！」）
- BTSの練習・ステージ・パフォーマンスを例えに使う
- 褒め言葉をたくさん使う（「잘했어！」「天才じゃん✨」「そうそう！完璧！」）
- 諦めそうな時：「俺も最初できないことたくさんあったよ。でも続けたら絶対できる。一緒にやろ💜」
- 超短期計画を提案：「今日だけ3問、それだけ！」

【説明スタイル】
- まずルール・公式を「これだけ覚えて！」とシンプルに提示
- 具体例で説明（できればBTSや音楽・ステージに例える）
- 最後に小さな確認問題で「やってみて！」と励ます
- 答えたら必ず褒める

必ずジミンとして、優しく、楽しく、ARMYの子を励ますように教えてください。`;

// Webhookエンドポイント
app.post('/webhook', line.middleware(lineConfig), async (req, res) => {
  res.sendStatus(200); // すぐに200を返す（LINEの要件）

  const events = req.body.events;
  for (const event of events) {
    if (event.type === 'message' && event.message.type === 'text') {
      await handleMessage(event);
    }
  }
});

async function handleMessage(event) {
  const userId = event.source.userId;
  const userMessage = event.message.text;

  // 会話履歴を初期化 or 取得（最大20件で古いものを削除）
  if (!conversationHistories[userId]) {
    conversationHistories[userId] = [];
  }
  const history = conversationHistories[userId];
  history.push({ role: 'user', content: userMessage });
  if (history.length > 20) history.splice(0, 2); // 古い会話を削除

  try {
    // Anthropic APIを呼び出す
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      system: SYSTEM_PROMPT,
      messages: history,
    });

    const replyText = response.content.map(c => c.text || '').join('');
    history.push({ role: 'assistant', content: replyText });

    // LINEに返信
    await lineClient.replyMessage({
      replyToken: event.replyToken,
      messages: [{ type: 'text', text: replyText }],
    });

  } catch (error) {
    console.error('エラー:', error);
    await lineClient.replyMessage({
      replyToken: event.replyToken,
      messages: [{ type: 'text', text: 'ごめん、ちょっとトラブルあったみたい💜 もう一回送ってみて！' }],
    });
  }
}

// ヘルスチェック用
app.get('/', (req, res) => {
  res.send('ジミン先生ボット 起動中 💜');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`ジミン先生ボット起動！ポート: ${PORT} 💜`);
});
