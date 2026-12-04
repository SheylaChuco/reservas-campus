const env = require('./config/env');

// En producción no se arranca sin las variables obligatorias.
const faltantes = env.variablesFaltantes();
if (faltantes.length > 0) {
  console.error(`Faltan variables de entorno obligatorias: ${faltantes.join(', ')}. Configúralas y vuelve a iniciar el servidor.`);
  process.exit(1);
}

const app = require('./app');

const HOST = '0.0.0.0';

app.listen(env.PORT, HOST, (error) => {
  if (error) {
    if (error.code === 'EADDRINUSE') {
      console.error(`El puerto ${env.PORT} ya está en uso. Cambia PORT en el .env.`);
    } else {
      console.error('No se pudo iniciar el servidor:', error);
    }
    process.exit(1);
  }
  console.log(`Servidor escuchando en http://${HOST}:${env.PORT} (${env.NODE_ENV})`);
  console.log(`CORS permitido para: ${env.CORS_ORIGINS.join(', ')}`);
});
