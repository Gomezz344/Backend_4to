const express = require('express');
const auth = require('../middleware/auth');
const asyncHandler = require('../utils/async-handler');
const controller = require('../controllers/auth-controller');

const router = express.Router();

router.post('/registro', asyncHandler(controller.register));
router.post('/verificar', asyncHandler(controller.verify));
router.get('/verificar', asyncHandler(controller.verify));
router.post('/reenviar-verificacion', asyncHandler(controller.resend));
router.post('/login', asyncHandler(controller.login));
router.get('/perfil', auth, asyncHandler(controller.profile));

module.exports = router;

