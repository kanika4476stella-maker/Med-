const express = require('express');
const router = express.Router();
const { protectUser, protectStore } = require('../middleware/auth');
const { demoMode } = require('./requestsDemo');

let MedicineRequest, Store;
const dbAvailable = () => {
  try { const m = require('mongoose'); return m.connection.readyState === 1; } catch { return false; }
};

try { MedicineRequest = require('../models/MedicineRequest'); } catch {}
try { Store = require('../models/Store'); } catch {}

// In-memory requests for demo
const memRequests = new Map();

// @POST /api/requests
router.post('/', protectUser, async (req, res) => {
  try {
    const { medicineName, latitude, longitude, address, isEmergency } = req.body;
    if (!medicineName || !latitude || !longitude)
      return res.status(400).json({ success: false, message: 'Medicine name and location required' });

    const requestId = 'req_' + Date.now();
    const io = req.io;

    if (dbAvailable()) {
      const nearbyStores = await Store.find({
        location: { $near: { $geometry: { type: 'Point', coordinates: [parseFloat(longitude), parseFloat(latitude)] }, $maxDistance: 5000 } },
        isOpen: true,
      }).limit(20);

      const medicineRequest = await MedicineRequest.create({
        user: req.user?._id || req.userId,
        medicineName,
        userLocation: { type: 'Point', coordinates: [parseFloat(longitude), parseFloat(latitude)], address: address || 'User location' },
        storesNotified: nearbyStores.map(s => ({ store: s._id })),
        isEmergency: isEmergency || false,
      });

      let notifiedCount = 0;
      for (const store of nearbyStores) {
        if (store.socketId && io) {
          io.to(store.socketId).emit('new_medicine_request', { requestId: medicineRequest._id, medicineName, userLocation: { latitude, longitude, address }, isEmergency });
          notifiedCount++;
        }
      }

      return res.status(201).json({ success: true, request: { id: medicineRequest._id, medicineName, storesNotified: nearbyStores.length, onlineStores: notifiedCount, stores: nearbyStores.map(s => ({ id: s._id, name: s.name, address: s.location.address, phone: s.phone, distance: 500, isOnline: !!s.socketId })) } });
    }

    // Demo fallback — simulate stores
    const demoStores = demoMode.mockStores;
    memRequests.set(requestId, { medicineName, latitude, longitude, responses: [] });

    if (io) {
      const userId = req.userId || req.user?.id;
      if (userId) io.to(`user_${userId}`).emit('search_started', { requestId, storesNotified: demoStores.length, onlineStores: 0 });
    }

    res.status(201).json({
      success: true,
      request: { id: requestId, medicineName, storesNotified: demoStores.length, onlineStores: 0, stores: demoStores },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @POST /api/requests/:id/respond
router.post('/:id/respond', protectStore, async (req, res) => {
  try {
    const { status, notes } = req.body;
    if (!['available', 'not_available'].includes(status))
      return res.status(400).json({ success: false, message: 'Invalid status' });

    if (dbAvailable()) {
      const request = await MedicineRequest.findById(req.params.id).populate('user', '_id');
      if (!request) return res.status(404).json({ success: false, message: 'Request not found' });
      const store = req.store;
      const responseTime = Math.round((Date.now() - request.createdAt.getTime()) / 1000);
      request.responses.push({ store: store._id, storeName: store.name, storeAddress: store.location?.address, storePhone: store.phone, distance: 500, status, responseTime, respondedAt: new Date(), notes });
      await request.save();
      if (req.io && request.user) {
        req.io.to(`user_${request.user._id}`).emit('store_response', { requestId: request._id, store: { id: store._id, name: store.name, address: store.location?.address, phone: store.phone }, status, responseTime, notes });
      }
    }
    res.json({ success: true, message: `Response submitted: ${status}` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @GET /api/requests/history
router.get('/history', protectUser, async (req, res) => {
  try {
    if (!dbAvailable()) return res.json({ success: true, requests: [] });
    const requests = await MedicineRequest.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(20);
    res.json({ success: true, requests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @GET /api/requests/store-history
router.get('/store-history', protectStore, async (req, res) => {
  try {
    if (!dbAvailable()) return res.json({ success: true, requests: [] });
    const requests = await MedicineRequest.find({ 'responses.store': req.store._id }).sort({ createdAt: -1 }).limit(50);
    res.json({ success: true, requests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @POST /api/requests/:id/select
router.post('/:id/select', protectUser, async (req, res) => {
  try {
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
