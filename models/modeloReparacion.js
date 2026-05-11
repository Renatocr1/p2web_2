// ============================================
// Model de Reparaciones
// Archivo: models/modeloReparacion.js
// ============================================
const { pool } = require('../db/conexion');

const Reparacion = {

  // Listar todas las reparaciones
  async listarTodas() {
    const [filas] = await pool.query(
      `SELECT id, usuario_id, servicio, dispositivo, precio, estado, descripcion, fecha_creacion
       FROM reparaciones
       ORDER BY fecha_creacion DESC`
    );
    return filas;
  },

  // Buscar una reparación por su ID
  async buscarPorId(id) {
    const [filas] = await pool.query(
      `SELECT id, usuario_id, servicio, dispositivo, precio, estado, descripcion, fecha_creacion
       FROM reparaciones
       WHERE id = ?`,
      [id]
    );
    return filas.length > 0 ? filas[0] : null;
  },

  // Crear una nueva reparación
  async crear({ usuario_id = null, servicio, dispositivo, precio, estado = 'Pendiente', descripcion = '' }) {
    const [resultado] = await pool.query(
      `INSERT INTO reparaciones (usuario_id, servicio, dispositivo, precio, estado, descripcion)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [usuario_id, servicio, dispositivo, precio, estado, descripcion]
    );
    return resultado.insertId;
  },

  // Actualizar solo el estado de una reparación
  async actualizarEstado(id, estado) {
    const [resultado] = await pool.query(
      'UPDATE reparaciones SET estado = ? WHERE id = ?',
      [estado, id]
    );
    return resultado.affectedRows > 0;
  },

  // Actualizar TODOS los campos de una reparación (NUEVO)
  async actualizar(id, { servicio, dispositivo, precio, estado, descripcion }) {
    const [resultado] = await pool.query(
      `UPDATE reparaciones
       SET servicio = ?, dispositivo = ?, precio = ?, estado = ?, descripcion = ?
       WHERE id = ?`,
      [servicio, dispositivo, precio, estado, descripcion, id]
    );
    return resultado.affectedRows > 0;
  },

  // Eliminar una reparación
  async eliminar(id) {
    const [resultado] = await pool.query(
      'DELETE FROM reparaciones WHERE id = ?',
      [id]
    );
    return resultado.affectedRows > 0;
  }

};

module.exports = Reparacion;
