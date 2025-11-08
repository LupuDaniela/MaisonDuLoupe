const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/verifyToken');
const {
  getAllCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
  getCategoryItems
} = require('../controllers/categoryController');

router.get('/', getAllCategories);
router.get('/:id', getCategory);
router.get('/:id/items', getCategoryItems);

router.post('/', protect, restrictTo('employee'), createCategory);
router.put('/:id', protect, restrictTo('employee'), updateCategory);
router.delete('/:id', protect, restrictTo('employee'), deleteCategory);

module.exports = router;