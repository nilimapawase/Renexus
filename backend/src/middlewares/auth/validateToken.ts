import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { getPrismaClient } from '../../services/database/prisma';

const prisma = getPrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'renexus-super-secret-jwt-key';

// Define JWT payload interface
interface JwtPayload {
  id: string;
  [key: string]: any;
}

// Extend Express Request type to include user
declare global {
  namespace Express {
    interface Request {
      user: {
        id: string;
        [key: string]: any;
      };
    }
  }
}

/**
 * Middleware to validate JWT token and attach user to request
 */
export const validateToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];

    // Verify token using any type to avoid TypeScript errors
    const decoded = (jwt as any).verify(token, JWT_SECRET) as JwtPayload;
    
    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
    });

    if (!user) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    // Set user in request object
    req.user = user;
    next();
  } catch (error) {
    console.error('Token validation error:', error);
    return res.status(401).json({ message: 'Invalid token' });
  }
}; 