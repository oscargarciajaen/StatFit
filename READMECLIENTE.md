# StatFit

## Backlog

Ordenadas de más a menos prioridad, según dependencias y aporte a la app.

### Hecho (MVP completado)

1. **Listar grupos musculares**: base de todo el flujo de rutinas.
2. **Listar ejercicios de cada músculo**: depende del punto 1.
3. **Mostrar detalles de cada ejercicio**: completa el flujo de consulta.
4. **Registro**: flujo de registro.
5. **Mensajes**: flujo de mensajes.
6. **Inicio de sesión simulado**: acceso con nombre de usuario y correo, sin contraseña, con sesión en sessionStorage.
7. **Calcular calorías**: segunda función principal de la app, independiente del login.
8. **Calcular porcentaje de calorías por comida**: depende del cálculo de calorías.
9. **Adición de pesos**: registrar cuánto levantas en cada ejercicio de una rutina.
10. **Rutinas por usuario**: crear, ver, editar y borrar rutinas y sus ejercicios.
11. **Registrarse / iniciar sesión / cerrar sesión**.
12. **Cambiar modo claro/oscuro**.
13. **SPA con enrutador propio** (Hito 4).


## Mapa de pantallas y datos que muestran

* **Vista: Inicio**
  * **Datos:** Menú superior (Inicio, Ejercicios, Calorías y tema), mensaje de bienvenida, botones de acceso (*Inicia Sesión*, *Regístrate*), modalidades de rutinas (*Calistenia*, *Casa*, *Gimnasio*) y resumen rápido de calorías (consumidas con barra de progreso y calorias quemadas).
  * **Navegación:** Lleva a *Login/Registro*, *Creación de rutinas*, *Ejercicios* y *Calorías*.

* **Vista: Inicio de Sesión**
  * **Datos:** Menú superior común, formulario de acceso (nombre de usuario y correo electrónico) y enlace a registro.
  * **Navegación:** Lleva a *Registro*, *Creación de rutinas*, *Ejercicios* y *Calorías*.

* **Vista: Registro**
  * **Datos:** Menú superior común, formulario de alta (nombre completo, correo electrónico, contraseña y confirmar contraseña) y enlace a inicio de sesión.
  * **Navegación:** Lleva a *Inicio de sesion*, *Creación de rutinas*, *Ejercicios* y *Calorías*.

* **Vista: Ejercicios**
  * **Datos:** Menú superior común, cabecera con acceso directo a crear rutina (*Crea aquí tu rutina*), modalidades de entrenamiento (*Calistenia*, *Casa*, *Gimnasio*) y listado de días/rutinas para registrar pesos (*Día de Pecho*, *Día de espalda*, *Día de pierna*, *Día de Full body*).
  * **Navegación:** Lleva al formulario/vista de *Creación de rutinas* y a la vista de *Registro de pesos* de cada día ademas de *Login/Registro*, *Creación de rutinas*, *Ejercicios* y *Calorías*.

* **Vista: Calorías**
    * **Datos:** Menú superior común, barras de progreso de comidas (*Desayuno* y tres bloques etiquetados como *Almuerzo*), selectores de datos personales (*KG*, *CM*, *años*, sexo/selector *Hombre >*, *Frecuencia*, *Objetivo*) y cálculo/total calórico mostrado.
    * **Navegación:** Lleva a *Inicio*, *Login/Registro*, *Ejercicios* y *Calorías*

* **Vista: Creación y Detalle de Rutinas**
  * **Datos:** Menú superior común, panel de visualización de rutina existente con su nombre (*Teta al fallo*) y listado de ejercicios con el número de series, y panel de *Crear Rutina* con (`+`) para añadir ejercicios.
  * **Navegación:** Lleva a *Inicio*, *Ejercicios*, *Calorías* o abre el selector para añadir ejercicios a la ranura (`+`).

## Hito 2

### Hecho

- 1º Crud de almacen.js.
- 2º Validación de registro.html. (parcialmente)
- 3º Validación de contacto.html. (parcialmente)
- 4º Guardado, actualizar y borrado.

