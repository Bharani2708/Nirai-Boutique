const mongoose = require('mongoose');

const StoreSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'default' },
    storeName: { type: String, default: 'Vetrii Boutique', trim: true },
    whatsappNumber: { type: String, required: true, trim: true },
    currencySymbol: { type: String, default: '₹', trim: true },
    complimentaryShippingThreshold: { type: Number, default: 450, min: 0 },
    standardShippingFee: { type: Number, default: 25, min: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('StoreSettings', StoreSettingsSchema);
