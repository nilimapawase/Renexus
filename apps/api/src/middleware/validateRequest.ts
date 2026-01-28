import { Request, Response, NextFunction } from 'express';
// @ts-ignore
import { validationResult } from 'express-validator';
import { ApiError } from './errorHandler';

/**
 * Middleware to validate request using express-validator
 */
export const validateRequest = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map((error: { msg: string }) => error.msg);
    const message = errorMessages.join(', ');
    
    return next(new ApiError(message, 400));
  }
  
  next();
}; 