// ============================================
// PROTEGER LA PÁGINA: si no hay sesión, redirigir al login
// ============================================
const usuario = JSON.parse(localStorage.getItem('usuario'));

if (!usuario) {
    // No ha iniciado sesión, mandarlo al login
    window.location.href = 'login.html';
}

// Mostrar nombre y email del usuario logueado
if (usuario) {
    document.getElementById('nombreUsuario').textContent = usuario.nombre;
    document.getElementById('emailUsuario').textContent = usuario.email;
}

// ============================================
// CERRAR SESIÓN
// ============================================
function cerrarSesion() {
    if (confirm('¿Cerrar sesión?')) {
        localStorage.removeItem('usuario');
        window.location.href = 'login.html';
    }
}

// ============================================
// CARGAR LAS REPARACIONES DESDE EL SERVIDOR
// ============================================
async function cargarReparaciones() {
    try {
        const respuesta = await fetch('http://localhost:3000/api/reparaciones');
        const reparaciones = await respuesta.json();

        const contenedor = document.getElementById('listaReparaciones');

        if (reparaciones.length === 0) {
            contenedor.innerHTML = '<p style="text-align: center; color: white;">No hay reparaciones registradas</p>';
            return;
        }

        contenedor.innerHTML = reparaciones.map(r => {
            let color = 'black';
            if (r.estado === 'Listo') color = 'blue';
            else if (r.estado === 'Pendiente') color = 'orange';
            else if (r.estado === 'Cancelado') color = 'red';

            return `
                <div class="Datos">
                    <span>${r.servicio}</span>
                    <span>${r.dispositivo}</span>
                    <span>$${r.precio}</span>
                    <span style="color: ${color};">${r.estado}</span>
                    <button onclick="verDetalles(${r.id})">Ver Detalles</button>
                </div>
            `;
        }).join('');

    } catch (error) {
        console.error('Error al cargar reparaciones:', error);
        document.getElementById('listaReparaciones').innerHTML =
            '<p style="text-align: center; color: red;">Error al conectar con el servidor</p>';
    }
}

function verDetalles(id) {
    alert('Mostrando detalles de la reparación #' + id);
}

// Cargar al iniciar
cargarReparaciones();
