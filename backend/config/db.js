const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { medicines, stores } = require('./seedData');
const bcrypt = require('bcryptjs');

let mongod = null;

const seedInMemoryDB = async () => {
  try {
    const Medicine = require('../models/Medicine');
    const Store = require('../models/Store');

    // Seed Medicines
    await Medicine.insertMany(medicines);
    
    // Seed Stores (let the model middleware handle password hashing)
    for (const store of stores) {
      await Store.create(store);
    }
    
    console.log('🌱 In-memory database auto-seeded with sample data');
  } catch (error) {
    console.error('❌ Auto-seeding failed:', error.message);
  }
};

const connectDB = async () => {
  try {
    const dbUri = process.env.MONGODB_URI;
    
    // Attempt normal connection
    if (dbUri && !dbUri.includes('127.0.0.1') && !dbUri.includes('localhost')) {
        console.log('⏳ Connecting to MongoDB Atlas...');
    }

    const conn = await mongoose.connect(dbUri, {
      serverSelectionTimeoutMS: 2000, // Short timeout to fail fast and trigger fallback
    });
    
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    
    // Ensure indexes
    const Store = require('../models/Store');
    await Store.ensureIndexes();
    console.log('📍 Geospatial indexes ensured');

  } catch (error) {
    console.warn('⚠️  Primary MongoDB connection failed. Falling back to In-Memory Database...');
    
    try {
      // Initialize MongoMemoryServer
      mongod = await MongoMemoryServer.create();
      const uri = mongod.getUri();
      
      await mongoose.connect(uri);
      console.log('🚀 SUCCESS: Running on In-Memory MongoDB (Auto-Database)');
      
      // Auto-seed the memory database
      await seedInMemoryDB();
      
      // Ensure indexes for memory DB too
      const Store = require('../models/Store');
      await Store.ensureIndexes();
      
    } catch (innerError) {
      console.error('❌ Critical Failure: Could not start In-Memory MongoDB:', innerError.message);
      console.log('⚠️  Application running without database. Most features will be unavailable.');
    }
  }
};

// Cleanup on exit
process.on('SIGTERM', async () => {
  if (mongod) await mongod.stop();
  await mongoose.disconnect();
});

module.exports = connectDB;
