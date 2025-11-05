# MongoDB Atlas Setup Guide

## Setting up Cloud Database for Billing Software

### 🚀 Step 1: Create MongoDB Atlas Account

1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Click **"Try Free"** or **"Sign Up"**
3. Create account with your email
4. Verify your email address

### 🌐 Step 2: Create a New Cluster

1. **Login** to MongoDB Atlas
2. Click **"Create"** → **"Database"**
3. Choose **FREE tier (M0 Sandbox)**
   - Provider: **AWS** (recommended)
   - Region: Choose closest to your location
   - Cluster Name: `billing-software`
4. Click **"Create Cluster"** (takes 3-5 minutes)

### 🔐 Step 3: Configure Database Security

#### A. Create Database User

1. Go to **"Database Access"** in left sidebar
2. Click **"Add New Database User"**
3. Choose **"Password"** authentication
4. Username: `billingadmin`
5. Password: **Generate secure password** (save it!)
6. Database User Privileges: **"Atlas admin"**
7. Click **"Add User"**

#### B. Configure Network Access

1. Go to **"Network Access"** in left sidebar
2. Click **"Add IP Address"**
3. Choose one option:
   - **For Development**: Click **"Allow Access from Anywhere"** (0.0.0.0/0)
   - **For Production**: Click **"Add Current IP Address"**
4. Click **"Confirm"**

### 🔗 Step 4: Get Connection String

1. Go back to **"Database"** → **"Clusters"**
2. Click **"Connect"** button on your cluster
3. Choose **"Connect your application"**
4. Select:
   - Driver: **Node.js**
   - Version: **6.0 or later**
5. **Copy the connection string** (looks like):
   ```
   mongodb+srv://billingadmin:<password>@billing-software.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

### ⚙️ Step 5: Update Your .env File

1. Replace the connection string in your `.env` file:

   ```env
   # Replace YOUR_PASSWORD_HERE with your actual password
   # Replace xxxxx with your cluster ID from the connection string
   MONGODB_URI=mongodb+srv://billingadmin:YOUR_ACTUAL_PASSWORD@billing-software.xxxxx.mongodb.net/billing_software?retryWrites=true&w=majority
   ```

2. **Example with real values:**
   ```env
   MONGODB_URI=mongodb+srv://billingadmin:MySecurePass123@billing-software.ab1cd.mongodb.net/billing_software?retryWrites=true&w=majority
   ```

### 🗄️ Step 6: Create Database and Collections

MongoDB Atlas will automatically create the database and collections when your application first connects and inserts data.

**Database Name**: `billing_software`
**Collections that will be created**:

- `users`
- `items`
- `invoices`
- `sales`
- `analytics`

### ✅ Step 7: Test the Connection

1. **Start your backend server:**

   ```bash
   cd backend
   npm start
   ```

2. **Look for successful connection message:**

   ```
   MongoDB connected: billing-software.xxxxx.mongodb.net
   Server running on port 5000
   ```

3. **If connection fails**, check:
   - Password is correct (no special characters that need encoding)
   - IP address is whitelisted
   - Cluster name matches
   - Database user has correct permissions

### 🔒 Security Best Practices

1. **Never commit your password** to version control
2. **Use environment variables** for all credentials
3. **Rotate passwords** regularly
4. **Limit IP access** in production
5. **Use least privilege** database user permissions

### 🌍 Production Deployment

When deploying to production (Heroku, Vercel, etc.):

1. **Add environment variables** to your hosting platform
2. **Update IP whitelist** to include your production server IPs
3. **Use a dedicated database user** for production
4. **Enable MongoDB Atlas monitoring** and alerts

### 📊 Monitor Your Database

1. Go to **"Metrics"** in MongoDB Atlas
2. Monitor:
   - **Connection count**
   - **Data usage**
   - **Query performance**
   - **Error rates**

### 🆘 Troubleshooting

**Common Issues:**

1. **"Authentication failed"**

   - Check username/password
   - Verify database user exists
   - Check user permissions

2. **"Connection timeout"**

   - Check IP whitelist
   - Verify internet connection
   - Check firewall settings

3. **"Database not found"**

   - Database will be created automatically
   - Check database name in connection string

4. **Special characters in password**
   - URL encode special characters:
     - `@` → `%40`
     - `#` → `%23`
     - `$` → `%24`
     - `&` → `%26`

### 💡 Next Steps

1. ✅ **Complete setup above**
2. 🚀 **Test connection**
3. 📱 **Run your application**
4. 🔍 **Monitor database usage**
5. 🛡️ **Review security settings**

---

### Quick Reference

**MongoDB Atlas Dashboard**: https://cloud.mongodb.com/
**Your Cluster**: `billing-software`
**Database**: `billing_software`
**User**: `billingadmin`

**Connection String Format:**

```
mongodb+srv://billingadmin:PASSWORD@billing-software.XXXXX.mongodb.net/billing_software?retryWrites=true&w=majority
```

---

**Need Help?**

- MongoDB Atlas Documentation: https://docs.atlas.mongodb.com/
- MongoDB Atlas Support: https://support.mongodb.com/
