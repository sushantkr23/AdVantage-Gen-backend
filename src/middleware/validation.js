const { body, validationResult } = require('express-validator');

const validateCampaign = [
  body('prompt')
    .notEmpty()
    .withMessage('Prompt is required')
    .isLength({ min: 10, max: 500 })
    .withMessage('Prompt must be between 10 and 500 characters'),
  
  body('brandVoice')
    .optional()
    .isIn(['Witty', 'Professional', 'Urgent', 'Inspirational'])
    .withMessage('Invalid brand voice'),
  
  body('platform')
    .optional()
    .isIn(['Instagram', 'LinkedIn', 'Facebook', 'Twitter'])
    .withMessage('Invalid platform'),
  
  body('ctaText')
    .optional()
    .isLength({ max: 50 })
    .withMessage('CTA text cannot exceed 50 characters'),
  
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }
    next();
  }
];

const validateImageGeneration = [
  body('prompt')
    .notEmpty()
    .withMessage('Prompt is required')
    .isLength({ min: 5, max: 300 })
    .withMessage('Prompt must be between 5 and 300 characters'),
  
  body('dimensions')
    .optional()
    .isObject()
    .withMessage('Dimensions must be an object'),
  
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }
    next();
  }
];

const validateTextGeneration = [
  body('prompt')
    .notEmpty()
    .withMessage('Prompt is required')
    .isLength({ min: 5, max: 300 })
    .withMessage('Prompt must be between 5 and 300 characters'),
  
  body('brandVoice')
    .optional()
    .isIn(['Witty', 'Professional', 'Urgent', 'Inspirational'])
    .withMessage('Invalid brand voice'),
  
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }
    next();
  }
];

module.exports = {
  validateCampaign,
  validateImageGeneration,
  validateTextGeneration
};