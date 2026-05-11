// ============================================
// Controller de Reparaciones
// Archivo: controllers/reparacionController.js
// ============================================
const Reparacion = require('../models/modeloReparacion');

const reparacionController = {

  // GET /api/reparaciones - Listar todas
  async listar(req, res) {
    try {
      const reparaciones = await Reparacion.listarTodas();
      res.json(reparaciones);
    } catch (error) {
      console.error('Error al listar reparaciones:', error);
      res.status(500).json({ error: 'Error en el servidor' });
    }
  },

  // GET /api/reparaciones/:id - Obtener una reparación
  async obtenerPorId(req, res) {
    try {
      const { id } = req.params;
      const reparacion = await Reparacion.buscarPorId(id);

      if (!reparacion) {
        return res.status(404).json({ error: 'Reparación no encontrada' });
      }

      res.json(reparacion);
    } catch (error) {
      console.error('Error al buscar reparación:', error);
      res.status(500).json({ error: 'Error en el servidor' });
    }
  },

  // POST /api/reparaciones - Crear nueva
  async crear(req, res) {
    try {
      const { usuario_id, servicio, dispositivo, precio, estado, descripcion } = req.body;

      if (!servicio || !dispositivo || precio === undefined) {
        return res.status(400).json({ error: 'Servicio, dispositivo y precio son obligatorios' });
      }

      const id = await Reparacion.crear({
        usuario_id, servicio, dispositivo, precio, estado, descripcion
      });

      res.json({ mensaje: 'Reparación creada correctamente', id });
    } catch (error) {
      console.error('Error al crear reparación:', error);
      res.status(500).json({ error: 'Error en el servidor' });
    }
  },

  // PUT /api/reparaciones/:id - Actualizar TODOS los campos (NUEVO)
  async actualizar(req, res) {
    try {
      const { id } = req.params;
      const { servicio, dispositivo, precio, estado, descripcion } = req.body;

      // Validaciones
      if (!servicio || !dispositivo || precio === undefined) {
        return res.status(400).json({ error: 'Servicio, dispositivo y precio son obligatorios' });
      }

      const estadosValidos = ['Listo', 'Pendiente', 'Cancelado'];
      if (!estadosValidos.includes(estado)) {
        return res.status(400).json({ error: 'Estado inválido. Debe ser: Listo, Pendiente o Cancelado' });
      }

      const actualizado = await Reparacion.actualizar(id, {
        servicio,
        dispositivo,
        precio,
        estado,
        descripcion: descripcion || ''
      });

      if (!actualizado) {
        return res.status(404).json({ error: 'Reparación no encontrada' });
      }

      res.json({ mensaje: 'Reparación actualizada correctamente' });
    } catch (error) {
      console.error('Error al actualizar reparación:', error);
      res.status(500).json({ error: 'Error en el servidor' });
    }
  },

  // DELETE /api/reparaciones/:id - Eliminar
  async eliminar(req, res) {
    try {
      const { id } = req.params;
      const eliminado = await Reparacion.eliminar(id);

      if (!eliminado) {
        return res.status(404).json({ error: 'Reparación no encontrada' });
      }

      res.json({ mensaje: 'Reparación eliminada correctamente' });
    } catch (error) {
      console.error('Error al eliminar reparación:', error);
      res.status(500).json({ error: 'Error en el servidor' });
    }
  }

};

module.exports = reparacionController;
