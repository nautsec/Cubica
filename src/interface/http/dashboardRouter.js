import { Router } from 'express';
import { requireAuth } from './middleware/authMiddleware.js';
import { index } from './DashboardController.js';

const router = Router();

router.get('/dashboard', requireAuth, index);

export default router;
