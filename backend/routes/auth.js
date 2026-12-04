const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const {
  signCustomerToken,
  requireCustomerAuth,
  getCustomerJwtExpiresIn,
} = require('../middleware/auth');
const { broadcastAdmin } = require('../utils/realtime');

const router = express.Router();

function serializeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    mobile: user.mobile,
    addresses: (user.addresses || []).map((addr) => ({
      id: addr._id.toString(),
      label: addr.label,
      fullName: addr.fullName,
      mobile: addr.mobile,
      addressLine1: addr.addressLine1,
      addressLine2: addr.addressLine2,
      city: addr.city,
      state: addr.state,
      postalCode: addr.postalCode,
      country: addr.country,
      isDefault: Boolean(addr.isDefault),
    })),
    createdAt: user.createdAt,
  };
}

function normalizeMobile(raw) {
  return String(raw || '').replace(/[\s\-()]/g, '').trim();
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

function isValidMobile(mobile) {
  return /^\+?\d{7,15}$/.test(normalizeMobile(mobile));
}

// Register new customer with Name, Gmail ID (email), Mobile Number, and Password
router.post('/register', async (req, res) => {
  try {
    const { name, email, mobile, password } = req.body || {};

    if (!name || String(name).trim().length < 2) {
      return res.status(400).json({ error: 'Please enter your full name.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please enter a valid Gmail / email address.' });
    }
    if (!isValidMobile(mobile)) {
      return res.status(400).json({ error: 'Please enter a valid mobile number (7–15 digits).' });
    }
    if (!password || String(password).length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const normalizedMobile = normalizeMobile(mobile);

    const existing = await User.findOne({
      $or: [{ email: normalizedEmail }, { mobile: normalizedMobile }],
    });

    if (existing) {
      if (existing.email === normalizedEmail) {
        return res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
      }
      return res.status(409).json({ error: 'An account with this mobile number already exists. Please sign in.' });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      mobile: normalizedMobile,
      passwordHash,
      addresses: [],
    });

    const token = signCustomerToken(user);
    broadcastAdmin('dashboard:update', { reason: 'customer_registered' });
    res.status(201).json({
      token,
      expiresIn: getCustomerJwtExpiresIn(),
      user: serializeUser(user),
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Unable to create account right now.' });
  }
});

// Login with Gmail/Email or Mobile Number + Password
router.post('/login', async (req, res) => {
  try {
    const { identifier, email, mobile, password } = req.body || {};
    const loginKey = String(identifier || email || mobile || '').trim();

    if (!loginKey || !password) {
      return res.status(400).json({ error: 'Please enter your email/mobile and password.' });
    }

    const query = loginKey.includes('@')
      ? { email: loginKey.toLowerCase() }
      : { mobile: normalizeMobile(loginKey) };

    const user = await User.findOne(query);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials. Account not found.' });
    }

    const valid = await bcrypt.compare(String(password), user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Incorrect password. Please try again.' });
    }

    const token = signCustomerToken(user);
    res.json({
      token,
      expiresIn: getCustomerJwtExpiresIn(),
      user: serializeUser(user),
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Unable to sign in right now.' });
  }
});

// Get current authenticated customer profile
router.get('/me', requireCustomerAuth, async (req, res) => {
  res.json({ user: serializeUser(req.user) });
});

// Update profile (name, email, mobile)
router.put('/profile', requireCustomerAuth, async (req, res) => {
  try {
    const { name, email, mobile } = req.body || {};

    if (!name || String(name).trim().length < 2) {
      return res.status(400).json({ error: 'Full name must be at least 2 characters.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please enter a valid Gmail / email address.' });
    }
    if (!isValidMobile(mobile)) {
      return res.status(400).json({ error: 'Please enter a valid mobile number.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const normalizedMobile = normalizeMobile(mobile);

    const conflict = await User.findOne({
      _id: { $ne: req.user._id },
      $or: [{ email: normalizedEmail }, { mobile: normalizedMobile }],
    });

    if (conflict) {
      return res.status(409).json({ error: 'Email or mobile number is already used by another account.' });
    }

    req.user.name = String(name).trim();
    req.user.email = normalizedEmail;
    req.user.mobile = normalizedMobile;
    await req.user.save();

    res.json({ user: serializeUser(req.user) });
  } catch (err) {
    console.error('Profile update error:', err);
    res.status(500).json({ error: 'Unable to update profile.' });
  }
});

// Get saved addresses
router.get('/addresses', requireCustomerAuth, async (req, res) => {
  res.json({ addresses: serializeUser(req.user).addresses });
});

// Add a new saved address
router.post('/addresses', requireCustomerAuth, async (req, res) => {
  try {
    const {
      label,
      fullName,
      mobile,
      addressLine1,
      addressLine2,
      city,
      state,
      postalCode,
      country,
      isDefault,
    } = req.body || {};

    if (!fullName || !mobile || !addressLine1 || !city) {
      return res.status(400).json({
        error: 'Recipient name, mobile number, street address, and city are required.',
      });
    }

    const shouldBeDefault = Boolean(isDefault) || req.user.addresses.length === 0;
    if (shouldBeDefault) {
      req.user.addresses.forEach((a) => {
        a.isDefault = false;
      });
    }

    req.user.addresses.push({
      label: String(label || 'Home').trim(),
      fullName: String(fullName).trim(),
      mobile: normalizeMobile(mobile),
      addressLine1: String(addressLine1).trim(),
      addressLine2: String(addressLine2 || '').trim(),
      city: String(city).trim(),
      state: String(state || '').trim(),
      postalCode: String(postalCode || '').trim(),
      country: String(country || 'India').trim(),
      isDefault: shouldBeDefault,
    });

    await req.user.save();
    res.status(201).json({
      user: serializeUser(req.user),
      addresses: serializeUser(req.user).addresses,
    });
  } catch (err) {
    console.error('Add address error:', err);
    res.status(500).json({ error: 'Unable to save address.' });
  }
});

// Update an existing saved address
router.put('/addresses/:addressId', requireCustomerAuth, async (req, res) => {
  try {
    const addr = req.user.addresses.id(req.params.addressId);
    if (!addr) {
      return res.status(404).json({ error: 'Address not found.' });
    }

    const {
      label,
      fullName,
      mobile,
      addressLine1,
      addressLine2,
      city,
      state,
      postalCode,
      country,
      isDefault,
    } = req.body || {};

    if (!fullName || !mobile || !addressLine1 || !city) {
      return res.status(400).json({
        error: 'Recipient name, mobile number, street address, and city are required.',
      });
    }

    if (isDefault) {
      req.user.addresses.forEach((a) => {
        a.isDefault = false;
      });
    }

    addr.label = String(label || 'Home').trim();
    addr.fullName = String(fullName).trim();
    addr.mobile = normalizeMobile(mobile);
    addr.addressLine1 = String(addressLine1).trim();
    addr.addressLine2 = String(addressLine2 || '').trim();
    addr.city = String(city).trim();
    addr.state = String(state || '').trim();
    addr.postalCode = String(postalCode || '').trim();
    addr.country = String(country || 'India').trim();
    if (typeof isDefault === 'boolean') {
      addr.isDefault = isDefault;
    }

    await req.user.save();
    res.json({
      user: serializeUser(req.user),
      addresses: serializeUser(req.user).addresses,
    });
  } catch (err) {
    console.error('Update address error:', err);
    res.status(500).json({ error: 'Unable to update address.' });
  }
});

// Set default address
router.patch('/addresses/:addressId/default', requireCustomerAuth, async (req, res) => {
  try {
    const addr = req.user.addresses.id(req.params.addressId);
    if (!addr) {
      return res.status(404).json({ error: 'Address not found.' });
    }

    req.user.addresses.forEach((a) => {
      a.isDefault = a._id.toString() === req.params.addressId;
    });

    await req.user.save();
    res.json({
      user: serializeUser(req.user),
      addresses: serializeUser(req.user).addresses,
    });
  } catch (err) {
    console.error('Set default address error:', err);
    res.status(500).json({ error: 'Unable to update default address.' });
  }
});

// Delete a saved address
router.delete('/addresses/:addressId', requireCustomerAuth, async (req, res) => {
  try {
    const addr = req.user.addresses.id(req.params.addressId);
    if (!addr) {
      return res.status(404).json({ error: 'Address not found.' });
    }

    const wasDefault = addr.isDefault;
    addr.deleteOne();

    if (wasDefault && req.user.addresses.length > 0) {
      req.user.addresses[0].isDefault = true;
    }

    await req.user.save();
    res.json({
      user: serializeUser(req.user),
      addresses: serializeUser(req.user).addresses,
    });
  } catch (err) {
    console.error('Delete address error:', err);
    res.status(500).json({ error: 'Unable to delete address.' });
  }
});

module.exports = router;
