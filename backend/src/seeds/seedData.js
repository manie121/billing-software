const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

// Load environment variables
dotenv.config();

// Import models
const User = require('../models/User');
const Customer = require('../models/Customer');
const Item = require('../models/Item');
const Invoice = require('../models/Invoice');

// Database connection
const connectDB = require('../config/database');

const seedData = async () => {
  try {
    await connectDB();

    console.log('🌱 Starting data seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Customer.deleteMany({});
    await Item.deleteMany({});
    await Invoice.deleteMany({});

    console.log('🗑️  Cleared existing data');

    // Create admin user
    const adminUser = await User.create({
      username: 'admin',
      email: process.env.ADMIN_EMAIL || 'admin@billingsoft.com',
      password: process.env.ADMIN_PASSWORD || 'admin123',
      fullName: 'System Administrator',
      role: 'admin',
      phone: '9876543210',
      address: {
        street: '123 Admin Street',
        city: 'Admin City',
        state: 'Admin State',
        zipCode: '12345',
        country: 'India'
      }
    });

    // Create regular user
    const regularUser = await User.create({
      username: 'user',
      email: 'user@billingsoft.com',
      password: 'user123',
      fullName: 'Regular User',
      role: 'user',
      phone: '9876543211'
    });

    console.log('👥 Created users');

    // Create customers
    const customers = await Customer.create([
      {
        name: 'Rajesh Kumar',
        email: 'rajesh.kumar@email.com',
        phone: '9876543212',
        address: {
          street: '456 Customer Street',
          city: 'Mumbai',
          state: 'Maharashtra',
          zipCode: '400001',
          country: 'India'
        },
        companyName: 'Kumar Enterprises',
        gstin: '27AABCU9603R1ZV',
        panNumber: 'AABCU9603R',
        creditLimit: 50000
      },
      {
        name: 'Priya Sharma',
        email: 'priya.sharma@email.com',
        phone: '9876543213',
        address: {
          street: '789 Business Lane',
          city: 'Delhi',
          state: 'Delhi',
          zipCode: '110001',
          country: 'India'
        },
        companyName: 'Sharma Trading Co.',
        creditLimit: 30000
      },
      {
        name: 'Amit Singh',
        email: 'amit.singh@email.com',
        phone: '9876543214',
        address: {
          street: '321 Trade Road',
          city: 'Bangalore',
          state: 'Karnataka',
          zipCode: '560001',
          country: 'India'
        },
        companyName: 'Singh Industries',
        creditLimit: 75000
      },
      {
        name: 'Anita Verma',
        email: 'anita.verma@email.com',
        phone: '9876543215',
        address: {
          street: '654 Commerce Street',
          city: 'Chennai',
          state: 'Tamil Nadu',
          zipCode: '600001',
          country: 'India'
        },
        companyName: 'Verma Suppliers',
        creditLimit: 40000
      },
      {
        name: 'Rahul Gupta',
        email: 'rahul.gupta@email.com',
        phone: '9876543216',
        address: {
          street: '987 Market Square',
          city: 'Pune',
          state: 'Maharashtra',
          zipCode: '411001',
          country: 'India'
        },
        companyName: 'Gupta Retail',
        creditLimit: 25000
      }
    ]);

    console.log('🏢 Created customers');

    // Create items
    const items = await Item.create([
      {
        name: 'Wireless Bluetooth Headphones',
        description: 'High-quality wireless headphones with noise cancellation',
        category: 'Electronics',
        sku: 'ELC001',
        price: 2999,
        costPrice: 2200,
        unit: 'piece',
        stock: {
          current: 50,
          minimum: 10,
          maximum: 200
        },
        tax: {
          gst: 18,
          cess: 0
        },
        supplier: {
          name: 'Tech Supplies Co.',
          contact: '9876543220',
          email: 'supplier@techsupplies.com'
        },
        tags: ['electronics', 'audio', 'wireless']
      },
      {
        name: 'Gaming Mouse',
        description: 'Ergonomic gaming mouse with RGB lighting',
        category: 'Electronics',
        sku: 'ELC002',
        price: 1499,
        costPrice: 1100,
        unit: 'piece',
        stock: {
          current: 75,
          minimum: 15,
          maximum: 150
        },
        tax: {
          gst: 18,
          cess: 0
        },
        tags: ['electronics', 'gaming', 'computer']
      },
      {
        name: 'Office Chair',
        description: 'Comfortable ergonomic office chair',
        category: 'Furniture',
        sku: 'FUR001',
        price: 8999,
        costPrice: 6500,
        unit: 'piece',
        stock: {
          current: 25,
          minimum: 5,
          maximum: 50
        },
        tax: {
          gst: 18,
          cess: 0
        },
        tags: ['furniture', 'office', 'chair']
      },
      {
        name: 'Notebook Set',
        description: 'Set of 5 ruled notebooks',
        category: 'Stationery',
        sku: 'STA001',
        price: 299,
        costPrice: 200,
        unit: 'packet',
        stock: {
          current: 100,
          minimum: 20,
          maximum: 300
        },
        tax: {
          gst: 12,
          cess: 0
        },
        tags: ['stationery', 'notebook', 'office']
      },
      {
        name: 'Desk Lamp',
        description: 'LED desk lamp with adjustable brightness',
        category: 'Electronics',
        sku: 'ELC003',
        price: 1899,
        costPrice: 1400,
        unit: 'piece',
        stock: {
          current: 40,
          minimum: 8,
          maximum: 80
        },
        tax: {
          gst: 18,
          cess: 0
        },
        tags: ['electronics', 'lighting', 'desk']
      },
      {
        name: 'Coffee Mug Set',
        description: 'Set of 4 ceramic coffee mugs',
        category: 'Kitchen',
        sku: 'KIT001',
        price: 799,
        costPrice: 550,
        unit: 'packet',
        stock: {
          current: 60,
          minimum: 12,
          maximum: 120
        },
        tax: {
          gst: 12,
          cess: 0
        },
        tags: ['kitchen', 'ceramic', 'coffee']
      },
      {
        name: 'Whiteboard',
        description: 'Magnetic whiteboard 3x4 feet',
        category: 'Office Supplies',
        sku: 'OFF001',
        price: 2499,
        costPrice: 1800,
        unit: 'piece',
        stock: {
          current: 30,
          minimum: 6,
          maximum: 60
        },
        tax: {
          gst: 18,
          cess: 0
        },
        tags: ['office', 'whiteboard', 'magnetic']
      },
      {
        name: 'Pen Drive 32GB',
        description: 'High-speed USB 3.0 pen drive',
        category: 'Electronics',
        sku: 'ELC004',
        price: 899,
        costPrice: 650,
        unit: 'piece',
        stock: {
          current: 80,
          minimum: 16,
          maximum: 200
        },
        tax: {
          gst: 18,
          cess: 0
        },
        tags: ['electronics', 'storage', 'usb']
      },
      {
        name: 'Printing Paper A4',
        description: 'High-quality A4 size printing paper (500 sheets)',
        category: 'Stationery',
        sku: 'STA002',
        price: 349,
        costPrice: 250,
        unit: 'packet',
        stock: {
          current: 3,  // Low stock item
          minimum: 10,
          maximum: 200
        },
        tax: {
          gst: 12,
          cess: 0
        },
        tags: ['stationery', 'paper', 'printing']
      },
      {
        name: 'Monitor Stand',
        description: 'Adjustable monitor stand with storage',
        category: 'Office Supplies',
        sku: 'OFF002',
        price: 1599,
        costPrice: 1200,
        unit: 'piece',
        stock: {
          current: 35,
          minimum: 7,
          maximum: 70
        },
        tax: {
          gst: 18,
          cess: 0
        },
        tags: ['office', 'monitor', 'stand']
      }
    ]);

    console.log('📦 Created items');

    // Create sample invoices
    const sampleInvoices = [];
    for (let i = 0; i < 10; i++) {
      const customer = customers[Math.floor(Math.random() * customers.length)];
      const selectedItems = [];

      // Add 1-3 random items to each invoice
      const itemCount = Math.floor(Math.random() * 3) + 1;
      for (let j = 0; j < itemCount; j++) {
        const item = items[Math.floor(Math.random() * items.length)];
        const quantity = Math.floor(Math.random() * 5) + 1;

        selectedItems.push({
          item: item._id,
          name: item.name,
          quantity: quantity,
          unit: item.unit,
          rate: item.price,
          amount: quantity * item.price,
          tax: item.tax,
          discount: 0
        });
      }

      const subtotal = selectedItems.reduce((acc, item) => acc + item.amount, 0);
      const serviceCharge = 50;
      const grandTotal = subtotal + serviceCharge;

      const invoice = {
        invoiceNumber: `INV-${String(i + 1).padStart(3, '0')}`,
        customer: customer._id,
        customerDetails: {
          name: customer.name,
          email: customer.email,
          phone: customer.phone,
          address: customer.address,
          gstin: customer.gstin
        },
        items: selectedItems,
        subtotal: subtotal,
        grandTotal: grandTotal,
        serviceCharge: serviceCharge,
        paymentMethod: ['cash', 'card', 'upi'][Math.floor(Math.random() * 3)],
        status: ['draft', 'sent', 'paid'][Math.floor(Math.random() * 3)],
        paymentStatus: ['pending', 'paid'][Math.floor(Math.random() * 2)],
        createdBy: adminUser._id,
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000) // Random date within last 30 days
      };

      sampleInvoices.push(invoice);
    }

    await Invoice.create(sampleInvoices);

    console.log('🧾 Created sample invoices');

    console.log('\n✅ Data seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`   👥 Users: ${await User.countDocuments()}`);
    console.log(`   🏢 Customers: ${await Customer.countDocuments()}`);
    console.log(`   📦 Items: ${await Item.countDocuments()}`);
    console.log(`   🧾 Invoices: ${await Invoice.countDocuments()}`);

    console.log('\n🔐 Login Credentials:');
    console.log('   Admin: username: admin, password: admin123');
    console.log('   User:  username: user, password: user123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    process.exit(1);
  }
};

// Run seeding
seedData();
