const express = require('express');
const router = express.Router();
const feedbackController = require('../controllers/feedbackController');
const verifyToken = require('../middleware/authMiddleware');

// Student Routes
router.post('/', verifyToken, feedbackController.submitFeedback);
router.get('/student', verifyToken, feedbackController.getStudentFeedback);

// HR Routes
router.get('/hr', verifyToken, feedbackController.getHrFeedback);
router.put('/:id/respond', verifyToken, feedbackController.respondToFeedback);
router.put('/:id/status', verifyToken, feedbackController.updateFeedbackStatus);

module.exports = router;