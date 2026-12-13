import {implementarMusculos, mostrar} from "./ui.js";

let boton = null;
let handler = null;

export function init(contenedor) {
    if (!contenedor) {
        return;
    }
    boton = contenedor.querySelector('.crear__botonAnadir');
    if (boton && !handler) {
        handler = (e) => {
            e.stopPropagation();
            mostrar();
            implementarMusculos();
        };
        boton.addEventListener('click', handler);
    }
}

export function destroy() {
    if (boton && handler) {
        boton.removeEventListener('click', handler);
        handler = null;
        boton = null;
    }
}
