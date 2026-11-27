const botController = require('../controllers/botController');

function registerBotRoutes(bot) {
  bot.start(botController.start);
  bot.command('menu', botController.menu);
  bot.command('admin', botController.adminStats);
  bot.help(botController.help);
  bot.on('contact', botController.contact);
}

module.exports = registerBotRoutes;
