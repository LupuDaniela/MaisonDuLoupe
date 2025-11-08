const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/verifyToken');
const {
  createOrder,
  getMyOrders,
  getAllOrders,
  getOrder,
  updateOrderStatus,
  cancelOrder
} = require('../controllers/orderController');

router.use((req, res, next) => {
  console.log('🔵 Orders Router -', req.method, req.url);
  next();
});

router.post('/', protect, createOrder);
router.get('/my-orders', protect, getMyOrders);
router.patch('/:id/cancel', protect, cancelOrder);

router.get('/', protect, restrictTo('employee'), getAllOrders);
router.get('/:id', protect, getOrder);
router.patch('/:id/status', protect, restrictTo('employee'), updateOrderStatus);

module.exports = router;