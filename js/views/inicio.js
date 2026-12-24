export function renderInicio(contenedor) {
    contenedor.innerHTML = '';

    // ---- Sección botones (portada + acciones) ----
    const seccionBotones = document.createElement('section');
    seccionBotones.className = 'inicio__seccionBotones';

    const portada = document.createElement('article');
    portada.className = 'seccionBotones__portada seccionBotones__principal';

    const h1 = document.createElement('h1');
    h1.className = 'portada__titulo titulo';
    const largo = document.createElement('span');
    largo.className = 'titulo__textoLargo';
    largo.textContent = 'Es el momento de tu cambio físico';
    h1.appendChild(largo);
    portada.appendChild(h1);

    const p = document.createElement('p');
    p.className = 'portada__subtitulo subtitulo';
    const largo2 = document.createElement('span');
    largo2.className = 'titulo__textoLargo';
    largo2.textContent = 'Guarda tu progreso registrando tus ejercicios';
    const corto = document.createElement('span');
    corto.className = 'titulo__textoCorto';
    corto.textContent = 'Registra tu progreso';
    p.appendChild(largo2);
    p.appendChild(corto);
    portada.appendChild(p);
    seccionBotones.appendChild(portada);

    const acciones = document.createElement('article');
    acciones.className = 'seccionBotones__acciones';
    const btnRegistro = document.createElement('a');
    btnRegistro.href = '#/registro';
    btnRegistro.className = 'acciones__botonPrimario';
    btnRegistro.setAttribute('data-link', '');
    btnRegistro.textContent = 'Registrarse';
    const handlerRegistro = (e) => {
        e.preventDefault();
        if (sessionStorage.getItem('usuario')) {
            location.hash = '#/perfil';
        } else {
            location.hash = '#/registro';
        }
    };
    btnRegistro.addEventListener('click', handlerRegistro);
    acciones.appendChild(btnRegistro);
    seccionBotones.appendChild(acciones);

    contenedor.appendChild(seccionBotones);

    // ---- Sección ejercicios (rutinas + calorías) ----
    const seccionEjercicios = document.createElement('section');
    seccionEjercicios.className = 'inicio__seccionEjercicios';

    const crearRutina = document.createElement('section');
    crearRutina.className = 'seccionEjercicios__crearRutina';

    const h2 = document.createElement('h2');
    h2.className = 'crearRutina__titulo titulo';
    const largo3 = document.createElement('span');
    largo3.className = 'titulo__textoLargo';
    largo3.textContent = 'Creación de rutinas';
    const corto3 = document.createElement('span');
    corto3.className = 'titulo__textoCorto';
    corto3.textContent = 'Rutinas';
    h2.appendChild(largo3);
    h2.appendChild(corto3);
    crearRutina.appendChild(h2);

    const rutinas = document.createElement('section');
    rutinas.className = 'crearRutina__rutinas';

    const tarjetas = [
        {
            img: 'assets/calisteniaOscuro.png',
            alt: 'Calistenia',
            subtitulo: 'Calistenia',
            largo: 'Entrena con tu propio peso corporal, sin necesidad de equipamiento.',
            corto: 'Entrena con tu peso',
        },
        {
            img: 'assets/casaOscuro.png',
            alt: 'Casa',
            subtitulo: 'Casa',
            largo: 'Rutinas diseñadas para hacer en casa con materiales cotidianos.',
            corto: 'Rutinas en casa',
        },
        {
            img: 'assets/gimnasioOscuro.png',
            alt: 'Gimnasio',
            subtitulo: 'Gimnasio',
            largo: 'Entrenamiento dirigido con máquinas y pesas en el gimnasio.',
            corto: 'Entrena en gimnasio',
        },
    ];

    tarjetas.forEach(({ img, alt, subtitulo, largo: tLargo, corto: tCorto }) => {
        const tarjeta = document.createElement('article');
        tarjeta.className = 'tipos__tarjeta';

        const imagen = document.createElement('img');
        imagen.className = 'tipos__imagen';
        imagen.src = img;
        imagen.alt = alt;
        tarjeta.appendChild(imagen);

        const sub = document.createElement('p');
        sub.className = 'tipos__subtitulo subtitulo';
        sub.textContent = subtitulo;
        tarjeta.appendChild(sub);

        const desc = document.createElement('p');
        desc.className = 'tipos__descripcion';
        const l = document.createElement('span');
        l.className = 'titulo__textoLargo';
        l.textContent = tLargo;
        const c = document.createElement('span');
        c.className = 'titulo__textoCorto';
        c.textContent = tCorto;
        desc.appendChild(l);
        desc.appendChild(c);
        tarjeta.appendChild(desc);

        rutinas.appendChild(tarjeta);
    });

    crearRutina.appendChild(rutinas);
    seccionEjercicios.appendChild(crearRutina);

    const seccionCalorias = document.createElement('section');
    seccionCalorias.className = 'inicio__seccionCalorias';

    const h2Calorias = document.createElement('h2');
    h2Calorias.className = 'seccionCalorias__titulo titulo';
    h2Calorias.textContent = 'Calorías';
    seccionCalorias.appendChild(h2Calorias);

    const diarias = document.createElement('article');
    diarias.className = 'seccionCalorias__diarias';

    const resumen = document.createElement('section');
    resumen.className = 'diarias__resumen';
    const p1 = document.createElement('p');
    p1.className = 'diarias__calorias etiquetaCalorias';
    p1.textContent = 'Calorías Diarias';
    const p2 = document.createElement('p');
    p2.className = 'diarias__calorias etiquetaCalorias';
    const spanNumero = document.createElement('span');
    spanNumero.className = 'diarias__numero';
    spanNumero.textContent = '0/2400Kcal';
    p2.appendChild(spanNumero);
    resumen.appendChild(p1);
    resumen.appendChild(p2);
    diarias.appendChild(resumen);

    const barra = document.createElement('progress');
    barra.className = 'diarias__barra';
    barra.value = 0;
    barra.max = 100;
    barra.textContent = ' 0% ';
    diarias.appendChild(barra);

    seccionCalorias.appendChild(diarias);

    // ---- Lógica calorías diarias (consumido vs meta) ----
    function actualizarDiarias() {
        let consumido = 0;
        const guardado = sessionStorage.getItem('caloriasConsumidas');
        if (guardado) {
            try {
                consumido = JSON.parse(guardado).total || 0;
            } catch {
                consumido = 0;
            }
        }

        const gastado = parseFloat(sessionStorage.getItem('caloriasGastadas')) || 0;

        let meta = 2400;
        const usuarioGuardado = sessionStorage.getItem('usuario');
        if (usuarioGuardado) {
            try {
                const usuario = JSON.parse(usuarioGuardado);
                if (usuario && usuario.tdee) {
                    meta = usuario.tdee;
                }
            } catch {
                // dejar meta por defecto
            }
        }

        const neto = Math.max(0, consumido - gastado);
        spanNumero.textContent = `${neto.toLocaleString('es-ES')}/${meta.toLocaleString('es-ES')}Kcal`;
        const porcentaje = meta > 0 ? Math.round((neto / meta) * 100) : 0;
        barra.value = porcentaje;
        barra.textContent = ` ${porcentaje}% `;
    }

    const personales = document.createElement('article');
    personales.className = 'seccionCalorias__personales';
    const p3 = document.createElement('p');
    p3.className = 'personales__calorias etiquetaCalorias';
    p3.textContent = 'Calorías gastadas';
    const inputGastadas = document.createElement('input');
    inputGastadas.className = 'personales__input';
    inputGastadas.type = 'number';
    inputGastadas.min = '0';
    inputGastadas.placeholder = '0';
    inputGastadas.value = '0';
    inputGastadas.setAttribute('aria-label', 'Calorías gastadas en ejercicio');
    personales.appendChild(p3);
    personales.appendChild(inputGastadas);
    seccionCalorias.appendChild(personales);

    // Cargar valor guardado de calorías gastadas
    const gastadoGuardado = sessionStorage.getItem('caloriasGastadas');
    if (gastadoGuardado) {
        try {
            inputGastadas.value = String(parseFloat(gastadoGuardado) || 0);
        } catch {
            inputGastadas.value = '0';
        }
    }

    inputGastadas.addEventListener('input', () => {
        sessionStorage.setItem('caloriasGastadas', String(parseFloat(inputGastadas.value) || 0));
        actualizarDiarias();
    });

    actualizarDiarias();
    window.addEventListener('storage', actualizarDiarias);

    seccionEjercicios.appendChild(seccionCalorias);
    contenedor.appendChild(seccionEjercicios);

    return {
        destruir() {
            btnRegistro.removeEventListener('click', handlerRegistro);
            window.removeEventListener('storage', actualizarDiarias);
        },
    };
}
