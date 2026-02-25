import { Router } from 'express';
import { getAllMotoristas, createMotorista, updateMotorista, deleteMotorista } from './motoristas.controller.js';
import { protect, isAdmin } from '../../middleware/auth.middleware.js';

const router = Router();

// Todas as rotas de motoristas são protegidas e requerem perfil de admin
router.use(protect, isAdmin);

router.route('/')
    .get(getAllMotoristas)
    .post(createMotorista);

router.route('/:id')
    .put(updateMotorista)
    .delete(deleteMotorista);

export default router;
