require('dotenv').config();
const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const ROLES = ['ESTUDIANTE', 'ENCARGADO', 'ADMIN'];

async function main() {
  for (const nombre of ROLES) {
    await prisma.rol.upsert({
      where: { nombre },
      update: {},
      create: { nombre },
    });
  }

  const correo = process.env.SEED_ADMIN_EMAIL;
  const passwordPlano = process.env.SEED_ADMIN_PASSWORD;
  if (!correo || !passwordPlano) {
    throw new Error('Faltan SEED_ADMIN_EMAIL o SEED_ADMIN_PASSWORD en el .env');
  }

  const rolAdmin = await prisma.rol.findUnique({ where: { nombre: 'ADMIN' } });
  const password = await bcrypt.hash(passwordPlano, 10);

  await prisma.usuario.upsert({
    where: { correo },
    update: {},
    create: {
      nombre: 'Administrador',
      correo,
      password,
      rolId: rolAdmin.id,
    },
  });

  console.log(`Seed completado: roles ${ROLES.join(', ')} y admin ${correo}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
