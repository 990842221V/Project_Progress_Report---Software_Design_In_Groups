const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const profileController = require('../controllers/profileController');
const verifyToken = require('../middleware/authMiddleware');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

router.get('/universities', profileController.getUniversities);
router.post('/update', verifyToken, profileController.updateProfile);
router.post('/avatar', verifyToken, upload.single('avatar'), profileController.uploadAvatar);
router.get('/', verifyToken, profileController.getProfile);
router.post('/upload', verifyToken, upload.single('document'), profileController.uploadDocument);
router.get('/documents', verifyToken, profileController.getDocuments);
router.delete('/documents/:id', verifyToken, profileController.deleteDocument);

module.exports = router;
