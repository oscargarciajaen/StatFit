import { obtenerRutinasPorUsuario, crearRutina, obtenerRutinaPorId, borrarEjercicioDeRutina, borrarRutina } from '../almacen.js';
import { implementarMusculos, mostrar, setRutinaObjetivo, init as initUI, destroy as destroyUI } from '../ui.js';
import { obtenerEjercicioPorId, rutaImagen } from '../repdb.js';

export async function renderRutinas(contenedor) {
    const usuario = JSON.parse(sessionStorage.getItem('usuario'));
    if (!usuario) {
        location.hash = '#/login';
        return { destruir() {} };
    }

    contenedor.innerHTML = `
        <section class="rutinas">
            <section class="detalle detalle--oculto" aria-hidden="true">
                <article class="detalle__modal">
                    <h2 class="detalle__nombre"></h2>
                    <p class="detalle__descripcion"></p>
                </article>
            </section>
            <section class="rutinas__contenedor">
                <header class="rutinas__header">
                    <h1 class="contenedor__titulo titulo">Mis Rutinas</h1>
                    <button class="rutinas__btnNueva" type="button" aria-label="Nueva rutina">+</button>
                </header>
                <section class="contenedor__rutina" id="rutina-actual">
                    <p class="rutinas__vacio">No tienes rutinas aún. Pulsa "+" para crear la primera.</p>
                </section>
            </section>
            <!-- Listado oculto para ui.js (selector de ejercicios) -->
            <article class="rutina__listado" style="display: none;"></article>
        </section>
    `;

    const raiz = contenedor.querySelector('.rutinas');
    const rutinaActual = raiz.querySelector('#rutina-actual');
    const btnNueva = raiz.querySelector('.rutinas__btnNueva');

    initUI(contenedor);

    // ---------- Modal detalle ejercicio (desde la rutina) ----------
    const detalleEjercicio = document.createElement('section');
    detalleEjercicio.className = 'detalle detalle--oculto detalle--ejercicio';
    detalleEjercicio.setAttribute('aria-hidden', 'true');
    const modalDetalleEjercicio = document.createElement('article');
    modalDetalleEjercicio.className = 'detalle__modal';
    detalleEjercicio.appendChild(modalDetalleEjercicio);
    contenedor.appendChild(detalleEjercicio);

    function ocultarDetalleEjercicio() {
        detalleEjercicio.classList.add('detalle--oculto');
        detalleEjercicio.setAttribute('aria-hidden', 'true');
        modalDetalleEjercicio.innerHTML = '';
    }

    async function mostrarDetalleEjercicio(slug) {
        const ejercicio = await obtenerEjercicioPorId(slug);
        if (!ejercicio) return;
        modalDetalleEjercicio.innerHTML = '';

        const btnCerrar = document.createElement('button');
        btnCerrar.type = 'button';
        btnCerrar.className = 'detalle__botonVolver';
        btnCerrar.textContent = 'X';
        btnCerrar.addEventListener('click', ocultarDetalleEjercicio);

        const h1 = document.createElement('h1');
        h1.className = 'detalle__nombre';
        h1.textContent = ejercicio.name;

        const img = document.createElement('img');
        img.className = 'detalle__imagen';
        const srcImg = rutaImagen(ejercicio);
        if (srcImg) {
            img.src = srcImg;
            img.alt = ejercicio.name;
        }

        const p = document.createElement('p');
        p.className = 'detalle__descripcion';
        p.textContent = ejercicio.description;

        const creditoEnlace = document.createElement('a');
        creditoEnlace.className = 'detalle__credito';
        creditoEnlace.href = 'https://github.com/RepDB/exercise-dataset';
        creditoEnlace.target = '_blank';
        creditoEnlace.rel = 'noopener noreferrer';
        creditoEnlace.textContent = 'Ejercicio de RepDB (repdb.co)';

        modalDetalleEjercicio.appendChild(btnCerrar);
        modalDetalleEjercicio.appendChild(h1);
        if (srcImg) modalDetalleEjercicio.appendChild(img);
        modalDetalleEjercicio.appendChild(p);
        modalDetalleEjercicio.appendChild(creditoEnlace);

        detalleEjercicio.classList.remove('detalle--oculto');
        detalleEjercicio.setAttribute('aria-hidden', 'false');
    }

    detalleEjercicio.addEventListener('click', (e) => {
        if (e.target === detalleEjercicio) ocultarDetalleEjercicio();
    });

    const onKeyDown = (e) => {
        if (e.key === 'Escape' && !detalleEjercicio.classList.contains('detalle--oculto')) {
            ocultarDetalleEjercicio();
        }
    };
    document.addEventListener('keydown', onKeyDown);

    let rutinaSeleccionadaId = null;
    let modoCrear = false;

    async function handleNuevaRutinaTipo() {
        const tipo = sessionStorage.getItem('nuevaRutinaTipo');
        if (!tipo) return;

        sessionStorage.removeItem('nuevaRutinaTipo');

        try {
            const nombreMap = {
                'calistenia': 'Calistenia',
                'casa': 'Casa',
                'gimnasio': 'Gimnasio'
            };
            const nombre = nombreMap[tipo] || tipo.charAt(0).toUpperCase() + tipo.slice(1);

            const nuevaRutina = await crearRutina({
                usuario_id: usuario.id,
                nombre,
                ejercicios: []
            });

            await mostrarDetalleRutina(nuevaRutina.id);
            setRutinaObjetivo(nuevaRutina.id);

            if (typeof implementarMusculos === 'function') {
                mostrar();
                implementarMusculos();
                const selectTipo = document.querySelector('.filtros__selectorTipo');
                if (selectTipo) {
                    selectTipo.value = tipo;
                }
            }
        } catch (error) {
            console.error('Error creando rutina por tipo:', error);
            cargarRutinas();
        }
    }

    function onRutinaActualizada(e) {
        if (e.detail.rutinaId === rutinaSeleccionadaId) {
            mostrarDetalleRutina(rutinaSeleccionadaId);
        }
    }
    document.addEventListener('rutina-actualizada', onRutinaActualizada);

    await handleNuevaRutinaTipo();

    async function cargarRutinas() {
        try {
            const rutinas = await obtenerRutinasPorUsuario(usuario.id);
            renderListaRutinas(rutinas);
        } catch (error) {
            console.error('Error cargando rutinas:', error);
            rutinaActual.innerHTML = '<p class="rutinas__error">No se pudieron cargar las rutinas</p>';
        }
    }

    function renderListaRutinas(rutinas) {
        rutinaActual.innerHTML = '';

        // Si estamos en modo crear, mostramos el formulario primero
        if (modoCrear) {
            renderFormularioNueva();
            return;
        }

        if (rutinas.length === 0) {
            const vacio = document.createElement('p');
            vacio.className = 'rutinas__vacio';
            vacio.textContent = 'No tienes rutinas aún. Pulsa "+" para crear la primera.';
            rutinaActual.appendChild(vacio);
        } else {
            const ul = document.createElement('ul');
            ul.className = 'rutinas__ul';
            rutinas.forEach(rutina => {
                const li = document.createElement('li');
                li.className = 'rutinas__item';
                li.dataset.id = rutina.id;

                const infoDiv = document.createElement('section');
                infoDiv.className = 'rutinas__item-info';

                const h3 = document.createElement('h3');
                h3.className = 'rutinas__itemNombre';
                h3.textContent = rutina.nombre;

                const span = document.createElement('span');
                span.className = 'rutinas__itemCount';
                span.textContent = `${rutina.ejercicios?.length || 0} ejercicios`;

                infoDiv.appendChild(h3);
                infoDiv.appendChild(span);

                const btnEliminar = document.createElement('button');
                btnEliminar.type = 'button';
                btnEliminar.className = 'rutinas__btnEliminar';
                btnEliminar.setAttribute('aria-label', 'Eliminar rutina');
                btnEliminar.setAttribute('title', 'Eliminar rutina');
                btnEliminar.textContent = '×';

                li.appendChild(infoDiv);
                li.appendChild(btnEliminar);

                infoDiv.addEventListener('click', () => mostrarDetalleRutina(rutina.id));
                btnEliminar.addEventListener('click', async (e) => {
                    e.stopPropagation();
                    if (confirm(`¿Eliminar la rutina "${rutina.nombre}"? Se borrarán también sus ejercicios.`)) {
                        try {
                            await borrarRutina(rutina.id);
                            cargarRutinas();
                        } catch (err) {
                            console.error('Error eliminando rutina:', err);
                            alert('No se pudo eliminar la rutina');
                        }
                    }
                });
                ul.appendChild(li);
            });
            rutinaActual.appendChild(ul);
        }
    }

    function renderFormularioNueva() {
        const form = document.createElement('form');
        form.className = 'rutina__formulario-nueva';
        form.innerHTML = `
            <input type="text" class="rutina__input-nombre" placeholder="Nombre de la rutina" maxlength="40" required autofocus>
            <section class="rutina__form-acciones">
                <button type="submit" class="rutina__btn-aceptar">Añadir</button>
                <button type="button" class="rutina__btn-cancelar">Cancelar</button>
            </section>
        `;
        const input = form.querySelector('.rutina__input-nombre');
        const btnCancelar = form.querySelector('.rutina__btn-cancelar');

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const nombre = input.value.trim();
            if (!nombre) return;

            try {
                const nuevaRutina = await crearRutina({
                    usuario_id: usuario.id,
                    nombre,
                    ejercicios: []
                });
                modoCrear = false;
                await cargarRutinas();
                await mostrarDetalleRutina(nuevaRutina.id);
            } catch (error) {
                console.error('Error creando rutina:', error);
                alert('No se pudo crear la rutina');
            }
        });

        btnCancelar.addEventListener('click', () => {
            modoCrear = false;
            cargarRutinas();
        });

        rutinaActual.appendChild(form);
        input.focus();
    }

    async function mostrarDetalleRutina(rutinaId) {
        try {
            const rutina = await obtenerRutinaPorId(rutinaId);
            if (!rutina) return;

            rutinaSeleccionadaId = rutinaId;
            setRutinaObjetivo(rutinaId);
            renderEjerciciosRutina(rutina.nombre, rutina.ejercicios || []);
        } catch (error) {
            console.error('Error cargando detalle:', error);
        }
    }

    function renderEjerciciosRutina(rutinaNombre, ejercicios) {
        rutinaActual.innerHTML = '';

        // Header con nombre de rutina y botón volver
        const header = document.createElement('header');
        header.className = 'rutina-detalle__header';

        const h2 = document.createElement('h2');
        h2.className = 'rutina-detalle__nombre';
        h2.textContent = rutinaNombre;

        const btnVolver = document.createElement('button');
        btnVolver.type = 'button';
        btnVolver.className = 'rutina-detalle__volver';
        btnVolver.setAttribute('aria-label', 'Volver a lista');
        btnVolver.textContent = '←';

        header.appendChild(h2);
        header.appendChild(btnVolver);
        btnVolver.addEventListener('click', () => {
            rutinaSeleccionadaId = null;
            setRutinaObjetivo(null);
            cargarRutinas();
        });
        rutinaActual.appendChild(header);

        // Botón para añadir ejercicios
        const btnAddEjercicio = document.createElement('button');
        btnAddEjercicio.className = 'rutina-detalle__btn-add';
        btnAddEjercicio.textContent = 'Añadir ejercicio';
        btnAddEjercicio.addEventListener('click', () => {
            mostrar();
            implementarMusculos();
        });
        rutinaActual.appendChild(btnAddEjercicio);

        if (ejercicios.length === 0) {
            const vacio = document.createElement('p');
            vacio.className = 'rutinas__vacio';
            vacio.textContent = 'Esta rutina no tiene ejercicios aún. Pulsa "Añadir ejercicio" para empezar.';
            rutinaActual.appendChild(vacio);
            return;
        }

        ejercicios.forEach((ej, index) => {
            const article = document.createElement('article');
            const esAlternado = index % 2 === 1;
            article.className = esAlternado ? 'rutina__ejercicioAlterno' : 'rutina__ejercicio';

            const p = document.createElement('p');
            p.className = `ejercicio__texto ${esAlternado ? 'ejercicioAlterno__texto' : 'ejercicio__texto'} ejercicio__textoComun`;
            p.textContent = ej.nombre || 'Ejercicio';

            const acciones = document.createElement('div');
            acciones.className = 'rutina-detalle__acciones';

            const btnVer = document.createElement('button');
            btnVer.type = 'button';
            btnVer.className = 'rutina-detalle__btnVer';
            btnVer.dataset.slug = ej.id;
            btnVer.setAttribute('aria-label', 'Ver detalles del ejercicio');
            btnVer.textContent = 'Detalles';

            const btnEliminar = document.createElement('button');
            btnEliminar.type = 'button';
            btnEliminar.className = 'rutina-detalle__btnEliminar';
            btnEliminar.dataset.index = index;
            btnEliminar.setAttribute('aria-label', 'Eliminar ejercicio');
            btnEliminar.textContent = '×';

            acciones.appendChild(btnVer);
            acciones.appendChild(btnEliminar);

            article.appendChild(p);
            article.appendChild(acciones);

            btnVer.addEventListener('click', (e) => {
                e.stopPropagation();
                mostrarDetalleEjercicio(ej.id);
            });

            btnEliminar.addEventListener('click', async (e) => {
                e.stopPropagation();
                if (confirm('¿Eliminar este ejercicio de la rutina?')) {
                    try {
                        await borrarEjercicioDeRutina(rutinaSeleccionadaId, index);
                        const rutinaActualizada = await obtenerRutinaPorId(rutinaSeleccionadaId);
                        renderEjerciciosRutina(rutinaActualizada.nombre, rutinaActualizada.ejercicios || []);
                        await cargarRutinas();
                    } catch (err) {
                        console.error('Error eliminando ejercicio:', err);
                        alert('No se pudo eliminar el ejercicio');
                    }
                }
            });
            rutinaActual.appendChild(article);
        });
    }

    btnNueva.addEventListener('click', () => {
        modoCrear = true;
        cargarRutinas();
    });

    await cargarRutinas();

    return {
        destruir() {
            destroyUI();
            document.removeEventListener('rutina-actualizada', onRutinaActualizada);
            document.removeEventListener('keydown', onKeyDown);
        }
    };
}