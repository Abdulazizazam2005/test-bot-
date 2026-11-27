// Kompyuterda (localhost) ishga tushirish fayli. Vercel'da esa api/index.js ishlatiladi.
const config = require('./config/default');
const prisma = require('./database/connection');
const bot = require('./core/bot');
const app = require('./app');
const { setupBotUi } = require('./core/telegramSetup');
const { seedIfEmpty } = require('../prisma/seed');

async function startBot() {
  try {
    const me = await bot.telegram.getMe();

    // Bot Vercel'ga (webhook) ulangan bo'lsa — kompyuterdagi nusxa unga xalaqit bermasligi kerak
    const info = await bot.telegram.getWebhookInfo();
    if (info.url) {
      console.log(`☁️  Bot Vercel'da ishlayapti (${info.url}). Kompyuterda bot ishga tushirilmadi, faqat API.`);
      return;
    }

    await setupBotUi();
    if (config.webappUrl.startsWith('https://')) console.log(`🔗 Mini App manzili: ${config.webappUrl}`);
    else console.log('⚠️  WEBAPP_URL sozlanmagan — bot Mini App tugmasini ko\'rsatmaydi');

    // Bot ishlamay turgan paytda yozilgan xabarlarga ham javob beramiz (dropPendingUpdates: false).
    // Bot Telegram bilan aloqani yo'qotsa — jarayon to'xtaydi va supervisor uni qayta ishga tushiradi.
    bot.launch({ dropPendingUpdates: false }).catch((e) => {
      console.error('❌ Bot to\'xtadi:', e.message);
      process.exit(1);
    });
    console.log(`🤖 Bot ishga tushdi: @${me.username}`);
  } catch (e) {
    console.error('❌ Botni ishga tushirib bo\'lmadi (BOT_TOKEN yoki internetni tekshiring):', e.message);
  }
}

async function main() {
  await prisma.$connect();
  console.log('🗄️  Bazaga ulandi');

  if (await seedIfEmpty()) console.log('🍕 Bazaga 4 ta boshlang\'ich pizza qo\'shildi');

  app.listen(config.port, () => {
    console.log(`🚀 API ishlayapti: http://localhost:${config.port}`);
  });

  await startBot();
}

main().catch((e) => {
  console.error('❌ Ishga tushirishda xato:', e.message);
  process.exit(1);
});

// Kutilmagan xatolar (masalan internet uzilganda) jarayonni jim o'ldirib qo'ymasin — log qilamiz
process.on('unhandledRejection', (e) => console.error('⚠️  unhandledRejection:', e?.message || e));
process.on('uncaughtException', (e) => console.error('⚠️  uncaughtException:', e?.message || e));

function shutdown(signal) {
  try {
    bot.stop(signal);
  } catch {
    /* bot ishlamayotgan bo'lishi mumkin */
  }
  prisma.$disconnect().finally(() => process.exit(0));
}
process.once('SIGINT', () => shutdown('SIGINT'));
process.once('SIGTERM', () => shutdown('SIGTERM'));
