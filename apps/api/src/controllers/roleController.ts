import { Request, Response, NextFunction } from 'express';
// @ts-ignore
import { prisma } from '../index';
import { ApiError } from '../middleware/errorHandler';

/**
 * Get all roles for the tenant
 */
export const getRoles = async (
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
      // Get roles for the tenant
      const roles = await prisma.role.findMany({
        where: { tenantId },
        include: {
          rolePermissions: {
            include: {
              permission: true,
            },
          },
        },
      });
      
      return res.json({
        success: true,
        roles,
      });
    } catch (error) {
      console.error('Database operation failed:', error);
      return next(new ApiError('Failed to retrieve roles', 500));
    }
  } catch (error) {
    return next(error);
  }
};

/**
 * Get role by ID
 */
export const getRoleById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const tenantId = req.tenantId;
    
    if (!tenantId) {
      return next(new ApiError('Tenant context is required', 400));
    }
    
    try {
      // Get role by ID for the tenant
      const role = await prisma.role.findFirst({
        where: {
          id,
          tenantId,
        },
        include: {
          rolePermissions: {
            include: {
              permission: true,
            },
          },
        },
      });
      
      if (!role) {
        return next(new ApiError('Role not found', 404));
      }
      
      return res.json({
        success: true,
        role,
      });
    } catch (error) {
      console.error('Database operation failed:', error);
      return next(new ApiError('Failed to retrieve role', 500));
    }
  } catch (error) {
    return next(error);
  }
};

/**
 * Create a new role
 */
export const createRole = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { name, description } = req.body;
    const tenantId = req.tenantId;
    
    if (!tenantId) {
      return next(new ApiError('Tenant context is required', 400));
    }
    
    try {
      // Check if role with same name already exists for this tenant
      const existingRole = await prisma.role.findUnique({
        where: {
          name_tenantId: {
            name,
            tenantId,
          },
        },
      });
      
      if (existingRole) {
        return next(new ApiError('Role with this name already exists', 400));
      }
      
      // Create role
      const role = await prisma.role.create({
        data: {
          name,
          description,
          tenantId,
        },
      });
      
      return res.status(201).json({
        success: true,
        role,
      });
    } catch (error) {
      console.error('Database operation failed:', error);
      return next(new ApiError('Failed to create role', 500));
    }
  } catch (error) {
    return next(error);
  }
};

/**
 * Update a role
 */
export const updateRole = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;
    const tenantId = req.tenantId;
    
    if (!tenantId) {
      return next(new ApiError('Tenant context is required', 400));
    }
    
    try {
      // Check if role exists
      const existingRole = await prisma.role.findFirst({
        where: {
          id,
          tenantId,
        },
      });
      
      if (!existingRole) {
        return next(new ApiError('Role not found', 404));
      }
      
      // If name is changing, check for duplicates
      if (name && name !== existingRole.name) {
        const duplicateRole = await prisma.role.findUnique({
          where: {
            name_tenantId: {
              name,
              tenantId,
            },
          },
        });
        
        if (duplicateRole) {
          return next(new ApiError('Role with this name already exists', 400));
        }
      }
      
      // Update role
      const updatedRole = await prisma.role.update({
        where: { id },
        data: {
          name: name || undefined,
          description: description !== undefined ? description : undefined,
        },
      });
      
      return res.json({
        success: true,
        role: updatedRole,
      });
    } catch (error) {
      console.error('Database operation failed:', error);
      return next(new ApiError('Failed to update role', 500));
    }
  } catch (error) {
    return next(error);
  }
};

/**
 * Delete a role
 */
