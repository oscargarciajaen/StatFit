import {
    biceps,
    piernas,
    pecho,
    espalda,
    hombros,
    triceps,
    abdomen,
    dorsales,
    trapecio,
    antebrazo
} from "./datos.js";

const listaGrupos = [
    { nombre: "Biceps", lista: biceps },
    { nombre: "Piernas", lista: piernas },
    { nombre: "Pecho", lista: pecho },
    { nombre: "Espalda", lista: espalda },
    { nombre: "Hombros", lista: hombros },
    { nombre: "Triceps", lista: triceps },
    { nombre: "Abdomen", lista: abdomen },
    { nombre: "Dorsales", lista: dorsales },
    { nombre: "Trapecio", lista: trapecio },
    { nombre: "Antebrazo", lista: antebrazo }
];

let listaOriginal = []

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
    x.addEventListener("click", funcion);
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

export function implementarEjercicios(musculo, esFiltrada = false) {
    limpiar();
    listadoOculto.appendChild(ponerX(implementarMusculos));



    if (!esFiltrada) {
        listaOriginal = [...musculo];
    }


    const input = document.createElement("input")
    input.type = "text"
    input.placeholder = "Escribe un ejercicios aquí"

    let ejerciciosFiltrados = []

    input.addEventListener("blur", (e) => {
        const musculoSeleccionado = e.target.value
        if (musculoSeleccionado !== null){
            ejerciciosFiltrados = listaOriginal.filter(it => it.nombre.includes(musculoSeleccionado) )
            if (ejerciciosFiltrados.length !== 0){
                implementarEjercicios(ejerciciosFiltrados, true)
            }else {
                mostrarError(grupo)
            }
    }
    });

    const grupo = document.createElement("section");
    grupo.className = "mostrarEjercicios__grupo";

    const ul = document.createElement("ul");
    ul.className = "mostrarEjercicios__lista";

    if (musculo.length !== 0){
        musculo.forEach(element => {
        const item = crearLiEjercicio(element)
        ul.appendChild(item);
    });
        grupo.appendChild(input)
        grupo.appendChild(ul);
        listadoOculto.appendChild(grupo);

    } else {
        mostrarError(grupo)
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

export function implementarMusculos() {
    limpiar();
    listadoOculto.appendChild(ponerX(ocultar));

    const inputGrupo = document.createElement("input")
    inputGrupo.placeholder = "Escribe un grupo aqui"
    inputGrupo.type = "text"

    const input = document.createElement("input")
    input.type = "text"
    input.placeholder = "Escribe un ejercicios aquí"

    listadoOculto.appendChild(input)
    listadoOculto.appendChild(inputGrupo)
    input.addEventListener("blur", (e) => {
        buscarEjercicio(e.target.value)
    })

    inputGrupo.addEventListener("blur", (e) => {
        const grupo = buscarGrupo(e.target.value)
        implementarEjercicios(grupo)
    })

    listaGrupos.forEach((it) => {
        const grupo = document.createElement("div");
        grupo.className = "mostrarEjercicios__grupo";

        const btnMusculo = document.createElement("button");
        btnMusculo.type = "button";
        btnMusculo.textContent = it.nombre;
        btnMusculo.className = "mostrarEjercicios__musculo";

        btnMusculo.addEventListener("click", () => {
            implementarEjercicios(it.lista);
            mostrar();
        });

        grupo.appendChild(btnMusculo);
        listadoOculto.appendChild(grupo);
    });
}

for (let grupo of listaGrupos){
    console.log(`${grupo.nombre} ${grupo.lista.length}` );
}

function buscarEjercicio(nombre){
  const ejercicioEncontrado = []
  listaGrupos.forEach((it) => {
    it.lista.forEach((item) => {
      if (item.nombre.includes(nombre)){
        ejercicioEncontrado.push(item)
      }
    })
  })
  implementarEjercicios(ejercicioEncontrado)
}

function buscarGrupo(nombre){
    let grupoFiltrado = listaGrupos.find((item) => item.nombre.toLowerCase() === nombre.toLowerCase())
    if (grupoFiltrado !== undefined){
        return grupoFiltrado.lista
    } else 
        grupoFiltrado = []
        return grupoFiltrado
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

        item.addEventListener("click", () => {
            construirDetalles(element);
            mostrarDetalles();
        }); 

        item.append(nombre, descripcion);
        return item
}
