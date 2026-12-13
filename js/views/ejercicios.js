import { obtenerTodos } from '../almacen.js';

const GRUPOS = [
    "Biceps", "Piernas", "Pecho", "Espalda", "Hombros", "Triceps",
    "Abdomen", "Dorsales", "Trapecio", "Antebrazo",
];
const TIPOS = ["casa", "calistenia", "gimnasio"];

export function renderEjercicios(contenedor) {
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
    btnRutinas.textContent = 'Elige estilo de rutina';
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

    tarjetas.forEach(({ img, alt }) => {
        const tarjeta = document.createElement('article');
        tarjeta.className = 'tipos__tarjeta';

        const imagen = document.createElement('img');
        imagen.className = 'tipos__imagen';
        imagen.src = img;
        imagen.alt = alt;
        imagen.style.display = 'block';
        imagen.style.margin = '0 auto';
        imagen.style.width = '70%';
        imagen.style.height = 'auto';
        tarjeta.appendChild(imagen);

        rutinas.appendChild(tarjeta);
    });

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

    const selectGrupo = document.createElement('select');
    selectGrupo.className = 'filtros__selectorGrupo';
    const opGrupo = document.createElement('option');
    opGrupo.value = '';
    opGrupo.textContent = 'Seleccionar grupo...';
    opGrupo.disabled = true;
    opGrupo.selected = true;
    opGrupo.hidden = true;
    selectGrupo.appendChild(opGrupo);
    GRUPOS.forEach((g) => {
        const o = document.createElement('option');
        o.value = g;
        o.textContent = g;
        selectGrupo.appendChild(o);
    });

    const selectTipo = document.createElement('select');
    selectTipo.className = 'filtros__selectorTipo';
    const opTipo = document.createElement('option');
    opTipo.value = '';
    opTipo.textContent = 'Seleccionar tipo...';
    opTipo.disabled = true;
    opTipo.selected = true;
    opTipo.hidden = true;
    selectTipo.appendChild(opTipo);
    TIPOS.forEach((t) => {
        const o = document.createElement('option');
        o.value = t;
        o.textContent = t;
        selectTipo.appendChild(o);
    });

    const selectOrden = document.createElement('select');
    selectOrden.className = 'filtros__selectorOrden';
    const opOrd = document.createElement('option');
    opOrd.value = '';
    opOrd.textContent = 'Seleccionar orden...';
    opOrd.disabled = true;
    opOrd.selected = true;
    opOrd.hidden = true;
    selectOrden.appendChild(opOrd);
    [
        ['asc', 'Dificultad menor a mayor'],
        ['desc', 'Dificultad mayor a menor'],
    ].forEach(([v, t]) => {
        const o = document.createElement('option');
        o.value = v;
        o.textContent = t;
        selectOrden.appendChild(o);
    });

    const btnFiltrar = document.createElement('button');
    btnFiltrar.type = 'button';
    btnFiltrar.textContent = 'Filtrar';
    btnFiltrar.className = 'filtros__boton';

    filtros.appendChild(selectGrupo);
    filtros.appendChild(selectTipo);
    filtros.appendChild(selectOrden);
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
    h2Peso.style.fontSize = 'var(--font-size-xl)';
    h2Peso.textContent = 'Adición de pesos';
    seccionPeso.appendChild(h2Peso);
    ['Día de pecho', 'Día de espalda'].forEach((texto, index) => {
        const registro = document.createElement('article');
        registro.className = index === 0 ? 'seccionPeso__registro' : 'seccionPeso__registroDos';
        const grupo = document.createElement('section');
        grupo.className = 'peso__grupo';
        const p = document.createElement('p');
        p.className = 'peso__texto etiquetaCalorias';
        p.textContent = texto;
        const boton = document.createElement('button');
        boton.className = 'peso__boton';
        boton.type = 'button';
        boton.textContent = 'Registrar pesos >';
        grupo.appendChild(p);
        grupo.appendChild(boton);
        registro.appendChild(grupo);
        seccionPeso.appendChild(registro);
    });
    seccionEjercicios.appendChild(seccionPeso);

    seccionEjercicios.appendChild(seccionPeso);

    // ---------- Modal detalle ----------
    const detalle = document.createElement('section');
    detalle.className = 'detalle';
    detalle.style.visibility = 'hidden';
    const modal = document.createElement('article');
    modal.className = 'detalle__modal';
    detalle.appendChild(modal);
    contenedor.appendChild(seccionBotones);
    contenedor.appendChild(seccionEjercicios);
    contenedor.appendChild(detalle);

    // ---------- Lógica ----------
    let cargando = false;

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
        nombre.textContent = ejercicio.nombre;
        const descripcion = document.createElement('p');
        descripcion.className = 'listado__descripcion';
        descripcion.textContent = ejercicio.descripcion;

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
        btnAnadir.addEventListener('click', () => {
            console.log('Añadir ejercicio:', ejercicio.nombre);
        });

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

    async function cargarEjercicios() {
        if (cargando) {
            return;
        }
        cargando = true;
        limpiarLista();
        try {
            const params = new URLSearchParams();
            const grupo = selectGrupo.value;
            const tipo = selectTipo.value;
            const orden = selectOrden.value;
            if (grupo) {
                params.set('grupo', grupo);
            }
            if (tipo) {
                params.set('tipo', tipo);
            }
            if (orden) {
                params.set('_sort', 'dificultad');
                params.set('_order', orden);
            }
            const query = params.toString();
            const data = await obtenerTodos('ejercicios', query ? query : undefined);
            renderLista(data);
        } catch (error) {
            mostrarEstado('No se pudieron cargar los ejercicios');
            console.error(error);
        } finally {
            cargando = false;
        }
    }

    function mostrarDetalle(ejercicio) {
        modal.innerHTML = '';
        const h1 = document.createElement('h1');
        h1.className = 'detalle__nombre';
        h1.textContent = ejercicio.nombre;
        const img = document.createElement('img');
        img.className = 'detalle__imagen';
        img.src = ejercicio.img;
        img.alt = ejercicio.nombre;
        const p = document.createElement('p');
        p.className = 'detalle__descripcion';
        p.textContent = ejercicio.descripcion;
        const btnAnadirModal = document.createElement('button');
        btnAnadirModal.className = 'boton__aniadir__detalle';
        btnAnadirModal.type = 'button';
        btnAnadirModal.textContent = 'Añadir';
        btnAnadirModal.addEventListener('click', () => {
            console.log('Añadir ejercicio:', ejercicio.nombre);
        });

        modal.appendChild(h1);
        modal.appendChild(img);
        modal.appendChild(p);
        modal.appendChild(btnAnadirModal);
        detalle.style.visibility = 'visible';
        btnVolver.style.display = 'block';
    }

    function ocultarDetalle() {
        detalle.style.visibility = 'hidden';
        btnVolver.style.display = 'none';
    }

    btnVolver.addEventListener('click', ocultarDetalle);
    btnFiltrar.addEventListener('click', cargarEjercicios);

    inputBuscador.addEventListener('blur', async () => {
        const texto = inputBuscador.value.trim().toLowerCase();
        if (!texto) {
            cargarEjercicios();
            return;
        }
        limpiarLista();
        try {
            const todos = await obtenerTodos('ejercicios');
            const encontrados = todos.filter((e) =>
                e.nombre.toLowerCase().includes(texto)
            );
            renderLista(encontrados);
        } catch (error) {
            mostrarEstado('No se pudo buscar');
        }
    });

    cargarEjercicios();

    return {
        destruir() {
            btnFiltrar.removeEventListener('click', cargarEjercicios);
            btnVolver.removeEventListener('click', ocultarDetalle);
            ocultarDetalle();
        },
    };
}
