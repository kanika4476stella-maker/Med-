require('dotenv').config();
const mongoose = require('mongoose');
const Medicine = require('../models/Medicine');
const Store = require('../models/Store');
const bcrypt = require('bcryptjs');

const medicines = [
  { name: 'Paracetamol', genericName: 'Acetaminophen', category: 'Analgesic', aliases: ['Crocin', 'Dolo', 'Calpol'], searchCount: 150 },
  { name: 'Ibuprofen', genericName: 'Ibuprofen', category: 'NSAID', aliases: ['Brufen', 'Advil'], searchCount: 85 },
  { name: 'Amoxicillin', genericName: 'Amoxicillin', category: 'Antibiotic', aliases: ['Mox', 'Novamox'], searchCount: 64 },
  { name: 'Metformin', genericName: 'Metformin HCl', category: 'Antidiabetic', aliases: ['Glycomet', 'Glucophage'], searchCount: 42 },
  { name: 'Atorvastatin', genericName: 'Atorvastatin', category: 'Statin', aliases: ['Lipitor', 'Atorva'], searchCount: 38 },
  { name: 'Omeprazole', genericName: 'Omeprazole', category: 'PPI', aliases: ['Prilosec', 'Omez'], searchCount: 55 },
  { name: 'Cetirizine', genericName: 'Cetirizine HCl', category: 'Antihistamine', aliases: ['Zyrtec', 'Cetzine'], searchCount: 92 },
  { name: 'Pantoprazole', genericName: 'Pantoprazole', category: 'PPI', aliases: ['Pantodac', 'Pan 40'], searchCount: 47 },
  { name: 'Dolo 650', genericName: 'Paracetamol 650mg', category: 'Analgesic', aliases: ['Dolo'], searchCount: 210 },
  { name: 'Vitamin D3', genericName: 'Cholecalciferol', category: 'Supplement', aliases: ['D3', 'Calcirol'], searchCount: 120 },
];

const stores = [
  {
    name: 'Apollo Pharmacy',
    email: 'apollo@medifind.com',
    password: 'password123',
    phone: '+91 9876543210',
    location: { type: 'Point', coordinates: [77.5946, 12.9716], address: '123, MG Road, Bengaluru' },
    isOpen: true,
  },
  {
    name: 'MedPlus Health',
    email: 'medplus@medifind.com',
    password: 'password123',
    phone: '+91 9876543211',
    location: { type: 'Point', coordinates: [77.6412, 12.9352], address: '45, Koramangala, Bengaluru' },
    isOpen: true,
  },
  {
    name: 'Wellness Forever',
    email: 'wellness@medifind.com',
    password: 'password123',
    phone: '+91 9876543212',
    location: { type: 'Point', coordinates: [77.6387, 12.9784], address: '78, Indiranagar, Bengaluru' },
    isOpen: true,
  },
];

const seedDB = async () => {
  try {
    console.log('⏳ Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Medicine.deleteMany({});
    await Store.deleteMany({});
    console.log('🧹 Cleared existing data');

    // Seed Medicines
    await Medicine.insertMany(medicines);
    console.log(`💊 ${medicines.length} Medicines seeded`);

    // Seed Stores (with hashed passwords)
    for (const store of stores) {
      const hashedPassword = await bcrypt.hash(store.password, 12);
      await Store.create({ ...store, password: hashedPassword });
    }
    console.log(`🏪 ${stores.length} Stores seeded`);

    console.log('🚀 Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    process.exit(1);
  }
};

seedDB();
