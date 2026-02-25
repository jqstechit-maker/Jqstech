import { Response } from 'express';
import { prisma } from '../../utils/prisma.js';
import { AuthenticatedRequest } from '../../middleware/auth.middleware.js';
import { getPublicKey } from '../../services/notification.service.js';

// GET /api/notifications/vapid-key
export const getVapidKey = (req: AuthenticatedRequest, res: Response) => {
    res.json({ publicKey: getPublicKey() });
};

// POST /api/notifications/subscribe
export const subscribe = async (req: AuthenticatedRequest, res: Response) => {
    const subscription = req.body;
    try {
        await prisma.pushSubscription.create({
            data: {
                endpoint: subscription.endpoint,
                p256dh: subscription.keys.p256dh,
                auth: subscription.keys.auth,
                userId: req.user!.id,
            },
        });
        res.status(201).json({ message: 'Inscrição salva com sucesso.' });
    } catch (error) {
        console.error('Erro ao salvar inscrição:', error);
        res.status(500).json({ error: 'Erro ao salvar inscrição.' });
    }
};
