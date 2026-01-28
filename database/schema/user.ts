import { PrismaClient } from '@prisma/client';

interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  created_at: Date;
  updated_at: Date;
  last_login: Date | null;
  status: string;
  role: string;
  profile_image: string | null;
}

// Define types for user operations
export interface UserCreateInput {
  name: string;
  email: string;
  password: string;
  role?: string;
  status?: string;
  profile_image?: string;
}

export interface UserUpdateInput {
  name?: string;
  email?: string;
  password?: string;
  role?: string;
  status?: string;
  profile_image?: string;
}

// User model schema
export const userModel = PrismaClient.defineExtension((prisma) => prisma);

// User schema definition for Prisma
export const userSchema = {
  id: String,
  name: String,
  email: String,
  password: String,
  created_at: Date,
  updated_at: Date,
  last_login: Date,
  status: String, // active, inactive, suspended
  role: String,   // user, admin, etc.
  profile_image: String,
};

// Define database operations with proper typing
export const userOperations = {
  // Create a new user
  createUser: async (prisma: PrismaClient, userData: UserCreateInput): Promise<User> => {
    try {
      return await prisma.user.create({
        data: {
          ...userData,
          created_at: new Date(),
          updated_at: new Date(),
          status: userData.status || 'active',
          role: userData.role || 'user',
        },
      });
    } catch (error) {
      console.error('Error creating user:', error);
      throw new Error('Failed to create user');
    }
  },

  // Find user by email
  findUserByEmail: async (prisma: PrismaClient, email: string): Promise<User | null> => {
    try {
      return await prisma.user.findUnique({
        where: { email },
      });
    } catch (error) {
      console.error('Error finding user by email:', error);
      throw new Error('Failed to find user');
    }
  },

  // Find user by ID
  findUserById: async (prisma: PrismaClient, id: string): Promise<User | null> => {
    try {
      return await prisma.user.findUnique({
        where: { id },
      });
    } catch (error) {
      console.error('Error finding user by ID:', error);
      throw new Error('Failed to find user');
    }
  },

  // Update user
  updateUser: async (prisma: PrismaClient, id: string, userData: UserUpdateInput): Promise<User> => {
    try {
      return await prisma.user.update({
        where: { id },
        data: {
          ...userData,
          updated_at: new Date(),
        },
      });
    } catch (error) {
      console.error('Error updating user:', error);
      throw new Error('Failed to update user');
    }
  },

  // Update last login
  updateLastLogin: async (prisma: PrismaClient, id: string): Promise<User> => {
    try {
      return await prisma.user.update({
        where: { id },
        data: {
          last_login: new Date(),
          updated_at: new Date(),
        },
      });
    } catch (error) {
      console.error('Error updating last login:', error);
      throw new Error('Failed to update last login');
    }
  },
}; 