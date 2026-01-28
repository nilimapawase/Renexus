import 'express';
import { User } from '@prisma/client';

declare namespace Express {
  interface Request {
    user?: User;
    tenantId?: string;
    tenantSlug?: string;
    permissions?: string[];
    body: any;
    params: any;
    query: any;
    headers: any;
    hostname: string;
    path: string;
  }
}

declare module 'express' {
  export interface Request {
    user?: User;
    tenantId?: string;
    tenantSlug?: string;
    permissions?: string[];
    body: any;
    params: any;
    query: any;
    headers: any;
    hostname: string;
    path: string;
  }
  
  export interface Response {
    status(code: number): Response;
    json(body: any): Response;
    redirect(url: string): void;
  }
  
  export interface NextFunction {
    (error?: any): void;
  }
} 