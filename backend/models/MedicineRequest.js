const mongoose = require('mongoose');

const medicineRequestSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  medicineName: {
    type: String,
    required: true,
    trim: true,
  },
  userLocation: {
    type: {
      type: String,
      enum: ['Point'],
    },
    coordinates: [Number], // [longitude, latitude]
    address: String,
  },
  radius: {
    type: Number,
    default: 5000, // 5 km in meters
  },
  status: {
    type: String,
    enum: ['searching', 'responses_received', 'completed', 'cancelled', 'expired'],
    default: 'searching',
  },
  storesNotified: [
    {
      store: { type: mongoose.Schema.Types.ObjectId, ref: 'Store' },
      notifiedAt: { type: Date, default: Date.now },
    },
  ],
  responses: [
    {
      store: { type: mongoose.Schema.Types.ObjectId, ref: 'Store' },
      storeName: String,
      storeAddress: String,
      storePhone: String,
      distance: Number, // in meters
      status: {
        type: String,
        enum: ['available', 'not_available', 'pending'],
        default: 'pending',
      },
      responseTime: Number, // in seconds
      respondedAt: Date,
      notes: String,
    },
  ],
  selectedStore: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Store',
  },
  isEmergency: {
    type: Boolean,
    default: false,
  },
  expiresAt: {
    type: Date,
    default: () => new Date(Date.now() + 15 * 60 * 1000), // 15 minutes
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

medicineRequestSchema.index({ userLocation: '2dsphere' });
medicineRequestSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('MedicineRequest', medicineRequestSchema);
