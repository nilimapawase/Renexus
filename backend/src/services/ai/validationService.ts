/**
 * AI-powered validation services
 * 
 * These services provide intelligent validation for user inputs
 * by checking patterns, common mistakes, and strength metrics.
 */

interface EmailValidationResult {
  isValid: boolean;
  suggestion?: string;
}

interface PasswordValidationResult {
  isStrong: boolean;
  score: number; // 0-5 scale
  suggestion?: string;
}

/**
 * Check if an email address appears to be a real, valid email
 * In a production environment, this would use AI services or email validation APIs
 */
export const isRealEmail = async (email: string): Promise<EmailValidationResult> => {
  // Basic email validation with AI-powered suggestions
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  if (!emailRegex.test(email)) {
    return {
      isValid: false,
      suggestion: 'Please provide a valid email address (e.g., user@example.com)'
    };
  }

  // Check for common typos
  const domain = email.split('@')[1];
  const commonDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com'];
  
  // Check for common typos
  if (email.includes('gmail.con')) {
    return {
      isValid: false,
      suggestion: 'Did you mean gmail.com?'
    };
  }
  
  if (email.includes('yahoo.con')) {
    return {
      isValid: false,
      suggestion: 'Did you mean yahoo.com?'
    };
  }

  return { isValid: true };
};

/**
 * Check if a password is strong enough
 * In a production environment, this would use AI models for more sophisticated analysis
 */
export const isStrongPassword = async (password: string): Promise<PasswordValidationResult> => {
  let score = 0;
  const suggestions: string[] = [];

  // Length check
  if (password.length >= 8) score += 1;
  else suggestions.push('Use at least 8 characters');

  // Uppercase check
  if (/[A-Z]/.test(password)) score += 1;
  else suggestions.push('Include at least one uppercase letter');

  // Lowercase check
  if (/[a-z]/.test(password)) score += 1;
  else suggestions.push('Include at least one lowercase letter');

  // Number check
  if (/\d/.test(password)) score += 1;
  else suggestions.push('Include at least one number');

  // Special character check
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score += 1;
  else suggestions.push('Include at least one special character (!@#$%^&*)');

  const isStrong = score >= 4;

  return {
    isStrong,
    score,
    suggestion: suggestions.length > 0 ? suggestions.join(', ') : undefined
  };
}; 