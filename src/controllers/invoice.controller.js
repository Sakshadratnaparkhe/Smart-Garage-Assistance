const prisma = require('../config/prisma');

// GET /api/invoices  (OWNER: their invoices, GARAGE: invoices for their garage)
async function listInvoices(req, res) {
  let invoices;

  if (req.user.role === 'OWNER') {
    invoices = await prisma.invoice.findMany({
      where: { booking: { vehicle: { ownerId: req.user.id } } },
      include: { booking: { include: { vehicle: true, garage: true } } },
      orderBy: { issuedAt: 'desc' },
    });
  } else if (req.user.role === 'GARAGE') {
    const garage = await prisma.garage.findUnique({ where: { userId: req.user.id } });
    invoices = await prisma.invoice.findMany({
      where: { booking: { garageId: garage?.id } },
      include: { booking: { include: { vehicle: true, garage: true } } },
      orderBy: { issuedAt: 'desc' },
    });
  } else {
    invoices = await prisma.invoice.findMany({
      include: { booking: { include: { vehicle: true, garage: true } } },
      orderBy: { issuedAt: 'desc' },
    });
  }

  return res.json({ invoices });
}

// PATCH /api/invoices/:id/pay  (OWNER)
async function payInvoice(req, res) {
  const invoice = await prisma.invoice.findUnique({
    where: { id: req.params.id },
    include: { booking: { include: { vehicle: true } } },
  });

  if (!invoice) return res.status(404).json({ message: 'Invoice not found' });
  if (invoice.booking.vehicle.ownerId !== req.user.id) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  if (invoice.status === 'PAID') {
    return res.status(400).json({ message: 'Invoice is already paid' });
  }

  const updated = await prisma.invoice.update({
    where: { id: req.params.id },
    data: { status: 'PAID' },
  });

  return res.json({ invoice: updated });
}

module.exports = { listInvoices, payInvoice };
