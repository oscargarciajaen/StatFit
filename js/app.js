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

router.register('/rutinas', renderRutinas);

router.register('/contacto', renderContacto);
router.register('/registro', renderRegistro);
router.register('/login', renderLogin);
router.register('/calorias', renderCalorias);
router.register('/perfil', renderPerfil, { requiereSesion: true });

router.register('*', () => {
    const contenedor = document.getElementById('app');
    contenedor.innerHTML = '<h1>404 - Página no encontrada</h1>';
    return { destruir() {} };
});

document.querySelector('.logo').addEventListener('click', () => {
    location.hash = '#/';
});

router.iniciar();
