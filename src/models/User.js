const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a name'],
    trim: true,
    maxlength: [50, 'Name cannot be more than 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Please provide an email'],
    unique: true,
    lowercase: true,
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email']
  },
  password: {
    type: String,
    minlength: 6,
    select: false
  },
  googleId: { type: String, default: null },
  avatar: { type: String, default: null },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },

  // OTP for password reset
  resetOtp: { type: String, select: false },
  resetOtpExpiry: { type: Date, select: false },
  resetOtpVerified: { type: Boolean, default: false, select: false },

  subscription: {
    plan: { type: String, enum: ['free', 'pro', 'enterprise'], default: 'free' },
    expiresAt: Date,
    campaignsGenerated: { type: Number, default: 0 },
    monthlyLimit: { type: Number, default: 10 }
  },
  preferences: {
    defaultBrandVoice: {
      type: String,
      enum: ['Witty', 'Professional', 'Urgent', 'Inspirational'],
      default: 'Professional'
    },
    defaultPlatform: {
      type: String,
      enum: ['Instagram', 'LinkedIn', 'Facebook', 'Twitter'],
      default: 'Instagram'
    },
    defaultCta: { type: String, default: 'Shop Now' }
  },
  lastLogin: Date,
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.canGenerateCampaign = function () {
  if (this.subscription.plan === 'enterprise') return true;
  if (this.subscription.expiresAt && this.subscription.expiresAt < new Date()) return false;
  return this.subscription.campaignsGenerated < this.subscription.monthlyLimit;
};

userSchema.methods.incrementCampaignCount = async function () {
  this.subscription.campaignsGenerated += 1;
  await this.save();
};

module.exports = mongoose.model('User', userSchema);
