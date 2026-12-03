const { Router } = require('express');
const categoriaController = require('../controllers/categoria.controller');
const verificarToken = require('../middlewares/verificarToken');
const permitirRoles = require('../middlewares/permitirRoles');

const router = Router();

router.use(verificarToken);

router.get('/', categoriaController.listar);
router.post('/', permitirRoles('ADMIN'), categoriaController.crear);
router.put('/:id', permitirRoles('ADMIN'), categoriaController.actualizar);

module.exports = router;
