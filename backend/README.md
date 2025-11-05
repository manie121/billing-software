# Billing Software Backend API Documentation

## Overview

This is a comprehensive RESTful API for a billing software application built with Node.js, Express, and MongoDB. The API provides endpoints for user authentication, invoice management, inventory control, customer management, and analytics.

## Base URL

```
Development: http://localhost:5000/api
```

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## Response Format

All API responses follow this standard format:

```json
{
  "success": true/false,
  "message": "Response message",
  "data": {
    // Response data
  }
}
```

## Error Handling

Error responses include:

```json
{
  "success": false,
  "message": "Error description",
  "details": ["Validation error details"] // For validation errors
}
```

## API Endpoints

### Authentication

#### POST /api/auth/register

Register a new user.

```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123",
  "fullName": "John Doe",
  "role": "user", // "admin" or "user"
  "phone": "9876543210"
}
```

#### POST /api/auth/login

Login user.

```json
{
  "username": "johndoe", // or email
  "password": "password123"
}
```

#### GET /api/auth/profile

Get current user profile. (Protected)

#### PUT /api/auth/profile

Update user profile. (Protected)

```json
{
  "fullName": "John Doe Updated",
  "phone": "9876543211",
  "address": {
    "street": "123 Main St",
    "city": "Mumbai",
    "state": "Maharashtra",
    "zipCode": "400001",
    "country": "India"
  }
}
```

#### PUT /api/auth/change-password

Change user password. (Protected)

```json
{
  "currentPassword": "oldpassword",
  "newPassword": "newpassword"
}
```

### Customers

#### POST /api/customers

Create a new customer. (Protected)

```json
{
  "name": "Customer Name",
  "email": "customer@example.com",
  "phone": "9876543210",
  "address": {
    "street": "123 Customer St",
    "city": "Mumbai",
    "state": "Maharashtra",
    "zipCode": "400001",
    "country": "India"
  },
  "companyName": "Customer Company",
  "gstin": "27AABCU9603R1ZV",
  "panNumber": "AABCU9603R",
  "creditLimit": 50000
}
```

#### GET /api/customers

Get all customers with pagination. (Protected)
Query parameters:

- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `search`: Search term
- `sortBy`: Sort field (default: createdAt)
- `sortOrder`: asc/desc (default: desc)

#### GET /api/customers/:id

Get single customer by ID. (Protected)

#### PUT /api/customers/:id

Update customer. (Protected)

#### DELETE /api/customers/:id

Delete customer (soft delete). (Protected, Admin only)

### Items/Inventory

#### POST /api/items

Create a new item. (Protected, Admin only)

```json
{
  "name": "Product Name",
  "description": "Product description",
  "category": "Electronics",
  "sku": "ELC001",
  "price": 2999,
  "costPrice": 2200,
  "unit": "piece",
  "stock": {
    "current": 50,
    "minimum": 10,
    "maximum": 200
  },
  "tax": {
    "gst": 18,
    "cess": 0
  },
  "supplier": {
    "name": "Supplier Name",
    "contact": "9876543220",
    "email": "supplier@example.com"
  }
}
```

#### GET /api/items

Get all items with pagination. (Protected)
Query parameters:

- `page`: Page number
- `limit`: Items per page
- `category`: Filter by category
- `lowStock`: true/false
- `search`: Search term
- `sortBy`: Sort field
- `sortOrder`: asc/desc

#### GET /api/items/:id

Get single item by ID. (Protected)

#### PUT /api/items/:id

Update item. (Protected, Admin only)

#### DELETE /api/items/:id

Delete item (soft delete). (Protected, Admin only)

#### PUT /api/items/:id/stock

Update item stock. (Protected, Admin only)

```json
{
  "quantity": 10,
  "operation": "add" // or "subtract"
}
```

#### GET /api/items/alerts/low-stock

Get items with low stock. (Protected)

#### GET /api/items/categories

Get all item categories. (Protected)

### Invoices

#### POST /api/invoices

