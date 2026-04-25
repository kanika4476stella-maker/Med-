const jwt = require('jsonwebtoken');

let User, Store;
try { User = require('../models/User'); } catch {}
try { Store = require('../models/Store'); } catch {}

const dbAvailable = () => {
  try { const m = require('mongoose'); return m.connection.readyState === 1; } catch { return false; }
};

const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) return res.status(401).json({ success: false, message: 'Not authorized, no token' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    req.userRole = decoded.role;

    if (decoded.role === 'store') {
      if (dbAvailable() && Store) {
        req.store = await Store.findById(decoded.id);
      } else {
        // In-memory store stub
        req.store = { _id: decoded.id, id: decoded.id, name: 'Demo Store', phone: '', location: {} };
      }
      req.userType = 'store';
    } else {
      if (dbAvailable() && User) {
        req.user = await User.findById(decoded.id);
      } else {
        // In-memory user stub
        req.user = { _id: decoded.id, id: decoded.id, name: 'Demo User' };
      }
      req.userType = 'user';
    }
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Not authorized, invalid token' });
  }
};

const protectUser = (req, res, next) => {
  protect(req, res, () => {
    if (req.userType !== 'user') return res.status(403).json({ success: false, message: 'Access denied. User only.' });
    next();
  });
};

const protectStore = (req, res, next) => {
  protect(req, res, () => {
    if (req.userType !== 'store') return res.status(403).json({ success: false, message: 'Access denied. Store only.' });
    next();
  });
};

const generateToken = (id, role = 'user') => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });
};

module.exports = { protect, protectUser, protectStore, generateToken };
