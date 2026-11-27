const express = require('express');
const { adminAuth } = require('../middlewares/auth.middleware');
const admin = require('../controllers/adminController');

const router = express.Router();
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

router.use(adminAuth);

router.post('/login', wrap(admin.login));

router.get('/orders', wrap(admin.listOrders));
router.patch('/orders/:id', wrap(admin.updateOrderStatus));
router.delete('/orders/:id', wrap(admin.deleteOrder));

router.get('/products', wrap(admin.listProducts));
router.post('/products', wrap(admin.createProduct));
router.put('/products/:id', wrap(admin.updateProduct));
router.delete('/products/:id', wrap(admin.deleteProduct));

module.exports = router;
