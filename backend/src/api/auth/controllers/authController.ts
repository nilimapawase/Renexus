// Auth Controller

import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { getPrismaClient } from '../../../services/database/prisma';

// Define custom request type with user property
interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    [key: string]: any;
  };
}

const prisma = getPrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'renexus-super-secret-jwt-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRATION || '7d';

export const signup = async (req: Request, res: Response) => {
  try {
    const { name, email, password, agreeToTerms = false } = req.body;

    // Validate input
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide name, email, and password' });
    }

    if (!agreeToTerms) {
      return res.status(400).json({ message: 'You must agree to the terms and conditions' });
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address' });
    }

    // Basic password validation
    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters long' });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
      },
    });

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN } as jwt.SignOptions
    );

    // Log user activity
    await prisma.userActivityLog.create({
      data: {
        user_id: user.id,
        activity_type: 'sign_up',
        ip_address: req.ip || '0.0.0.0',
        device_info: req.headers['user-agent'] || 'unknown',
      },
    });

    // Return user info and token (excluding password)
    const { password: _, ...userWithoutPassword } = user;
    return res.status(201).json({
      message: 'User registered successfully',
      user: userWithoutPassword,
      token,
    });
  } catch (error) {
    console.error('Signup error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      // Log failed login attempt
      await prisma.loginHistory.create({
        data: {
          user_id: user.id,
          success: false,
          failure_reason: 'Invalid password',
          ip_address: req.ip || '0.0.0.0',
          device_info: req.headers['user-agent'] || 'unknown',
        },
      });

      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN } as jwt.SignOptions
    );

    // Log successful login
    await prisma.loginHistory.create({
      data: {
        user_id: user.id,
        success: true,
        ip_address: req.ip || '0.0.0.0',
        device_info: req.headers['user-agent'] || 'unknown',
      },
    });

    // Update last login time
    await prisma.user.update({
      where: { id: user.id },
      data: { last_login: new Date() },
    });

    // Return user info and token (excluding password)
    const { password: _, ...userWithoutPassword } = user;
    return res.status(200).json({
      message: 'Login successful',
      user: userWithoutPassword,
      token,
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

export const getMe = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        created_at: true,
        last_login: true,
      },
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.json(user);
  } catch (error) {
    console.error('Get user error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

export const logout = async (req: AuthenticatedRequest, res: Response) => {
  try {
    // Log user activity
    await prisma.userActivityLog.create({
      data: {
        user_id: req.user.id,
        activity_type: 'logout',
        ip_address: req.ip || '0.0.0.0',
        device_info: req.headers['user-agent'] || 'unknown',
      },
    });

    return res.json({ message: 'Logout successful' });
  } catch (error) {
    console.error('Logout error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}; 