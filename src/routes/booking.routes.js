const express = require('express');
const {
  createBooking,
  listBookings,
  updateBookingStatus,
  completeBooking,
} = require('../controllers/booking.controller');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');

const router = express.Router();

router.use(authenticate);

router.post('/', authorize('OWNER'), createBooking);
router.get('/', authorize('OWNER', 'GARAGE', 'ADMIN'), listBookings);
router.patch('/:id/status', authorize('GARAGE', 'ADMIN'), updateBookingStatus);
router.post('/:id/complete', authorize('GARAGE'), completeBooking);

module.exports = router;
