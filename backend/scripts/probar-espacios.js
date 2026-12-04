// Uso: con el servidor corriendo (npm run dev en otra terminal), desde backend/:
//   node scripts/probar-espacios.js
// Al final borra los datos de prueba que haya creado.
require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const BASE = `http://localhost:${process.env.PORT || 3000}/api`;
const ADMIN = { correo: process.env.SEED_ADMIN_EMAIL, password: process.env.SEED_ADMIN_PASSWORD };
const DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD || process.env.SEED_ADMIN_PASSWORD;
const ESTUDIANTE = { correo: 'estudiante@campus.test', password: DEMO_PASSWORD };
const ENCARGADO = { correo: 'encargado@campus.test', password: DEMO_PASSWORD };

const sufijo = Date.now();
const creados = { categorias: [], espacios: [], reservas: [] };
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

async function login({ correo, password }) {
  const r = await api('POST', '/auth/login', { correo, password });
  if (r.status !== 200) throw new Error(`No se pudo iniciar sesión como ${correo}: ${r.status} ${JSON.stringify(r.data)}`);
  return r.data;
}

function mañanaTexto() {
  const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
  return d.toLocaleDateString('en-CA', { timeZone: 'America/Lima' });
}

async function limpiar() {
  await prisma.reserva.deleteMany({ where: { id: { in: creados.reservas } } });
  await prisma.espacio.deleteMany({ where: { id: { in: creados.espacios } } });
  await prisma.categoriaEspacio.deleteMany({ where: { id: { in: creados.categorias } } });
  console.log(
    `\nLimpieza: ${creados.reservas.length} reserva(s), ${creados.espacios.length} espacio(s) y ` +
      `${creados.categorias.length} categoría(s) de prueba eliminadas.`,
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

  const admin = await login(ADMIN);
  const estudiante = await login(ESTUDIANTE);
  const encargado = await login(ENCARGADO);
  const categoriaBase = (await prisma.categoriaEspacio.findFirst({ where: { nombre: 'Aula' } }));
  if (!categoriaBase) throw new Error('No existe la categoría "Aula". ¿Corriste el seed?');

  const nombreCategoria = `Categoría Prueba ${sufijo}`;
  let espacioId;

  // ---------- Categorías ----------
  await prueba('GET /categorias con token -> 200', async () => {
    const r = await api('GET', '/categorias', null, estudiante.token);
    esperar(r, 200);
    if (!Array.isArray(r.data)) throw new Error('no devolvió un arreglo');
    return `${r.data.length} categorías`;
  });

  await prueba('GET /categorias sin token -> 401', async () => {
    esperar(await api('GET', '/categorias'), 401);
  });

  await prueba('POST /categorias como ADMIN -> 201', async () => {
    const r = await api('POST', '/categorias', { nombre: nombreCategoria }, admin.token);
    esperar(r, 201);
    creados.categorias.push(r.data.id);
  });

  await prueba('POST /categorias como ESTUDIANTE -> 403', async () => {
    esperar(await api('POST', '/categorias', { nombre: `Otra ${sufijo}` }, estudiante.token), 403);
  });

  await prueba('POST /categorias repetida -> 409', async () => {
    esperar(await api('POST', '/categorias', { nombre: nombreCategoria }, admin.token), 409);
  });

  // ---------- Espacios ----------
  await prueba('GET /espacios paginado -> 200 con data, page, limit, total, totalPages', async () => {
    const r = await api('GET', '/espacios?page=1&limit=2', null, estudiante.token);
    esperar(r, 200);
    for (const campo of ['data', 'page', 'limit', 'total', 'totalPages']) {
      if (!(campo in r.data)) throw new Error(`falta el campo ${campo}`);
    }
    if (r.data.data.length > 2) throw new Error('no respetó limit=2');
    return `total=${r.data.total}, totalPages=${r.data.totalPages}`;
  });

  const nuevoEspacio = {
    nombre: `Espacio Prueba ${sufijo}`,
    categoriaId: categoriaBase.id,
    encargadoId: encargado.usuario.id,
    capacidad: 25,
    ubicacion: 'Pabellón de pruebas',
    descripcion: 'Creado por scripts/probar-espacios.js',
  };

  await prueba('POST /espacios como ADMIN -> 201', async () => {
    const r = await api('POST', '/espacios', nuevoEspacio, admin.token);
    esperar(r, 201);
    espacioId = r.data.id;
    creados.espacios.push(espacioId);
    if (r.data.encargado?.nombre !== encargado.usuario.nombre) throw new Error('no incluye el nombre del encargado');
  });

  await prueba('POST /espacios con encargado que no es ENCARGADO -> 400', async () => {
    const r = await api('POST', '/espacios', { ...nuevoEspacio, encargadoId: estudiante.usuario.id }, admin.token);
    if (r.status === 201) creados.espacios.push(r.data.id);
    esperar(r, 400);
  });

  await prueba('POST /espacios como ESTUDIANTE -> 403', async () => {
    const r = await api('POST', '/espacios', nuevoEspacio, estudiante.token);
    if (r.status === 201) creados.espacios.push(r.data.id);
    esperar(r, 403);
  });

  await prueba('PUT /espacios/:id como ADMIN -> 200 con cambios', async () => {
    const r = await api('PUT', `/espacios/${espacioId}`, { ...nuevoEspacio, capacidad: 50, ubicacion: 'Pabellón editado' }, admin.token);
    esperar(r, 200);
    if (r.data.capacidad !== 50 || r.data.ubicacion !== 'Pabellón editado') throw new Error('no guardó los cambios');
  });

  await prueba('GET /espacios/:id/disponibilidad con fecha válida -> 200', async () => {
    const r = await api('GET', `/espacios/${espacioId}/disponibilidad?fecha=${mañanaTexto()}`, null, estudiante.token);
    esperar(r, 200);
    if (!Array.isArray(r.data.ocupado)) throw new Error('falta el arreglo ocupado');
  });

  await prueba('GET /espacios/:id/disponibilidad sin fecha -> 400', async () => {
    esperar(await api('GET', `/espacios/${espacioId}/disponibilidad`, null, estudiante.token), 400);
  });

  // ---------- Calendario ----------
  const fechaMas = (dias) => new Date(Date.now() + dias * 24 * 60 * 60 * 1000).toLocaleDateString('en-CA', { timeZone: 'America/Lima' });

  await prueba('GET /espacios/:id/calendario con rango válido -> 200', async () => {
    const r = await api('GET', `/espacios/${espacioId}/calendario?desde=${fechaMas(0)}&hasta=${fechaMas(30)}`, null, estudiante.token);
    esperar(r, 200);
    if (!Array.isArray(r.data.reservas)) throw new Error('falta el arreglo reservas');
  });

  await prueba('GET /espacios/:id/calendario sin fechas -> 400', async () => {
    esperar(await api('GET', `/espacios/${espacioId}/calendario`, null, estudiante.token), 400);
  });

  await prueba('GET /espacios/:id/calendario con rango de más de 62 días -> 400', async () => {
    esperar(await api('GET', `/espacios/${espacioId}/calendario?desde=${fechaMas(0)}&hasta=${fechaMas(62)}`, null, estudiante.token), 400);
  });

  await prueba('GET /espacios/:id/calendario con desde > hasta -> 400', async () => {
    esperar(await api('GET', `/espacios/${espacioId}/calendario?desde=${fechaMas(5)}&hasta=${fechaMas(1)}`, null, estudiante.token), 400);
  });

  await prueba('GET /espacios/999999999/calendario -> 404', async () => {
    esperar(await api('GET', `/espacios/999999999/calendario?desde=${fechaMas(0)}&hasta=${fechaMas(7)}`, null, estudiante.token), 404);
  });

  await prueba('Calendario: el ESTUDIANTE no recibe nombre ni motivo de reservas ajenas; el encargado sí', async () => {
    const base = { espacioId, fecha: new Date(`${mañanaTexto()}T00:00:00.000Z`), estado: 'APROBADA' };
    const ajena = await prisma.reserva.create({
      data: { ...base, usuarioId: admin.usuario.id, motivo: 'Motivo privado', horaInicio: new Date('1970-01-01T08:00:00.000Z'), horaFin: new Date('1970-01-01T09:00:00.000Z') },
    });
    const propia = await prisma.reserva.create({
      data: { ...base, usuarioId: estudiante.usuario.id, motivo: 'Mi motivo', horaInicio: new Date('1970-01-01T14:00:00.000Z'), horaFin: new Date('1970-01-01T15:00:00.000Z') },
    });
    creados.reservas.push(ajena.id, propia.id);
    try {
      const ruta = `/espacios/${espacioId}/calendario?desde=${fechaMas(0)}&hasta=${fechaMas(7)}`;
      const est = await api('GET', ruta, null, estudiante.token);
      esperar(est, 200);
      const a = est.data.reservas.find((x) => x.id === ajena.id);
      const m = est.data.reservas.find((x) => x.id === propia.id);
      if (!a || !m) throw new Error('faltan reservas en la respuesta');
      if ('solicitante' in a || 'motivo' in a) throw new Error(`el estudiante recibió datos ajenos: ${JSON.stringify(a)}`);
      if (a.esMia !== false || m.esMia !== true) throw new Error('esMia incorrecto');
      if (a.horaInicio !== '08:00' || a.horaFin !== '09:00' || a.fecha !== mañanaTexto()) throw new Error('formato de fecha u hora incorrecto');

      const enc = await api('GET', ruta, null, encargado.token);
      esperar(enc, 200);
      const ae = enc.data.reservas.find((x) => x.id === ajena.id);
      if (!ae?.solicitante || ae.motivo !== 'Motivo privado') throw new Error('el encargado no recibió solicitante y motivo');
    } finally {
      await prisma.reserva.deleteMany({ where: { id: { in: [ajena.id, propia.id] } } });
      creados.reservas = creados.reservas.filter((id) => id !== ajena.id && id !== propia.id);
    }
  });

  // Extra: con una reserva futura no se debe poder desactivar
  await prueba('PATCH /espacios/:id/desactivar con reserva futura -> 409', async () => {
    const reserva = await prisma.reserva.create({
      data: {
        usuarioId: estudiante.usuario.id,
        espacioId,
        fecha: new Date(`${mañanaTexto()}T00:00:00.000Z`),
        horaInicio: new Date('1970-01-01T10:00:00.000Z'),
        horaFin: new Date('1970-01-01T12:00:00.000Z'),
        motivo: 'Reserva de prueba',
        estado: 'APROBADA',
      },
    });
    creados.reservas.push(reserva.id);
    const r = await api('PATCH', `/espacios/${espacioId}/desactivar`, null, admin.token);
    esperar(r, 409);
    // de paso, la disponibilidad debe mostrar la franja ocupada
    const d = await api('GET', `/espacios/${espacioId}/disponibilidad?fecha=${mañanaTexto()}`, null, estudiante.token);
    const franja = d.data.ocupado?.[0];
    if (!franja || franja.horaInicio !== '10:00' || franja.horaFin !== '12:00') {
      throw new Error(`la disponibilidad no muestra la franja 10:00-12:00: ${JSON.stringify(d.data)}`);
    }
    await prisma.reserva.delete({ where: { id: reserva.id } });
    creados.reservas = creados.reservas.filter((id) => id !== reserva.id);
  });

  await prueba('PATCH /espacios/:id/desactivar sin reservas -> 200 y activo=false', async () => {
    const r = await api('PATCH', `/espacios/${espacioId}/desactivar`, null, admin.token);
    esperar(r, 200);
    if (r.data.activo !== false) throw new Error('el espacio sigue activo');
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
    await limpiar().catch(() => {});
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
