const { Router } = require('express');
const usuarioController = require('../controllers/usuario.controller');
const verificarToken = require('../middlewares/verificarToken');
const permitirRoles = require('../middlewares/permitirRoles');

const router = Router();

router.use(verificarToken, permitirRoles('ADMIN'));

router.get('/', usuarioController.listar);
router.post('/', usuarioController.crear);
router.patch('/:id/rol', usuarioController.cambiarRol);
router.patch('/:id/estado', usuarioController.cambiarEstado);

module.exports = router;
