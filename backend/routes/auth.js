const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { generateToken } = require('../middleware/auth');

// In-memory store for demo when MongoDB is unavailable
const memUsers = new Map();
const memStores = new Map();

let User, Store;
try {
  User = require('../models/User');
  Store = require('../models/Store');
} catch (e) {}

const dbAvailable = () => {
  try {
    const mongoose = require('mongoose');
    return mongoose.connection.readyState === 1;
  } catch { return false; }
};

// @POST /api/auth/user/register
router.post('/user/register', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
    }

    if (dbAvailable()) {
      const existing = await User.findOne({ email });
      if (existing) return res.status(400).json({ success: false, message: 'Email already registered' });
      const user = await User.create({ name, email, password, phone, role: 'user' });
      const token = generateToken(user._id, 'user');
      return res.status(201).json({ success: true, token, user: { id: user._id, name: user.name, email: user.email, phone, role: 'user' } });
    }

    // In-memory fallback
    if (memUsers.has(email)) return res.status(400).json({ success: false, message: 'Email already registered' });
    const hashed = await bcrypt.hash(password, 10);
    const id = 'user_' + Date.now();
    const userData = { id, name, email, password: hashed, phone, role: 'user' };
    memUsers.set(email, userData);
    const token = generateToken(id, 'user');
    res.status(201).json({ success: true, token, user: { id, name, email, phone, role: 'user' } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @POST /api/auth/user/login
router.post('/user/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: 'Email and password are required' });

    if (dbAvailable()) {
      const user = await User.findOne({ email }).select('+password');
      if (!user || !(await user.comparePassword(password)))
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
      const token = generateToken(user._id, 'user');
      return res.json({ success: true, token, user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role } });
    }

    // In-memory fallback
    const userData = memUsers.get(email);
    if (!userData) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    const match = await bcrypt.compare(password, userData.password);
    if (!match) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    const token = generateToken(userData.id, 'user');
    res.json({ success: true, token, user: { id: userData.id, name: userData.name, email: userData.email, phone: userData.phone, role: 'user' } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @POST /api/auth/store/register
router.post('/store/register', async (req, res) => {
  try {
    const { name, email, password, phone, address, latitude, longitude, city, state, pincode, licenseNumber } = req.body;
    if (!name || !email || !password || !phone || !address || !latitude || !longitude)
      return res.status(400).json({ success: false, message: 'Required fields missing' });

    if (dbAvailable()) {
      const existing = await Store.findOne({ email });
      if (existing) return res.status(400).json({ success: false, message: 'Email already registered' });
      const store = await Store.create({
        name, email, password, phone, licenseNumber,
        location: { type: 'Point', coordinates: [parseFloat(longitude), parseFloat(latitude)], address, city, state, pincode },
      });
      const token = generateToken(store._id, 'store');
      return res.status(201).json({ success: true, token, store: { id: store._id, name: store.name, email: store.email, phone: store.phone, location: store.location, isOnline: false } });
    }

    // In-memory fallback
    if (memStores.has(email)) return res.status(400).json({ success: false, message: 'Email already registered' });
    const hashed = await bcrypt.hash(password, 10);
    const id = 'store_' + Date.now();
    const storeData = { id, name, email, password: hashed, phone, licenseNumber, address, city, state, pincode, latitude: parseFloat(latitude), longitude: parseFloat(longitude), isOpen: true, isOnline: false, stats: { totalRequests: 0, availableResponses: 0, notAvailableResponses: 0 } };
    memStores.set(email, storeData);
    const token = generateToken(id, 'store');
    res.status(201).json({ success: true, token, store: { id, name, email, phone, location: { address, coordinates: [parseFloat(longitude), parseFloat(latitude)] }, isOnline: false } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @POST /api/auth/store/login
router.post('/store/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: 'Email and password are required' });

    if (dbAvailable()) {
      const store = await Store.findOne({ email }).select('+password');
      if (!store || !(await store.comparePassword(password)))
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
      const token = generateToken(store._id, 'store');
      return res.json({ success: true, token, store: { id: store._id, name: store.name, email: store.email, phone: store.phone, location: store.location, isOnline: store.isOnline, isOpen: store.isOpen, stats: store.stats } });
    }

    // In-memory fallback
    const storeData = memStores.get(email);
    if (!storeData) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    const match = await bcrypt.compare(password, storeData.password);
    if (!match) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    const token = generateToken(storeData.id, 'store');
    res.json({ success: true, token, store: { id: storeData.id, name: storeData.name, email: storeData.email, phone: storeData.phone, location: { address: storeData.address, coordinates: [storeData.longitude, storeData.latitude] }, isOnline: false, isOpen: true, stats: storeData.stats } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
