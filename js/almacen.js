const URL_API = 'http://localhost:3000'

export async function obtenerTodos(coleccion, parametros) {
    let url = `${URL_API}/${coleccion}`
    if (parametros) {
        url = `${url}?${parametros.toString()}`
    }
    const respuesta = await fetch(url)
    if (!respuesta.ok){
        throw new Error(`Error ${respuesta.status} al leer la ${coleccion}`); 
    }
    return respuesta.json()
}

export async function obtenerPorId(coleccion, id) {
    const respuesta = await fetch(`${URL_API}/${coleccion}/${id}`)
    if (respuesta.status === 404){
        return undefined
    }
    if (!respuesta.ok){
        throw new Error(`Error ${respuesta.status} al leer la ${coleccion}/${id}`); 
    }
    return respuesta.json()
}

export async function crear(coleccion, dato) {
    const respuesta = await fetch(`${URL_API}/${coleccion}`,{
        method: "POST",
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dato),
    })

    if (!respuesta.ok){
        throw new Error(`Error ${respuesta.status} al escribir en ${coleccion}`)
    }

    return respuesta.json()
}

export async function actualizar(coleccion, id, dato) {
    const respuesta = await fetch(`${URL_API}/${coleccion}/${id}`, {
        method: "PATCH",
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(dato)
    })

    if (!respuesta.ok){
        throw new Error (`Error ${respuesta.status} al actualizar ${coleccion}/${id}`)
    }

    return respuesta.json()
}

export async function borrar(coleccion, id) {
    const respuesta = await fetch(`${URL_API}/${coleccion}/${id}`, {
        method: "DELETE"
    })

    if (!respuesta.ok){
        throw new Error(`Error ${respuesta.status} al eliminar ${coleccion}/${id}`)
    }
}

export async function cargarAyuda(ruta) {
  const respuesta = await fetch(ruta);
  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status} al cargar ${ruta}`);
  }
  return respuesta.text();
}

export async function obtenerRutinasPorUsuario(usuarioId) {
  const params = new URLSearchParams();
  params.set('usuarioId', usuarioId);
  const respuesta = await fetch(`${URL_API}/rutinas?${params.toString()}`);
  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status} al leer rutinas del usuario`);
  }
  return respuesta.json();
}

export async function crearRutina(rutina) {
  const respuesta = await fetch(`${URL_API}/rutinas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(rutina),
  });
  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status} al crear rutina`);
  }
  return respuesta.json();
}

export async function obtenerRutinaPorId(id) {
  const respuesta = await fetch(`${URL_API}/rutinas/${id}`);
  if (respuesta.status === 404) {
    return undefined;
  }
  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status} al leer rutina ${id}`);
  }
  return respuesta.json();
}

export async function actualizarRutina(id, datos) {
  const respuesta = await fetch(`${URL_API}/rutinas/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  });
  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status} al actualizar rutina ${id}`);
  }
  return respuesta.json();
}

export async function borrarRutina(id) {
  const respuesta = await fetch(`${URL_API}/rutinas/${id}`, {
    method: 'DELETE',
  });
  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status} al borrar rutina ${id}`);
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