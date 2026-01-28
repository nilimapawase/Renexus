import { Router } from 'express';

const router = Router();

router.post('/analyze', async (req, res) => {
  res.json({ summary: 'Meeting analyzed', actionItems: [] });
});

export default router; 