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

// Define database operations for login history
export const loginHistoryOperations = {
  // Create a new login history record
  createLoginHistory: async (prisma: any, loginData: any) => {
    return prisma.login_history.create({
      data: loginData,
    });
  },

  // Update logout time
  updateLogoutTime: async (prisma: any, id: string) => {
    return prisma.login_history.update({
      where: {
        id,
      },
      data: {
        logout_time: new Date(),
      },
    });
  },

  // Get login history for a user
  getLoginHistoryByUserId: async (prisma: any, userId: string) => {
    return prisma.login_history.findMany({
      where: {
        user_id: userId,
      },
      orderBy: {
        login_time: 'desc',
      },
    });
  },
};

// Define database operations for user activity logs
export const userActivityLogsOperations = {
  // Create a new activity log
  createActivityLog: async (prisma: any, activityData: any) => {
    return prisma.user_activity_logs.create({
      data: activityData,
    });
  },

  // Get activity logs for a user
  getActivityLogsByUserId: async (prisma: any, userId: string) => {
    return prisma.user_activity_logs.findMany({
      where: {
        user_id: userId,
      },
      orderBy: {
        timestamp: 'desc',
      },
    });
  },
}; 