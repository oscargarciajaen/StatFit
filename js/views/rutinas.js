export async function renderRutinas(contenedor) {
    contenedor.innerHTML = `
        <section class="rutinas">
            <section class="detalle detalle--oculto" aria-hidden="true">
                <article class="detalle__modal">
                    <h2 class="detalle__nombre"></h2>
                    <p class="detalle__descripcion"></p>
                </article>
            </section>
            <section class="rutinas__contenedor">
                <h1 class="contenedor__titulo titulo">Teta al Fallo</h1>
                <section class="contenedor__rutina">
                    <article class="rutina__ejercicio">
                        <p class="ejercicio__texto ejercicio__textoComun">Extension de tríceps con agarre en V</p>
                        <p class="ejercicio__series ejercicio__seriesComun">3 series</p>
                    </article>
                    <article class="rutina__ejercicioAlterno">
                        <p class="ejercicioAlterno__texto ejercicio__textoComun">Skull Crash</p>
                        <p class="ejercicioAlterno__series ejercicio__seriesComun">3 series</p>
                    </article>
                    <article class="rutina__ejercicio">
                        <p class="ejercicio__texto ejercicio__textoComun">Press Banca</p>
                        <p class="ejercicio__series ejercicio__seriesComun">3 series</p>
                    </article>
                    <article class="rutina__ejercicioAlterno">
                        <p class="ejercicioAlterno__texto ejercicio__textoComun">Curl de bíceps</p>
                        <p class="ejercicioAlterno__series ejercicio__seriesComun">3 series</p>
                    </article>
                    <article class="rutina__ejercicio">
                        <p class="ejercicio__texto ejercicio__textoComun">Fondos</p>
                        <p class="ejercicio__series ejercicio__seriesComun">3 series</p>
                    </article>
                    <article class="rutina__ejercicioAlterno">
                        <p class="ejercicioAlterno__texto ejercicio__textoComun">Dominadas</p>
                        <p class="ejercicioAlterno__series ejercicio__seriesComun">3 series</p>
                    </article>
                </section>
            </section>
            <section class="rutinas__contenedor">
                <h2 class="contenedor__titulo titulo">Crea tu rutina</h2>
                <section class="contenedor__rutina">
                    <article class="rutina__crear">
                        <p class="crear__botonAnadir crear__textoAnadir">+</p>
                        <article class="rutina__listado"></article>
                    </article>
                </section>
            </section>
        </section>
    `;

    const raiz = contenedor.querySelector('.rutinas');
    const { init: initUI, destroy: destroyUI } = await import('../ui.js');
    const { init: initMain, destroy: destroyMain } = await import('../main.js');

    initUI(raiz);
    initMain(raiz);

    return {
        destruir() {
            destroyUI();
            destroyMain();
            contenedor.innerHTML = '';
        },
    };
}
