const Campaign = require('../models/Campaign');
const User = require('../models/User');
const imageGenerationService = require('../services/imageGenerationService');
const textGenerationService = require('../services/textGenerationService');
const imageCompositingService = require('../services/imageCompositingService');
const logger = require('../utils/logger');
const { getRedisClient } = require('../config/redis');

class CampaignController {
  async createCampaign(req, res) {
    try {
      const { prompt, brandVoice, platform, ctaText } = req.body;
      const logoBuffer = req.file ? req.file.buffer : null;
      
      // Check user limits
      if (!req.user.canGenerateCampaign()) {
        return res.status(403).json({
          success: false,
          error: 'Monthly campaign limit reached. Please upgrade your plan.'
        });
      }
      
      // Create campaign record
      const campaign = new Campaign({
        user: req.user.id,
        prompt,
        brandVoice,
        platform,
        ctaText: ctaText || 'Shop Now',
        brandLogo: logoBuffer ? { url: 'uploaded' } : null,
        status: 'processing'
      });
      
      await campaign.save();
      
      // Start parallel generation
      const [imageBuffer, copy] = await Promise.all([
        imageGenerationService.generateImage(prompt),
        textGenerationService.generateCampaignCopy(prompt, brandVoice)
      ]);
      
      // Update campaign with generated copy
      campaign.generatedCopy = copy;
      await campaign.save();
      
      // Composite image with logo and CTA
      let finalImageBuffer = imageBuffer;
      if (logoBuffer) {
        finalImageBuffer = await imageCompositingService.overlayBranding(
          imageBuffer,
          logoBuffer,
          ctaText || 'Shop Now',
          { width: 1080, height: 1080 }
        );
      }
      
      // Upload final image to cloud
      const uploadedImage = await imageGenerationService.uploadToCloudinary(finalImageBuffer);
      
      // Update campaign with final asset
      campaign.generatedImage = {
        url: uploadedImage.secure_url,
        publicId: uploadedImage.public_id
      };
      campaign.finalAsset = {
        url: uploadedImage.secure_url,
        dimensions: {
          width: uploadedImage.width,
          height: uploadedImage.height
        }
      };
      campaign.status = 'completed';
      await campaign.save();
      
      // Increment user campaign count
      await req.user.incrementCampaignCount();
      
      // Emit socket event for real-time update
      const io = req.app.get('io');
      io.to(`campaign-${campaign._id}`).emit('campaign-completed', {
        campaignId: campaign._id,
        asset: campaign.finalAsset,
        copy: campaign.generatedCopy
      });
      
      res.status(201).json({
        success: true,
        data: campaign
      });
      
    } catch (error) {
      logger.error('Campaign creation error:', error);
      
      // Update campaign status to failed if it exists
      if (req.body && req.body.prompt) {
        await Campaign.findOneAndUpdate(
          { user: req.user.id, prompt: req.body.prompt, status: 'processing' },
          { status: 'failed' }
        );
      }
      
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to generate campaign'
      });
    }
  }
  
  async getCampaigns(req, res) {
    try {
      const { page = 1, limit = 20, status, platform } = req.query;
      const skip = (page - 1) * limit;
      
      const query = { user: req.user.id };
      if (status) query.status = status;
      if (platform) query.platform = platform;
      
      const campaigns = await Campaign.find(query)
        .sort('-createdAt')
        .skip(skip)
        .limit(parseInt(limit));
      
      const total = await Campaign.countDocuments(query);
      
      res.json({
        success: true,
        data: campaigns,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      logger.error('Get campaigns error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
  
  async getCampaign(req, res) {
    try {
      const campaign = await Campaign.findOne({
        _id: req.params.id,
        user: req.user.id
      });
      
      if (!campaign) {
        return res.status(404).json({
          success: false,
          error: 'Campaign not found'
        });
      }
      
      res.json({
        success: true,
        data: campaign
      });
    } catch (error) {
      logger.error('Get campaign error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
  
  async updateCampaign(req, res) {
    try {
      const { name, status, platform, ctaText } = req.body;
      
      const campaign = await Campaign.findOne({
        _id: req.params.id,
        user: req.user.id
      });
      
      if (!campaign) {
        return res.status(404).json({
          success: false,
          error: 'Campaign not found'
        });
      }
      
      if (name) campaign.name = name;
      if (status) campaign.status = status;
      if (platform) campaign.platform = platform;
      if (ctaText) campaign.ctaText = ctaText;
      
      await campaign.save();
      
      res.json({
        success: true,
        data: campaign
      });
    } catch (error) {
      logger.error('Update campaign error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
  
  async deleteCampaign(req, res) {
    try {
      const campaign = await Campaign.findOneAndDelete({
        _id: req.params.id,
        user: req.user.id
      });
      
      if (!campaign) {
        return res.status(404).json({
          success: false,
          error: 'Campaign not found'
        });
      }
      
      res.json({
        success: true,
        message: 'Campaign deleted successfully'
      });
    } catch (error) {
      logger.error('Delete campaign error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
  
  async regenerateImage(req, res) {
    try {
      const campaign = await Campaign.findOne({
        _id: req.params.id,
        user: req.user.id
      });
      
      if (!campaign) {
        return res.status(404).json({
          success: false,
          error: 'Campaign not found'
        });
      }
      
      // Generate new image
      const imageBuffer = await imageGenerationService.generateImage(campaign.prompt);
      
      let finalImageBuffer = imageBuffer;
      if (campaign.brandLogo && campaign.brandLogo.url) {
        finalImageBuffer = await imageCompositingService.overlayBranding(
          imageBuffer,
          campaign.brandLogo.url,
          campaign.ctaText,
          { width: 1080, height: 1080 }
        );
      }
      
      const uploadedImage = await imageGenerationService.uploadToCloudinary(finalImageBuffer);
      
      campaign.generatedImage = {
        url: uploadedImage.secure_url,
        publicId: uploadedImage.public_id
      };
      campaign.finalAsset = {
        url: uploadedImage.secure_url,
        dimensions: {
          width: uploadedImage.width,
          height: uploadedImage.height
        }
      };
      await campaign.save();
      
      res.json({
        success: true,
        data: campaign
      });
    } catch (error) {
      logger.error('Regenerate image error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
  
  async regenerateCopy(req, res) {
    try {
      const campaign = await Campaign.findOne({
        _id: req.params.id,
        user: req.user.id
      });
      
      if (!campaign) {
        return res.status(404).json({
          success: false,
          error: 'Campaign not found'
        });
      }
      
      const copy = await textGenerationService.generateCampaignCopy(
        campaign.prompt,
        campaign.brandVoice
      );
      
      campaign.generatedCopy = copy;
      await campaign.save();
      
      res.json({
        success: true,
        data: campaign
      });
    } catch (error) {
      logger.error('Regenerate copy error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
  
  async duplicateCampaign(req, res) {
    try {
      const originalCampaign = await Campaign.findOne({
        _id: req.params.id,
        user: req.user.id
      });
      
      if (!originalCampaign) {
        return res.status(404).json({
          success: false,
          error: 'Campaign not found'
        });
      }
      
      // Create duplicate
      const duplicatedCampaign = new Campaign({
        user: req.user.id,
        prompt: originalCampaign.prompt,
        brandVoice: originalCampaign.brandVoice,
        platform: originalCampaign.platform,
        ctaText: originalCampaign.ctaText,
        brandLogo: originalCampaign.brandLogo,
        status: 'pending',
        name: `${originalCampaign.name || 'Campaign'} (Copy)`
      });
      
      await duplicatedCampaign.save();
      
      res.status(201).json({
        success: true,
        data: duplicatedCampaign
      });
    } catch (error) {
      logger.error('Duplicate campaign error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
  
  async getCampaignStats(req, res) {
    try {
      const stats = await Campaign.aggregate([
        { $match: { user: req.user._id } },
        { $group: {
          _id: '$status',
          count: { $sum: 1 }
        }}
      ]);
      
      const platformStats = await Campaign.aggregate([
        { $match: { user: req.user._id } },
        { $group: {
          _id: '$platform',
          count: { $sum: 1 }
        }}
      ]);
      
      const monthlyStats = await Campaign.aggregate([
        { $match: { user: req.user._id } },
        { $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }},
        { $sort: { '_id.year': -1, '_id.month': -1 } },
        { $limit: 12 }
      ]);
      
      res.json({
        success: true,
        data: {
          status: stats,
          platforms: platformStats,
          monthly: monthlyStats,
          total: await Campaign.countDocuments({ user: req.user._id }),
          remaining: req.user.subscription.monthlyLimit - req.user.subscription.campaignsGenerated
        }
      });
    } catch (error) {
      logger.error('Get campaign stats error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
}

module.exports = new CampaignController();