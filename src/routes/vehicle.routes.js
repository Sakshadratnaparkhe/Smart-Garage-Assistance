const express = require('express');
const {
  createVehicle,
  listMyVehicles,
  getVehicle,
  deleteVehicle,
} = require('../controllers/vehicle.controller');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');

const router = express.Router();

router.use(authenticate);

router.post('/', authorize('OWNER'), createVehicle);
router.get('/', authorize('OWNER'), listMyVehicles);
router.get('/:id', getVehicle); // owner of vehicle or admin, checked in controller
router.delete('/:id', deleteVehicle); // owner of vehicle or admin, checked in controller

module.exports = router;
