const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const verifyToken = require('../middleware/authMiddleware');

router.get('/contacts', verifyToken, messageController.getContacts);
router.get('/unread-summary', verifyToken, messageController.getUnreadSummary);
router.get('/contact/:userId', verifyToken, messageController.getContactInfo);
router.post('/send', verifyToken, messageController.sendMessage);
router.get('/:otherUserId', verifyToken, messageController.getMessages);

module.exports = router;
