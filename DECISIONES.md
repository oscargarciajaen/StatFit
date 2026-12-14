# DECISIONES

Registro de decisiones tomadas durante el Hito 4, trabajando con el agente (opencode).

## Paso 1 · Dónde y cómo mostrar el formulario de pesos

### Qué le pedí al agente

Que el menú para registrar y ver los pesos de una rutina (pestañas «Añadir pesos» y «Ver pesos») funcionara bien dentro de la SPA.

### Qué propuso y cómo fue la iteración

1. **Primera iteración:** el menú de añadir y ver pesos se metió dentro de la página de inicio, como una sección más. No quedó bien.
2. **Segunda iteración:** lo itero para hacerlo en otra vista (una ruta propia `#/pesos`). Tampoco dio resultado.
3. **Decisión final:** decidí darle una sección propia, como la parte de los detalles: una ventana aislada, centrada en la pantalla y con scroll lateral, que se abre al pulsar «Registrar pesos» y se cierra con la flecha. Se reutiliza el estilo de `.detalle` / `.detalle__modal`.

### Qué cambié yo y por qué

Cambié la presentación del formulario de pesos. Cuando estaba integrado en la página de inicio, y también cuando lo probé como vista aparte, el formulario quedaba mezclado con el resto de contenido y el usuario no sabía dónde mirar. Lo pasé a una ventana propia, aislada y centrada en la pantalla, con el fondo tapando lo demás, de forma que al pulsar «Registrar pesos» toda la atención se queda en el formulario y en nada más.

Además, pedí que esa ventana respetase la estética de la app: usa el mismo fondo, borde, bordes redondeados y tipografía que la ventana de detalles de los ejercicios, así que se ve como una pieza más de la aplicación y no como algo añadido por fuera. Le añadí una barra lateral para poder bajar cuando la rutina tiene muchos ejercicios, y mantuve la flecha para cerrarla y volver a la lista de rutinas.

### Qué características de la orientación a objetos de JavaScript he reconocido al escribir mi clase

Mi clase es `Router` (`js/router.js`), el enrutador de la SPA. Esto es lo que reconozco en ella, explicado de forma sencilla:

- **Clase:** `class Router` es un molde para crear objetos. En `app.js` creo uno con `new Router('app')` y ese objeto es el enrutador de toda la app.
- **Constructor:** `constructor(contenedorId)` se ejecuta al hacer `new`. Aquí busca el `<main id="app">` donde se pintan las vistas y prepara lo que el enrutador necesita al empezar.
- **Campos (propiedades):** `this.contenedor`, `this.rutas` (un `Map` con las rutas registradas) y `this.vistaActual` (la vista que se está mostrando). Son los datos que guarda el propio objeto.
- **`this`:** dentro de los métodos, `this` es el propio enrutador. Así un método puede usar los datos de los demás, por ejemplo `this.rutas`.
- **Métodos:** son las funciones de la clase. `register()` guarda una ruta, `iniciar()` empieza a escuchar `hashchange` y `navegar()` cambia la URL. Cada uno hace una sola cosa.
- **Encapsulación (a medias):** los métodos que empiezan por guion bajo (`_renderizar`, `_montar`, `_paramsDeRuta`) son de uso interno. El guion bajo es solo una convención: JavaScript no los protege. Para hacerlos privados de verdad se usaría `#`, por ejemplo `#renderizar()`.
- **Lo que no uso todavía:** herencia (`extends` / `super`), getters y setters, métodos estáticos (`static`) y campos privados con `#`.

Por qué una clase y no funciones sueltas: el enrutador tiene datos propios (rutas y vista actual) y varias funciones que trabajan con ellos, así que todo queda agrupado en un solo sitio y no hay variables globales sueltas.
