// ============================================
// Rutas de Reparaciones
// Archivo: routes/reparacionRoutes.js
// ============================================
const express = require('express');
const router = express.Router();
const reparacionController = require('../controllers/reparacionController');

// GET /api/reparaciones - Listar todas
router.get('/reparaciones', reparacionController.listar);

// GET /api/reparaciones/:id - Obtener una reparación
router.get('/reparaciones/:id', reparacionController.obtenerPorId);

// POST /api/reparaciones - Crear nueva
router.post('/reparaciones', reparacionController.crear);

// PUT /api/reparaciones/:id - Actualizar todos los campos
router.put('/reparaciones/:id', reparacionController.actualizar);

// DELETE /api/reparaciones/:id - Eliminar
router.delete('/reparaciones/:id', reparacionController.eliminar);

module.exports = router;
