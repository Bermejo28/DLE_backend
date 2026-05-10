const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const authMiddleware = require('../middleware/authmiddleware');

// Cart routes - customer_id from query param
router.post('/cart', authMiddleware, orderController.addToCart);
router.get('/cart/items', orderController.getCartItems); // No auth required
router.delete('/cart/:order_detail_id', authMiddleware, orderController.removeFromCart);
router.put('/cart/:order_detail_id', authMiddleware, orderController.updateCartQuantity);
router.get('/cart/count', authMiddleware, orderController.getCartCount);
router.get('/order/count', authMiddleware, orderController.getOrderCount);
router.post('/place-order', authMiddleware, orderController.placeOrder);
router.get('/orders', authMiddleware, orderController.getOrders);
router.get('/orders/:order_id', authMiddleware, orderController.getOrderDetails);

module.exports = router;