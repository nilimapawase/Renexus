import { Router } from 'express';

const router = Router();

router.get('/status', async (req, res) => {
  res.json({ models: [], status: 'ready' });
});

export default router; 