| Campo | Condición para que sea válido | Mensaje de error |
|---|---|---|
| **Nombre** | Entre el mínimo y el máximo de caracteres | El nombre debe tener una longitud entre {min} y {max} |
| **Correo** | Tiene texto, `@`, texto, `.` y texto (ej: `a@b.com`) | El correo es obligatorio / El correo no es válido |
| **Contraseña** | Mínimo 8 caracteres, con al menos 1 mayúscula y 1 número | La contraseña es obligatoria / Mínimo 8 caracteres, con al menos 1 número y 1 mayúscula |
| **Confirmar contraseña** | Igual a la contraseña | Debes confirmar la contraseña / Las contraseñas no coinciden |
| **Fecha** | Formato `aaaa-mm-dd` y no mayor que la fecha máxima permitida | La fecha es obligatoria / El formato de la fecha debe ser dd/mm/aaaa / La fecha no puede ser mayor que la fecha máxima permitida |
| **Teléfono** | 9 dígitos que empiecen por 6, 7, 8 o 9 (obligatorio si prefiere llamada) | El teléfono es obligatorio si prefieres que te llamemos / Introduce un teléfono válido de 9 dígitos |
| **Motivo** | Tener una opción seleccionada | Selecciona un motivo de consulta |
| **Mensaje** | Entre el mínimo y el máximo de caracteres | El mensaje es obligatorio / El mensaje debe tener entre {min} y {max} caracteres |

### Falta

- La Cookie del formulario.

### ¿Que me ha costado más?

- Entender que solicitaba exactamente la práctica.
- Aprender el uso del localStorage.


## Hito 3

### Preparación: monta la API falsa

El proyecto ya tenía `package.json`, y `node_modules` está en `.gitignore`. Se instaló `json-server` en su versión estable como dependencia de desarrollo:

```bash
npm i -D json-server@0.17.4
```

Se creó `db.json` con todas las colecciones de la app:
- los ejercicios agrupados por grupo muscular (`biceps`, `piernas`, `pecho`, `espalda`, `hombros`, `triceps`, `abdomen`, `dorsales`, `trapecio`, `antebrazo`) y la colección plana `ejercicios`, con sus registros;
- `usuarios` y `mensajes`, que antes se guardaban en `localStorage`.

A partir de aquí `datos.js` dejó de importarse (ya no hay ningún `import` de `datos.js` en `main.js`, `ui.js` ni en ningún otro módulo) y `localStorage` dejó de usarse para los datos: todo se lee y se guarda a través de `almacen.js`. La cookie del formulario de contacto se dejó como estaba.

Cada clave de `db.json` es una colección y json-server crea su ruta (`/ejercicios`, `/ejercicios/1`, `/usuarios`, `/mensajes`…). Los `id` son números, como en `datos.js`. Al crear (POST) no se envía `id`: json-server lo genera.

Se añadió a `package.json` el script:

```json
"api": "json-server --watch db.json"
```

Se añadió a `.vscode/settings.json`:

```json
"liveServer.settings.ignoreFiles": ["db.json"]
```

para que Live Server no recargue la página cada vez que json-server escribe en `db.json`.

### Cómo se pone en marcha

Necesitas tener instalado [Node.js](https://nodejs.org). El proyecto usa **json-server** como API falsa, así que hacen falta dos procesos a la vez, cada uno en su terminal.

1. **Instalar las dependencias** (solo la primera vez), desde la carpeta del proyecto:

   ```bash
   npm install
   ```

2. **Terminal 1: arrancar la API falsa.** Déjala abierta mientras uses la web:

   ```bash
   npm run api
   ```

   La API queda disponible en `http://localhost:3000`. Por ejemplo, `http://localhost:3000/ejercicios` devuelve los ejercicios. Los datos se leen y se guardan en el fichero `db.json`.

3. **Terminal 2 (o desde el editor): abrir la web.** Sirve la carpeta del proyecto con un servidor local, por ejemplo abriendo `ejercicios.html` con Live Server o con el servidor integrado de WebStorm.

Si paras `npm run api`, la web seguirá abriéndose, pero mostrará un mensaje de error al cargar, guardar o borrar datos.

---

### Parte 1 · Asincronía

`almacen.js` se reescribió para que sus cinco funciones usen `fetch` con `async/await` contra json-server: `GET`, `POST`, `PATCH` y `DELETE`. Todo lo que hacía la app en el hito 2 sigue funcionando.

Se envían y reciben los datos en JSON: se indica siempre el `method`; en `POST`, `PUT` y `PATCH` se añade la cabecera `Content-Type: application/json` y el `body` con `JSON.stringify`. Se leen las respuestas con `response.json()`.

Se comprueba `response.ok` y `response.status`. `fetch` no lanza error con un 404 o un 500: llegan como respuesta normal, así que el error se lanza manualmente. Ejemplo de `almacen.js:26-38`:

```js
export async function crear(coleccion, dato) {
  const respuesta = await fetch(`${URL_API}/${coleccion}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dato),
  });
  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status} al escribir en ${coleccion}`);
  }
  return respuesta.json();
}
```

