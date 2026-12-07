const express = require('express');
const router = express.Router();
const internshipController = require('../controllers/internshipController');
const verifyToken = require('../middleware/authMiddleware');

router.get('/saved', verifyToken, internshipController.getSavedInternships);
router.post('/:id/save', verifyToken, internshipController.toggleSaveInternship);

router.get('/', internshipController.getAllInternships);
router.post('/', verifyToken, internshipController.createInternship);
router.get('/:id', internshipController.getInternshipById);
router.put('/:id', verifyToken, internshipController.updateInternship);
router.delete('/:id', verifyToken, internshipController.deleteInternship);

module.exports = router;
