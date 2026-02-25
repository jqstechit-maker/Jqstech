import { Router } from 'express';
import { getAllVeiculos, createVeiculo, updateVeiculo, deleteVeiculo } from './veiculos.controller.js';
import { protect, isAdmin } from '../../middleware/auth.middleware.js';

const router = Router();

router.use(protect, isAdmin);

router.route('/')
    .get(getAllVeiculos)
    .post(createVeiculo);

router.route('/:id')
    .put(updateVeiculo)
    .delete(deleteVeiculo);

export default router;
