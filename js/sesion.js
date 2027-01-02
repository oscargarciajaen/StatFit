import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

const CLAVE_USUARIO = 'usuario';
const CLAVE_TOKENS = 'supabase_token';
const MARGEN_CADUCIDAD_MS = 60 * 1000;
const CLAVES_CALORIAS = ['caloriasConsumidas', 'caloriasGastadas'];

/**
 * Devuelve el storage donde vive la sesión según «recuérdame».
 * @param {boolean} recordar - true para localStorage, false para sessionStorage.
 * @returns {Storage}
 */
function almacen(recordar) {
    return recordar ? localStorage : sessionStorage;
}

/**
 * Borra una clave de los dos storages.
 * @param {string} clave
 */
function borrarDeAmbos(clave) {
    sessionStorage.removeItem(clave);
    localStorage.removeItem(clave);
}

/**
 * Lee una clave en sessionStorage y, si no está, en localStorage.
 * @param {string} clave
 * @returns {string|null}
 */
function leerDeCualquiera(clave) {
    const valor = sessionStorage.getItem(clave);
    if (valor !== null) return valor;
    return localStorage.getItem(clave);
}

/**
 * Devuelve el storage donde está guardada una clave, o null si no existe.
 * @param {string} clave
 * @returns {Storage|null}
 */
function almacenDe(clave) {
    if (sessionStorage.getItem(clave) !== null) return sessionStorage;
    if (localStorage.getItem(clave) !== null) return localStorage;
    return null;
}

/**
 * Guarda usuario y tokens en el storage elegido por «recuérdame»,
 * borrando antes cualquier copia anterior en el otro storage.
 * @param {Object} datos
 * @param {Object} datos.usuario - Usuario de sesión.
 * @param {string} datos.access_token
 * @param {string} [datos.refresh_token]
 * @param {number} [datos.expires_in] - Segundos de validez del access_token.
 * @param {boolean} [datos.recordar]
 */
export function guardarSesion({ usuario, access_token, refresh_token, expires_in, recordar = false }) {
    borrarDeAmbos(CLAVE_USUARIO);
    borrarDeAmbos(CLAVE_TOKENS);
    const destino = almacen(recordar);
    destino.setItem(CLAVE_USUARIO, JSON.stringify(usuario));
    const tokens = { access_token };
    if (refresh_token) tokens.refresh_token = refresh_token;
    if (typeof expires_in === 'number') tokens.expires_at = Date.now() + expires_in * 1000;
    destino.setItem(CLAVE_TOKENS, JSON.stringify(tokens));
}

/**
 * Devuelve el usuario de sesión guardado, o null si no hay sesión.
 * @returns {Object|null}
 */
