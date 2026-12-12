import { validarNumero } from "./validacion.js"

const campos = document.querySelectorAll(".datos__campo[type='number']")

function marcarError(campo, hayError) {
    if (hayError) {
        campo.setAttribute("aria-invalid", "true")
    } else {
        campo.removeAttribute("aria-invalid")
    }
}

campos.forEach((campo) => {
    campo.addEventListener("keydown", (e) => {
        const esCaracter = e.key.length === 1
        const esAtajo = e.ctrlKey || e.metaKey

        if (esCaracter && !esAtajo && !/\d/.test(e.key)) {
            e.preventDefault()
            marcarError(campo, true)
        }
    })

    campo.addEventListener("paste", (e) => {
        const texto = e.clipboardData.getData("text").trim()
        if (!/^\d+$/.test(texto)) {
            e.preventDefault()
            marcarError(campo, true)
        }
    })

    campo.addEventListener("input", () => {
        marcarError(campo, validarNumero(campo) !== null)
    })
})
