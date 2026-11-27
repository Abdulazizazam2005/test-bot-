const { Markup } = require('telegraf');
const config = require('../config/default');
const User = require('../models/User');

const isAdmin = (ctx) => config.adminTelegramIds.includes(String(ctx.from?.id));
const hasUrl = () => config.webappUrl.startsWith('https://');
const adminButton = () => Markup.button.webApp('👨‍💼 Admin Panel', `${config.webappUrl}/admin/`);

function webAppKeyboard(ctx) {
  if (!hasUrl()) return undefined;
  const rows = [[Markup.button.webApp('🍕 Menyuni ochish', config.webappUrl)]];
  if (ctx && isAdmin(ctx)) rows.push([adminButton()]);
  return Markup.inlineKeyboard(rows);
}

const contactKeyboard = Markup.keyboard([[Markup.button.contactRequest('📱 Telefon raqamni yuborish')]])
  .resize()
  .oneTime();

async function start(ctx) {
  const user = await User.upsertFromTelegram(ctx.from);
  const name = ctx.from.first_name || 'do\'st';

  const text =
    `Assalomu alaykum, ${name}! 👋\n\n` +
    `🍕 Issiqqina pizzalarni bir necha bosishda buyurtma qiling.\n` +
    `Pastdagi tugmani bosib menyuni oching.`;

  const kb = webAppKeyboard(ctx);
  if (kb) {
    await ctx.reply(text, kb);
  } else {
    await ctx.reply(text + "\n\n⚙️ Mini App hali ulanmagan (WEBAPP_URL sozlanmagan).");
  }

  if (!user.phone) {
    await ctx.reply('Kuryer siz bilan bog\'lanishi uchun telefon raqamingizni yuboring 👇', contactKeyboard);
  }
}

async function menu(ctx) {
  const kb = webAppKeyboard(ctx);
  if (!kb) return ctx.reply('⚙️ Mini App hali ulanmagan.');
  return ctx.reply('Menyuni ochish uchun tugmani bosing 👇', kb);
}

async function contact(ctx) {
  const c = ctx.message.contact;
  if (c.user_id && c.user_id !== ctx.from.id) {
    return ctx.reply('Iltimos, o\'zingizning raqamingizni yuboring.');
  }
  const user = await User.upsertFromTelegram(ctx.from);
  const phone = c.phone_number.startsWith('+') ? c.phone_number : `+${c.phone_number}`;
  await User.setPhone(user.id, phone);
  await ctx.reply(`✅ Raqamingiz saqlandi: ${phone}`, Markup.removeKeyboard());
  const kb = webAppKeyboard(ctx);
  if (kb) await ctx.reply('Endi buyurtma berishingiz mumkin 🍕', kb);
}

async function help(ctx) {
  await ctx.reply('/start — boshlash\n/menu — menyuni ochish');
}

async function adminStats(ctx) {
  if (!isAdmin(ctx)) return;
  const prisma = require('../database/connection');
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const [today, pending, revenue, products] = await Promise.all([
    prisma.order.count({ where: { createdAt: { gte: start } } }),
    prisma.order.count({ where: { status: 'KUTILMOQDA' } }),
    prisma.order.aggregate({ where: { createdAt: { gte: start } }, _sum: { totalPrice: true } }),
    prisma.product.count(),
  ]);
  await ctx.reply(
    `👨‍💼 Admin hisoboti\n\n` +
      `🧾 Bugungi buyurtmalar: ${today}\n` +
      `⏳ Kutilmoqda: ${pending}\n` +
      `💰 Bugungi tushum: ${formatPrice(revenue._sum.totalPrice || 0)}\n` +
      `🍕 Mahsulotlar: ${products}\n\n` +
      `Kompyuterda: http://localhost:5174`,
    hasUrl() ? Markup.inlineKeyboard([[adminButton()]]) : undefined,
  );
}

function formatPrice(n) {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + " so'm";
}

async function notifyOrderAccepted(telegramId, order) {
  const bot = require('../core/bot');
  const lines = order.items.map((i) => `• ${i.name} × ${i.qty} — ${formatPrice(i.price * i.qty)}`);
  const text =
    `${config.successMessage}\n\n` +
    `🧾 Buyurtma #${order.id}\n` +
    `${lines.join('\n')}\n\n` +
    `💰 Jami: ${formatPrice(order.totalPrice)}`;
  try {
    await bot.telegram.sendMessage(telegramId, text);
  } catch (e) {
    console.error('⚠️  Mijozga xabar yuborilmadi:', e.message);
  }
}

module.exports = { start, menu, contact, help, adminStats, notifyOrderAccepted, formatPrice };
