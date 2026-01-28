import { prisma } from '../lib/prisma';

// Clean up the database before all tests
beforeAll(async () => {
  await prisma.user.deleteMany();
  await prisma.loginHistory.deleteMany();
  await prisma.userActivityLog.deleteMany();
});

// Clean up the database after all tests
afterAll(async () => {
  await prisma.user.deleteMany();
  await prisma.loginHistory.deleteMany();
  await prisma.userActivityLog.deleteMany();
  await prisma.$disconnect();
}); 