const config = require('../config/default');
const bot = require('./bot');

const baseCommands = [
  { command: 'start', description: 'Boshlash' },
  { command: 'menu', description: 'Menyuni ochish' },
];

// Buyruqlar ro'yxati va "Menyu" tugmasini sozlaydi
async function setupBotUi(webappUrl = config.webappUrl) {
  await bot.telegram.setMyCommands(baseCommands);
  for (const id of config.adminTelegramIds) {
    await bot.telegram
      .setMyCommands([...baseCommands, { command: 'admin', description: '👨‍💼 Admin Panel va hisobot' }], {
        scope: { type: 'chat', chat_id: Number(id) },
      })
      .catch(() => {});
  }
  if (webappUrl.startsWith('https://')) {
    await bot.telegram.setChatMenuButton({
      menuButton: { type: 'web_app', text: '🍕 Menyu', web_app: { url: webappUrl } },
    });
  }
}

module.exports = { setupBotUi };
