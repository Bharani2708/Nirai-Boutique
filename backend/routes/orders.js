const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { requireCustomerAuth } = require('../middleware/auth');
const { getStoreSettings } = require('../utils/settings');
const { addCustomerClient, broadcastAdmin, broadcastCustomer } = require('../utils/realtime');

const router = express.Router();

const PROMO_CODES = {
  ATELIER10: 0.1,
  SELENE15: 0.15,
};

// Create an authenticated customer order (WhatsApp verification workflow, no payment gateway)
router.post('/', requireCustomerAuth, async (req, res) => {
  try {
    const { customer, items, promoCode, giftNote, saveAddress, addressLabel } = req.body || {};

    if (
      !customer ||
      !customer.fullName ||
      !customer.email ||
      !customer.mobile ||
      !(customer.addressLine1 || customer.address) ||
      !customer.city
    ) {
      return res.status(400).json({
        error: 'Please complete all required delivery details (name, email, mobile, address, city).',
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Your shopping bag is empty.' });
    }

    const verifiedItems = [];
    let subtotal = 0;

    for (const item of items) {
      const product = await Product.findOne({ id: item.productId, active: { $ne: false } });
      if (!product) {
        return res.status(400).json({ error: `Piece unavailable or not found: ${item.productId}` });
      }
      const quantity = Math.max(1, Math.min(10, Number(item.quantity) || 1));
      const lineTotal = product.price * quantity;
      subtotal += lineTotal;

      verifiedItems.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity,
        size: item.size || product.sizes[0] || 'One Size',
        color: item.color || product.colors[0]?.name || 'Signature',
        image: product.image,
        lineTotal,
      });
    }

    const settings = await getStoreSettings();
    const normalizedPromo = typeof promoCode === 'string' ? promoCode.trim().toUpperCase() : '';
    const discountRate = PROMO_CODES[normalizedPromo] || 0;
    const discount = Math.round(subtotal * discountRate);
    const discountedSubtotal = subtotal - discount;
    const threshold = Number(settings.complimentaryShippingThreshold ?? 450);
    const fee = Number(settings.standardShippingFee ?? 25);
    const shipping = discountedSubtotal >= threshold ? 0 : fee;
    const total = discountedSubtotal + shipping;

    const orderNumber = `MS-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    const addressLine1 = String(customer.addressLine1 || customer.address).trim();
    const addressLine2 = String(customer.addressLine2 || '').trim();
    const mobile = String(customer.mobile).replace(/[\s\-()]/g, '').trim();

    const order = await Order.create({
      orderNumber,
      userId: req.user._id,
      status: 'Pending Verification',
      statusHistory: [
        {
          status: 'Pending Verification',
          note: 'Order submitted by client. Awaiting WhatsApp confirmation & atelier verification.',
          updatedBy: req.user.email,
          updatedAt: new Date(),
        },
      ],
      customer: {
        fullName: String(customer.fullName).trim(),
        email: String(customer.email).trim().toLowerCase(),
        mobile,
        addressLine1,
        addressLine2,
        city: String(customer.city).trim(),
        state: String(customer.state || '').trim(),
        postalCode: String(customer.postalCode || '').trim(),
        country: String(customer.country || 'India').trim(),
      },
      giftNote: typeof giftNote === 'string' ? giftNote.trim().slice(0, 240) : '',
      promoCode: discountRate > 0 ? normalizedPromo : null,
      items: verifiedItems,
      pricing: {
        subtotal,
        discount,
        shipping,
        total,
      },
    });

    if (saveAddress || req.user.addresses.length === 0) {
      const hasSameAddress = req.user.addresses.some(
        (a) =>
          a.addressLine1.toLowerCase() === addressLine1.toLowerCase() &&
          a.city.toLowerCase() === String(customer.city).trim().toLowerCase()
      );
      if (!hasSameAddress) {
        const isFirst = req.user.addresses.length === 0;
        req.user.addresses.push({
          label: String(addressLabel || 'Home').trim(),
          fullName: String(customer.fullName).trim(),
          mobile,
          addressLine1,
          addressLine2,
          city: String(customer.city).trim(),
          state: String(customer.state || '').trim(),
          postalCode: String(customer.postalCode || '').trim(),
          country: String(customer.country || 'India').trim(),
          isDefault: isFirst,
        });
        await req.user.save();
      }
    }

    broadcastAdmin('order:created', { orderNumber: order.orderNumber });
    broadcastCustomer(req.user._id, 'order:created', { order });

    res.status(201).json({
      order,
      whatsappNumber: settings.whatsappNumber || process.env.WHATSAPP_NUMBER || '919876543210',
    });
  } catch (err) {
    console.error('Error creating order:', err);
    res.status(500).json({ error: 'Unable to place your order at this moment.' });
  }
});

// Real-time SSE stream for logged-in customer's orders
router.get('/events', requireCustomerAuth, (req, res) => {
  addCustomerClient(req.user._id, req, res);
});

// Get all orders for the currently logged-in customer
router.get('/my', requireCustomerAuth, async (req, res) => {
  try {
    const [orders, settings] = await Promise.all([
      Order.find({ userId: req.user._id }).sort({ createdAt: -1 }),
      getStoreSettings(),
    ]);
    res.json({
      orders,
      whatsappNumber: settings.whatsappNumber || process.env.WHATSAPP_NUMBER || '919876543210',
    });
  } catch (err) {
    console.error('Error fetching user orders:', err);
    res.status(500).json({ error: 'Unable to load your order history.' });
  }
});

// Get single order for tracking (must belong to logged-in customer)
router.get('/:orderNumber', requireCustomerAuth, async (req, res) => {
  try {
    const [order, settings] = await Promise.all([
      Order.findOne({
        orderNumber: req.params.orderNumber,
        userId: req.user._id,
      }),
      getStoreSettings(),
    ]);
    if (!order) {
      return res.status(404).json({ error: 'Order not found in your account.' });
    }
    res.json({
      order,
      whatsappNumber: settings.whatsappNumber || process.env.WHATSAPP_NUMBER || '919876543210',
    });
  } catch (err) {
    console.error('Error fetching order:', err);
    res.status(500).json({ error: 'Unable to load order tracking details.' });
  }
});

// Mark order as shared via WhatsApp
router.patch('/:orderNumber/whatsapp-shared', requireCustomerAuth, async (req, res) => {
  try {
    const order = await Order.findOneAndUpdate(
      { orderNumber: req.params.orderNumber, userId: req.user._id },
      { $set: { whatsappShared: true, whatsappSharedAt: new Date() } },
      { new: true }
    );
    if (!order) {
      return res.status(404).json({ error: 'Order not found.' });
    }
    broadcastAdmin('order:updated', { orderNumber: order.orderNumber });
    res.json({ order });
  } catch (err) {
    console.error('Error marking whatsapp shared:', err);
    res.status(500).json({ error: 'Unable to update WhatsApp status.' });
  }
});

module.exports = router;
