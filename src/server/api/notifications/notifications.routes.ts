import { Router } from 'express';
import { getVapidKey, subscribe } from './notifications.controller.js';
import { protect as authMiddleware } from '../../middleware/auth.middleware.js';

const router = Router();

router.get('/vapid-key', authMiddleware, getVapidKey);
router.post('/subscribe', authMiddleware, subscribe);

export default router;
