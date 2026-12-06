import {implementarMusculos, mostrar} from "./ui.js";

const boton = document.querySelector('.crearEjercicio__ejercicioAñadir')

boton.addEventListener("click", () => {
    mostrar();
    implementarMusculos();
});




