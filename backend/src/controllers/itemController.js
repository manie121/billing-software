const Item = require('../models/Item');
const { asyncHandler } = require('../middleware/errorHandler');

// @desc    Create a new item
// @route   POST /api/items
// @access  Private (Admin only)
const createItem = asyncHandler(async (req, res) => {
  const {
    name,
    description,
    category,
    sku,
    price,
    costPrice,
    unit,
    stock,
    tax,
    supplier,
    dimensions,
    tags
    , images
  } = req.body;

  // Check if SKU already exists
  const existingItem = await Item.findOne({ sku });
  if (existingItem) {
    return res.status(400).json({
      success: false,
      message: 'Item with this SKU already exists'
    });
  }

  // Normalize stock: backend expects an object with "current" field
  let stockObj = stock;
  if (stock !== undefined && stock !== null) {
    if (typeof stock === 'number' || !stock.current) {
      stockObj = { current: Number(stock) || 0 };
    }
  }

  const itemData = {
    name,
    description,
    category,
    sku: sku.toUpperCase(),
    price,
    costPrice,
    unit,
    stock: stockObj,
    tax,
    supplier,
    dimensions,
    tags
  };

  // Attach images if provided (expecting an array of { url, alt })
  if (images) {
    itemData.images = images;
  }

  const item = await Item.create(itemData);

  res.status(201).json({
    success: true,
    message: 'Item created successfully',
    data: { item }
  });
});

// @desc    Get all items
// @route   GET /api/items
// @access  Private
const getItems = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    category,
    lowStock,
    search,
    sortBy = 'createdAt',
    sortOrder = 'desc'
  } = req.query;

  // Build filter object
  const filter = { isActive: true };

  if (category) filter.category = category;
  if (lowStock === 'true') {
    filter.$expr = { $lte: ['$stock.current', '$stock.minimum'] };
  }

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { sku: { $regex: search, $options: 'i' } },
      { category: { $regex: search, $options: 'i' } }
    ];
  }

  // Build sort object
  const sort = {};
  sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

  const skip = (page - 1) * limit;

  const items = await Item.find(filter)
    .sort(sort)
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Item.countDocuments(filter);

  res.status(200).json({
    success: true,
    data: {
      items,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    }
  });
});

// @desc    Get single item
// @route   GET /api/items/:id
// @access  Private
const getItem = asyncHandler(async (req, res) => {
  const item = await Item.findById(req.params.id);

  if (!item) {
    return res.status(404).json({
      success: false,
      message: 'Item not found'
    });
  }

  res.status(200).json({
    success: true,
    data: { item }
  });
});

// @desc    Update item
// @route   PUT /api/items/:id
// @access  Private (Admin only)
const updateItem = asyncHandler(async (req, res) => {
  let item = await Item.findById(req.params.id);

  if (!item) {
    return res.status(404).json({
      success: false,
      message: 'Item not found'
    });
  }

  // If updating SKU, check if it already exists
  if (req.body.sku && req.body.sku !== item.sku) {
    const existingItem = await Item.findOne({ sku: req.body.sku.toUpperCase() });
    if (existingItem) {
      return res.status(400).json({
        success: false,
        message: 'Item with this SKU already exists'
      });
    }
    req.body.sku = req.body.sku.toUpperCase();
  }

  item = await Item.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );

  res.status(200).json({
    success: true,
    message: 'Item updated successfully',
    data: { item }
  });
});

// @desc    Delete item
// @route   DELETE /api/items/:id
// @access  Private (Admin only)
const deleteItem = asyncHandler(async (req, res) => {
  const item = await Item.findById(req.params.id);

  if (!item) {
    return res.status(404).json({
      success: false,
      message: 'Item not found'
    });
  }

  // If client requests force deletion (permanent), remove the document
  const force = (req.query.force === 'true') || (req.body && req.body.force === true);
  if (force) {
    await Item.findByIdAndDelete(req.params.id);
    return res.status(200).json({
      success: true,
      message: 'Item permanently deleted'
    });
  }

  // Soft delete by setting isActive to false (default behavior)
  item.isActive = false;
  await item.save();

  res.status(200).json({
    success: true,
    message: 'Item deleted (archived) successfully'
  });
});

// @desc    Update item stock
// @route   PUT /api/items/:id/stock
// @access  Private (Admin only)
const updateStock = asyncHandler(async (req, res) => {
  const { quantity, operation } = req.body; // operation: 'add' or 'subtract'

  if (!quantity || !operation || !['add', 'subtract'].includes(operation)) {
    return res.status(400).json({
      success: false,
      message: 'Please provide valid quantity and operation (add/subtract)'
    });
  }

  const item = await Item.findById(req.params.id);

  if (!item) {
    return res.status(404).json({
      success: false,
      message: 'Item not found'
    });
  }

  if (operation === 'add') {
    item.stock.current += quantity;
  } else {
    if (item.stock.current < quantity) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient stock to subtract'
      });
    }
    item.stock.current -= quantity;
  }

  await item.save();

  res.status(200).json({
    success: true,
    message: `Stock ${operation}ed successfully`,
    data: { item }
  });
});

// @desc    Get low stock items
// @route   GET /api/items/alerts/low-stock
// @access  Private
const getLowStockItems = asyncHandler(async (req, res) => {
  const items = await Item.find({
    isActive: true,
    $expr: { $lte: ['$stock.current', '$stock.minimum'] }
  }).select('name sku category stock price');

  res.status(200).json({
    success: true,
    data: { items, count: items.length }
  });
});

// @desc    Get item categories
// @route   GET /api/items/categories
// @access  Private
const getCategories = asyncHandler(async (req, res) => {
  const categories = await Item.distinct('category', { isActive: true });

  res.status(200).json({
    success: true,
    data: { categories }
  });
});

module.exports = {
  createItem,
  getItems,
  getItem,
  updateItem,
  deleteItem,
  updateStock,
  getLowStockItems,
  getCategories
};
