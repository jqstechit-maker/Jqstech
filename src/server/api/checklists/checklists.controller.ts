import { Response } from 'express';
import { prisma } from '../../utils/prisma.js';
import { AuthenticatedRequest } from '../../middleware/auth.middleware.js';

export const getChecklists = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const checklists = await prisma.checklist.findMany({
            where: {
                entrega: {
                    empresaId: req.user?.empresaId
                }
            },
            include: {
                entrega: {
                    include: {
                        motorista: true,
                        veiculo: true
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
        res.json(checklists);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao buscar checklists.' });
    }
};
