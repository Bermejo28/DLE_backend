const express = require('express');
const router = express.Router();
const deliveryController = require('../controllers/deliveryController');

// Save delivery and payment
router.post('/delivery', deliveryController.saveDeliveryAndPayment);

// Get delivery by ID
router.get('/delivery/:id', deliveryController.getDeliveryById);

// Get all deliveries for a user
router.get('/user/:user_id/deliveries', deliveryController.getUserDeliveries);

module.exports = router;