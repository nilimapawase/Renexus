import express from 'express';
import {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
  validateProject,
} from '../controllers/projectController';
import { authenticate, hasRole } from '../middleware/authMiddleware';

const router = express.Router();

// Apply authentication middleware to all routes
router.use(authenticate);

// Project routes
router.post('/', validateProject, createProject);
router.get('/', getProjects);
router.get('/:id', getProjectById);
router.put('/:id', validateProject, updateProject);
router.delete('/:id', deleteProject);

// Team management routes
router.post('/:projectId/members', addMember);
router.delete('/:projectId/members', removeMember);

export default router; 