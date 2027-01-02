import { TEXTOS_VER } from '../ui.js';
export async function renderRegistro(contenedor) {
    contenedor.innerHTML = `
        <section class="formularios formularios--registro">
        <section class="formularios__registro" aria-labelledby="titulo-registro">
            <form class="formulario formulario--registro" action="#" method="POST" novalidate>
                        <header class="formulario__cabecera">
                            <img class="formulario__logo" src="assets/statfit-insignia.png" alt="Logo">
                            <h1 class="formulario__titulo" id="titulo-registro">Regístrate</h1>
                        </header>

                        <article class="formulario__grupo">
                            <label class="formulario__etiqueta" for="nombre">Nombre Usuario</label>
                            <input class="formulario__campo" type="text" id="nombre" name="nombre" placeholder="Ej. Carlos Garcia" minlength="4" maxlength="10" required>
                        </article>

                        <article class="formulario__grupo">
                            <label class="formulario__etiqueta" for="correo">Correo</label>
                            <input class="formulario__campo" type="email" id="correo" name="correo" aria-label="Correo electrónico" placeholder="Ej. carlosgarcia@gmail.com" required>
                        </article>

                        <article class="formulario__grupo">
                            <label class="formulario__etiqueta" for="password">Contraseña</label>
                            <section class="formulario__grupo--password">
                                <input class="formulario__campo" type="password" id="password" name="password" placeholder="**********" minlength="8" required>
                                <button type="button" class="formulario__btnMostrar" aria-label="Mostrar contraseña">${TEXTOS_VER}</button>
                            </section>
                        </article>

                        <article class="formulario__grupo">
                            <label class="formulario__etiqueta" for="confirm-password">Confirmar contraseña</label>
                            <section class="formulario__grupo--password">
                                <input class="formulario__campo" type="password" id="confirm-password" name="confirm-password" placeholder="**********" minlength="8" required>
                                <button type="button" class="formulario__btnMostrar" aria-label="Mostrar contraseña">${TEXTOS_VER}</button>
                            </section>
                        </article>

                        <article class="formulario__grupo">
                            <label class="formulario__etiqueta" for="fecha">Fecha de nacimiento</label>
                            <input class="formulario__campo formulario__campo--fecha" type="date" id="fecha" name="fecha" required>
                        </article>

                        <article class="formulario__grupo formulario__grupo--condiciones">
                            <label class="formulario__etiqueta formulario__etiqueta--enLinea" for="condiciones">Acepto condiciones:</label>
                            <input class="formulario__casilla" type="checkbox" id="condiciones" name="condiciones" required>
                        </article>

                        <article class="formulario__grupo formulario__grupo--recordar">
                            <label class="formulario__etiqueta formulario__etiqueta--enLinea" for="recordar">Recuérdame:</label>
                            <input class="formulario__casilla" type="checkbox" id="recordar" name="recordar">
                        </article>

                        <button class="formulario__boton" type="submit">Registrarse</button>

                        <p class="formulario__pie">
                          <span class="formulario__textoPie">¿Tienes cuenta?</span>
                          <a href="#/login" class="formulario__enlace" data-link>Inicia sesión</a>
                        </p>
                    </form>
            </section>

            <section class="ayuda" aria-labelledby="titulo-ayuda">
                <article class="ayuda__cabecera">
                    <h2 class="ayuda__titulo" id="titulo-ayuda">Ayuda</h2>
                    <button class="ayuda__boton" type="button" aria-expanded="false" aria-controls="texto-ayuda">
                        Mostrar ayuda
                    </button>
                </article>
                <p class="ayuda__texto" id="texto-ayuda" hidden></p>
            </section>
        </section>
    `;

    const { validarNombre, validarCorreo, validarContraseña, validarContraseñaConfirmacion, validarFecha } = await import('../validacion.js');
    const { registrarUsuario, cargarAyuda, mensajeDeRed } = await import('../almacen.js');
    const textoAyuda = contenedor.querySelector("#texto-ayuda");
    const nombre = contenedor.querySelector("#nombre");
    const correo = contenedor.querySelector("#correo");
    const password = contenedor.querySelector("#password");
    const cpassword = contenedor.querySelector("#confirm-password");
    const fecha = contenedor.querySelector("#fecha");
    const casillaRecordar = contenedor.querySelector("#recordar");

    // La fecha máxima es siempre hoy (en hora local, formato aaaa-mm-dd)
    const hoy = new Date();
    const mes = String(hoy.getMonth() + 1).padStart(2, "0");
    const dia = String(hoy.getDate()).padStart(2, "0");
    fecha.max = `${hoy.getFullYear()}-${mes}-${dia}`;

    const btnsMostrarPassword = contenedor.querySelectorAll(".formulario__btnMostrar");
    btnsMostrarPassword.forEach((btn, index) => {
        btn.addEventListener("click", () => {
            const input = index === 0 ? password : cpassword;
            const mostrar = input.type === "password";
            input.type = mostrar ? "text" : "password";
            btn.setAttribute("aria-label", mostrar ? "Ocultar contraseña" : "Mostrar contraseña");
        });
    });
    const condiciones = contenedor.querySelector(".formulario__grupo--condiciones input[type='checkbox']");
    const boton = contenedor.querySelector(".formulario__boton");

    nombre.addEventListener("blur", () => {
        nombre.dataset.tocado = "true";
        const error = validarNombre(nombre);
        if (error !== null) {
            mostrarErrorNombre(error);
        } else {
            limpiarErrorNombre();
        }
    });

    nombre.addEventListener("input", () => {
        if (nombre.dataset.tocado === "true") {
            const error = validarNombre(nombre);
            if (error !== null) {
                mostrarErrorNombre(error);
            } else {
                limpiarErrorNombre();
            }
        }
    });

    function mostrarErrorNombre(error) {
        limpiarErrorNombre();
        const grupo = nombre.parentElement;
        const p = document.createElement("p");
        p.className = "grupo__error";
        p.textContent = error;
        grupo.appendChild(p);
    }

    function limpiarErrorNombre() {
        const grupo = nombre.parentElement;
        while (grupo.querySelector("p")) {
            grupo.removeChild(grupo.lastChild);
        }
    }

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
    }

    function limpiarErrorCorreo() {
        const grupo = correo.parentElement;
        while (grupo.querySelector("p")) {
            grupo.removeChild(grupo.lastChild);
        }
    }

    password.addEventListener("blur", () => {
        password.dataset.tocado = "true";
        const error = validarContraseña(password);
        if (error !== null) {
            mostrarErrorContraseña(error);
        } else {
            limpiarErrorContraseña();
        }
    });

    password.addEventListener("input", () => {
        if (password.dataset.tocado === "true") {
            const error = validarContraseña(password);
            if (error !== null) {
                mostrarErrorContraseña(error);
            } else {
                limpiarErrorContraseña();
            }
        }
    });

    function mostrarErrorContraseña(error) {
        limpiarErrorContraseña();
        const grupo = password.parentElement;
        const p = document.createElement("p");
        p.className = "grupo__error";
        p.textContent = error;
        grupo.appendChild(p);
    }

    function limpiarErrorContraseña() {
        const grupo = password.parentElement;
        while (grupo.querySelector("p")) {
            grupo.removeChild(grupo.lastChild);
        }
    }

    cpassword.addEventListener("blur", () => {
        cpassword.dataset.tocado = "true";
        const error = validarContraseñaConfirmacion(cpassword, password);
        if (error !== null) {
            mostrarErrorContraseñaConfirmacion(error);
        } else {
            limpiarErrorContraseñaConfirmacion();
        }
    });

    cpassword.addEventListener("input", () => {
        if (cpassword.dataset.tocado === "true") {
            const error = validarContraseñaConfirmacion(cpassword, password);
            if (error !== null) {
                mostrarErrorContraseñaConfirmacion(error);
            } else {
                limpiarErrorContraseñaConfirmacion();
            }
        }
    });

    function mostrarErrorContraseñaConfirmacion(error) {
        limpiarErrorContraseñaConfirmacion();
        const grupo = cpassword.parentElement;
        const p = document.createElement("p");
        p.className = "grupo__error";
        p.textContent = error;
        grupo.appendChild(p);
    }

    function limpiarErrorContraseñaConfirmacion() {
        const grupo = cpassword.parentElement;
        while (grupo.querySelector("p")) {
            grupo.removeChild(grupo.lastChild);
        }
    }

    fecha.addEventListener("blur", () => {
        fecha.dataset.tocado = "true";
        const error = validarFecha(fecha);
        if (error !== null) {
            mostrarErrorFecha(error);
        } else {
            limpiarErrorFecha();
        }
    });

    fecha.addEventListener("input", () => {
        if (fecha.dataset.tocado === "true") {
            const error = validarFecha(fecha);
            if (error !== null) {
                mostrarErrorFecha(error);
            } else {
                limpiarErrorFecha();
            }
        }
    });

    function mostrarErrorFecha(error) {
        limpiarErrorFecha();
        const grupo = fecha.parentElement;
        const p = document.createElement("p");
        p.className = "grupo__error";
        p.textContent = error;
        grupo.appendChild(p);
    }

    function limpiarErrorFecha() {
        const grupo = fecha.parentElement;
        while (grupo.querySelector("p")) {
            grupo.removeChild(grupo.lastChild);
        }
    }

    condiciones.addEventListener("blur", () => {
        condiciones.dataset.tocado = "true";
        aceptado();
    });

    condiciones.addEventListener("change", () => {
        if (condiciones.dataset.tocado === "true") {
            aceptado();
        }
    });

    function aceptado() {
        if (condiciones.type === "checkbox" && condiciones.required && !condiciones.checked) {
            const error = "Debes aceptar las condiciones";
            mostrarErrorCondiciones(error);
            return error;
        } else {
            limpiarErrorCondiciones();
            return null;
        }
    }

    function mostrarErrorCondiciones(error) {
        limpiarErrorCondiciones();
        const grupo = condiciones.parentElement;
        const p = document.createElement("p");
        p.className = "grupo__error";
        p.textContent = error;
        grupo.appendChild(p);
    }

    function limpiarErrorCondiciones() {
        const grupo = condiciones.parentElement;
        while (grupo.querySelector("p")) {
            grupo.removeChild(grupo.lastChild);
        }
    }

    boton.addEventListener("click", async (e) => {
        e.preventDefault();

        const errorNombre = validarNombre(nombre);
        errorNombre !== null ? mostrarErrorNombre(errorNombre) : limpiarErrorNombre();

        const errorCorreo = validarCorreo(correo);
        errorCorreo !== null ? mostrarErrorCorreo(errorCorreo) : limpiarErrorCorreo();

        const errorPassword = validarContraseña(password);
        errorPassword !== null ? mostrarErrorContraseña(errorPassword) : limpiarErrorContraseña();

        const errorCpassword = validarContraseñaConfirmacion(cpassword, password);
        errorCpassword !== null ? mostrarErrorContraseñaConfirmacion(errorCpassword) : limpiarErrorContraseñaConfirmacion();

        const errorFecha = validarFecha(fecha);
        errorFecha !== null ? mostrarErrorFecha(errorFecha) : limpiarErrorFecha();

        const errorCondiciones = aceptado();

        if (
            errorNombre === null &&
            errorCorreo === null &&
            errorPassword === null &&
            errorCpassword === null &&
            errorFecha === null &&
            errorCondiciones === null
        ) {
            boton.disabled = true;
            boton.textContent = "Registrando…";
            try {
                await registrarUsuario({
                    email: correo.value.trim(),
                    password: password.value.trim(),
                    nombre: nombre.value.trim(),
                    fechaNacimiento: fecha.value.trim(),
                    recordar: casillaRecordar.checked,
                });
                vaciarFormulario();
                setTimeout(() => {
                    const returnTo = sessionStorage.getItem("returnTo") || "#/";
                    sessionStorage.removeItem("returnTo");
                    location.hash = returnTo;
                }, 1000);
            } catch (error) {
                const mensajeRed = mensajeDeRed(error);
                alert(mensajeRed || error.message || 'No se pudo registrar el usuario');
            } finally {
                boton.disabled = false;
                boton.textContent = "Registrarse";
            }
        }
    });

    function vaciarFormulario() {
        nombre.value = "";
        correo.value = "";
        password.value = "";
        cpassword.value = "";
        fecha.value = "";
        condiciones.checked = false;
        boton.textContent = "Registrarse";
        boton.classList.remove("formulario__boton--actualizar");
    }

    async function mostrarAyuda() {
        textoAyuda.hidden = false;
        textoAyuda.textContent = 'Cargando ayuda…';
        btnAyuda.textContent = "Ocultar";
        try {
            const texto = await cargarAyuda('ayuda.txt');
            textoAyuda.textContent = texto;
        } catch {
            textoAyuda.textContent = 'No se pudo cargar la ayuda.';
        }
    }

    function ocultarAyuda() {
        textoAyuda.textContent = "";
        textoAyuda.hidden = true;
        btnAyuda.textContent = "Mostrar ayuda";
    }

    const btnAyuda = contenedor.querySelector(".ayuda__boton");
    btnAyuda.addEventListener('click', () => {
        if (btnAyuda.textContent !== "Ocultar") {
            mostrarAyuda();
        } else {
            ocultarAyuda();
        }
    });

    return {
        destruir() {
            vaciarFormulario();
        }
    };
}