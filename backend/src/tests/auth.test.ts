import request from 'supertest';
import { app } from '../app';
import { prisma } from '../lib/prisma';
import { JWT_SECRET } from './config';
import jwt from 'jsonwebtoken';

describe('Authentication API', () => {
  beforeEach(async () => {
    // Clean up the database before each test
    await prisma.user.deleteMany();
    await prisma.loginHistory.deleteMany();
    await prisma.userActivityLog.deleteMany();
  });

  describe('Sign-Up Flow', () => {
    test('should create new user and return tokens', async () => {
      const response = await request(app)
        .post('/api/auth/signup')
        .send({
          name: 'John Doe',
          email: 'john@example.com',
          password: 'Password123',
          agreeToTerms: true
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('message', 'User registered successfully');
      expect(response.body).toHaveProperty('user');
      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('refresh_token');
      expect(response.body.user).toHaveProperty('email', 'john@example.com');
      expect(response.body.user).not.toHaveProperty('password');

      // Verify user was created in database
      const user = await prisma.user.findUnique({
        where: { email: 'john@example.com' }
      });
      expect(user).toBeTruthy();
      expect(user?.name).toBe('John Doe');

      // Verify activity log was created
      const activityLog = await prisma.userActivityLog.findFirst({
        where: { user_id: user?.id }
      });
      expect(activityLog).toBeTruthy();
      expect(activityLog?.activity_type).toBe('sign_up');
    });

    test('should return 400 for invalid signup data', async () => {
      const response = await request(app)
        .post('/api/auth/signup')
        .send({
          name: 'J', // Too short
          email: 'invalid-email',
          password: '123', // Too short
          agreeToTerms: false
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('success', false);
      expect(response.body).toHaveProperty('errors');
      expect(response.body.errors).toBeInstanceOf(Array);
      expect(response.body.errors.length).toBeGreaterThan(0);
    });

    test('should return 400 for duplicate email', async () => {
      // Create a user first
      await prisma.user.create({
        data: {
          name: 'Existing User',
          email: 'existing@example.com',
          password: 'hashedPassword123'
        }
      });

      // Try to create another user with same email
      const response = await request(app)
        .post('/api/auth/signup')
        .send({
          name: 'New User',
          email: 'existing@example.com',
          password: 'Password123',
          agreeToTerms: true
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('message', 'Email already registered');
    });
  });

  describe('Sign-In Flow', () => {
    beforeEach(async () => {
      // Create a test user
      await prisma.user.create({
        data: {
          name: 'Test User',
          email: 'test@example.com',
          password: 'hashedPassword123' // In real app, this would be hashed
        }
      });
    });

    test('should authenticate user and return tokens', async () => {
      const response = await request(app)
        .post('/api/auth/signin')
        .send({
          email: 'test@example.com',
          password: 'hashedPassword123'
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('refresh_token');
      expect(response.body).toHaveProperty('user');
      expect(response.body.user).toHaveProperty('email', 'test@example.com');
      expect(response.body.user).not.toHaveProperty('password');

      // Verify login history was created
      const loginHistory = await prisma.loginHistory.findFirst({
        where: { user_id: response.body.user.id }
      });
      expect(loginHistory).toBeTruthy();
      expect(loginHistory?.success).toBe(true);
    });

    test('should return 401 for invalid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/signin')
        .send({
          email: 'test@example.com',
          password: 'wrongPassword'
        });

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('message', 'Invalid credentials');

      // Verify failed login attempt was logged
      const loginHistory = await prisma.loginHistory.findFirst({
        where: { user_id: (await prisma.user.findUnique({ where: { email: 'test@example.com' } }))?.id }
      });
      expect(loginHistory).toBeTruthy();
      expect(loginHistory?.success).toBe(false);
    });

    test('should return 401 for non-existent user', async () => {
      const response = await request(app)
        .post('/api/auth/signin')
        .send({
          email: 'nonexistent@example.com',
          password: 'Password123'
        });

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('message', 'Invalid credentials');
    });
  });

  describe('Token Validation', () => {
    test('should validate valid JWT token', async () => {
      // Create a test user
      const user = await prisma.user.create({
        data: {
          name: 'Test User',
          email: 'test@example.com',
          password: 'hashedPassword123'
        }
      });

      // Generate a valid token
      const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '1h' });

      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('user');
      expect(response.body.user).toHaveProperty('email', 'test@example.com');
    });

    test('should reject invalid JWT token', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid-token');

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('message', 'Invalid token');
    });

    test('should reject expired JWT token', async () => {
      // Create a test user
      const user = await prisma.user.create({
        data: {
          name: 'Test User',
          email: 'test@example.com',
          password: 'hashedPassword123'
        }
      });

      // Generate an expired token
      const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '0s' });

      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('message', 'Token expired');
    });
  });
}); 