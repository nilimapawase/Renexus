// @ts-ignore
import express from 'express';
// @ts-ignore
import { body } from 'express-validator';
import { authenticate, hasPermission, hasRole } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/validateRequest';
import {
  getRoles,
  getRoleById,
  createRole,
  updateRole,
  deleteRole,
  getPermissions,
  assignPermissionToRole,
  removePermissionFromRole,
} from '../controllers/roleController';

// @ts-ignore
const router = express.Router();

// Apply authentication middleware to all roles routes
router.use(authenticate);
router.use(hasRole('admin')); // Only admins can manage roles

/**
 * @route   GET /api/roles
 * @desc    Get all roles for the tenant
 * @access  Private (admin only)
 */
router.get('/', getRoles);

/**
 * @route   GET /api/roles/:id
 * @desc    Get role by ID
 * @access  Private (admin only)
 */
router.get('/:id', getRoleById);

/**
 * @route   POST /api/roles
 * @desc    Create a new role
 * @access  Private (admin only)
 */
router.post(
  '/',
  [
    body('name').notEmpty().withMessage('Role name is required'),
    body('description').optional(),
  ],
  validateRequest,
  createRole
);

/**
 * @route   PUT /api/roles/:id
 * @desc    Update a role
 * @access  Private (admin only)
 */
router.put(
  '/:id',
  [
    body('name').optional().notEmpty().withMessage('Role name cannot be empty'),
    body('description').optional(),
  ],
  validateRequest,
  updateRole
);

/**
 * @route   DELETE /api/roles/:id
 * @desc    Delete a role
 * @access  Private (admin only)
 */
router.delete('/:id', deleteRole);

/**
 * @route   GET /api/roles/permissions
 * @desc    Get all permissions for the tenant
 * @access  Private (admin only)
 */
router.get('/permissions', getPermissions);

/**
 * @route   POST /api/roles/:roleId/permissions/:permissionId
 * @desc    Assign permission to role
 * @access  Private (admin only)
 */
router.post('/:roleId/permissions/:permissionId', assignPermissionToRole);

/**
 * @route   DELETE /api/roles/:roleId/permissions/:permissionId
 * @desc    Remove permission from role
 * @access  Private (admin only)
 */
router.delete('/:roleId/permissions/:permissionId', removePermissionFromRole);

export default router; 