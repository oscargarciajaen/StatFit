export class Router {
    constructor(contenedorId) {
        this.contenedor = document.getElementById(contenedorId);
        this.rutas = new Map();
        this.vistaActual = null;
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
        let hash = location.hash.replace('#', '') || '/';
        const [ruta] = hash.split('?');

        const haySesion = !!sessionStorage.getItem('usuario');

        if ((ruta === '/login' || ruta === '/registro') && haySesion) {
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
                await this._montar(info404.view, {});
            } else {
                this.contenedor.innerHTML = '<h1>404 - Página no encontrada</h1>';
            }
            return;
        }

        if (rutaEncontrada.requiereSesion) {
            const usuario = sessionStorage.getItem('usuario');
            if (!usuario) {
                sessionStorage.setItem('returnTo', hash);
                location.hash = '#/login';
                return;
            }
        }

        await this._montar(rutaEncontrada.view, params);
    }

    async _montar(view, params) {
        if (this.vistaActual && this.vistaActual.destruir) {
            this.vistaActual.destruir();
        }
        this.contenedor.innerHTML = '';
        this._mostrarCargando();

        try {
            this.vistaActual = await view(this.contenedor, params);
        } catch (error) {
            console.error('Error montando vista:', error);
            this._mostrarError('No se pudo cargar la vista. Inténtalo de nuevo.');
            return;
        }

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
