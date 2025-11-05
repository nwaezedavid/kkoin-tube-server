// This is the Node.js server code you will deploy to Render.
// It uses the 'telegraf' library, which is excellent for Telegram bots.

import { Telegraf, Markup } from 'telegraf';
import express from 'express'; // Telegraf uses Express under the hood

// --- 1. GET YOUR ENVIRONMENT VARIABLES ---
// We read these from Render's "Environment" tab so they stay secret.
const BOT_TOKEN = process.env.BOT_TOKEN;
const MINI_APP_URL = process.env.MINI_APP_URL;
const CHANNEL_URL = process.env.CHANNEL_URL;
const PORT = process.env.PORT || 3000;
// Render automatically provides this URL for your deployed service.
const RENDER_EXTERNAL_URL = process.env.RENDER_EXTERNAL_URL;

if (!BOT_TOKEN || !MINI_APP_URL || !CHANNEL_URL) {
  console.error("Error: Missing one or more required environment variables (BOT_TOKEN, MINI_APP_URL, CHANNEL_URL).");
  process.exit(1);
}

// --- 2. CONFIGURE THE BOT ---
const bot = new Telegraf(BOT_TOKEN);
const app = express(); // Create an express app

// The path Telegram will send updates to. Must be secret.
const webhookPath = `/telegraf/${bot.secretPathComponent()}`;
const webhookUrl = `${RENDER_EXTERNAL_URL}${webhookPath}`;

// --- 3. DEFINE THE /START COMMAND ---
// This is what runs when a user types /start
bot.start((ctx) => {
  const welcomeMessage = `Welcome to KKoin Tube! 💸\n\nThe official bot for earning Kkoin rewards by watching short video ads.`;

  // These are the "Inline Keyboard" buttons you wanted.
  const keyboard = Markup.inlineKeyboard([
    // Button 1: Starts the Mini App
    [Markup.button.webApp('🚀 Start Earning', MINI_APP_URL)],
    
    // Button 2: Links to your Channel
    [Markup.button.url('🔔 Join Channel', CHANNEL_URL)]
  ]);

  // Reply to the user with the message and the buttons
  return ctx.reply(welcomeMessage, keyboard);
});

// --- 4. CONFIGURE THE WEBHOOK SERVER ---
// Set the bot to use the webhook
bot.telegram.setWebhook(webhookUrl)
  .then(() => {
    console.log(`Webhook set successfully to: ${webhookUrl}`);
  })
  .catch((error) => {
    console.error("Error setting webhook:", error);
  });

// Handle Telegram updates on the secret path
app.use(bot.webhookCallback(webhookPath));

// A simple "health check" route for Render to know the server is alive
app.get('/', (req, res) => {
  res.send('Hello! This is the KKoin Tube Bot Server.');
});

// Start the server
app.listen(PORT, () => {
  console.log(`Bot server listening on port ${PORT}`);
});