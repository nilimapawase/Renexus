import { Router } from 'express';

const router = Router();

router.post('/predict', async (req, res) => {
  res.json({ risk: 'medium', confidence: 0.75 });
});

export default router; 