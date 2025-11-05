const Invoice = require('../models/Invoice');
const Sale = require('../models/Sale');
const Customer = require('../models/Customer');
const Item = require('../models/Item');
const { asyncHandler } = require('../middleware/errorHandler');
const moment = require('moment');

// @desc    Get dashboard analytics
// @route   GET /api/analytics/dashboard
// @access  Private
const getDashboardAnalytics = asyncHandler(async (req, res) => {
  const today = moment().startOf('day');
  const thisMonth = moment().startOf('month');
  const thisYear = moment().startOf('year');

  // Revenue analytics
  const todayRevenue = await Sale.aggregate([
    {
      $match: {
        saleDate: { $gte: today.toDate() },
        paymentStatus: 'paid'
      }
    },
    {
      $group: {
        _id: null,
        total: { $sum: '$totalAmount' }
      }
    }
  ]);

  const monthlyRevenue = await Sale.aggregate([
    {
      $match: {
        saleDate: { $gte: thisMonth.toDate() },
        paymentStatus: 'paid'
      }
    },
    {
      $group: {
        _id: null,
        total: { $sum: '$totalAmount' }
      }
    }
  ]);

  const yearlyRevenue = await Sale.aggregate([
    {
      $match: {
        saleDate: { $gte: thisYear.toDate() },
        paymentStatus: 'paid'
      }
    },
    {
      $group: {
        _id: null,
        total: { $sum: '$totalAmount' }
      }
    }
  ]);

  // Invoice analytics
  const totalInvoices = await Invoice.countDocuments();
  const paidInvoices = await Invoice.countDocuments({ paymentStatus: 'paid' });
  const pendingInvoices = await Invoice.countDocuments({ paymentStatus: 'pending' });
  const overdueInvoices = await Invoice.countDocuments({
    status: 'overdue',
    dueDate: { $lt: new Date() }
  });

  // Outstanding payments
  const outstandingPayments = await Invoice.aggregate([
    {
      $match: {
        paymentStatus: { $in: ['pending', 'partial'] }
      }
    },
    {
      $group: {
        _id: null,
        total: { $sum: { $subtract: ['$grandTotal', '$paidAmount'] } }
      }
    }
  ]);

  // Customer analytics
  const totalCustomers = await Customer.countDocuments({ isActive: true });

  // Top customers by revenue
  const topCustomers = await Sale.aggregate([
    {
      $match: {
        saleDate: { $gte: thisMonth.toDate() }
      }
    },
    {
      $group: {
        _id: '$customer',
        totalSpent: { $sum: '$totalAmount' },
        ordersCount: { $sum: 1 }
      }
    },
    {
      $lookup: {
        from: 'customers',
        localField: '_id',
        foreignField: '_id',
        as: 'customerDetails'
      }
    },
    {
      $unwind: '$customerDetails'
    },
    {
      $sort: { totalSpent: -1 }
    },
    {
      $limit: 5
    },
    {
      $project: {
        name: '$customerDetails.name',
        totalSpent: 1,
        ordersCount: 1
      }
    }
  ]);

  // Payment method breakdown
  const paymentMethodBreakdown = await Sale.aggregate([
    {
      $match: {
        saleDate: { $gte: thisMonth.toDate() }
      }
    },
    {
      $group: {
        _id: '$paymentMethod',
        count: { $sum: 1 },
        total: { $sum: '$totalAmount' }
      }
    }
  ]);

  // Low stock items
  const lowStockItems = await Item.find({
    isActive: true,
    $expr: { $lte: ['$stock.current', '$stock.minimum'] }
  }).select('name sku stock').limit(5);

  // Recent sales
  const recentSales = await Sale.find()
    .populate('customer', 'name')
    .populate('invoice', 'invoiceNumber')
    .sort({ createdAt: -1 })
    .limit(5);

  res.status(200).json({
    success: true,
    data: {
      revenue: {
        today: todayRevenue[0]?.total || 0,
        thisMonth: monthlyRevenue[0]?.total || 0,
        thisYear: yearlyRevenue[0]?.total || 0
      },
      invoices: {
        total: totalInvoices,
        paid: paidInvoices,
        pending: pendingInvoices,
        overdue: overdueInvoices
      },
      outstandingPayments: outstandingPayments[0]?.total || 0,
      customers: {
        total: totalCustomers,
        top: topCustomers
      },
      paymentMethods: paymentMethodBreakdown,
      lowStockItems,
      recentSales
    }
  });
});

