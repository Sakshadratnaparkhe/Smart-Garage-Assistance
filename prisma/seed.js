const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('password123', 10);

  const owner = await prisma.user.create({
    data: {
      name: 'Rahul Sharma',
      email: 'owner@example.com',
      passwordHash,
      role: 'OWNER',
      phone: '9876543210',
    },
  });

  const garageUser = await prisma.user.create({
    data: {
      name: 'Aditya Auto Works',
      email: 'garage@example.com',
      passwordHash,
      role: 'GARAGE',
      phone: '9876500000',
    },
  });

  const garage = await prisma.garage.create({
    data: {
      userId: garageUser.id,
      name: 'Aditya Auto Works',
      address: 'MG Road, Chh. Sambhajinagar, Maharashtra',
      servicesOffered: ['Oil Change', 'Brake Repair', 'AC Service', 'Tyre Replacement'],
      verified: true,
    },
  });

  await prisma.user.create({
    data: {
      name: 'Platform Admin',
      email: 'admin@example.com',
      passwordHash,
      role: 'ADMIN',
    },
  });

  const vehicle = await prisma.vehicle.create({
    data: {
      ownerId: owner.id,
      make: 'Maruti Suzuki',
      model: 'Swift',
      year: 2021,
      plateNumber: 'MH20AB1234',
    },
  });

  await prisma.booking.create({
    data: {
      vehicleId: vehicle.id,
      garageId: garage.id,
      requestedService: 'Oil Change',
      status: 'PENDING',
    },
  });

  console.log('Seed data created:');
  console.log('  Owner login:  owner@example.com / password123');
  console.log('  Garage login: garage@example.com / password123');
  console.log('  Admin login:  admin@example.com / password123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
