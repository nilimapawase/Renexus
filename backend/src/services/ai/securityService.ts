/**
 * AI-powered security services
 * 
 * These services help identify potential security issues, anomalous behavior,
 * and provide intelligent protection against threats.
 */

import { getPrismaClient } from '../database/prisma';

const prisma = getPrismaClient();

interface LoginContext {
  ip: string;
  deviceInfo: string;
  location?: string;
}

interface AnomalyDetectionResult {
  isAnomalous: boolean;
  riskLevel: 'low' | 'medium' | 'high';
  reasons: string[];
  actionRequired?: string;
}

/**
 * Detect anomalous login activity by checking for unusual patterns
 * In a production environment, this would use AI models for more sophisticated analysis
 */
export const detectAnomalousLogin = async (
  userId: string, 
  context: LoginContext
): Promise<AnomalyDetectionResult> => {
  const reasons: string[] = [];
  let riskLevel: 'low' | 'medium' | 'high' = 'low';

  // Simple anomaly detection logic
  // In a real application, this would use machine learning models

  // Check for suspicious IP patterns
  if (context.ip.startsWith('127.') || context.ip === '::1') {
    // Localhost - normal for development
    riskLevel = 'low';
  } else if (context.ip.startsWith('192.168.') || context.ip.startsWith('10.')) {
    // Private network - normal
    riskLevel = 'low';
  } else {
    // External IP - slightly higher risk
    riskLevel = 'medium';
    reasons.push('Login from external IP address');
  }

  // Check for unusual device info patterns
  if (context.deviceInfo.includes('bot') || context.deviceInfo.includes('crawler')) {
    riskLevel = 'high';
    reasons.push('Login attempt from automated bot');
  }

  // Check for unusual user agents
  const suspiciousAgents = ['curl', 'wget', 'python-requests', 'postman'];
  if (suspiciousAgents.some(agent => context.deviceInfo.toLowerCase().includes(agent))) {
    riskLevel = 'high';
    reasons.push('Login attempt using automated tool');
  }

  const isAnomalous = riskLevel === 'high';

  return {
    isAnomalous,
    riskLevel,
    reasons,
    actionRequired: isAnomalous ? 'Consider requiring additional verification' : undefined
  };
};

/**
 * Analyze user activity for potential security threats
 * In a production environment, this would use AI models for more sophisticated analysis
 */
export const analyzeUserActivity = async (userId: string): Promise<AnomalyDetectionResult> => {
  try {
    // Get recent user activity
    const recentActivity = await prisma.userActivityLog.findMany({
      where: {
        user_id: userId
      },
      orderBy: {
        timestamp: 'desc'
      },
      take: 50
    });
    
    // Look for suspicious patterns (simplified example)
    const activityTypes = recentActivity.map(a => a.activity_type);
    const failedLoginCount = activityTypes.filter(t => t === 'failed_login').length;
    const passwordChangeCount = activityTypes.filter(t => t === 'password_change').length;
    const dataExportCount = activityTypes.filter(t => t === 'data_export').length;
    
    let level: 'low' | 'medium' | 'high' = 'low';
    let message = '';
    let isAnomaly = false;
    
    if (failedLoginCount > 5 && passwordChangeCount > 0) {
      level = 'high';
      message = 'Multiple failed login attempts followed by password change detected. Possible account takeover attempt.';
      isAnomaly = true;
    } else if (dataExportCount > 2) {
      level = 'medium';
      message = 'Multiple data exports detected. Please verify this activity is authorized.';
      isAnomaly = true;
    } else if (failedLoginCount > 3) {
      level = 'low';
      message = 'Multiple failed login attempts detected. Consider enabling two-factor authentication.';
      isAnomaly = true;
    }
    
    return {
      isAnomaly,
      level,
      message,
      details: {
        failedLoginCount,
        passwordChangeCount,
        dataExportCount
      }
    };
  } catch (error) {
    console.error('Error analyzing user activity:', error);
    return {
      isAnomaly: false,
      level: 'low'
    };
  }
}; 