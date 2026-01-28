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

// Define database operations
export const userOperations = {
  // Create a new user
  createUser: async (prisma: any, userData: any) => {
    return prisma.user.create({
      data: userData,
    });
  },

  // Find user by email
  findUserByEmail: async (prisma: any, email: string) => {
    return prisma.user.findUnique({
      where: {
        email,
      },
    });
  },

  // Find user by ID
  findUserById: async (prisma: any, id: string) => {
    return prisma.user.findUnique({
      where: {
        id,
      },
    });
  },

  // Update user
  updateUser: async (prisma: any, id: string, userData: any) => {
    return prisma.user.update({
      where: {
        id,
      },
      data: userData,
    });
  },

  // Update last login
  updateLastLogin: async (prisma: any, id: string) => {
    return prisma.user.update({
      where: {
        id,
      },
      data: {
        last_login: new Date(),
      },
    });
  },
}; 