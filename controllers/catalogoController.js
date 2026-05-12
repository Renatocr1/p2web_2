// ============================================
// Controller del Catálogo
// Archivo: controllers/catalogoController.js
// ============================================

// Usamos una sola constante para el modelo (Producto o productoModel)
// Usaré 'Producto' para mantener consistencia con tus primeras funciones
const Producto = require('../models/productoModel');

const catalogoController = {

    // GET /api/catalogo - Listar todos los productos
    async listar(req, res) {
        try {
            const productos = await Producto.listarTodos();
            res.json(productos);
        } catch (error) {
            console.error('Error al listar productos:', error);
            res.status(500).json({ error: 'Error en el servidor' });
        }
    },

    // GET /api/catalogo/stats - Resumen estadístico
    async verStats(req, res) {
        try {
            const stats = await Producto.obtenerStats();
            res.json(stats);
        } catch (error) {
            console.error('Error al obtener stats:', error);
            res.status(500).json({ error: 'Error en el servidor' });
        }
    },

    // GET /api/catalogo/buscar - Buscar productos por categoría
    async buscarProductos(req, res) {
        try {
            // 1. Extraemos la categoría de req.query
            const { categoria } = req.query;

            // 2. Validamos que no esté vacío
            if (!categoria || categoria.trim() === "") {
                return res.status(400).json({
                    mensaje: 'La categoría es requerida para realizar la búsqueda.'
                });
            }

            // 3. Llamamos al modelo (Producto) pasándole la categoría
            const productos = await Producto.buscarPorCategoria(categoria);

            // 4. Retornamos los resultados al cliente
            return res.status(200).json(productos);

        } catch (error) {
            console.error('Error en catalogoController.buscarProductos:', error);
            return res.status(500).json({
                mensaje: 'Error interno del servidor al buscar productos.'
            });
        }
    }
};

// Exportamos el objeto único
module.exports = catalogoController;