import { obtenerUsuario, haySesion } from './sesion.js';

export class Router {
    constructor(contenedorId) {
        this.contenedor = document.getElementById(contenedorId);
        this.rutas = new Map();
        this.vistaActual = null;
        this._generacion = 0;
    }

    register(path, view, opciones = {}) {
        this.rutas.set(path, {
            view,
            requiereSesion: Boolean(opciones.requiereSesion),
        });
    }

    _paramsDeRuta(path, patron) {
        const partesPath = path.split('/').filter(Boolean);
        const partesPatron = patron.split('/').filter(Boolean);
        if (partesPath.length !== partesPatron.length) {
            return null;
        }
        const params = {};
        for (let i = 0; i < partesPatron.length; i++) {
            if (partesPatron[i].startsWith(':')) {
                params[partesPatron[i].slice(1)] = partesPath[i];
            } else if (partesPatron[i] !== partesPath[i]) {
                return null;
            }
        }
        return params;
    }

    async _renderizar() {
        // Cada navegación incrementa la generación; las monturas viejas la
        // detectan al terminar y se descartan sin tocar el DOM visible.
        this._generacion += 1;
        const generacion = this._generacion;

        let hash = location.hash.replace('#', '') || '/';
        const [ruta] = hash.split('?');

        const sesionActiva = haySesion();

        if ((ruta === '/login' || ruta === '/registro') && sesionActiva) {
            location.hash = '#/perfil';
            return;
        }

        let rutaEncontrada = null;
        let params = {};

        for (const [patron, info] of this.rutas) {
            const p = this._paramsDeRuta(ruta, patron);
            if (p !== null) {
                rutaEncontrada = info;
                params = p;
                break;
            }
        }

        if (!rutaEncontrada) {
            const info404 = this.rutas.get('*');
            if (info404) {
                await this._montar(info404.view, {}, generacion);
            } else {
                this.contenedor.innerHTML = '<h1>404 - Página no encontrada</h1>';
            }
            return;
        }

        if (rutaEncontrada.requiereSesion) {
            const usuario = obtenerUsuario();
            if (!usuario) {
                sessionStorage.setItem('returnTo', hash);
                location.hash = '#/login';
                return;
            }
        }

        await this._montar(rutaEncontrada.view, params, generacion);
    }

    /**
     * Monta una vista en un div temporal y, si sigue siendo la navegación
     * vigente, mueve su contenido al contenedor real.
     * @param {Function} view Función que pinta la vista en el contenedor recibido.
     * @param {Object} params Parámetros de la ruta.
     * @param {number} generacion Número de navegación al empezar el montaje.
     */
    async _montar(view, params, generacion) {
        if (this.vistaActual && this.vistaActual.destruir) {
            this.vistaActual.destruir();
        }
        this.vistaActual = null;
        this.contenedor.innerHTML = '';
        this._mostrarCargando();

        const temporal = document.createElement('div');
        let instancia;

        try {
            instancia = await view(temporal, params);
        } catch {
            if (generacion === this._generacion) {
                this._mostrarError('No se pudo cargar la vista. Inténtalo de nuevo.');
            }
            return;
        }

        if (generacion !== this._generacion) {
            // Vista obsoleta: se limpia (escuchadores, nodos del body)
            // sin escribir en el DOM visible.
            if (instancia && instancia.destruir) {
                instancia.destruir();
            }
            return;
        }

        this.vistaActual = instancia;
        this.contenedor.replaceChildren(...temporal.childNodes);

        if (window.actualizarImagenesTema) {
            const tema = document.documentElement.getAttribute('data-theme') || 'claro';
            window.actualizarImagenesTema(tema);
        }
    }

    _mostrarCargando() {
        const p = document.createElement('p');
        p.className = 'router__cargando';
        p.textContent = 'Cargando…';
        this.contenedor.appendChild(p);
    }

    _mostrarError(mensaje) {
        this.contenedor.innerHTML = '';
        const p = document.createElement('p');
        p.className = 'router__error';
        p.textContent = mensaje;
        this.contenedor.appendChild(p);
    }

    iniciar() {
        window.addEventListener('hashchange', () => this._renderizar());
        this._renderizar();
    }

    navegar(path) {
        location.hash = path;
    }
}
