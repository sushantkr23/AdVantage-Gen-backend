const express = require('express');
const multer = require('multer');
const { auth } = require('../middleware/auth');
const { validateCampaign } = require('../middleware/validation');
const campaignController = require('../controllers/campaignController');

const router = express.Router();

// Configure multer for file upload
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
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
router.post(
  '/',
  upload.single('logo'),
  validateCampaign,
  campaignController.createCampaign
);

router.get('/', campaignController.getCampaigns);
router.get('/:id', campaignController.getCampaign);
router.delete('/:id', campaignController.deleteCampaign);
router.put('/:id', campaignController.updateCampaign);

module.exports = router;