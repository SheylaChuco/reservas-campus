const { Router } = require('express');
const reporteController = require('../controllers/reporte.controller');
const verificarToken = require('../middlewares/verificarToken');
const permitirRoles = require('../middlewares/permitirRoles');

const router = Router();

router.use(verificarToken, permitirRoles('ADMIN', 'ENCARGADO'));

router.get('/espacios-mas-usados', reporteController.espaciosMasUsados);
router.get('/reservas-por-mes', reporteController.reservasPorMes);
router.get('/reservas-por-estado', reporteController.reservasPorEstado);

module.exports = router;
