const fs = require('fs');
const path = require('path');
const Product = require('../models/Product');
const SiteMedia = require('../models/SiteMedia');
const StoreSettings = require('../models/StoreSettings');
const SEED_PRODUCTS = require('../data/products');

const ASSETS_DIR = path.join(__dirname, '..', 'seed-assets');

function fileToBase64DataUri(fileName) {
  const cleanName = path.basename(fileName);
  const fullPath = path.join(ASSETS_DIR, cleanName);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Seed image asset not found: ${fullPath}`);
  }
  const buffer = fs.readFileSync(fullPath);
  const ext = path.extname(cleanName).toLowerCase();
  const mime =
    ext === '.png'
      ? 'image/png'
      : ext === '.webp'
        ? 'image/webp'
        : 'image/jpeg';
  return `data:${mime};base64,${buffer.toString('base64')}`;
}

const SEED_SITE_MEDIA = [
  {
    key: 'hero-jewelry',
    title: 'Hero Editorial Portrait',
    section: 'hero',
    fileName: 'hero-jewelry.jpg',
  },
  {
    key: 'atelier-jewelry',
    title: 'Nirai Boutique Display Showcase',
    section: 'atelier',
    fileName: 'atelier-jewelry.jpg',
  },
  {
    key: 'cat-bangles',
    title: 'Bracelets & Cuffs Showcase',
    section: 'categories',
    fileName: 'prod-bangle-cuff.jpg',
  },
  {
    key: 'cat-necklaces',
    title: 'Chains & Pendants Showcase',
    section: 'categories',
    fileName: 'prod-pendant-necklace.jpg',
  },
  {
    key: 'cat-rings',
    title: 'Rings & Anklets Showcase',
    section: 'categories',
    fileName: 'prod-signet-ring.jpg',
  },
  {
    key: 'cat-earrings',
    title: 'Earrings & Hair Clips Showcase',
    section: 'categories',
    fileName: 'prod-gold-earrings.jpg',
  },
];

async function seedDatabase() {
  // Seed products only if collection is empty (preserves all admin edits!)
  const productCount = await Product.countDocuments();
  if (productCount === 0) {
    const docs = SEED_PRODUCTS.map((item) => ({
      ...item,
      image: fileToBase64DataUri(item.image),
      active: true,
    }));
    await Product.insertMany(docs);
    console.log(`[seed] Seeded ${docs.length} jewelry products with Base64 images into MongoDB.`);
  } else {
    // Ensure any existing legacy path-only images are upgraded to Base64 strings
    const legacyProducts = await Product.find({
      image: { $not: /^data:/ },
    });
    for (const prod of legacyProducts) {
      try {
        prod.image = fileToBase64DataUri(prod.image);
        await prod.save();
      } catch {
        // Ignore if file doesn't match a seed asset
      }
    }
  }

  // Seed missing SiteMedia keys without overwriting admin-edited media
  for (const mediaDef of SEED_SITE_MEDIA) {
    const exists = await SiteMedia.findOne({ key: mediaDef.key }).select('_id');
    if (!exists) {
      await SiteMedia.create({
        key: mediaDef.key,
        title: mediaDef.title,
        section: mediaDef.section,
        image: fileToBase64DataUri(mediaDef.fileName),
      });
      console.log(`[seed] Seeded site media "${mediaDef.key}" as Base64 in MongoDB.`);
    }
  }

  // Seed default StoreSettings from .env if not created yet
  const existingSettings = await StoreSettings.findOne({ key: 'default' }).select('_id');
  if (!existingSettings) {
    await StoreSettings.create({
      key: 'default',
      storeName: process.env.STORE_NAME || 'Nirai Boutique',
      whatsappNumber: process.env.WHATSAPP_NUMBER || '919876543210',
      currencySymbol: process.env.CURRENCY_SYMBOL || '₹',
      complimentaryShippingThreshold: Number(process.env.COMPLIMENTARY_SHIPPING_THRESHOLD || 450),
      standardShippingFee: Number(process.env.STANDARD_SHIPPING_FEE || 25),
    });
    console.log('[seed] Initialized StoreSettings from .env.');
  }
}

module.exports = {
  seedDatabase,
  fileToBase64DataUri,
};
