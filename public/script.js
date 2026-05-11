// ============================================
// REGISTRO
// ============================================
const form = document.getElementById('formRegistro');
const mensaje = document.getElementById('mensaje');

form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nombre = document.getElementById('nombre').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    mensaje.style.color = '#333';
    mensaje.textContent = 'Procesando...';

    try {
        const respuesta = await fetch('http://localhost:3000/api/registro', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nombre, email, password })
        });

        const data = await respuesta.json();

        if (!respuesta.ok) {
            mensaje.style.color = 'red';
            mensaje.textContent = data.error || 'Error al registrar';
            return;
        }

        mensaje.style.color = 'green';
        mensaje.textContent = 'Registro exitoso. Redirigiendo al login...';

        // Después del registro, ir al login (NO al admin directamente)
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);

    } catch (error) {
        mensaje.style.color = 'red';
        mensaje.textContent = 'No se pudo conectar al servidor';
        console.error(error);
    }
});
