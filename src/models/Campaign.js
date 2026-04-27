const mongoose = require('mongoose');

const campaignSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  prompt: {
    type: String,
    required: true
  },
  brandVoice: {
    type: String,
    enum: ['Witty', 'Professional', 'Urgent', 'Inspirational'],
    default: 'Professional'
  },
  generatedImage: {
    url: String,
    publicId: String
  },
  generatedCopy: {
    headline: String,
    caption: String,
    hashtags: [String],
    cta: String
  },
  finalAsset: {
    url: String,
    dimensions: {
      width: Number,
      height: Number
    }
  },
  brandLogo: {
    url: String,
    publicId: String
  },
  ctaText: {
    type: String,
    default: 'Shop Now'
  },
  platform: {
    type: String,
    enum: ['Instagram', 'LinkedIn', 'Facebook', 'Twitter'],
    default: 'Instagram'
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Campaign', campaignSchema);