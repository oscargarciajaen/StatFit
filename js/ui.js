import { obtenerTodos } from "./almacen.js";
import { obtenerRutinaPorId, actualizarRutina } from "./almacen.js";

const listaGrupos = [
    "Biceps",
    "Piernas",
    "Pecho",
    "Espalda",
    "Hombros",
    "Triceps",
    "Abdomen",
    "Dorsales",
    "Trapecio",
    "Antebrazo"
];

let listadoOculto = document.querySelector('.rutina__listado');
let detalles = document.querySelector('.detalle');
let card = document.querySelector('.detalle__modal');
let rutinaObjetivoId = null;

export function setRutinaObjetivo(id) {
    rutinaObjetivoId = id;
}

export function getRutinaObjetivo() {
    return rutinaObjetivoId;
}

export function init(contenedor) {
    if (!contenedor) {
        return;
    }
    listadoOculto = contenedor.querySelector('.rutina__listado');
    detalles = contenedor.querySelector('.detalle');
    card = contenedor.querySelector('.detalle__modal');
}

export function destroy() {
    listadoOculto = null;
    detalles = null;
    card = null;
}

export function mostrar() {
    if (listadoOculto) {
        listadoOculto.style.display = "block";
        listadoOculto.style.visibility = "visible";
    }
}

function mostrarDetalles() {
    if (detalles) {
        detalles.style.display = "flex";
        detalles.style.visibility = "visible";
    }
}

function ocultar() {
    if (listadoOculto) {
        listadoOculto.style.visibility = "hidden";
        listadoOculto.style.display = "none";
    }
}

function ocultarDetalles() {
    if (detalles) {
        detalles.style.visibility = "hidden";
        detalles.style.display = "none";
    }
}

function ponerX(funcion) {
    const x = document.createElement("p");
    x.textContent = "X";
    x.className = "detalle__botonVolver";
    x.addEventListener("click", () => {
        const inputExistente = listadoOculto.querySelector(".buscador__campo");
        if (inputExistente) inputExistente.value = "";
        funcion();
    });
    return x;
}

function limpiar() {
    while (listadoOculto.children.length > 0) {
        listadoOculto.removeChild(listadoOculto.firstChild);
    }
}

function limpiarDetalles() {
    while (card.children.length > 0) {
        card.removeChild(card.firstChild);
    }
}

export async function implementarEjercicios(grupoNombre) {
    ocultarDetalles();
    limpiarDetalles();

    const params = new URLSearchParams();
    if (grupoNombre) {
        params.set('grupo', grupoNombre);
    }

    const ejercicios = await obtenerTodos('ejercicios', params);

    limpiar();
    listadoOculto.appendChild(ponerX(() => implementarMusculos()));

    const ul = document.createElement("ul");
    ul.className = "listado__lista";

    if (ejercicios.length !== 0) {
        ejercicios.forEach(element => {
            ul.appendChild(crearLiEjercicio(element));
        });
        listadoOculto.appendChild(ul);
    } else {
        const grupo = document.createElement("section");
        grupo.className = "listado__grupo";
        mostrarError(grupo);
        listadoOculto.appendChild(grupo);
    }
}

/**
 * Añade un ejercicio a la rutina seleccionada.
 * @param {Object} element Ejercicio a añadir.
 * @returns {Promise<'anadido'|'existente'|null>} Resultado; null si no se pudo añadir.
 */
async function anadirEjercicioARutina(element) {
    const rutinaId = getRutinaObjetivo();
    if (!rutinaId) {
        alert('Primero selecciona una rutina en la vista "Rutinas"');
        return null;
    }
    try {
        const rutina = await obtenerRutinaPorId(rutinaId);
        const ejercicios = [...(rutina.ejercicios || [])];
        if (ejercicios.some(e => e.id === element.id)) {
            alert('Este ejercicio ya está en la rutina');
            return 'existente';
        }
        ejercicios.push({
            id: element.id,
            nombre: element.nombre,
            descripcion: element.descripcion,
            img: element.img,
            grupo: element.grupo,
            tipo: element.tipo,
            dificultad: element.dificultad,
            series: 0,
            reps: 0,
            pesos: {}
        });
        await actualizarRutina(rutinaId, { ejercicios });
        document.dispatchEvent(new CustomEvent('rutina-actualizada', { detail: { rutinaId } }));
        return 'anadido';
    } catch (error) {
        console.error('Error añadiendo ejercicio:', error);
        alert('No se pudo añadir el ejercicio');
        return null;
    }
}

