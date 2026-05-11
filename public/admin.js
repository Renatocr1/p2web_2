// ============================================
// admin.js - Lógica del panel administrador
// ============================================

// ----------------------------------------
// Verificar sesión iniciada
// ----------------------------------------
const usuario = JSON.parse(localStorage.getItem('usuario') || 'null');

if (!usuario) {
    alert('Debes iniciar sesión');
    window.location.href = 'login.html';
} else {
    document.getElementById('nombreUsuario').textContent = usuario.nombre || 'Administrador';
    document.getElementById('emailUsuario').textContent = usuario.email || '';
}

// ----------------------------------------
// Cerrar sesión
// ----------------------------------------
function cerrarSesion() {
    localStorage.removeItem('usuario');
    window.location.href = 'login.html';
}

// ----------------------------------------
// Cargar y mostrar todas las reparaciones
// ----------------------------------------
async function cargarReparaciones() {
    try {
        const respuesta = await fetch('/api/reparaciones');
        const reparaciones = await respuesta.json();

        const lista = document.getElementById('listaReparaciones');

        if (reparaciones.length === 0) {
            lista.innerHTML = '<p style="text-align: center; color: white;">No hay reparaciones registradas</p>';
            return;
        }

        lista.innerHTML = reparaciones.map(r => {
            // Colores según estado
            let color = '#666';
            if (r.estado === 'Listo') color = 'green';
            if (r.estado === 'Pendiente') color = 'orange';
            if (r.estado === 'Cancelado') color = 'red';

            return `
                <div style="background: white; margin: 10px auto; padding: 15px; border-radius: 10px; max-width: 800px; box-shadow: 0 2px 6px rgba(0,0,0,0.1);">
                    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
                        <div style="flex: 1; min-width: 250px;">
                            <strong>${r.servicio}</strong> - ${r.dispositivo}
                            <br>
                            <small style="color: #666;">${r.descripcion || 'Sin descripción'}</small>
                        </div>
                        <div style="text-align: right;">
                            <div>$${r.precio}</div>
                            <div style="color: ${color}; font-weight: bold; margin: 5px 0;">${r.estado}</div>
                            <div style="display: flex; gap: 5px; justify-content: flex-end; flex-wrap: wrap;">
                                <button onclick="abrirModalEditar(${r.id})"
                                        style="background: #007bff; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; font-weight: bold;">
                                    Editar
                                </button>
                                <button onclick="eliminarReparacion(${r.id})"
                                        style="background: #dc3545; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; font-weight: bold;">
                                    Eliminar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

    } catch (error) {
        console.error('Error al cargar reparaciones:', error);
        document.getElementById('listaReparaciones').innerHTML =
            '<p style="text-align: center; color: red;">Error al conectar con el servidor</p>';
    }
}

// ----------------------------------------
// AGREGAR reparación (formulario principal)
// ----------------------------------------
document.getElementById('formReparacion').addEventListener('submit', async (e) => {
    e.preventDefault();

    const servicio = document.getElementById('servicio').value.trim();
    const dispositivo = document.getElementById('dispositivo').value.trim();
    const precio = parseInt(document.getElementById('precio').value);
    const estado = document.getElementById('estado').value;
    const descripcion = document.getElementById('descripcion').value.trim();

    const mensajeDiv = document.getElementById('mensajeForm');
    mensajeDiv.className = 'mensaje-feedback';
    mensajeDiv.textContent = '';

    if (!servicio || !dispositivo || isNaN(precio)) {
        mensajeDiv.className = 'mensaje-feedback error';
        mensajeDiv.textContent = 'Servicio, dispositivo y precio son obligatorios';
        return;
    }

    try {
        const respuesta = await fetch('/api/reparaciones', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ servicio, dispositivo, precio, estado, descripcion })
        });

        const data = await respuesta.json();

        if (!respuesta.ok) {
            mensajeDiv.className = 'mensaje-feedback error';
            mensajeDiv.textContent = data.error || 'Error al agregar reparación';
            return;
        }

        mensajeDiv.className = 'mensaje-feedback exito';
        mensajeDiv.textContent = 'Reparación agregada correctamente';
        document.getElementById('formReparacion').reset();

        cargarReparaciones();

        setTimeout(() => {
            mensajeDiv.className = 'mensaje-feedback';
            mensajeDiv.textContent = '';
        }, 3000);

    } catch (error) {
        console.error('Error al agregar reparación:', error);
        mensajeDiv.className = 'mensaje-feedback error';
        mensajeDiv.textContent = 'Error al conectar con el servidor';
    }
});

// ----------------------------------------
// ABRIR modal de edición (carga los datos actuales)
// ----------------------------------------
async function abrirModalEditar(id) {
    try {
        // Obtener los datos actuales de la reparación
        const respuesta = await fetch(`/api/reparaciones/${id}`);
        const reparacion = await respuesta.json();

        if (!respuesta.ok) {
            alert(reparacion.error || 'Error al cargar la reparación');
            return;
        }

        // Cargar los datos en el formulario del modal
        document.getElementById('editId').value = reparacion.id;
        document.getElementById('editServicio').value = reparacion.servicio;
        document.getElementById('editDispositivo').value = reparacion.dispositivo;
        document.getElementById('editPrecio').value = reparacion.precio;
        document.getElementById('editEstado').value = reparacion.estado;
        document.getElementById('editDescripcion').value = reparacion.descripcion || '';

        // Mostrar el modal
        document.getElementById('modalEditar').classList.add('activo');

    } catch (error) {
        console.error('Error al cargar reparación:', error);
        alert('Error al conectar con el servidor');
    }
}

// ----------------------------------------
// CERRAR modal de edición
// ----------------------------------------
function cerrarModal() {
    document.getElementById('modalEditar').classList.remove('activo');
    document.getElementById('mensajeEditar').className = 'mensaje-feedback';
    document.getElementById('mensajeEditar').textContent = '';
}

// Cerrar al hacer clic fuera del modal
document.getElementById('modalEditar').addEventListener('click', (e) => {
    if (e.target.id === 'modalEditar') {
        cerrarModal();
    }
});

// ----------------------------------------
// GUARDAR cambios del modal de edición
// ----------------------------------------
document.getElementById('formEditar').addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = document.getElementById('editId').value;
    const servicio = document.getElementById('editServicio').value.trim();
    const dispositivo = document.getElementById('editDispositivo').value.trim();
    const precio = parseInt(document.getElementById('editPrecio').value);
    const estado = document.getElementById('editEstado').value;
    const descripcion = document.getElementById('editDescripcion').value.trim();

    const mensajeDiv = document.getElementById('mensajeEditar');
    mensajeDiv.className = 'mensaje-feedback';
    mensajeDiv.textContent = '';

    if (!servicio || !dispositivo || isNaN(precio)) {
        mensajeDiv.className = 'mensaje-feedback error';
        mensajeDiv.textContent = 'Servicio, dispositivo y precio son obligatorios';
        return;
    }

    try {
        const respuesta = await fetch(`/api/reparaciones/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ servicio, dispositivo, precio, estado, descripcion })
        });

        const data = await respuesta.json();

        if (!respuesta.ok) {
            mensajeDiv.className = 'mensaje-feedback error';
            mensajeDiv.textContent = data.error || 'Error al actualizar';
            return;
        }

        mensajeDiv.className = 'mensaje-feedback exito';
        mensajeDiv.textContent = 'Reparación actualizada correctamente';

        // Recargar la lista
        cargarReparaciones();

        // Cerrar el modal después de 1 segundo
        setTimeout(cerrarModal, 1000);

    } catch (error) {
        console.error('Error al actualizar reparación:', error);
        mensajeDiv.className = 'mensaje-feedback error';
        mensajeDiv.textContent = 'Error al conectar con el servidor';
    }
});

// ----------------------------------------
// ELIMINAR reparación
// ----------------------------------------
async function eliminarReparacion(id) {
    if (!confirm('¿Seguro que quieres eliminar esta reparación?')) return;

    try {
        const respuesta = await fetch(`/api/reparaciones/${id}`, {
            method: 'DELETE'
        });

        if (respuesta.ok) {
            cargarReparaciones();
        } else {
            alert('Error al eliminar la reparación');
        }
    } catch (error) {
        console.error('Error al eliminar:', error);
        alert('Error al conectar con el servidor');
    }
}

// ----------------------------------------
// Cargar reparaciones al abrir la página
// ----------------------------------------
cargarReparaciones();
