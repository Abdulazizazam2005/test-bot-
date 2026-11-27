const express = require('express');
const { telegramAuth } = require('../middlewares/auth.middleware');
const cart = require('../controllers/cartController');

const router = express.Router();
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

router.get('/products', wrap(cart.getProducts));

router.use(telegramAuth);
router.get('/me', wrap(cart.getMe));
router.put('/me/phone', wrap(cart.updatePhone));
router.get('/orders', wrap(cart.getMyOrders));
router.post('/orders', wrap(cart.createOrder));

module.exports = router;
