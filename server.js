// ============================================
// Servidor P2 Web - Node.js + Express + MySQL (XAMPP)
// ============================================
const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const cors = require('cors');
const path = require('path');

const app = express();
const PUERTO = 3000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ============================================
// Configuración de MySQL (XAMPP)
// ============================================
const configDB = {
  host: 'localhost',
  user: 'root',       // Usuario por defecto de XAMPP
  password: '',       // Contraseña vacía por defecto
  database: 'p2web',
  port: 3306,
  waitForConnections: true,
  connectionLimit: 10
};

const pool = mysql.createPool(configDB);

// Probar conexión y crear admin con contraseña encriptada
async function inicializar() {
  try {
    const conexion = await pool.getConnection();
    console.log('Conectado a MySQL (XAMPP) correctamente');
    conexion.release();

    // Asegurarse de que el admin tenga la contraseña encriptada correctamente
    const [admin] = await pool.query(
      "SELECT id, password FROM usuarios WHERE email = 'admin@admin.com'"
    );

    if (admin.length > 0 && admin[0].password === '$2a$10$placeholder') {
      const hash = bcrypt.hashSync('admin123', 10);
      await pool.query(
        "UPDATE usuarios SET password = ? WHERE id = ?",
        [hash, admin[0].id]
      );
      console.log('Contraseña del admin actualizada (admin@admin.com / admin123)');
    }
  } catch (error) {
    console.error('Error al conectar a MySQL:', error.message);
    console.error('Verifica que XAMPP esté corriendo (MySQL iniciado)');
    console.error('Y que hayas ejecutado el archivo database.sql en phpMyAdmin');
    process.exit(1);
  }
}

// ============================================
// RUTAS DE USUARIOS
// ============================================

// POST /api/registro - Crear nuevo usuario
app.post('/api/registro', async (req, res) => {
  try {
    const { nombre, email, password } = req.body;

    if (!nombre || !email || !password) {
      return res.status(400).json({ error: 'Todos los campos son obligatorios' });
    }

    const [existe] = await pool.query(
      'SELECT id FROM usuarios WHERE email = ?',
      [email.toLowerCase().trim()]
    );

    if (existe.length > 0) {
      return res.status(400).json({ error: 'Este correo ya está registrado' });
    }

    const passwordHash = bcrypt.hashSync(password, 10);

    const [resultado] = await pool.query(
      'INSERT INTO usuarios (nombre, email, password, rol) VALUES (?, ?, ?, ?)',
      [nombre.trim(), email.toLowerCase().trim(), passwordHash, 'cliente']
    );

    res.json({
      mensaje: 'Cuenta creada correctamente',
      id: resultado.insertId
    });

  } catch (error) {
    console.error('Error en registro:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

// POST /api/login - Iniciar sesión
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Completa todos los campos' });
    }

    const [filas] = await pool.query(
      'SELECT * FROM usuarios WHERE email = ?',
      [email.toLowerCase().trim()]
    );

    if (filas.length === 0) {
      return res.status(401).json({ error: 'Correo o contraseña incorrectos' });
    }

    const usuario = filas[0];
    const passwordValida = bcrypt.compareSync(password, usuario.password);

    if (!passwordValida) {
      return res.status(401).json({ error: 'Correo o contraseña incorrectos' });
    }

    res.json({
      mensaje: 'Inicio de sesión correcto',
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol
      }
    });

  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

// GET /api/usuarios - Listar usuarios
app.get('/api/usuarios', async (req, res) => {
  try {
    const [usuarios] = await pool.query(
      'SELECT id, nombre, email, rol, fecha_registro FROM usuarios ORDER BY fecha_registro DESC'
    );
    res.json(usuarios);
  } catch (error) {
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

// ============================================
// RUTAS DE REPARACIONES
// ============================================

// GET /api/reparaciones - Listar todas las reparaciones
app.get('/api/reparaciones', async (req, res) => {
  try {
    const [reparaciones] = await pool.query(`
      SELECT r.*, u.nombre AS cliente
      FROM reparaciones r
      LEFT JOIN usuarios u ON r.usuario_id = u.id
      ORDER BY r.fecha_creacion DESC
    `);
    res.json(reparaciones);
  } catch (error) {
    console.error('Error al obtener reparaciones:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

// POST /api/reparaciones - Crear una reparación
app.post('/api/reparaciones', async (req, res) => {
  try {
    const { usuario_id, servicio, dispositivo, precio, estado, descripcion } = req.body;

    if (!servicio || !dispositivo || !precio) {
      return res.status(400).json({ error: 'Servicio, dispositivo y precio son obligatorios' });
    }

    const [resultado] = await pool.query(
      'INSERT INTO reparaciones (usuario_id, servicio, dispositivo, precio, estado, descripcion) VALUES (?, ?, ?, ?, ?, ?)',
      [usuario_id || null, servicio, dispositivo, precio, estado || 'Pendiente', descripcion || null]
    );

    res.json({
      mensaje: 'Reparación creada correctamente',
      id: resultado.insertId
    });

  } catch (error) {
    console.error('Error al crear reparación:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

// PUT /api/reparaciones/:id - Actualizar estado de una reparación
app.put('/api/reparaciones/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;

    if (!['Listo', 'Pendiente', 'Cancelado'].includes(estado)) {
      return res.status(400).json({ error: 'Estado no válido' });
    }

    await pool.query(
      'UPDATE reparaciones SET estado = ? WHERE id = ?',
      [estado, id]
    );

    res.json({ mensaje: 'Reparación actualizada' });

  } catch (error) {
    console.error('Error al actualizar reparación:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

// DELETE /api/reparaciones/:id - Eliminar una reparación
app.delete('/api/reparaciones/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM reparaciones WHERE id = ?', [id]);
    res.json({ mensaje: 'Reparación eliminada' });
  } catch (error) {
    console.error('Error al eliminar reparación:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

// ============================================
// Iniciar servidor
// ============================================
inicializar().then(() => {
  app.listen(PUERTO, () => {
    console.log(`Servidor corriendo en http://localhost:${PUERTO}`);
  });
});
