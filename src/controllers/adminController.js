const Product = require('../models/Product');
const Order = require('../models/Order');

const STATUSES = ['KUTILMOQDA', 'YETKAZILDI'];

function parseProduct(body, partial = false) {
  const errors = [];
  const data = {};

  if (body.name !== undefined || !partial) {
    const name = String(body.name || '').trim();
    if (!name) errors.push('Nomi kiritilmagan');
    data.name = name;
  }
  if (body.imageUrl !== undefined || !partial) {
    const imageUrl = String(body.imageUrl || '').trim();
    if (!/^https?:\/\//.test(imageUrl)) errors.push('Rasm URL http(s):// bilan boshlanishi kerak');
    data.imageUrl = imageUrl;
  }
  if (body.newPrice !== undefined || !partial) {
    const newPrice = Math.round(Number(body.newPrice));
    if (!Number.isFinite(newPrice) || newPrice <= 0) errors.push("Yangi narx noto'g'ri");
    data.newPrice = newPrice;
  }
  if (body.oldPrice !== undefined) {
    const raw = body.oldPrice;
    if (raw === '' || raw === null) {
      data.oldPrice = null;
    } else {
      const oldPrice = Math.round(Number(raw));
      if (!Number.isFinite(oldPrice) || oldPrice < 0) errors.push("Eski narx noto'g'ri");
      data.oldPrice = oldPrice;
    }
  }
  if (body.description !== undefined) data.description = String(body.description).trim();
  if (body.ingredients !== undefined) data.ingredients = String(body.ingredients).trim();
  if (body.category !== undefined) data.category = String(body.category).trim() || 'Klassik';

  return { data, errors };
}

function idParam(req) {
  const id = Number(req.params.id);
  return Number.isInteger(id) ? id : null;
}

async function login(req, res) {
  res.json({ ok: true });
}

async function listOrders(req, res) {
  const status = STATUSES.includes(req.query.status) ? req.query.status : undefined;
  const orders = await Order.findAll({ status });
  res.json({ orders });
}

async function updateOrderStatus(req, res) {
  const id = idParam(req);
  const { status } = req.body || {};
  if (!id || !STATUSES.includes(status)) return res.status(400).json({ error: "Noto'g'ri so'rov" });
  try {
    const order = await Order.updateStatus(id, status);
    res.json({ order });
  } catch {
    res.status(404).json({ error: 'Buyurtma topilmadi' });
  }
}

async function deleteOrder(req, res) {
  const id = idParam(req);
  if (!id) return res.status(400).json({ error: "Noto'g'ri ID" });
  try {
    await Order.remove(id);
    res.json({ ok: true });
  } catch {
    res.status(404).json({ error: 'Buyurtma topilmadi' });
  }
}

async function listProducts(req, res) {
  const products = await Product.findAll();
  res.json({ products });
}

async function createProduct(req, res) {
  const { data, errors } = parseProduct(req.body || {});
  if (errors.length) return res.status(400).json({ error: errors.join(', ') });
  const product = await Product.create(data);
  res.status(201).json({ product });
}

async function updateProduct(req, res) {
  const id = idParam(req);
  if (!id) return res.status(400).json({ error: "Noto'g'ri ID" });
  const { data, errors } = parseProduct(req.body || {}, true);
  if (errors.length) return res.status(400).json({ error: errors.join(', ') });
  try {
    const product = await Product.update(id, data);
    res.json({ product });
  } catch {
    res.status(404).json({ error: 'Mahsulot topilmadi' });
  }
}

async function deleteProduct(req, res) {
  const id = idParam(req);
  if (!id) return res.status(400).json({ error: "Noto'g'ri ID" });
  try {
    await Product.remove(id);
    res.json({ ok: true });
  } catch {
    res.status(404).json({ error: 'Mahsulot topilmadi' });
  }
}

module.exports = {
  login,
  listOrders,
  updateOrderStatus,
  deleteOrder,
  listProducts,
  createProduct,
  updateProduct,
  deleteProduct,
};
