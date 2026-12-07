const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const internshipController = require('../controllers/internshipController');
const verifyToken = require('../middleware/authMiddleware');

const requireAdmin = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied. Admin privileges required.' });
  }
  next();
};

router.use(verifyToken, requireAdmin);

router.get('/campus', adminController.getCampus);
router.put('/campus', adminController.updateCampus);

router.get('/stats', adminController.getStats);

// Student management (scoped to admin's university, no role change)
router.get('/users', adminController.getCampusStudents);
router.get('/students/:id', adminController.getStudentDetails);
router.put('/students/:id/approval', adminController.updateStudentApproval);
router.delete('/users/:id', adminController.deleteUser);

// Registered companies (separate from student/user management)
router.get('/companies', adminController.getAllCompanies);
router.get('/companies/:id', adminController.getCompanyDetails);

router.get('/internships', adminController.getAllInternships);
router.put('/internships/:id/toggle', adminController.toggleInternshipStatus);
router.delete('/internships/:id', internshipController.deleteInternship);

router.get('/documents', adminController.getAllDocuments);
router.put('/documents/:id/verify', adminController.verifyDocument);

router.get('/applications', adminController.getAllApplications);

module.exports = router;
