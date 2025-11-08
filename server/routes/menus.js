const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/verifyToken');
const {
  getAllMenus,
  getMenu,
  createMenu,
  updateMenu,
  deleteMenu
} = require('../controllers/menuController');

router.get('/', getAllMenus);
router.get('/:id', getMenu);

router.post('/', protect, restrictTo('employee'), createMenu);
router.put('/:id', protect, restrictTo('employee'), updateMenu);
router.delete('/:id', protect, restrictTo('employee'), deleteMenu);

module.exports = router;