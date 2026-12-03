const { Router } = require('express');
const reservaController = require('../controllers/reserva.controller');
const verificarToken = require('../middlewares/verificarToken');
const permitirRoles = require('../middlewares/permitirRoles');

const router = Router();

router.use(verificarToken);

// Rutas fijas primero, antes de las que llevan /:id
router.get('/mias', permitirRoles('ESTUDIANTE'), reservaController.listarMias);
router.get('/pendientes', permitirRoles('ENCARGADO', 'ADMIN'), reservaController.listarPendientes);

router.post('/', permitirRoles('ESTUDIANTE'), reservaController.crear);
router.patch('/:id/cancelar', permitirRoles('ESTUDIANTE'), reservaController.cancelar);
router.patch('/:id/aprobar', permitirRoles('ENCARGADO'), reservaController.aprobar);
router.patch('/:id/rechazar', permitirRoles('ENCARGADO'), reservaController.rechazar);

module.exports = router;