export function obtenerUsuario() {
    const raw = leerDeCualquiera(CLAVE_USUARIO);
    if (raw === null) return null;
    try {
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

/**
 * Indica si hay una sesión guardada.
 * @returns {boolean}
 */
export function haySesion() {
    return obtenerUsuario() !== null;
}

/**
 * Actualiza el usuario de sesión en el storage donde ya estaba.
 * @param {Object} usuario
 */
export function guardarUsuario(usuario) {
    const destino = almacenDe(CLAVE_USUARIO) ?? sessionStorage;
    destino.setItem(CLAVE_USUARIO, JSON.stringify(usuario));
}

/**
 * Devuelve los tokens de sesión guardados, o null si no hay.
 * @returns {{access_token: string, refresh_token?: string, expires_at?: number}|null}
 */
export function obtenerTokens() {
    const raw = leerDeCualquiera(CLAVE_TOKENS);
    if (raw === null) return null;
    try {
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

/**
 * Guarda unos tokens nuevos en el storage donde ya estaban.
 * @param {{access_token: string, refresh_token?: string, expires_in?: number}} datos
 */
export function guardarTokens({ access_token, refresh_token, expires_in }) {
    const destino = almacenDe(CLAVE_TOKENS) ?? sessionStorage;
    const tokens = { access_token };
    if (refresh_token) tokens.refresh_token = refresh_token;
    if (typeof expires_in === 'number') tokens.expires_at = Date.now() + expires_in * 1000;
    destino.setItem(CLAVE_TOKENS, JSON.stringify(tokens));
}

/**
 * Indica si el token ha caducado o le queda menos de un minuto de vida.
 * @param {{access_token?: string, expires_at?: number}|null} [tokens]
 * @returns {boolean}
 */
export function tokenCaducado(tokens = obtenerTokens()) {
    if (!tokens || !tokens.access_token) return true;
    if (typeof tokens.expires_at !== 'number') return true;
    return Date.now() + MARGEN_CADUCIDAD_MS >= tokens.expires_at;
}

/**
 * Detecta si un error de fetch es de red (sin conexión).
 * @param {Error} error - Error capturado del fetch.
 * @returns {boolean}
 */
export function esErrorDeRed(error) {
    return error instanceof TypeError && /failed to fetch|network/i.test(error.message);
}

/**
 * Renueva el access_token con el refresh_token guardado en Supabase Auth.
 * Los errores de red se relanzan para no confundirlos con un refresh_token
 * rechazado; solo devuelve false cuando el servidor rechaza el refresco.
 * @returns {Promise<boolean>} true si quedó un token nuevo válido.
 */
export async function renovarToken() {
    const tokens = obtenerTokens();
    if (!tokens || !tokens.refresh_token) return false;
    try {
        const respuesta = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
            method: 'POST',
            headers: {
                apikey: SUPABASE_ANON_KEY,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ refresh_token: tokens.refresh_token }),
        });
        if (!respuesta.ok) return false;
        const data = await respuesta.json();
        if (!data.access_token) return false;
        guardarTokens({
            access_token: data.access_token,
            refresh_token: data.refresh_token || tokens.refresh_token,
            expires_in: typeof data.expires_in === 'number' ? data.expires_in : 3600,
        });
        return true;
    } catch (error) {
        if (esErrorDeRed(error)) throw error;
        return false;
    }
}

/**
 * Devuelve un access_token vigente: renueva si ha caducado o le queda
 * menos de un minuto. Si había tokens y el refresco falla, cierra la
 * sesión y lanza un error para que la petición no se envíe; solo devuelve
 * null cuando no hay ningún token (navegación anónima).
 * @returns {Promise<string|null>} token vigente, o null si no hay tokens.
 */
export async function tokenVigente() {
    const tokens = obtenerTokens();
    if (!tokens || !tokens.access_token) return null;
    if (!tokenCaducado(tokens)) return tokens.access_token;
    const renovado = await renovarToken();
    if (!renovado) {
        await cerrarSesion();
        location.hash = '#/login';
        throw new Error('tu sesión ha caducado, vuelve a iniciar sesión');
    }
    const nuevos = obtenerTokens();
    return nuevos ? nuevos.access_token : null;
}

/**
 * Borra usuario y tokens de los dos storages.
 */
export function borrarSesion() {
    borrarDeAmbos(CLAVE_USUARIO);
    borrarDeAmbos(CLAVE_TOKENS);
}

/**
 * Cierra la sesión: invalida el token en Supabase Auth (best-effort) y
 * borra usuario, tokens y los datos del día de calorías de ambos storages.
 * @returns {Promise<void>}
 */
export async function cerrarSesion() {
    const tokens = obtenerTokens();
    if (tokens && tokens.access_token) {
        try {
            await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
                method: 'POST',
                headers: {
                    apikey: SUPABASE_ANON_KEY,
                    Authorization: `Bearer ${tokens.access_token}`,
                },
            });
        } catch {
            // Sin red: se limpia lo local igualmente
        }
    }
    borrarSesion();
    for (const clave of CLAVES_CALORIAS) {
        sessionStorage.removeItem(clave);
        localStorage.removeItem(clave);
    }
}