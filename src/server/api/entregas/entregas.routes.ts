import { Router } from 'express';
import { getRelatorioEntregas as getEntregas } from './entregas.controller.js';
import { protect as authMiddleware, isAdmin as adminMiddleware } from '../../middleware/auth.middleware.js';

const router = Router();

router.get('/', authMiddleware, adminMiddleware, getEntregas);

export default router;
