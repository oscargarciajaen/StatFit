import {
    validarNombre,
    validarCorreo
} from "./validacion.js"

import { obtenerTodos } from "./almacen.js"

const COLECCION = "usuarios"

const nombre = document.querySelector("#nombre-acceso")
const correo = document.querySelector("#correo-acceso")
const boton = document.querySelector(".formulario__boton")
const errorAcceso = document.querySelector("#error-acceso")
const exitoAcceso = document.querySelector("#exito-acceso")
const sesionActiva = document.querySelector("#sesion-activa")
const nombreSesion = document.querySelector("#usuario-sesion-nombre")
const btnCerrar = document.querySelector("#btn-cerrar-sesion")

nombre.addEventListener("blur", () => {
    nombre.dataset.tocado = "true"
    const error = validarNombre(nombre)
    if (error !== null) {
        mostrarErrorNombre(error)
    } else {
        limpiarErrorNombre()
    }
})

nombre.addEventListener("input", () => {
    if (nombre.dataset.tocado === "true") {
        const error = validarNombre(nombre)
        if (error !== null) {
            mostrarErrorNombre(error)
        } else {
            limpiarErrorNombre()
        }
    }
})

function mostrarErrorNombre(error) {
    limpiarErrorNombre()
    const grupo = nombre.parentElement
    const idError = "error-nombre"

    const p = document.createElement("p")
    p.id = idError
    p.className = "grupo__error"
    p.textContent = error
    grupo.appendChild(p)
    nombre.setAttribute("aria-invalid", "true")
}

function limpiarErrorNombre() {
    const grupo = nombre.parentElement
    while (grupo.querySelector("p")) {
        grupo.removeChild(grupo.lastChild)
    }
    nombre.removeAttribute("aria-invalid")
}

correo.addEventListener("blur", () => {
    correo.dataset.tocado = "true"
    const error = validarCorreo(correo)
    if (error !== null) {
        mostrarErrorCorreo(error)
    } else {
        limpiarErrorCorreo()
    }
})

correo.addEventListener("input", () => {
    if (correo.dataset.tocado === "true") {
        const error = validarCorreo(correo)
        if (error !== null) {
            mostrarErrorCorreo(error)
        } else {
            limpiarErrorCorreo()
        }
    }
})

function mostrarErrorCorreo(error) {
    limpiarErrorCorreo()
    const grupo = correo.parentElement
    const idError = "error-correo"

    const p = document.createElement("p")
    p.id = idError
    p.className = "grupo__error"
    p.textContent = error
    grupo.appendChild(p)
    correo.setAttribute("aria-invalid", "true")
}

function limpiarErrorCorreo() {
    const grupo = correo.parentElement
    while (grupo.querySelector("p")) {
        grupo.removeChild(grupo.lastChild)
    }
    correo.removeAttribute("aria-invalid")
}

boton.addEventListener("click", async (e) => {
    e.preventDefault()

    const errorNombre = validarNombre(nombre)
    errorNombre !== null ? mostrarErrorNombre(errorNombre) : limpiarErrorNombre()

    const errorCorreo = validarCorreo(correo)
    errorCorreo !== null ? mostrarErrorCorreo(errorCorreo) : limpiarErrorCorreo()

    if (errorNombre === null && errorCorreo === null) {
        const parametros = new URLSearchParams()
        parametros.set('nombre', nombre.value.trim())
        parametros.set('correo', correo.value.trim())

        try {
            const usuarios = await obtenerTodos(COLECCION, parametros)

            if (usuarios.length === 0) {
                errorAcceso.hidden = false
                errorAcceso.textContent = "Usuario o correo incorrectos"
                exitoAcceso.hidden = true
                return
            }

            errorAcceso.hidden = true
            exitoAcceso.hidden = false
            exitoAcceso.textContent = "Acceso correcto"
            const usuario = usuarios[0]
            sessionStorage.setItem("usuario", JSON.stringify(usuario))
            mostrarUsuarioSesion(usuario)
            vaciarFormulario()
        } catch (error) {
            errorAcceso.hidden = false
            errorAcceso.textContent = "No se pudo comprobar el acceso"
            exitoAcceso.hidden = true
            console.error(error)
        }
    }
})

function mostrarUsuarioSesion(usuario) {
    nombreSesion.textContent = `Usuario: ${usuario.nombre}`
    sesionActiva.hidden = false
}

btnCerrar.addEventListener("click", () => {
    sessionStorage.removeItem("usuario")
    sesionActiva.hidden = true
})

const usuarioGuardado = sessionStorage.getItem("usuario")
if (usuarioGuardado) {
    const usuario = JSON.parse(usuarioGuardado)
    mostrarUsuarioSesion(usuario)
    vaciarFormulario()
}

function vaciarFormulario() {
    nombre.value = ""
    correo.value = ""
    nombre.dataset.tocado = "false"
    correo.dataset.tocado = "false"
    limpiarErrorNombre()
    limpiarErrorCorreo()
}

