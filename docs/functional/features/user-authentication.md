# User Authentication System

This document outlines the user authentication system implemented in the Renexus application, highlighting key features, architecture, and implementation details.

## 🔐 Overview

The Renexus authentication system provides a secure, intelligent, and user-friendly experience with:
- Smart, AI-powered sign-up and sign-in forms
- JWT-based authentication
- Anomalous login detection
- Real-time password strength analysis
- Mobile-responsive design with dark/light theme support

## 📋 Features

### Sign Up (Account Creation)
- Collects user information: Full Name, Email, Password, and Terms Acceptance
- Features:
  - AI-assisted email validation (detects typos, disposable email providers)
  - Real-time password strength meter with intelligent suggestions
  - Secure password hashing with bcrypt
  - Success and error messages with AI-powered suggestions
  - Dark/light theme support

### Sign In (Login)
- Features:
  - Secure JWT-based authentication
  - AI-powered anomalous login detection
  - Activity logging for security analysis
  - Smart error suggestions based on common mistakes
  - "Remember Me" functionality
  - Multiple failed login attempt detection

### Security Features
- Passwords are hashed using bcrypt (never stored in plaintext)
- JWT tokens with configurable expiration
- Refresh token support for seamless sessions
- Login history tracking with IP and device information
- Suspicious activity detection (unusual locations, times, devices)
- Rate limiting to prevent brute force attacks

## 🏗️ Architecture

### Frontend Components
- `SignUp.tsx`: Handles new user registration with AI-powered validation
- `SignIn.tsx`: Manages user login with intelligent feedback
- `AuthContext.tsx`: React context for global authentication state management
- `ThemeContext.tsx`: Context for theme management (dark/light)

### Backend Components
- `authController.ts`: Handles authentication logic and security
- `validationService.ts`: Provides AI-powered input validation
- `securityService.ts`: Anomalous login detection and security analysis

### Database Schema
The authentication system utilizes several tables:
- `users`: Stores user account information
- `login_history`: Tracks login attempts, success/failure, device info
- `user_activity_logs`: Records user actions for security analysis

## 🔄 Authentication Flow

1. **Sign Up Flow**:
   - User submits registration information
   - Frontend performs initial validation with AI assistance
   - Backend validates email and password strength
   - User account is created with hashed password
   - JWT token is generated and returned
   - Activity is logged for security analysis

2. **Sign In Flow**:
   - User submits login credentials
   - Backend validates credentials
   - Security check for suspicious activity
   - JWT token is generated and returned
   - Login activity is recorded

3. **Session Management**:
   - JWT token is stored in localStorage
   - Token is included in API requests via Authorization header
   - Expired tokens trigger automatic logout
   - Refresh token extends session without requiring re-login

## 🧠 AI Features

- **Email Validation**: Detects common typos, suspicious domains, and format issues
- **Password Strength Analysis**: Analyzes password patterns, variety, and common vulnerabilities
- **Login Anomaly Detection**: Identifies unusual login patterns based on time, location, and device
- **Error Suggestions**: Provides context-aware suggestions when errors occur

## 🔒 Security Best Practices

- Passwords are never stored in plaintext (bcrypt with salt)
- Sensitive operations are logged for audit purposes
- Login anomalies trigger security warnings
- Failed login attempts are tracked to prevent brute force attacks
- JWT tokens have limited lifetime with refresh capability
- Error messages don't reveal sensitive information

## 📱 UI/UX Considerations

- Mobile-responsive design works on all device sizes
- Dark/light theme support for user preference
- Accessible form elements with proper labeling
- Real-time feedback during form completion
- Clear success and error states with helpful messaging
- Smart validation with suggestions rather than just errors

## 🔧 Configuration

Authentication settings can be configured in environment variables:
- `JWT_SECRET`: Secret key for JWT token signing
- `JWT_EXPIRATION`: Token expiration time (default: 7 days)
- Refresh tokens expire after 30 days

## 📊 Future Enhancements

- Two-factor authentication (2FA)
- OAuth integration (Google, GitHub, etc.)
- Biometric authentication support
- Enhanced AI-powered security analysis
- Geo-fencing for restricted access 