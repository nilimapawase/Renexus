// @ts-ignore
import express from 'express';
// @ts-ignore
import passport from 'passport';
// @ts-ignore
import { body } from 'express-validator';
import {
  login,
  register,
  registerTenant,
  refreshToken,
  googleAuthCallback,
  githubAuthCallback,
} from '../controllers/authController';
import { validateRequest } from '../middleware/validateRequest';
import { signup, getProfile, updateProfile, validateSignup, validateLogin } from '../controllers/userController';
import { authenticate } from '../middleware/authMiddleware';

// @ts-ignore
const router = express.Router();

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user & get token
 * @access  Public
 */
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Please include a valid email'),
    body('password').exists().withMessage('Password is required'),
  ],
  validateRequest,
  login
);

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user within an existing tenant
 * @access  Public (but requires valid tenant context)
 */
router.post(
  '/register',
  [
    body('email').isEmail().withMessage('Please include a valid email'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
    body('firstName').notEmpty().withMessage('First name is required'),
    body('lastName').notEmpty().withMessage('Last name is required'),
  ],
  validateRequest,
  register
);

/**
 * @route   POST /api/auth/register-tenant
 * @desc    Register a new tenant with admin user
 * @access  Public
 */
router.post(
  '/register-tenant',
  [
    body('email').isEmail().withMessage('Please include a valid email'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
    body('firstName').notEmpty().withMessage('First name is required'),
    body('lastName').notEmpty().withMessage('Last name is required'),
    body('tenantName').notEmpty().withMessage('Tenant name is required'),
    body('tenantSlug')
      .notEmpty()
      .withMessage('Tenant slug is required')
      .matches(/^[a-z0-9-]+$/)
      .withMessage('Tenant slug can only contain lowercase letters, numbers, and hyphens'),
  ],
  validateRequest,
  registerTenant
);

/**
 * @route   POST /api/auth/refresh-token
 * @desc    Refresh JWT token
 * @access  Public (with refresh token)
 */
router.post(
  '/refresh-token',
  [body('refreshToken').notEmpty().withMessage('Refresh token is required')],
  validateRequest,
  refreshToken
);

/**
 * @route   GET /api/auth/google
 * @desc    Authenticate with Google
 * @access  Public
 */
router.get(
  '/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

/**
 * @route   GET /api/auth/google/callback
 * @desc    Google auth callback
 * @access  Public
 */
router.get(
  '/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: '/' }),
  googleAuthCallback
);

/**
 * @route   GET /api/auth/github
 * @desc    Authenticate with GitHub
 * @access  Public
 */
router.get(
  '/github',
  passport.authenticate('github', { scope: ['user:email'] })
);

/**
 * @route   GET /api/auth/github/callback
 * @desc    GitHub auth callback
 * @access  Public
 */
router.get(
  '/github/callback',
  passport.authenticate('github', { session: false, failureRedirect: '/' }),
  githubAuthCallback
);

// Protected routes
router.get('/me', authenticate, getProfile);
router.put('/me', authenticate, updateProfile);

export default router; 