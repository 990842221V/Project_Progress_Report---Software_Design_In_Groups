const express = require('express');
const router = express.Router();
const applicationController = require('../controllers/applicationController');
const verifyToken = require('../middleware/authMiddleware');

router.post('/', verifyToken, applicationController.applyForInternship);
router.get('/check/:internshipId', verifyToken, applicationController.checkApplication);
router.get('/student', verifyToken, applicationController.getStudentApplications);
router.delete('/:id', verifyToken, applicationController.withdrawApplication);

router.get('/hr', verifyToken, applicationController.getHrApplications);
router.put('/:id/status', verifyToken, applicationController.updateApplicationStatus);

module.exports = router;
