const RUTA_JSON = '/public/repdb-free/free.es.json';

let datos = null;

/**
 * Carga (una sola vez, cacheada en memoria) el dataset gratuito de RepDB en español.
 * @returns {Promise<Object>} Objeto JSON completo de free.es.json.
 */
export async function cargarRepDB() {
    if (datos) {
        return datos;
    }
    const respuesta = await fetch(RUTA_JSON);
    if (!respuesta.ok) {
        throw new Error(`Error ${respuesta.status} al cargar ${RUTA_JSON}`);
    }
    datos = await respuesta.json();
    return datos;
}

/**
 * Devuelve todos los ejercicios del paquete gratuito de RepDB.
 * @returns {Promise<Array<Object>>}
 */
export async function obtenerEjercicios() {
    const d = await cargarRepDB();
    return d.exercises;
}

/**
 * Busca un ejercicio por su id (slug).
 * @param {string} id
 * @returns {Promise<Object|undefined>}
 */
export async function obtenerEjercicioPorId(id) {
    const d = await cargarRepDB();
    return d.exercises.find((e) => e.id === id) || undefined;
}

/**
 * Devuelve las etiquetas traducidas (enum_labels) para construir filtros.
 * @returns {Promise<Object>}
 */
export async function obtenerEtiquetas() {
    const d = await cargarRepDB();
    return d.enum_labels;
}

/**
 * Construye la ruta a la imagen flat del ejercicio (primera variante disponible).
 * @param {Object} ejercicio
 * @returns {string|undefined}
 */
export function rutaImagen(ejercicio) {
    const variantes = ejercicio.images?.flat;
    if (!variantes || variantes.length === 0) {
        return undefined;
    }
    const variante = variantes[0];
    return `/public/repdb-free/images/flat/${ejercicio.id}-${variante}.webp`;
}
