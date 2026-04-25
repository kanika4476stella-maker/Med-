const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  genericName: String,
  category: String,
  description: String,
  manufacturer: String,
  searchCount: {
    type: Number,
    default: 0,
  },
  aliases: [String],
});

medicineSchema.index({ name: 'text', genericName: 'text', aliases: 'text' });
medicineSchema.index({ searchCount: -1 });

module.exports = mongoose.model('Medicine', medicineSchema);