// @desc    Get sales analytics
// @route   GET /api/analytics/sales
// @access  Private
const getSalesAnalytics = asyncHandler(async (req, res) => {
  const { period = 'month', startDate, endDate } = req.query;

  let dateFilter = {};
  let groupBy = {};

  if (startDate && endDate) {
    dateFilter = {
      saleDate: {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      }
    };
  } else {
    // Default periods
    switch (period) {
      case 'week':
        dateFilter = { saleDate: { $gte: moment().subtract(7, 'days').toDate() } };
        groupBy = {
          _id: { $dayOfYear: '$saleDate' },
          date: { $first: '$saleDate' }
        };
        break;
      case 'month':
        dateFilter = { saleDate: { $gte: moment().subtract(30, 'days').toDate() } };
        groupBy = {
          _id: { $dayOfMonth: '$saleDate' },
          date: { $first: '$saleDate' }
        };
        break;
      case 'year':
        dateFilter = { saleDate: { $gte: moment().subtract(12, 'months').toDate() } };
        groupBy = {
          _id: { $month: '$saleDate' },
          date: { $first: '$saleDate' }
        };
        break;
    }
  }

  const salesData = await Sale.aggregate([
    { $match: dateFilter },
    {
      $group: {
        ...groupBy,
        sales: { $sum: '$totalAmount' },
        profit: { $sum: '$profit' },
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  // Top selling items
  const topItems = await Sale.aggregate([
    { $match: dateFilter },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.item',
        totalQuantity: { $sum: '$items.quantity' },
        totalRevenue: { $sum: '$items.amount' }
      }
    },
    {
      $lookup: {
        from: 'items',
        localField: '_id',
        foreignField: '_id',
        as: 'itemDetails'
      }
    },
    { $unwind: '$itemDetails' },
    { $sort: { totalQuantity: -1 } },
    { $limit: 10 },
    {
      $project: {
        name: '$itemDetails.name',
        sku: '$itemDetails.sku',
        category: '$itemDetails.category',
        totalQuantity: 1,
        totalRevenue: 1
      }
    }
  ]);

  res.status(200).json({
    success: true,
    data: {
      salesData,
      topItems
    }
  });
});

// @desc    Get inventory analytics
// @route   GET /api/analytics/inventory
// @access  Private
const getInventoryAnalytics = asyncHandler(async (req, res) => {
  // Total items and categories
  const totalItems = await Item.countDocuments({ isActive: true });
  const totalCategories = await Item.distinct('category', { isActive: true });

  // Low stock items
  const lowStockCount = await Item.countDocuments({
    isActive: true,
    $expr: { $lte: ['$stock.current', '$stock.minimum'] }
  });

  // Out of stock items
  const outOfStockCount = await Item.countDocuments({
    isActive: true,
    'stock.current': 0
  });

  // Top selling items (last 30 days)
  const topSellingItems = await Item.find({ isActive: true })
    .sort({ salesCount: -1 })
    .limit(10)
    .select('name sku category salesCount stock price');

  // Category-wise inventory value
  const categoryWiseValue = await Item.aggregate([
    { $match: { isActive: true } },
    {
      $group: {
        _id: '$category',
        totalValue: { $sum: { $multiply: ['$stock.current', '$price'] } },
        itemCount: { $sum: 1 },
        totalStock: { $sum: '$stock.current' }
      }
    },
    { $sort: { totalValue: -1 } }
  ]);

  res.status(200).json({
    success: true,
    data: {
      totalItems,
      totalCategories: totalCategories.length,
      lowStockCount,
      outOfStockCount,
      topSellingItems,
      categoryWiseValue
    }
  });
});

module.exports = {
  getDashboardAnalytics,
  getSalesAnalytics,
  getInventoryAnalytics
};
