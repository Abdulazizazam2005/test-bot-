const config = require('../config/default');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { notifyOrderAccepted } = require('./botController');

const COLA_ITEM = {
  productId: null,
  name: 'Coca-Cola 0.5L',
  imageUrl: 'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=400&q=80&auto=format&fit=crop',
};

async function getProducts(req, res) {
  const products = await Product.findAll();
  res.json({ products, colaPrice: config.colaPrice });
}

async function getMe(req, res) {
  const user = await User.upsertFromTelegram(req.tgUser);
  res.json({ user });
}

async function updatePhone(req, res) {
  const phone = String(req.body.phone || '').trim();
  if (!/^\+?[0-9 ()-]{7,20}$/.test(phone)) {
    return res.status(400).json({ error: "Telefon raqam noto'g'ri" });
  }
  const user = await User.upsertFromTelegram(req.tgUser);
  const updated = await User.setPhone(user.id, phone);
  res.json({ user: updated });
}

async function getMyOrders(req, res) {
  const user = await User.upsertFromTelegram(req.tgUser);
  const orders = await Order.findByUser(user.id);
  res.json({ orders });
}

async function createOrder(req, res) {
  const { items, addCola, phone, location } = req.body || {};

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Savatcha bo'sh" });
  }

  const cleanItems = items
    .map((i) => ({ productId: Number(i.productId), qty: Math.floor(Number(i.qty)) }))
    .filter((i) => Number.isInteger(i.productId) && i.qty > 0 && i.qty <= 50);

  if (cleanItems.length === 0) return res.status(400).json({ error: "Mahsulotlar noto'g'ri" });

  const cleanPhone = String(phone || '').trim();
  if (!/^\+?[0-9 ()-]{7,20}$/.test(cleanPhone)) {
    return res.status(400).json({ error: 'Telefon raqamni kiriting' });
  }

  const cleanLocation = String(location || '').trim().slice(0, 500);
  if (!cleanLocation) return res.status(400).json({ error: 'Yetkazish manzilini kiriting' });

  const products = await Product.findByIds(cleanItems.map((i) => i.productId));
  const byId = new Map(products.map((p) => [p.id, p]));

  const orderItems = [];
  for (const i of cleanItems) {
    const p = byId.get(i.productId);
    if (!p) continue;
    orderItems.push({ productId: p.id, name: p.name, price: p.newPrice, qty: i.qty, imageUrl: p.imageUrl });
  }
  if (orderItems.length === 0) return res.status(400).json({ error: 'Mahsulotlar topilmadi' });

  if (addCola) orderItems.push({ ...COLA_ITEM, price: config.colaPrice, qty: 1 });

  const totalPrice = orderItems.reduce((sum, i) => sum + i.price * i.qty, 0);

  const user = await User.upsertFromTelegram(req.tgUser);
  if (!user.phone) await User.setPhone(user.id, cleanPhone);

  const order = await Order.create({
    userId: user.id,
    items: orderItems,
    totalPrice,
    phone: cleanPhone,
    location: cleanLocation,
  });

  // Vercel'da javob qaytgach funksiya to'xtatiladi — shuning uchun xabar yuborilishini kutamiz
  await notifyOrderAccepted(user.telegramId, order);

  res.status(201).json({ order, message: config.successMessage });
}

module.exports = { getProducts, getMe, updatePhone, getMyOrders, createOrder };
