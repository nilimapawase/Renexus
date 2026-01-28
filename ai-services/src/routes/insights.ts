import { Router } from 'express';

const router = Router();

router.get('/generate', async (req, res) => {
  res.json({ insights: ['Insight 1'], recommendations: ['Rec 1'] });
});

export default router; 