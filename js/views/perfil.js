import { cerrarSesion, obtenerUsuario } from '../sesion.js';

export async function renderPerfil(contenedor) {
    const usuario = obtenerUsuario();

    const seccion = document.createElement('section');
    seccion.className = 'formularios formularios--perfil';

    const registro = document.createElement('section');
    registro.className = 'formularios__registro';
    registro.setAttribute('aria-labelledby', 'titulo-perfil');

    const cabecera = document.createElement('header');
    cabecera.className = 'formulario__cabecera';

    const logo = document.createElement('img');
    logo.className = 'formulario__logo';
    logo.src = 'assets/statfit-insignia.png';
    logo.alt = 'Logo';

    const h1 = document.createElement('h1');
    h1.className = 'formulario__titulo';
    h1.id = 'titulo-perfil';
    h1.textContent = 'Mi perfil';

    cabecera.appendChild(logo);
    cabecera.appendChild(h1);

    const info = document.createElement('article');
    info.className = 'perfil__info';

    const pNombre = document.createElement('p');
    pNombre.className = 'perfil__campo';
    const strongNombre = document.createElement('strong');
    strongNombre.textContent = 'Nombre: ';
    const spanNombre = document.createElement('span');
    spanNombre.textContent = usuario?.nombre || '';
    pNombre.appendChild(strongNombre);
    pNombre.appendChild(spanNombre);

    const pCorreo = document.createElement('p');
    pCorreo.className = 'perfil__campo';
    const strongCorreo = document.createElement('strong');
    strongCorreo.textContent = 'Correo: ';
    const spanCorreo = document.createElement('span');
    spanCorreo.textContent = usuario?.correo || '';
    pCorreo.appendChild(strongCorreo);
    pCorreo.appendChild(spanCorreo);

    info.appendChild(pNombre);
    info.appendChild(pCorreo);

    const btnCerrar = document.createElement('button');
    btnCerrar.className = 'formulario__boton formulario__boton--cerrar';
    btnCerrar.type = 'button';
    btnCerrar.id = 'btn-cerrar-sesion';
    btnCerrar.textContent = 'Cerrar sesión';

    btnCerrar.addEventListener('click', async () => {
        await cerrarSesion();
        sessionStorage.removeItem('usuario');
        location.hash = '#/login';
    });

    registro.appendChild(cabecera);
    registro.appendChild(info);
    registro.appendChild(btnCerrar);
    seccion.appendChild(registro);
    contenedor.appendChild(seccion);

    return {
        destruir() {
            btnCerrar.removeEventListener('click', () => {});
        },
    };
}
