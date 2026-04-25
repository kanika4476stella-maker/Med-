const express = require('express');
const router = express.Router();
const Store = require('../models/Store');
const { protectStore } = require('../middleware/auth');

// @GET /api/stores/nearby - Find stores near coordinates
router.get('/nearby', async (req, res) => {
  try {
    const { lat, lng, radius = 5000 } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({ success: false, message: 'lat and lng required' });
    }

    const stores = await Store.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)],
          },
          $maxDistance: parseInt(radius),
        },
      },
      isOpen: true,
    })
      .select('-password')
      .limit(20);

    res.json({ success: true, count: stores.length, stores });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @GET /api/stores/profile - Store own profile
router.get('/profile', protectStore, async (req, res) => {
  try {
    const store = await Store.findById(req.store._id).select('-password');
    res.json({ success: true, store });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @PUT /api/stores/profile - Update store profile
router.put('/profile', protectStore, async (req, res) => {
  try {
    const { name, phone, description, operatingHours, isOpen } = req.body;
    const store = await Store.findByIdAndUpdate(
      req.store._id,
      { name, phone, description, operatingHours, isOpen },
      { new: true, runValidators: true }
    ).select('-password');

    res.json({ success: true, store });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @GET /api/stores/:id - Get store by ID
router.get('/:id', async (req, res) => {
  try {
    const store = await Store.findById(req.params.id).select('-password');
    if (!store) return res.status(404).json({ success: false, message: 'Store not found' });
    res.json({ success: true, store });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
