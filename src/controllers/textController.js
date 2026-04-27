const textGenerationService = require('../services/textGenerationService');
const logger = require('../utils/logger');
const { getRedisClient } = require('../config/redis');

class TextController {
  async generateCopy(req, res) {
    try {
      const { prompt, brandVoice } = req.body;
      
      // Check cache
      const redisClient = getRedisClient();
      const cacheKey = `copy:${prompt}:${brandVoice}`;
      
      if (redisClient) {
        const cachedCopy = await redisClient.get(cacheKey);
        if (cachedCopy) {
          return res.json({
            success: true,
            data: JSON.parse(cachedCopy)
          });
        }
      }
      
      // Generate new copy
      const copy = await textGenerationService.generateCampaignCopy(prompt, brandVoice);
      
      // Cache the result
      if (redisClient) {
        await redisClient.setex(cacheKey, 86400, JSON.stringify(copy));
      }
      
      res.json({
        success: true,
        data: copy
      });
    } catch (error) {
      logger.error('Text generation error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to generate copy'
      });
    }
  }
  
  async generateMultipleVariations(req, res) {
    try {
      const { prompt, brandVoices = ['Witty', 'Professional', 'Urgent', 'Inspirational'] } = req.body;
      
      const variations = {};
      for (const voice of brandVoices) {
        const copy = await textGenerationService.generateCampaignCopy(prompt, voice);
        variations[voice] = copy;
      }
      
      res.json({
        success: true,
        data: variations
      });
    } catch (error) {
      logger.error('Multiple variations error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to generate variations'
      });
    }
  }
  
  async improveCopy(req, res) {
    try {
      const { originalCopy, improvements } = req.body;
      
      const improvementPrompt = `
        Original copy: ${JSON.stringify(originalCopy)}
        Improvements needed: ${improvements}
        Please provide improved version maintaining the same JSON structure.
      `;
      
      const improvedCopy = await textGenerationService.generateCampaignCopy(improvementPrompt, 'Professional');
      
      res.json({
        success: true,
        data: improvedCopy
      });
    } catch (error) {
      logger.error('Copy improvement error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to improve copy'
      });
    }
  }
  
  async analyzeCopy(req, res) {
    try {
      const { copy } = req.body;
      
      const analysisPrompt = `
        Analyze this ad copy for effectiveness:
        ${JSON.stringify(copy)}
        
        Provide analysis on:
        1. Readability score (1-10)
        2. Emotional impact (1-10)
        3. Clarity (1-10)
        4. Suggested improvements
        
        Format as JSON.
      `;
      
      const analysis = await textGenerationService.generateCampaignCopy(analysisPrompt, 'Professional');
      
      res.json({
        success: true,
        data: analysis
      });
    } catch (error) {
      logger.error('Copy analysis error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to analyze copy'
      });
    }
  }
}

module.exports = new TextController();