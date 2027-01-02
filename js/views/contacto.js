import { obtenerUsuario } from '../sesion.js';

export async function renderContacto(contenedor) {
    const usuario = obtenerUsuario();
    const estaLogueado = !!usuario;

    contenedor.innerHTML = `
        <section class="formularios formularios--contacto">
        <section class="formularios__registro" aria-labelledby="titulo-contacto">
            <form class="formulario" action="#" method="POST" novalidate>
                    <header class="formulario__cabecera">
                        <img class="formulario__logo" src="assets/statfit-insignia.png" alt="Logo">
                        <h1 class="solo-lectores" id="titulo-contacto">Contacto</h1>
                    </header>

                    ${!estaLogueado ? `
                    <section class="formulario__aviso-sesion">
                        <p>Debes <a href="#/login" data-link>iniciar sesión</a> para enviar mensajes.</p>
                    </section>
                    ` : ''}

                    <article class="formulario__grupo">
                        <label class="formulario__etiqueta" for="telefono">Teléfono (opcional)</label>
                        <input class="formulario__campo" type="tel" id="telefono" name="telefono" placeholder="Ej. 600123456" ${estaLogueado ? '' : 'disabled'}>
                    </article>

                    <article class="formulario__grupo formulario__grupo--condiciones">
                        <label class="formulario__etiqueta formulario__etiqueta--enLinea" for="prefiero-llamada">Prefiero que me llaméis</label>
                        <input class="formulario__casilla" type="checkbox" id="prefiero-llamada" name="prefiero-llamada" ${estaLogueado ? '' : 'disabled'}>
                    </article>

                    <article class="formulario__grupo">
                        <label class="formulario__etiqueta" for="motivo">Tipo de error</label>
                        <select class="formulario__campo formulario__campo--seleccion" id="motivo" name="motivo" required ${estaLogueado ? '' : 'disabled'}>
                            <option value="" disabled selected>Selecciona un error...</option>
                            <option value="sesion">No puedo iniciar sesión o se me cierra</option>
                            <option value="rutina">Fallo al crear o guardar una rutina</option>
                            <option value="ejercicios">Un ejercicio o su imagen no carga o está mal</option>
                            <option value="calorias">El cálculo de calorías no es correcto</option>
                            <option value="visual">Algo se ve mal en la pantalla</option>
                            <option value="pesos">Los pesos no se guardan o no se ven</option>
                            <option value="otro-error">Otro error</option>
                            <option value="otro">Otro motivo</option>
                        </select>
                    </article>

                    <article class="formulario__grupo">
                        <header class="formulario__etiquetaCabecera">
                            <label class="formulario__etiqueta" for="mensaje">Mensaje</label>
                            <span class="formulario__contador">0 / 300</span>
                        </header>
                        <textarea class="formulario__campo formulario__campo--areaTexto" id="mensaje" name="mensaje" rows="4" minlength="15" maxlength="300" placeholder="Cuéntanos qué ha fallado y qué estabas haciendo..." required ${estaLogueado ? '' : 'disabled'}></textarea>
                    </article>

                    ${estaLogueado ? '<button class="formulario__boton" type="submit">Reportar error</button>' : ''}
                    <p class="formulario__error-mensaje" hidden></p>
                </form>
        </section>

        <section class="formularios__mensajes" aria-labelledby="titulo-mensajes">
            <section class="mensajes">
                <h2 class="mensajes__titulo" id="titulo-mensajes">Mensajes enviados</h2>
                <section class="mensajes__lista"></section>
            </section>
        </section>
    </section>
    `;

    const { validarTelefono, validarMotivo, validarMensaje } = await import('../validacion.js');
    const { obtenerTodos, crear, borrar } = await import('../almacen.js');

    const COLECCION = "mensajes";

    const telefono = contenedor.querySelector("#telefono");
    const prefieroLlamada = contenedor.querySelector("#prefiero-llamada");
    const motivo = contenedor.querySelector("#motivo");
    const mensaje = contenedor.querySelector("#mensaje");
    const contadorCaracteres = contenedor.querySelector(".formulario__contador");
    const formulario = contenedor.querySelector(".formulario");
    const listaMensajes = contenedor.querySelector(".mensajes__lista");
    const errorGlobal = contenedor.querySelector(".formulario__error-mensaje");

    function mostrarErrorGlobal(texto) {
        errorGlobal.hidden = false;
        errorGlobal.textContent = texto;
    }

    function limpiarErrorGlobal() {
        errorGlobal.hidden = true;
        errorGlobal.textContent = "";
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

        const esPropio = estaLogueado && usuario && datos.usuario_id === usuario.id;

        if (esPropio) {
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
                    mostrarErrorGlobal(error.message || 'No se pudo borrar el mensaje.');
                }
            });
            header.append(span, btnBorrar);
        } else {
            header.append(span);
        }

        const pAutor = document.createElement("p");
        pAutor.className = "mensaje__autor";
        let infoAutor = datos.nombre;
        if (esPropio) {
            infoAutor += " · Tuyo";
        }
        pAutor.textContent = infoAutor;

        const pTexto = document.createElement("p");
        pTexto.className = "mensaje__texto";
        pTexto.textContent = datos.mensaje;

        article.append(header, pAutor, pTexto);
        listaMensajes.appendChild(article);
    }

    async function mostrarTodos() {
        try {
            const mensajes = await obtenerTodos(COLECCION);
            while (listaMensajes.firstChild) {
                listaMensajes.removeChild(listaMensajes.lastChild);
            }
            if (mensajes.length === 0) {
                const aviso = document.createElement('p');
                aviso.textContent = 'No hay mensajes aún.';
                listaMensajes.appendChild(aviso);
            } else {
                mensajes.forEach(pintarMensaje);
            }
        } catch (error) {
            while (listaMensajes.firstChild) {
                listaMensajes.removeChild(listaMensajes.lastChild);
            }
            const aviso = document.createElement('p');
            aviso.textContent = error.message || 'No se pudieron cargar los mensajes.';
            aviso.className = 'formulario__error-mensaje';
            listaMensajes.appendChild(aviso);
        }
    }

    function vaciarFormulario() {
        telefono.value = "";
        prefieroLlamada.checked = false;
        motivo.value = "";
        mensaje.value = "";

        mensaje.dataset.tocado = "false";
    }

    formulario.addEventListener("submit", async (e) => {
        e.preventDefault();

        if (!estaLogueado) {
            alert('Debes iniciar sesión para enviar un mensaje');
            return;
        }

        const usuario = obtenerUsuario();
        const errorTelefono = validarTelefono(telefono, prefieroLlamada);
        if (errorTelefono !== null) mostrarErrorTelefono(errorTelefono);

        const errorMotivo = validarMotivo(motivo);
        if (errorMotivo !== null) mostrarErrorMotivo(errorMotivo);

        const errorMensaje = validarMensaje(mensaje);
        if (errorMensaje !== null) mostrarErrorMensaje(errorMensaje);

        if (
            errorTelefono === null &&
            errorMotivo === null &&
            errorMensaje === null
        ) {
            const nuevoMensaje = {
                usuario_id: usuario?.id || '',
                nombre: usuario?.nombre || '',
                correo: usuario?.correo || '',
                telefono: telefono.value.trim(),
                prefieroLlamada: prefieroLlamada.checked,
                motivo: motivo.options[motivo.selectedIndex].textContent,
                mensaje: mensaje.value.trim()
            };

            try {
                await crear(COLECCION, nuevoMensaje);
                vaciarFormulario();
                limpiarErrorGlobal();
                mostrarTodos();
            } catch (error) {
                mostrarErrorGlobal(error.message || 'No se pudo enviar el mensaje.');
            }
        }
    });

    await mostrarTodos();

    return {
        destruir() {
            vaciarFormulario();
        },
    };
}
