(function() {
    var btnTema = document.getElementById("btnTema");
    var iconoTema = document.getElementById("iconoTema");
    var html = document.documentElement;

    function aplicarTema(tema) {
        if (tema === "oscuro") {
            html.setAttribute("data-theme", "oscuro");
            if (iconoTema) iconoTema.setAttribute("data-icon", "mdi:weather-sunny");
        } else {
            html.removeAttribute("data-theme");
            if (iconoTema) iconoTema.setAttribute("data-icon", "mdi:weather-sunset");
        }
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
                localStorage.setItem("tema", "oscuro");
            } else {
                html.removeAttribute("data-theme");
                if (iconoTema) iconoTema.setAttribute("data-icon", "mdi:weather-sunset");
                localStorage.setItem("tema", "claro");
            }
        });
    }
})();
