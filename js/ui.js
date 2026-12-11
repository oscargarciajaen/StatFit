import { obtenerTodos } from "./almacen.js";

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

export const listadoOculto = document.querySelector('.rutina__mostrarEjercicios');
const detalles = document.querySelector('.detalleEjercicio');
const card = document.querySelector('.detalleEjercicio__modal');

export function mostrar() {
    listadoOculto.style.visibility = "visible";
}

function mostrarDetalles() {
    detalles.style.visibility = "visible";
}

function ocultar() {
    listadoOculto.style.visibility = "hidden";
}

function ocultarDetalles() {
    detalles.style.visibility = "hidden";
}

function ponerX(funcion) {
    const x = document.createElement("p");
    x.textContent = "X";
    x.className = "boton__volver";
    x.addEventListener("click", () => {
        const inputExistente = listadoOculto.querySelector(".input-buscador");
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
    ul.className = "mostrarEjercicios__lista";

    if (ejercicios.length !== 0) {
        ejercicios.forEach(element => {
            ul.appendChild(crearLiEjercicio(element));
        });
        listadoOculto.appendChild(ul);
    } else {
        const grupo = document.createElement("section");
        grupo.className = "mostrarEjercicios__grupo";
        mostrarError(grupo);
        listadoOculto.appendChild(grupo);
    }
}

function construirDetalles(e) {
    limpiarDetalles();

    const nombre = document.createElement("h1");
    nombre.className = "detalleEjercicio__nombre";
    const descripcion = document.createElement("p");
    descripcion.className = "detalleEjercicio__descripcion";
    const img = document.createElement("img");
    img.className = "detalleEjercicio__img";

    nombre.textContent = e.nombre;
    descripcion.textContent = e.descripcion;
    img.src = e.img;

    card.appendChild(ponerX(ocultarDetalles));
    card.appendChild(nombre);
    card.appendChild(img);
    card.appendChild(descripcion);
}

export function implementarMusculos(gruposAMostrar = null) {
    limpiar();
    listadoOculto.appendChild(ponerX(ocultar));

    const contenedorBuscador = document.createElement("div");
    contenedorBuscador.className = "contenedor-buscador";

    const inputBuscador = document.createElement("input");
    inputBuscador.type = "text";
    inputBuscador.placeholder = "Buscar ejercicio...";
    inputBuscador.className = "input-buscador";
    contenedorBuscador.appendChild(inputBuscador);
    listadoOculto.appendChild(contenedorBuscador);

    const grupos = gruposAMostrar || listaGrupos;

    const contenedorFiltros = document.createElement("div");
    contenedorFiltros.className = "contenedor-filtros";

    const selectGrupo = document.createElement("select");
    selectGrupo.className = "select-grupo";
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
    selectTipo.className = "select-tipo";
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
    selectOrden.className = "select-orden";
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
    btnFiltrar.className = "btn-filtrar";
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
        ul.className = "mostrarEjercicios__lista";

        if (ejercicios.length !== 0) {
            ejercicios.forEach(element => {
                const item = crearLiEjercicio(element);
                ul.appendChild(item);
            });
            listadoOculto.appendChild(ul);
        } else {
            const grupoSec = document.createElement("section");
            grupoSec.className = "mostrarEjercicios__grupo";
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
        grupo.className = "mostrarEjercicios__grupo";

        const h1 = document.createElement("h1")
        h1.textContent = it
        const btnMusculo = document.createElement("button");
        btnMusculo.type = "button";
        btnMusculo.textContent =  "Mostrar ejercicios";
        btnMusculo.className = "mostrarEjercicios__musculo";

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
        ul.className = "mostrarEjercicios__lista";

        if (ejerciciosEncontrados.length !== 0) {
            ejerciciosEncontrados.forEach(element => {
                const item = crearLiEjercicio(element);
                ul.appendChild(item);
            });
            listadoOculto.appendChild(ul);
        } else {
            const grupoSec = document.createElement("section");
            grupoSec.className = "mostrarEjercicios__grupo";
            mostrarError(grupoSec);
            listadoOculto.appendChild(grupoSec);
        }
    });
}

function mostrarError(seccion){
    const errorExiste = seccion.querySelector(".error")
    if (errorExiste === null){
        const error = document.createElement("p") 
        error.className="error"
        error.style.color = "red"
        error.textContent = "No hay coincidencias"
        seccion.insertBefore(error, seccion.children[1] || null)

        listadoOculto.appendChild(seccion)
    }else {
        errorExiste.textContent="No hay coincidencias"
    }
}

function crearLiEjercicio(element){
    const item = document.createElement("li");
        item.className = "mostrarEjercicios__item";

        const nombre = document.createElement("span");
        nombre.className = "mostrarEjercicios__nombre";
        nombre.textContent = element.nombre;

        const descripcion = document.createElement("p");
        descripcion.className = "mostrarEjercicios__descripcion";
        descripcion.textContent = element.descripcion;

        const botonDetalles = document.createElement("button");
        botonDetalles.className = "item__botonDetalles"
        botonDetalles.textContent = "Mostrar Detalles"

        botonDetalles.addEventListener("click", () => {
            construirDetalles(element);
            mostrarDetalles();
        }); 

        item.append(nombre, descripcion, botonDetalles);
        return item
}