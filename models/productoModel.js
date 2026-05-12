// ============================================
// Model de Productos (Catálogo)
// Archivo: models/productoModel.js
// ============================================
const { pool } = require('../db/conexion');

const Producto = {

  // Listar todos los productos
  async listarTodos() {
    const [filas] = await pool.query(
      `SELECT id, nombre, precio, categoria, stock
       FROM productos
       ORDER BY id ASC`
    );
    return filas;
  },

  // Obtener resumen estadístico de TODOS los productos (sin GROUP BY)
  // Retorna: cantidad total, precio mínimo, precio máximo y precio promedio
  async obtenerStats() {
    const [filas] = await pool.query(
      `SELECT
         COUNT(*)    AS total,
         MIN(precio) AS precio_minimo,
         MAX(precio) AS precio_maximo,
         AVG(precio) AS precio_promedio
       FROM productos`
    );
    return filas[0];
  }

};

// Importamos la conexión a la base de datos (ajusta la ruta según tu proyecto)
const db = require('../db/conexion'); 

const productoModel = {
    /**
     * Busca productos filtrados por categoría y ordenados por nombre.
     * @param {string} categoria - El nombre de la categoría a buscar.
     */
    async buscarPorCategoria(categoria) {
        try {
            // Definimos la consulta SQL con un marcador de posición '?' para seguridad
            const sql = 'SELECT * FROM productos WHERE categoria = ? ORDER BY nombre';
            
            // Ejecutamos la consulta pasando la categoría en un array
            // Usamos desestructuración [rows] para obtener directamente los resultados
            const [rows] = await db.execute(sql, [categoria]);
            
            // Retornamos los productos encontrados
            return rows;
        } catch (error) {
            // Registramos el error y lo lanzamos para que el controlador lo maneje
            console.error('Error al buscar productos por categoría:', error);
            throw error;
        }
    }

    // Aquí puedes agregar más funciones como buscarTodos, crear, etc.
};

// Exportamos el objeto para que pueda ser usado en los controladores
module.exports = productoModel;



module.exports = Producto;
