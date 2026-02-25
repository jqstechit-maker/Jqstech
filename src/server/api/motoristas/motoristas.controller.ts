import { Response } from 'express';
import { prisma } from '../../utils/prisma.js';
import { AuthenticatedRequest } from '../../middleware/auth.middleware.js';
import bcrypt from 'bcryptjs';

// GET /api/motoristas
export const getAllMotoristas = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const motoristas = await prisma.usuario.findMany({
            where: {
                empresaId: req.user?.empresaId,
                role: 'motorista',
            },
            select: { // Selecionar campos para não expor a senha
                id: true,
                nome: true,
                email: true,
                whatsapp: true,
                role: true,
                createdAt: true,
            }
        });
        res.json(motoristas);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao buscar motoristas.' });
    }
};

// POST /api/motoristas
export const createMotorista = async (req: AuthenticatedRequest, res: Response) => {
    const { nome, email, senha, whatsapp } = req.body;
    const empresaId = req.user?.empresaId;

    if (!nome || !email || !senha) {
        return res.status(400).json({ error: 'Nome, email e senha são obrigatórios.' });
    }

    try {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(senha, salt);

        const novoMotorista = await prisma.usuario.create({
            data: {
                nome,
                email,
                senha: hashedPassword,
                whatsapp,
                role: 'motorista',
                empresaId: empresaId!,
            },
            select: { id: true, nome: true, email: true, role: true }
        });
        res.status(201).json(novoMotorista);
    } catch (error: any) {
        if (error.code === 'P2002') {
            return res.status(409).json({ error: 'Email já cadastrado para outro motorista.' });
        }
        console.error(error);
        res.status(500).json({ error: 'Erro ao criar motorista.' });
    }
};

// PUT /api/motoristas/:id
export const updateMotorista = async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const { nome, email, senha, whatsapp } = req.body;

    try {
        let dataToUpdate: { nome?: string; email?: string; senha?: string; whatsapp?: string } = { nome, email, whatsapp };

        if (senha) {
            const salt = await bcrypt.genSalt(10);
            dataToUpdate.senha = await bcrypt.hash(senha, salt);
        }

        const motoristaAtualizado = await prisma.usuario.update({
            where: {
                id,
                empresaId: req.user?.empresaId, // Garante que só pode atualizar motorista da própria empresa
            },
            data: dataToUpdate,
            select: { id: true, nome: true, email: true, role: true }
        });

        res.json(motoristaAtualizado);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao atualizar motorista.' });
    }
};

// DELETE /api/motoristas/:id
export const deleteMotorista = async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;

    try {
        // Verificar se o motorista tem entregas em andamento ou finalizadas
        const entregasAtivas = await prisma.entrega.findMany({
            where: {
                motoristaId: id,
                status: { in: ['em_andamento', 'finalizada'] }
            }
        });

        if (entregasAtivas.length > 0) {
            return res.status(409).json({ 
                error: 'Não é possível excluir. O motorista está associado a entregas em andamento ou finalizadas.' 
            });
        }

        // Usar transação para desassociar e depois deletar
        await prisma.$transaction(async (tx) => {
            // 1. Desassociar de entregas não iniciadas
            await tx.entrega.updateMany({
                where: { motoristaId: id, status: 'nao_iniciada' },
                data: { motoristaId: null }
            });

            // 2. Deletar o usuário motorista
            await tx.usuario.delete({
                where: {
                    id,
                    empresaId: req.user?.empresaId,
                },
            });
        });

        res.status(204).send();
    } catch (error: any) {
        console.error("Erro detalhado ao deletar motorista:", error);
        if (error.code === 'P2025') { // Registro não encontrado para deletar
             return res.status(404).json({ error: 'Motorista não encontrado.' });
        }
        res.status(500).json({ error: 'Erro ao deletar motorista.' });
    }
};
