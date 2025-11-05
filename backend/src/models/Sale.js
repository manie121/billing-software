const mongoose = require('mongoose');

const saleSchema = new mongoose.Schema({
  invoice: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Invoice',
    required: true
  },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true
  },
  items: [{
    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Item',
      required: true
    },
    name: String,
    quantity: Number,
    rate: Number,
    amount: Number
  }],
  totalAmount: {
    type: Number,
    required: true,
    min: [0, 'Total amount cannot be negative']
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'card', 'upi', 'netbanking', 'cheque', 'credit'],
    required: true
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'partial', 'paid', 'refunded'],
    default: 'paid'
  },
  saleDate: {
    type: Date,
    default: Date.now
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  profit: {
    type: Number,
    default: 0
  },
  commission: {
    type: Number,
    default: 0
  },
  notes: {
    type: String
  }
}, {
  timestamps: true
});

// Calculate profit before saving
saleSchema.pre('save', async function (next) {
  if (this.isNew || this.isModified('items')) {
    let totalProfit = 0;

    for (const saleItem of this.items) {
      const Item = mongoose.model('Item');
      const item = await Item.findById(saleItem.item);
      if (item && item.costPrice) {
        const profit = (saleItem.rate - item.costPrice) * saleItem.quantity;
        totalProfit += profit;
      }
    }

    this.profit = totalProfit;
  }
  next();
});

// Index for analytics and reporting
saleSchema.index({ saleDate: -1, paymentMethod: 1, paymentStatus: 1 });
saleSchema.index({ customer: 1, saleDate: -1 });

module.exports = mongoose.model('Sale', saleSchema);
