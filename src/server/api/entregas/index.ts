import { Router } from 'express';
import entregasRoutes from './entregas.routes.js';

const router = Router();

router.use('/', entregasRoutes);

export default router;
