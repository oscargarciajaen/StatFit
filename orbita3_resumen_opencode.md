# Órbita 3 · Maquetar para dar forma (Diseño de Interfaces Web)

> **Instrucción para opencode:** usa este documento como contexto. Con él, dime qué debe tener el proyecto (estructura, reglas de HTML/CSS/Sass/ITCSS/BEM, componentes, entregables y checklist de comprobación) y revisa el código que te pase contra estas reglas. Si algo no cumple, indícalo y propón la corrección.

Fuente: https://envasador.github.io/diseno-interfaces-web/orbitas/orbita3/ (apartados 1 a 7, 2.1, 2.2, 5.1 y enunciado del proyecto). Los ejemplos del material son de una app de reservas de un polideportivo; el proyecto real usa **mi propia aplicación** y mis tokens de Figma.

---

## 0. El encargo

- Maquetar en **HTML + Sass** las pantallas del happy path (diseñadas en la Órbita 2) y las que necesiten las funcionalidades de JavaScript (DWEC).
- Tokens de Figma → **propiedades personalizadas CSS** con el mismo nombre.
- Componentes con **todos sus estados** y **modo oscuro**.
- Publicado en **GitHub Pages**. Trabajo individual, ~25 h. RA1 y RA2.

**Condiciones técnicas obligatorias**

- **Sass** para montar la arquitectura **ITCSS**: una carpeta de parciales por capa y un `main.scss` que compila todo a un único `main.css`. (Variables, mixins y bucles de Sass son opcionales.)
- Todas las clases con **BEM**.
- Todos los colores, tamaños y espacios salen de un **token**.
- **Prohibido** Bootstrap, Tailwind u otros frameworks CSS.
- El JavaScript se trabaja en DWEC.

---

## 1. HTML5

**Plantilla de cada pantalla**

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light dark">
  <title>Título único por pantalla</title>
  <meta name="description" content="...">
  <link rel="stylesheet" href="css/main.css">
