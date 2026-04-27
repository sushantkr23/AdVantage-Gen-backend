const express = require('express');
const multer = require('multer');
const { auth } = require('../middleware/auth');
const { validateImageGeneration } = require('../middleware/validation');
const imageController = require('../controllers/imageController');

const router = express.Router();

// Configure multer for image upload
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, WEBP are allowed.'));
    }
  }
});

// Protect all routes with authentication
router.use(auth);

// Routes
router.post('/generate', validateImageGeneration, imageController.generateImage);
router.post('/composite', imageController.compositeImage);
router.post('/upload', upload.single('image'), imageController.uploadImage);
router.post('/variations', imageController.getImageVariations);

module.exports = router;