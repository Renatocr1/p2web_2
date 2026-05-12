// ============================================
// Rutas del Catálogo
// Archivo: routes/catalogoRoutes.js
// ============================================
const express = require('express');
const router = express.Router();
const Ctrl = require('../controllers/catalogoController');

// GET /api/catalogo/stats - Resumen estadístico
router.get('/stats', Ctrl.verStats);

// GET /api/catalogo/buscar - Buscar por categoría
// IMPORTANTE: Esta ruta debe ir antes de '/' si quieres evitar conflictos
router.get('/buscar', Ctrl.buscarProductos);

// GET /api/catalogo - Listar todos los productos
router.get('/', Ctrl.listar);

// El export SIEMPRE debe ir al final del archivo
module.exports = router;