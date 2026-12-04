// Uso: con el servidor corriendo, `node scripts/probar-auth.js` (desde backend/)
// Al final borra los usuarios de prueba que creó (prueba.<número> y bloqueo.<número>).
require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const BASE = `http://localhost:${process.env.PORT || 3000}/api`;
const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD;

const sufijo = Date.now();
const estudiante = { nombre: 'Estudiante Prueba', correo: `prueba.${sufijo}@campus.edu`, password: 'Clave12345' };
const bloqueo = { nombre: 'Bloqueo Prueba', correo: `bloqueo.${sufijo}@campus.edu`, password: 'Clave12345' };

const resultados = [];

async function api(method, ruta, body, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(BASE + ruta, { method, headers, body: body ? JSON.stringify(body) : undefined });
  let data = null;
  try { data = await res.json(); } catch { /* sin cuerpo JSON */ }
  return { status: res.status, data };
}

async function prueba(nombre, fn) {
  try {
    const detalle = await fn();
    resultados.push({ nombre, ok: true });
    console.log(`  PASÓ   ${nombre}${detalle ? ` (${detalle})` : ''}`);
  } catch (e) {
    resultados.push({ nombre, ok: false });
    console.log(`  FALLÓ  ${nombre} -> ${e.message}`);
  }
}

function esperar(res, status) {
  if (res.status !== status) {
    throw new Error(`esperaba ${status}, recibió ${res.status} ${JSON.stringify(res.data)}`);
  }
}

async function main() {
  console.log(`Probando contra ${BASE}\n`);

  try {
    await fetch(`${BASE}/health`, { signal: AbortSignal.timeout(3000) });
  } catch {
    console.error(`No se pudo conectar con ${BASE}.`);
    console.error('¿Está el servidor corriendo? Ábrelo en otra terminal con "npm run dev" y vuelve a ejecutar este script.');
    process.exit(1);
  }

  let token;

  await prueba('Registro correcto -> 201 sin password', async () => {
    const r = await api('POST', '/auth/register', estudiante);
    esperar(r, 201);
    if ('password' in r.data) throw new Error('la respuesta incluye password');
    if (r.data.rol?.nombre !== 'ESTUDIANTE') throw new Error('el rol no es ESTUDIANTE');
  });

  await prueba('Registro con correo repetido -> 409', async () => {
    esperar(await api('POST', '/auth/register', estudiante), 409);
  });

  await prueba('Registro con contraseña corta -> 400', async () => {
    esperar(await api('POST', '/auth/register', { ...estudiante, correo: `corta.${sufijo}@campus.edu`, password: '123' }), 400);
  });

  await prueba('Login correcto -> 200 con token', async () => {
    const r = await api('POST', '/auth/login', { correo: estudiante.correo, password: estudiante.password });
    esperar(r, 200);
    if (!r.data.token) throw new Error('no devolvió token');
    if ('password' in r.data.usuario) throw new Error('la respuesta incluye password');
    token = r.data.token;
  });

  await prueba('Login con contraseña mala -> 401', async () => {
    esperar(await api('POST', '/auth/login', { correo: estudiante.correo, password: 'incorrecta' }), 401);
  });

  await prueba('5 logins fallidos -> 401 y el siguiente -> 429', async () => {
    esperar(await api('POST', '/auth/register', bloqueo), 201);
    for (let i = 1; i <= 5; i++) {
      const r = await api('POST', '/auth/login', { correo: bloqueo.correo, password: 'incorrecta' });
      if (r.status !== 401) throw new Error(`intento ${i}: esperaba 401, recibió ${r.status}`);
    }
    // Incluso con la contraseña correcta debe seguir bloqueado
    const r = await api('POST', '/auth/login', { correo: bloqueo.correo, password: bloqueo.password });
    esperar(r, 429);
    return r.data.error;
  });

  await prueba('GET /auth/me con token válido -> 200', async () => {
    const r = await api('GET', '/auth/me', null, token);
    esperar(r, 200);
    if (r.data.correo !== estudiante.correo) throw new Error('devolvió otro usuario');
  });

  await prueba('GET /auth/me sin token -> 401', async () => {
    esperar(await api('GET', '/auth/me'), 401);
  });

  await prueba('GET /auth/me con token inválido -> 401', async () => {
    esperar(await api('GET', '/auth/me', null, 'token.falso.123'), 401);
  });

  await prueba('Login del ADMIN del seed -> 200 con rol ADMIN', async () => {
    const r = await api('POST', '/auth/login', { correo: ADMIN_EMAIL, password: ADMIN_PASSWORD });
    esperar(r, 200);
    if (r.data.usuario.rol?.nombre !== 'ADMIN') throw new Error('el rol no es ADMIN');
  });

  await prueba('Ruta inexistente -> 404 { error }', async () => {
    const r = await api('GET', '/no-existe');
    esperar(r, 404);
    if (!r.data?.error) throw new Error('falta el campo error');
  });

  const pasaron = resultados.filter((r) => r.ok).length;
  console.log(`\n${pasaron}/${resultados.length} pruebas pasaron`);
  return pasaron === resultados.length;
}

// Borra solo los correos exactos creados en esta corrida (nunca el ADMIN ni los usuarios demo).
async function limpiar() {
  const correos = [estudiante.correo, bloqueo.correo, `corta.${sufijo}@campus.edu`];
  const usuarios = await prisma.usuario.findMany({ where: { correo: { in: correos } }, select: { id: true } });
  const ids = usuarios.map((u) => u.id);
  await prisma.notificacion.deleteMany({ where: { usuarioId: { in: ids } } });
  await prisma.reserva.deleteMany({ where: { usuarioId: { in: ids } } });
  const { count } = await prisma.usuario.deleteMany({ where: { id: { in: ids } } });
  console.log(`\nLimpieza: ${count} usuario(s) de prueba eliminados.`);
}

main()
  .then(async (todoOk) => {
    await limpiar();
    process.exitCode = todoOk ? 0 : 1;
  })
  .catch(async (e) => {
    console.error('Error ejecutando las pruebas:', e.message);
    await limpiar().catch((err) => console.error('Error en la limpieza:', err.message));
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
