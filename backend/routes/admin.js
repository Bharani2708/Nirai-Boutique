const express = require('express');
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const SiteMedia = require('../models/SiteMedia');
const StoreSettings = require('../models/StoreSettings');
const { getStoreSettings } = require('../utils/settings');
const { signAdminToken, requireAdminAuth } = require('../middleware/auth');
const {
  addAdminClient,
  broadcastAdmin,
  broadcastCustomer,
  broadcastPublic,
} = require('../utils/realtime');

const router = express.Router();

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function isBase64Image(str) {
  return typeof str === 'string' && /^data:image\/[a-zA-Z0-9.+-]+;base64,/.test(str);
}

function isBase64Document(str) {
  return (
    typeof str === 'string' &&
    /^data:(image\/[a-zA-Z0-9.+-]+|application\/pdf);base64,/.test(str)
  );
}

// Admin password unlock
router.post('/login', (req, res) => {
  const { password } = req.body || {};
  const expected = process.env.ADMIN_PASSWORD;

  if (!expected) {
    return res.status(500).json({ error: 'ADMIN_PASSWORD is not configured on the server.' });
  }

  if (!password || String(password) !== String(expected)) {
    return res.status(401).json({ error: 'Incorrect admin password. Access locked.' });
  }

  const token = signAdminToken();
  res.json({
    token,
    expiresIn: process.env.ADMIN_JWT_EXPIRES_IN || '7d',
  });
});

// Verify admin token validity
router.get('/verify', requireAdminAuth, (_req, res) => {
  res.json({ ok: true });
});

// Real-time SSE stream for Admin Panel
router.get('/events', requireAdminAuth, (req, res) => {
  addAdminClient(req, res);
});

// Dashboard stats
router.get('/dashboard', requireAdminAuth, async (_req, res) => {
  try {
    const [
      totalProducts,
      totalOrders,
      pendingVerification,
      verifiedOrders,
      packedOrders,
      dispatchedOrders,
      totalCustomers,
      recentOrders,
    ] = await Promise.all([
      Product.countDocuments(),
      Order.countDocuments(),
      Order.countDocuments({ status: 'Pending Verification' }),
      Order.countDocuments({ status: 'Verified' }),
      Order.countDocuments({ status: 'Packed' }),
      Order.countDocuments({ status: 'Dispatched' }),
      User.countDocuments(),
      Order.find().sort({ createdAt: -1 }).limit(5),
    ]);

    res.json({
      stats: {
        totalProducts,
        totalOrders,
        pendingVerification,
        verifiedOrders,
        packedOrders,
        dispatchedOrders,
        totalCustomers,
      },
      recentOrders,
    });
  } catch (err) {
    console.error('Admin dashboard error:', err);
    res.status(500).json({ error: 'Failed to load admin overview.' });
  }
});

// List all products (including inactive)
router.get('/products', requireAdminAuth, async (_req, res) => {
  try {
    const products = await Product.find().sort({ featured: -1, createdAt: -1 });
    res.json({ products });
  } catch (err) {
    console.error('Admin get products error:', err);
    res.status(500).json({ error: 'Failed to load catalog.' });
  }
});

