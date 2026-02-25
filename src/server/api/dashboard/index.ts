import { Router } from 'express';
import { getDashboardMetrics } from './dashboard.controller.js';
import { protect, isAdmin } from '../../middleware/auth.middleware.js';

const router = Router();

router.use(protect, isAdmin);

router.get('/', getDashboardMetrics);

export default router;
