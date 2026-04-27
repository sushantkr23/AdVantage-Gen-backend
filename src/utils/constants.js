module.exports = {
  PLATFORMS: {
    INSTAGRAM: {
      name: 'Instagram',
      dimensions: { width: 1080, height: 1080 },
      captionLimit: 2200,
      hashtagLimit: 30
    },
    LINKEDIN: {
      name: 'LinkedIn',
      dimensions: { width: 1200, height: 627 },
      captionLimit: 3000,
      hashtagLimit: 3
    },
    FACEBOOK: {
      name: 'Facebook',
      dimensions: { width: 1200, height: 628 },
      captionLimit: 63206,
      hashtagLimit: 30
    },
    TWITTER: {
      name: 'Twitter',
      dimensions: { width: 1024, height: 512 },
      captionLimit: 280,
      hashtagLimit: 2
    }
  },
  
  BRAND_VOICES: ['Witty', 'Professional', 'Urgent', 'Inspirational'],
  
  DEFAULT_CTA: 'Shop Now',
  
  IMAGE_FORMATS: ['image/jpeg', 'image/png', 'image/webp'],
  
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  
  CACHE_TTL: {
    IMAGES: 3600, // 1 hour
    TEXT: 86400, // 24 hours
    CAMPAIGNS: 3600 // 1 hour
  },
  
  RATE_LIMITS: {
    FREE: 10, // 10 requests per day
    PRO: 100, // 100 requests per day
    ENTERPRISE: 1000 // 1000 requests per day
  },
  
  SUBSCRIPTION_PLANS: {
    FREE: {
      name: 'Free',
      monthlyLimit: 10,
      price: 0
    },
    PRO: {
      name: 'Pro',
      monthlyLimit: 100,
      price: 29.99
    },
    ENTERPRISE: {
      name: 'Enterprise',
      monthlyLimit: Infinity,
      price: 99.99
    }
  },
  
  API_ENDPOINTS: {
    HUGGINGFACE: 'https://api-inference.huggingface.co/models',
    GEMINI: 'https://generativelanguage.googleapis.com/v1beta'
  },
  
  DEFAULT_MODELS: {
    IMAGE: 'stabilityai/stable-diffusion-2-1',
    TEXT: 'gemini-pro'
  }
};