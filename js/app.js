import { Router } from './router.js';
import { renderEjercicios } from './views/ejercicios.js';
import { renderRutinas } from './views/rutinas.js';
import { renderContacto } from './views/contacto.js';
import { renderRegistro } from './views/registro.js';
import { renderLogin } from './views/login.js';
import { renderCalorias } from './views/calorias.js';
import { renderPerfil } from './views/perfil.js';
import { renderInicio } from './views/inicio.js';

const router = new Router('app');

router.register('/', renderInicio);

router.register('/ejercicios', renderEjercicios);

router.register('/rutinas', renderRutinas, { requiereSesion: true });

router.register('/contacto', renderContacto);
router.register('/registro', renderRegistro);
router.register('/login', renderLogin);
router.register('/calorias', renderCalorias);
router.register('/perfil', renderPerfil, { requiereSesion: true });

router.register('*', (contenedor) => {
    const seccion = document.createElement('section');
    seccion.className = 'error404';

    const titulo = document.createElement('h1');
    titulo.className = 'error404__titulo';
    titulo.textContent = '404';

    const mensaje = document.createElement('p');
    mensaje.className = 'error404__mensaje';
    mensaje.textContent = 'Página no encontrada';

    const ayuda = document.createElement('p');
    ayuda.className = 'error404__ayuda';
    ayuda.textContent = 'La dirección no existe o se ha movido. ¡Vuelve al entrenamiento!';

    const enlace = document.createElement('a');
    enlace.className = 'error404__boton';
    enlace.href = '#/';
    enlace.textContent = 'Volver al inicio';

    seccion.append(titulo, mensaje, ayuda, enlace);
    contenedor.appendChild(seccion);

    return { destruir() {} };
});

document.querySelectorAll('.logo').forEach((logo) => {
    logo.addEventListener('click', () => {
        location.hash = '#/';
    });
});

router.iniciar();
