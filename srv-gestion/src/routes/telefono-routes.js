const express = require('express');
const auth = require('../middleware/auth');
const asyncHandler = require('../utils/async-handler');
const controller = require('../controllers/telefono-controller');

const router = express.Router();
router.use(auth);
router.get('/usuario/:usuarioId', asyncHandler(controller.list));
router.get('/', asyncHandler(controller.list));
router.post('/', asyncHandler(controller.create));
router.put('/:id', asyncHandler(controller.update));
router.delete('/:id', asyncHandler(controller.remove));

module.exports = router;

