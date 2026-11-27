const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');

const config = require('./config/default');
const bot = require('./core/bot');
const registerBotRoutes = require('./routes/bot.routes');
const clientRoutes = require('./routes/client.routes');
const adminRoutes = require('./routes/admin.routes');

registerBotRoutes(bot);

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => res.json({ ok: true, webappUrl: config.webappUrl }));

// Telegram webhook (Vercel'da bot shu yo'l orqali xabar oladi)
app.post('/api/telegram/webhook', async (req, res) => {
  if (!config.webhookSecret || req.get('x-telegram-bot-api-secret-token') !== config.webhookSecret) {
    return res.status(401).json({ error: 'Ruxsat yo\'q' });
  }
  try {
    await bot.handleUpdate(req.body);
  } catch (e) {
    console.error('❌ Webhook xatosi:', e.message);
  }
  res.sendStatus(200);
});

app.use('/api/client', clientRoutes);
app.use('/api/admin', adminRoutes);

app.use('/api', (req, res) => res.status(404).json({ error: 'Topilmadi' }));

// Kompyuterda ishlaganda build qilingan sahifalarni shu yerdan beramiz (Vercel'da ularni Vercel o'zi beradi)
if (!config.isVercel) {
  if (fs.existsSync(path.join(config.adminDist, 'index.html'))) {
    app.use('/admin', express.static(config.adminDist));
    app.get('/admin*', (req, res) => res.sendFile(path.join(config.adminDist, 'index.html')));
  }
  if (fs.existsSync(path.join(config.miniappDist, 'index.html'))) {
    app.use(express.static(config.miniappDist));
    app.get('*', (req, res) => res.sendFile(path.join(config.miniappDist, 'index.html')));
  } else {
    app.get('/', (req, res) => res.send('Mini App hali build qilinmagan. Terminalda: npm run build:miniapp'));
  }
}

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('❌ Server xatosi:', err);
  res.status(500).json({ error: 'Serverda xatolik yuz berdi' });
});

module.exports = app;
