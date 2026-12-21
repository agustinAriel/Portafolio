# Portafolio — Ariel Barros (rediseño brutalista)

Web de portafolio en **HTML, CSS y JavaScript puros** (sin build ni dependencias).

## Dirección de diseño

Rediseño a partir de las skills `ui-design`, `ui-patterns`, `ui-ux-pro-max` y
`agent-ui-design`:

- **ui-ux-pro-max** recomendó el patrón *Portfolio Grid* (Hero → Proyectos →
  Sobre mí → Contacto) con estilo **brutalista**, paleta **Retro '82 de
  Omarchy**: en oscuro, navy `#05182e`, crema `#f6dcac`, acento naranja
  `#faa968` y teals `#3f8f8a/#134e5a`; en claro, papel crema `#fdf8ee` con
  naranja quemado `#c2410c`. Bordes visibles de 2px, esquinas rectas,
  tipografía **JetBrains Mono + IBM Plex Sans**, grilla visible de fondo y
  sombras duras desplazadas.
- **ui-design**: grilla de 12 columnas, base 8px, contenido máx. 1200px,
  headline del hero ≤7 palabras, un solo CTA primario por viewport, tokens en
  dos niveles (primitivos → semánticos) con tema claro/oscuro.
- **ui-patterns**: hero statement, header sticky que se oculta al bajar y
  reaparece al subir, cards 100% clicables con zoom en hover, formulario de
  una columna con labels arriba y validación inline + estado de carga,
  footer con CTA final (mega-footer).
- **agent-ui-design**: sección **Asistente**, un chat local demostrativo con
  mensajes diferenciados por rol (usuario/asistente/sistema), streaming
  palabra por palabra con cursor, botón **Detener**, tarjetas de acción,
  preguntas sugeridas y estado de error con reintento.

## Cómo abrirla

- Doble clic en `index.html`, o
- Servidor local: `python3 -m http.server 8000` dentro de esta carpeta y
  abrir <http://localhost:8000>
- Tip: probá el asistente en la página — preguntale *"¿Qué proyectos tenés?"*
  o *"¿Cómo te contacto?"* (Enter envía, Shift+Enter salto de línea).

## Archivos

| Archivo      | Qué contiene |
|--------------|--------------|
| `index.html` | Estructura semántica: header, hero con terminal, marquee, proyectos, asistente, sobre mí, habilidades, servicios, contacto, mega-footer y modal |
| `styles.css` | Tokens brutalistas claro/oscuro, grilla de 12 col, componentes (botones, cards, badges, chat, inputs) y responsive |
| `script.js`  | Tema, header auto-hide, menú móvil, filtros, modal accesible, validación de formulario y el asistente local por palabras clave |

## Personalizala

El contenido salió del CV (`Ariel-Barros-CV.pdf`, incluido en esta carpeta y
descargable desde los botones «Descargar CV»): proyectos reales en WordPress
(Yan Wagyu y Hogar Matías Romero, con link a cada sitio desde el modal),
experiencia desde 2022, formación en la UBA y datos de contacto reales.
Para sumar proyectos: tarjeta en `index.html` + entrada en
`PROJECT_DETAILS` en `script.js` (mismo `data-project`, con `url` al sitio).

Notas honestas de esta demo:

- El **asistente no es una IA**: responde localmente por palabras clave con el
  contenido de esta misma página. Nada sale de tu navegador.
- El **formulario no envía correos**: valida y muestra estados, pero para
  recibir mensajes reales hay que conectarlo a un servicio de formularios o a
  tu backend (el punto de conexión está comentado en `script.js`).
