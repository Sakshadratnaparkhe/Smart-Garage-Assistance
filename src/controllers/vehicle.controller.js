const prisma = require('../config/prisma');

// POST /api/vehicles  (OWNER)
async function createVehicle(req, res) {
  try {
    const { make, model, year, plateNumber } = req.body;
    if (!make || !model || !year || !plateNumber) {
      return res.status(400).json({ message: 'make, model, year, and plateNumber are required' });
    }

    const vehicle = await prisma.vehicle.create({
      data: { make, model, year: Number(year), plateNumber, ownerId: req.user.id },
    });

    return res.status(201).json({ vehicle });
  } catch (err) {
    if (err.code === 'P2002') {
      return res.status(409).json({ message: 'A vehicle with this plate number already exists' });
    }
    console.error(err);
    return res.status(500).json({ message: 'Server error creating vehicle' });
  }
}

// GET /api/vehicles  (OWNER - their own vehicles)
async function listMyVehicles(req, res) {
  const vehicles = await prisma.vehicle.findMany({
    where: { ownerId: req.user.id },
    orderBy: { createdAt: 'desc' },
  });
  return res.json({ vehicles });
}

// GET /api/vehicles/:id
async function getVehicle(req, res) {
  const vehicle = await prisma.vehicle.findUnique({
    where: { id: req.params.id },
    include: { bookings: true },
  });

  if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });
  if (vehicle.ownerId !== req.user.id && req.user.role !== 'ADMIN') {
    return res.status(403).json({ message: 'Forbidden' });
  }

  return res.json({ vehicle });
}

// DELETE /api/vehicles/:id
async function deleteVehicle(req, res) {
  const vehicle = await prisma.vehicle.findUnique({ where: { id: req.params.id } });
  if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });
  if (vehicle.ownerId !== req.user.id && req.user.role !== 'ADMIN') {
    return res.status(403).json({ message: 'Forbidden' });
  }

  await prisma.vehicle.delete({ where: { id: req.params.id } });
  return res.status(204).send();
}

module.exports = { createVehicle, listMyVehicles, getVehicle, deleteVehicle };
