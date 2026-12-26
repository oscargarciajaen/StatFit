(function() {
    var btnTema = document.querySelector(".tema__boton");
    var iconoTema = document.querySelector(".tema__icono");
    var html = document.documentElement;
    var imagenes = null;

    function actualizarImagenes(tema) {
        if (imagenes === null) return;

        if (tema === "oscuro") {
            imagenes.ponerImagenesOscuras();
        } else {
            imagenes.ponerImagenesClaras();
        }
    }

    import("./imagenesTema.js").then(function(modulo) {
        imagenes = modulo;
        actualizarImagenes(html.getAttribute("data-theme"));
    });

    window.actualizarImagenesTema = function(tema) {
        actualizarImagenes(tema);
    };

    function aplicarTema(tema) {
        if (tema === "oscuro") {
            html.setAttribute("data-theme", "oscuro");
            if (iconoTema) iconoTema.setAttribute("data-icon", "mdi:weather-sunny");
        } else {
            html.removeAttribute("data-theme");
            if (iconoTema) iconoTema.setAttribute("data-icon", "mingcute:full-moon-fill");
        }
        actualizarImagenes(tema);
    }

    var temaGuardado = localStorage.getItem("tema");

    if (temaGuardado === null) {
        aplicarTema("claro");
    } else if (temaGuardado === "oscuro") {
        aplicarTema("oscuro");
    } else {
        aplicarTema("claro");
    }

    if (btnTema) {
        btnTema.addEventListener("click", function() {
            var tieneDark = html.getAttribute("data-theme");

            if (tieneDark === null) {
                html.setAttribute("data-theme", "oscuro");
                if (iconoTema) iconoTema.setAttribute("data-icon", "mdi:weather-sunny");
                actualizarImagenes("oscuro");
                localStorage.setItem("tema", "oscuro");
            } else {
                html.removeAttribute("data-theme");
                if (iconoTema) iconoTema.setAttribute("data-icon", "mingcute:full-moon-fill");
                actualizarImagenes("claro");
                localStorage.setItem("tema", "claro");
            }
        });
    }
})();