export const deleteRole = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const tenantId = req.tenantId;
    
    if (!tenantId) {
      return next(new ApiError('Tenant context is required', 400));
    }
    
    try {
      // Check if role exists
      const existingRole = await prisma.role.findFirst({
        where: {
          id,
          tenantId,
        },
      });
      
      if (!existingRole) {
        return next(new ApiError('Role not found', 404));
      }
      
      // Prevent deleting built-in roles (admin, user)
      if (existingRole.name === 'admin' || existingRole.name === 'user') {
        return next(new ApiError('Cannot delete built-in roles', 400));
      }
      
      // Delete role
      await prisma.role.delete({
        where: { id },
      });
      
      return res.json({
        success: true,
        message: 'Role deleted successfully',
      });
    } catch (error) {
      console.error('Database operation failed:', error);
      return next(new ApiError('Failed to delete role', 500));
    }
  } catch (error) {
    return next(error);
  }
};

/**
 * Get all permissions for the tenant
 */
export const getPermissions = async (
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
      // Get permissions for the tenant
      const permissions = await prisma.permission.findMany({
        where: { tenantId },
      });
      
      return res.json({
        success: true,
        permissions,
      });
    } catch (error) {
      console.error('Database operation failed:', error);
      return next(new ApiError('Failed to retrieve permissions', 500));
    }
  } catch (error) {
    return next(error);
  }
};

/**
 * Assign permission to role
 */
export const assignPermissionToRole = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { roleId, permissionId } = req.body;
    const tenantId = req.tenantId;
    
    if (!tenantId) {
      return next(new ApiError('Tenant context is required', 400));
    }
    
    try {
      // Check if role exists and belongs to this tenant
      const role = await prisma.role.findFirst({
        where: {
          id: roleId,
          tenantId,
        },
      });
      
      if (!role) {
        return next(new ApiError('Role not found', 404));
      }
      
      // Check if permission exists and belongs to this tenant
      const permission = await prisma.permission.findFirst({
        where: {
          id: permissionId,
          tenantId,
        },
      });
      
      if (!permission) {
        return next(new ApiError('Permission not found', 404));
      }
      
      // Check if already assigned
      const existingAssignment = await prisma.rolePermission.findUnique({
        where: {
          roleId_permissionId: {
            roleId,
            permissionId,
          },
        },
      });
      
      if (existingAssignment) {
        return next(new ApiError('Permission already assigned to this role', 400));
      }
      
      // Create assignment
      const rolePermission = await prisma.rolePermission.create({
        data: {
          roleId,
          permissionId,
        },
      });
      
      return res.status(201).json({
        success: true,
        rolePermission,
      });
    } catch (error) {
      console.error('Database operation failed:', error);
      return next(new ApiError('Failed to assign permission to role', 500));
    }
  } catch (error) {
    return next(error);
  }
};

/**
 * Remove permission from role
 */
export const removePermissionFromRole = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { roleId, permissionId } = req.params;
    const tenantId = req.tenantId;
    
    if (!tenantId) {
      return next(new ApiError('Tenant context is required', 400));
    }
    
    try {
      // Check if role exists and belongs to this tenant
      const role = await prisma.role.findFirst({
        where: {
          id: roleId,
          tenantId,
        },
      });
      
      if (!role) {
        return next(new ApiError('Role not found', 404));
      }
      
      // Check if permission exists and belongs to this tenant
      const permission = await prisma.permission.findFirst({
        where: {
          id: permissionId,
          tenantId,
        },
      });
      
      if (!permission) {
        return next(new ApiError('Permission not found', 404));
      }
      
      // Check if assignment exists
      const rolePermission = await prisma.rolePermission.findUnique({
        where: {
          roleId_permissionId: {
            roleId,
            permissionId,
          },
        },
      });
      
      if (!rolePermission) {
        return next(new ApiError('Permission is not assigned to this role', 404));
      }
      
      // Delete assignment
      await prisma.rolePermission.delete({
        where: {
          roleId_permissionId: {
            roleId,
            permissionId,
          },
        },
      });
      
      return res.json({
        success: true,
        message: 'Permission removed from role successfully',
      });
    } catch (error) {
      console.error('Database operation failed:', error);
      return next(new ApiError('Failed to remove permission from role', 500));
    }
  } catch (error) {
    return next(error);
  }
}; 