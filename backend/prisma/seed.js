require('dotenv').config();
const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const ROLES = ['ESTUDIANTE', 'ENCARGADO', 'ADMIN'];
const CATEGORIAS = ['Aula', 'Laboratorio', 'Auditorio', 'Sala de reuniones', 'Cancha deportiva'];

const ESPACIOS = [
  { nombre: 'Aula 101', categoria: 'Aula', capacidad: 40, ubicacion: 'Pabellón A, piso 1', descripcion: 'Aula con proyector y pizarra acrílica' },
  { nombre: 'Laboratorio de Cómputo 1', categoria: 'Laboratorio', capacidad: 30, ubicacion: 'Pabellón B, piso 2', descripcion: '30 computadoras con software de desarrollo' },
  { nombre: 'Auditorio Principal', categoria: 'Auditorio', capacidad: 200, ubicacion: 'Edificio central', descripcion: 'Escenario, sonido y proyector' },
  { nombre: 'Sala de Reuniones 3', categoria: 'Sala de reuniones', capacidad: 12, ubicacion: 'Pabellón C, piso 3', descripcion: 'Mesa de reuniones y pantalla' },
  { nombre: 'Cancha Multiusos', categoria: 'Cancha deportiva', capacidad: 30, ubicacion: 'Zona deportiva', descripcion: 'Fútbol, vóley y básquet' },
];

async function upsertUsuario({ nombre, correo, passwordPlano, rolId }) {
  const password = await bcrypt.hash(passwordPlano, 10);
  return prisma.usuario.upsert({
    where: { correo },
    update: {}, // no se cambia la contraseña de un usuario ya existente
    create: { nombre, correo, password, rolId },
  });
}

async function main() {
  // Roles
  const roles = {};
  for (const nombre of ROLES) {
    roles[nombre] = await prisma.rol.upsert({ where: { nombre }, update: {}, create: { nombre } });
  }

  // Admin
  const adminCorreo = process.env.SEED_ADMIN_EMAIL;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (!adminCorreo || !adminPassword) {
    throw new Error('Faltan SEED_ADMIN_EMAIL o SEED_ADMIN_PASSWORD en el .env');
  }
  await upsertUsuario({ nombre: 'Administrador', correo: adminCorreo, passwordPlano: adminPassword, rolId: roles.ADMIN.id });

  // Usuarios de demostración
  const demoPassword = process.env.SEED_DEMO_PASSWORD || adminPassword;
  const encargado = await upsertUsuario({
    nombre: 'Encargado Demo',
    correo: 'encargado@campus.test',
    passwordPlano: demoPassword,
    rolId: roles.ENCARGADO.id,
  });
  await upsertUsuario({
    nombre: 'Estudiante Demo',
    correo: 'estudiante@campus.test',
    passwordPlano: demoPassword,
    rolId: roles.ESTUDIANTE.id,
  });

  // Categorías
  const categorias = {};
  for (const nombre of CATEGORIAS) {
    categorias[nombre] = await prisma.categoriaEspacio.upsert({ where: { nombre }, update: {}, create: { nombre } });
  }

  // Espacios (nombre no es único en el esquema: se busca por nombre y se crea solo si no existe)
  for (const { categoria, ...datos } of ESPACIOS) {
    const existente = await prisma.espacio.findFirst({ where: { nombre: datos.nombre } });
    if (!existente) {
      await prisma.espacio.create({
        data: { ...datos, categoriaId: categorias[categoria].id, encargadoId: encargado.id },
      });
    }
  }

  console.log('Seed completado:');
  console.log(`  - Roles: ${ROLES.join(', ')}`);
  console.log(`  - Admin: ${adminCorreo}`);
  console.log('  - Demo: encargado@campus.test, estudiante@campus.test');
  console.log(`  - Categorías: ${CATEGORIAS.length}, espacios de ejemplo: ${ESPACIOS.length}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
