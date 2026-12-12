import {implementarMusculos, mostrar} from "./ui.js";

const boton = document.querySelector('.crear__botonAnadir')

boton.addEventListener("click", (e) => {
    e.stopPropagation();
    mostrar();
    implementarMusculos();
});




