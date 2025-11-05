import express from 'express';
import { Telegraf, Markup } from 'telegraf';
import 'dotenv/config'; // Use this if you are developing locally with a .env file

// --- 1. SET UP YOUR CONSTANTS ---
// These MUST be set in your Render Environment Variables

// Your bot token from @BotFather
const BOT_TOKEN = process.env.BOT_TOKEN;

// The URL of your hosted Mini App (e.g., https://nwaezedavid.github.io/KKoin-Tube/)
const MINI_APP_URL = process.env.MINI_APP_URL;

// The URL of your Telegram Channel (https://t.me/kkoinearner)
const CHANNEL_URL = process.env.CHANNEL_URL;

// The URL of your Render server (e.g., "https://kkoin-tube-server.onrender.com")
// Render automatically provides this as an environment variable
const RENDER_EXTERNAL_URL = process.env.RENDER_EXTERNAL_URL;

// The port your server will listen on
const PORT = process.env.PORT || 3000;

// --- 2. VALIDATE CONSTANTS & INITIALIZE BOT ---
if (!BOT_TOKEN) {
  console.error('CRITICAL ERROR: BOT_TOKEN is not defined. Please set it in your Render environment variables.');
  process.exit(1); // Exit if no token
}
if (!MINI_APP_URL) {
  console.error('CRITICAL ERROR: MINI_APP_URL is not defined. Please set it in your Render environment variables.');
  process.exit(1); // Exit if no app URL
}
if (!CHANNEL_URL) {
  console.warn('Warning: CHANNEL_URL is not defined.');
}

// A secret path for your webhook to prevent random bots from hitting it
const webhookPath = `/telegraf/${BOT_TOKEN.slice(0, 10)}`;
const webhookUrl = `${RENDER_EXTERNAL_URL}${webhookPath}`;

const bot = new Telegraf(BOT_TOKEN);
const app = express();

// --- 3. DEFINE THE /START COMMAND (WITH REFERRAL LOGIC) ---
// This is what runs when a user types /start
bot.start((ctx) => {
  const welcomeMessage = `Welcome to KKoin Tube! 💸\n\nThe official bot for earning Kkoin rewards by watching short video ads.`;
  
  // --- FIX: Check for a referral code (Deep Link payload) ---
  // This captures the ID from links like: t.me/YourBot?start=REFERRER_ID
  const referrerId = ctx.startPayload;
  let miniAppUrl = MINI_APP_URL;

  if (referrerId) {
    // If a referrerId exists, append it to the Mini App URL
    console.log(`Referral link used. Referrer ID: ${referrerId}`);
    // This creates: https://.../KKoin-Tube/?startapp=REFERRER_ID
    miniAppUrl = `${MINI_APP_URL}?startapp=${referrerId}`;
  } else {
    console.log("Standard /start command, no referral ID.");
  }
  // --- End Fix ---

  // These are the "Inline Keyboard" buttons you wanted.
  const keyboard = Markup.inlineKeyboard([
    // Button 1: Starts the Mini App (now with referral code if present)
    [Markup.button.webApp('🚀 Start Earning', miniAppUrl)],
    
    // Button 2: Links to your Channel
    [Markup.button.url('🔔 Join Channel', CHANNEL_URL)]
  ]);

  // Reply to the user with the message and the buttons
  return ctx.reply(welcomeMessage, keyboard);
});

// --- 4. CONFIGURE THE WEBHOOK SERVER ---
// We use express to handle the webhook from Telegraf
// This line tells Telegram to send all updates (like /start) to this server
app.use(await bot.createWebhook({ domain: RENDER_EXTERNAL_URL }));

// Health check endpoint for Render to make sure it's alive
app.get('/health', (req, res) => {
  res.status(200).send('Bot is healthy and running!');
});

// Start the server
app.listen(PORT, async () => {
  console.log(`Bot server listening on port ${PORT}`);
  // Set the webhook AFTER the server is listening
  try {
    await bot.telegram.setWebhook(webhookUrl);
    console.log(`Webhook set successfully to: ${webhookUrl}`);
  } catch (err) {
    console.error('Error setting webhook:', err);
  }
});
