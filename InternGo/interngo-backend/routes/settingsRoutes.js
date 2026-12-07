const express = require('express');
const router = express.Router();
const settingsController = require('../controllers/settingsController');
const verifyToken = require('../middleware/authMiddleware');

// Preferences Routes (Your original routes)
router.get('/', verifyToken, settingsController.getSettings);
router.post('/', verifyToken, settingsController.saveSettings);

// Account Management Routes (Added)
router.post('/change-password', verifyToken, settingsController.changePassword);
router.delete('/delete-account', verifyToken, settingsController.deleteAccount);

module.exports = router;