</head>
<body> ... </body>
</html>
```

**Reglas**

- Semántica: elegir el elemento por **lo que es**, no por cómo se ve. El aspecto lo decide el CSS.
- Zonas: `<header>`, `<nav>`, **un único `<main>`**, `<aside>`, `<footer>`, `<section>` (con encabezado), `<article>`. `<div>` solo como contenedor sin significado. Si hay varios `<nav>`, cada uno con `aria-label`.
- Encabezados: **un solo `<h1>`**, sin saltos de nivel; el nivel lo decide la estructura, el tamaño el CSS.
- Texto: `<p>`, `<strong>`, `<em>`, `<time datetime="...">`. Listas: `<ul>`, `<ol>`, `<dl>` para grupos de elementos.
- **Enlace vs botón:** `<a href>` si lleva a otra pantalla; `<button>` si hace algo. En formularios, `type="submit"` / `type="button"`. Texto comprensible fuera de contexto (nada de "Ver más" repetido).
- Imágenes: `alt` (vacío si es decorativa), `width` y `height`, `loading="lazy"` (menos la imagen principal). Iconos decorativos con `aria-hidden="true"`.
- Formularios: cada campo con `<label for>`; grupos de opciones en `<fieldset>` + `<legend>`; tipo de input correcto (`date`, `time`, `email`, `tel`); `required`; `autocomplete`; pedir solo lo imprescindible. El `placeholder` no sustituye a la label.
- Nativos antes que JS: `<details>/<summary>`, `<dialog>`. Tablas solo para datos (`<caption>`, `<th scope>`).
- El HTML que genere JavaScript debe respetar **la misma semántica** que el escrito a mano.
- Orden de trabajo: zonas → encabezados → componentes → contenido real → clases al final. **Prueba sin estilos** (desactivar CSS: debe entenderse como documento ordenado).
- **Validar en el W3C** y guardar evidencia.

---

## 2.1 CSS3 base (lo esencial)

- Hoja **externa** enlazada con `<link>`. Nada de estilos en línea ni `<style>` en proyectos de varias páginas.
- Estilo **con clases**, no con ids. Mantener especificidad baja y uniforme. `!important` prohibido en el proyecto.
- Cascada: importancia → especificidad → orden. Especificidad (ids, clases/atributos/pseudoclases, etiquetas).
- Herencia: las propiedades de texto se heredan; las de caja no.
- Reset mínimo: `box-sizing: border-box`, `body { margin: 0 }`, imágenes `max-width: 100%; height: auto`.
- Unidades: **`rem`** para tamaños de letra y espaciados (respeta la configuración del usuario); `px` solo para bordes finos; `%`, `vw`, `fr` donde toque. `line-height` **sin unidad**.
- Colores: `hex`, `rgb()`, `hsl()`, `currentColor`. **Contraste** ≥ 4,5:1 texto normal, ≥ 3:1 texto grande.
- Modelo de cajas: preferir `min-height` a `height` fija; `max-width` para limitar; cuidado con el colapso de márgenes.
- `display`, `position` (no maquetar con `absolute`; `relative` como referencia, `sticky` para cabeceras, `fixed` con moderación), `z-index` con valores ordenados.
- **Flexbox** (1D) y **Grid** (2D). Patrón de galería: `repeat(auto-fit, minmax(16rem, 1fr))`. `gap` en vez de márgenes entre elementos.
- **Mobile first** con `min-width` / `width >=`. Breakpoint = donde el diseño empieza a verse mal.
- Modo oscuro con `prefers-color-scheme` + `color-scheme: light dark` (no es invertir colores; evitar negro puro).
- Accesibilidad en CSS: foco siempre visible (`:focus-visible`, nunca `outline: none` sin alternativa), color nunca como única pista, objetivos táctiles grandes, letra al 200 % sin romper nada, orden visual = orden del HTML.
- Validar en el validador CSS del W3C.

## 2.2 CSS3 avanzado (lo que usa el proyecto)

- **Estados con selectores:** `[aria-current="page"]`, `[aria-expanded="true"]`, `[aria-invalid="true"]`, `:user-invalid` (el error aparece al tocar el campo), `:has()`, `:is()`, `:where()`.
- **Anidación nativa** con tokens; máximo 2 niveles. La anidación de CSS **no** forma nombres (`&__x`); la de Sass sí.
- **Cascada completa:** importancia → capas (`@layer`) → especificidad → proximidad (`@scope`) → orden.
- **`@layer`** con el orden de ITCSS: `@layer settings, generic, elements, objects, components, utilities;`
- **Píxeles de Figma → rem:** dividir entre 16 (24 px = 1.5rem; 44 px = 2.75rem). Breakpoints también en `rem`.
- `dvh` para pantalla completa, `ch` para ancho de lectura (`65ch`), `min()`, `max()`, `clamp()` (tipografía fluida: `clamp(2rem, 1.5rem + 2vw, 2.5rem)`).
- **Color moderno:** `oklch()`, `color-mix()` para hover (`color-mix(in oklch, var(--color-primary), black 15%)`). Bordes de controles y foco: contraste ≥ 3:1.
- **Tokens en dos niveles:** primitivos (`--blue-500`) y semánticos (`--color-primary`). Los componentes usan **solo semánticos** + variables locales de componente (`--button-bg`).
- Propiedades lógicas: `padding-inline`, `margin-block`, `inline-size`, `text-align: start`.
- Objetivos táctiles ≥ 44×44 px (`min-block-size: 2.75rem`).
- `aspect-ratio` + `object-fit: cover` para imágenes de tarjetas.
- Tipografía: abreviada `font` como token (`--font-label: 600 0.875rem/1.43 var(--font-family-base)`), `@font-face` con WOFF2 y `font-display: swap`, máximo 2 familias y 3 pesos, `text-wrap: balance/pretty`.
- Clase `.u-visually-hidden` para texto solo de lectores de pantalla.
- **Grid avanzado:** `grid-template-areas`, `grid-column: 1 / -1`, `subgrid`.
- **Container queries** (`container-type: inline-size` + `@container`) para componentes; media queries para la estructura de pantalla.
- Media queries de preferencias: `(hover: hover)`, `(pointer: coarse)`, `prefers-color-scheme`, `prefers-reduced-motion`, `prefers-contrast`.
- **Modo oscuro con `light-dark()`** (requiere `color-scheme: light dark`). Cada token con sus dos valores juntos.
- Movimiento: transiciones **150–300 ms** sobre propiedades concretas (nunca `transition: all`); preferir `transform`/`opacity`; animaciones solo bajo `@media (prefers-reduced-motion: no-preference)`.
- `@media print` (justificante limpio, sin nav/botones, URLs de enlaces visibles).
- Reglas del sistema de diseño: ningún valor suelto, solo tokens semánticos en componentes, una clase por selector, capas en orden ITCSS, foco visible, container queries para componentes, movimiento desactivable.
- Validar: el validador W3C puede marcar como error `light-dark()`, `@layer`, `@scope`, `:user-invalid`; comprobar en Baseline y explicarlo en la documentación. Se valida el `main.css` compilado.

---

## 3. Sass

- Preprocesador **Dart Sass** vía npm:

```json
{
  "scripts": {
    "dev": "sass --watch scss/main.scss:css/main.css",
    "build": "sass --style=compressed --no-source-map scss/main.scss:css/main.css"
  }
}
```

- Sintaxis **SCSS**. Comentarios `//` (no llegan al CSS) y `/* */`.
- `node_modules` en `.gitignore`; **subir `css/main.css` compilado** (lo que se publica).
- Si algo no se ve: **mirar la terminal**, Sass no compila si hay error.
- Anidación con `&`: `&:hover`, `&__title`, `&--featured` (forma los nombres BEM). Casi nunca más de un nivel.
- Variables: **tokens en propiedades personalizadas CSS**; variables Sass (`$`) solo para lo necesario al compilar (datos para generar tokens, **breakpoints**, porque `var()` no vale en media queries).
- Parciales (`_nombre.scss`) cargados con **`@use`** (nunca `@import`, obsoleto). Cada fichero hace `@use` de lo que necesita.
- Mixins pequeños (`focus-ring`, `from($bp)` con `@content`). Evitar `@extend`.
- Función `rem($px)` = `math.div($px, 16px) * 1rem`. No usar `darken()/lighten()` (obsoletas); usar `color-mix()`.
- Mapas + `@each` para generar los tokens (interpolación `#{...}` obligatoria con propiedades personalizadas). Cuidado con bucles que generan clases sin usar.

