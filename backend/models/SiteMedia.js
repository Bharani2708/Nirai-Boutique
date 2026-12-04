const mongoose = require('mongoose');

const SiteMediaSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, trim: true, index: true },
    title: { type: String, default: '', trim: true },
    section: { type: String, default: 'editorial', trim: true },
    // Stored strictly as a Base64 Data URI string in MongoDB
    image: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SiteMedia', SiteMediaSchema);