Create a new invoice. (Protected)

```json
{
  "customer": "customer_id",
  "customerDetails": {
    "name": "Customer Name",
    "email": "customer@example.com",
    "phone": "9876543210",
    "address": {
      "street": "123 Street",
      "city": "Mumbai",
      "state": "Maharashtra",
      "zipCode": "400001",
      "country": "India"
    }
  },
  "items": [
    {
      "item": "item_id",
      "quantity": 2,
      "rate": 1500,
      "discount": 0
    }
  ],
  "serviceCharge": 50,
  "paymentMethod": "cash",
  "notes": "Invoice notes",
  "terms": "Payment terms"
}
```

#### GET /api/invoices

Get all invoices with pagination. (Protected)
Query parameters:

- `page`: Page number
- `limit`: Items per page
- `status`: Filter by status
- `paymentStatus`: Filter by payment status
- `customer`: Filter by customer ID
- `startDate`: Filter from date
- `endDate`: Filter to date
- `search`: Search term

#### GET /api/invoices/:id

Get single invoice by ID. (Protected)

#### PUT /api/invoices/:id

Update invoice. (Protected)

#### DELETE /api/invoices/:id

Delete invoice. (Protected, Admin only)

#### PUT /api/invoices/:id/pay

Mark invoice as paid. (Protected)

```json
{
  "paidAmount": 3000,
  "paymentMethod": "card"
}
```

### Analytics

#### GET /api/analytics/dashboard

Get dashboard analytics. (Protected)
Returns:

- Revenue statistics (today, this month, this year)
- Invoice statistics
- Outstanding payments
- Customer analytics
- Payment method breakdown
- Low stock items
- Recent sales

#### GET /api/analytics/sales

Get sales analytics. (Protected)
Query parameters:

- `period`: week/month/year
- `startDate`: Custom start date
- `endDate`: Custom end date

#### GET /api/analytics/inventory

Get inventory analytics. (Protected)
Returns:

- Total items and categories
- Low stock and out of stock counts
- Top selling items
- Category-wise inventory value

## Status Codes

- `200`: Success
- `201`: Created
- `400`: Bad Request (Validation errors)
- `401`: Unauthorized (Authentication required)
- `403`: Forbidden (Insufficient permissions)
- `404`: Not Found
- `429`: Too Many Requests (Rate limited)
- `500`: Internal Server Error

## Rate Limiting

- General API: 100 requests per 15 minutes per IP
- Authentication endpoints: 5 requests per 15 minutes per IP

## Environment Variables

Create a `.env` file in the backend root directory:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/billing_software
JWT_SECRET=your_super_secure_jwt_secret
JWT_EXPIRE=30d
FRONTEND_URL=http://localhost:5174
ADMIN_EMAIL=admin@billingsoft.com
ADMIN_PASSWORD=admin123
```

## Setup Instructions

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Setup MongoDB

Make sure MongoDB is running locally or update the `MONGODB_URI` in `.env` for a cloud database.

### 3. Seed Database

```bash
npm run seed
```

### 4. Start Development Server

```bash
npm run dev
```

### 5. Start Production Server

```bash
npm start
```

## Default Credentials

After seeding the database:

- **Admin**: username: `admin`, password: `admin123`
- **User**: username: `user`, password: `user123`

## Health Check

```
GET /health
```

Returns server health status.

## Testing

```bash
npm test
```

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── customerController.js
│   │   ├── itemController.js
│   │   ├── invoiceController.js
│   │   └── analyticsController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── errorHandler.js
│   │   └── rateLimiter.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Customer.js
│   │   ├── Item.js
│   │   ├── Invoice.js
│   │   └── Sale.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── customers.js
│   │   ├── items.js
│   │   ├── invoices.js
│   │   └── analytics.js
│   ├── seeds/
│   │   └── seedData.js
│   ├── utils/
│   │   └── validation.js
│   └── server.js
├── .env
├── .gitignore
└── package.json
```

## Support

For support or questions, please contact the development team.
