const express = require('express');
const profileController = require('../controllers/profileController');
const authMiddleware = require('../middleware/authmiddleware');

const router = express.Router();

// All profile routes require authentication
router.get('/info', authMiddleware, profileController.getProfileInfo);
router.post('/update', authMiddleware, profileController.updateProfileInfo);
router.get('/order-stats', authMiddleware, profileController.getOrderStats);

module.exports = router;