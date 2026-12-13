export async function renderContacto(contenedor) {
    contenedor.innerHTML = `
        <main class="formularios formularios--contacto">
            <section class="formularios__registro" aria-labelledby="titulo-contacto">
                <form class="formulario" action="#" method="POST" novalidate>
                    <header class="formulario__cabecera">
                        <img class="formulario__logo" src="assets/logo.png" alt="Logo">
                        <h1 class="formulario__titulo" id="titulo-contacto">Contacto</h1>
                    </header>

                    <article class="formulario__grupo">
                        <label class="formulario__etiqueta" for="nombre">Nombre</label>
                        <input class="formulario__campo" type="text" id="nombre" name="nombre" placeholder="Ej. Carlos García" minlength="3" maxlength="40" required>
                    </article>

                    <article class="formulario__grupo">
                        <label class="formulario__etiqueta" for="correo">Correo</label>
                        <input class="formulario__campo" type="email" id="correo" name="correo" aria-label="Correo electrónico" placeholder="Ej. carlosgarcia@gmail.com" required>
                    </article>

                    <article class="formulario__grupo">
                        <label class="formulario__etiqueta" for="telefono">Teléfono (opcional)</label>
                        <input class="formulario__campo" type="tel" id="telefono" name="telefono" placeholder="Ej. 600123456">
                    </article>

                    <article class="formulario__grupo formulario__grupo--condiciones">
                        <label class="formulario__etiqueta formulario__etiqueta--enLinea" for="prefiero-llamada">Prefiero que me llaméis</label>
                        <input class="formulario__casilla" type="checkbox" id="prefiero-llamada" name="prefiero-llamada">
                    </article>

                    <article class="formulario__grupo">
                        <label class="formulario__etiqueta" for="motivo">Motivo de consulta</label>
                        <select class="formulario__campo formulario__campo--seleccion" id="motivo" name="motivo" required>
                            <option value="" disabled selected>Selecciona un motivo...</option>
                            <option value="rutina">Duda sobre una rutina o ejercicio</option>
                            <option value="calorias">Error en el cálculo de calorías</option>
                            <option value="proponer">Proponer un nuevo ejercicio</option>
                            <option value="cuenta">Incidencia con mi cuenta</option>
                        </select>
                    </article>

                    <article class="formulario__grupo">
                        <header class="formulario__etiquetaCabecera">
                            <label class="formulario__etiqueta" for="mensaje">Mensaje</label>
                            <span class="formulario__contador">0 / 300</span>
                        </header>
                        <textarea class="formulario__campo formulario__campo--areaTexto" id="mensaje" name="mensaje" rows="4" minlength="15" maxlength="300" placeholder="Cuéntanos en qué podemos ayudarte..." required></textarea>
                    </article>

                    <button class="formulario__boton" type="submit">Enviar mensaje</button>
                </form>
            </section>

            <section class="formularios__mensajes" aria-labelledby="titulo-mensajes">
                <section class="mensajes">
                    <h2 class="mensajes__titulo" id="titulo-mensajes">Mensajes enviados</h2>
                    <section class="mensajes__lista"></section>
                </section>
            </section>
        </main>
    `;

    const { validarNombre, validarCorreo, validarTelefono, validarMotivo, validarMensaje } = await import('../validacion.js');
    const { obtenerTodos, crear, borrar } = await import('../almacen.js');

    const COLECCION = "mensajes";

    const nombre = contenedor.querySelector("#nombre");
    const correo = contenedor.querySelector("#correo");
    const telefono = contenedor.querySelector("#telefono");
    const prefieroLlamada = contenedor.querySelector("#prefiero-llamada");
    const motivo = contenedor.querySelector("#motivo");
    const mensaje = contenedor.querySelector("#mensaje");
    const contadorCaracteres = contenedor.querySelector(".formulario__contador");
    const boton = contenedor.querySelector(".formulario__boton");
    const listaMensajes = contenedor.querySelector(".mensajes__lista");

    nombre.addEventListener("input", () => {
        localStorage.setItem("nombre", nombre.value);
    });

    correo.addEventListener("input", () => {
        localStorage.setItem("correo", correo.value);
    });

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

    telefono.addEventListener("blur", () => {
        telefono.dataset.tocado = "true";
        const error = validarTelefono(telefono, prefieroLlamada);
        if (error !== null) {
            mostrarErrorTelefono(error);
        } else {
            limpiarErrorTelefono();
        }
    });

    telefono.addEventListener("input", () => {
        if (telefono.dataset.tocado === "true") {
            const error = validarTelefono(telefono, prefieroLlamada);
            if (error !== null) {
                mostrarErrorTelefono(error);
            } else {
                limpiarErrorTelefono();
            }
        }
    });

    prefieroLlamada.addEventListener("change", () => {
        telefono.dataset.tocado = "true";
        const error = validarTelefono(telefono, prefieroLlamada);
        if (error !== null) {
            mostrarErrorTelefono(error);
        } else {
            limpiarErrorTelefono();
        }
    });

    function mostrarErrorTelefono(error) {
        limpiarErrorTelefono();
        const grupo = telefono.parentElement;
        const p = document.createElement("p");
        p.className = "grupo__error";
        p.textContent = error;
        grupo.appendChild(p);
    }

    function limpiarErrorTelefono() {
        const grupo = telefono.parentElement;
        while (grupo.querySelector("p")) {
            grupo.removeChild(grupo.lastChild);
        }
    }

    motivo.addEventListener("blur", () => {
        motivo.dataset.tocado = "true";
        const error = validarMotivo(motivo);
        if (error !== null) {
            mostrarErrorMotivo(error);
        } else {
            limpiarErrorMotivo();
        }
    });

    motivo.addEventListener("change", () => {
        motivo.dataset.tocado = "true";
        const error = validarMotivo(motivo);
        if (error !== null) {
            mostrarErrorMotivo(error);
        } else {
            limpiarErrorMotivo();
        }
    });

    function mostrarErrorMotivo(error) {
        limpiarErrorMotivo();
        const grupo = motivo.parentElement;
        const p = document.createElement("p");
        p.className = "grupo__error";
        p.textContent = error;
        grupo.appendChild(p);
    }

    function limpiarErrorMotivo() {
        const grupo = motivo.parentElement;
        while (grupo.querySelector("p")) {
            grupo.removeChild(grupo.lastChild);
        }
    }

    mensaje.addEventListener("blur", () => {
        mensaje.dataset.tocado = "true";
        const error = validarMensaje(mensaje);
        if (error !== null) {
            mostrarErrorMensaje(error);
        } else {
            limpiarErrorMensaje();
        }
    });

    mensaje.addEventListener("input", (e) => {
        actualizarContadorMensaje(e.target.value);
        if (mensaje.dataset.tocado === "true") {
            const error = validarMensaje(mensaje);
            if (error !== null) {
                mostrarErrorMensaje(error);
            } else {
                limpiarErrorMensaje();
            }
        }
    });

    function actualizarContadorMensaje(valor) {
        const max = mensaje.maxLength;
        contadorCaracteres.textContent = `${valor.length} / ${max}`;
    }

    function mostrarErrorMensaje(error) {
        limpiarErrorMensaje();
        const grupo = mensaje.parentElement;
        const p = document.createElement("p");
        p.className = "grupo__error";
        p.textContent = error;
        grupo.appendChild(p);
    }

    function limpiarErrorMensaje() {
        const grupo = mensaje.parentElement;
        while (grupo.querySelector("p")) {
            grupo.removeChild(grupo.lastChild);
        }
    }

    function pintarMensaje(datos) {
        const article = document.createElement("article");
        article.className = "mensaje";
        article.dataset.id = datos.id;

        const header = document.createElement("header");
        header.className = "mensaje__cabecera";

        const span = document.createElement("span");
        span.className = "mensaje__motivo";
        span.textContent = datos.motivo;

        const btnBorrar = document.createElement("button");
        btnBorrar.className = "mensaje__borrar";
        btnBorrar.type = "button";
        btnBorrar.setAttribute("aria-label", "Borrar mensaje");
        btnBorrar.textContent = "Borrar";

        btnBorrar.addEventListener("click", async () => {
            try {
                await borrar(COLECCION, datos.id);
                article.remove();
            } catch (error) {
                console.error(error);
            }
        });

        const pAutor = document.createElement("p");
        pAutor.className = "mensaje__autor";
        let infoAutor = `${datos.nombre} (${datos.correo})`;
        if (datos.telefono !== "") {
            infoAutor += ` · ${datos.telefono}`;
        }
        if (datos.prefieroLlamada) {
            infoAutor += " · Prefiere llamada";
        }
        pAutor.textContent = infoAutor;

        const pTexto = document.createElement("p");
        pTexto.className = "mensaje__texto";
        pTexto.textContent = datos.mensaje;

        header.append(span, btnBorrar);
        article.append(header, pAutor, pTexto);
        listaMensajes.appendChild(article);
    }

    async function mostrarTodos() {
        try {
            const mensajes = await obtenerTodos(COLECCION);
            while (listaMensajes.firstChild) {
                listaMensajes.removeChild(listaMensajes.lastChild);
            }
            mensajes.forEach(pintarMensaje);
        } catch (error) {
            console.error(error);
        }
    }

    function vaciarFormulario() {
        nombre.value = "";
        correo.value = "";
        telefono.value = "";
        prefieroLlamada.checked = false;
        motivo.value = "";
        mensaje.value = "";

        localStorage.removeItem("nombre");
        localStorage.removeItem("correo");

        nombre.dataset.tocado = "false";
        correo.dataset.tocado = "false";
    }

    boton.addEventListener("click", async (e) => {
        e.preventDefault();

        const errorNombre = validarNombre(nombre);
        if (errorNombre !== null) mostrarErrorNombre(errorNombre);

        const errorCorreo = validarCorreo(correo);
        if (errorCorreo !== null) mostrarErrorCorreo(errorCorreo);

        const errorTelefono = validarTelefono(telefono, prefieroLlamada);
        if (errorTelefono !== null) mostrarErrorTelefono(errorTelefono);

        const errorMotivo = validarMotivo(motivo);
        if (errorMotivo !== null) mostrarErrorMotivo(errorMotivo);

        const errorMensaje = validarMensaje(mensaje);
        if (errorMensaje !== null) mostrarErrorMensaje(errorMensaje);

        if (
            errorNombre === null &&
            errorCorreo === null &&
            errorTelefono === null &&
            errorMotivo === null &&
            errorMensaje === null
        ) {
            const nuevoMensaje = {
                nombre: nombre.value.trim(),
                correo: correo.value.trim(),
                telefono: telefono.value.trim(),
                prefieroLlamada: prefieroLlamada.checked,
                motivo: motivo.options[motivo.selectedIndex].textContent,
                mensaje: mensaje.value.trim()
            };

            try {
                await crear(COLECCION, nuevoMensaje);
                vaciarFormulario();
                mostrarTodos();
            } catch (error) {
                console.error(error);
            }
        }
    });

    nombre.value = localStorage.getItem("nombre") ?? "";

    if (nombre.value !== "") {
        nombre.dataset.tocado = "true";
        const error = validarNombre(nombre);
        if (error !== null) {
            mostrarErrorNombre(error);
        }
    }

    correo.value = localStorage.getItem("correo") ?? "";

    if (correo.value !== "") {
        correo.dataset.tocado = "true";
        const error = validarCorreo(correo);
        if (error !== null) {
            mostrarErrorCorreo(error);
        }
    }

    await mostrarTodos();

    return {
        destruir() {
            vaciarFormulario();
        },
    };
}
