const env = require('./config/env');
const app = require('./app');

app.listen(env.PORT, (error) => {
  if (error) {
    if (error.code === 'EADDRINUSE') {
      console.error(`El puerto ${env.PORT} ya está en uso. Cambia PORT en el .env.`);
    } else {
      console.error('No se pudo iniciar el servidor:', error);
    }
    process.exit(1);
  }
  console.log(`Servidor escuchando en http://localhost:${env.PORT} (${env.NODE_ENV})`);
});
