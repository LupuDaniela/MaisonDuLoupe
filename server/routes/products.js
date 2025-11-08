const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/verifyToken');
const {
  getAllProducts,
  getProduct,
  searchProducts,
  getProductsByCategory,
  createProduct,
  updateProduct,
  deleteProduct,
  updateStock
} = require('../controllers/productController');

router.get('/', getAllProducts);
router.get('/search/:keyword', searchProducts);
router.get('/category/:categoryId', getProductsByCategory);
router.get('/:id', getProduct);

router.post('/', protect, restrictTo('employee'), createProduct);
router.put('/:id', protect, restrictTo('employee'), updateProduct);
router.delete('/:id', protect, restrictTo('employee'), deleteProduct);
router.patch('/:id/stock', protect, restrictTo('employee'), updateStock);

module.exports = router;