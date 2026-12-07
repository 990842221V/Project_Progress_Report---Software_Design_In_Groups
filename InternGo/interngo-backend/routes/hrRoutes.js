const express = require('express');
const router = express.Router();
const companyProfileController = require('../controllers/companyProfileController');
const verifyToken = require('../middleware/authMiddleware');
const multer = require('multer');

// Setup Multer for Logo Uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `logo_${Date.now()}_${file.originalname.replace(/\s/g, '')}`)
});
const upload = multer({ storage });

// Company Profile Routes
router.get('/company-profile', verifyToken, companyProfileController.getProfile);
router.post('/company-profile', verifyToken, companyProfileController.saveProfile);
router.post('/company-profile/upload', verifyToken, upload.single('logo'), companyProfileController.uploadLogo);

module.exports = router;