/** Marca un botón como "añadido" y lo desactiva. */
function marcarAnadido(boton) {
    boton.textContent = "Añadido ✓";
    boton.disabled = true;
}

function construirDetalles(e) {
    limpiarDetalles();

    const nombre = document.createElement("h1");
    nombre.className = "detalle__nombre";
    const descripcion = document.createElement("p");
    descripcion.className = "detalle__descripcion";
    const img = document.createElement("img");
    img.className = "detalle__imagen";

    nombre.textContent = e.nombre;
    descripcion.textContent = e.descripcion;
    img.src = e.img;

    const btnAnadirDetalles = document.createElement("button");
    btnAnadirDetalles.className = "boton__aniadir__detalle";
    btnAnadirDetalles.type = "button";
    btnAnadirDetalles.textContent = "Añadir";
    btnAnadirDetalles.addEventListener("click", async () => {
        const resultado = await anadirEjercicioARutina(e);
        if (resultado !== null) {
            marcarAnadido(btnAnadirDetalles);
        }
    });

    // Si el ejercicio ya está en la rutina seleccionada, se muestra como añadido
    const rutinaId = getRutinaObjetivo();
    if (rutinaId) {
        obtenerRutinaPorId(rutinaId)
            .then(rutina => {
                if ((rutina?.ejercicios || []).some(ej => ej.id === e.id)) {
                    marcarAnadido(btnAnadirDetalles);
                }
            })
            .catch(() => {});
    }

    card.appendChild(ponerX(ocultarDetalles));
    card.appendChild(nombre);
    card.appendChild(img);
    card.appendChild(descripcion);
    card.appendChild(btnAnadirDetalles);
}

