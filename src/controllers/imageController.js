const imageGenerationService = require('../services/imageGenerationService');
const imageCompositingService = require('../services/imageCompositingService');
const Campaign = require('../models/Campaign');
const logger = require('../utils/logger');
const { getRedisClient } = require('../config/redis');

class ImageController {
  async generateImage(req, res) {
    try {
      const { prompt, dimensions } = req.body;
      
      // Check cache first
      const redisClient = getRedisClient();
      const cacheKey = `image:${prompt}:${JSON.stringify(dimensions)}`;
      
      if (redisClient) {
        const cachedImage = await redisClient.get(cacheKey);
        if (cachedImage) {
          const imageBuffer = Buffer.from(cachedImage, 'base64');
          res.set('Content-Type', 'image/png');
          return res.send(imageBuffer);
        }
      }
      
      // Generate new image
      const imageBuffer = await imageGenerationService.generateImage(prompt, dimensions);
      
      // Cache the image
      if (redisClient) {
        await redisClient.setex(cacheKey, 3600, imageBuffer.toString('base64'));
      }
      
      res.set('Content-Type', 'image/png');
      res.send(imageBuffer);
    } catch (error) {
      logger.error('Image generation error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to generate image'
      });
    }
  }
  
  async compositeImage(req, res) {
    try {
      const { imageUrl, logoUrl, ctaText, dimensions, gradientType } = req.body;
      
      // Fetch image from URL
      const axios = require('axios');
      const imageResponse = await axios.get(imageUrl, { responseType: 'arraybuffer' });
      const imageBuffer = Buffer.from(imageResponse.data);
      
      let finalBuffer = imageBuffer;
      
      // Add gradient if specified
      if (gradientType) {
        finalBuffer = await imageCompositingService.addGradientOverlay(finalBuffer, gradientType);
      }
      
      // Add logo and CTA if provided
      if (logoUrl && ctaText) {
        finalBuffer = await imageCompositingService.overlayBranding(
          finalBuffer,
          logoUrl,
          ctaText,
          dimensions
        );
      }
      
      res.set('Content-Type', 'image/png');
      res.send(finalBuffer);
    } catch (error) {
      logger.error('Image compositing error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to composite image'
      });
    }
  }
  
  async uploadImage(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: 'No image file provided'
        });
      }
      
      const uploadedImage = await imageGenerationService.uploadToCloudinary(req.file.buffer);
      
      res.json({
        success: true,
        data: {
          url: uploadedImage.secure_url,
          publicId: uploadedImage.public_id,
          width: uploadedImage.width,
          height: uploadedImage.height
        }
      });
    } catch (error) {
      logger.error('Image upload error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to upload image'
      });
    }
  }
  
  async getImageVariations(req, res) {
    try {
      const { prompt, numVariations = 4 } = req.body;
      
      const variations = [];
      for (let i = 0; i < numVariations; i++) {
        const imageBuffer = await imageGenerationService.generateImage(
          `${prompt} - variation ${i + 1}`,
          { width: 1080, height: 1080 }
        );
        const uploaded = await imageGenerationService.uploadToCloudinary(imageBuffer);
        variations.push({
          url: uploaded.secure_url,
          publicId: uploaded.public_id
        });
      }
      
      res.json({
        success: true,
        data: variations
      });
    } catch (error) {
      logger.error('Image variations error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to generate variations'
      });
    }
  }
}

module.exports = new ImageController();