const express = require('express');
const { createReview, listReviewsForGarage } = require('../controllers/review.controller');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');

const router = express.Router();

router.post('/', authenticate, authorize('OWNER'), createReview);
router.get('/garage/:garageId', listReviewsForGarage);

module.exports = router;