## 4. ITCSS (organizar el Sass)

Triángulo invertido: primero lo general (poca especificidad), después lo concreto.

| Capa | Contiene | Genera CSS |
|---|---|---|
| **settings** | tokens, mapas, propiedades personalizadas, breakpoints | solo los tokens |
| **tools** | funciones y mixins | no |
| **generic** | reset | sí |
| **elements** | estilo base de etiquetas, **sin clases** | sí |
| **objects** | patrones de colocación **sin aspecto** (`.o-stack`, `.o-grid`, container) | sí |
| **components** | piezas del sistema, **una por fichero** | sí |
| **utilities** | clases de una función (`.u-visually-hidden`) | sí |

```
scss/
├── main.scss
├── settings/   _tokens.scss, _breakpoints.scss, _custom-properties.scss
├── tools/      _functions.scss, _mixins.scss
├── generic/    _reset.scss
├── elements/   _page.scss, _headings.scss, _links.scss
├── objects/    _container.scss, _stack.scss, _cluster.scss, _grid.scss
├── components/ _button.scss, _card.scss, _field.scss ...
└── utilities/  _visually-hidden.scss
```

`main.scss` con `@layer` y `meta.load-css()` (porque `@use` no entra en `@layer`):

```scss
@use "sass:meta";
@layer settings, generic, elements, objects, components, utilities;
@layer settings   { @include meta.load-css("settings/custom-properties"); }
@layer generic    { @include meta.load-css("generic/reset"); }
@layer elements   { @include meta.load-css("elements/page"); }
@layer objects    { @include meta.load-css("objects/stack"); }
@layer components { @include meta.load-css("components/index"); }
@layer utilities  { @include meta.load-css("utilities/visually-hidden"); }
```

- **Prefijos:** objetos `o-`, utilidades `u-`; componentes sin prefijo (nombre = Figma).
- **Preguntas para saber dónde va algo:** ¿genera CSS? → ¿usa clases? → ¿solo coloca? (objeto) → ¿pieza de Figma? (componente) → ¿una sola función que debe ganar? (utilidad).
- **Errores:** clases en Elements; aspecto en objetos; componentes con márgenes exteriores/anchos fijos; `.card .button` (acoplar componentes); un fichero para todos los componentes; `!important`.

## 5. BEM

| Parte | Formato | Ejemplo |
|---|---|---|
| Bloque | `bloque` | `.card`, `.button` |
| Elemento | `bloque__elemento` | `.card__title` |
| Modificador | `bloque--modificador` | `.card--featured`, `.button--danger` |

**Cinco reglas**

1. Un elemento pertenece al **bloque**, nunca a otro elemento (`.card__title`, no `.card__header__title`).
2. El modificador **acompaña** a la clase base: `class="button button--danger"`.
3. Un bloque **no depende de dónde está** (nada de `.sidebar .card`; usar modificador o container query).
4. Nombres **por función**, no por aspecto (`--danger`, no `-red`).
5. **Una sola clase por selector** (salvo pseudoclases/atributos de estado).

