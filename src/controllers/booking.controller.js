const prisma = require('../config/prisma');

// POST /api/bookings  (OWNER)
async function createBooking(req, res) {
  try {
    const { vehicleId, garageId, requestedService, scheduledAt } = req.body;

    if (!vehicleId || !garageId || !requestedService) {
      return res.status(400).json({ message: 'vehicleId, garageId, and requestedService are required' });
    }

    const vehicle = await prisma.vehicle.findUnique({ where: { id: vehicleId } });
    if (!vehicle || vehicle.ownerId !== req.user.id) {
      return res.status(403).json({ message: 'You can only book service for your own vehicle' });
    }

    const booking = await prisma.booking.create({
      data: {
        vehicleId,
        garageId,
        requestedService,
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
      },
    });

    return res.status(201).json({ booking });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error creating booking' });
  }
}

// GET /api/bookings  (OWNER: their bookings, GARAGE: bookings for their garage)
async function listBookings(req, res) {
  let bookings;

  if (req.user.role === 'OWNER') {
    bookings = await prisma.booking.findMany({
      where: { vehicle: { ownerId: req.user.id } },
      include: { vehicle: true, garage: true, invoice: true, serviceLog: true },
      orderBy: { createdAt: 'desc' },
    });
  } else if (req.user.role === 'GARAGE') {
    const garage = await prisma.garage.findUnique({ where: { userId: req.user.id } });
    bookings = await prisma.booking.findMany({
      where: { garageId: garage?.id },
      include: { vehicle: true, garage: true, invoice: true, serviceLog: true },
      orderBy: { createdAt: 'desc' },
    });
  } else {
    bookings = await prisma.booking.findMany({
      include: { vehicle: true, garage: true, invoice: true, serviceLog: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  return res.json({ bookings });
}

// PATCH /api/bookings/:id/status  (GARAGE)
// body: { status: 'ACCEPTED' | 'REJECTED' | 'IN_PROGRESS' | 'CANCELLED' }
// NOTE: COMPLETED is not allowed here — use POST /api/bookings/:id/complete instead.
async function updateBookingStatus(req, res) {
  const { status } = req.body;
  const validStatuses = ['PENDING', 'ACCEPTED', 'REJECTED', 'IN_PROGRESS', 'CANCELLED'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({
      message: `status must be one of ${validStatuses.join(', ')} (use /complete to mark COMPLETED)`,
    });
  }

  const booking = await prisma.booking.findUnique({
    where: { id: req.params.id },
    include: { garage: true },
  });
  if (!booking) return res.status(404).json({ message: 'Booking not found' });

  if (req.user.role === 'GARAGE' && booking.garage.userId !== req.user.id) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  const updated = await prisma.booking.update({
    where: { id: req.params.id },
    data: { status },
  });

  return res.json({ booking: updated });
}

// POST /api/bookings/:id/complete  (GARAGE)
// body: { workDone, partsUsed, cost }
async function completeBooking(req, res) {
  try {
    const { workDone, partsUsed, cost } = req.body;

    if (!workDone || cost === undefined) {
      return res.status(400).json({ message: 'workDone and cost are required' });
    }
    if (isNaN(Number(cost)) || Number(cost) < 0) {
      return res.status(400).json({ message: 'cost must be a non-negative number' });
    }

    const booking = await prisma.booking.findUnique({
      where: { id: req.params.id },
      include: { garage: true, serviceLog: true },
    });
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.garage.userId !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    if (booking.status === 'COMPLETED') {
      return res.status(400).json({ message: 'Booking is already completed' });
    }
    if (booking.status === 'CANCELLED' || booking.status === 'REJECTED') {
      return res.status(400).json({ message: `Cannot complete a ${booking.status.toLowerCase()} booking` });
    }

    const [, serviceLog, invoice] = await prisma.$transaction([
      prisma.booking.update({
        where: { id: req.params.id },
        data: { status: 'COMPLETED' },
      }),
      prisma.serviceLog.create({
        data: {
          bookingId: req.params.id,
          workDone,
          partsUsed: partsUsed || null,
          cost: Number(cost),
          completedAt: new Date(),
        },
      }),
      prisma.invoice.create({
        data: {
          bookingId: req.params.id,
          amount: Number(cost),
        },
      }),
    ]);

    return res.status(201).json({ serviceLog, invoice });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error completing booking' });
  }
}

module.exports = { createBooking, listBookings, updateBookingStatus, completeBooking };
