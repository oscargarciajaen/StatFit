import { Router } from './router.js';
import { renderEjercicios } from './views/ejercicios.js';
import { renderRutinas } from './views/rutinas.js';
import { renderContacto } from './views/contacto.js';
import { renderRegistro } from './views/registro.js';
import { renderLogin } from './views/login.js';
import { renderCalorias } from './views/calorias.js';
import { renderPerfil } from './views/perfil.js';

const router = new Router('app');

router.register('/', () => {
    const contenedor = document.getElementById('app');
    contenedor.innerHTML = `
        <section class="inicio__seccionBotones">
            <article class="seccionBotones__portada seccionBotones__principal">
                <h1 class="portada__titulo titulo" style="font-size: var(--font-size-3xl);"><span class="titulo__textoLargo">Es el momento de tu cambio físico</span></h1>
                <p class="portada__subtitulo subtitulo" style="font-size: 1.44rem;"><span class="titulo__textoLargo">Guarda tu progreso registrando tus ejercicios</span><span class="titulo__textoCorto">Registra tu progreso</span></p>
            </article>
            <article class="seccionBotones__acciones">
                <a href="#/registro" class="acciones__botonPrimario" data-link>Registrarse</a>
            </article>
        </section>
        <section class="inicio__seccionEjercicios">
            <section class="seccionEjercicios__crearRutina">
                <h2 class="crearRutina__titulo titulo" style="font-size: var(--font-size-2xl);"><span class="titulo__textoLargo">Tipos de rutina</span><span class="titulo__textoCorto">Rutinas</span></h2>
                <section class="crearRutina__rutinas">
                    <article class="tipos__tarjeta">
                        <img class="tipos__imagen" src="assets/calisteniaOscuro.png" alt="Calistenia" style="width: 50%; height: auto;">
                        <p class="tipos__subtitulo subtitulo" style="font-size: var(--font-size-lg);">Calistenia</p>
                        <p class="tipos__descripcion" style="font-size: var(--font-size-md);"><span class="titulo__textoLargo">Entrena con tu propio peso corporal, sin necesidad de equipamiento.</span><span class="titulo__textoCorto">Entrena con tu peso</span></p>
                    </article>
                    <article class="tipos__tarjeta">
                        <img class="tipos__imagen" src="assets/casaOscuro.png" alt="Casa" style="width: 50%; height: auto;">
                        <p class="tipos__subtitulo subtitulo" style="font-size: var(--font-size-lg);">Casa</p>
                        <p class="tipos__descripcion" style="font-size: var(--font-size-md);"><span class="titulo__textoLargo">Rutinas diseñadas para hacer en casa con materiales cotidianos.</span><span class="titulo__textoCorto">Rutinas en casa</span></p>
                    </article>
                    <article class="tipos__tarjeta">
                        <img class="tipos__imagen" src="assets/gimnasioOscuro.png" alt="Gimnasio" style="width: 50%; height: auto;">
                        <p class="tipos__subtitulo subtitulo" style="font-size: var(--font-size-lg);">Gimnasio</p>
                        <p class="tipos__descripcion" style="font-size: var(--font-size-md);"><span class="titulo__textoLargo">Entrenamiento dirigido con máquinas y pesas en el gimnasio.</span><span class="titulo__textoCorto">Entrena en gimnasio</span></p>
                    </article>
                </section>
            </section>
            <section class="inicio__seccionCalorias">
                <h2 class="seccionCalorias__titulo titulo">Calorías</h2>
                <article class="seccionCalorias__diarias">
                    <section class="diarias__resumen">
                        <p class="diarias__calorias etiquetaCalorias">Calorías Diarias</p>
                        <p class="diarias__calorias etiquetaCalorias">1850/2400Kcal</p>
                    </section>
                    <progress class="diarias__barra" value="70" max="100"> 70% </progress>
                </article>
                <article class="seccionCalorias__personales">
                    <p class="personales__calorias etiquetaCalorias">Calorías gastadas</p>
                    <p class="personales__calorias etiquetaCalorias">152Kcal</p>
                </article>
            </section>
        </section>
    `;

    const btnRegistro = contenedor.querySelector('.acciones__botonPrimario');

    const handler = (e) => {
        e.preventDefault();
        if (sessionStorage.getItem('usuario')) {
            router.navegar('#/perfil');
        } else {
            router.navegar('#/registro');
        }
    };

    btnRegistro.addEventListener('click', handler);

    return { destruir() {
        btnRegistro.removeEventListener('click', handler);
    } };
});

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
