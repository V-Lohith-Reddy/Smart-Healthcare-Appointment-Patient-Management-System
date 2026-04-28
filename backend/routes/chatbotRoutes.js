const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { sendMessage } = require('../controllers/chatbotController');

router.use(auth);
router.post('/message', sendMessage);

module.exports = router;
