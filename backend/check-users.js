const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const User = require('./src/models/User');
const connectDB = require('./src/config/database');

const checkAndCreateUsers = async () => {
  try {
    console.log('🔍 Checking database users...');
    await connectDB();

    // Check if any users exist
    const userCount = await User.countDocuments();
    console.log(`📊 Total users in database: ${userCount}`);

    if (userCount === 0) {
      console.log('👤 No users found. Creating admin user...');

      // Create admin user
      const adminUser = await User.create({
        username: 'admin',
        email: 'admin@billingsoft.com',
        password: 'admin123',
        fullName: 'System Administrator',
        role: 'admin',
        phone: '9876543210'
      });

      console.log('✅ Admin user created successfully');
      console.log('📧 Email: admin@billingsoft.com');
      console.log('🔐 Password: admin123');
      console.log('👤 Username: admin');

      // Create regular user
      const regularUser = await User.create({
        username: 'user',
        email: 'user@billingsoft.com',
        password: 'user123',
        fullName: 'Regular User',
        role: 'user',
        phone: '9876543211'
      });

      console.log('✅ Regular user created successfully');
      console.log('📧 Email: user@billingsoft.com');
      console.log('🔐 Password: user123');
      console.log('👤 Username: user');

    } else {
      console.log('👥 Users found in database:');
      const users = await User.find({}, 'username email role isActive');
      users.forEach(user => {
        console.log(`  - ${user.username} (${user.email}) - Role: ${user.role} - Active: ${user.isActive}`);
      });
    }

    // Test login for admin user
    console.log('\n🧪 Testing admin login...');
    const adminUser = await User.findOne({ username: 'admin' }).select('+password');

    if (adminUser) {
      const isPasswordValid = await adminUser.matchPassword('admin123');
      console.log(`🔐 Admin password test: ${isPasswordValid ? '✅ Valid' : '❌ Invalid'}`);
      console.log(`🔓 Admin account active: ${adminUser.isActive ? '✅ Yes' : '❌ No'}`);
    } else {
      console.log('❌ Admin user not found');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    mongoose.connection.close();
    console.log('🔌 Database connection closed');
  }
};

checkAndCreateUsers();