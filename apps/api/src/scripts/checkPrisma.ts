// Script to check if Prisma is properly configured
// @ts-ignore
import { PrismaClient } from '@prisma/client';

async function main() {
  console.log('Checking Prisma configuration...');
  
  try {
    const prisma = new PrismaClient();
    console.log('PrismaClient initialized successfully');
    
    // Try a simple database query
    console.log('Attempting to connect to the database...');
    const tenantCount = await prisma.tenant.count();
    console.log(`Database connection successful. Found ${tenantCount} tenants.`);
    
    await prisma.$disconnect();
    console.log('All checks passed!');
  } catch (error) {
    console.error('Prisma configuration error:');
    console.error(error);
    // @ts-ignore
    process.exit(1);
  }
}

main();