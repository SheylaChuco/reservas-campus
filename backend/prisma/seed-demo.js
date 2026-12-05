// Datos de demostración para los reportes y el calendario.
//   npm run seed:demo            -> crea unas 40 reservas "[demo]" (no duplica si ya existen)
//   npm run seed:demo:limpiar    -> borra solo las reservas "[demo]", sus notificaciones y los estudiantes demo extra
// Requiere haber corrido antes el seed normal (npx prisma db seed).
// Las reservas se crean directamente con Prisma, así que pueden tener fechas pasadas.
require('dotenv').config();
const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');
const {
  DURACION_MIN_MINUTOS,
  DURACION_MAX_MINUTOS,
  INTERVALO_MINUTOS,
  HORA_APERTURA,
  HORA_CIERRE,
} = require('../src/config/reservas');

const prisma = new PrismaClient();

const PREFIJO = '[demo] ';
const TOTAL_RESERVAS = 40;
const DIAS_PASADOS = 180; // unos 6 meses hacia atrás
const DIAS_FUTUROS = 15;
const ZONA_HORARIA = 'America/Lima';
const ESTUDIANTES_EXTRA = [
  { nombre: 'Lucía Ramos (demo)', correo: 'estudiante2@campus.test' },
  { nombre: 'Diego Paredes (demo)', correo: 'estudiante3@campus.test' },
  { nombre: 'Valeria Quispe (demo)', correo: 'estudiante4@campus.test' },
];
const MOTIVOS = [
  'Reunión del grupo del proyecto final',
  'Práctica de laboratorio',
  'Sesión de estudio para el examen parcial',
  'Ensayo de exposición',
  'Taller de programación',
  'Reunión del centro de estudiantes',
  'Entrenamiento del equipo de vóley',
  'Asesoría con el profesor',
  'Presentación de avance del proyecto',
  'Charla de orientación profesional',
];
const MOTIVOS_RECHAZO = [
  'El espacio estará en mantenimiento ese día.',
  'Hay un evento institucional programado en ese horario.',
  'La capacidad del espacio no es adecuada para la actividad.',
];

// ---------- Ayudas ----------

