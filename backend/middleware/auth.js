const jwt = require('jsonwebtoken');
const User = require('../models/User');

function getCustomerJwtSecret() {
  return process.env.JWT_SECRET || 'maison_selene_customer_jwt_secret_dev_2026';
}

function getCustomerJwtExpiresIn() {
  return process.env.JWT_EXPIRES_IN || '7d';
}

function getAdminJwtSecret() {
  return process.env.ADMIN_JWT_SECRET || 'maison_selene_admin_jwt_secret_dev_2026';
}

function getAdminJwtExpiresIn() {
  return process.env.ADMIN_JWT_EXPIRES_IN || '7d';
}

function signCustomerToken(user) {
  return jwt.sign(
    {
      userId: user._id.toString(),
      email: user.email,
      role: 'customer',
    },
    getCustomerJwtSecret(),
    { expiresIn: getCustomerJwtExpiresIn() }
  );
}

function signAdminToken() {
  return jwt.sign(
    {
      role: 'admin',
      scope: 'atelier-admin',
    },
    getAdminJwtSecret(),
    { expiresIn: getAdminJwtExpiresIn() }
  );
}

function extractToken(req) {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  if (req.query && typeof req.query.token === 'string') {
    return req.query.token.trim();
  }
  return '';
}

async function requireCustomerAuth(req, res, next) {
  try {
    const token = extractToken(req);

    if (!token) {
      return res.status(401).json({ error: 'Authentication required. Please sign in.' });
    }

    const decoded = jwt.verify(token, getCustomerJwtSecret());
    if (!decoded || decoded.role !== 'customer' || !decoded.userId) {
      return res.status(401).json({ error: 'Invalid authentication token.' });
    }

    const user = await User.findById(decoded.userId).select('-passwordHash');
    if (!user) {
      return res.status(401).json({ error: 'Account no longer exists. Please sign in again.' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
  }
}

function requireAdminAuth(req, res, next) {
  try {
    const token = extractToken(req);

    if (!token) {
      return res.status(401).json({ error: 'Admin password unlock required.' });
    }

    const decoded = jwt.verify(token, getAdminJwtSecret());
    if (!decoded || decoded.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access denied.' });
    }

    req.admin = decoded;
    next();
  } catch {
    return res.status(401).json({ error: 'Admin session expired. Please re-enter password.' });
  }
}

module.exports = {
  signCustomerToken,
  signAdminToken,
  requireCustomerAuth,
  requireAdminAuth,
  getCustomerJwtExpiresIn,
};
