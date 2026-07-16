const prisma = require('../config/prisma');

// GET /api/garages  (public - search/browse)
async function listGarages(req, res) {
  const { search, service } = req.query;

  const where = {
    verified: true,
    ...(search && {
      OR: [
        { name: { contains: String(search), mode: 'insensitive' } },
        { address: { contains: String(search), mode: 'insensitive' } },
      ],
    }),
    ...(service && { servicesOffered: { has: String(service) } }),
  };

  const garages = await prisma.garage.findMany({
    where,
    include: { reviews: true },
  });

  return res.json({ garages });
}

// GET /api/garages/:id  (public)
async function getGarage(req, res) {
  const garage = await prisma.garage.findUnique({
    where: { id: req.params.id },
    include: { reviews: true },
  });
  if (!garage) return res.status(404).json({ message: 'Garage not found' });
  return res.json({ garage });
}

// PUT /api/garages/me  (GARAGE - update own profile)
async function updateMyGarage(req, res) {
  const { name, address, latitude, longitude, servicesOffered } = req.body;

  const garage = await prisma.garage.findUnique({ where: { userId: req.user.id } });
  if (!garage) return res.status(404).json({ message: 'Garage profile not found' });

  const updated = await prisma.garage.update({
    where: { userId: req.user.id },
    data: {
      ...(name && { name }),
      ...(address && { address }),
      ...(latitude !== undefined && { latitude }),
      ...(longitude !== undefined && { longitude }),
      ...(servicesOffered && { servicesOffered }),
    },
  });

  return res.json({ garage: updated });
}

// GET /api/garages/me  (GARAGE - view own profile)
async function getMyGarage(req, res) {
  const garage = await prisma.garage.findUnique({
    where: { userId: req.user.id },
    include: { bookings: true, reviews: true },
  });
  if (!garage) return res.status(404).json({ message: 'Garage profile not found' });
  return res.json({ garage });
}

// PATCH /api/garages/:id/verify  (ADMIN)
async function verifyGarage(req, res) {
  const garage = await prisma.garage.update({
    where: { id: req.params.id },
    data: { verified: true },
  });
  return res.json({ garage });
}

module.exports = { listGarages, getGarage, updateMyGarage, getMyGarage, verifyGarage };
