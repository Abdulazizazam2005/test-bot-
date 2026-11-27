const { Telegraf } = require('telegraf');
const config = require('../config/default');

const bot = new Telegraf(config.botToken);

bot.catch((err, ctx) => {
  console.error(`❌ Bot xatosi (${ctx.updateType}):`, err.message);
});

module.exports = bot;
