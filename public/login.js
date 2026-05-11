// ============================================
// LOGIN (Inicio de sesión)
// ============================================
const form = document.getElementById('formLogin');
const mensaje = document.getElementById('mensaje');

form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    mensaje.style.color = '#333';
    mensaje.textContent = 'Verificando...';

    try {
        const respuesta = await fetch('http://localhost:3000/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await respuesta.json();

        if (!respuesta.ok) {
            mensaje.style.color = 'red';
            mensaje.textContent = data.error || 'Error al iniciar sesión';
            return;
        }

        // Guardar la sesión del usuario
        localStorage.setItem('usuario', JSON.stringify(data.usuario));

        mensaje.style.color = 'green';
        mensaje.textContent = 'Bienvenido ' + data.usuario.nombre + '. Redirigiendo...';

        // Ir al panel de admin
        setTimeout(() => {
            window.location.href = 'admin.html';
        }, 1000);

    } catch (error) {
        mensaje.style.color = 'red';
        mensaje.textContent = 'No se pudo conectar al servidor';
        console.error(error);
    }
});
