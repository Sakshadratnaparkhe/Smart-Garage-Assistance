const prisma = require('../config/prisma');

// POST /api/reviews  (OWNER)
// body: { garageId, rating, comment }
async function createReview(req, res) {
  try {
    const { garageId, rating, comment } = req.body;

    if (!garageId || !rating) {
      return res.status(400).json({ message: 'garageId and rating are required' });
    }
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'rating must be between 1 and 5' });
    }

    const completedBooking = await prisma.booking.findFirst({
      where: {
        garageId,
        status: 'COMPLETED',
        vehicle: { ownerId: req.user.id },
      },
    });

    if (!completedBooking) {
      return res.status(403).json({
        message: 'You can only review a garage after a completed service with them',
      });
    }

    const review = await prisma.review.create({
      data: { garageId, ownerId: req.user.id, rating, comment },
    });

    return res.status(201).json({ review });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error creating review' });
  }
}

// GET /api/reviews/garage/:garageId  (public)
async function listReviewsForGarage(req, res) {
  const reviews = await prisma.review.findMany({
    where: { garageId: req.params.garageId },
    include: { owner: { select: { id: true, name: true } } },
    orderBy: { createdAt: 'desc' },
  });
  return res.json({ reviews });
}

module.exports = { createReview, listReviewsForGarage };
