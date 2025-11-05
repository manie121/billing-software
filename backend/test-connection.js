const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const testMongoConnection = async () => {
  try {
    console.log('🔄 Testing MongoDB Atlas connection...');
    console.log('📍 Connection URI:', process.env.MONGODB_URI?.replace(/\/\/([^:]+):([^@]+)@/, '//$1:****@'));

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);

    console.log('✅ Successfully connected to MongoDB Atlas!');
    console.log('📊 Database Name:', mongoose.connection.db.databaseName);
    console.log('🏠 Host:', mongoose.connection.host);

    // Test creating a simple document
    const testCollection = mongoose.connection.db.collection('connection_test');
    const result = await testCollection.insertOne({
      test: true,
      timestamp: new Date(),
      message: 'Connection test successful'
    });

    console.log('✅ Test document created with ID:', result.insertedId);

    // Clean up test document
    await testCollection.deleteOne({ _id: result.insertedId });
    console.log('🧹 Test document cleaned up');

    // List collections
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('📋 Available collections:', collections.map(c => c.name));

    console.log('🎉 MongoDB Atlas connection test completed successfully!');

  } catch (error) {
    console.error('❌ MongoDB connection failed:');
    console.error('Error:', error.message);

    if (error.message.includes('authentication failed')) {
      console.log('💡 Check your username and password in the connection string');
    }
    if (error.message.includes('network error') || error.message.includes('ENOTFOUND')) {
      console.log('💡 Check your internet connection and cluster URL');
    }
    if (error.message.includes('not authorized')) {
      console.log('💡 Check IP whitelist in MongoDB Atlas');
    }
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Connection closed');
    process.exit(0);
  }
};

// Run the test
testMongoConnection();