const router = require('express').Router();
const { sendMessage } = require('../controllers/messageController');

router.post('/', sendMessage);

module.exports = router;
