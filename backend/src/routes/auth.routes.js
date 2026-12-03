const { Router } = require('express');
const authController = require('../controllers/auth.controller');
const verificarToken = require('../middlewares/verificarToken');

const router = Router();

router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/me', verificarToken, authController.me);

module.exports = router;
