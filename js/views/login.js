import { TEXTOS_VER } from '../ui.js';
export async function renderLogin(contenedor) {
    contenedor.innerHTML = `
        <section class="formularios formularios--login">
            <section class="formularios__registro" aria-labelledby="titulo-login">
                <form class="formulario formulario--login" action="#" method="POST" novalidate>
                    <header class="formulario__cabecera">
                        <img class="formulario__logo" src="assets/statfit-insignia.png" alt="Logo">
                        <h1 class="formulario__titulo" id="titulo-login">Iniciar sesión</h1>
                    </header>

                    <article class="formulario__grupo">
                        <label class="formulario__etiqueta" for="correo">Correo</label>
                        <input class="formulario__campo" type="email" id="correo" name="correo" aria-label="Correo electrónico" placeholder="Ej. carlosgarcia@gmail.com" required>
                    </article>

                    <article class="formulario__grupo">
                        <label class="formulario__etiqueta" for="password">Contraseña</label>
                        <section class="formulario__grupo--password">
                            <input class="formulario__campo" type="password" id="password" name="password" placeholder="**********" required>
                            <button type="button" class="formulario__btnMostrar" aria-label="Mostrar contraseña">${TEXTOS_VER}</button>
                        </section>
                    </article>

                    <p class="formulario__error" hidden></p>
                    <p class="formulario__exito" hidden></p>

                    <article class="formulario__grupo formulario__grupo--recordar">
                        <label class="formulario__etiqueta formulario__etiqueta--enLinea" for="recordar">Recuérdame</label>
                        <input class="formulario__casilla" type="checkbox" id="recordar" name="recordar">
                    </article>

                    <button class="formulario__boton" type="submit">Iniciar sesión</button>

                    <p class="formulario__pie">
                        <span class="formulario__textoPie">¿No tienes cuenta?</span>
                        <a href="#/registro" class="formulario__enlace" data-link>Regístrate</a>
                    </p>
                </form>
            </section>
        </section>
    `;

    const { validarCorreo } = await import('../validacion.js');
    const { iniciarSesion, mensajeDeRed } = await import('../almacen.js');

    const formulario = contenedor.querySelector(".formulario--login");
    const correo = contenedor.querySelector("#correo");
    const password = contenedor.querySelector("#password");
    const btnMostrarPassword = contenedor.querySelector(".formulario__btnMostrar");
    const boton = contenedor.querySelector(".formulario__boton");
    const casillaRecordar = contenedor.querySelector("#recordar");

    btnMostrarPassword.addEventListener("click", () => {
        const mostrar = password.type === "password";
        password.type = mostrar ? "text" : "password";
        btnMostrarPassword.setAttribute("aria-label", mostrar ? "Ocultar contraseña" : "Mostrar contraseña");
    });
    const errorLogin = contenedor.querySelector(".formulario__error");
    const exitoLogin = contenedor.querySelector(".formulario__exito");

    correo.addEventListener("blur", () => {
        correo.dataset.tocado = "true";
        const error = validarCorreo(correo);
        if (error !== null) {
            mostrarErrorCorreo(error);
        } else {
            limpiarErrorCorreo();
        }
    });

    correo.addEventListener("input", () => {
        if (correo.dataset.tocado === "true") {
            const error = validarCorreo(correo);
            if (error !== null) {
                mostrarErrorCorreo(error);
            } else {
                limpiarErrorCorreo();
            }
        }
    });

    function mostrarErrorCorreo(error) {
        limpiarErrorCorreo();
        const grupo = correo.parentElement;
        const p = document.createElement("p");
        p.className = "grupo__error";
        p.textContent = error;
        grupo.appendChild(p);
        correo.setAttribute("aria-invalid", "true");
    }

    function limpiarErrorCorreo() {
        const grupo = correo.parentElement;
        while (grupo.querySelector("p")) {
            grupo.removeChild(grupo.lastChild);
        }
        correo.removeAttribute("aria-invalid");
    }

    async function manejarLogin(e) {
        e.preventDefault();

        const errorCorreo = validarCorreo(correo);
        errorCorreo !== null ? mostrarErrorCorreo(errorCorreo) : limpiarErrorCorreo();

        if (errorCorreo === null) {
            boton.disabled = true;
            boton.textContent = "Accediendo...";
            errorLogin.hidden = true;
            exitoLogin.hidden = true;

            try {
                await iniciarSesion({
                    email: correo.value.trim(),
                    password: password.value.trim(),
                    recordar: casillaRecordar.checked,
                });
                errorLogin.hidden = true;
                exitoLogin.hidden = false;
                exitoLogin.textContent = "Acceso correcto";
                vaciarFormulario();
                setTimeout(() => {
                    const returnTo = sessionStorage.getItem("returnTo") || "#/";
                    sessionStorage.removeItem("returnTo");
                    location.hash = returnTo;
                }, 1000);
            } catch (error) {
                const mensajeRed = mensajeDeRed(error);
                errorLogin.hidden = false;
                errorLogin.textContent = mensajeRed || error.message || "Correo o contraseña incorrectos";
                exitoLogin.hidden = true;
            } finally {
                boton.disabled = false;
                boton.textContent = "Iniciar sesión";
            }
        }
    }

    boton.addEventListener("click", manejarLogin);
    formulario.addEventListener("submit", manejarLogin);

    function vaciarFormulario() {
        correo.value = "";
        password.value = "";
        correo.dataset.tocado = "false";
        limpiarErrorCorreo();
    }

    return {
        destruir() {
            vaciarFormulario();
            boton.removeEventListener("click", manejarLogin);
            formulario.removeEventListener("submit", manejarLogin);
        }
    };
}