// Create a new product with Base64 image saved in MongoDB
router.post('/products', requireAdminAuth, async (req, res) => {
  try {
    const {
      id,
      name,
      subtitle,
      category,
      price,
      badge,
      featured,
      image,
      sizes,
      colors,
      material,
      origin,
      description,
      care,
      stock,
      active,
    } = req.body || {};

    if (!name || !category || price === undefined) {
      return res.status(400).json({ error: 'Product name, category, and price are required.' });
    }
    if (!isBase64Image(image)) {
      return res.status(400).json({
        error: 'Product image must be uploaded as a valid Base64 image string.',
      });
    }

    const generatedId = id && String(id).trim() ? slugify(id) : `${slugify(name)}-${Date.now().toString().slice(-4)}`;
    const existing = await Product.findOne({ id: generatedId });
    if (existing) {
      return res.status(409).json({ error: `Product with id "${generatedId}" already exists.` });
    }

    const parsedSizes = Array.isArray(sizes)
      ? sizes.map((s) => String(s).trim()).filter(Boolean)
      : String(sizes || 'One Size')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

    const parsedColors = Array.isArray(colors) && colors.length > 0
      ? colors.map((c) => ({
          name: String(c.name || '18k Gold').trim(),
          hex: String(c.hex || '#D4B06A').trim(),
        }))
      : [{ name: '18k Yellow Gold', hex: '#D4B06A' }];

    const product = await Product.create({
      id: generatedId,
      slug: slugify(name) || generatedId,
      name: String(name).trim(),
      subtitle: String(subtitle || '').trim(),
      category: String(category).trim(),
      price: Number(price),
      badge: String(badge || '').trim(),
      featured: Boolean(featured),
      image,
      sizes: parsedSizes.length > 0 ? parsedSizes : ['One Size'],
      colors: parsedColors,
      material: String(material || '').trim(),
      origin: String(origin || '').trim(),
      description: String(description || '').trim(),
      care: String(care || '').trim(),
      stock: Number.isFinite(Number(stock)) ? Math.max(0, Number(stock)) : 10,
      active: active !== false,
    });

    broadcastAdmin('catalog:updated', { id: product.id });
    broadcastPublic('catalog:updated', { id: product.id });
    res.status(201).json({ product });
  } catch (err) {
    console.error('Admin create product error:', err);
    res.status(500).json({ error: 'Unable to create product.' });
  }
});

// Edit product details & Base64 image
router.put('/products/:id', requireAdminAuth, async (req, res) => {
  try {
    const product = await Product.findOne({ id: req.params.id });
    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    const {
      name,
      subtitle,
      category,
      price,
      badge,
      featured,
      image,
      sizes,
      colors,
      material,
      origin,
      description,
      care,
      stock,
      active,
    } = req.body || {};

    if (name !== undefined) {
      product.name = String(name).trim();
      product.slug = slugify(product.name) || product.slug;
    }
    if (subtitle !== undefined) product.subtitle = String(subtitle).trim();
    if (category !== undefined) product.category = String(category).trim();
    if (price !== undefined && Number.isFinite(Number(price))) product.price = Math.max(0, Number(price));
    if (badge !== undefined) product.badge = String(badge).trim();
    if (typeof featured === 'boolean') product.featured = featured;
    if (image !== undefined) {
      if (!isBase64Image(image)) {
        return res.status(400).json({
          error: 'Product image must be a valid Base64 image data URI.',
        });
      }
      product.image = image;
    }
    if (sizes !== undefined) {
      const parsed = Array.isArray(sizes)
        ? sizes.map((s) => String(s).trim()).filter(Boolean)
        : String(sizes)
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
      if (parsed.length > 0) product.sizes = parsed;
    }
    if (Array.isArray(colors) && colors.length > 0) {
      product.colors = colors.map((c) => ({
        name: String(c.name || '18k Gold').trim(),
        hex: String(c.hex || '#D4B06A').trim(),
      }));
    }
    if (material !== undefined) product.material = String(material).trim();
    if (origin !== undefined) product.origin = String(origin).trim();
    if (description !== undefined) product.description = String(description).trim();
    if (care !== undefined) product.care = String(care).trim();
    if (stock !== undefined && Number.isFinite(Number(stock))) product.stock = Math.max(0, Number(stock));
    if (typeof active === 'boolean') product.active = active;

    await product.save();
    broadcastAdmin('catalog:updated', { id: product.id });
    broadcastPublic('catalog:updated', { id: product.id });
    res.json({ product });
  } catch (err) {
    console.error('Admin update product error:', err);
    res.status(500).json({ error: 'Unable to update product.' });
  }
});

// Delete product
router.delete('/products/:id', requireAdminAuth, async (req, res) => {
  try {
    const deleted = await Product.findOneAndDelete({ id: req.params.id });
    if (!deleted) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    broadcastAdmin('catalog:updated', { id: req.params.id });
    broadcastPublic('catalog:updated', { id: req.params.id });
    res.json({ deletedId: req.params.id });
  } catch (err) {
    console.error('Admin delete product error:', err);
    res.status(500).json({ error: 'Unable to delete product.' });
  }
});

// List site editorial/category Base64 media
router.get('/media', requireAdminAuth, async (_req, res) => {
  try {
    const items = await SiteMedia.find().sort({ key: 1 });
    res.json({ media: items });
  } catch (err) {
    console.error('Admin get media error:', err);
    res.status(500).json({ error: 'Unable to load site media.' });
  }
});

