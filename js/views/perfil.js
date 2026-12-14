export async function renderPerfil(contenedor) {
    const usuario = JSON.parse(sessionStorage.getItem('usuario'));

    contenedor.innerHTML = `
        <section class="formularios formularios--perfil">
            <section class="formularios__registro" aria-labelledby="titulo-perfil">
                <header class="formulario__cabecera">
                    <img class="formulario__logo" src="assets/logo.png" alt="Logo">
                    <h1 class="formulario__titulo" id="titulo-perfil">Mi perfil</h1>
                </header>

                <article class="perfil__info">
                    <p class="perfil__campo"><strong>Nombre:</strong> <span>${usuario.nombre}</span></p>
                    <p class="perfil__campo"><strong>Correo:</strong> <span>${usuario.correo}</span></p>
                </article>

                <button class="formulario__boton formulario__boton--cerrar" type="button" id="btn-cerrar-sesion">Cerrar sesión</button>
            </section>
        </section>
    `;

    const btnCerrar = contenedor.querySelector('#btn-cerrar-sesion');
    btnCerrar.addEventListener('click', () => {
        sessionStorage.removeItem('usuario');
        location.hash = '#/login';
    });

    return {
        destruir() {
            btnCerrar.removeEventListener('click', () => {});
        }
    };
}