export function implementarMusculos(gruposAMostrar = null) {
    limpiar();
    listadoOculto.appendChild(ponerX(ocultar));

    const contenedorBuscador = document.createElement("section");
    contenedorBuscador.className = "buscador";

    const inputBuscador = document.createElement("input");
    inputBuscador.type = "text";
    inputBuscador.placeholder = "Buscar ejercicio...";
    inputBuscador.className = "buscador__campo";
    contenedorBuscador.appendChild(inputBuscador);
    listadoOculto.appendChild(contenedorBuscador);

    const grupos = gruposAMostrar || listaGrupos;

    const contenedorFiltros = document.createElement("section");
    contenedorFiltros.className = "filtros";

    const selectGrupo = document.createElement("select");
    selectGrupo.className = "filtros__selectorGrupo";
    const opcionGrupo = document.createElement("option");
    opcionGrupo.value = "";
    opcionGrupo.textContent = "Seleccionar grupo...";
    opcionGrupo.disabled = true;
    opcionGrupo.selected = true;
    opcionGrupo.hidden = true;
    selectGrupo.appendChild(opcionGrupo);
    grupos.forEach((it) => {
        const opcion = document.createElement("option");
        opcion.value = it;
        opcion.textContent = it;
        selectGrupo.appendChild(opcion);
    });

    const tipos = ["casa", "calistenia", "gimnasio"];
    const selectTipo = document.createElement("select");
    selectTipo.className = "filtros__selectorTipo";
    const opcionTipo = document.createElement("option");
    opcionTipo.value = "";
    opcionTipo.textContent = "Seleccionar tipo...";
    opcionTipo.disabled = true;
    opcionTipo.selected = true;
    opcionTipo.hidden = true;
    selectTipo.appendChild(opcionTipo);
    tipos.forEach((tipo) => {
        const opcion = document.createElement("option");
        opcion.value = tipo;
        opcion.textContent = tipo;
        selectTipo.appendChild(opcion);
    });

    const dificultades = ["asc", "desc"];
    const selectOrden = document.createElement("select");
    selectOrden.className = "filtros__selectorOrden";
    const opcionOrden = document.createElement("option");
    opcionOrden.value = "";
    opcionOrden.textContent = "Seleccionar orden...";
    opcionOrden.disabled = true;
    opcionOrden.selected = true;
    opcionOrden.hidden = true;
    selectOrden.appendChild(opcionOrden);
    dificultades.forEach((ord) => {
        const opcion = document.createElement("option");
        opcion.value = ord;
        opcion.textContent = ord === "asc" ? "Dificultad menor a mayor" : "Dificultad mayor a menor";
        selectOrden.appendChild(opcion);
    });

    const btnFiltrar = document.createElement("button");
    btnFiltrar.type = "button";
    btnFiltrar.textContent = "Filtrar";
    btnFiltrar.className = "filtros__boton";
    btnFiltrar.addEventListener("click", async () => {
        const params = new URLSearchParams();
        const grupo = selectGrupo.value;
        const tipo = selectTipo.value;
        const orden = selectOrden.value;
        if (grupo !== "") params.set('grupo', grupo);
        if (tipo !== "") params.set('tipo', tipo);
        if (orden !== "") {
            params.set('_sort', 'dificultad');
            params.set('_order', orden);
        }

        const ejercicios = await obtenerTodos('ejercicios', params);
        limpiar();
        listadoOculto.appendChild(ponerX(implementarMusculos));

        const ul = document.createElement("ul");
        ul.className = "listado__lista";

        if (ejercicios.length !== 0) {
            ejercicios.forEach(element => {
                const item = crearLiEjercicio(element);
                ul.appendChild(item);
            });
            listadoOculto.appendChild(ul);
        } else {
            const grupoSec = document.createElement("section");
            grupoSec.className = "listado__grupo";
            mostrarError(grupoSec);
            listadoOculto.appendChild(grupoSec);
        }
    });

    contenedorFiltros.appendChild(selectGrupo);
    contenedorFiltros.appendChild(selectTipo);
    contenedorFiltros.appendChild(selectOrden);
    contenedorFiltros.appendChild(btnFiltrar);
    listadoOculto.appendChild(contenedorFiltros);

    grupos.forEach((it) => {
        const grupo = document.createElement("article");
        grupo.className = "listado__grupo";

        const h1 = document.createElement("h1")
        h1.textContent = it
        const btnMusculo = document.createElement("button");
        btnMusculo.type = "button";
        btnMusculo.textContent =  "Mostrar ejercicios";
        btnMusculo.className = "listado__musculo";

        btnMusculo.addEventListener("click", (e) => {
            e.stopPropagation();
            implementarEjercicios(it);
        });

        grupo.appendChild(h1);
        grupo.appendChild(btnMusculo)
        listadoOculto.appendChild(grupo);
    });

    inputBuscador.addEventListener("blur", async () => {
        const texto = inputBuscador.value.trim().toLowerCase();

        if (texto === "") {
            return;
        }

        limpiar();
        listadoOculto.appendChild(ponerX(implementarMusculos));

        const todos = await obtenerTodos("ejercicios");
        const ejerciciosEncontrados = [];

        listaGrupos.forEach((grupo) => {
            todos.forEach((ejercicio) => {
                if (
                    ejercicio.grupo === grupo &&
                    ejercicio.nombre.toLowerCase().includes(texto)
                ) {
                    ejerciciosEncontrados.push(ejercicio);
                }
            });
        });

        const ul = document.createElement("ul");
        ul.className = "listado__lista";

        if (ejerciciosEncontrados.length !== 0) {
            ejerciciosEncontrados.forEach(element => {
                const item = crearLiEjercicio(element);
                ul.appendChild(item);
            });
            listadoOculto.appendChild(ul);
        } else {
            const grupoSec = document.createElement("section");
            grupoSec.className = "listado__grupo";
            mostrarError(grupoSec);
            listadoOculto.appendChild(grupoSec);
        }
    });
}

function mostrarError(seccion){
    const errorExiste = seccion.querySelector(".filtros__error")
    if (errorExiste === null){
        const error = document.createElement("p") 
        error.className = "filtros__error"
        error.style.color = "var(--color-error)"
        error.textContent = "No hay coincidencias"
        seccion.insertBefore(error, seccion.children[1] || null)

        listadoOculto.appendChild(seccion)
    }else {
        errorExiste.textContent="No hay coincidencias"
    }
}

function crearLiEjercicio(element){
    const item = document.createElement("li");
        item.className = "listado__item";

        const nombre = document.createElement("span");
        nombre.className = "listado__nombre";
        nombre.textContent = element.nombre;

        const descripcion = document.createElement("p");
        descripcion.className = "listado__descripcion";
        descripcion.textContent = element.descripcion;

        const botonDetalles = document.createElement("button");
        botonDetalles.className = "listado__botonDetalles"
        botonDetalles.type = "button"
        botonDetalles.textContent = "Mostrar Detalles"

        const botonAnadir = document.createElement("button");
        botonAnadir.className = "boton__aniadir"
        botonAnadir.type = "button"
        botonAnadir.textContent = "Añadir"

        botonDetalles.addEventListener("click", () => {
            construirDetalles(element);
            mostrarDetalles();
        });

        botonAnadir.addEventListener("click", () => anadirEjercicioARutina(element));

        const acciones = document.createElement("article");
        acciones.className = "listado__acciones";
        acciones.append(botonDetalles, botonAnadir);

        item.append(nombre, descripcion, acciones);
        return item
}