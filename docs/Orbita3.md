# Órbita 3: maquetación de StatFit

## Enlaces

| Qué | Enlace |
|---|---|
| Aplicación publicada | [StatFit](https://oscargarciajaen.github.io/StatFit/) |
| Página de componentes | `componentes.html` (está en el repositorio) |
| Archivo de Figma (versión "Entrega Órbita 2") | [Figma](https://www.figma.com/design/RqiIGZY7iPJUw13sSzmsHh/interfaz-web-del-proyecto-oscar?node-id=0-1&p=f&t=RB6fbFdqcg0CXB4Y-0) |

## Decisiones

**Sass.** Uso parciales con `@use` y `@forward`, anidamiento con `&` para los nombres tipo BEM y dos mixins (`until` y `from`) para no repetir las media queries. Los archivos están ordenados por capas (settings, tools, generic, elements, objects, components) en `scss/main.scss`. No he necesitado funciones ni `@extend`.

**Del sistema al código.** Los tokens de Figma están en `scss/settings/_variables.scss` como variables CSS: los colores (`--color-primary`, `--color-surface`, `--color-on-surface`, `--color-background`, `--color-error`), los tamaños y pesos de letra y las alturas de línea. En el código no me hacían falta los primitivos, solo los semánticos. Me faltaban `--color-error` y `--color-actualizar` (el botón de actualizar), así que los añadí. También añadí tokens para valores que repetía en el código: espaciado (`--space-xs` a `--space-2xl`), radios (`--radius-sm`, `--radius-md`, `--radius-lg`), sombras (`--shadow-md`, `--shadow-lg`) y la transición (`--transition-base`).

**Componentes.** Están todos en `componentes.html`:

- Navegación y botón de tema.
- Botones de inicio.
- Tarjetas de crear rutina (con `:hover`).
- Calorías de inicio y calculadora de calorías (campo normal y campo con error).
- Registro de peso.
- Mostrar ejercicios y detalle de ejercicio (con estados visible/oculto, `:hover` y `:focus`).
- Rutinas creadas.
- Formulario (variantes contacto y registro, campos normal, casilla, en línea y área de texto, con `:focus`).
- Ayuda y mensajes (botones editar y borrar con `:hover`).

**Diseño adaptable.** Tengo dos breakpoints: 30rem (móvil pequeño, solo toca la cabecera) y 48rem (de móvil a tablet/PC, donde las columnas pasan a una sola). Están en `rem` para que respeten el tamaño de letra del usuario. La container query la usa la tarjeta de tipos de rutina: si la tarjeta es muy estrecha (menos de 10rem), la descripción se hace más pequeña.

**Modo oscuro.** Los colores usan `light-dark()` y el botón de tema pone `data-theme="oscuro"` en `<html>`. Al revisar las pantallas en oscuro ajusté el color de error (`#FF8A8A`, más claro que en modo claro) para que se vea bien sobre el fondo.

**Cambios respecto al Mockup.**

- **Rutinas:** He cambiado la presentacion de la rutina y de la rutina por crear haciendo que se vea solo 1 para mostrar información que no aporta nada. He utilizado unos efectos estilo neon para no cansar mucho la vista y que no se sienta tan repetitivo.
- **Inicio:** He quitado uno de los botones dejando así el botón de registro por solicitud del profesor y tambien he cambiado el apartado de rutinas para que muestre información.
- **Modo claro:** He cambiado la paleta de colores a una más apta para la visión de los consumidores.
- **Inicio sesión / Registrarse:** He cambiado la presentación a algo más estético sin salirme de mi marca.
- **Cambios de cliente:** He añadido todos los componenntes solicitados por la asignatura de cliente.
## Uso de IA y pendientes

He usado la IA para hacer una revisión constante del proyecto, para el JavaScript y algo de ayuda en las media queries, para que todo funcione correctamente. 
