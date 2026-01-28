// @ts-ignore
import express from 'express';
// @ts-ignore
import { body } from 'express-validator';
import { authenticate, hasPermission, hasRole } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/validateRequest';
import {
  getCurrentTenant,
  getTenantById,
  updateTenant,
} from '../controllers/tenantController';

// @ts-ignore
const router = express.Router();

// Apply authentication middleware to all tenant routes
router.use(authenticate);

/**
 * @route   GET /api/tenants/current
 * @desc    Get current tenant information
 * @access  Private
 */
router.get('/current', getCurrentTenant);

/**
 * @route   GET /api/tenants/:id
 * @desc    Get tenant by ID
 * @access  Private (requires admin role)
 */
router.get('/:id', hasRole('admin'), getTenantById);

/**
 * @route   PUT /api/tenants/:id
 * @desc    Update tenant information
 * @access  Private (requires admin role)
 */
router.put(
  '/:id',
  hasRole('admin'),
  [
    body('name').optional().notEmpty().withMessage('Name cannot be empty'),
    // Slug cannot be changed after creation for security reasons
  ],
  validateRequest,
  updateTenant
);

export default router; 