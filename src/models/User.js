const prisma = require('../database/connection');

function upsertFromTelegram(tgUser) {
  const telegramId = String(tgUser.id);
  const data = {
    firstName: tgUser.first_name || 'Mijoz',
    lastName: tgUser.last_name || null,
    username: tgUser.username || null,
  };
  return prisma.user.upsert({
    where: { telegramId },
    update: data,
    create: { telegramId, ...data },
  });
}

function findByTelegramId(telegramId) {
  return prisma.user.findUnique({ where: { telegramId: String(telegramId) } });
}

function setPhone(userId, phone) {
  return prisma.user.update({ where: { id: userId }, data: { phone } });
}

module.exports = { upsertFromTelegram, findByTelegramId, setPhone };
