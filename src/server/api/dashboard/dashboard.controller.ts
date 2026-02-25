import { Response } from 'express';
import { prisma } from '../../utils/prisma.js';
import { AuthenticatedRequest } from '../../middleware/auth.middleware.js';
import { sendNotification } from '../../services/notification.service.js';

export const getDashboardMetrics = async (req: AuthenticatedRequest, res: Response) => {
    const empresaId = req.user?.empresaId;

    try {
        const totalEntregas = await prisma.entrega.count({
            where: { empresaId },
        });

        const entregasConcluidas = await prisma.entrega.findMany({
            where: { empresaId, status: 'finalizada' },
        });

        const totalKmRodado = entregasConcluidas.reduce((acc, entrega) => {
            return acc + ((entrega.km_final || 0) - (entrega.km_inicial || 0));
        }, 0);

        const totalGasto = entregasConcluidas.reduce((acc, entrega) => {
            return acc + (entrega.gasto_combustivel || 0) + (entrega.gasto_pedagio || 0) + (entrega.custo_viagem || 0);
        }, 0);

        const rankingMotoristas = await prisma.entrega.groupBy({
            by: ['motoristaId'],
            where: { empresaId, status: 'finalizada' },
            _count: {
                id: true,
            },
            orderBy: {
                _count: {
                    id: 'desc',
                },
            },
            take: 5,
        });

        // Buscar nomes dos motoristas
        const motoristaIds = rankingMotoristas.map(r => r.motoristaId);
        const motoristas = await prisma.usuario.findMany({
            where: { id: { in: motoristaIds } },
            select: { id: true, nome: true },
        });

        const rankingComNomes = rankingMotoristas.map(r => {
            const motorista = motoristas.find(m => m.id === r.motoristaId);
            return {
                motorista: motorista?.nome || 'Desconhecido',
                entregas: r._count.id,
            };
        });

        res.json({
            totalEntregas,
            totalKmRodado: parseFloat(totalKmRodado.toFixed(2)),
            totalGasto: parseFloat(totalGasto.toFixed(2)),
            rankingMotoristas: rankingComNomes,
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao buscar métricas do dashboard.' });
    }
};

import { sendWhatsappMessage } from '../../services/whatsapp.service.js';

export const createEntrega = async (req: AuthenticatedRequest, res: Response) => {
    const { nota_fiscal, cliente, endereco, motoristaId, veiculoId } = req.body;
    const empresaId = req.user?.empresaId;

    try {
        const motorista = await prisma.usuario.findUnique({ where: { id: motoristaId } });
        if (!motorista) {
            return res.status(404).json({ error: 'Motorista não encontrado.' });
        }

        const entrega = await prisma.entrega.create({
            data: {
                nota_fiscal,
                cliente,
                endereco,
                empresaId: empresaId!,
                motoristaId,
                veiculoId,
            },
        });

        // 1. Enviar notificação push
        const subscriptions = await prisma.pushSubscription.findMany({
            where: { userId: motoristaId },
        });
        const pushPayload = JSON.stringify({
            title: 'Nova Entrega Atribuída',
            body: `Você tem uma nova entrega para ${cliente}.`,
            url: '/motorista'
        });
        for (const sub of subscriptions) {
            try {
                await sendNotification(sub, pushPayload);
            } catch (error) {
                console.error('Erro ao enviar notificação push:', error);
                await prisma.pushSubscription.delete({ where: { id: sub.id } });
            }
        }

        // 2. Enviar mensagem de WhatsApp
        if (motorista.whatsapp) {
            const whatsappMessage = `Nova rota de entrega disponível. Entre no app para mais detalhes.`;
            try {
                await sendWhatsappMessage(motorista.whatsapp, whatsappMessage);
            } catch (error) {
                console.error('Erro ao enviar mensagem de WhatsApp:', error);
            }
        }

        res.status(201).json(entrega);
    } catch (error) {
        console.error('Erro ao criar entrega:', error);
        res.status(500).json({ error: 'Erro ao criar entrega.' });
    }
};
