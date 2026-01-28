import { Request, Response, NextFunction } from 'express';
// @ts-ignore
import { prisma } from '../index';

// Extend Express Request to include tenant information
declare global {
  namespace Express {
    interface Request {
      tenantId?: string;
      tenantSlug?: string;
    }
  }
}

/**
 * Middleware to resolve tenant context from request
 * It can use different strategies:
 * 1. Subdomain (e.g., tenant1.renexus.app)
 * 2. Custom header (X-Tenant-ID or X-Tenant-Slug)
 * 3. JWT token payload (after authentication)
 */
export const tenantResolver = async (
  req: Request, 
  res: Response, 
  next: NextFunction
) => {
  try {
    // Strategy 1: Check subdomain
    const hostname = req.hostname;
    const subdomain = hostname.split('.')[0];
    
    if (subdomain && subdomain !== 'www' && subdomain !== 'api' && subdomain !== 'localhost') {
      try {
        const tenant = await prisma.tenant.findUnique({
          where: { slug: subdomain },
        });
        
        if (tenant) {
          req.tenantId = tenant.id;
          req.tenantSlug = tenant.slug;
          return next();
        }
      } catch (error) {
        console.error('Subdomain tenant lookup failed:', error);
      }
    }
    
    // Strategy 2: Check custom headers
    const tenantIdHeader = req.headers['x-tenant-id'] as string;
    const tenantSlugHeader = req.headers['x-tenant-slug'] as string;
    
    if (tenantIdHeader) {
      try {
        const tenant = await prisma.tenant.findUnique({
          where: { id: tenantIdHeader },
        });
        
        if (tenant) {
          req.tenantId = tenant.id;
          req.tenantSlug = tenant.slug;
          return next();
        }
      } catch (error) {
        console.error('Tenant ID lookup failed:', error);
      }
    }
    
    if (tenantSlugHeader) {
      try {
        const tenant = await prisma.tenant.findUnique({
          where: { slug: tenantSlugHeader },
        });
        
        if (tenant) {
          req.tenantId = tenant.id;
          req.tenantSlug = tenant.slug;
          return next();
        }
      } catch (error) {
        console.error('Tenant slug lookup failed:', error);
      }
    }
    
    // Strategy 3: JWT token payload
    // This will be handled by the auth middleware after authentication
    
    // For public routes that don't require tenant context
    if (isPublicRoute(req.path)) {
      return next();
    }
    
    // If tenant not found and route requires tenant context
    return res.status(400).json({
      success: false,
      message: 'Tenant not found. Please provide a valid tenant identifier.',
    });
  } catch (error) {
    console.error('Tenant resolver error:', error);
    return next(error);
  }
};

/**
 * Check if a route is public (doesn't require tenant context)
 */
const isPublicRoute = (path: string): boolean => {
  const publicRoutes = [
    '/api/health',
    '/api/auth/register-tenant', // For tenant registration
    '/api/auth/login', // Login endpoint (tenant will be resolved from credentials)
  ];
  
  return publicRoutes.some(route => path.startsWith(route));
}; 