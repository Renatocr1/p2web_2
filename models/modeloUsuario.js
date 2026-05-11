// ============================================
// Model de Usuarios
// Archivo: models/modeloUsuario.js
// ============================================
const bcrypt = require('bcryptjs');
const { pool } = require('../db/conexion');

const Usuario = {

  // Buscar un usuario por su email (incluye password)
  async buscarPorEmail(email) {
    const [filas] = await pool.query(
      'SELECT id, nombre, email, password, rol, fecha_registro FROM usuarios WHERE email = ?',
      [email.toLowerCase().trim()]
    );
    return filas.length > 0 ? filas[0] : null;
  },

  // Buscar un usuario por su ID (sin password)
  async buscarPorId(id) {
    const [filas] = await pool.query(
      'SELECT id, nombre, email, rol, fecha_registro FROM usuarios WHERE id = ?',
      [id]
    );
    return filas.length > 0 ? filas[0] : null;
  },

  // Verificar si un email ya existe
  async emailExiste(email) {
    const [filas] = await pool.query(
      'SELECT id FROM usuarios WHERE email = ?',
      [email.toLowerCase().trim()]
    );
    return filas.length > 0;
  },

  // Crear un nuevo usuario (encripta la contraseña)
  async crear({ nombre, email, password, rol = 'cliente' }) {
    const passwordHash = bcrypt.hashSync(password, 10);
    const [resultado] = await pool.query(
      'INSERT INTO usuarios (nombre, email, password, rol) VALUES (?, ?, ?, ?)',
      [nombre.trim(), email.toLowerCase().trim(), passwordHash, rol]
    );
    return resultado.insertId;
  },

  // Validar credenciales de login
  async validarLogin(email, password) {
    const usuario = await this.buscarPorEmail(email);
    if (!usuario) return null;

    const passwordValida = bcrypt.compareSync(password, usuario.password);
    if (!passwordValida) return null;

    delete usuario.password;
    return usuario;
  },

  // Listar todos los usuarios
  async listarTodos() {
    const [filas] = await pool.query(
      'SELECT id, nombre, email, rol, fecha_registro FROM usuarios ORDER BY fecha_registro DESC'
    );
    return filas;
  },

  // Eliminar usuario por ID
  async eliminar(id) {
    const [resultado] = await pool.query(
      'DELETE FROM usuarios WHERE id = ?',
      [id]
    );
    return resultado.affectedRows > 0;
  }

};

module.exports = Usuario;
