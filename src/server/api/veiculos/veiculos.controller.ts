import { Response } from 'express';
import { prisma } from '../../utils/prisma.js';
import { AuthenticatedRequest } from '../../middleware/auth.middleware.js';

// GET /api/veiculos
export const getAllVeiculos = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const veiculos = await prisma.veiculo.findMany({
            where: { empresaId: req.user?.empresaId },
        });
        res.json(veiculos);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao buscar veículos.' });
    }
};

// POST /api/veiculos
export const createVeiculo = async (req: AuthenticatedRequest, res: Response) => {
    const { marca, modelo, placa, ano } = req.body;
    try {
        const novoVeiculo = await prisma.veiculo.create({
            data: {
                marca,
                modelo,
                placa,
                ano: parseInt(ano, 10),
                empresaId: req.user?.empresaId!,
            },
        });
        res.status(201).json(novoVeiculo);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao criar veículo.' });
    }
};

// PUT /api/veiculos/:id
export const updateVeiculo = async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const { marca, modelo, placa, ano } = req.body;
    try {
        const veiculoAtualizado = await prisma.veiculo.update({
            where: { id, empresaId: req.user?.empresaId },
            data: { marca, modelo, placa, ano: parseInt(ano, 10) },
        });
        res.json(veiculoAtualizado);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao atualizar veículo.' });
    }
};

// DELETE /api/veiculos/:id
export const deleteVeiculo = async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    try {
        const entregasAssociadas = await prisma.entrega.count({
            where: { veiculoId: id },
        });

        if (entregasAssociadas > 0) {
            return res.status(409).json({ error: 'Não é possível excluir. O veículo está associado a uma ou mais entregas.' });
        }

        await prisma.veiculo.delete({
            where: { id, empresaId: req.user?.empresaId },
        });
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: 'Erro ao deletar veículo.' });
    }
};
