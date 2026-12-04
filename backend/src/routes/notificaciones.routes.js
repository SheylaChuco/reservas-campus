const { Router } = require('express');
const notificacionController = require('../controllers/notificacion.controller');
const verificarToken = require('../middlewares/verificarToken');

const router = Router();

router.use(verificarToken);

// Rutas fijas primero, antes de las que llevan /:id
router.get('/no-leidas', notificacionController.noLeidas);
router.get('/', notificacionController.listar);
router.patch('/:id/leida', notificacionController.marcarLeida);

module.exports = router;
