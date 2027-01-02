import { obtenerRutinasPorUsuario, obtenerRutinaPorId, actualizarRutina } from '../almacen.js';
import { init as initUI, destroy as destroyUI } from '../ui.js';
import { obtenerEjercicios, obtenerEtiquetas, rutaImagen } from '../repdb.js';
import { obtenerUsuario } from '../sesion.js';



export async function renderEjercicios(contenedor) {
    contenedor.innerHTML = '';

    // ---------- Contenido principal ----------
    const seccionBotones = document.createElement('section');
    seccionBotones.className = 'inicio__seccionBotones';

    const portada = document.createElement('article');
    portada.className = 'seccionBotones__portada';
    const h1Portada = document.createElement('h1');
    h1Portada.className = 'portada__titulo titulo';
    h1Portada.style.fontSize = 'var(--font-size-3xl)';
    h1Portada.textContent = 'Crea aquí tus propios entrenamientos';
    const pPortada = document.createElement('p');
    pPortada.className = 'portada__subtitulo subtitulo';
    pPortada.style.fontSize = 'var(--font-size-xl)';
    pPortada.textContent = 'Registra aquí tus entrenamientos para mantener un seguimiento';
    portada.appendChild(h1Portada);
    portada.appendChild(pPortada);
    seccionBotones.appendChild(portada);

    const acciones = document.createElement('article');
    acciones.className = 'seccionBotones__acciones';
    const btnRutinas = document.createElement('a');
    btnRutinas.href = '#/rutinas';
    btnRutinas.className = 'acciones__botonPrimario';
    btnRutinas.textContent = 'Rutinas';
    acciones.appendChild(btnRutinas);
    seccionBotones.appendChild(acciones);

    const seccionEjercicios = document.createElement('section');
    seccionEjercicios.className = 'inicio__seccionEjercicios';

    const crearRutina = document.createElement('section');
    crearRutina.className = 'seccionEjercicios__crearRutina';
    const h2Crear = document.createElement('h2');
    h2Crear.className = 'crearRutina__titulo titulo';
    h2Crear.style.fontSize = 'var(--font-size-2xl)';
    h2Crear.style.marginBottom = 'var(--space-xl)';
    h2Crear.textContent = 'Creación de rutinas';
    crearRutina.appendChild(h2Crear);

    const rutinas = document.createElement('section');
    rutinas.className = 'crearRutina__rutinas';

    const tarjetas = [
        {
            img: 'assets/calisteniaOscuro.png',
            alt: 'Calistenia',
        },
        {
            img: 'assets/casaOscuro.png',
            alt: 'Casa',
        },
        {
            img: 'assets/gimnasioOscuro.png',
            alt: 'Gimnasio',
        },
    ];

    const nombreMap = {
        'calistenia': 'Calistenia',
        'casa': 'Casa',
        'gimnasio': 'Gimnasio'
    };

    tarjetas.forEach(({ img, alt }) => {
        const tarjeta = document.createElement('article');
        tarjeta.className = 'tipos__tarjeta';
        tarjeta.style.cursor = 'pointer';
        tarjeta.tabIndex = 0;
        tarjeta.setAttribute('role', 'button');
        tarjeta.dataset.tipo = alt.toLowerCase();
        tarjeta.dataset.nombre = nombreMap[alt.toLowerCase()] || alt;

        const aviso = document.createElement('p');
        aviso.className = 'tipos__tarjeta-aviso';
        aviso.hidden = true;
        aviso.style.color = 'var(--color-error)';
        aviso.style.textAlign = 'center';
        aviso.style.margin = 'var(--space-m) 0 0';
        aviso.textContent = 'La rutina ya está creada';

        tarjeta.addEventListener('click', async () => {
            const usuario = obtenerUsuario();
            if (!usuario) {
                alert('Debes estar registrado para crear una rutina. Inicia sesión o regístrate.');
                return;
            }

            const nombre = tarjeta.dataset.nombre;

            try {
                const misRutinas = await obtenerRutinasPorUsuario(usuario.id);
                const yaExiste = misRutinas.some(r => r.nombre === nombre);
                if (yaExiste) {
                    marcarTarjetaCreada(tarjeta);
                    return;
                }
            } catch {
                // Si falla la consulta, dejamos continuar
            }

            sessionStorage.setItem('nuevaRutinaTipo', alt.toLowerCase());
            location.hash = '#/rutinas';
        });

        // Intro y Espacio activan la tarjeta igual que el clic
        tarjeta.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                tarjeta.click();
            }
        });

        const imagen = document.createElement('img');
        imagen.className = 'tipos__imagen';
        imagen.src = img;
        imagen.alt = alt;
        imagen.style.display = 'block';
        imagen.style.margin = '0 auto';
        imagen.style.width = '70%';
        imagen.style.height = 'auto';
        tarjeta.appendChild(imagen);
        tarjeta.appendChild(aviso);

        rutinas.appendChild(tarjeta);
    });

    function marcarTarjetaCreada(tarjeta) {
        tarjeta.setAttribute('aria-disabled', 'true');
        tarjeta.tabIndex = -1;
        tarjeta.style.cursor = 'default';
        tarjeta.style.opacity = '0.5';
        const aviso = tarjeta.querySelector('.tipos__tarjeta-aviso');
        aviso.hidden = false;
    }

    async function actualizarTarjetas() {
        const usuario = obtenerUsuario();
        if (!usuario) return;
        try {
            const misRutinas = await obtenerRutinasPorUsuario(usuario.id);
            rutinas.querySelectorAll('.tipos__tarjeta').forEach((tarjeta) => {
                const nombre = tarjeta.dataset.nombre;
                if (misRutinas.some(r => r.nombre === nombre)) {
                    marcarTarjetaCreada(tarjeta);
                }
            });
        } catch {
            // Si falla la consulta, no deshabilitamos ninguna tarjeta
        }
    }

    actualizarTarjetas();

    crearRutina.appendChild(rutinas);

    const listado = document.createElement('section');
    listado.className = 'rutina__listado';

    const buscador = document.createElement('section');
    buscador.className = 'buscador';
    const inputBuscador = document.createElement('input');
    inputBuscador.type = 'text';
    inputBuscador.placeholder = 'Buscar ejercicio...';
    inputBuscador.className = 'buscador__campo';
    buscador.appendChild(inputBuscador);
    listado.appendChild(buscador);

    const filtros = document.createElement('section');
    filtros.className = 'filtros';

    const etiquetas = await obtenerEtiquetas();

    const selectGrupo = document.createElement('select');
    selectGrupo.className = 'filtros__selectorGrupo';
    const opTodosGrupo = document.createElement('option');
    opTodosGrupo.value = '';
    opTodosGrupo.textContent = 'Todos';
    opTodosGrupo.selected = true;
    selectGrupo.appendChild(opTodosGrupo);
    const opGrupo = document.createElement('option');
    opGrupo.value = '';
    opGrupo.textContent = 'Seleccionar grupo...';
    opGrupo.disabled = true;
    opGrupo.hidden = true;
    selectGrupo.appendChild(opGrupo);
    Object.entries(etiquetas.body_part || {}).forEach(([valor, texto]) => {
        const o = document.createElement('option');
        o.value = valor;
        o.textContent = texto;
        selectGrupo.appendChild(o);
    });

    const selectTipo = document.createElement('select');
    selectTipo.className = 'filtros__selectorTipo';
    const opTodosTipo = document.createElement('option');
    opTodosTipo.value = '';
    opTodosTipo.textContent = 'Todos';
    opTodosTipo.selected = true;
    selectTipo.appendChild(opTodosTipo);
    const opTipo = document.createElement('option');
    opTipo.value = '';
    opTipo.textContent = 'Seleccionar tipo...';
    opTipo.disabled = true;
    opTipo.hidden = true;
    selectTipo.appendChild(opTipo);
    Object.entries(etiquetas.category || {}).forEach(([valor, texto]) => {
        const o = document.createElement('option');
        o.value = valor;
        o.textContent = texto;
        selectTipo.appendChild(o);
    });

    const btnFiltrar = document.createElement('button');
    btnFiltrar.type = 'button';
    btnFiltrar.textContent = 'Filtrar';
    btnFiltrar.className = 'filtros__boton';

    filtros.appendChild(selectGrupo);
    filtros.appendChild(selectTipo);
    filtros.appendChild(btnFiltrar);
    listado.appendChild(filtros);

    const btnVolver = document.createElement('p');
    btnVolver.textContent = 'X';
    btnVolver.className = 'detalle__botonVolver';
    btnVolver.style.display = 'none';
    listado.appendChild(btnVolver);

    const ul = document.createElement('ul');
    ul.className = 'listado__lista';
    listado.appendChild(ul);

    crearRutina.appendChild(listado);
    seccionEjercicios.appendChild(crearRutina);

    const seccionPeso = document.createElement('section');
    seccionPeso.className = 'inicio__seccionPeso';
    seccionPeso.style.marginBottom = 'var(--space-xl)';
    const h2Peso = document.createElement('h2');
    h2Peso.className = 'seccionPeso__titulo titulo';
    h2Peso.style.fontSize = 'var(--font-size-2xl)';
    h2Peso.textContent = 'Adición de pesos';
    seccionPeso.appendChild(h2Peso);

    const rutinasContainer = document.createElement('section');
    rutinasContainer.className = 'peso__rutinas-container';
    seccionPeso.appendChild(rutinasContainer);

    const verTodasBtn = document.createElement('button');
    verTodasBtn.className = 'peso__ver-todas';
    verTodasBtn.type = 'button';
    verTodasBtn.textContent = 'Ver todas las rutinas';
    verTodasBtn.style.display = 'none';
    seccionPeso.appendChild(verTodasBtn);

    // Contenedor para el formulario de pesos (se muestra al clickar una rutina)
    const pesosFormContainer = document.createElement('section');
    pesosFormContainer.className = 'peso__overlay';
    pesosFormContainer.style.display = 'none';
    // Se cuelga del body para que ningún contenedor padre afecte a su posición
    document.body.appendChild(pesosFormContainer);

    seccionEjercicios.appendChild(seccionPeso);

    async function cargarRutinasPeso() {
        const usuario = obtenerUsuario();
        if (!usuario) {
            rutinasContainer.innerHTML = '<p class="peso__aviso">Inicia sesión para ver tus rutinas</p>';
            return;
        }
        try {
            const rutinas = await obtenerRutinasPorUsuario(usuario.id);
            renderRutinasPeso(rutinas);
        } catch {
            rutinasContainer.innerHTML = '<p class="peso__error">No se pudieron cargar las rutinas</p>';
        }
    }

    function renderRutinasPeso(rutinas) {
        rutinasContainer.innerHTML = '';
        if (rutinas.length === 0) {
            rutinasContainer.innerHTML = '<p class="peso__vacio">No tienes rutinas creadas. Ve a <a href="#/rutinas" data-link>Rutinas</a> para crear una.</p>';
            verTodasBtn.style.display = 'none';
            return;
        }

        const mostrar = rutinas.slice(0, 3);
        const resto = rutinas.length - 3;

        mostrar.forEach((rutina, index) => {
            const card = document.createElement('article');
            card.className = index === 0 ? 'seccionPeso__registro' : 'seccionPeso__registroDos';

            const grupo = document.createElement('section');
            grupo.className = 'peso__grupo';

            const texto = document.createElement('p');
            texto.className = 'peso__texto etiquetaCalorias';
            texto.textContent = rutina.nombre;

            const btnRegistrar = document.createElement('button');
            btnRegistrar.className = 'peso__boton peso__boton-rutina';
            btnRegistrar.type = 'button';
            btnRegistrar.dataset.rutinaId = String(rutina.id);
            btnRegistrar.dataset.rutinaNombre = rutina.nombre;
            btnRegistrar.textContent = 'Registrar pesos';

            btnRegistrar.addEventListener('click', () => mostrarFormularioPesos(rutina));

            grupo.append(texto, btnRegistrar);
            card.appendChild(grupo);
            rutinasContainer.appendChild(card);
        });

        if (resto > 0) {
            verTodasBtn.style.display = 'block';
            verTodasBtn.textContent = `Ver todas las rutinas (+${resto} más)`;
        } else {
            verTodasBtn.style.display = 'none';
        }
    }

    async function mostrarFormularioPesos(rutina) {
        const usuario = obtenerUsuario();
        try {
            const rutinaCompleta = await obtenerRutinaPorId(rutina.id);
            if (!rutinaCompleta || !rutinaCompleta.ejercicios || rutinaCompleta.ejercicios.length === 0) {
                alert('Esta rutina no tiene ejercicios');
                return;
            }

            // Ocultar lista de rutinas, mostrar formulario con pestañas
            pesosFormContainer.style.display = 'flex';
            pesosFormContainer.innerHTML = '';

            // Tarjeta centrada, igual que la ventana de detalles
            const tarjetaModal = document.createElement('article');
            tarjetaModal.className = 'peso__modal';
            pesosFormContainer.appendChild(tarjetaModal);

            const header = document.createElement('header');
            header.className = 'peso__form-header';

            const titulo = document.createElement('h3');
            titulo.className = 'peso__form-titulo';
            titulo.textContent = rutinaCompleta.nombre;

            const btnVolver = document.createElement('button');
            btnVolver.type = 'button';
            btnVolver.className = 'peso__form-volver';
            btnVolver.setAttribute('aria-label', 'Volver');
            btnVolver.textContent = '←';

            btnVolver.addEventListener('click', () => {
                pesosFormContainer.style.display = 'none';
                pesosFormContainer.innerHTML = '';
                rutinasContainer.style.display = 'flex';
                obtenerRutinasPorUsuario(usuario.id).then(rutinas => {
                    const restoCalc = rutinas.length - 3;
                    verTodasBtn.style.display = restoCalc > 0 ? 'block' : 'none';
                });
            });

            header.append(titulo, btnVolver);
            tarjetaModal.appendChild(header);

            // Pestañas
            const tabs = document.createElement('section');
            tabs.className = 'peso__tabs';

            const tabAnadir = document.createElement('button');
            tabAnadir.type = 'button';
            tabAnadir.className = 'peso__tab peso__tab--active';
            tabAnadir.dataset.tab = 'anadir';
            tabAnadir.textContent = 'Añadir pesos';

            const tabVer = document.createElement('button');
            tabVer.type = 'button';
            tabVer.className = 'peso__tab';
            tabVer.dataset.tab = 'ver';
            tabVer.textContent = 'Ver pesos';

            tabs.append(tabAnadir, tabVer);
            tarjetaModal.appendChild(tabs);

            // Contenido de pestañas
            const tabContent = document.createElement('section');
            tabContent.className = 'peso__tab-content';
            tarjetaModal.appendChild(tabContent);

            // Renderizar pestaña inicial
            renderTabAnadir(rutinaCompleta, tabContent);

            // Event listeners para pestañas
            tabs.addEventListener('click', (e) => {
                const tabBtn = e.target.closest('.peso__tab');
                if (!tabBtn) return;
                
                tabs.querySelectorAll('.peso__tab').forEach(btn => btn.classList.remove('peso__tab--active'));
                tabBtn.classList.add('peso__tab--active');
                
                const tab = tabBtn.dataset.tab;
                if (tab === 'anadir') {
                    renderTabAnadir(rutinaCompleta, tabContent);
                } else {
                    renderTabVer(rutinaCompleta, tabContent);
                }
            });

        } catch {
            alert('No se pudo cargar el formulario');
        }
    }

    function renderTabAnadir(rutinaCompleta, container) {
        container.innerHTML = '';

        const form = document.createElement('form');
        form.className = 'peso__form';
        form.id = 'peso-form';

        rutinaCompleta.ejercicios.forEach((ejercicio) => {
            const ejercicioDiv = document.createElement('section');
            ejercicioDiv.className = 'peso__ejercicio-form';
            ejercicioDiv.dataset.ejercicioId = String(ejercicio.id);

            const titulo = document.createElement('h4');
            titulo.className = 'peso__ejercicio-nombre';
            titulo.textContent = ejercicio.nombre;
            ejercicioDiv.appendChild(titulo);

            // Selector de número de series
            const selectSeries = document.createElement('select');
            selectSeries.className = 'peso__select-series';

            const opcionDefault = document.createElement('option');
            opcionDefault.value = '0';
            opcionDefault.textContent = 'Selecciona nº de series';
            opcionDefault.disabled = true;
            opcionDefault.selected = true;
            selectSeries.appendChild(opcionDefault);

            for (let i = 1; i <= 10; i++) {
                const opt = document.createElement('option');
                opt.value = String(i);
                opt.textContent = `${i} serie${i > 1 ? 's' : ''}`;
                selectSeries.appendChild(opt);
            }

            // Cargar series guardadas si existen
            if (ejercicio.series && ejercicio.series > 0) {
                selectSeries.value = String(ejercicio.series);
            }

            // Contenedor para inputs de peso por serie
            const pesosContainer = document.createElement('section');
            pesosContainer.className = 'peso__pesos-container';
            pesosContainer.style.display = 'none';

            function generarInputsPesos(numSeries, pesosGuardados) {
                pesosContainer.innerHTML = '';
                pesosContainer.style.display = numSeries > 0 ? 'flex' : 'none';

                for (let i = 1; i <= numSeries; i++) {
                    const inputWrapper = document.createElement('section');
                    inputWrapper.className = 'peso__input-wrapper';

                    const label = document.createElement('label');
                    label.className = 'peso__label-serie';
                    label.textContent = `Serie ${i}`;
                    label.setAttribute('for', `peso-serie-${ejercicio.id}-${i}`);

                    const input = document.createElement('input');
                    input.type = 'number';
                    input.id = `peso-serie-${ejercicio.id}-${i}`;
                    input.className = 'peso__input-peso';
                    input.step = '0.5';
                    input.min = '0';
                    input.placeholder = 'kg';
                    input.dataset.serie = String(i);

                    const pesoGuardado = pesosGuardados ? pesosGuardados[i] : undefined;
                    if (pesoGuardado !== undefined && pesoGuardado !== null) {
                        input.value = String(pesoGuardado);
                    }

                    inputWrapper.append(label, input);
                    pesosContainer.appendChild(inputWrapper);
                }
            }

            // Generar inputs iniciales si hay series seleccionadas
            const numSeriesInicial = parseInt(selectSeries.value, 10);
            if (numSeriesInicial > 0 && ejercicio.pesos) {
                generarInputsPesos(numSeriesInicial, ejercicio.pesos);
            }

            selectSeries.addEventListener('change', () => {
                const numSeries = parseInt(selectSeries.value, 10);
                generarInputsPesos(numSeries, ejercicio.pesos);
            });

            ejercicioDiv.appendChild(selectSeries);
            ejercicioDiv.appendChild(pesosContainer);
            form.appendChild(ejercicioDiv);
        });

        const btnGuardar = document.createElement('button');
        btnGuardar.type = 'submit';
        btnGuardar.className = 'peso__btn-guardar';
        btnGuardar.textContent = 'Guardar pesos';
        form.appendChild(btnGuardar);

        container.appendChild(form);

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            await guardarPesosRutina(rutinaCompleta.id, form);
        });
    }

    function renderTabVer(rutinaCompleta, container) {
        container.innerHTML = '';

        if (!rutinaCompleta.ejercicios || rutinaCompleta.ejercicios.length === 0) {
            const vacio = document.createElement('p');
            vacio.className = 'peso__vacio';
            vacio.textContent = 'No hay ejercicios en esta rutina';
            container.appendChild(vacio);
            return;
        }

        const tienePesos = rutinaCompleta.ejercicios.some(ej => ej.pesos && Object.keys(ej.pesos).length > 0);
        
        if (!tienePesos) {
            const vacio = document.createElement('p');
            vacio.className = 'peso__vacio';
            vacio.textContent = 'No hay pesos registrados aún. Ve a la pestaña "Añadir pesos" para registrar tu entrenamiento.';
            container.appendChild(vacio);
            return;
        }

        const lista = document.createElement('section');
        lista.className = 'peso__lista-ver';

        rutinaCompleta.ejercicios.forEach((ejercicio) => {
            if (!ejercicio.pesos || Object.keys(ejercicio.pesos).length === 0) return;

            const card = document.createElement('section');
            card.className = 'peso__ejercicio-ver';

            const titulo = document.createElement('h4');
            titulo.className = 'peso__ejercicio-nombre-ver';
            titulo.textContent = ejercicio.nombre;
            card.appendChild(titulo);

            const seriesContainer = document.createElement('section');
            seriesContainer.className = 'peso__series-ver';

            const seriesOrdenados = Object.entries(ejercicio.pesos)
                .map(([key, peso]) => ({ num: parseInt(key, 10), peso }))
                .filter(s => !isNaN(s.num))
                .sort((a, b) => a.num - b.num);

            seriesOrdenados.forEach(({ num, peso }) => {
                const serieDiv = document.createElement('section');
                serieDiv.className = 'peso__serie-ver';

                const serieNum = document.createElement('span');
                serieNum.className = 'peso__serie-num';
                serieNum.textContent = `Serie ${num}`;

                const seriePeso = document.createElement('span');
                seriePeso.className = 'peso__serie-peso';
                seriePeso.textContent = `${peso} kg`;

                serieDiv.append(serieNum, seriePeso);
                seriesContainer.appendChild(serieDiv);
            });

            card.appendChild(seriesContainer);
            lista.appendChild(card);
        });

        container.appendChild(lista);
    }

    async function guardarPesosRutina(rutinaId, form) {
        const usuario = obtenerUsuario();
        if (!usuario) return;

        let rutina;
        try {
            rutina = await obtenerRutinaPorId(rutinaId);
        } catch {
            alert('No se pudo cargar la rutina. Inténtalo de nuevo.');
            return;
        }
        if (!rutina) {
            alert('No se encontró la rutina. Vuelve a intentarlo.');
            return;
        }

        const ejerciciosActualizados = [...rutina.ejercicios];
        const ejerciciosForms = form.querySelectorAll('.peso__ejercicio-form');

        let hayErrores = false;
        const ejerciciosConCambios = [];

        ejerciciosForms.forEach(ejForm => {
            const ejercicioId = ejForm.dataset.ejercicioId;
            const selectSeries = ejForm.querySelector('.peso__select-series');
            const numSeries = parseInt(selectSeries.value, 10);
            const pesosContainer = ejForm.querySelector('.peso__pesos-container');
            const inputsPeso = pesosContainer.querySelectorAll('.peso__input-peso');

            const pesos = {};
            let valido = true;

            inputsPeso.forEach(input => {
                const valor = input.value.trim();
                if (valor === '') return;

                const peso = parseFloat(valor);
                if (isNaN(peso) || peso < 0) {
                    valido = false;
                    input.setAttribute('aria-invalid', 'true');
                } else {
                    pesos[parseInt(input.dataset.serie, 10)] = peso;
                    input.removeAttribute('aria-invalid');
                }
            });

            if (!valido && numSeries > 0) {
                hayErrores = true;
                return;
            }

            if (numSeries > 0) {
                ejerciciosConCambios.push({ ejercicioId, numSeries, pesos });
            }
        });

        if (hayErrores) {
            alert('Todos los pesos deben ser números válidos (mayores o iguales a 0)');
            return;
        }

        ejerciciosConCambios.forEach(({ ejercicioId, numSeries, pesos }) => {
            const idx = ejerciciosActualizados.findIndex(e => e.id === ejercicioId);
            if (idx !== -1) {
                ejerciciosActualizados[idx] = {
                    ...ejerciciosActualizados[idx],
                    series: numSeries,
                    pesos: pesos
                };
            }
        });

        try {
            await actualizarRutina(rutinaId, { ejercicios: ejerciciosActualizados });
            document.dispatchEvent(new CustomEvent('rutina-actualizada', { detail: { rutinaId } }));
            alert('Pesos guardados correctamente');

            pesosFormContainer.style.display = 'none';
            pesosFormContainer.innerHTML = '';
            rutinasContainer.style.display = 'flex';
            obtenerRutinasPorUsuario(usuario.id).then(rutinas => {
                const restoCalc = rutinas.length - 3;
                verTodasBtn.style.display = restoCalc > 0 ? 'block' : 'none';
            });

            if (pesosFormContainer.style.display === 'none') {
                return;
            }
        } catch {
            alert('No se pudieron guardar los pesos');
        }
    }

    verTodasBtn.addEventListener('click', () => {
        location.hash = '#/rutinas';
    });

    await cargarRutinasPeso();

    // ---------- Modal detalle ejercicio ----------
    const detalle = document.createElement('section');
    detalle.className = 'detalle';
    detalle.style.visibility = 'hidden';
    detalle.setAttribute('aria-hidden', 'true');
    const modalDetalle = document.createElement('article');
    modalDetalle.className = 'detalle__modal';
    detalle.appendChild(modalDetalle);

    detalle.addEventListener('click', (e) => {
        if (e.target === detalle) ocultarDetalle();
    });

    // ---------- Modal selector de rutinas ----------
    const modalRutinas = document.createElement('section');
    modalRutinas.className = 'modal modal--oculto';
    modalRutinas.setAttribute('aria-hidden', 'true');
    modalRutinas.setAttribute('role', 'dialog');
    modalRutinas.setAttribute('aria-labelledby', 'modal-rutinas-titulo');
    modalRutinas.innerHTML = `
        <article class="modal__contenido">
            <h2 id="modal-rutinas-titulo" class="modal__titulo">Añadir a rutina</h2>
            <form class="modal__formulario" novalidate>
                <article class="modal__grupo">
                    <label class="modal__etiqueta" for="modal-select-rutina">Selecciona una rutina</label>
                    <select id="modal-select-rutina" class="modal__select" hidden>
                        <option value="" disabled selected>Elige una rutina...</option>
                    </select>
                    <input id="modal-input-nueva" type="text" class="modal__input" placeholder="Nombre de la nueva rutina" maxlength="40" hidden>
                </article>
                <p class="modal__error" hidden></p>
                <footer class="modal__acciones">
                    <button type="button" class="modal__btnCancelar">Cancelar</button>
                    <button type="submit" class="modal__btnAceptar">Aceptar</button>
                </footer>
            </form>
        </article>
    `;

    contenedor.appendChild(seccionBotones);
    contenedor.appendChild(seccionEjercicios);
    contenedor.appendChild(detalle);
    contenedor.appendChild(modalRutinas);

    initUI(contenedor);

    // ---------- Lógica ----------
    let cargando = false;
    let cancelada = false;
    let ejercicioPendiente = null;
    let modoModalRutinas = null;

    const modalSelect = modalRutinas.querySelector('#modal-select-rutina');
    const modalInput = modalRutinas.querySelector('#modal-input-nueva');
    const modalError = modalRutinas.querySelector('.modal__error');
    const btnCancelar = modalRutinas.querySelector('.modal__btnCancelar');
    const btnAceptar = modalRutinas.querySelector('.modal__btnAceptar');
    const modalForm = modalRutinas.querySelector('.modal__formulario');
    const modalTitulo = modalRutinas.querySelector('.modal__titulo');

    function limpiarLista() {
        while (ul.firstChild) {
            ul.removeChild(ul.firstChild);
        }
        const previos = listado.querySelectorAll('.listado__grupo.filtros__error');
        previos.forEach((x) => x.remove());
    }

    function mostrarEstado(mensaje) {
        limpiarLista();
        const sec = document.createElement('section');
        sec.className = 'listado__grupo filtros__error';
        sec.style.color = 'var(--color-error)';
        sec.textContent = mensaje;
        listado.insertBefore(sec, ul);
    }

    function crearItem(ejercicio) {
        const li = document.createElement('li');
        li.className = 'listado__item';
        const nombre = document.createElement('span');
        nombre.className = 'listado__nombre';
        nombre.textContent = ejercicio.name;
        const descripcion = document.createElement('p');
        descripcion.className = 'listado__descripcion';
        descripcion.textContent = ejercicio.description;

        const acciones = document.createElement('article');
        acciones.className = 'listado__acciones';

        const btnDetalles = document.createElement('button');
        btnDetalles.className = 'listado__botonDetalles';
        btnDetalles.type = 'button';
        btnDetalles.textContent = 'Mostrar Detalles';
        btnDetalles.addEventListener('click', () => mostrarDetalle(ejercicio));

        const btnAnadir = document.createElement('button');
        btnAnadir.className = 'boton__aniadir';
        btnAnadir.type = 'button';
        btnAnadir.textContent = 'Añadir';
        btnAnadir.addEventListener('click', () => abrirModalRutinas(ejercicio));

        acciones.append(btnDetalles, btnAnadir);
        li.append(nombre, descripcion, acciones);
        return li;
    }

    function renderLista(listaEjercicios) {
        limpiarLista();
        if (listaEjercicios.length === 0) {
            mostrarEstado('No hay coincidencias');
            return;
        }
        const fragment = document.createDocumentFragment();
        listaEjercicios.forEach((e) => fragment.appendChild(crearItem(e)));
        ul.appendChild(fragment);
    }

    async function aplicarFiltros() {
        if (cargando) {
            return;
        }
        cargando = true;
        cancelada = false;
        limpiarLista();
        try {
            const todos = await obtenerEjercicios();
            const grupo = selectGrupo.value;
            const tipo = selectTipo.value;
            const texto = inputBuscador.value.trim().toLowerCase();
            let filtrados = todos;
            if (grupo) {
                filtrados = filtrados.filter((e) => e.body_part === grupo);
            }
            if (tipo) {
                filtrados = filtrados.filter((e) => e.category === tipo);
            }
            if (texto) {
                filtrados = filtrados.filter((e) =>
                    e.name.toLowerCase().includes(texto)
                );
            }
            if (cancelada) return;
            renderLista(filtrados);
        } catch {
            if (cancelada) return;
            mostrarEstado('No se pudieron cargar los ejercicios');
        } finally {
            cargando = false;
        }
    }

    function mostrarDetalle(ejercicio) {
        modalDetalle.innerHTML = '';
        const h1 = document.createElement('h1');
        h1.className = 'detalle__nombre';
        h1.textContent = ejercicio.name;
        const img = document.createElement('img');
        img.className = 'detalle__imagen';
        const srcImg = rutaImagen(ejercicio);
        if (srcImg) {
            img.src = srcImg;
            img.alt = ejercicio.name;
            modalDetalle.appendChild(img);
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
        const btnAnadirModal = document.createElement('button');
        btnAnadirModal.className = 'boton__aniadir__detalle';
        btnAnadirModal.type = 'button';
        btnAnadirModal.textContent = 'Añadir';
        btnAnadirModal.addEventListener('click', () => {
            abrirModalRutinas(ejercicio);
            ocultarDetalle();
        });

        modalDetalle.appendChild(h1);
        modalDetalle.appendChild(p);
        modalDetalle.appendChild(creditoEnlace);
        modalDetalle.appendChild(btnAnadirModal);
        detalle.style.visibility = 'visible';
        detalle.setAttribute('aria-hidden', 'false');
        btnVolver.style.display = 'block';
    }

    function ocultarDetalle() {
        detalle.style.visibility = 'hidden';
        detalle.setAttribute('aria-hidden', 'true');
        btnVolver.style.display = 'none';
    }

    async function abrirModalRutinas(ejercicio) {
        const usuario = obtenerUsuario();
        if (!usuario) {
            alert('Debes estar registrado para añadir ejercicios a una rutina. Inicia sesión o regístrate.');
            return;
        }

        ejercicioPendiente = ejercicio;
        modoModalRutinas = 'existente';
        modalTitulo.textContent = `Añadir "${ejercicio.name}" a rutina`;
        modalError.hidden = true;
        modalError.textContent = '';
        modalInput.hidden = true;
        modalInput.value = '';
        modalSelect.hidden = false;
        modalSelect.value = '';

        await cargarSelectRutinas();

        modalRutinas.classList.remove('modal--oculto');
        modalRutinas.setAttribute('aria-hidden', 'false');
    }

    async function cargarSelectRutinas() {
        const usuario = obtenerUsuario();
        if (!usuario) return;

        modalSelect.innerHTML = '<option value="" disabled selected>Elige una rutina...</option>';
        try {
            const rutinas = await obtenerRutinasPorUsuario(usuario.id);
            if (rutinas.length === 0) {
                modalSelect.hidden = true;
                modalInput.hidden = false;
                modalInput.placeholder = 'No hay rutinas. Crea una nueva:';
                modalInput.focus();
                modoModalRutinas = 'nueva';
            } else {
                rutinas.forEach(r => {
                    const opt = document.createElement('option');
                    opt.value = r.id;
                    opt.textContent = r.nombre;
                    modalSelect.appendChild(opt);
                });
            }
        } catch {
            // fallo silencioso al cargar el select
        }
    }

    function cerrarModalRutinas() {
        modalRutinas.classList.add('modal--oculto');
        modalRutinas.setAttribute('aria-hidden', 'true');
        modalForm.reset();
        ejercicioPendiente = null;
        modoModalRutinas = null;
    }

    async function manejarModalRutinasSubmit(e) {
        e.preventDefault();
        modalError.hidden = true;

        const usuario = obtenerUsuario();
        if (!usuario) {
            modalError.textContent = 'Debes estar registrado';
            modalError.hidden = false;
            return;
        }

        if (modoModalRutinas === 'nueva' || modalSelect.hidden) {
            const nombre = modalInput.value.trim();
            if (!nombre) {
                modalError.textContent = 'Introduce un nombre para la rutina';
                modalError.hidden = false;
                return;
            }
            try {
                const nuevaRutina = await (await import('../almacen.js')).crearRutina({
                    usuario_id: usuario.id,
                    nombre,
                    ejercicios: []
                });
                await añadirEjercicioARutina(nuevaRutina.id);
                cerrarModalRutinas();
            } catch {
                modalError.textContent = 'No se pudo crear la rutina';
                modalError.hidden = false;
            }
        } else {
            const rutinaId = modalSelect.value;
            if (!rutinaId) {
                modalError.textContent = 'Selecciona una rutina';
                modalError.hidden = false;
                return;
            }
            try {
                await añadirEjercicioARutina(rutinaId);
                cerrarModalRutinas();
            } catch {
                modalError.textContent = 'No se pudo añadir a la rutina';
                modalError.hidden = false;
            }
        }
    }

    async function añadirEjercicioARutina(rutinaId) {
        if (!ejercicioPendiente) return;

        const rutina = await obtenerRutinaPorId(rutinaId);
        const ejercicios = [...(rutina.ejercicios || [])];
        const yaExiste = ejercicios.some(e => e.id === ejercicioPendiente.id);
        if (yaExiste) {
            alert('Este ejercicio ya está en la rutina');
            return;
        }
        ejercicios.push({
            id: ejercicioPendiente.id,
            nombre: ejercicioPendiente.name,
            descripcion: ejercicioPendiente.description,
            img: rutaImagen(ejercicioPendiente),
            grupo: ejercicioPendiente.body_part,
            tipo: ejercicioPendiente.category,
            dificultad: ejercicioPendiente.dificultad,
            series: 0,
            reps: 0,
            pesos: {}
        });
        await actualizarRutina(rutinaId, { ejercicios });
        document.dispatchEvent(new CustomEvent('rutina-actualizada', { detail: { rutinaId } }));
    }

    btnVolver.addEventListener('click', ocultarDetalle);
    btnFiltrar.addEventListener('click', aplicarFiltros);
    selectGrupo.addEventListener('change', aplicarFiltros);
    selectTipo.addEventListener('change', aplicarFiltros);

    inputBuscador.addEventListener('input', async () => {
        aplicarFiltros();
    });

    btnCancelar.addEventListener('click', cerrarModalRutinas);
    btnAceptar.addEventListener('click', (e) => {
        e.preventDefault();
        manejarModalRutinasSubmit(e);
    });
    modalForm.addEventListener('submit', manejarModalRutinasSubmit);
    modalRutinas.addEventListener('click', (e) => {
        if (e.target === modalRutinas) cerrarModalRutinas();
    });

    const onKeyDownEscape = (e) => {
        if (e.key === 'Escape') {
            if (!modalRutinas.classList.contains('modal--oculto')) cerrarModalRutinas();
            else if (detalle.style.visibility === 'visible') ocultarDetalle();
        }
    };
    document.addEventListener('keydown', onKeyDownEscape);

    function onRutinaActualizadaPesos() {
        cargarRutinasPeso();
    }
    document.addEventListener('rutina-actualizada', onRutinaActualizadaPesos);

    await aplicarFiltros();

    return {
        destruir() {
            cancelada = true;
            pesosFormContainer.remove();
            document.removeEventListener('rutina-actualizada', onRutinaActualizadaPesos);
            document.removeEventListener('keydown', onKeyDownEscape);
            destroyUI(contenedor);
        }
    };
}