// Update site editorial/category Base64 image
router.put('/media/:key', requireAdminAuth, async (req, res) => {
  try {
    const { image, title } = req.body || {};
    if (!isBase64Image(image)) {
      return res.status(400).json({ error: 'Image must be a valid Base64 image data URI.' });
    }

    const doc = await SiteMedia.findOneAndUpdate(
      { key: req.params.key },
      {
        $set: {
          image,
          ...(title ? { title: String(title).trim() } : {}),
        },
      },
      { new: true }
    );

    if (!doc) {
      return res.status(404).json({ error: 'Media key not found.' });
    }

    broadcastAdmin('media:updated', { key: req.params.key });
    broadcastPublic('media:updated', { key: req.params.key });
    res.json({ media: doc });
  } catch (err) {
    console.error('Admin update media error:', err);
    res.status(500).json({ error: 'Unable to update site media.' });
  }
});

// List all customer orders
router.get('/orders', requireAdminAuth, async (req, res) => {
  try {
    const { status, search } = req.query;
    const filter = {};
    if (status && status !== 'All') {
      filter.status = status;
    }
    if (search && String(search).trim()) {
      const q = String(search).trim();
      const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { orderNumber: regex },
        { 'customer.fullName': regex },
        { 'customer.email': regex },
        { 'customer.mobile': regex },
        { 'parcelDetails.trackingNumber': regex },
      ];
    }

    const orders = await Order.find(filter).sort({ createdAt: -1 });
    res.json({
      orders,
      statuses: Order.ORDER_STATUSES,
    });
  } catch (err) {
    console.error('Admin get orders error:', err);
    res.status(500).json({ error: 'Unable to load orders.' });
  }
});

// Get single order details
router.get('/orders/:orderNumber', requireAdminAuth, async (req, res) => {
  try {
    const order = await Order.findOne({ orderNumber: req.params.orderNumber });
    if (!order) {
      return res.status(404).json({ error: 'Order not found.' });
    }
    res.json({ order, statuses: Order.ORDER_STATUSES });
  } catch (err) {
    console.error('Admin get order error:', err);
    res.status(500).json({ error: 'Unable to load order.' });
  }
});

// Update order status & parcel service tracking details
router.patch('/orders/:orderNumber/status', requireAdminAuth, async (req, res) => {
  try {
    const order = await Order.findOne({ orderNumber: req.params.orderNumber });
    if (!order) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    const { status, note, serviceName, trackingNumber, parcelNotes } = req.body || {};

    if (status && !Order.ORDER_STATUSES.includes(status)) {
      return res.status(400).json({ error: `Invalid order status: ${status}` });
    }

    if (status && status !== order.status) {
      order.status = status;
      order.statusHistory.push({
        status,
        note: String(note || `Order marked as ${status}`).trim(),
        updatedBy: 'admin',
        updatedAt: new Date(),
      });
    } else if (note && String(note).trim()) {
      order.statusHistory.push({
        status: order.status,
        note: String(note).trim(),
        updatedBy: 'admin',
        updatedAt: new Date(),
      });
    }

    if (serviceName !== undefined || trackingNumber !== undefined || parcelNotes !== undefined) {
      order.parcelDetails = {
        serviceName:
          serviceName !== undefined ? String(serviceName).trim() : order.parcelDetails?.serviceName || '',
        trackingNumber:
          trackingNumber !== undefined
            ? String(trackingNumber).trim()
            : order.parcelDetails?.trackingNumber || '',
        notes:
          parcelNotes !== undefined ? String(parcelNotes).trim() : order.parcelDetails?.notes || '',
        dispatchedAt:
          status === 'Dispatched'
            ? new Date()
            : order.parcelDetails?.dispatchedAt || null,
      };
    }

    await order.save();
    broadcastAdmin('order:updated', { orderNumber: order.orderNumber });
    broadcastCustomer(order.userId, 'order:updated', { order });
    res.json({ order });
  } catch (err) {
    console.error('Admin update order status error:', err);
    res.status(500).json({ error: 'Unable to update order status.' });
  }
});

