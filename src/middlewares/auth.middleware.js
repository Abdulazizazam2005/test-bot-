const crypto = require('crypto');
const config = require('../config/default');

const MAX_AGE_SECONDS = 24 * 60 * 60;

function verifyInitData(initData) {
  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash) return null;
  params.delete('hash');

  const dataCheckString = [...params.entries()]
    .map(([k, v]) => `${k}=${v}`)
    .sort()
    .join('\n');

  const secret = crypto.createHmac('sha256', 'WebAppData').update(config.botToken).digest();
  const calculated = crypto.createHmac('sha256', secret).update(dataCheckString).digest('hex');

  const a = Buffer.from(calculated, 'hex');
  const b = Buffer.from(hash, 'hex');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  const authDate = Number(params.get('auth_date'));
  if (!authDate || Date.now() / 1000 - authDate > MAX_AGE_SECONDS) return null;

  try {
    return JSON.parse(params.get('user'));
  } catch {
    return null;
  }
}

// Mini App so'rovlari: Telegram initData imzosini tekshiradi
function telegramAuth(req, res, next) {
  const initData = req.get('x-telegram-init-data') || '';

  if (initData) {
    const tgUser = verifyInitData(initData);
    if (!tgUser) {
      const keys = [...new URLSearchParams(initData).keys()].join(',');
      console.warn(`⚠️  initData tekshiruvdan o'tmadi (maydonlar: ${keys})`);
      return res.status(401).json({ error: "Telegram ma'lumotlari noto'g'ri" });
    }
    req.tgUser = tgUser;
    return next();
  }

  console.warn(`⚠️  initData yo'q: ${req.method} ${req.originalUrl}`);
  if (config.devMode) {
    req.tgUser = { id: 1, first_name: 'Test', last_name: 'Mijoz', username: 'test_user' };
    return next();
  }

  return res.status(401).json({ error: 'Ilovani Telegram orqali oching' });
}

// Admin Panel so'rovlari: Telegram orqali (ADMIN_TELEGRAM_ID) yoki parol bilan
function adminAuth(req, res, next) {
  const initData = req.get('x-telegram-init-data') || '';
  if (initData) {
    const tgUser = verifyInitData(initData);
    if (tgUser && config.adminTelegramIds.includes(String(tgUser.id))) {
      req.tgUser = tgUser;
      return next();
    }
  }

  const key = req.get('x-admin-key') || '';
  const a = Buffer.from(key);
  const b = Buffer.from(config.adminPassword);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(401).json({ error: "Parol noto'g'ri" });
  }
  next();
}

module.exports = { telegramAuth, adminAuth, verifyInitData };
