const { Router } = require('express');
const espacioController = require('../controllers/espacio.controller');
const verificarToken = require('../middlewares/verificarToken');
const permitirRoles = require('../middlewares/permitirRoles');

const router = Router();

router.use(verificarToken);

router.get('/', espacioController.listar);
router.get('/:id', espacioController.obtener);
router.get('/:id/disponibilidad', espacioController.disponibilidad);
router.get('/:id/calendario', espacioController.calendario);
router.post('/', permitirRoles('ADMIN'), espacioController.crear);
router.put('/:id', permitirRoles('ADMIN'), espacioController.actualizar);
router.patch('/:id/desactivar', permitirRoles('ADMIN'), espacioController.desactivar);
router.patch('/:id/activar', permitirRoles('ADMIN'), espacioController.activar);

module.exports = router;