// Upload transport bill as Base64 string in MongoDB
router.post('/orders/:orderNumber/transport-bill', requireAdminAuth, async (req, res) => {
  try {
    const order = await Order.findOne({ orderNumber: req.params.orderNumber });
    if (!order) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    const { fileName, mimeType, base64Data, serviceName, trackingNumber } = req.body || {};
    if (!isBase64Document(base64Data)) {
      return res.status(400).json({
        error: 'Transport bill must be a Base64 encoded image (PNG/JPG/WEBP) or PDF file.',
      });
    }

    const detectedMime =
      mimeType || base64Data.slice(5, base64Data.indexOf(';')) || 'image/jpeg';

    order.transportBill = {
      fileName: String(fileName || `${order.orderNumber}-transport-bill`).trim(),
      mimeType: detectedMime,
      base64Data,
      uploadedAt: new Date(),
    };

    if (serviceName !== undefined || trackingNumber !== undefined) {
      order.parcelDetails = {
        ...order.parcelDetails,
        serviceName:
          serviceName !== undefined ? String(serviceName).trim() : order.parcelDetails?.serviceName || '',
        trackingNumber:
          trackingNumber !== undefined
            ? String(trackingNumber).trim()
            : order.parcelDetails?.trackingNumber || '',
      };
    }

    order.statusHistory.push({
      status: order.status,
      note: `Transport bill uploaded (${order.transportBill.fileName})`,
      updatedBy: 'admin',
      updatedAt: new Date(),
    });

    await order.save();
    broadcastAdmin('order:updated', { orderNumber: order.orderNumber });
    broadcastCustomer(order.userId, 'order:updated', { order });
    res.json({ order });
  } catch (err) {
    console.error('Admin upload transport bill error:', err);
    res.status(500).json({ error: 'Unable to upload transport bill.' });
  }
});

// Remove transport bill
router.delete('/orders/:orderNumber/transport-bill', requireAdminAuth, async (req, res) => {
  try {
    const order = await Order.findOne({ orderNumber: req.params.orderNumber });
    if (!order) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    order.transportBill = {
      fileName: '',
      mimeType: '',
      base64Data: '',
      uploadedAt: null,
    };
    await order.save();
    broadcastAdmin('order:updated', { orderNumber: order.orderNumber });
    broadcastCustomer(order.userId, 'order:updated', { order });
    res.json({ order });
  } catch (err) {
    console.error('Admin delete transport bill error:', err);
    res.status(500).json({ error: 'Unable to remove transport bill.' });
  }
});

// Get store & WhatsApp settings
router.get('/settings', requireAdminAuth, async (_req, res) => {
  try {
    const settings = await getStoreSettings();
    res.json({ settings });
  } catch (err) {
    console.error('Admin get settings error:', err);
    res.status(500).json({ error: 'Unable to load store settings.' });
  }
});

// Update WhatsApp number and shipping settings
router.put('/settings', requireAdminAuth, async (req, res) => {
  try {
    const {
      whatsappNumber,
      storeName,
      complimentaryShippingThreshold,
      standardShippingFee,
    } = req.body || {};

    const cleanedWa = String(whatsappNumber || '').replace(/[^\d]/g, '').trim();
    if (cleanedWa.length < 10 || cleanedWa.length > 15) {
      return res.status(400).json({
        error: 'Please enter a valid WhatsApp number with country code (10–15 digits, e.g., 919876543210).',
      });
    }

    const updated = await StoreSettings.findOneAndUpdate(
      { key: 'default' },
      {
        $set: {
          whatsappNumber: cleanedWa,
          ...(storeName ? { storeName: String(storeName).trim() } : {}),
          ...(complimentaryShippingThreshold !== undefined
            ? { complimentaryShippingThreshold: Math.max(0, Number(complimentaryShippingThreshold)) }
            : {}),
          ...(standardShippingFee !== undefined
            ? { standardShippingFee: Math.max(0, Number(standardShippingFee)) }
            : {}),
          currencySymbol: '₹',
        },
      },
      { new: true, upsert: true }
    );

    broadcastAdmin('settings:updated', {});
    broadcastPublic('settings:updated', {});
    res.json({ settings: updated });
  } catch (err) {
    console.error('Admin update settings error:', err);
    res.status(500).json({ error: 'Unable to update store settings.' });
  }
});

module.exports = router;