- Minúsculas, guiones, **en inglés**, igual que los tokens.
- **Estados:** 1.º pseudoclase (`:checked`, `:disabled`, `:focus-visible`), 2.º atributo ARIA (`[aria-current="page"]`), 3.º clase `.is-loading` solo si no hay otra opción. **No** `--active`.
- **Figma → BEM:** nombre del componente = bloque; capas con nombre = elementos; propiedad de variante = modificador; estado = pseudoclase/atributo. **Las capas de Figma deben tener los mismos nombres que en el código.**
- Mezclas permitidas: `<aside class="booking__summary card">`.
- `@scope` solo para contenido sin clases (ej. `.prose`); los componentes siguen con BEM.

## 5.1 Sass + ITCSS + BEM juntos

- **Sass** = cómo reparto y evito repetir; **ITCSS** = en qué carpeta va y en qué orden; **BEM** = cómo se llama.
- Ejemplo botón: color en `settings`, `focus-ring` en `tools/_mixins.scss`, botón en `components/_button.scss` con `@use "../tools/mixins" as *;` y `&:focus-visible { @include focus-ring; }`, `&--secondary`.
- Ejemplo tarjetas: el **objeto** (`.grid`) coloca, el **componente** (`.card`) decide cómo es; la tarjeta no lleva márgenes ni anchos.
- Si dudas: ¿Qué es? (carpeta) → ¿Cómo se llama? (nombre BEM) → ¿Se repite o tiene partes? (mixin / anidar con `&`).

---

## 6. Del sistema de Figma a la hoja de estilos

- **Cada variable de Figma = una propiedad personalizada con el mismo nombre** (sintaxis de código de Figma). Primitivos en `:root` con valor real; semánticos con `var()`; modo oscuro con `light-dark()`. Todo en `settings/_custom-properties.scss` (único sitio con valores de tokens).
- Componentes: **solo tokens semánticos**. Si aparece `#1A5FB4` o `var(--blue-500)` en un componente, está mal.
- **Tokens de componente** (`--button-bg`, `--button-fg`) para que cada variante solo cambie unas variables.
- **Prueba del color principal:** cambiar `--blue-500` en el inspector; si algo queda con el azul viejo hay un valor a mano.
- Tipografía: un token por nivel con `font`; px → `rem` (÷16); altura de línea sin unidad; títulos grandes con `clamp()`.
- Espaciado, radios, elevación: escala de tokens en `rem`; **ningún `padding: 13px` suelto**. Separar con `gap`, no con márgenes.
- **Auto layout → Flexbox:** dirección → `flex-direction`; espaciado → `gap`; espaciado "Auto" → `justify-content: space-between`; relleno → `padding`; Fill container → `flex: 1`; Wrap → `flex-wrap: wrap`.
- **Retícula → Grid** (4 columnas en móvil, medianiles y márgenes de 16 px, `max-width: 75rem`, `margin-inline: auto`). Para listados: `auto-fit/minmax`.
- **Breakpoints:** mobile first, en `rem`, como variables Sass + mixin `from()`, justificados por los **anchos de las personas** del proyecto. Container queries para componentes en sitios de distinto ancho.
- **Estados:** Hover → `:hover`; Foco → `:focus-visible`; Pulsado → `:active`; Desactivado → `:disabled`/`[aria-disabled]`; Seleccionado → `:checked`/`[aria-pressed]`; Error → `:user-invalid`. **El foco también es una variante del sistema.** Ningún estado depende solo del color.
- Movimiento (150–300 ms + `prefers-reduced-motion`), `@media print`, peso (una regla por componente, revisar **Cobertura** de Chrome).
- Si se usa IA: anotarlo en `CHANGELOG.md` y sustituir valores escritos a mano por tokens.
- **Comprobaciones finales:** cambiar un primitivo y que llegue a todo; modo oscuro legible; letra al 200 %; happy path con tabulador viendo el foco; buscar `#` y `px` en el SCSS (solo en Settings y bordes de 1 px).

## 7. Componentes: el set mínimo

Botones, campos de formulario, tarjetas, navegación, etiquetas, diálogos y avisos (los míos, salidos de **mi Figma**).

**Pasos por componente:** abrir en Figma (partes, tokens, variantes, estados) → HTML correcto → nombres BEM → SCSS en su propio fichero con tokens → estados → comprobar en dos modos, con teclado y en móvil. Recomendado: una **página de prueba** con todos.

