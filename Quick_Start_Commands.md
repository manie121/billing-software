# 🚀 Quick Start Commands - Add Items to MongoDB Atlas

## ⚡ Quick Setup (Copy & Paste Commands)

### 1. Configure Your MongoDB Atlas Connection

```bash
# First, update your .env file with your actual MongoDB Atlas connection string
# Replace YOUR_PASSWORD_HERE and xxxxx with your actual values
```

**Open `backend/.env` and update this line:**

```env
MONGODB_URI=mongodb+srv://billingadmin:YOUR_ACTUAL_PASSWORD@billing-software.YOUR_CLUSTER_ID.mongodb.net/billing_software?retryWrites=true&w=majority
```

### 2. Test MongoDB Connection

```bash
# Navigate to backend directory
cd backend

# Install dependencies (if not done)
npm install

# Test your MongoDB Atlas connection
node test-connection.js
```

**✅ Expected Output:**

```
🔄 Testing MongoDB Atlas connection...
✅ Successfully connected to MongoDB Atlas!
📊 Database Name: billing_software
🎉 MongoDB Atlas connection test completed successfully!
```

### 3. Start Backend Server

```bash
# Start the backend (keep this terminal open)
npm start
```

**✅ Expected Output:**

```
Server running on port 5000
MongoDB connected: billing-software.xxxxx.mongodb.net
```

### 4. Start Frontend Application

```bash
# Open NEW terminal window
cd ..

# Install frontend dependencies (if not done)
npm install

# Start frontend development server
npm run dev
```

**✅ Expected Output:**

```
Local:   http://localhost:5174/
Network: use --host to expose
```

### 5. Access the Application

```bash
# Open in browser (or click the link above)
start http://localhost:5174
```

---

## 📝 Step-by-Step Item Addition

### Login to Admin Panel

1. **Email:** `admin@billingsoft.com`
2. **Password:** `admin123`

### Add Your First Item

1. **Click "Items"** in sidebar
2. **Click "Add New Item"**
3. **Fill the form:**

```
Item Name: Test Pizza
SKU: PIZZA001
Description: Delicious test pizza
Category: Main Course
Price: 599
Cost Price: 300
Stock: 25
```

4. **Click "Add Item"**

### Verify in MongoDB Atlas

1. **Go to:** https://cloud.mongodb.com/
2. **Database → Browse Collections**
3. **See your item in:** `billing_software.items`

---

## 🔧 Troubleshooting Commands

### If Backend Won't Start:

```bash
cd backend
npm install
npm start
```

### If Frontend Won't Start:

```bash
npm install
npm run dev
```

### If MongoDB Connection Fails:

```bash
cd backend
node test-connection.js
# Check the error message and fix .env file
```

### Check if Ports Are Free:

```bash
# Check if port 5000 is free (backend)
netstat -ano | findstr :5000

# Check if port 5174 is free (frontend)
netstat -ano | findstr :5174
```

### Kill Processes (if needed):

```bash
# Kill process on port 5000
taskkill /PID [PID_NUMBER] /F

# Kill process on port 5174
taskkill /PID [PID_NUMBER] /F
```

---

## 🎯 Success Verification Commands

### Test API Manually:

```bash
# Test if backend is responding (in new terminal)
curl http://localhost:5000/api/items
```

### Check Backend Logs:

```bash
# In backend terminal, you should see:
# POST /api/items 201 - success when adding items
```

### Verify Frontend:

```bash
# Open browser developer tools (F12)
# Console should show no errors
# Network tab should show successful API calls
```

---

## 📋 Complete Test Checklist

Run these commands in order:

```bash
# 1. Test MongoDB connection
cd backend
node test-connection.js

# 2. Start backend (new terminal)
npm start

# 3. Start frontend (new terminal)
cd ..
npm run dev

# 4. Open browser
start http://localhost:5174

# 5. Login and add items through UI
# Email: admin@billingsoft.com
# Password: admin123
```

**✅ Success Indicators:**

- Backend shows "MongoDB connected"
- Frontend loads without errors
- Can login and see dashboard
- Items appear in UI after adding
- Items visible in MongoDB Atlas

---

## 🎉 Ready to Go!

Once you run these commands successfully:

1. ✅ Your MongoDB Atlas is connected
2. ✅ Backend API is running
3. ✅ Frontend is accessible
4. ✅ Items added via UI will appear in both interface and database

**Your complete setup is ready for adding items from UI to MongoDB Atlas!**
