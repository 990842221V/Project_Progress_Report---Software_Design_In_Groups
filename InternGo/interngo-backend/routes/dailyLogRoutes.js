const express = require('express');
const router = express.Router();
const dailyLogController = require('../controllers/dailyLogController');
const verifyToken = require('../middleware/authMiddleware');

router.use(verifyToken);

// HR routes
router.get('/hr/interns', dailyLogController.getHrAcceptedInterns);
router.get('/hr', dailyLogController.getHrDailyLogs);
router.post('/hr', dailyLogController.createDailyLog);
router.put('/hr/:id', dailyLogController.updateHrDailyLog);
router.delete('/hr/:id', dailyLogController.deleteHrDailyLog);

// Student routes
router.get('/student', dailyLogController.getStudentDailyLogs);

// Admin routes (read-only daily logs + admin feedback)
router.get('/admin', dailyLogController.getAdminDailyLogs);
router.put('/admin/:id/feedback', dailyLogController.submitAdminFeedback);

module.exports = router;
