import { Request, Response, NextFunction } from 'express';
// @ts-ignore
import { prisma } from '../index';
import { ApiError } from '../middleware/errorHandler';

/**
 * Get the current tenant information
 */
export const getCurrentTenant = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const tenantId = req.tenantId;
    
    if (!tenantId) {
      return next(new ApiError('Tenant context is required', 400));
    }
    
    try {
      // Get tenant information
      const tenant = await prisma.tenant.findUnique({
        where: { id: tenantId },
      });
      
      if (!tenant) {
        return next(new ApiError('Tenant not found', 404));
      }
      
      return res.json({
        success: true,
        tenant,
      });
    } catch (error) {
      console.error('Database operation failed:', error);
      return next(new ApiError('Failed to retrieve tenant information', 500));
    }
  } catch (error) {
    return next(error);
  }
};

/**
 * Get tenant by ID
 * Only accessible by super admins
 */
export const getTenantById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const currentTenantId = req.tenantId;
    
    // Security check: User can only access their own tenant
    if (id !== currentTenantId) {
      return next(new ApiError('Access denied', 403));
    }
    
    try {
      // Get tenant information
      const tenant = await prisma.tenant.findUnique({
        where: { id },
      });
      
      if (!tenant) {
        return next(new ApiError('Tenant not found', 404));
      }
      
      return res.json({
        success: true,
        tenant,
      });
    } catch (error) {
      console.error('Database operation failed:', error);
      return next(new ApiError('Failed to retrieve tenant information', 500));
    }
  } catch (error) {
    return next(error);
  }
};

/**
 * Update tenant information
 * Only accessible by tenant admins
 */
export const updateTenant = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const { name } = req.body;
    const currentTenantId = req.tenantId;
    
    // Security check: User can only update their own tenant
    if (id !== currentTenantId) {
      return next(new ApiError('Access denied', 403));
    }
    
    try {
      // Check if tenant exists
      const existingTenant = await prisma.tenant.findUnique({
        where: { id },
      });
      
      if (!existingTenant) {
        return next(new ApiError('Tenant not found', 404));
      }
      
      // Update tenant
      const updatedTenant = await prisma.tenant.update({
        where: { id },
        data: { name },
      });
      
      return res.json({
        success: true,
        tenant: updatedTenant,
      });
    } catch (error) {
      console.error('Database operation failed:', error);
      return next(new ApiError('Failed to update tenant information', 500));
    }
  } catch (error) {
    return next(error);
  }
}; 