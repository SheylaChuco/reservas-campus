// Uso: con el servidor corriendo (npm run dev en otra terminal), desde backend/:
//   node scripts/probar-reservas.js
// Crea un espacio y un estudiante temporales y al final borra todo lo que creó.
require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const BASE = `http://localhost:${process.env.PORT || 3000}/api`;
const DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD || process.env.SEED_ADMIN_PASSWORD;

const sufijo = Date.now();
const creados = { espacioId: null, usuarioId: null };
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

async function login(correo, password) {
  const r = await api('POST', '/auth/login', { correo, password });
  if (r.status !== 200) throw new Error(`No se pudo iniciar sesión como ${correo}: ${r.status} ${JSON.stringify(r.data)}`);
  return r.data;
}

function fechaLima(diasDesdeHoy) {
  const d = new Date(Date.now() + diasDesdeHoy * 24 * 60 * 60 * 1000);
  return d.toLocaleDateString('en-CA', { timeZone: 'America/Lima' });
}

async function limpiar() {
  const { espacioId, usuarioId } = creados;
  const filtroReservas = {
    OR: [
      ...(espacioId ? [{ espacioId }] : []),
      ...(usuarioId ? [{ usuarioId }] : []),
    ],
  };
  if (filtroReservas.OR.length === 0) return;

  const reservas = await prisma.reserva.findMany({ where: filtroReservas, select: { id: true } });
  const ids = reservas.map((r) => r.id);
  const notis = await prisma.notificacion.deleteMany({
    where: { OR: [{ reservaId: { in: ids } }, ...(usuarioId ? [{ usuarioId }] : [])] },
  });
  const res = await prisma.reserva.deleteMany({ where: { id: { in: ids } } });
  if (espacioId) await prisma.espacio.delete({ where: { id: espacioId } });
  if (usuarioId) await prisma.usuario.delete({ where: { id: usuarioId } });
  console.log(
    `\nLimpieza: ${notis.count} notificación(es), ${res.count} reserva(s), ` +
      `${espacioId ? 1 : 0} espacio y ${usuarioId ? 1 : 0} usuario de prueba eliminados.`,
  );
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

  const admin = await login(process.env.SEED_ADMIN_EMAIL, process.env.SEED_ADMIN_PASSWORD);
  const estudiante = await login('estudiante@campus.test', DEMO_PASSWORD);
  const encargado = await login('encargado@campus.test', DEMO_PASSWORD);

  // Espacio de prueba propio (encargado = encargado demo)
  const categoria = await prisma.categoriaEspacio.findFirst({ where: { nombre: 'Aula' } });
  if (!categoria) throw new Error('No existe la categoría "Aula". ¿Corriste el seed?');
  const espacio = await prisma.espacio.create({
    data: {
      nombre: `Espacio Reservas Prueba ${sufijo}`,
      categoriaId: categoria.id,
      encargadoId: encargado.usuario.id,
      capacidad: 20,
      ubicacion: 'Pabellón de pruebas',
    },
  });
  creados.espacioId = espacio.id;

  // Segundo estudiante temporal (para probar cancelar la reserva de otro)
  const otroCorreo = `otro.estudiante.${sufijo}@campus.test`;
  const reg = await api('POST', '/auth/register', { nombre: 'Otro Estudiante', correo: otroCorreo, password: 'Clave12345' });
  if (reg.status !== 201) throw new Error(`No se pudo registrar el estudiante temporal: ${JSON.stringify(reg.data)}`);
  creados.usuarioId = reg.data.id;
  const otro = await login(otroCorreo, 'Clave12345');

  const manana = fechaLima(1);
  const reserva = (horaInicio, horaFin, extra = {}) => ({
    espacioId: espacio.id,
    fecha: manana,
    horaInicio,
    horaFin,
    motivo: 'Prueba automática',
    ...extra,
  });
  const ids = {};

  // ---------- Crear ----------
  await prueba('Estudiante crea reserva 08:00-10:00 -> 201 PENDIENTE', async () => {
    const r = await api('POST', '/reservas', reserva('08:00', '10:00'), estudiante.token);
    esperar(r, 201);
    if (r.data.estado !== 'PENDIENTE') throw new Error(`estado ${r.data.estado}`);
    ids.A = r.data.id;
  });

  await prueba('ENCARGADO intenta crear -> 403', async () => {
    esperar(await api('POST', '/reservas', reserva('18:00', '19:00'), encargado.token), 403);
  });

  await prueba('ADMIN intenta crear -> 403', async () => {
    esperar(await api('POST', '/reservas', reserva('18:00', '19:00'), admin.token), 403);
  });

  await prueba('Hora fin menor que inicio -> 400', async () => {
    esperar(await api('POST', '/reservas', reserva('12:00', '11:00'), estudiante.token), 400);
  });

  // ---------- Duración y horario (config/reservas.js) ----------
  const reglas = [
    ['Duración de 3 horas (08:00-11:00) -> 400', '08:00', '11:00'],
    ['Duración de 15 minutos (08:00-08:15) -> 400', '08:00', '08:15'],
    ['Hora que no es múltiplo de 30 (09:10-10:10) -> 400', '09:10', '10:10'],
    ['Inicio antes de la apertura (06:30-07:30) -> 400', '06:30', '07:30'],
    ['Fin después del cierre (21:00-22:30) -> 400', '21:00', '22:30'],
  ];
  for (const [nombre, inicio, fin] of reglas) {
    await prueba(nombre, async () => {
      const r = await api('POST', '/reservas', reserva(inicio, fin), estudiante.token);
      esperar(r, 400);
      return r.data.error;
    });
  }

  await prueba('Duración de exactamente 2 horas (19:00-21:00) -> 201', async () => {
    esperar(await api('POST', '/reservas', reserva('19:00', '21:00'), estudiante.token), 201);
  });

  await prueba('Fecha pasada -> 400', async () => {
    esperar(await api('POST', '/reservas', reserva('08:00', '09:00', { fecha: fechaLima(-1) }), estudiante.token), 400);
  });

  await prueba('Espacio inexistente -> 404', async () => {
    esperar(await api('POST', '/reservas', reserva('08:00', '09:00', { espacioId: 999999999 }), estudiante.token), 404);
  });

  // ---------- Listados ----------
  await prueba('GET /reservas/mias -> 200 incluye la reserva creada', async () => {
    const r = await api('GET', '/reservas/mias?limit=50', null, estudiante.token);
    esperar(r, 200);
    if (!r.data.data.some((x) => x.id === ids.A)) throw new Error('no aparece la reserva');
    return `total=${r.data.total}`;
  });

  await prueba('GET /reservas/pendientes como ENCARGADO -> 200 incluye la reserva', async () => {
    const r = await api('GET', '/reservas/pendientes?limit=50', null, encargado.token);
    esperar(r, 200);
    if (!r.data.data.some((x) => x.id === ids.A)) throw new Error('no aparece la reserva');
    if (r.data.data.some((x) => x.espacio.encargadoId !== encargado.usuario.id)) {
      throw new Error('aparecen reservas de espacios de otro encargado');
    }
  });

  await prueba('GET /reservas/pendientes como ADMIN -> 200', async () => {
    const r = await api('GET', '/reservas/pendientes?limit=50', null, admin.token);
    esperar(r, 200);
    if (!r.data.data.some((x) => x.id === ids.A)) throw new Error('no aparece la reserva');
  });

  // ---------- Aprobar ----------
  await prueba('ADMIN intenta aprobar -> 403', async () => {
    esperar(await api('PATCH', `/reservas/${ids.A}/aprobar`, null, admin.token), 403);
  });

  await prueba('Encargado aprueba -> 200 APROBADA', async () => {
    const r = await api('PATCH', `/reservas/${ids.A}/aprobar`, null, encargado.token);
    esperar(r, 200);
    if (r.data.estado !== 'APROBADA') throw new Error(`estado ${r.data.estado}`);
    if (r.data.revisadoPorId !== encargado.usuario.id) throw new Error('no guardó revisadoPorId');
  });

  await prueba('Aprobar una reserva que ya no está PENDIENTE -> 409', async () => {
    esperar(await api('PATCH', `/reservas/${ids.A}/aprobar`, null, encargado.token), 409);
  });

  await prueba('Crear reserva 09:00-11:00 que se cruza con la aprobada -> 409', async () => {
    esperar(await api('POST', '/reservas', reserva('09:00', '11:00'), estudiante.token), 409);
  });

  await prueba('Crear reserva 10:00-11:00 pegada al borde -> 201', async () => {
    const r = await api('POST', '/reservas', reserva('10:00', '11:00'), estudiante.token);
    esperar(r, 201);
    ids.borde = r.data.id;
  });

  await prueba('Aprobar dos pendientes que se cruzan (13-15 y 14-16): la segunda -> 409', async () => {
    const d = await api('POST', '/reservas', reserva('13:00', '15:00'), estudiante.token);
    const e = await api('POST', '/reservas', reserva('14:00', '16:00'), estudiante.token);
    esperar(d, 201);
    esperar(e, 201);
    ids.D = d.data.id;
    ids.E = e.data.id;
    esperar(await api('PATCH', `/reservas/${ids.D}/aprobar`, null, encargado.token), 200);
    esperar(await api('PATCH', `/reservas/${ids.E}/aprobar`, null, encargado.token), 409);
  });

  // ---------- Rechazar ----------
  await prueba('Rechazar sin motivo -> 400', async () => {
    esperar(await api('PATCH', `/reservas/${ids.E}/rechazar`, {}, encargado.token), 400);
  });

  await prueba('Rechazar con motivo -> 200 RECHAZADA', async () => {
    const r = await api('PATCH', `/reservas/${ids.E}/rechazar`, { motivoRechazo: 'Se cruza con otra actividad' }, encargado.token);
    esperar(r, 200);
    if (r.data.estado !== 'RECHAZADA') throw new Error(`estado ${r.data.estado}`);
    if (r.data.motivoRechazo !== 'Se cruza con otra actividad') throw new Error('no guardó motivoRechazo');
  });

  // ---------- Cancelar ----------
  await prueba('Estudiante cancela su reserva aprobada -> 200 CANCELADA', async () => {
    const r = await api('PATCH', `/reservas/${ids.A}/cancelar`, null, estudiante.token);
    esperar(r, 200);
    if (r.data.estado !== 'CANCELADA') throw new Error(`estado ${r.data.estado}`);
  });

  await prueba('Estudiante intenta cancelar la reserva de otro estudiante -> 403', async () => {
    const f = await api('POST', '/reservas', reserva('17:00', '18:00'), otro.token);
    esperar(f, 201);
    esperar(await api('PATCH', `/reservas/${f.data.id}/aprobar`, null, encargado.token), 200);
    esperar(await api('PATCH', `/reservas/${f.data.id}/cancelar`, null, estudiante.token), 403);
  });

  // ---------- Notificaciones ----------
  await prueba('Se crearon las notificaciones en la base', async () => {
    const notis = await prisma.notificacion.findMany({
      where: { reserva: { espacioId: espacio.id } },
      select: { usuarioId: true, mensaje: true },
    });
    const paraEncargado = notis.filter((n) => n.usuarioId === encargado.usuario.id);
    const paraEstudiante = notis.filter((n) => n.usuarioId === estudiante.usuario.id);
    const checks = [
      [paraEncargado.some((n) => n.mensaje.startsWith('Nueva solicitud de reserva para')), 'encargado: nueva solicitud'],
      [paraEncargado.some((n) => n.mensaje.includes('canceló')), 'encargado: cancelación'],
      [paraEstudiante.some((n) => n.mensaje.includes('APROBADA')), 'estudiante: aprobación'],
      [paraEstudiante.some((n) => n.mensaje.includes('RECHAZADA') && n.mensaje.includes('Se cruza con otra actividad')), 'estudiante: rechazo con motivo'],
    ];
    const faltan = checks.filter(([ok]) => !ok).map(([, nombre]) => nombre);
    if (faltan.length) throw new Error(`faltan: ${faltan.join(', ')}`);
    return `${notis.length} notificaciones`;
  });

  const pasaron = resultados.filter((r) => r.ok).length;
  console.log(`\n${pasaron}/${resultados.length} pruebas pasaron`);
  return pasaron === resultados.length;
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
