const PARES = [
    { oscuro: "calisteniaOscuro.png", claro: "calisteniaClaro.png" },
    { oscuro: "casaOscuro.png", claro: "casaClaro.png" },
    { oscuro: "gimnasioOscuro.png", claro: "gimnasio_Claro.png" },
    { oscuro: "iconoSesion.png", claro: "inicioSesionClaro.png" },
    { oscuro: "torsoOscuro.png", claro: "torso_light.png" },
    { oscuro: "statfit-logo-fondo-oscuro.png", claro: "statfit-logo-fondo-claro.png" },
    { oscuro: "statfit-insignia.png", claro: "statfit-insignia-clara.png" },
    { oscuro: "statfit-icono-redondo-oscuro.png", claro: "statfit-icono-redondo-claro.png" }
];

function cambiarImagenes(de, a) {
    const imagenes = document.querySelectorAll("img");

    imagenes.forEach((img) => {
        const src = img.getAttribute("src");
        if (src === null) return;

        const posicion = src.lastIndexOf("/") + 1;
        const ruta = src.slice(0, posicion);
        const archivo = src.slice(posicion);

        PARES.forEach((par) => {
            if (archivo === par[de]) {
                img.setAttribute("src", ruta + par[a]);
            }
        });
    });
}

export function ponerImagenesClaras() {
    cambiarImagenes("oscuro", "claro");
}

export function ponerImagenesOscuras() {
    cambiarImagenes("claro", "oscuro");
}
