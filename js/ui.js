const datos = await (await fetch("./db.json")).json();

const listaGrupos = [
    { nombre: "Biceps", lista: datos.biceps },
    { nombre: "Piernas", lista: datos.piernas },
    { nombre: "Pecho", lista: datos.pecho },
    { nombre: "Espalda", lista: datos.espalda },
    { nombre: "Hombros", lista: datos.hombros },
    { nombre: "Triceps", lista: datos.triceps },
    { nombre: "Abdomen", lista: datos.abdomen },
    { nombre: "Dorsales", lista: datos.dorsales },
    { nombre: "Trapecio", lista: datos.trapecio },
    { nombre: "Antebrazo", lista: datos.antebrazo }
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

export function implementarEjercicios(musculo) {
    limpiar();
    listadoOculto.appendChild(ponerX(implementarMusculos));

    const grupo = document.createElement("section");
    grupo.className = "mostrarEjercicios__grupo";

    const ul = document.createElement("ul");
    ul.className = "mostrarEjercicios__lista";

    if (musculo.length !== 0){
        musculo.forEach(element => {
        const item = crearLiEjercicio(element)
        ul.appendChild(item);
    });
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

    const input = document.createElement("input")
    input.type = "text"
    input.placeholder = "Escribe un ejercicios aquí"

    listadoOculto.appendChild(input)
    input.addEventListener("blur", (e) => {
        buscarEjercicio(e.target.value)
    })

    const contenedorFiltros = document.createElement("div")
    contenedorFiltros.className = "contenedor-filtros"

    const selectGrupo = document.createElement("select")
    selectGrupo.className = "select-grupo"
    listaGrupos.forEach((it) => {
        const opcion = document.createElement("option")
        opcion.value = it.nombre
        opcion.textContent = it.nombre
        selectGrupo.appendChild(opcion)
    })

    const tipos = ["casa", "calistenia", "gimnasio"]
    const selectTipo = document.createElement("select")
    selectTipo.className = "select-tipo"
    tipos.forEach((tipo) => {
        const opcion = document.createElement("option")
        opcion.value = tipo
        opcion.textContent = tipo
        selectTipo.appendChild(opcion)
    })

    const btnFiltrar = document.createElement("button")
    btnFiltrar.type = "button"
    btnFiltrar.textContent = "Filtrar"
    btnFiltrar.className = "btn-filtrar"

    contenedorFiltros.appendChild(selectGrupo)
    contenedorFiltros.appendChild(selectTipo)
    contenedorFiltros.appendChild(btnFiltrar)
    listadoOculto.appendChild(contenedorFiltros)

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

function buscarEjercicio(nombre){
  const filtro = nombre.toLowerCase()
  const ejercicioEncontrado = []
  listaGrupos.forEach((it) => {
    it.lista.forEach((item) => {
      if (item.nombre.toLowerCase().includes(filtro)){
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
