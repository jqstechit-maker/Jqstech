import { Request, Response } from 'express';
import { prisma } from '../../utils/prisma.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export const register = async (req: Request, res: Response) => {
  const { nomeEmpresa, nomeAdmin, email, senha } = req.body;

  if (!nomeEmpresa || !nomeAdmin || !email || !senha) {
    return res.status(400).json({ error: 'Todos os campos são obrigatórios' });
  }

  try {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(senha, salt);

    // Usando transação para garantir a criação de ambos ou nenhum
    const result = await prisma.$transaction(async (tx) => {
      // Primeiro, criar um plano 'Free' se não existir
      const freePlan = await tx.plano.upsert({
        where: { nome: 'Free' },
        update: {},
        create: {
          nome: 'Free',
          preco: 0,
        },
      });

      const empresa = await tx.empresa.create({
        data: {
          nome: nomeEmpresa,
          planoId: freePlan.id,
          status: 'trial',
          limite_veiculos: 1,
          data_expiracao_trial: new Date(new Date().setDate(new Date().getDate() + 15)), // 15 dias de trial
        },
      });

      const admin = await tx.usuario.create({
        data: {
          nome: nomeAdmin,
          email,
          senha: hashedPassword,
          role: 'admin',
          empresaId: empresa.id,
        },
      });

      return { empresa, admin };
    });

    res.status(201).json({ message: 'Empresa e admin criados com sucesso!', data: result });

  } catch (error: any) {
    if (error.code === 'P2002') {
        return res.status(409).json({ error: 'Email já cadastrado.' });
    }
    console.error(error);
    res.status(500).json({ error: 'Erro ao registrar empresa.' });
  }
};

export const login = async (req: Request, res: Response) => {
    const { email, senha } = req.body;
    console.log(`Tentativa de login para: ${email}`);

    if (!email || !senha) {
        console.log('Login falhou: Email ou senha ausentes');
        return res.status(400).json({ error: 'Email e senha são obrigatórios' });
    }

    try {
        const usuario = await prisma.usuario.findUnique({
            where: { email },
            include: { empresa: true },
        });

        if (!usuario) {
            console.log(`Login falhou: Usuário não encontrado para o email ${email}`);
            return res.status(401).json({ error: 'Credenciais inválidas' });
        }


        console.log(`Usuário encontrado: ${usuario.nome}. Verificando senha...`);
        const senhaValida = await bcrypt.compare(senha, usuario.senha);

        if (!senhaValida) {
            console.log(`Login falhou: Senha incorreta para o usuário ${email}`);
            return res.status(401).json({ error: 'Credenciais inválidas' });
        }

        console.log(`Login bem-sucedido para ${email}. Gerando token...`);
        const token = jwt.sign(
            {
                id: usuario.id,
                empresaId: usuario.empresaId,
                role: usuario.role,
            },
            process.env.JWT_SECRET || 'supersecretkey',
            { expiresIn: '1h' }
        );

        // Não retornar a senha
        const { senha: _, ...userData } = usuario;

        res.json({ token, usuario: userData });

    } catch (error: any) {
        console.error('Erro no processo de login:', error);
        res.status(500).json({ error: 'Erro ao fazer login.' });
    }
};