| Componente | Claves |
|---|---|
| **Botón** | `.button`, `--secondary`, `--danger`; `<a>` si navega, `<button>` si actúa; `min-height: 2.75rem`; tokens `--button-bg`, `--button-bg-hover` (con `color-mix`), `--button-fg`; `:focus-visible` con mixin `focus-ring`; `:disabled`. Un botón `disabled` no recibe foco: mejor dejarlo activo y explicar qué falta. |
| **Campo** | `.field` (+ `__label`, `__error`) y `.input`; error con `:has(:user-invalid)` y `aria-describedby`; borde de 3:1; no solo color (borde más grueso + texto). Casillas/radios/select **nativos** (`accent-color`). |
| **Tarjeta** | `.card` (+ `__media`, `__header`, `__title`, `__price`, `__actions`, `--featured`); `<article>`; **no se coloca sola** (sin márgenes exteriores ni anchos); `margin-block-start: auto` para alinear acciones; imagen decorativa con `alt=""`. |
| **Navegación** | `<nav aria-label>` + lista; `.main-nav__link`; pantalla actual con `aria-current="page"` (+ subrayado); barra inferior móvil `.tab-bar`; mostrar/ocultar con `from($bp-md)`. |
| **Etiqueta** | `.badge` con un solo token `--badge-color`; `--free`, `--full`; texto ≥ 4,5:1 en ambos modos y el texto dice el estado. |
| **Diálogo** | `<dialog>` + `showModal()`, `aria-labelledby`, `<form method="dialog">`, `::backdrop`; textos claros ("Mantener la reserva" / "Sí, cancelar"), la opción que no destruye no se esconde. |
| **Aviso** | `.alert` con `--alert-accent`; `role="status"` (confirmación) o `role="alert"` (error urgente); `--success`, `--error`. |

**Objetos que colocan:** `.container`, `.stack`, `.grid` (con prefijo/nombre BEM coherente). Ejemplo: `<main class="container stack">`.

**Un componente está terminado cuando:** mismo nombre/partes/variantes que Figma · HTML correcto sin `<div>` de más · SCSS en su fichero, con tokens y selectores de una clase · todos los estados (también teclado) · bien en ambos modos con contraste comprobado · **no decide dónde se coloca**.

---

## Pasos del proyecto (enunciado)

1. **Repositorio:** `index.html`, `elegir-hora.html` (según mis pantallas), `componentes.html`, `scss/` (con las 6 capas + `main.scss`), `css/main.css`, `img/`. GitHub Pages activado desde el principio y URL al inicio del `README.md`.
2. **HTML** de todas las pantallas (happy path + las de DWEC), validado en el W3C.
3. **Tokens** de Figma → propiedades personalizadas con el mismo nombre (primitivos, semánticos, `light-dark()`, tipografía en `rem`, espaciado, radios, elevación). Revisar nombres tras usar IA/herramientas de extracción.
4. **Base:** reset, estilos de etiquetas y objetos (contenedor, pila, cuadrícula) con BEM.
5. **Componentes** en parciales, con nombres de Figma y **todos los estados** (hover, foco, desactivado, error). Reunirlos en `componentes.html` con variantes y estados en ambos modos.
6. **Pantallas** solo con objetos y componentes, con Flexbox y Grid. Breakpoints en `rem` como variables Sass (`$bp-md: 48rem;`) + mixin `from()`. **Al menos una container query** (candidata: la tarjeta).
7. **Imágenes reales** (propias, bancos libres o licencia abierta). Optimización y licencias se evalúan en la Órbita 4.
8. **Modo oscuro** revisado en todas las pantallas (emular en el panel Renderizado) y transiciones cortas con `prefers-reduced-motion`.

## Entregables

- Repositorio + app desplegada en GitHub Pages (comprobar en ventana privada).
- Código, `componentes.html`, imágenes, `CHANGELOG.md` (con **cada uso de IA**) y **`ORBITA3.md`** enlazado desde el `README.md` (lo que no esté ahí se considera no entregado).
- Se sube a Moodle Centros el enlace al `ORBITA3.md`.

Plantilla de `ORBITA3.md`:

