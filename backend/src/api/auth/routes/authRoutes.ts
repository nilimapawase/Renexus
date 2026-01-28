import express from 'express';
import { login, signup, getMe } from '../controllers/authController';
import { validateToken } from '../../../middlewares/auth/validateToken';

const router = express.Router();

// Public routes
router.post('/signup', signup);
router.post('/login', login);

// Protected routes
router.get('/me', validateToken, getMe);

export default router; 