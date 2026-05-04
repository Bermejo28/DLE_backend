const router = require('express').Router();
const { createOrder, getOrders, addToCart } = require('../controllers/orderController');

router.post('/', createOrder);
router.get('/', getOrders);
router.post('/cart', addToCart);

module.exports = router;