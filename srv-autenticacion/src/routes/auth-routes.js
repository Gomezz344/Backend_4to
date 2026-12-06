const express = require('express');
const auth = require('../middleware/auth');
const asyncHandler = require('../utils/async-handler');
const controller = require('../controllers/auth-controller');
const oauthController = require('../controllers/oauth-controller');

const router = express.Router();

router.post('/registro', asyncHandler(controller.register));
router.post('/verificar', asyncHandler(controller.verify));
router.get('/verificar', asyncHandler(controller.verify));
router.post('/reenviar-verificacion', asyncHandler(controller.resend));
router.post('/login', asyncHandler(controller.login));
router.get('/perfil', auth, asyncHandler(controller.profile));
router.get('/usuarios', auth, asyncHandler(controller.accounts));
router.get('/google', asyncHandler(oauthController.startGoogle));
router.get('/google/callback', asyncHandler(oauthController.callbackGoogle));
router.get('/facebook', asyncHandler(oauthController.startFacebook));
router.get('/facebook/callback', asyncHandler(oauthController.callbackFacebook));
router.post('/oauth/token', asyncHandler(oauthController.token));
router.get('/oauth/resultado', oauthController.result);

module.exports = router;

