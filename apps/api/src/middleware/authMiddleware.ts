import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { ApiError } from './errorHandler';
// @ts-ignore
import { prisma } from '../index';

const prisma = new PrismaClient();

interface JwtPayload {
  userId: string;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role: string;
      };
    }
  }
}

/**
 * Authentication middleware using JWT strategy
 */
export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, role: true, isActive: true },
    });

    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'User not found or inactive' });
    }

    req.user = {
      id: user.id,
      role: user.role,
    };

    // Set tenant context from user
    req.tenantId = user.tenantId;
    
    // Get user's permissions
    const permissions = new Set<string>();
    
    user.userRoles?.forEach((userRole: any) => {
      userRole.role.rolePermissions.forEach((rolePermission: any) => {
        permissions.add(rolePermission.permission.name);
      });
    });
    
    req.permissions = Array.from(permissions);
    
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

/**
 * Check if user has required permission
 */
export const hasPermission = (permission: string) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    // For now, we'll use a simple role-based permission system
    // In a real app, you might want to check against a permissions table
    const rolePermissions: Record<string, string[]> = {
      ADMIN: ['*'],
      MEMBER: ['read:project', 'read:task', 'create:task', 'update:task'],
    };

    const userPermissions = rolePermissions[req.user.role] || [];
    if (!userPermissions.includes('*') && !userPermissions.includes(permission)) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }

    next();
  };
};

/**
 * Check if user has required role
 */
export const hasRole = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }

    next();
  };
};

/**
 * Check if user belongs to the same tenant
 */
export const isSameTenant = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return next(new ApiError('Authentication required', 401));
  }
  
  if (!req.tenantId) {
    return next(new ApiError('Tenant context required', 400));
  }
  
  if (req.user.tenantId !== req.tenantId) {
    return next(new ApiError('Tenant mismatch', 403));
  }
  
  return next();
}; 