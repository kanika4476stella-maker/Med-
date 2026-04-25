const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const storeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Store name is required'],
    trim: true,
    maxlength: [200, 'Store name cannot exceed 200 characters'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false,
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true,
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      required: true,
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true,
    },
    address: {
      type: String,
      required: true,
    },
    city: String,
    state: String,
    pincode: String,
  },
  isOpen: {
    type: Boolean,
    default: true,
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  isOnline: {
    type: Boolean,
    default: false,
  },
  socketId: String,
  rating: {
    average: { type: Number, default: 0 },
    count: { type: Number, default: 0 },
  },
  operatingHours: {
    open: { type: String, default: '09:00' },
    close: { type: String, default: '22:00' },
    days: { type: [String], default: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] },
  },
  licenseNumber: String,
  description: String,
  avatar: String,
  stats: {
    totalRequests: { type: Number, default: 0 },
    availableResponses: { type: Number, default: 0 },
    notAvailableResponses: { type: Number, default: 0 },
    avgResponseTime: { type: Number, default: 0 }, // in seconds
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// 2dsphere index for geospatial queries
storeSchema.index({ location: '2dsphere' });

// Hash password before saving
storeSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

// Compare password method
storeSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('Store', storeSchema);
