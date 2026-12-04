const express = require('express');
const auth = require('../middleware/auth');
const asyncHandler = require('../utils/async-handler');
const controller = require('../controllers/reporte-controller');

const router = express.Router();
router.get('/personas', auth, asyncHandler(controller.personas));

module.exports = router;

