require('dotenv').config();

// "http://localhost:3002, https://mi-app.vercel.app" -> ['http://localhost:3002', 'https://mi-app.vercel.app']
function parsearOrigenes(valor) {
  return (valor || 'http://localhost:5173')
    .split(',')
    .map((origen) => origen.trim())
    .filter(Boolean);
}

const env = {
  PORT: Number(process.env.PORT) || 3000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  DATABASE_URL: process.env.DATABASE_URL,
  DIRECT_URL: process.env.DIRECT_URL,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '8h',
  CORS_ORIGINS: parsearOrigenes(process.env.CORS_ORIGIN),
};

const OBLIGATORIAS_EN_PRODUCCION = ['JWT_SECRET', 'DATABASE_URL', 'DIRECT_URL'];

// Devuelve los nombres de las variables obligatorias que faltan (solo en producción).
function variablesFaltantes() {
  if (env.NODE_ENV !== 'production') return [];
  return OBLIGATORIAS_EN_PRODUCCION.filter((nombre) => !env[nombre]);
}

module.exports = env;
module.exports.variablesFaltantes = variablesFaltantes;
