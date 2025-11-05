const Invoice = require('../models/Invoice');
const Customer = require('../models/Customer');
const Item = require('../models/Item');
const Sale = require('../models/Sale');
const { asyncHandler } = require('../middleware/errorHandler');

// @desc    Create a new invoice
// @route   POST /api/invoices
// @access  Private
const createInvoice = asyncHandler(async (req, res) => {
  const {
    customer,
    customerDetails,
    items,
    serviceCharge,
    notes,
    terms,
    dueDate,
    paymentMethod,
    discountPercentage,
    shippingAddress,
    billingAddress
  } = req.body;

  // Normalize customer input: accept either id string or object { _id }
  let customerId = null;
  if (customer) {
    if (typeof customer === 'object') {
      customerId = customer._id || customer.id || null;
    } else {
      customerId = customer;
    }
  }

  // If a customer id is provided, validate it exists. If not provided, we expect customerDetails.name for free-text customers.
  if (customerId) {
    const customerExists = await Customer.findById(customerId);
    if (!customerExists) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }
  } else {
    if (!customerDetails || !customerDetails.name) {
      return res.status(400).json({ success: false, message: 'Customer information required' });
    }
  }

  // Validate items and calculate amounts. Support both catalog items (with item id) and free-text items.
  const validatedItems = [];
  for (const item of items || []) {
    // If item.item exists, treat as catalog item and validate stock
    if (item.item) {
      const itemExists = await Item.findById(item.item);
      if (!itemExists) {
        return res.status(404).json({
          success: false,
          message: `Item with ID ${item.item} not found`
        });
      }

      // Check stock availability
      if (itemExists.stock && typeof itemExists.stock.current === 'number' && itemExists.stock.current < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for item ${itemExists.name}. Available: ${itemExists.stock.current}, Requested: ${item.quantity}`
        });
      }

      validatedItems.push({
        ...item,
        name: itemExists.name,
        unit: itemExists.unit,
        amount: (item.quantity || 0) * (item.rate || 0),
        tax: itemExists.tax ? { gst: itemExists.tax.gst, cess: itemExists.tax.cess } : { gst: 0, cess: 0 }
      });
    } else {
      // Free-text/service item: no stock check; use provided name, rate, qty
      validatedItems.push({
        ...item,
        amount: (item.quantity || 0) * (item.rate || 0),
        tax: { gst: 0, cess: 0 }
      });
    }
  }

  // Create invoice
  const invoice = await Invoice.create({
    // store customer as id if provided, else undefined (customerDetails contains free-text info)
    customer: customerId || null,
    customerDetails: customerId ? undefined : customerDetails,
    items: validatedItems,
    serviceCharge: serviceCharge || 0,
    notes,
    terms,
    dueDate,
    paymentMethod: paymentMethod || 'cash',
    discountPercentage: discountPercentage || 0,
    shippingAddress,
    billingAddress,
    createdBy: req.user._id
  });

  // Update item stock only for validated catalog items
  for (const item of validatedItems) {
    if (item.item) {
      await Item.findByIdAndUpdate(
        item.item,
        {
          $inc: {
            'stock.current': -item.quantity,
            salesCount: item.quantity
          },
          lastSold: new Date()
        }
      );
    }
  }

  // Populate the created invoice
  const populatedInvoice = await Invoice.findById(invoice._id)
    .populate('customer', 'name email phone companyName')
    .populate('createdBy', 'username fullName')
    .populate('items.item', 'name sku category');

  res.status(201).json({
    success: true,
    message: 'Invoice created successfully',
    data: { invoice: populatedInvoice }
  });
});

// @desc    Get all invoices
// @route   GET /api/invoices
// @access  Private
const getInvoices = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    status,
    paymentStatus,
    customer,
    startDate,
    endDate,
    search
  } = req.query;

  // Build filter object
  const filter = {};

  // Role-based filtering
  if (req.user.role !== 'admin') {
    filter.createdBy = req.user._id;
  }

  if (status) filter.status = status;
  if (paymentStatus) filter.paymentStatus = paymentStatus;
  if (customer) filter.customer = customer;

  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) filter.createdAt.$gte = new Date(startDate);
    if (endDate) filter.createdAt.$lte = new Date(endDate);
  }

  if (search) {
    filter.$or = [
      { invoiceNumber: { $regex: search, $options: 'i' } },
      { 'customerDetails.name': { $regex: search, $options: 'i' } },
      { 'customerDetails.phone': { $regex: search, $options: 'i' } }
    ];
  }

  const opts = {
    page: parseInt(page),
    limit: parseInt(limit),
    sort: { createdAt: -1 }
  };

  const skip = (opts.page - 1) * opts.limit;

  // Fetch docs with populate
  const docs = await Invoice.find(filter)
    .sort(opts.sort)
    .skip(skip)
    .limit(opts.limit)
    .populate('customer', 'name email phone companyName')
    .populate('createdBy', 'username fullName')
    .exec();

  const totalDocs = await Invoice.countDocuments(filter);
  const totalPages = Math.ceil(totalDocs / opts.limit) || 1;

  const invoices = {
    docs,
    totalDocs,
    limit: opts.limit,
    page: opts.page,
    totalPages
  };

  res.status(200).json({
    success: true,
    data: invoices
  });
});

// @desc    Get single invoice
// @route   GET /api/invoices/:id
// @access  Private
const getInvoice = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findById(req.params.id)
    .populate('customer')
    .populate('createdBy', 'username fullName')
    .populate('items.item', 'name sku category unit');

  if (!invoice) {
    return res.status(404).json({
      success: false,
      message: 'Invoice not found'
    });
  }

  // Check if user can access this invoice
  if (req.user.role !== 'admin' && invoice.createdBy._id.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to access this invoice'
    });
  }

  res.status(200).json({
    success: true,
    data: { invoice }
  });
});

// @desc    Update invoice
// @route   PUT /api/invoices/:id
// @access  Private
const updateInvoice = asyncHandler(async (req, res) => {
  let invoice = await Invoice.findById(req.params.id);

  if (!invoice) {
    return res.status(404).json({
      success: false,
      message: 'Invoice not found'
    });
  }

  // Check if user can update this invoice
  if (req.user.role !== 'admin' && invoice.createdBy.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to update this invoice'
    });
  }

  // Don't allow updating paid invoices
  if (invoice.paymentStatus === 'paid' && req.body.items) {
    return res.status(400).json({
      success: false,
      message: 'Cannot modify items of a paid invoice'
    });
  }

  invoice = await Invoice.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  )
    .populate('customer', 'name email phone companyName')
    .populate('createdBy', 'username fullName');

  res.status(200).json({
    success: true,
    message: 'Invoice updated successfully',
    data: { invoice }
  });
});

// @desc    Delete invoice
// @route   DELETE /api/invoices/:id
// @access  Private (Admin only)
const deleteInvoice = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findById(req.params.id);

  if (!invoice) {
    return res.status(404).json({
      success: false,
      message: 'Invoice not found'
    });
  }

  // Only allow deletion if invoice is not paid
  if (invoice.paymentStatus === 'paid') {
    return res.status(400).json({
      success: false,
      message: 'Cannot delete a paid invoice'
    });
  }

  // If not admin, ensure the requester is the creator of the invoice
  if (req.user.role !== 'admin' && invoice.createdBy.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Not authorized to delete this invoice' });
  }

  // Use model-level deletion to avoid issues where the returned object is not a Mongoose document
  await Invoice.findByIdAndDelete(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Invoice deleted successfully'
  });
});

// @desc    Mark invoice as paid
// @route   PUT /api/invoices/:id/pay
// @access  Private
const markAsPaid = asyncHandler(async (req, res) => {
  const { paidAmount, paymentMethod } = req.body;

  const invoice = await Invoice.findById(req.params.id);

  if (!invoice) {
    return res.status(404).json({
      success: false,
      message: 'Invoice not found'
    });
  }

  // Update payment details
  invoice.paidAmount = paidAmount || invoice.grandTotal;
  invoice.paymentMethod = paymentMethod || invoice.paymentMethod;

  if (invoice.paidAmount >= invoice.grandTotal) {
    invoice.paymentStatus = 'paid';
    invoice.status = 'paid';
  } else if (invoice.paidAmount > 0) {
    invoice.paymentStatus = 'partial';
  }

  await invoice.save();

  // Create sale record
  await Sale.create({
    invoice: invoice._id,
    customer: invoice.customer,
    items: invoice.items.map(item => ({
      item: item.item,
      name: item.name,
      quantity: item.quantity,
      rate: item.rate,
      amount: item.amount
    })),
    totalAmount: invoice.paidAmount,
    paymentMethod: invoice.paymentMethod,
    paymentStatus: invoice.paymentStatus,
    createdBy: req.user._id
  });

  res.status(200).json({
    success: true,
    message: 'Payment recorded successfully',
    data: { invoice }
  });
});

module.exports = {
  createInvoice,
  getInvoices,
  getInvoice,
  updateInvoice,
  deleteInvoice,
  markAsPaid
};
