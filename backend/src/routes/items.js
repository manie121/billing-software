const express = require('express');
const {
  createItem,
  getItems,
  getItem,
  updateItem,
  deleteItem,
  updateStock,
  getLowStockItems,
  getCategories
} = require('../controllers/itemController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// All routes are protected
router.use(authenticate);

// Special routes
router.get('/alerts/low-stock', getLowStockItems);
router.get('/categories', getCategories);

router.route('/')
  .get(getItems)
  .post(authorize('admin', 'user'), createItem);

router.route('/:id')
  .get(getItem)
  .put(authorize('admin', 'user'), updateItem)
  .delete(authorize('admin', 'user'), deleteItem);

router.put('/:id/stock', authorize('admin', 'user'), updateStock);

module.exports = router;
