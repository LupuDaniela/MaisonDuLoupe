const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/verifyToken');
const {
  getAllAllergens,
  getAllergen,
  createAllergen,
  updateAllergen,
  deleteAllergen,
  searchProductsByAllergen
} = require('../controllers/allergenController');

router.get('/', getAllAllergens);
router.get('/search/:keyword', searchProductsByAllergen);
router.get('/:id', getAllergen);

router.post('/', protect, restrictTo('employee'), createAllergen);
router.put('/:id', protect, restrictTo('employee'), updateAllergen);
router.delete('/:id', protect, restrictTo('employee'), deleteAllergen);

module.exports = router;