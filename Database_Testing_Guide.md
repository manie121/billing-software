# 🧪 Database Testing Guide - Add Items & Fetch Data

## Overview

This guide will help you test adding items to your MongoDB database and verifying if the data is properly stored and retrieved.

## 🚀 Quick Testing Steps

### Step 1: Start Your Backend Server

1. Open terminal in VS Code
2. Navigate to backend directory:
   ```bash
   cd backend
   ```
3. Start the server:
   ```bash
   npm start
   ```
4. ✅ **Expected Output:**
   ```
   Server running on port 5000
   MongoDB connected: billing-software.xxxxx.mongodb.net
   ```

### Step 2: Start Your Frontend

1. Open another terminal
2. Navigate to main directory:
   ```bash
   cd ..
   ```
3. Start frontend:
   ```bash
   npm run dev
   ```
4. ✅ **Expected Output:**
   ```
   Local:   http://localhost:5174/
   Network: use --host to expose
   ```

### Step 3: Access the Testing Interface

#### Option A: Use Built-in Database Tester

1. **Navigate to Items page:**

   - Go to `http://localhost:5174`
   - Login as admin
   - Click **"Items"** in sidebar
   - Click **"Test Database"** button

2. **Test Database Connection:**

   - Click **"Test Database Connection"**
   - ✅ Should show: `"Status": "Connected"`

3. **Test Fetching Items:**

   - Click **"Fetch All Items"**
   - ✅ Should display existing items or empty array

4. **Test Adding Item:**
   - Fill the form with test data
   - Click **"Create Test Item"**
   - ✅ Should show success response

#### Option B: Use Regular Add Item Feature

1. **Navigate to Items page**
2. **Click "Add New Item" button**
3. **Fill the form:**
   ```
   Item Name: Test Pizza
   SKU: TEST001
   Description: A delicious test pizza
   Category: Main Course
   Price: 599
   Stock: 50
   ```
4. **Click "Add Item"**
5. **Verify:** Item appears in the list

## 🔍 What to Look For

### ✅ Success Indicators:

- **Backend Console:** "MongoDB connected" message
- **Frontend:** No error messages
- **API Response:** `"success": true` in responses
- **Data Persistence:** Items appear after page refresh

### ❌ Error Indicators:

- **Connection Error:** "Failed to connect to MongoDB"
- **Auth Error:** "Authentication failed" or 401 errors
- **Validation Error:** "Item with this SKU already exists"
- **Network Error:** "Failed to fetch" or CORS errors

## 🛠️ Troubleshooting Common Issues

### 1. Backend Not Starting

**Problem:** `npm start` fails in backend
**Solutions:**

```bash
# Install dependencies
npm install

# Check Node.js version (should be 14+)
node --version

# Check if port 5000 is free
netstat -ano | findstr :5000
```

### 2. Database Connection Failed

**Problem:** "Failed to connect to MongoDB"
**Solutions:**

1. **Check .env file:**
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/billing_software
   ```
2. **Verify MongoDB Atlas:**
   - Cluster is running
   - IP address is whitelisted
   - Username/password are correct
3. **Test connection manually:**
   ```bash
   # In backend directory
   node -e "require('./src/config/database').connectDB()"
   ```

### 3. Authentication Issues

**Problem:** 401 Unauthorized errors
**Solutions:**

1. **Login first:** Make sure you're logged in as admin
2. **Check localStorage:** Look for 'token' in browser dev tools
3. **Verify token:** Should not be expired

### 4. CORS Errors

**Problem:** "Access to fetch blocked by CORS"
**Solutions:**

1. **Check backend CORS setup** in `server.js`
2. **Verify frontend URL** matches CORS origin
3. **Restart both servers**

### 5. Validation Errors

**Problem:** "Item with this SKU already exists"
**Solutions:**

1. **Use unique SKU:** Try "TEST002", "TEST003", etc.
2. **Check existing items** in database
3. **Use different item name**

## 📊 API Endpoints to Test

### Manual API Testing (using browser or Postman):

#### 1. Get All Items

```
GET http://localhost:5000/api/items
Headers: Authorization: Bearer YOUR_TOKEN
```

#### 2. Create New Item

```
POST http://localhost:5000/api/items
Headers:
  Authorization: Bearer YOUR_TOKEN
  Content-Type: application/json

Body:
{
  "name": "Test Item",
  "description": "Test description",
  "category": "Test Category",
  "sku": "TEST001",
  "price": 100,
  "stock": 10
}
```

#### 3. Get Single Item

```
GET http://localhost:5000/api/items/ITEM_ID
Headers: Authorization: Bearer YOUR_TOKEN
```

## 🎯 Step-by-Step Testing Checklist

### Pre-Testing Setup:

- [ ] MongoDB Atlas cluster is running
- [ ] .env file has correct MongoDB URI
- [ ] Backend dependencies installed (`npm install`)
- [ ] Frontend dependencies installed (`npm install`)

### Backend Testing:

- [ ] Backend starts without errors
- [ ] Database connection successful
- [ ] API routes respond (test with browser/Postman)

### Frontend Testing:

- [ ] Frontend loads without errors
- [ ] Login works (admin credentials)
- [ ] Items page loads
- [ ] Database tester opens
- [ ] Connection test passes

### Item Management Testing:

- [ ] Can fetch existing items
- [ ] Can create new item
- [ ] New item appears in list
- [ ] Item data persists after refresh
- [ ] Can search/filter items

### Data Verification:

- [ ] Check MongoDB Atlas dashboard for new collections
- [ ] Verify item count in database
- [ ] Check item data structure
- [ ] Test with multiple items

## 📈 Expected Database Structure

After adding items, your MongoDB database should have:

```
Database: billing_software
Collections:
├── items
│   ├── _id (ObjectId)
│   ├── name (String)
│   ├── description (String)
│   ├── category (String)
│   ├── sku (String, unique)
│   ├── price (Number)
│   ├── costPrice (Number)
│   ├── stock (Number)
│   ├── unit (String)
│   ├── tax (Number)
│   ├── supplier (String)
│   ├── isActive (Boolean)
│   ├── createdAt (Date)
│   └── updatedAt (Date)
├── users (for authentication)
└── other collections...
```

## 🔐 Admin Credentials

**Default Admin Login:**

- Email: `admin@billingsoft.com`
- Password: `admin123`

## 📱 Testing on Different Devices

1. **Desktop:** Full functionality testing
2. **Tablet:** Responsive design check
3. **Mobile:** Touch interface testing

## 🆘 Getting Help

If you encounter issues:

1. **Check browser console** for JavaScript errors
2. **Check backend logs** for server errors
3. **Verify network tab** in browser dev tools
4. **Test API endpoints manually** with Postman
5. **Check MongoDB Atlas logs** for database issues

## 🎉 Success Verification

You've successfully set up the database if:

- ✅ Items can be added via the form
- ✅ Items appear in the items list
- ✅ Data persists after page refresh
- ✅ No console errors
- ✅ MongoDB Atlas shows the data

---

**Next Steps:**

1. Test with multiple items
2. Test item updates and deletions
3. Test other features (invoices, sales, etc.)
4. Deploy to production when ready