`almacen.js` no captura los errores: los lanza. Quien lo llama espera el resultado con `await` dentro de una función `async` y captura el error con `try/catch` para mostrar el mensaje al usuario. El formulario se vacía y la vista se actualiza solo cuando el guardado ha ido bien; si falla, se conserva lo escrito.

Hay estados visibles para el usuario: «cargando», lista vacía y mensaje de error si el servidor no responde, también al guardar o borrar, no solo al listar. Se puede probar parando json-server.

Además de JSON, se carga con `fetch` un fichero de texto del proyecto (`ayuda.txt`) y se muestra en la app leyéndolo con `response.text()` (`cargarAyuda` en `almacen.js:64-70`, usado en `registro.js`).

---

### Parte 2 · Búsqueda, filtro y ordenación

El listado principal de ejercicios se puede filtrar y ordenar. Existen al menos un filtro (por grupo muscular y por tipo de entrenamiento: casa, calistenia, gimnasio) y una ordenación (por dificultad, ascendente o descendente).

Búsqueda, filtro y ordenación se pueden combinar, y las resuelve el servidor. `obtenerTodos` acepta un segundo parámetro opcional, `obtenerTodos(coleccion, parametros)`, y monta la URL con `URLSearchParams`. Los criterios viajan en la URL; los datos que se guardan viajan en el cuerpo, en JSON. Ejemplo desde `ui.js:167-179`:

```js
const params = new URLSearchParams()
const grupo = selectGrupo.value
const tipo = selectTipo.value
const orden = selectOrden.value
if (grupo !== "") params.set('grupo', grupo)
if (tipo !== "") params.set('tipo', tipo)
if (orden !== "") {
  params.set('_sort', 'dificultad')
  params.set('_order', orden)
}
const ejercicios = await obtenerTodos('ejercicios', params)
// GET /ejercicios?grupo=Biceps&tipo=gimnasio&_sort=dificultad&_order=asc
```

Para rangos (precios, fechas…) están disponibles `_gte` y `_lte`. Si la búsqueda no encuentra nada, se muestra el estado de lista vacía («No hay coincidencias»).

---

### Parte 3 · Inicio de sesión simulado

El formulario de acceso (`acceso.html`) pide nombre de usuario y correo, validado con `validacion.js` y el mismo patrón del hito 2: `novalidate`, validación en `blur` e `input`, y errores junto al campo con `aria-invalid`. No se pide contraseña: en el hito 2 no se guardó, y en una app real las contraseñas se comprueban en el servidor, nunca en el navegador.

Para comprobar el acceso, se pide al servidor solo ese usuario con `obtenerTodos('usuarios', parametros)`, filtrando por nombre de usuario y correo. Si la respuesta es una lista vacía, el acceso falla: se muestra el mensaje junto al formulario, sin `alert`.

El usuario que ha entrado se guarda en `sessionStorage` y su nombre aparece en la cabecera, con un botón para cerrar sesión. Al entrar o salir, la cabecera se actualiza sin recargar la página.

---

## Reflexiones sobre el Hito 3

### Qué ventajas e inconvenientes tiene cargar los datos de forma asíncrona frente a tenerlos en el propio código, y qué se cambió en la app

**Ventajas:**
- Los datos viven en `db.json` y se comparten entre todas las sesiones y usuarios; no se pierden al recargar ni dependen del `localStorage` de un navegador concreto.
- Se puede usar una API falsa real (json-server) con rutas como `/ejercicios/1`, lo que acerca la app a cómo funciona un backend de verdad.
- Varios clientes pueden leer y escribir los mismos datos.

**Inconvenientes:**
- Todo es más lento: cada lectura o escritura espera una respuesta de red, por lo que hay que mostrar estados de «cargando» y manejar errores si el servidor no responde (`npm run api` parado).
- Hay que gestionar la asincronía con `async/await` y `try/catch` en todas las funciones que tocan datos.

**Qué cambió en la app:**
- `datos.js` dejó de importarse y los ejercicios ya no se leen de un fichero estático: se piden a json-server vía `almacen.js`.
- `localStorage` dejó de usarse para los datos de la app (solo se usa `sessionStorage` para recordar quién ha iniciado sesión).
- Todas las operaciones de listar, crear, actualizar y borrar son ahora asíncronas y van contra `http://localhost:3000`.

### Por qué fetch con async/await y no las alternativas

Se eligió `fetch` con `async/await` porque hace que el código que llama a la API se lea casi como si fuera síncrono, es más fácil de mantener y de depurar que encadenar `.then()`, y no necesita librerías externas como hace `XMLHttpRequest`.

Apoyado con un trozo de código propio (`almacen.js:15-24`):

