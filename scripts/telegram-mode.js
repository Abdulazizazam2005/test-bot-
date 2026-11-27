/**
 * Botni qayerda ishlashini tanlash:
 *   npm run telegram:vercel -- https://sizning-loyiha.vercel.app   → webhook (Vercel, 24/7)
 *   npm run telegram:local                                          → webhook o'chiriladi (kompyuterdagi bot)
 */
const config = require('../src/config/default');
const bot = require('../src/core/bot');
const { setupBotUi } = require('../src/core/telegramSetup');

async function main() {
  const mode = process.argv[2];

  if (mode === 'local') {
    await bot.telegram.deleteWebhook({ drop_pending_updates: false });
    console.log("✅ Webhook o'chirildi. Endi bot kompyuterda (polling) ishlaydi.");
    return;
  }

  if (mode === 'vercel') {
    const base = (process.argv[3] || '').replace(/\/+$/, '');
    if (!base.startsWith('https://')) throw new Error('Vercel manzilini bering: npm run telegram:vercel -- https://....vercel.app');
    if (!config.webhookSecret) throw new Error(".env faylida WEBHOOK_SECRET yo'q");

    await bot.telegram.setWebhook(`${base}/api/telegram/webhook`, {
      secret_token: config.webhookSecret,
      drop_pending_updates: false,
      allowed_updates: ['message', 'callback_query'],
    });
    await setupBotUi(base);
    const info = await bot.telegram.getWebhookInfo();
    console.log(`✅ Bot Vercel'ga ulandi: ${info.url}`);
    console.log(`🔗 Mini App: ${base}`);
    return;
  }

  throw new Error('Foydalanish: telegram-mode.js vercel <url> | local');
}

main().catch((e) => {
  console.error('❌', e.message);
  process.exit(1);
});
