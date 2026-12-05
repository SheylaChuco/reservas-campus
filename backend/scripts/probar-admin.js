// Uso: con el servidor corriendo (npm run dev en otra terminal), desde backend/:
//   node scripts/probar-admin.js
// Crea usuarios, espacios y reservas temporales y al final borra todo lo que creó.
require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const BASE = `http://localhost:${process.env.PORT || 3000}/api`;
const DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD || process.env.SEED_ADMIN_PASSWORD;
const CLAVE_TEMP = 'Clave12345';

const sufijo = Date.now();
const creados = { usuarios: [], espacios: [] };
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

function sinPassword(obj) {
  if (obj && 'password' in obj) throw new Error('la respuesta incluye password');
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
  const { usuarios, espacios } = creados;
  const reservas = await prisma.reserva.findMany({
    where: { OR: [{ espacioId: { in: espacios } }, { usuarioId: { in: usuarios } }] },
    select: { id: true },
  });
  const idsReservas = reservas.map((r) => r.id);
  const notis = await prisma.notificacion.deleteMany({
    where: { OR: [{ reservaId: { in: idsReservas } }, { usuarioId: { in: usuarios } }] },
  });
  const res = await prisma.reserva.deleteMany({ where: { id: { in: idsReservas } } });
  const esp = await prisma.espacio.deleteMany({ where: { id: { in: espacios } } });
  const usu = await prisma.usuario.deleteMany({ where: { id: { in: usuarios } } });
  console.log(
    `\nLimpieza: ${notis.count} notificación(es), ${res.count} reserva(s), ${esp.count} espacio(s) ` +
      `y ${usu.count} usuario(s) de prueba eliminados.`,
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

  const roles = Object.fromEntries((await prisma.rol.findMany()).map((r) => [r.nombre, r.id]));
  const correoTemp = `temporal.${sufijo}@campus.test`;
  const correoEnc2 = `encargado2.${sufijo}@campus.test`;
  let temp; // usuario de prueba (ESTUDIANTE)
  let enc2; // segundo encargado de prueba

  // ---------- Usuarios ----------
  await prueba('GET /usuarios como ADMIN -> 200 paginado y sin password', async () => {
    const r = await api('GET', '/usuarios?limit=50', null, admin.token);
    esperar(r, 200);
    if (!Array.isArray(r.data.data) || !('totalPages' in r.data)) throw new Error('no tiene formato paginado');
    r.data.data.forEach(sinPassword);
    if (!r.data.data.every((u) => u.rol?.nombre)) throw new Error('falta el rol');
    return `total=${r.data.total}`;
  });

  await prueba('GET /usuarios como ESTUDIANTE -> 403', async () => {
    esperar(await api('GET', '/usuarios', null, estudiante.token), 403);
  });

  await prueba('GET /usuarios?q= busca por correo', async () => {
    const r = await api('GET', '/usuarios?q=campus.test', null, admin.token);
    esperar(r, 200);
    if (!r.data.data.some((u) => u.correo === 'estudiante@campus.test')) throw new Error('no encontró al estudiante demo');
  });

  await prueba('POST /usuarios crea usuario -> 201 sin password', async () => {
    const r = await api('POST', '/usuarios', { nombre: 'Usuario Temporal', correo: correoTemp, password: CLAVE_TEMP, rolId: roles.ESTUDIANTE }, admin.token);
    esperar(r, 201);
    sinPassword(r.data);
    temp = r.data;
    creados.usuarios.push(temp.id);
  });

  await prueba('POST /usuarios con correo repetido -> 409', async () => {
    esperar(await api('POST', '/usuarios', { nombre: 'Repetido', correo: correoTemp, password: CLAVE_TEMP, rolId: roles.ESTUDIANTE }, admin.token), 409);
  });

  await prueba('POST /usuarios con rol inexistente -> 400', async () => {
    esperar(await api('POST', '/usuarios', { nombre: 'X', correo: `x.${sufijo}@campus.test`, password: CLAVE_TEMP, rolId: 999999 }, admin.token), 400);
  });

  await prueba('PATCH /usuarios/:id/rol cambia el rol del usuario de prueba -> 200', async () => {
    const r = await api('PATCH', `/usuarios/${temp.id}/rol`, { rolId: roles.ENCARGADO }, admin.token);
    esperar(r, 200);
    sinPassword(r.data);
    if (r.data.rol.nombre !== 'ENCARGADO') throw new Error(`rol ${r.data.rol.nombre}`);
    // lo devolvemos a ESTUDIANTE (no tiene espacios, así que se permite)
    esperar(await api('PATCH', `/usuarios/${temp.id}/rol`, { rolId: roles.ESTUDIANTE }, admin.token), 200);
  });

  await prueba('Quitar el rol ADMIN al único admin activo -> 409', async () => {
    const admins = await prisma.usuario.count({ where: { activo: true, rol: { nombre: 'ADMIN' } } });
    if (admins !== 1) throw new Error(`hay ${admins} admins activos; esta prueba necesita exactamente 1`);
    const r = await api('PATCH', `/usuarios/${admin.usuario.id}/rol`, { rolId: roles.ESTUDIANTE }, admin.token);
    esperar(r, 409);
  });

  await prueba('Desactivar al único admin activo -> 409', async () => {
    esperar(await api('PATCH', `/usuarios/${admin.usuario.id}/estado`, { activo: false }, admin.token), 409);
  });

  await prueba('Quitar ENCARGADO al encargado demo con espacios activos -> 409 pide reasignar', async () => {
    const r = await api('PATCH', `/usuarios/${encargado.usuario.id}/rol`, { rolId: roles.ESTUDIANTE }, admin.token);
    esperar(r, 409);
    if (!/reasigna/i.test(r.data.error)) throw new Error(`el mensaje no pide reasignar: ${r.data.error}`);
  });

  await prueba('Desactivar usuario de prueba -> 200 y ya no puede iniciar sesión (401)', async () => {
    const r = await api('PATCH', `/usuarios/${temp.id}/estado`, { activo: false }, admin.token);
    esperar(r, 200);
    if (r.data.activo !== false) throw new Error('sigue activo');
    esperar(await api('POST', '/auth/login', { correo: correoTemp, password: CLAVE_TEMP }), 401);
  });

  await prueba('Reactivar usuario de prueba -> 200 y puede iniciar sesión', async () => {
    const r = await api('PATCH', `/usuarios/${temp.id}/estado`, { activo: true }, admin.token);
    esperar(r, 200);
    if (r.data.activo !== true || r.data.intentosFallidos !== 0 || r.data.bloqueadoHasta !== null) {
      throw new Error('no se reinició el estado del usuario');
    }
    esperar(await api('POST', '/auth/login', { correo: correoTemp, password: CLAVE_TEMP }), 200);
  });

  // ---------- Datos para notificaciones y reportes ----------
  const r2 = await api('POST', '/usuarios', { nombre: 'Encargado Dos', correo: correoEnc2, password: CLAVE_TEMP, rolId: roles.ENCARGADO }, admin.token);
  if (r2.status !== 201) throw new Error(`No se pudo crear el segundo encargado: ${JSON.stringify(r2.data)}`);
  enc2 = r2.data;
  creados.usuarios.push(enc2.id);
  const enc2Login = await login(correoEnc2, CLAVE_TEMP);

  const categoria = await prisma.categoriaEspacio.findFirst({ where: { nombre: 'Aula' } });
  const espacioDemo = await prisma.espacio.create({
    data: { nombre: `Reporte Demo ${sufijo}`, categoriaId: categoria.id, encargadoId: encargado.usuario.id, capacidad: 10, ubicacion: 'Pruebas' },
  });
  const espacioOtro = await prisma.espacio.create({
    data: { nombre: `Reporte Otro ${sufijo}`, categoriaId: categoria.id, encargadoId: enc2.id, capacidad: 10, ubicacion: 'Pruebas' },
  });
  creados.espacios.push(espacioDemo.id, espacioOtro.id);

  const manana = fechaLima(1);
  async function reservarYAprobar(espacioId, horaInicio, horaFin, tokenEncargado) {
    const c = await api('POST', '/reservas', { espacioId, fecha: manana, horaInicio, horaFin, motivo: 'Prueba reportes' }, estudiante.token);
    if (c.status !== 201) throw new Error(`No se pudo crear la reserva: ${JSON.stringify(c.data)}`);
    const a = await api('PATCH', `/reservas/${c.data.id}/aprobar`, null, tokenEncargado);
    if (a.status !== 200) throw new Error(`No se pudo aprobar la reserva: ${JSON.stringify(a.data)}`);
  }
  await reservarYAprobar(espacioDemo.id, '08:00', '10:00', encargado.token);
  await reservarYAprobar(espacioDemo.id, '10:00', '11:30', encargado.token);
  await reservarYAprobar(espacioOtro.id, '08:00', '09:00', enc2Login.token);

  // ---------- Notificaciones ----------
  let notiEstudiante;

  await prueba('GET /notificaciones propias -> 200 paginado', async () => {
    const r = await api('GET', '/notificaciones?limit=50', null, estudiante.token);
    esperar(r, 200);
    if (r.data.data.some((n) => n.usuarioId !== estudiante.usuario.id)) throw new Error('trae notificaciones de otros');
    notiEstudiante = r.data.data.find((n) => !n.leida && n.reserva?.espacio?.id === espacioDemo.id);
    if (!notiEstudiante) throw new Error('no encontró la notificación de aprobación');
    if (!/^\d{2}:\d{2}$/.test(notiEstudiante.reserva.horaInicio)) throw new Error('la reserva no trae horaInicio formateada');
    return `total=${r.data.total}`;
  });

  await prueba('GET /notificaciones/no-leidas -> 200 y baja en 1 al marcar una como leída', async () => {
    const antes = await api('GET', '/notificaciones/no-leidas', null, estudiante.token);
    esperar(antes, 200);
    if (typeof antes.data.total !== 'number') throw new Error('falta total');
    const m = await api('PATCH', `/notificaciones/${notiEstudiante.id}/leida`, null, estudiante.token);
    esperar(m, 200);
    if (m.data.leida !== true) throw new Error('no quedó leída');
    const despues = await api('GET', '/notificaciones/no-leidas', null, estudiante.token);
    if (despues.data.total !== antes.data.total - 1) throw new Error(`antes=${antes.data.total}, después=${despues.data.total}`);
    return `${antes.data.total} -> ${despues.data.total}`;
  });

  await prueba('GET /notificaciones?leida=true solo trae leídas', async () => {
    const r = await api('GET', '/notificaciones?leida=true&limit=50', null, estudiante.token);
    esperar(r, 200);
    if (r.data.data.some((n) => !n.leida)) throw new Error('trae no leídas');
  });

  await prueba('Marcar como leída una notificación ajena -> 403', async () => {
    esperar(await api('PATCH', `/notificaciones/${notiEstudiante.id}/leida`, null, encargado.token), 403);
  });

  await prueba('Marcar como leída una notificación inexistente -> 404', async () => {
    esperar(await api('PATCH', '/notificaciones/999999999/leida', null, estudiante.token), 404);
  });

  // ---------- Reportes ----------
  const rango = `desde=${manana}&hasta=${manana}`;
  const anio = manana.slice(0, 4);
  const mes = Number(manana.slice(5, 7));

  await prueba('ADMIN: espacios-mas-usados -> 200 con ambos espacios y horas correctas', async () => {
    const r = await api('GET', `/reportes/espacios-mas-usados?${rango}&limit=20`, null, admin.token);
    esperar(r, 200);
    const demo = r.data.find((x) => x.espacioId === espacioDemo.id);
    const otro = r.data.find((x) => x.espacioId === espacioOtro.id);
    if (!demo || !otro) throw new Error('falta alguno de los espacios de prueba');
    if (demo.totalReservas !== 2 || demo.horasReservadas !== 3.5) {
      throw new Error(`esperaba 2 reservas y 3.5 h, recibió ${JSON.stringify(demo)}`);
    }
  });

  await prueba('ADMIN: reservas-por-mes -> 200 con 12 meses', async () => {
    const r = await api('GET', `/reportes/reservas-por-mes?anio=${anio}`, null, admin.token);
    esperar(r, 200);
    if (r.data.length !== 12) throw new Error(`devolvió ${r.data.length} meses`);
    if (r.data[0].nombreMes !== 'Enero' || r.data[11].mes !== 12) throw new Error('meses mal formados');
    if (r.data[mes - 1].total < 3) throw new Error(`el mes ${mes} tiene ${r.data[mes - 1].total}, esperaba al menos 3`);
  });

  await prueba('ADMIN: reservas-por-estado -> 200 con los 4 estados', async () => {
    const r = await api('GET', `/reportes/reservas-por-estado?${rango}`, null, admin.token);
    esperar(r, 200);
    for (const e of ['PENDIENTE', 'APROBADA', 'RECHAZADA', 'CANCELADA']) {
      if (typeof r.data[e] !== 'number') throw new Error(`falta ${e}`);
    }
    if (r.data.APROBADA < 3) throw new Error(`APROBADA=${r.data.APROBADA}`);
  });

  await prueba('ENCARGADO: espacios-mas-usados -> 200 solo con sus espacios', async () => {
    const r = await api('GET', `/reportes/espacios-mas-usados?${rango}&limit=20`, null, encargado.token);
    esperar(r, 200);
    if (!r.data.some((x) => x.espacioId === espacioDemo.id)) throw new Error('no aparece su espacio');
    if (r.data.some((x) => x.espacioId === espacioOtro.id)) throw new Error('aparece el espacio de otro encargado');
  });

  await prueba('ENCARGADO: reservas-por-mes y por-estado -> 200 solo sus espacios', async () => {
    const m = await api('GET', `/reportes/reservas-por-mes?anio=${anio}`, null, encargado.token);
    esperar(m, 200);
    if (m.data.length !== 12) throw new Error('no devolvió 12 meses');
    const e = await api('GET', `/reportes/reservas-por-estado?${rango}`, null, enc2Login.token);
    esperar(e, 200);
    if (e.data.APROBADA !== 1) throw new Error(`el encargado 2 debería ver 1 aprobada, ve ${e.data.APROBADA}`);
  });

  await prueba('ESTUDIANTE: los tres reportes -> 403', async () => {
    for (const ruta of ['espacios-mas-usados', 'reservas-por-mes', 'reservas-por-estado']) {
      const r = await api('GET', `/reportes/${ruta}`, null, estudiante.token);
      if (r.status !== 403) throw new Error(`${ruta}: recibió ${r.status}`);
    }
  });

  // ---------- Roles ----------
  await prueba('GET /roles como ADMIN -> 200 con los 3 roles', async () => {
    const r = await api('GET', '/roles', null, admin.token);
    esperar(r, 200);
    const nombres = r.data.map((x) => x.nombre).sort().join(',');
    if (nombres !== 'ADMIN,ENCARGADO,ESTUDIANTE') throw new Error(`roles: ${nombres}`);
    if (r.data.some((x) => typeof x.id !== 'number')) throw new Error('falta el id');
  });

  await prueba('GET /roles como ESTUDIANTE -> 403', async () => {
    esperar(await api('GET', '/roles', null, estudiante.token), 403);
  });

  // ---------- Reactivar espacios ----------
  await prueba('PATCH /espacios/:id/activar reactiva un espacio desactivado -> 200 activo=true', async () => {
    const inactivo = await prisma.espacio.create({
      data: { nombre: `Inactivo ${sufijo}`, categoriaId: categoria.id, encargadoId: encargado.usuario.id, capacidad: 5, ubicacion: 'Pruebas', activo: false },
    });
    creados.espacios.push(inactivo.id);
    esperar(await api('PATCH', `/espacios/${inactivo.id}/activar`, null, estudiante.token), 403);
    const r = await api('PATCH', `/espacios/${inactivo.id}/activar`, null, admin.token);
    esperar(r, 200);
    if (r.data.activo !== true) throw new Error('el espacio sigue inactivo');
  });

  await prueba('PATCH /espacios/:id/activar con encargado que ya no es ENCARGADO -> 409', async () => {
    const huerfano = await prisma.espacio.create({
      data: { nombre: `Huérfano ${sufijo}`, categoriaId: categoria.id, encargadoId: estudiante.usuario.id, capacidad: 5, ubicacion: 'Pruebas', activo: false },
    });
    creados.espacios.push(huerfano.id);
    esperar(await api('PATCH', `/espacios/${huerfano.id}/activar`, null, admin.token), 409);
  });

  await prueba('PATCH /espacios/999999999/activar -> 404', async () => {
    esperar(await api('PATCH', '/espacios/999999999/activar', null, admin.token), 404);
  });

  await prueba('GET /usuarios trae bloqueadoHasta y no trae password', async () => {
    const r = await api('GET', '/usuarios?limit=50', null, admin.token);
    esperar(r, 200);
    if (r.data.data.some((u) => !('bloqueadoHasta' in u))) throw new Error('falta bloqueadoHasta');
    if (r.data.data.some((u) => 'password' in u)) throw new Error('viene el password');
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
