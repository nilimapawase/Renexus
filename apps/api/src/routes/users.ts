// @ts-ignore
import express from 'express';
// @ts-ignore
import { body } from 'express-validator';
import { authenticate, hasPermission, hasRole } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/validateRequest';
import {
  getCurrentUser,
  getUserById,
  getUsers,
  createUser,
  updateUser,
  deleteUser,
} from '../controllers/userController';

// @ts-ignore
const router = express.Router();

// Apply authentication middleware to all user routes
router.use(authenticate);

/**
 * @route   GET /api/users/me
 * @desc    Get current authenticated user
 * @access  Private
 */
router.get('/me', getCurrentUser);

/**
 * @route   GET /api/users
 * @desc    Get all users (within the tenant)
 * @access  Private (requires read:user permission)
 */
router.get('/', hasPermission('read:user'), getUsers);

/**
 * @route   GET /api/users/:id
 * @desc    Get user by ID
 * @access  Private (requires read:user permission)
 */
router.get('/:id', hasPermission('read:user'), getUserById);

/**
 * @route   POST /api/users
 * @desc    Create a new user
 * @access  Private (requires create:user permission)
 */
router.post(
  '/',
  hasPermission('create:user'),
  [
    body('email').isEmail().withMessage('Please include a valid email'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
    body('firstName').notEmpty().withMessage('First name is required'),
    body('lastName').notEmpty().withMessage('Last name is required'),
    body('roleIds').isArray().withMessage('Role IDs must be an array'),
  ],
  validateRequest,
  createUser
);

/**
 * @route   PUT /api/users/:id
 * @desc    Update a user
 * @access  Private (requires update:user permission)
 */
router.put(
  '/:id',
  hasPermission('update:user'),
  [
    body('email').optional().isEmail().withMessage('Please include a valid email'),
    body('password')
      .optional()
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
    body('firstName').optional().notEmpty().withMessage('First name cannot be empty'),
    body('lastName').optional().notEmpty().withMessage('Last name cannot be empty'),
    body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
    body('roleIds').optional().isArray().withMessage('Role IDs must be an array'),
  ],
  validateRequest,
  updateUser
);

/**
 * @route   DELETE /api/users/:id
 * @desc    Delete a user
 * @access  Private (requires delete:user permission or admin role)
 */
router.delete(
  '/:id',
  hasPermission('delete:user'),
  deleteUser
);

export default router; 