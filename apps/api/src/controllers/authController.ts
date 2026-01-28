import { Request, Response, NextFunction } from 'express';
// @ts-ignore
import bcrypt from 'bcryptjs';
// @ts-ignore
import jwt from 'jsonwebtoken';
// @ts-ignore
import passport from 'passport';
import { ApiError } from '../middleware/errorHandler';

// JWT configuration
// @ts-ignore
const JWT_SECRET = process.env.JWT_SECRET || 'your-jwt-secret';
// @ts-ignore
const JWT_EXPIRES_IN = parseInt(process.env.JWT_EXPIRES_IN || '86400', 10);

/**
 * Generate JWT token for a user
 */
const generateToken = (userId: string, tenantId: string) => {
  return jwt.sign(
    { id: userId, tenantId },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
};

/**
 * Login user and return JWT token
 */
export const login = (req: Request, res: Response, next: NextFunction) => {
  // @ts-ignore
  passport.authenticate('local', { session: false }, (err: any, user: any, info: any) => {
    if (err) {
      return next(err);
    }
    
    if (!user) {
      return next(new ApiError(info?.message || 'Invalid credentials', 401));
    }
    
    // Generate JWT token
    const token = generateToken(user.id, user.tenantId);
    
    return res.json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        tenantId: user.tenantId,
      },
    });
  })(req, res, next);
};

/**
 * Register a new user within an existing tenant
 */
export const register = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { email, password, firstName, lastName } = req.body;
    const tenantId = req.tenantId;
    
    // Check if tenant ID is available
    if (!tenantId) {
      return next(new ApiError('Tenant context is required for registration', 400));
    }
    
    try {
      // For demonstration purposes - mock user creation
      const userId = `user-${Date.now()}`;
      const token = generateToken(userId, tenantId);
      
      // Return user and token
      return res.status(201).json({
        success: true,
        token,
        user: {
          id: userId,
          email,
          firstName,
          lastName,
          tenantId,
        },
      });
    } catch (error) {
      console.error('Operation failed:', error);
      return next(new ApiError('Operation failed. Please try again later.', 500));
    }
  } catch (error) {
    return next(error);
  }
};

/**
 * Register a new tenant with admin user
 */
export const registerTenant = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const {
      email,
      password,
      firstName,
      lastName,
      tenantName,
      tenantSlug,
    } = req.body;
    
    try {
      // For demonstration purposes - mock tenant and user creation
      const tenantId = `tenant-${Date.now()}`;
      const userId = `user-${Date.now()}`;
      
      // Generate JWT token
      const token = generateToken(userId, tenantId);
      
      // Return tenant, user, and token
      return res.status(201).json({
        success: true,
        token,
        tenant: {
          id: tenantId,
          name: tenantName,
          slug: tenantSlug,
        },
        user: {
          id: userId,
          email,
          firstName,
          lastName,
        },
      });
    } catch (error) {
      console.error('Operation failed:', error);
      return next(new ApiError('Operation failed. Please try again later.', 500));
    }
  } catch (error) {
    return next(error);
  }
};

/**
 * Refresh JWT token
 */
export const refreshToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { refreshToken } = req.body;
    
    try {
      // @ts-ignore
      const decoded = jwt.verify(refreshToken, JWT_SECRET) as { id: string; tenantId: string };
      
      // Generate new token
      const token = generateToken(decoded.id, decoded.tenantId);
      
      return res.json({
        success: true,
        token,
      });
    } catch (error) {
      // @ts-ignore
      if (error instanceof jwt.JsonWebTokenError) {
        return next(new ApiError('Invalid refresh token', 401));
      }
      return next(error);
    }
  } catch (error) {
    return next(error);
  }
};

/**
 * Google OAuth callback
 */
export const googleAuthCallback = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // User will be attached by passport
    const user = req.user as any;
    
    if (!user) {
      return next(new ApiError('Authentication failed', 401));
    }
    
    // Generate JWT token
    const token = generateToken(user.id, user.tenantId);
    
    // Redirect to frontend with token
    // @ts-ignore
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    res.redirect(`${frontendUrl}/auth/callback?token=${token}`);
  } catch (error) {
    return next(error);
  }
};

/**
 * GitHub OAuth callback
 */
export const githubAuthCallback = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // User will be attached by passport
    const user = req.user as any;
    
    if (!user) {
      return next(new ApiError('Authentication failed', 401));
    }
    
    // Generate JWT token
    const token = generateToken(user.id, user.tenantId);
    
    // Redirect to frontend with token
    // @ts-ignore
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    res.redirect(`${frontendUrl}/auth/callback?token=${token}`);
  } catch (error) {
    return next(error);
  }
}; 