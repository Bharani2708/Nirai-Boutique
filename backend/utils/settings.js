const StoreSettings = require('../models/StoreSettings');

async function getStoreSettings() {
  let doc = await StoreSettings.findOne({ key: 'default' }).lean();
  if (!doc) {
    doc = await StoreSettings.create({
      key: 'default',
      storeName: process.env.STORE_NAME || 'Vetrii Boutique',
      whatsappNumber: process.env.WHATSAPP_NUMBER || '919876543210',
      currencySymbol: process.env.CURRENCY_SYMBOL || '₹',
      complimentaryShippingThreshold: Number(process.env.COMPLIMENTARY_SHIPPING_THRESHOLD || 450),
      standardShippingFee: Number(process.env.STANDARD_SHIPPING_FEE || 25),
    });
    doc = doc.toObject();
  }
  return doc;
}

module.exports = { getStoreSettings };
