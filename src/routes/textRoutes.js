const express = require('express');
const { auth } = require('../middleware/auth');
const { validateTextGeneration } = require('../middleware/validation');
const textController = require('../controllers/textController');

const router = express.Router();

// Protect all routes with authentication
router.use(auth);

// Routes
router.post('/generate', validateTextGeneration, textController.generateCopy);
router.post('/variations', textController.generateMultipleVariations);
router.post('/improve', textController.improveCopy);
router.post('/analyze', textController.analyzeCopy);

module.exports = router;