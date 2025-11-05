const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Item name is required'],
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    trim: true
  },
  sku: {
    type: String,
    unique: true,
    required: [true, 'SKU is required'],
    uppercase: true,
    trim: true
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  costPrice: {
    type: Number,
    min: [0, 'Cost price cannot be negative']
  },
  unit: {
    type: String,
    required: [true, 'Unit is required'],
    enum: ['piece', 'kg', 'liter', 'meter', 'box', 'dozen', 'packet', 'gram']
  },
  stock: {
    current: {
      type: Number,
      default: 0,
      min: [0, 'Stock cannot be negative']
    },
    minimum: {
      type: Number,
      default: 5
    },
    maximum: {
      type: Number,
      default: 1000
    }
  },
  tax: {
    gst: {
      type: Number,
      default: 18,
      min: [0, 'GST cannot be negative'],
      max: [100, 'GST cannot exceed 100%']
    },
    cess: {
      type: Number,
      default: 0,
      min: [0, 'Cess cannot be negative']
    }
  },
  images: [{
    url: String,
    alt: String
  }],
  barcode: {
    type: String,
    unique: true,
    sparse: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  supplier: {
    name: String,
    contact: String,
    email: String
  },
  dimensions: {
    length: Number,
    width: Number,
    height: Number,
    weight: Number
  },
  tags: [String],
  salesCount: {
    type: Number,
    default: 0
  },
  lastSold: {
    type: Date
  }
}, {
  timestamps: true
});

// Virtual for profit margin
itemSchema.virtual('profitMargin').get(function () {
  if (this.costPrice && this.price) {
    return ((this.price - this.costPrice) / this.costPrice * 100).toFixed(2);
  }
  return 0;
});

// Virtual for low stock alert
itemSchema.virtual('isLowStock').get(function () {
  return this.stock.current <= this.stock.minimum;
});

// Index for better search
itemSchema.index({ name: 'text', description: 'text', sku: 'text', category: 'text' });

module.exports = mongoose.model('Item', itemSchema);
