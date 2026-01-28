import { Router } from 'express';

const router = Router();

router.post('/suggest', async (req, res) => {
  res.json({ suggestions: ['Task suggestion 1', 'Task suggestion 2'] });
});

export default router; 