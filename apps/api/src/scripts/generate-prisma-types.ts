// This is a helper script to generate Prisma types
// It should be run using ts-node

// @ts-ignore
import { execSync } from 'child_process';
// @ts-ignore
import path from 'path';
// @ts-ignore
import fs from 'fs';

// @ts-ignore - Add this to handle __dirname
const projectRoot = path.resolve(__dirname, '../..');

// Check if prisma directory exists
const prismaDir = path.join(projectRoot, 'prisma');
if (!fs.existsSync(prismaDir)) {
  console.error(`Prisma directory not found at ${prismaDir}`);
  // @ts-ignore
  process.exit(1);
}

// Check if schema.prisma exists
const schemaPath = path.join(prismaDir, 'schema.prisma');
if (!fs.existsSync(schemaPath)) {
  console.error(`Prisma schema not found at ${schemaPath}`);
  // @ts-ignore
  process.exit(1);
}

try {
  console.log('Generating Prisma types...');
  execSync('npx prisma generate', { 
    cwd: projectRoot,
    stdio: 'inherit'
  });
  console.log('Prisma types generated successfully!');
} catch (error) {
  console.error('Error generating Prisma types:', error);
  // @ts-ignore
  process.exit(1);
} 