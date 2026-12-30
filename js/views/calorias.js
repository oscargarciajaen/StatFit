export async function renderCalorias(contenedor) {
    contenedor.innerHTML = '';

    const main = document.createElement('main');
    main.className = 'calorias';

    // ---- Sección cuerpo (torso + barras de comida) ----
    const seccionCuerpo = document.createElement('section');
    seccionCuerpo.className = 'calorias__cuerpo';
    seccionCuerpo.setAttribute('aria-label', 'Calorías por comida');

    const figura = document.createElement('img');
    figura.className = 'cuerpo__figura';
    figura.src = 'assets/torsoOscuro.png';
    figura.alt = 'Torso';
    seccionCuerpo.appendChild(figura);

    const comidas = [
        { nombre: 'Desayuno', key: 'desayuno' },
        { nombre: 'Almuerzo', key: 'almuerzo' },
        { nombre: 'Merienda', key: 'merienda' },
        { nombre: 'Cena', key: 'cena' },
    ];

    const totalConsumido = document.createElement('p');
    totalConsumido.className = 'comida__total';
    totalConsumido.textContent = 'Total consumido: 0 Kcal';

    comidas.forEach(({ nombre, key }) => {
        const article = document.createElement('article');
        article.className = 'cuerpo__comida';

        const pNombre = document.createElement('p');
        pNombre.className = 'comida__nombre';
        pNombre.textContent = nombre;
        article.appendChild(pNombre);

        const input = document.createElement('input');
        input.className = 'comida__input';
        input.type = 'number';
        input.min = '0';
        input.placeholder = '0';
        input.value = '0';
        input.dataset.comida = key;
        input.setAttribute('aria-label', `Calorías de ${nombre}`);
        article.appendChild(input);

        seccionCuerpo.appendChild(article);
    });

    seccionCuerpo.appendChild(totalConsumido);

    main.appendChild(seccionCuerpo);

    // ---- Sección datos (calculadora TDEE) ----
    const seccionDatos = document.createElement('section');
    seccionDatos.className = 'calorias__datos';
    seccionDatos.setAttribute('aria-label', 'Cálculo de calorías');

    const datosMedidas = document.createElement('section');
    datosMedidas.className = 'datos__medidas';

    const camposConfig = [
        { name: 'peso', type: 'number', min: '1', step: '0.01', placeholder: '-- KG', label: 'Peso en kilos' },
        { name: 'altura', type: 'number', min: '1', placeholder: '--- CM', label: 'Altura en centímetros' },
        { name: 'edad', type: 'number', min: '1', placeholder: '-- años', label: 'Edad en años' },
    ];

    camposConfig.forEach(cfg => {
        const input = document.createElement('input');
        input.className = 'datos__campo';
        input.type = cfg.type;
        input.name = cfg.name;
        if (cfg.min) input.min = cfg.min;
        if (cfg.step) input.step = cfg.step;
        input.placeholder = cfg.placeholder;
        input.setAttribute('aria-label', cfg.label);
        datosMedidas.appendChild(input);
    });

    // Selects para sexo, frecuencia, objetivo
    const selectsConfig = [
        { name: 'sexo', label: 'Sexo', opciones: ['Hombre', 'Mujer'] },
        { name: 'frecuencia', label: 'Frecuencia de entrenamiento', opciones: ['Sedentario', 'Ligera', 'Moderada', 'Intensa'] },
        { name: 'objetivo', label: 'Objetivo', opciones: ['Perder peso', 'Mantener', 'Ganar músculo'] },
    ];

    selectsConfig.forEach(cfg => {
        const select = document.createElement('select');
        select.className = 'datos__campo';
        select.name = cfg.name;
        select.setAttribute('aria-label', cfg.label);

        const placeholder = document.createElement('option');
        placeholder.value = '';
        placeholder.disabled = true;
        placeholder.selected = true;
        placeholder.textContent = cfg.label;
        select.appendChild(placeholder);

        cfg.opciones.forEach(opt => {
            const option = document.createElement('option');
            option.value = opt;
            option.textContent = opt;
            select.appendChild(option);
        });

        datosMedidas.appendChild(select);
    });

    seccionDatos.appendChild(datosMedidas);

    const resultado = document.createElement('p');
    resultado.className = 'datos__resultado';
    const spanNumero = document.createElement('span');
    spanNumero.className = 'resultado__numero';
    spanNumero.textContent = '---';
    const spanUnidad = document.createElement('span');
    spanUnidad.className = 'resultado__unidad';
    spanUnidad.textContent = 'Kcal';
    resultado.appendChild(spanNumero);
    resultado.appendChild(spanUnidad);
    seccionDatos.appendChild(resultado);

    // Mensaje de error/aviso para usuario no logueado
    const avisoNoGuardado = document.createElement('p');
    avisoNoGuardado.className = 'formulario__error';
    avisoNoGuardado.hidden = true;
    seccionDatos.appendChild(avisoNoGuardado);

    main.appendChild(seccionDatos);
    contenedor.appendChild(main);

    // ---- Lógica TDEE ----
    const { validarNumero } = await import('../validacion.js');
    const { actualizar } = await import('../almacen.js');

    const inputsNumero = contenedor.querySelectorAll('.datos__campo[type="number"]');
    const selectSexo = contenedor.querySelector('[name="sexo"]');
    const selectFrecuencia = contenedor.querySelector('[name="frecuencia"]');
    const selectObjetivo = contenedor.querySelector('[name="objetivo"]');
    const spanResultado = contenedor.querySelector('.resultado__numero');

    const factoresActividad = {
        'Sedentario': 1.2,
        'Ligera': 1.375,
        'Moderada': 1.55,
        'Intensa': 1.725,
    };

    const ajustesObjetivo = {
        'Perder peso': -500,
        'Mantener': 0,
        'Ganar músculo': 500,
    };

    // Leer usuario de sessionStorage
    const usuarioGuardado = sessionStorage.getItem('usuario');
    let usuario = null;
    if (usuarioGuardado) {
        try {
            usuario = JSON.parse(usuarioGuardado);
        } catch {
            usuario = null;
        }
    }

    // Pre-rellenar formulario si hay datos guardados en el usuario
    if (usuario) {
        const pesoInput = contenedor.querySelector('[name="peso"]');
        const alturaInput = contenedor.querySelector('[name="altura"]');
        const edadInput = contenedor.querySelector('[name="edad"]');

        if (usuario.peso) pesoInput.value = usuario.peso;
        if (usuario.altura) alturaInput.value = usuario.altura;
        if (usuario.edad) edadInput.value = usuario.edad;
        if (usuario.sexo) selectSexo.value = usuario.sexo;
        if (usuario.frecuencia) selectFrecuencia.value = usuario.frecuencia;
        if (usuario.objetivo) selectObjetivo.value = usuario.objetivo;
    }

    let temporizadorGuardado = null;

    function guardarEnServidor(datosActualizados) {
        clearTimeout(temporizadorGuardado);
        temporizadorGuardado = setTimeout(async () => {
            try {
                const usuarioActualizado = await actualizar('usuarios', usuario.id, datosActualizados);
                usuario = { ...usuario, ...usuarioActualizado };
                sessionStorage.setItem('usuario', JSON.stringify(usuario));
                avisoNoGuardado.hidden = true;
            } catch (err) {
                console.error('Error guardando calorías:', err);
                avisoNoGuardado.textContent = 'Error al guardar en el servidor';
                avisoNoGuardado.hidden = false;
            }
        }, 600);
    }

    function calcularTDEE() {
        const peso = parseFloat(contenedor.querySelector('[name="peso"]').value);
        const altura = parseFloat(contenedor.querySelector('[name="altura"]').value);
        const edad = parseFloat(contenedor.querySelector('[name="edad"]').value);
        const sexo = selectSexo.value;
        const frecuencia = selectFrecuencia.value;
        const objetivo = selectObjetivo.value;

        if (isNaN(peso) || isNaN(altura) || isNaN(edad) || !sexo || !frecuencia || !objetivo) {
            spanResultado.textContent = '---';
            avisoNoGuardado.hidden = true;
            return;
        }

        let tmb;
        if (sexo === 'Hombre') {
            tmb = 10 * peso + 6.25 * altura - 5 * edad + 5;
        } else {
            tmb = 10 * peso + 6.25 * altura - 5 * edad - 161;
        }

        const factor = factoresActividad[frecuencia] || 1.2;
        const ajuste = ajustesObjetivo[objetivo] || 0;

        const tdee = Math.round(tmb * factor + ajuste);
        spanResultado.textContent = tdee.toLocaleString('es-ES');

        // Si hay usuario logueado, guardar en API (con debounce)
        if (usuario && usuario.id) {
            const datosActualizados = {
                peso,
                altura,
                edad,
                sexo,
                frecuencia,
                objetivo,
                tdee,
            };

            guardarEnServidor(datosActualizados);
        } else {
            // Usuario no logueado: mostrar aviso
            avisoNoGuardado.textContent = 'Inicia sesión para guardar el resultado';
            avisoNoGuardado.hidden = false;
        }
    }

    function marcarError(campo, hayError) {
        if (hayError) {
            campo.setAttribute('aria-invalid', 'true');
        } else {
            campo.removeAttribute('aria-invalid');
        }
    }

    inputsNumero.forEach(campo => {
        campo.addEventListener('keydown', (e) => {
            const esCaracter = e.key.length === 1;
            const esAtajo = e.ctrlKey || e.metaKey;

            if (esCaracter && !esAtajo && !/[\d.]/.test(e.key)) {
                e.preventDefault();
                marcarError(campo, true);
            }
        });

        campo.addEventListener('paste', (e) => {
            const texto = e.clipboardData.getData('text').trim();
            if (!/^\d+$/.test(texto)) {
                e.preventDefault();
                marcarError(campo, true);
            }
        });

        campo.addEventListener('input', () => {
            marcarError(campo, validarNumero(campo) !== null);
            calcularTDEE();
        });
    });

    [selectSexo, selectFrecuencia, selectObjetivo].forEach(select => {
        select.addEventListener('change', calcularTDEE);
    });

    // Calcular inicial si hay datos pre-rellenados
    if (usuario) {
        calcularTDEE();
    }

    // ---- Lógica consumo por comida ----
    const inputsComida = contenedor.querySelectorAll('.comida__input');

    function leerUsuario() {
        try {
            return JSON.parse(sessionStorage.getItem('usuario') || 'null');
        } catch {
            return null;
        }
    }

    function actualizarTotalConsumido() {
        let total = 0;
        inputsComida.forEach(input => {
            const v = parseFloat(input.value) || 0;
            total += v;
        });

        totalConsumido.textContent = `Total consumido: ${total.toLocaleString('es-ES')} Kcal`;

        const datos = {
            desayuno: parseFloat(inputsComida[0]?.value) || 0,
            almuerzo: parseFloat(inputsComida[1]?.value) || 0,
            merienda: parseFloat(inputsComida[2]?.value) || 0,
            cena: parseFloat(inputsComida[3]?.value) || 0,
            total,
        };
        sessionStorage.setItem('caloriasConsumidas', JSON.stringify(datos));

        const usuario = leerUsuario();
        const meta = usuario && usuario.tdee ? usuario.tdee : 0;
        const porcentaje = meta > 0 ? Math.round((total / meta) * 100) : 0;
        sessionStorage.setItem('caloriasPorcentaje', String(porcentaje));
    }

    inputsComida.forEach(input => {
        input.addEventListener('keydown', (e) => {
            if (e.key === '-') {
                e.preventDefault();
                marcarErrorComida(input, true);
            }
        });

        input.addEventListener('input', () => {
            const v = parseFloat(input.value) || 0;
            if (v < 0) {
                input.value = '0';
                marcarErrorComida(input, true);
            } else {
                marcarErrorComida(input, false);
            }
            actualizarTotalConsumido();
        });
    });

    function marcarErrorComida(campo, hayError) {
        if (hayError) {
            campo.setAttribute('aria-invalid', 'true');
        } else {
            campo.removeAttribute('aria-invalid');
        }
    }

    // Cargar valores guardados si existen
    const guardado = sessionStorage.getItem('caloriasConsumidas');
    if (guardado) {
        try {
            const datos = JSON.parse(guardado);
            inputsComida[0].value = datos.desayuno ?? 0;
            inputsComida[1].value = datos.almuerzo ?? 0;
            inputsComida[2].value = datos.merienda ?? 0;
            inputsComida[3].value = datos.cena ?? 0;
            actualizarTotalConsumido();
        } catch {
            // fallo silencioso al leer valores guardados
        }
    } else {
        actualizarTotalConsumido();
    }

    return {
        destruir() {
            clearTimeout(temporizadorGuardado);
        }
    };
}