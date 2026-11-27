const path = require('path');
const crypto = require('crypto');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const isVercel = Boolean(process.env.VERCEL);

// Qiymatlardagi ko'rinmas belgilarni (BOM, bo'sh joy, qator oxiri) tozalaymiz
for (const [key, value] of Object.entries(process.env)) {
  if (typeof value === 'string') {
    const clean = value.replace(/^﻿/, '').trim();
    if (clean !== value) process.env[key] = clean;
  }
}

const required = ['DATABASE_URL', 'BOT_TOKEN'];
for (const key of required) {
  if (!process.env[key]) {
    const msg = `❌ ${key} sozlanmagan (${isVercel ? "Vercel → Settings → Environment Variables" : '.env fayli'})`;
    if (isVercel) throw new Error(msg);
    console.error(msg);
    process.exit(1);
  }
}

// Mini App manzili: .env dagi WEBAPP_URL, bo'lmasa Vercel'ning doimiy domeni
const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const webappUrl = (process.env.WEBAPP_URL || (vercelDomain ? `https://${vercelDomain}` : '')).replace(/\/+$/, '');

module.exports = {
  isVercel,
  port: Number(process.env.PORT) || 3000,
  botToken: process.env.BOT_TOKEN,
  botUsername: process.env.BOT_USERNAME || '',
  webappUrl,
  webhookSecret: process.env.WEBHOOK_SECRET || '',
  // Parol sozlanmagan bo'lsa — tasodifiy (hech kim kira olmaydigan) parol
  adminPassword: process.env.ADMIN_PASSWORD || crypto.randomBytes(24).toString('hex'),
  adminTelegramIds: String(process.env.ADMIN_TELEGRAM_ID || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  devMode: String(process.env.DEV_MODE).toLowerCase() === 'true',
  colaPrice: Number(process.env.COLA_PRICE) || 5000,
  miniappDist: path.resolve(__dirname, '../../miniapp/dist'),
  adminDist: path.resolve(__dirname, '../../admin/dist'),
  successMessage: "Buyurtmangiz muvaffaqiyatli qabul qilindi! Kuryerimiz tez orada bog'lanadi 🍕",
};
