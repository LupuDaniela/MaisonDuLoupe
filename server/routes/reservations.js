const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/verifyToken');
const {
  createReservation,
  getMyReservations,
  getAllReservations,
  getReservation,
  updateReservationStatus,
  cancelReservation
} = require('../controllers/reservationController');

router.post('/', protect, createReservation);
router.get('/my-reservations', protect, getMyReservations);
router.delete('/:id', protect, cancelReservation);

router.get('/', protect, restrictTo('employee'), getAllReservations);
router.get('/:id', protect, getReservation);
router.patch('/:id/status', protect, restrictTo('employee'), updateReservationStatus);

module.exports = router;