```markdown
# Órbita 3: maquetación de [nombre de tu aplicación]

## Enlaces
| Qué | Enlace |
|---|---|
| Aplicación publicada | |
| Página de componentes | |
| Archivo de Figma (versión "Entrega Órbita 2") | |

## Decisiones
**Sass.** Qué usas además de los parciales, o por qué no lo has necesitado.
**Del sistema al código.** Qué token te faltaba o te sobraba, y qué cambiaste también en Figma.
**Componentes.** Cuáles tienes, con sus variantes y estados.
**Diseño adaptable.** Dónde están tus breakpoints y por qué, y qué componente usa la container query.
**Modo oscuro.** Qué colores ajustaste al comprobar las pantallas en oscuro.

## Uso de IA y pendientes
Cómo has usado la IA (el detalle, en el `CHANGELOG.md`) y qué ha quedado sin terminar.
```

## Criterios de evaluación (qué mira la rúbrica)

| CE | Qué se valora (nivel alto) |
|---|---|
| **RA1-a** Comunicación visual | Pantallas fieles a los mockups (jerarquía, espaciado, retícula) en dos anchos, con imágenes reales; las que no tenían mockup siguen el sistema; aguanta letra al 200 %. |
| **RA1-b** Colores y tipografías | Todo sale de tokens; `rem`; line-height sin unidad; contraste comprobado en los dos modos; `clamp()` en títulos; fuente con solo los pesos usados. |
| **RA1-f** Plantillas | Todas las pantallas con la misma plantilla, objetos y componentes; página de componentes completa; se podría montar una pantalla nueva sin escribir CSS. |
| **RA2-a** Etiquetas HTML | HTML semántico y validado (también el de JS), se entiende sin CSS, etiquetas con estilo base en Elements. |
| **RA2-c** Estilos globales | Hoja externa en capas ITCSS, tokens en Settings con nombres de Figma, prueba del color principal superada, `@layer`, tokens de componente. |
| **RA2-d** Hojas alternativas | Modo oscuro con `light-dark()` en todas las pantallas; `prefers-reduced-motion`; superficies elevadas más claras, sin negro puro. |
| **RA2-e** Redefinir estilos | Reset + estilos de etiquetas + todos los estados en cada componente, modificadores BEM, **sin `!important`**, valores de estado desde tokens. |
| **RA2-f** Propiedades | Flexbox/Grid, sin alturas fijas ni `absolute` para maquetar, breakpoints en `rem` justificados con las personas, ≥ 1 container query. |
| **RA2-g** Clases | BEM coherente, selectores de una clase, un fichero por componente, nombres iguales a Figma. |

**Auditoría oral:** el profesor puede señalar cualquier elemento y preguntar de qué token sale, por qué tiene ese relleno, etc. Cualquier decisión debe poder justificarse con el sistema, las personas, los apuntes, accesibilidad o WSG.

---

## Checklist rápido de revisión

- [ ] Plantilla con `lang`, `viewport`, `color-scheme`, `<title>` único; un `<main>` y un `<h1>`; sin saltos de encabezados.
- [ ] `<a>` navega / `<button>` actúa; labels, fieldsets, `alt`, `width/height`.
- [ ] HTML validado (W3C) y CSS validado (explicando falsos errores de funciones modernas).
- [ ] Sin estilos en línea, sin ids para estilo, sin `!important`, sin frameworks CSS.
- [ ] `npm run dev` y `npm run build` funcionan; `@use` (no `@import`); `main.css` subido.
- [ ] Una carpeta por capa ITCSS; Generic/Elements sin clases; objetos solo colocan (`o-`); utilidades (`u-`); `@layer` en `main.scss`.
- [ ] BEM: sin `__elemento__elemento`, modificador junto a base, una clase por selector, estados con pseudoclase/ARIA.
- [ ] Tokens con el mismo nombre que Figma; componentes solo con semánticos; `#` y `px` solo en Settings y bordes de 1 px.
- [ ] Cada componente: variantes + hover, foco visible, desactivado, error; objetivo táctil ≥ 44 px; no se coloca solo.
- [ ] `componentes.html` con todo en claro y oscuro.
- [ ] Mobile first, breakpoints en `rem` (variables Sass + `from()`), ≥ 1 container query.
- [ ] Modo oscuro completo, contraste 4,5:1 (texto) y 3:1 (controles/foco), ajustado en ambos modos.
- [ ] Transiciones 150–300 ms, `prefers-reduced-motion` respetado, `@media print` para justificantes.
- [ ] Prueba: cambiar un primitivo, modo oscuro, letra al 200 %, tabulador en el happy path.
- [ ] `README.md` con URL de Pages, `ORBITA3.md`, `CHANGELOG.md` con usos de IA, app abierta en ventana privada.
