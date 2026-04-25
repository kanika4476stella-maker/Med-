const express = require('express');
const router = express.Router();
const Medicine = require('../models/Medicine');
const SearchLog = require('../models/SearchLog');
const { protectUser } = require('../middleware/auth');

// Common medicines seed data
const commonMedicines = [
  { name: 'Paracetamol', genericName: 'Acetaminophen', category: 'Analgesic', aliases: ['Crocin', 'Dolo', 'Calpol'] },
  { name: 'Ibuprofen', genericName: 'Ibuprofen', category: 'NSAID', aliases: ['Brufen', 'Advil'] },
  { name: 'Amoxicillin', genericName: 'Amoxicillin', category: 'Antibiotic', aliases: ['Mox', 'Novamox'] },
  { name: 'Metformin', genericName: 'Metformin HCl', category: 'Antidiabetic', aliases: ['Glycomet', 'Glucophage'] },
  { name: 'Atorvastatin', genericName: 'Atorvastatin', category: 'Statin', aliases: ['Lipitor', 'Atorva'] },
  { name: 'Omeprazole', genericName: 'Omeprazole', category: 'PPI', aliases: ['Prilosec', 'Omez'] },
  { name: 'Amlodipine', genericName: 'Amlodipine besylate', category: 'Antihypertensive', aliases: ['Norvasc', 'Amlo'] },
  { name: 'Azithromycin', genericName: 'Azithromycin', category: 'Antibiotic', aliases: ['Zithromax', 'Azee', 'Aziwok'] },
  { name: 'Cetirizine', genericName: 'Cetirizine HCl', category: 'Antihistamine', aliases: ['Zyrtec', 'Cetzine'] },
  { name: 'Pantoprazole', genericName: 'Pantoprazole', category: 'PPI', aliases: ['Pantodac', 'Pan 40'] },
  { name: 'Dolo 650', genericName: 'Paracetamol 650mg', category: 'Analgesic', aliases: ['Dolo'] },
  { name: 'Vitamin D3', genericName: 'Cholecalciferol', category: 'Supplement', aliases: ['D3', 'Calcirol'] },
  { name: 'Vitamin B12', genericName: 'Cyanocobalamin', category: 'Supplement', aliases: ['Cobamin', 'Methylcobalamin'] },
  { name: 'Aspirin', genericName: 'Acetylsalicylic acid', category: 'Analgesic/Antiplatelet', aliases: ['Ecosprin', 'Disprin'] },
  { name: 'Losartan', genericName: 'Losartan Potassium', category: 'Antihypertensive', aliases: ['Cozaar', 'Repace'] },
  { name: 'Montelukast', genericName: 'Montelukast sodium', category: 'Leukotriene antagonist', aliases: ['Singulair', 'Telekast'] },
  { name: 'Ranitidine', genericName: 'Ranitidine HCl', category: 'H2 blocker', aliases: ['Zantac', 'Rantac'] },
  { name: 'Diclofenac', genericName: 'Diclofenac sodium', category: 'NSAID', aliases: ['Voveran', 'Voltaren'] },
  { name: 'Cough Syrup', genericName: 'Dextromethorphan', category: 'Antitussive', aliases: ['Benylin', 'Honitus'] },
  { name: 'ORS Sachet', genericName: 'Oral Rehydration Salts', category: 'Electrolyte', aliases: ['Electral', 'ORS'] },
];

// @GET /api/medicines/search - Autocomplete search
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.length < 2) {
      return res.json({ success: true, medicines: [] });
    }

    // Try DB first
    let medicines = [];
    try {
      medicines = await Medicine.find({
        $or: [
          { name: { $regex: q, $options: 'i' } },
          { genericName: { $regex: q, $options: 'i' } },
          { aliases: { $regex: q, $options: 'i' } },
        ],
      })
        .sort({ searchCount: -1 })
        .limit(10);
    } catch (err) {
      // DB not available, use local data
    }

    // Fallback to local data if DB empty
    if (medicines.length === 0) {
      medicines = commonMedicines
        .filter(
          m =>
            m.name.toLowerCase().includes(q.toLowerCase()) ||
            (m.genericName && m.genericName.toLowerCase().includes(q.toLowerCase())) ||
            m.aliases.some(a => a.toLowerCase().includes(q.toLowerCase()))
        )
        .slice(0, 10)
        .map(m => ({ ...m, _id: m.name }));
    }

    res.json({ success: true, medicines });

    // Background Logging (don't block the response)
    try {
      const logData = {
        query: q,
        timestamp: new Date(),
      };

      if (req.query.lat && req.query.lng) {
        logData.location = {
          lat: parseFloat(req.query.lat),
          lng: parseFloat(req.query.lng),
          address: req.query.address || 'Unknown'
        };
      }

      await SearchLog.create(logData);
    } catch (logErr) {
      console.error('Logging failed:', logErr.message);
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @GET /api/medicines/popular - Popular medicines
router.get('/popular', async (req, res) => {
  try {
    let medicines = [];
    try {
      medicines = await Medicine.find().sort({ searchCount: -1 }).limit(10);
    } catch (err) {}

    if (medicines.length === 0) {
      medicines = commonMedicines.slice(0, 10).map(m => ({ ...m, _id: m.name }));
    }

    res.json({ success: true, medicines });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @POST /api/medicines/seed - Seed medicines (dev only)
router.post('/seed', async (req, res) => {
  try {
    await Medicine.deleteMany({});
    await Medicine.insertMany(commonMedicines);
    res.json({ success: true, message: `${commonMedicines.length} medicines seeded` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
