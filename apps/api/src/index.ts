import express from 'express';
// @ts-ignore
import dotenv from 'dotenv';
// @ts-ignore
import cors from 'cors';
// @ts-ignore
import helmet from 'helmet';
// @ts-ignore
import morgan from 'morgan';
// @ts-ignore
import { PrismaClient } from '@prisma/client';
// @ts-ignore
import passport from 'passport';
// @ts-ignore
import path from 'path';

// Load environment variables
dotenv.config();

// Import routes
import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import tenantRoutes from './routes/tenants';
import roleRoutes from './routes/roles';
import projectRoutes from './routes/projects';
import taskRoutes from './routes/tasks';

// Import middleware
import { errorHandler } from './middleware/errorHandler';
import { tenantResolver } from './middleware/tenantResolver';

// Initialize Prisma client
// Use a simple client without additional configuration to avoid PnP issues
export const prisma = new PrismaClient();

// Initialize Express app
// @ts-ignore
const app = express();
// @ts-ignore
const PORT = process.env.PORT || 3001;

// Configure passport strategies
import './config/passport';

// Middleware
// @ts-ignore
app.use(express.json());
// @ts-ignore
app.use(express.urlencoded({ extended: true }));
// @ts-ignore
app.use(cors({
  // @ts-ignore
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
// @ts-ignore
app.use(helmet());
// @ts-ignore
app.use(morgan('dev'));
// @ts-ignore
app.use(passport.initialize());

// Tenant resolver middleware - identify the tenant based on request
app.use(tenantResolver);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/tenants', tenantRoutes);
app.use('/api/roles', roleRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);

// Health check route
// @ts-ignore
app.get('/api/health', (req, res) => {
  // @ts-ignore
  res.status(200).json({ status: 'ok' });
});

// Error handling middleware
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Handle unhandled promise rejections
// @ts-ignore
process.on('unhandledRejection', (err) => {
  console.log('UNHANDLED REJECTION! 💥 Shutting down...');
  console.error(err);
  // @ts-ignore
  process.exit(1);
}); 