// Generador pseudoaleatorio con semilla fija: siempre produce los mismos datos.
function crearAleatorio(semilla) {
  let a = semilla >>> 0;
  return function aleatorio() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const enMinutos = (hora) => {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
};
const aHora = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

function hoyLima() {
  return new Date().toLocaleDateString('en-CA', { timeZone: ZONA_HORARIA });
}

// "YYYY-MM-DD" + n días -> "YYYY-MM-DD" (cálculo en UTC para no depender de la zona del equipo).
function sumarDias(fechaTexto, dias) {
  const d = new Date(`${fechaTexto}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

const comoFecha = (texto) => new Date(`${texto}T00:00:00.000Z`); // columna @db.Date
const comoHora = (texto) => new Date(`1970-01-01T${texto}:00.000Z`); // columna @db.Time

/**
 * Genera las reservas en memoria (sin tocar la base).
 * - espacios: [{ id, encargadoId }] ordenados; los primeros reciben más reservas (ranking variado).
 * - ocupadas: Map "espacioId|fecha" -> [{ inicio, fin }] (minutos) de reservas APROBADAS ya existentes.
 */
function generarReservas({ espacios, estudiantes, hoy, ocupadas, aleatorio }) {
  const elegir = (lista) => lista[Math.floor(aleatorio() * lista.length)];

  // Reparto decreciente: pesos 1, 1/2, 1/3... (por ejemplo 18, 9, 6, 4, 3 con 5 espacios).
  const pesos = espacios.map((_, i) => 1 / (i + 1));
  const sumaPesos = pesos.reduce((a, b) => a + b, 0);
  const porEspacio = pesos.map((p) => Math.max(1, Math.round((p / sumaPesos) * TOTAL_RESERVAS)));
  // Cada espacio con al menos una reserva menos que el anterior, para que no haya empates en el ranking.
  for (let i = 1; i < porEspacio.length; i += 1) {
    porEspacio[i] = Math.max(1, Math.min(porEspacio[i], porEspacio[i - 1] - 1));
  }

  const ocupadasPorClave = new Map([...ocupadas].map(([k, v]) => [k, [...v]]));
  const duraciones = [];
  for (let d = DURACION_MIN_MINUTOS; d <= DURACION_MAX_MINUTOS; d += INTERVALO_MINUTOS) duraciones.push(d);
  const apertura = enMinutos(HORA_APERTURA);
  const cierre = enMinutos(HORA_CIERRE);

  const reservas = [];
  espacios.forEach((espacio, indice) => {
    for (let n = 0; n < porEspacio[indice]; n += 1) {
      // Un 80 % en el pasado (últimos 6 meses) y el resto en los próximos 15 días. Hoy se evita.
      const futura = aleatorio() < 0.2;
      const fecha = futura
        ? sumarDias(hoy, 1 + Math.floor(aleatorio() * DIAS_FUTUROS))
        : sumarDias(hoy, -(1 + Math.floor(aleatorio() * DIAS_PASADOS)));

      // Estados: en el pasado casi todas aprobadas; en el futuro, varias pendientes.
      const r = aleatorio();
      let estado;
      if (futura) estado = r < 0.5 ? 'PENDIENTE' : r < 0.9 ? 'APROBADA' : 'CANCELADA';
      else estado = r < 0.72 ? 'APROBADA' : r < 0.84 ? 'RECHAZADA' : r < 0.94 ? 'CANCELADA' : 'PENDIENTE';

      // Busca un horario válido; si es APROBADA, que no se cruce con otra aprobada del mismo espacio y día.
      const clave = `${espacio.id}|${fecha}`;
      const tomadas = ocupadasPorClave.get(clave) ?? [];
      let horario = null;
      for (let intento = 0; intento < 30 && !horario; intento += 1) {
        const duracion = elegir(duraciones);
        const bloques = (cierre - duracion - apertura) / INTERVALO_MINUTOS;
        const inicio = apertura + Math.floor(aleatorio() * (bloques + 1)) * INTERVALO_MINUTOS;
        const fin = inicio + duracion;
        const cruza = tomadas.some((t) => inicio < t.fin && fin > t.inicio);
        if (estado !== 'APROBADA' || !cruza) horario = { inicio, fin };
      }
      if (!horario) continue; // día muy lleno: se omite esta reserva

      if (estado === 'APROBADA') ocupadasPorClave.set(clave, [...tomadas, horario]);

      reservas.push({
        espacioId: espacio.id,
        usuarioId: elegir(estudiantes).id,
        fecha,
        horaInicio: aHora(horario.inicio),
        horaFin: aHora(horario.fin),
        motivo: PREFIJO + elegir(MOTIVOS),
        estado,
        revisadoPorId: ['APROBADA', 'RECHAZADA'].includes(estado) ? espacio.encargadoId : null,
        motivoRechazo: estado === 'RECHAZADA' ? elegir(MOTIVOS_RECHAZO) : null,
        // Se "creó" entre 1 y 7 días antes de la fecha reservada, sin pasar de hoy.
        creadoEnTexto: [sumarDias(fecha, -(1 + Math.floor(aleatorio() * 7))), hoy].sort()[0],
      });
    }
  });
  return reservas;
}

// ---------- Crear ----------

async function crear() {
  const existentes = await prisma.reserva.count({ where: { motivo: { startsWith: PREFIJO } } });
  if (existentes > 0) {
    console.log(`Ya hay ${existentes} reserva(s) de demostración. No se crea nada nuevo.`);
    console.log('Si quieres regenerarlas, corre primero: npm run seed:demo:limpiar');
    return;
  }

  const rolEstudiante = await prisma.rol.findUnique({ where: { nombre: 'ESTUDIANTE' } });
  const estudianteDemo = await prisma.usuario.findUnique({ where: { correo: 'estudiante@campus.test' } });
  const espacios = await prisma.espacio.findMany({
    where: { activo: true },
    select: { id: true, nombre: true, encargadoId: true },
    orderBy: { id: 'asc' },
  });
  if (!rolEstudiante || !estudianteDemo || espacios.length === 0) {
    throw new Error('Faltan los datos base (rol ESTUDIANTE, estudiante@campus.test o espacios activos). Corre primero: npx prisma db seed');
  }

  // Estudiantes demo extra, con la misma contraseña demo que el seed normal.
  const passwordDemo = process.env.SEED_DEMO_PASSWORD || process.env.SEED_ADMIN_PASSWORD;
  if (!passwordDemo) throw new Error('Falta SEED_DEMO_PASSWORD (o SEED_ADMIN_PASSWORD) en el .env');
  const hash = await bcrypt.hash(passwordDemo, 10);
  const estudiantes = [estudianteDemo];
  for (const { nombre, correo } of ESTUDIANTES_EXTRA) {
    estudiantes.push(
      await prisma.usuario.upsert({
        where: { correo },
        update: {},
        create: { nombre, correo, password: hash, rolId: rolEstudiante.id },
      }),
    );
  }

  // Reservas APROBADAS ya existentes en el rango, para no cruzarse con ellas.
  const hoy = hoyLima();
  const aprobadas = await prisma.reserva.findMany({
    where: {
      estado: 'APROBADA',
      fecha: { gte: comoFecha(sumarDias(hoy, -DIAS_PASADOS - 1)), lte: comoFecha(sumarDias(hoy, DIAS_FUTUROS + 1)) },
    },
    select: { espacioId: true, fecha: true, horaInicio: true, horaFin: true },
  });
  const ocupadas = new Map();
  for (const a of aprobadas) {
    const clave = `${a.espacioId}|${a.fecha.toISOString().slice(0, 10)}`;
    const franja = { inicio: enMinutos(a.horaInicio.toISOString().slice(11, 16)), fin: enMinutos(a.horaFin.toISOString().slice(11, 16)) };
    ocupadas.set(clave, [...(ocupadas.get(clave) ?? []), franja]);
  }

  const reservas = generarReservas({ espacios, estudiantes, hoy, ocupadas, aleatorio: crearAleatorio(20261204) });

  await prisma.reserva.createMany({
    data: reservas.map(({ fecha, horaInicio, horaFin, creadoEnTexto, ...resto }) => ({
      ...resto,
      fecha: comoFecha(fecha),
      horaInicio: comoHora(horaInicio),
      horaFin: comoHora(horaFin),
      creadoEn: new Date(`${creadoEnTexto}T15:00:00.000Z`), // 10:00 en Lima
    })),
  });

  const porEstado = reservas.reduce((acc, r) => ({ ...acc, [r.estado]: (acc[r.estado] ?? 0) + 1 }), {});
  console.log(`Se crearon ${reservas.length} reservas de demostración:`);
  for (const [estado, total] of Object.entries(porEstado)) console.log(`  - ${estado}: ${total}`);
  console.log('Por espacio:');
  for (const e of espacios) {
    console.log(`  - ${e.nombre}: ${reservas.filter((r) => r.espacioId === e.id).length}`);
  }
  console.log(`Estudiantes demo: estudiante@campus.test, ${ESTUDIANTES_EXTRA.map((e) => e.correo).join(', ')}`);
}

// ---------- Limpiar ----------

async function limpiar() {
  const reservas = await prisma.reserva.findMany({ where: { motivo: { startsWith: PREFIJO } }, select: { id: true } });
  const ids = reservas.map((r) => r.id);
  const notis = await prisma.notificacion.deleteMany({ where: { reservaId: { in: ids } } });
  const borradas = await prisma.reserva.deleteMany({ where: { id: { in: ids } } });
  console.log(`Se borraron ${borradas.count} reserva(s) de demostración y ${notis.count} notificación(es).`);

  for (const { correo } of ESTUDIANTES_EXTRA) {
    const usuario = await prisma.usuario.findUnique({ where: { correo } });
    if (!usuario) continue;
    // Si alguien usó la cuenta para reservar desde la app, no se borra para no perder esos datos.
    const otras = await prisma.reserva.count({ where: { usuarioId: usuario.id } });
    if (otras > 0) {
      console.log(`  ${correo} no se borró: tiene ${otras} reserva(s) que no son de demostración.`);
      continue;
    }
    await prisma.notificacion.deleteMany({ where: { usuarioId: usuario.id } });
    await prisma.usuario.delete({ where: { id: usuario.id } });
    console.log(`  Usuario demo eliminado: ${correo}`);
  }
}

if (require.main === module) {
  const accion = process.argv.includes('--limpiar') ? limpiar : crear;
  accion()
    .catch((e) => {
      console.error('Error:', e.message);
      process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
}

module.exports = { generarReservas, crearAleatorio };
