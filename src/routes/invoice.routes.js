const express = require('express');
const { listInvoices, payInvoice } = require('../controllers/invoice.controller');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');

const router = express.Router();

router.use(authenticate);

router.get('/', authorize('OWNER', 'GARAGE', 'ADMIN'), listInvoices);
router.patch('/:id/pay', authorize('OWNER'), payInvoice);

module.exports = router;
