const mongoose = require('mongoose');

const invoiceItemSchema = new mongoose.Schema({
  item: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Item'
  },
  name: {
    type: String,
    required: true
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [0.01, 'Quantity must be greater than 0']
  },
  unit: {
    type: String,
    default: ''
  },
  rate: {
    type: Number,
    required: [true, 'Rate is required'],
    min: [0, 'Rate cannot be negative']
  },
  amount: {
    type: Number,
    required: true,
    min: [0, 'Amount cannot be negative']
  },
  tax: {
    gst: {
      type: Number,
      default: 18
    },
    cess: {
      type: Number,
      default: 0
    }
  },
  discount: {
    type: Number,
    default: 0,
    min: [0, 'Discount cannot be negative']
  }
});

const invoiceSchema = new mongoose.Schema({
  invoiceNumber: {
    type: String,
    required: true,
    unique: true,
    uppercase: true
  },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    // customer may be absent when using free-text customerDetails
    required: false
  },
  customerDetails: {
    name: String,
    email: String,
    phone: String,
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String
    },
    gstin: String
  },
  items: [invoiceItemSchema],
  subtotal: {
    type: Number,
    required: true,
    min: [0, 'Subtotal cannot be negative']
  },
  totalTax: {
    type: Number,
    default: 0,
    min: [0, 'Total tax cannot be negative']
  },
  totalDiscount: {
    type: Number,
    default: 0,
    min: [0, 'Total discount cannot be negative']
  },
  serviceCharge: {
    type: Number,
    default: 0,
    min: [0, 'Service charge cannot be negative']
  },
  grandTotal: {
    type: Number,
    required: true,
    min: [0, 'Grand total cannot be negative']
  },
  status: {
    type: String,
    enum: ['draft', 'sent', 'paid', 'overdue', 'cancelled'],
    default: 'draft'
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'card', 'upi', 'netbanking', 'cheque', 'credit'],
    default: 'cash'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'partial', 'paid', 'refunded'],
    default: 'pending'
  },
  paidAmount: {
    type: Number,
    default: 0,
    min: [0, 'Paid amount cannot be negative']
  },
  dueDate: {
    type: Date
  },
  notes: {
    type: String
  },
  terms: {
    type: String
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  discountPercentage: {
    type: Number,
    default: 0,
    min: [0, 'Discount percentage cannot be negative'],
    max: [100, 'Discount percentage cannot exceed 100']
  },
  shippingAddress: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  billingAddress: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  }
}, {
  timestamps: true
});

// Generate invoice number before validation so required checks pass
invoiceSchema.pre('validate', async function (next) {
  if (!this.invoiceNumber) {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');

    // Find the latest invoice for this month
    const latestInvoice = await this.constructor.findOne({
      invoiceNumber: new RegExp(`^INV-${year}${month}`)
    }).sort({ invoiceNumber: -1 });

    let sequence = 1;
    if (latestInvoice) {
      const lastSequence = parseInt(latestInvoice.invoiceNumber.slice(-3));
      sequence = lastSequence + 1;
    }

    this.invoiceNumber = `INV-${year}${month}${sequence.toString().padStart(3, '0')}`;
  }
  next();
});

// Calculate totals before validation so subtotal/grandTotal are set for required checks
invoiceSchema.pre('validate', function (next) {
  this.subtotal = this.items.reduce((sum, item) => sum + item.amount, 0);
  this.totalTax = this.items.reduce((sum, item) => {
    const taxAmount = (item.amount * item.tax.gst / 100) + (item.amount * item.tax.cess / 100);
    return sum + taxAmount;
  }, 0);
  this.totalDiscount = this.items.reduce((sum, item) => sum + item.discount, 0);
  this.grandTotal = this.subtotal + this.totalTax - this.totalDiscount + this.serviceCharge;
  next();
});

// Ensure either a linked customer or free-text customerDetails.name exists
invoiceSchema.path('customer').validate(function (value) {
  if (!value && (!this.customerDetails || !this.customerDetails.name)) {
    return false;
  }
  return true;
}, 'Customer is required');

// Index for better search and performance
invoiceSchema.index({ invoiceNumber: 1, customer: 1, status: 1, createdAt: -1 });
invoiceSchema.index({ 'customerDetails.name': 'text', 'customerDetails.phone': 'text' });

module.exports = mongoose.model('Invoice', invoiceSchema);
