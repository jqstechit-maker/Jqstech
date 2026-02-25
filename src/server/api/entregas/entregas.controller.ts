import { Response } from 'express';
import { prisma } from '../../utils/prisma.js';
import { AuthenticatedRequest } from '../../middleware/auth.middleware.js';

// GET /api/entregas/relatorio
export const getRelatorioEntregas = async (req: AuthenticatedRequest, res: Response) => {
    const { dataInicio, dataFim } = req.query;
    const empresaId = req.user?.empresaId;

    try {
        const where: any = {
            empresaId,
            status: 'finalizada', // Apenas entregas finalizadas para relatórios
        };

        if (dataInicio && dataFim) {
            where.data_entrega = {
                gte: new Date(dataInicio as string),
                lte: new Date(dataFim as string),
            };
        }

        const entregas = await prisma.entrega.findMany({
            where,
            include: {
                motorista: { select: { nome: true } },
                veiculo: { select: { placa: true, modelo: true } },
            },
            orderBy: {
                data_entrega: 'desc',
            },
        });

        res.json(entregas);
    } catch (error) {
        console.error('Erro ao buscar entregas para relatório:', error);
        res.status(500).json({ error: 'Erro ao buscar entregas.' });
    }
};
