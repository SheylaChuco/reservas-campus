const { Router } = require('express');
const rolController = require('../controllers/rol.controller');
const verificarToken = require('../middlewares/verificarToken');
const permitirRoles = require('../middlewares/permitirRoles');

const router = Router();

router.use(verificarToken, permitirRoles('ADMIN'));

router.get('/', rolController.listar);

module.exports = router;
