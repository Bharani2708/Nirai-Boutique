require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { initDatabase, getStorageMode } = require('./db');
const Product = require('./models/Product');
const SiteMedia = require('./models/SiteMedia');
const Subscriber = require('./models/Subscriber');
const { getStoreSettings } = require('./utils/settings');
const { addPublicClient } = require('./utils/realtime');
const authRoutes = require('./routes/auth');
const orderRoutes = require('./routes/orders');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = Number(process.env.PORT || 5000);

const allowedOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
  })
);

app.use(express.json({ limit: process.env.JSON_BODY_LIMIT || '25mb' }));
app.use(express.urlencoded({ extended: true, limit: process.env.JSON_BODY_LIMIT || '25mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    brand: process.env.STORE_NAME || 'Vetrii Boutique',
    storage: getStorageMode(),
  });
});

// Public real-time SSE stream for catalog, media & store settings updates
app.get('/api/events', (req, res) => {
  addPublicClient(req, res);
});

// Public store configuration sourced from StoreSettings / .env
app.get('/api/config', async (_req, res) => {
  try {
    const settings = await getStoreSettings();
    res.json({
      storeName: settings.storeName || process.env.STORE_NAME || 'Vetrii Boutique',
      whatsappNumber: settings.whatsappNumber || process.env.WHATSAPP_NUMBER || '919876543210',
      currencySymbol: settings.currencySymbol || process.env.CURRENCY_SYMBOL || '₹',
      complimentaryShippingThreshold: Number(settings.complimentaryShippingThreshold ?? 450),
      standardShippingFee: Number(settings.standardShippingFee ?? 25),
      promoCodes: ['ATELIER10', 'SELENE15'],
    });
  } catch (err) {
    console.error('Error fetching config:', err);
    res.status(500).json({ error: 'Unable to load store configuration.' });
  }
});

// Serve all editorial / category Base64 images from MongoDB
app.get('/api/media', async (_req, res) => {
  try {
    const docs = await SiteMedia.find({}, { _id: 0, key: 1, title: 1, section: 1, image: 1 }).lean();
    const mediaMap = {};
    for (const doc of docs) {
      mediaMap[doc.key] = doc.image;
    }
    res.json({ media: mediaMap, items: docs });
  } catch (err) {
    console.error('Error fetching site media:', err);
    res.status(500).json({ error: 'Unable to load atelier media.' });
  }
});

// Public catalog endpoints (all product images are Base64 strings from MongoDB)
app.get('/api/products', async (req, res) => {
  try {
    const { category, search, sort } = req.query;
    const filter = { active: { $ne: false } };

    if (category && category !== 'All') {
      filter.category = new RegExp(`^${String(category).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
    }

    if (search && String(search).trim()) {
      const regex = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { name: regex },
        { subtitle: regex },
        { category: regex },
        { material: regex },
      ];
    }

    let sortObj = { featured: -1, createdAt: 1 };
    if (sort === 'price-asc') {
      sortObj = { price: 1 };
    } else if (sort === 'price-desc') {
      sortObj = { price: -1 };
    }

    const products = await Product.find(filter, { _id: 0 }).sort(sortObj).lean();
    res.json({ products });
  } catch (err) {
    console.error('Error fetching products:', err);
    res.status(500).json({ error: 'Unable to load curated catalog.' });
  }
});

app.get('/api/products/:id', async (req, res) => {
  try {
    const product = await Product.findOne(
      { id: req.params.id, active: { $ne: false } },
      { _id: 0 }
    ).lean();

    if (!product) {
      return res.status(404).json({ error: 'Piece not found in our atelier catalog.' });
    }
    res.json({ product });
  } catch (err) {
    console.error('Error fetching product:', err);
    res.status(500).json({ error: 'Unable to retrieve piece details.' });
  }
});

app.post('/api/newsletter', async (req, res) => {
  try {
    const { email } = req.body || {};
    if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const normalized = email.trim().toLowerCase();
    const existing = await Subscriber.findOne({ email: normalized });
    if (!existing) {
      await Subscriber.create({ email: normalized });
    }

    res.status(201).json({
      message: existing
        ? 'You are already part of our Private Atelier Circle.'
        : 'Welcome to the Maison Sélène Private Atelier Circle.',
    });
  } catch (err) {
    console.error('Error subscribing to newsletter:', err);
    res.status(500).json({ error: 'Unable to process subscription right now.' });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

initDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Vetrii Boutique API listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('[db] Fatal MongoDB connection error:', err.message);
    process.exit(1);
  });
