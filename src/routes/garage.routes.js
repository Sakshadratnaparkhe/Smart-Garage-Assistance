const express = require('express');
const {
  listGarages,
  getGarage,
  updateMyGarage,
  getMyGarage,
  verifyGarage,
} = require('../controllers/garage.controller');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');

const router = express.Router();

// Public
router.get('/', listGarages);

// Authenticated - specific routes before the generic /:id
router.get('/me', authenticate, authorize('GARAGE'), getMyGarage);
router.put('/me', authenticate, authorize('GARAGE'), updateMyGarage);
router.patch('/:id/verify', authenticate, authorize('ADMIN'), verifyGarage);

// Public - keep last so it doesn't shadow /me
router.get('/:id', getGarage);

module.exports = router;
