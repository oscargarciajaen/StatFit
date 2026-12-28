import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

const BASE = `${SUPABASE_URL}/rest/v1`;
const AUTH_BASE = `${SUPABASE_URL}/auth/v1`;
const TOKEN_KEY = 'supabase_token';

function obtenerToken() {
    try {
        const raw = sessionStorage.getItem(TOKEN_KEY);
        if (!raw) return null;
        const data = JSON.parse(raw);
        return data.access_token || null;
    } catch {
        return null;
    }
}

function guardarToken(access_token) {
    sessionStorage.setItem(TOKEN_KEY, JSON.stringify({ access_token }));
}

function eliminarToken() {
    sessionStorage.removeItem(TOKEN_KEY);
}

function cabeceras(extra = {}) {
    const token = obtenerToken();
    return {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${token || SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        ...extra,
    };
}

/**
 * Devuelve un mensaje de error legible para el usuario sin el código numérico.
 * @param {number} estado - Código de estado HTTP de la respuesta.
 * @param {string} accion - Acción que se estaba realizando.
 * @returns {string} Mensaje descriptivo en español.
 */
function mensajeDeEstado(estado, accion) {
    const mensajeServidor = {
        400: 'Solicitud inválida al ' + accion,
        401: 'Sesión expirada o no autorizada al ' + accion,
        403: 'No tienes permiso para ' + accion,
        404: 'No se encontró el recurso al ' + accion,
        409: 'Ya existe un registro duplicado al ' + accion,
        422: 'Datos incorrectos al ' + accion,
        500: 'Error interno del servidor al ' + accion,
        502: 'El servidor no responde ahora, inténtalo más tarde al ' + accion,
        503: 'Servicio no disponible al ' + accion,
    };
    return mensajeServidor[estado] || 'Error inesperado al ' + accion + '.';
}

function construirQuery(parametros) {
    if (!parametros) {
        return '';
    }
    const partes = [];
    for (const [clave, valor] of parametros) {
        partes.push(`${encodeURIComponent(clave)}=eq.${encodeURIComponent(valor)}`);
    }
    return partes.join('&');
}

/**
 * Hashea una contraseña con SHA-256 (Web Crypto API, sin librerías).
 * @param {string} texto
 * @returns {Promise<string>} hash hexadecimal
 */
export async function hashPassword(texto) {
    const datos = new TextEncoder().encode(texto);
    const hash = await crypto.subtle.digest('SHA-256', datos);
    const array = Array.from(new Uint8Array(hash));
    return array.map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Lee todos los registros de una colección, con filtros opcionales.
 * @param {string} coleccion
 * @param {URLSearchParams|null} parametros
 * @returns {Promise<Array<Object>>}
 */
export async function obtenerTodos(coleccion, parametros) {
    let url = `${BASE}/${coleccion}`;
    const query = construirQuery(parametros);
    if (query) {
        url = `${url}?${query}`;
    }
    const respuesta = await fetch(url, { headers: cabeceras() });
    if (!respuesta.ok) {
        throw new Error(mensajeDeEstado(respuesta.status, `leer la ${coleccion}`));
    }
    return respuesta.json();
}

/**
 * Lee un registro por id.
 * @param {string} coleccion
 * @param {string|number} id
 * @returns {Promise<Object|undefined>}
 */
export async function obtenerPorId(coleccion, id) {
    const respuesta = await fetch(`${BASE}/${coleccion}?id=eq.${encodeURIComponent(id)}`, { headers: cabeceras() });
    if (respuesta.status === 404) {
        return undefined;
    }
    if (!respuesta.ok) {
        throw new Error(mensajeDeEstado(respuesta.status, `leer la ${coleccion}/${id}`));
    }
    const datos = await respuesta.json();
    return datos.length > 0 ? datos[0] : undefined;
}

/**
 * Crea un registro.
 * @param {string} coleccion
 * @param {Object} dato
 * @returns {Promise<Object>}
 */
export async function crear(coleccion, dato) {
    const respuesta = await fetch(`${BASE}/${coleccion}`, {
        method: 'POST',
        headers: cabeceras({ Prefer: 'return=representation' }),
        body: JSON.stringify(dato),
    });

    if (!respuesta.ok) {
        throw new Error(mensajeDeEstado(respuesta.status, `escribir en ${coleccion}`));
    }

    const datos = await respuesta.json();
    return datos.length > 0 ? datos[0] : null;
}

/**
 * Actualiza un registro por id.
 * @param {string} coleccion
 * @param {string|number} id
 * @param {Object} dato
 * @returns {Promise<Object>}
 */
export async function actualizar(coleccion, id, dato) {
    const respuesta = await fetch(`${BASE}/${coleccion}?id=eq.${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: cabeceras({ Prefer: 'return=representation' }),
        body: JSON.stringify(dato),
    });

    if (!respuesta.ok) {
        throw new Error(mensajeDeEstado(respuesta.status, `actualizar ${coleccion}/${id}`));
    }

    const datos = await respuesta.json();
    return datos.length > 0 ? datos[0] : undefined;
}

/**
 * Borra un registro por id.
 * @param {string} coleccion
 * @param {string|number} id
 * @returns {Promise<void>}
 */
export async function borrar(coleccion, id) {
    const respuesta = await fetch(`${BASE}/${coleccion}?id=eq.${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: cabeceras(),
    });

    if (!respuesta.ok) {
        throw new Error(mensajeDeEstado(respuesta.status, `eliminar ${coleccion}/${id}`));
    }
}

export async function cargarAyuda(ruta) {
    const respuesta = await fetch(ruta);
    if (!respuesta.ok) {
        throw new Error(mensajeDeEstado(respuesta.status, `cargar ${ruta}`));
    }
    return respuesta.text();
}

export async function obtenerRutinasPorUsuario(usuarioId) {
    const params = new URLSearchParams();
    params.set('usuario_id', `eq.${usuarioId}`);
    const respuesta = await fetch(`${BASE}/rutinas?${params.toString()}`, {
        headers: cabeceras(),
    });
    if (!respuesta.ok) {
        throw new Error(mensajeDeEstado(respuesta.status, 'leer rutinas del usuario'));
    }
    return respuesta.json();
}

export async function crearRutina(rutina) {
    const respuesta = await fetch(`${BASE}/rutinas`, {
        method: 'POST',
        headers: cabeceras({ 'Content-Type': 'application/json', Prefer: 'return=representation' }),
        body: JSON.stringify(rutina),
    });
    if (!respuesta.ok) {
        throw new Error(mensajeDeEstado(respuesta.status, 'crear rutina'));
    }
    const datos = await respuesta.json();
    return datos.length > 0 ? datos[0] : null;
}

export async function obtenerRutinaPorId(id) {
    const respuesta = await fetch(`${BASE}/rutinas?id=eq.${encodeURIComponent(id)}`, { headers: cabeceras() });
    if (respuesta.status === 404) {
        return undefined;
    }
    if (!respuesta.ok) {
        throw new Error(mensajeDeEstado(respuesta.status, `leer rutina ${id}`));
    }
    const datos = await respuesta.json();
    return datos.length > 0 ? datos[0] : undefined;
}

export async function actualizarRutina(id, datos) {
    const respuesta = await fetch(`${BASE}/rutinas?id=eq.${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: cabeceras({ 'Content-Type': 'application/json', Prefer: 'return=representation' }),
        body: JSON.stringify(datos),
    });
    if (!respuesta.ok) {
        throw new Error(mensajeDeEstado(respuesta.status, `actualizar rutina ${id}`));
    }
    const resultado = await respuesta.json();
    return resultado.length > 0 ? resultado[0] : undefined;
}

export async function borrarRutina(id) {
    const respuesta = await fetch(`${BASE}/rutinas?id=eq.${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: cabeceras(),
    });
    if (!respuesta.ok) {
        throw new Error(mensajeDeEstado(respuesta.status, `borrar rutina ${id}`));
    }
}

export async function borrarEjercicioDeRutina(rutinaId, ejercicioIndex) {
    const rutina = await obtenerRutinaPorId(rutinaId);
    if (!rutina) {
        throw new Error('Rutina no encontrada');
    }
    const ejercicios = [...(rutina.ejercicios || [])];
    ejercicios.splice(ejercicioIndex, 1);
    return actualizarRutina(rutinaId, { ejercicios });
}

/**
 * Registra un usuario en Supabase Auth y crea su perfil en la tabla usuarios.
 * @param {Object} datos
 * @param {string} datos.email
 * @param {string} datos.password
 * @param {string} datos.nombre
 * @param {string} datos.fechaNacimiento
 * @returns {Promise<{usuario: Object, perfil: Object}>}
 */
export async function registrarUsuario({ email, password, nombre, fechaNacimiento }) {
    const respuesta = await fetch(`${AUTH_BASE}/signup`, {
        method: 'POST',
        headers: {
            apikey: SUPABASE_ANON_KEY,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
    });
    if (!respuesta.ok) {
        const error = await respuesta.json();
        throw new Error(error.msg || error.message || mensajeDeEstado(respuesta.status, 'registrarse'));
    }
    const data = await respuesta.json();
    const usuario = data.user || data;
    if (!usuario) throw new Error('No se pudo crear el usuario');

    if (data.access_token) {
        guardarToken(data.access_token);
        const perfil = await crear('usuarios', {
            id: usuario.id,
            nombre,
            correo: email,
            fecha_nacimiento: fechaNacimiento,
        });
        return { usuario, perfil };
    }

    throw new Error('Usuario creado. Confirma tu correo electrónico para iniciar sesión.');
}

/**
 * Inicia sesión con email y contraseña en Supabase Auth.
 * @param {Object} datos
 * @param {string} datos.email
 * @param {string} datos.password
 * @returns {Promise<Object>} usuario autenticado
 */
export async function iniciarSesion({ email, password }) {
    const respuesta = await fetch(`${AUTH_BASE}/token?grant_type=password`, {
        method: 'POST',
        headers: {
            apikey: SUPABASE_ANON_KEY,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
    });
    if (!respuesta.ok) {
        const error = await respuesta.json();
        throw new Error(error.message || mensajeDeEstado(respuesta.status, 'iniciar sesión'));
    }
    const data = await respuesta.json();
    if (!data.access_token) throw new Error('No se obtuvo token de sesión');
    guardarToken(data.access_token);

    const perfil = await obtenerPorId('usuarios', data.user.id);
    return { id: data.user.id, email: data.user.email, ...perfil };
}

/**
 * Cierra la sesión eliminando el token de sessionStorage.
 */
export function cerrarSesion() {
    eliminarToken();
}

/**
 * Devuelve el access_token de sesión si existe.
 * @returns {string|null}
 */
export function obtenerTokenSesion() {
    return obtenerToken();
}
