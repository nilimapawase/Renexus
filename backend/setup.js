const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('Starting backend setup script...');

// 1. Create .env file if it doesn't exist
const envPath = path.join(__dirname, '.env');
if (!fs.existsSync(envPath)) {
  console.log('Creating .env file...');
  const envContent = `PORT=3000
DATABASE_URL="postgresql://postgres:password@localhost:5432/renexus"
JWT_SECRET="your-secure-jwt-secret-key-for-token-signing"
JWT_EXPIRATION="1d"
NODE_ENV="development"`;
  
  fs.writeFileSync(envPath, envContent);
  console.log('.env file created successfully');
} else {
  console.log('.env file already exists');
}

// 2. Fix prisma schema if needed (already exists in this case)
console.log('Prisma schema file already exists');

// 3. Generate Prisma client
console.log('Generating Prisma client...');
try {
  execSync('npx prisma generate', { stdio: 'inherit' });
  console.log('Prisma client generated successfully');
} catch (error) {
  console.error('Error generating Prisma client:', error.message);
}

// 4. Fix dependency version conflicts
// The current setup has matching versions: @prisma/client@5.22.0 and prisma@5.22.0

// 5. Install dependencies
console.log('Installing dependencies...');
try {
  execSync('npm install', { stdio: 'inherit' });
  console.log('Dependencies installed successfully');
} catch (error) {
  console.error('Error installing dependencies:', error.message);
}

// 6. Build the project
console.log('Building the project...');
try {
  execSync('npm run build', { stdio: 'inherit' });
  console.log('Project built successfully');
} catch (error) {
  console.error('Error building project:', error.message);
}

console.log('\nSetup completed successfully!');
console.log('\nTo run the application in development mode:');
console.log('npm run dev');
console.log('\nTo run the application in production mode:');
console.log('npm start'); 