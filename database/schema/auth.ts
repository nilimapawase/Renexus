import { PrismaClient } from '@prisma/client';

// Define schema types for login history and user activity logs

// Login History model schema
export const loginHistorySchema = {
  id: String,
  user_id: String,
  login_time: Date,
  logout_time: Date,
  ip_address: String,
  device_info: String,
  success: Boolean,
  failure_reason: String,
};

// User Activity Logs model schema
export const userActivityLogsSchema = {
  id: String,
  user_id: String,
  activity_type: String, // login, logout, profile_update, password_change, etc.
  timestamp: Date,
  ip_address: String,
  device_info: String,
  details: String, // Additional details about the activity
};

// Define types for login history and activity logs
export interface LoginHistoryCreateInput {
  user_id: string;
  ip_address: string;
  device_info: string;
  success: boolean;
  failure_reason?: string;
}

export interface UserActivityLogCreateInput {
  user_id: string;
  activity_type: string;
  ip_address: string;
  device_info: string;
  details?: string;
}

// Define database operations for login history
export const loginHistoryOperations = {
  // Create a new login history record
  createLoginHistory: async (prisma: PrismaClient, loginData: LoginHistoryCreateInput) => {
    try {
      return await prisma.login_history.create({
        data: {
          ...loginData,
          login_time: new Date(),
        },
      });
    } catch (error) {
      console.error('Error creating login history:', error);
      throw new Error('Failed to create login history');
    }
  },

  // Update logout time
  updateLogoutTime: async (prisma: PrismaClient, id: string) => {
    try {
      return await prisma.login_history.update({
        where: { id },
        data: {
          logout_time: new Date(),
        },
      });
    } catch (error) {
      console.error('Error updating logout time:', error);
      throw new Error('Failed to update logout time');
    }
  },

  // Get login history for a user
  getLoginHistoryByUserId: async (prisma: PrismaClient, userId: string) => {
    try {
      return await prisma.login_history.findMany({
        where: { user_id: userId },
        orderBy: { login_time: 'desc' },
      });
    } catch (error) {
      console.error('Error getting login history:', error);
      throw new Error('Failed to get login history');
    }
  },
};

// Define database operations for user activity logs
export const userActivityLogsOperations = {
  // Create a new activity log
  createActivityLog: async (prisma: PrismaClient, activityData: UserActivityLogCreateInput) => {
    try {
      return await prisma.user_activity_logs.create({
        data: {
          ...activityData,
          timestamp: new Date(),
        },
      });
    } catch (error) {
      console.error('Error creating activity log:', error);
      throw new Error('Failed to create activity log');
    }
  },

  // Get activity logs for a user
  getActivityLogsByUserId: async (prisma: PrismaClient, userId: string) => {
    try {
      return await prisma.user_activity_logs.findMany({
        where: { user_id: userId },
        orderBy: { timestamp: 'desc' },
      });
    } catch (error) {
      console.error('Error getting activity logs:', error);
      throw new Error('Failed to get activity logs');
    }
  },
}; 