import { Request, Response, NextFunction } from 'express';
// @ts-ignore
import bcrypt from 'bcryptjs';
// @ts-ignore
import { prisma } from '../index';
import { ApiError } from '../middleware/errorHandler';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';

const prismaClient = new PrismaClient();

/**
 * Get the current authenticated user
 */
export const getCurrentUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // User will be available from passport JWT authentication
    const user = req.user;
    
    if (!user) {
      return next(new ApiError('User not found', 404));
    }
    
    try {
      // Get user with roles and permissions
      const userWithRoles = await prismaClient.user.findUnique({
        where: { id: user.id },
        include: {
          userRoles: {
            include: {
              role: true,
            },
          },
        },
      });
      
      // Remove sensitive information
      const { password, ...userWithoutPassword } = userWithRoles || {};
      
      return res.json({
        success: true,
        user: userWithoutPassword,
      });
    } catch (error) {
      console.error('Database operation failed:', error);
      return next(new ApiError('Failed to retrieve user data', 500));
    }
  } catch (error) {
    return next(error);
  }
};

/**
 * Get all users within the tenant
 */
export const getUsers = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const tenantId = req.tenantId;
    
    if (!tenantId) {
      return next(new ApiError('Tenant context is required', 400));
    }
    
    try {
      // Query parameters for pagination
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const skip = (page - 1) * limit;
      
      // Get users for the tenant
      const users = await prismaClient.user.findMany({
        where: { tenantId },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          avatar: true,
          isActive: true,
          createdAt: true,
          userRoles: {
            include: {
              role: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      });
      
      // Count total users for pagination
      const totalUsers = await prismaClient.user.count({
        where: { tenantId },
      });
      
      return res.json({
        success: true,
        users,
        pagination: {
          page,
          limit,
          totalItems: totalUsers,
          totalPages: Math.ceil(totalUsers / limit),
        },
      });
    } catch (error) {
      console.error('Database operation failed:', error);
      return next(new ApiError('Failed to retrieve users', 500));
    }
  } catch (error) {
    return next(error);
  }
};

/**
 * Get user by ID
 */
export const getUserById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const tenantId = req.tenantId;
    
    if (!tenantId) {
      return next(new ApiError('Tenant context is required', 400));
    }
    
    try {
      // Get user by ID within the tenant
      const user = await prismaClient.user.findFirst({
        where: { 
          id,
          tenantId,
        },
        include: {
          userRoles: {
            include: {
              role: true,
            },
          },
        },
      });
      
      if (!user) {
        return next(new ApiError('User not found', 404));
      }
      
      // Remove sensitive information
      const { password, ...userWithoutPassword } = user;
      
      return res.json({
        success: true,
        user: userWithoutPassword,
      });
    } catch (error) {
      console.error('Database operation failed:', error);
      return next(new ApiError('Failed to retrieve user', 500));
    }
  } catch (error) {
    return next(error);
  }
};

/**
 * Create a new user
 */
export const createUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { email, password, firstName, lastName, roleIds } = req.body;
    const tenantId = req.tenantId;
    
    if (!tenantId) {
      return next(new ApiError('Tenant context is required', 400));
    }
    
    try {
      // Check if user already exists
      const existingUser = await prismaClient.user.findUnique({
        where: { email },
      });
      
      if (existingUser) {
        return next(new ApiError('User already exists', 400));
      }
      
      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      
      // Create user and assign roles in a transaction
      const result = await prismaClient.$transaction(async (tx) => {
        // Create user
        const user = await tx.user.create({
          data: {
            email,
            password: hashedPassword,
            firstName,
            lastName,
            tenantId,
          },
        });
        
        // Assign roles
        if (roleIds && roleIds.length > 0) {
          const rolePromises = roleIds.map((roleId: string) => 
            tx.userRole.create({
              data: {
                userId: user.id,
                roleId,
              },
            })
          );
          
          await Promise.all(rolePromises);
        } else {
          // Assign default 'user' role if no roles specified
          const defaultRole = await tx.role.findFirst({
            where: {
              tenantId,
              name: 'user',
            },
          });
          
          if (defaultRole) {
            await tx.userRole.create({
              data: {
                userId: user.id,
                roleId: defaultRole.id,
              },
            });
          }
        }
        
        // Return user with roles
        return tx.user.findUnique({
          where: { id: user.id },
          include: {
            userRoles: {
              include: {
                role: true,
              },
            },
          },
        });
      });
      
      // Remove sensitive information
      const { password: userPassword, ...userWithoutPassword } = result || {};
      
      return res.status(201).json({
        success: true,
        user: userWithoutPassword,
      });
    } catch (error) {
      console.error('Database operation failed:', error);
      return next(new ApiError('Failed to create user', 500));
    }
  } catch (error) {
    return next(error);
  }
};

