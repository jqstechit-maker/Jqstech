import { Response } from 'express';
import { prisma } from '../../utils/prisma.js';
import { AuthenticatedRequest } from '../../middleware/auth.middleware.js';

import { broadcastLocation } from '../../websocket.js';

// GET /api/motorista/entregas
export const getMinhasEntregas = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const entregas = await prisma.entrega.findMany({
            where: {
                motoristaId: req.user?.id,
                status: { not: 'finalizada' }
            },
            orderBy: { createdAt: 'asc' },
        });
        res.json(entregas);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao buscar entregas.' });
    }
};

// POST /api/motorista/entregas/:id/iniciar
export const iniciarEntrega = async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const { km_inicial, ...checklist } = req.body;
    try {
        await prisma.entrega.update({
            where: { id, motoristaId: req.user?.id },
            data: {
                status: 'em_andamento',
                km_inicial,
                checklist: {
                    create: checklist,
                },
            },
        });
        res.status(200).json({ message: 'Entrega iniciada com sucesso.' });
    } catch (error) {
        res.status(500).json({ error: 'Erro ao iniciar entrega.' });
    }
};

// POST /api/motorista/entregas/:id/finalizar
export const finalizarEntrega = async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const { km_final, gasto_combustivel, gasto_pedagio, custo_viagem, foto_url, assinatura } = req.body;
    try {
        await prisma.entrega.update({
            where: { id, motoristaId: req.user?.id },
            data: {
                status: 'finalizada',
                km_final,
                gasto_combustivel,
                gasto_pedagio,
                custo_viagem,
                foto_url,
                assinatura,
                data_entrega: new Date(),
            },
        });
        res.status(200).json({ message: 'Entrega finalizada com sucesso.' });
    } catch (error) {
        res.status(500).json({ error: 'Erro ao finalizar entrega.' });
    }
};

// POST /api/motorista/entregas/:id/localizacao
export const atualizarLocalizacao = async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const { latitude, longitude } = req.body;

    try {
        const entrega = await prisma.entrega.update({
            where: { id, motoristaId: req.user?.id },
            data: {
                latitude,
                longitude,
            },
            include: {
                veiculo: true,
                motorista: true,
            }
        });

        broadcastLocation({
            entregaId: entrega.id,
            motorista: entrega.motorista.nome,
            veiculo: entrega.veiculo.placa,
            latitude: entrega.latitude,
            longitude: entrega.longitude,
        });

        res.status(200).json({ message: 'Localização atualizada com sucesso.' });
    } catch (error) {
        console.error('Erro ao atualizar localização:', error);
        res.status(500).json({ error: 'Erro ao atualizar localização.' });
    }
};
