import { Router } from 'express';
import { getMinhasEntregas, iniciarEntrega, finalizarEntrega, atualizarLocalizacao } from './motorista.controller.js';
import { protect } from '../../middleware/auth.middleware.js';

const router = Router();

// Rotas para o motorista logado
router.use(protect);

router.get('/entregas', getMinhasEntregas);
router.post('/entregas/:id/iniciar', iniciarEntrega);
router.post('/entregas/:id/finalizar', finalizarEntrega);
router.post('/entregas/:id/localizacao', atualizarLocalizacao);

export default router;
