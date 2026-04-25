require('dotenv').config();
const mongoose = require('mongoose');

const testConnection = async () => {
  console.log('🔍 Testing MongoDB Connection...');
  console.log('URI:', process.env.MONGODB_URI ? process.env.MONGODB_URI.replace(/:([^@]+)@/, ':****@') : 'MISSING');

  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`✅ SUCCESS: Connected to ${conn.connection.host}`);
    console.log('Database Name:', conn.connection.db.databaseName);
    
    // Test a simple query
    const collections = await conn.connection.db.listCollections().toArray();
    console.log('Collections in DB:', collections.map(c => c.name).join(', ') || 'None (DB is empty)');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ FAILURE: Connection failed');
    console.error('Error Details:', error.message);
    
    if (error.message.includes('bad auth')) {
      console.log('\n💡 TIP: Your password seems incorrect. Check the password in your .env file.');
    } else if (error.message.includes('ETIMEDOUT')) {
      console.log('\n💡 TIP: Connection timed out. Make sure your IP is whitelisted in MongoDB Atlas or check your internet.');
    } else if (error.message.includes('ECONNREFUSED')) {
      console.log('\n💡 TIP: Connection refused. If using local MongoDB, make sure the service is running.');
    }
    
    process.exit(1);
  }
};

testConnection();