/**
 * Update a user
 */
export const updateUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const { firstName, lastName, email, password, isActive, roleIds } = req.body;
    const tenantId = req.tenantId;
    
    if (!tenantId) {
      return next(new ApiError('Tenant context is required', 400));
    }
    
    try {
      // Check if user exists and belongs to this tenant
      const existingUser = await prismaClient.user.findFirst({
        where: {
          id,
          tenantId,
        },
      });
      
      if (!existingUser) {
        return next(new ApiError('User not found', 404));
      }
      
      // Prepare update data
      const updateData: any = {};
      
      if (firstName !== undefined) updateData.firstName = firstName;
      if (lastName !== undefined) updateData.lastName = lastName;
      if (isActive !== undefined) updateData.isActive = isActive;
      
      // Check if email is changing
      if (email && email !== existingUser.email) {
        // Check if new email is already in use
        const emailExists = await prismaClient.user.findUnique({
          where: { email },
        });
        
        if (emailExists) {
          return next(new ApiError('Email already in use', 400));
        }
        
        updateData.email = email;
      }
      
      // If password is provided, hash it
      if (password) {
        const salt = await bcrypt.genSalt(10);
        updateData.password = await bcrypt.hash(password, salt);
      }
      
      // Update user and roles in a transaction
      const result = await prismaClient.$transaction(async (tx) => {
        // Update user
        const updatedUser = await tx.user.update({
          where: { id },
          data: updateData,
        });
        
        // If roleIds provided, update user roles
        if (roleIds) {
          // Delete existing roles
          await tx.userRole.deleteMany({
            where: { userId: id },
          });
          
          // Assign new roles
          const rolePromises = roleIds.map((roleId: string) => 
            tx.userRole.create({
              data: {
                userId: id,
                roleId,
              },
            })
          );
          
          await Promise.all(rolePromises);
        }
        
        // Return updated user with roles
        return tx.user.findUnique({
          where: { id },
          include: {
            userRoles: {
              include: {
                role: true,
              },
            },
          },
        });
      });
      
      // Remove sensitive information
      const { password: userPassword, ...userWithoutPassword } = result || {};
      
      return res.json({
        success: true,
        user: userWithoutPassword,
      });
    } catch (error) {
      console.error('Database operation failed:', error);
      return next(new ApiError('Failed to update user', 500));
    }
  } catch (error) {
    return next(error);
  }
};

/**
 * Delete a user
 */
export const deleteUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const tenantId = req.tenantId;
    
    if (!tenantId) {
      return next(new ApiError('Tenant context is required', 400));
    }
    
    try {
      // Check if user exists and belongs to this tenant
      const existingUser = await prismaClient.user.findFirst({
        where: {
          id,
          tenantId,
        },
      });
      
      if (!existingUser) {
        return next(new ApiError('User not found', 404));
      }
      
      // Delete user
      await prismaClient.user.delete({
        where: { id },
      });
      
      return res.json({
        success: true,
        message: 'User deleted successfully',
      });
    } catch (error) {
      console.error('Database operation failed:', error);
      return next(new ApiError('Failed to delete user', 500));
    }
  } catch (error) {
    return next(error);
  }
};

// Validation middleware
export const validateSignup = [
  body('email').isEmail().withMessage('Please enter a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('firstName').notEmpty().withMessage('First name is required'),
  body('lastName').notEmpty().withMessage('Last name is required'),
];

export const validateLogin = [
  body('email').isEmail().withMessage('Please enter a valid email'),
  body('password').notEmpty().withMessage('Password is required'),
];

// Controllers
export const signup = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password, firstName, lastName } = req.body;

    // Check if user already exists
    const existingUser = await prismaClient.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await prismaClient.user.create({
      data: {
        email,
        password: hashedPassword,
        firstName,
        lastName,
        role: 'MEMBER', // Default role
      },
    });

    // Generate JWT
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    // Find user
    const user = await prismaClient.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Generate JWT
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getProfile = async (req: Request, res: Response) => {
  try {
    const user = await prismaClient.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateProfile = async (req: Request, res: Response) => {
  try {
    const { firstName, lastName } = req.body;

    const user = await prismaClient.user.update({
      where: { id: req.user!.id },
      data: {
        firstName,
        lastName,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        updatedAt: true,
      },
    });

    res.json(user);
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
}; 