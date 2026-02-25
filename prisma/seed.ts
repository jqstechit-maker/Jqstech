import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Iniciando o processo de seeding...');

  const email = 'admin@admin.com';
  const nomeAdmin = 'Administrador';
  const senha = 'admin@2026';
  const nomeEmpresa = 'Admin Company';

  // 1. Criptografar a senha
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(senha, salt);
  console.log('Senha criptografada.');

  // 2. Verificar se o usuário já existe
  const adminExistente = await prisma.usuario.findUnique({
    where: { email },
  });

  if (adminExistente) {
    console.log(`Usuário ${email} já existe. Encerrando o seed.`);
    return;
  }

  // 3. Garantir que o plano 'Free' exista
  const freePlan = await prisma.plano.upsert({
    where: { nome: 'Free' },
    update: {},
    create: {
      nome: 'Free',
      preco: 0,
    },
  });
  console.log(`Plano '${freePlan.nome}' garantido.`);

  // 4. Criar a empresa e o usuário admin em uma transação
  await prisma.$transaction(async (tx) => {
    const empresa = await tx.empresa.create({
      data: {
        nome: nomeEmpresa,
        planoId: freePlan.id,
        status: 'ativo',
      },
    });
    console.log(`Empresa '${empresa.nome}' criada com ID: ${empresa.id}`);

    const admin = await tx.usuario.create({
      data: {
        nome: nomeAdmin,
        email: email,
        senha: hashedPassword,
        role: 'admin',
        empresaId: empresa.id,
      },
    });
    console.log(`Usuário administrador '${admin.nome}' criado com email: ${admin.email}`);
  });

  console.log('Seeding concluído com sucesso!');
}

main()
  .catch((e) => {
    console.error('Ocorreu um erro durante o seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