```js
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
```

### Qué protege y qué no el inicio de sesión simulado

**No protege nada:** no hay ninguna comprobación de sesión antes de crear, editar o borrar usuarios y mensajes, así que cualquier visitante puede hacerlo sin estar logueado. La única cosa que hace es mostrar el nombre del usuario en la cabecera y un botón para cerrar sesión, pero eso es solo estético: no restringe ninguna acción.

**En una app real haría falta:**
- Un servidor de autenticación que valide usuario y contraseña.
- Devolver un token (JWT, sesión de servidor) que el cliente envíe en cada petición protegida.
- Validar en el servidor que el usuario autenticado tiene permiso para crear, editar o borrar ese recurso.
- Contraseñas hasheadas, nunca guardadas en texto claro ni comprobadas en el navegador.

**En una app real haría falta:**
- Un servidor de autenticación que valide usuario y contraseña.
- Devolver un token (JWT, sesión de servidor) que el cliente envíe en cada petición protegida.
- Validar en el servidor que el usuario autenticado tiene permiso para crear, editar o borrar ese recurso.
- Contraseñas hasheadas, nunca guardadas en texto claro ni comprobadas en el navegador.

### Una petición real de la app: URL, cuerpo y respuesta, comparada con el fichero de texto

**Petición de ejercicios (servidor, JSON):**
- **URL:** `GET http://localhost:3000/ejercicios?grupo=Biceps&_sort=dificultad&_order=asc` (los criterios viajan en la URL, vía `URLSearchParams`).
- **Cuerpo:** no lleva cuerpo (es una `GET`).
- **Respuesta:** llega en formato JSON, un array de objetos, por ejemplo:
  ```json
  [
    { "id": 1, "nombre": "Curl de biceps", "grupo": "Biceps", "tipo": "gimnasio", "dificultad": 1, "img": "assets/biceps.jpeg", "descripcion": "..." }
  ]
  ```

**Petición de ayuda (fichero de texto, response.text()):**
- **URL:** `GET ayuda.txt` (ruta relativa al fichero estático).
- **Cuerpo:** no lleva cuerpo.
- **Respuesta:** llega como texto plano, no JSON, leído con `response.text()`:
  ```
  AYUDA DE FitStats

  - Buscar: escribe en el buscador y el listado se actualiza solo.
  ...
  ```

La diferencia clave es que la petición de ejercicios devuelve **JSON** (estructura de datos lista para usar en JavaScript) y va contra el servidor `localhost:3000`, mientras la de ayuda devuelve **texto plano** de un fichero estático del proyecto y se lee con `response.text()` en lugar de `response.json()`.

---

## Hito 4

### Qué hace la app ahora que es una SPA

- Hay un único `index.html`. Las vistas se pintan con JavaScript dentro de `<main id="app">`, sin recargar la página.
- Un enrutador propio (`js/router.js`, clase `Router`) escucha `hashchange` y decide qué vista montar según la ruta. Las rutas son con hash (`#/ejercicios`), así que recargar o pegar la URL deja la app en la misma vista y atrás/adelante del navegador funcionan, sin configurar nada en el servidor.
- Los enlaces internos llevan `data-link` y navegan sin recarga.
- Admite rutas con parámetros (`:id`) y una vista 404 (`*`) para las rutas que no existen.
- Las rutas que piden sesión redirigen a `#/login` si no hay usuario en `sessionStorage`. Al desmontar una vista se llama a su `destruir()`.
- Todo lo de los hitos anteriores (datos, formularios, API con json-server, búsqueda/filtro/orden y sesión) funciona dentro de la SPA.
- Estado del MVP: **todo el MVP está realizado**. Todas las pantallas del mapa existen y funcionan.

### Mapa de rutas

| Ruta | Vista | Requiere sesión |
|------|-------|-----------------|
| `#/` | Inicio | No |
| `#/ejercicios` | Ejercicios (listado, filtros, detalle y registro de pesos) | No (el registro de pesos pide haber iniciado sesión) |
| `#/rutinas` | Rutinas del usuario (crear, ver, editar, borrar) | Sí (la propia vista redirige a `#/login`) |
| `#/calorias` | Calorías | No |
| `#/contacto` | Contacto | No |
| `#/registro` | Registro | No |
| `#/login` | Inicio de sesión | No |
| `#/perfil` | Perfil | Sí (lo protege el enrutador) |
| cualquier otra | 404 | No |

## Puesta en marcha (resumido)

```bash
# 1. Instalar dependencias
npm install

# 2. Terminal 1: arrancar la API falsa
npm run api

# 3. Abrir la web con Live Server (o similar)
```
