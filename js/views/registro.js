export async function renderRegistro(contenedor) {
    contenedor.innerHTML = `
        <section class="formularios formularios--registro">
        <section class="formularios__registro" aria-labelledby="titulo-registro">
            <form class="formulario formulario--registro" action="#" method="POST" novalidate>
                        <header class="formulario__cabecera">
                            <img class="formulario__logo" src="assets/logo.png" alt="Logo">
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
                            <input class="formulario__campo" type="password" id="password" name="password" placeholder="**********" minlength="8" required>
                        </article>

                        <article class="formulario__grupo">
                            <label class="formulario__etiqueta" for="confirm-password">Confirmar contraseña</label>
                            <input class="formulario__campo" type="password" id="confirm-password" name="confirm-password" placeholder="**********" minlength="8" required>
                        </article>

                        <article class="formulario__grupo">
                            <label class="formulario__etiqueta" for="fecha">Fecha de nacimiento</label>
                            <input class="formulario__campo formulario__campo--fecha" type="date" id="fecha" name="fecha" max="2026-11-24" required>
                        </article>

                        <article class="formulario__grupo formulario__grupo--condiciones">
                            <label class="formulario__etiqueta formulario__etiqueta--enLinea" for="condiciones">Acepto condiciones:</label>
                            <input class="formulario__casilla" type="checkbox" id="condiciones" name="condiciones" required>
                        </article>

                        <button class="formulario__boton" type="submit">Registrarse</button>

                        <p class="formulario__pie">
                          <span class="formulario__textoPie">¿Tienes cuenta?</span>
                          <a href="#/login" class="formulario__enlace" data-link>Inicia sesión</a>
                        </p>
                    </form>
            </section>

            <section class="formularios__mensajes" aria-labelledby="titulo-usuarios">
                <section class="mensajes">
                    <h2 class="mensajes__titulo" id="titulo-usuarios">Usuarios registrados</h2>
                    <section class="mensajes__lista"></section>
                </section>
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
    const { obtenerTodos, crear, borrar, actualizar, cargarAyuda } = await import('../almacen.js');

    const COLECCION = "usuarios";

    const textoAyuda = contenedor.querySelector("#texto-ayuda");
    const nombre = contenedor.querySelector("#nombre");
    const correo = contenedor.querySelector("#correo");
    const password = contenedor.querySelector("#password");
    const cpassword = contenedor.querySelector("#confirm-password");
    const fecha = contenedor.querySelector("#fecha");
    const condiciones = contenedor.querySelector(".formulario__grupo--condiciones input[type='checkbox']");
    const boton = contenedor.querySelector(".formulario__boton");
    const listaUsuarios = contenedor.querySelector(".mensajes__lista");

    let usuarioEditandoId = null;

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
            const nuevoUsuario = {
                nombre: nombre.value.trim(),
                correo: correo.value.trim(),
                fechaNacimiento: fecha.value.trim(),
            };

            await crear(COLECCION, nuevoUsuario);
            vaciarFormulario();
            mostrarUsuarios();
        }
    });

    async function mostrarUsuarios() {
        const todos = await obtenerTodos(COLECCION);
        while (listaUsuarios.firstChild) {
            listaUsuarios.removeChild(listaUsuarios.lastChild);
        }

        let editarButtonActual = null;

        todos.forEach(it => {
            const articleUsuario = document.createElement("article");
            articleUsuario.className = "mensaje";

            const header = document.createElement("header");
            header.className = "mensaje__cabecera";

            const nombreUsuario = document.createElement("h3");
            nombreUsuario.className = "mensaje__motivo";
            nombreUsuario.textContent = it.nombre;

            const sectionAcciones = document.createElement("section");
            sectionAcciones.className = "mensaje__acciones";

            const editarButton = document.createElement("button");
            editarButton.className = "mensaje__editar";
            editarButton.textContent = "Editar";

            editarButton.addEventListener("click", () => {
                // Click en "Mantener" -> cancelar edición
                if (usuarioEditandoId === it.id && editarButton.textContent === "Mantener") {
                    cancelarEdicion();
                    return;
                }

                // Click en "Actualizar" (después de "Mantener") -> ejecutar actualización
                if (usuarioEditandoId === it.id && editarButton.textContent === "Actualizar") {
                    actualizarUsuario(it.id);
                    return;
                }

                // Si estaba editando otro usuario, cancelar ese primero
                if (usuarioEditandoId !== null) {
                    cancelarEdicion();
                }

                // Entrar en modo edición (click en "Editar")
                usuarioEditandoId = it.id;
                editarButtonActual = editarButton;
                nombre.value = it.nombre;
                correo.value = it.correo;
                fecha.value = it.fechaNacimiento;
                condiciones.checked = true;

                boton.textContent = "Actualizar";
                boton.classList.add("formulario__boton--actualizar");

                editarButton.textContent = "Mantener";
                editarButton.classList.add("mensaje__editar--mantener");
            });

            boton.addEventListener("click", async (e) => {
                if (!usuarioEditandoId) return; // modo registro, manejado por otro listener

                e.preventDefault();

                if (!confirm("¿Seguro que quieres actualizar?")) return;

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
                    const usuarioActualizado = {
                        nombre: nombre.value.trim(),
                        correo: correo.value.trim(),
                        fechaNacimiento: fecha.value.trim(),
                    };

                    await actualizar(COLECCION, usuarioEditandoId, usuarioActualizado);
                    vaciarFormulario();
                    usuarioEditandoId = null;
                    boton.textContent = "Registrarse";
                    boton.classList.remove("formulario__boton--actualizar");
                    mostrarUsuarios();
                }
            });

            const borrarButton = document.createElement("button");
            borrarButton.className = "mensaje__borrar";
            borrarButton.textContent = "Borrar";

            borrarButton.addEventListener("click", async () => {
                if (confirm("¿Seguro que quieres borrar?")) {
                    await borrar(COLECCION, it.id);
                    mostrarUsuarios();
                }
            });

            const pGmail = document.createElement("p");
            pGmail.className = "mensaje__autor";
            pGmail.textContent = it.correo;

            const pFecha = document.createElement("p");
            pFecha.className = "mensaje__texto";
            pFecha.textContent = "Nacimiento: " + it.fechaNacimiento;

            sectionAcciones.appendChild(editarButton);
            sectionAcciones.appendChild(borrarButton);

            header.appendChild(nombreUsuario);
            header.appendChild(sectionAcciones);

            articleUsuario.appendChild(header);
            articleUsuario.appendChild(pGmail);
            articleUsuario.appendChild(pFecha);

            listaUsuarios.appendChild(articleUsuario);
        });

        function cancelarEdicion() {
            const btn = editarButtonActual;
            usuarioEditandoId = null;
            editarButtonActual = null;
            vaciarFormulario();
            if (btn) {
                btn.textContent = "Editar";
                btn.classList.remove("mensaje__editar--mantener");
                btn.classList.remove("mensaje__editar--actualizar");
            }
        }

        async function actualizarUsuario(id) {
            const usuarioActualizado = {
                nombre: nombre.value.trim(),
                correo: correo.value.trim(),
                fechaNacimiento: fecha.value.trim(),
            };
            await actualizar(COLECCION, id, usuarioActualizado);
            vaciarFormulario();
            mostrarUsuarios();
        }
    }

    function vaciarFormulario() {
        nombre.value = "";
        correo.value = "";
        password.value = "";
        cpassword.value = "";
        fecha.value = "";
        condiciones.checked = false;
        usuarioEditandoId = null;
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
        } catch (error) {
            textoAyuda.textContent = 'No se pudo cargar la ayuda.';
            console.error(error);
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

    await mostrarUsuarios();

    return {
        destruir() {
            vaciarFormulario();
        }
    };
}