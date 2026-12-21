"use strict";

/* ============================================================
   Portafolio — JS vainilla
   ui-patterns: header auto-hide, cards clicables, validación
   inline, estados de carga/error/vacío.
   agent-ui-design: chat con roles diferenciados, streaming
   con cursor, botón Detener, tarjetas de acción y errores.
   ============================================================ */

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const movimientoReducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Año en el footer ---------- */
$("#year").textContent = new Date().getFullYear();

/* ---------- Marquee: duplicar contenido para loop sin salto ---------- */
const marqueeTrack = $("#marqueeTrack");
marqueeTrack.innerHTML += marqueeTrack.innerHTML;

/* ---------- Tema claro/oscuro (persistido, respeta el sistema) ---------- */
const root = document.documentElement;
const themeToggle = $("#themeToggle");

function aplicarTema(tema) {
  root.dataset.theme = tema;
  themeToggle.setAttribute(
    "aria-label",
    tema === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"
  );
  try {
    localStorage.setItem("portfolio-tema", tema);
  } catch (_) {
    /* localStorage no disponible: se ignora */
  }
}

(function iniciarTema() {
  let guardado = null;
  try {
    guardado = localStorage.getItem("portfolio-tema");
  } catch (_) {}
  const sistema = window.matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
  aplicarTema(guardado === "light" || guardado === "dark" ? guardado : sistema);
})();

themeToggle.addEventListener("click", () => {
  aplicarTema(root.dataset.theme === "dark" ? "light" : "dark");
});

/* ---------- Header: ocultar al bajar, mostrar al subir ---------- */
const siteHeader = $("#siteHeader");
const navMenu = $("#navMenu");
const navToggle = $("#navToggle");
const modalEl = $("#projectModal");
let ultimaPosicionY = window.scrollY;

window.addEventListener(
  "scroll",
  () => {
    const y = window.scrollY;
    const menuAbierto = navMenu.classList.contains("is-open");
    const modalAbierto = modalEl && !modalEl.hidden;
    if (menuAbierto || modalAbierto) {
      siteHeader.classList.remove("is-hidden");
    } else if (y > 240 && y > ultimaPosicionY + 4) {
      siteHeader.classList.add("is-hidden");
    } else if (y < ultimaPosicionY - 4) {
      siteHeader.classList.remove("is-hidden");
    }
    ultimaPosicionY = y;
  },
  { passive: true }
);

/* ---------- Menú móvil ---------- */
navToggle.addEventListener("click", () => {
  const abierto = navMenu.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(abierto));
  navToggle.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
  if (abierto) siteHeader.classList.remove("is-hidden");
});

$$(".nav-link").forEach((link) =>
  link.addEventListener("click", () => {
    navMenu.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  })
);

/* ---------- Sección activa en la navegación ---------- */
const secciones = ["inicio", "proyectos", "asistente", "sobre-mi", "habilidades", "contacto"]
  .map((id) => document.getElementById(id))
  .filter(Boolean);

const navObserver = new IntersectionObserver(
  (entradas) => {
    entradas.forEach((entrada) => {
      if (!entrada.isIntersecting) return;
      $$(".nav-link").forEach((link) =>
        link.classList.toggle(
          "is-active",
          link.getAttribute("href") === `#${entrada.target.id}`
        )
      );
    });
  },
  { rootMargin: "-40% 0px -55% 0px" }
);
secciones.forEach((seccion) => navObserver.observe(seccion));

/* ---------- Animación al entrar (IntersectionObserver, staggered en CSS) ---------- */
const revealObserver = new IntersectionObserver(
  (entradas) => {
    entradas.forEach((entrada) => {
      if (entrada.isIntersecting) {
        entrada.target.classList.add("is-visible");
        revealObserver.unobserve(entrada.target);
      }
    });
  },
  { threshold: 0.12 }
);
$$(".reveal").forEach((el) => revealObserver.observe(el));

/* ---------- Filtros de proyectos ---------- */
const chips = $$("[data-filter]");
const tarjetas = $$(".project-card");
const emptyState = $("#emptyState");

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    chips.forEach((c) => {
      c.classList.toggle("is-active", c === chip);
      c.setAttribute("aria-pressed", String(c === chip));
    });

    const filtro = chip.dataset.filter;
    let visibles = 0;
    tarjetas.forEach((tarjeta) => {
      const mostrar = filtro === "todos" || tarjeta.dataset.category === filtro;
      tarjeta.classList.toggle("is-hidden", !mostrar);
      tarjeta.classList.toggle("is-visible", mostrar);
      if (mostrar) visibles += 1;
    });
    emptyState.hidden = visibles > 0;
  });
});

/* ---------- Modal de proyecto (focus-trap + Escape + retorno de foco) ---------- */
const PROJECT_DETAILS = {
  yanwagyu: {
    num: "01",
    thumbClass: "thumb-1",
    titulo: "Yan Wagyu",
    desc: "Diseño y desarrollo integral de una plataforma comercial en WordPress. Maquetación responsive optimizada para la conversión y los canales de contacto, con ciclo completo: del relevamiento al despliegue.",
    tags: ["WordPress", "Responsive", "Conversión"],
    url: "https://yanwagyu.com/",
    urlLabel: "Ver sitio ↗",
    external: true,
  },
  hogar: {
    num: "02",
    thumbClass: "thumb-3",
    titulo: "Hogar Matías Romero",
    desc: "Desarrollo web en WordPress para una organización sin fines de lucro. Foco en usabilidad, accesibilidad y velocidad de carga.",
    tags: ["WordPress", "Accesibilidad", "Usabilidad"],
    url: "https://hogarmatiasromero.org.mx/",
    urlLabel: "Ver sitio ↗",
    external: true,
  },
  portfolio: {
    num: "03",
    thumbClass: "thumb-6",
    titulo: "Portfolio personal",
    desc: "Este mismo sitio. HTML, CSS y JavaScript puros, sin dependencias: grilla de 12 columnas, tokens de diseño en dos niveles, modo oscuro/claro Retro '82, asistente de chat local y formulario accesible.",
    tags: ["HTML", "CSS", "JavaScript"],
    url: "#inicio",
    urlLabel: "Volver arriba ↑",
    external: false,
  },
};

const modalTitle = $("#modalTitle");
const modalDesc = $("#modalDesc");
const modalTags = $("#modalTags");
const modalThumb = $("#modalThumb");
const modalNum = $("#modalNum");
const modalClose = $("#modalClose");
const modalBack = $("#modalBack");
const modalLink = $("#modalLink");

let ultimoElementoConFoco = null;

function elementosEnfoquables() {
  return $$('button, a[href], input, textarea, [tabindex]:not([tabindex="-1"])', modalEl).filter(
    (el) => !el.disabled && el.offsetParent !== null
  );
}

function abrirModal(idProyecto, origen) {
  const detalle = PROJECT_DETAILS[idProyecto];
  if (!detalle) return;

  ultimoElementoConFoco = origen;
  modalTitle.textContent = detalle.titulo;
  modalDesc.textContent = detalle.desc;
  modalNum.textContent = detalle.num;
  modalThumb.className = `project-thumb modal-thumb ${detalle.thumbClass}`;
  modalTags.innerHTML = detalle.tags.map((tag) => `<li>${tag}</li>`).join("");
  modalLink.href = detalle.url;
  modalLink.textContent = detalle.urlLabel;
  if (detalle.external) {
    modalLink.target = "_blank";
    modalLink.rel = "noopener noreferrer";
  } else {
    modalLink.removeAttribute("target");
    modalLink.removeAttribute("rel");
  }

  modalEl.hidden = false;
  document.body.style.overflow = "hidden";
  modalClose.focus();
}

function cerrarModal() {
  modalEl.hidden = true;
  document.body.style.overflow = "";
  if (ultimoElementoConFoco) ultimoElementoConFoco.focus();
}

tarjetas.forEach((tarjeta) => {
  tarjeta.addEventListener("click", () => abrirModal(tarjeta.dataset.project, tarjeta));
  tarjeta.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter" || evento.key === " ") {
      evento.preventDefault();
      abrirModal(tarjeta.dataset.project, tarjeta);
    }
  });
});

modalClose.addEventListener("click", cerrarModal);
modalBack.addEventListener("click", cerrarModal);
modalLink.addEventListener("click", cerrarModal);
modalEl.addEventListener("click", (evento) => {
  if (evento.target === modalEl) cerrarModal();
});

document.addEventListener("keydown", (evento) => {
  if (modalEl.hidden) return;
  if (evento.key === "Escape") {
    cerrarModal();
    return;
  }
  if (evento.key !== "Tab") return;

  const enfocables = elementosEnfoquables();
  if (enfocables.length === 0) return;
  const primero = enfocables[0];
  const ultimo = enfocables[enfocables.length - 1];

  if (evento.shiftKey && document.activeElement === primero) {
    evento.preventDefault();
    ultimo.focus();
  } else if (!evento.shiftKey && document.activeElement === ultimo) {
    evento.preventDefault();
    primero.focus();
  }
});

/* ============================================================
   ASISTENTE LOCAL (agent-ui-design)
   Roles diferenciados, streaming palabra por palabra con
   cursor, botón Detener, tarjetas de acción (tool cards),
   estado de error con mensaje claro y reintento por sugerencias.
   Todo corre en el navegador: no envía nada a un servidor.
   ============================================================ */
const chatMessages = $("#chatMessages");
const chatForm = $("#chatForm");
const chatInput = $("#chatInput");
const chatSend = $("#chatSend");
const chatStop = $("#chatStop");
const chatStatus = $("#chatStatus");
const chatError = $("#chatError");
const sugerencias = $$("[data-question]");

let streamTimer = null;
let estaEscribiendo = false;

function desplazarAlFinal() {
  chatMessages.scrollTo({
    top: chatMessages.scrollHeight,
    behavior: movimientoReducido ? "auto" : "smooth",
  });
}

function crearMensaje(rol, texto) {
  const contenedor = document.createElement("div");
  contenedor.className = `msg msg-${rol}`;

  if (rol === "assistant") {
    const avatar = document.createElement("span");
    avatar.className = "msg-avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = "AA";
    contenedor.appendChild(avatar);
  }

  const burbuja = document.createElement("div");
  burbuja.className = "msg-bubble";
  const parrafo = document.createElement("p");
  parrafo.className = "msg-text";
  parrafo.textContent = texto;
  burbuja.appendChild(parrafo);
  contenedor.appendChild(burbuja);
  chatMessages.appendChild(contenedor);
  desplazarAlFinal();
  return { contenedor, burbuja, parrafo };
}

function agregarTarjetaAccion(burbuja, acciones) {
  if (!acciones || acciones.length === 0) return;
  const tarjeta = document.createElement("div");
  tarjeta.className = "tool-card";
  tarjeta.setAttribute("aria-label", "Acciones disponibles");

  const etiqueta = document.createElement("span");
  etiqueta.className = "tool-label";
  etiqueta.textContent = "Acción";
  tarjeta.appendChild(etiqueta);

  const fila = document.createElement("div");
  fila.className = "tool-actions";
  acciones.forEach((accion) => {
    const enlace = document.createElement("a");
    enlace.className = "btn btn-ghost btn-sm";
    enlace.href = accion.href;
    enlace.textContent = accion.label;
    fila.appendChild(enlace);
  });
  tarjeta.appendChild(fila);
  burbuja.appendChild(tarjeta);
}

/* Base de respuestas: busca palabras clave en la pregunta (sin acentos) */
function normalizar(texto) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function buscarRespuesta(pregunta) {
  const t = normalizar(pregunta);

  if (/proyect|portafolio|trabajo/.test(t)) {
    return {
      texto:
        "Sus proyectos reales en WordPress son:\n" +
        "• Yan Wagyu (yanwagyu.com) — sitio comercial, responsive y optimizado para conversión.\n" +
        "• Hogar Matías Romero (hogarmatiasromero.org.mx) — web institucional sin fines de lucro, con foco en accesibilidad y velocidad.\n" +
        "Y este portafolio, hecho a medida en HTML/CSS/JS.\n" +
        "Tocá una tarjeta en la sección Proyectos para ver el detalle y el link a cada sitio.",
      acciones: [{ label: "Ver proyectos", href: "#proyectos" }],
    };
  }
  if (/habilid|stack|tecnolog|wordpress|html|css|javascript|\bjs\b|sabes|conoces/.test(t)) {
    return {
      texto:
        "Ariel trabaja principalmente con:\n" +
        "• WordPress — sitios completos, del relevamiento al despliegue.\n" +
        "• HTML5, CSS moderno (Grid, Flexbox, tokens) y JavaScript/Python básicos.\n" +
        "• Diseño UI/UX en Figma, con responsive mobile-first y accesibilidad WCAG.\n" +
        "También: Git/GitHub, Microsoft Office y formación en Análisis de Sistemas y Data Analytics.",
      acciones: [{ label: "Ver habilidades", href: "#habilidades" }],
    };
  }
  if (/servic|precio|costo|cuanto|contratar|ofrece|presupuesto/.test(t)) {
    return {
      texto:
        "Los servicios son:\n" +
        "• Páginas web en WordPress o a medida (HTML/CSS): institucionales, comerciales y portafolios.\n" +
        "• Interfaces de usuario con componentes reutilizables.\n" +
        "• Mejora de sitios existentes (responsive, accesibilidad, diseño).\n" +
        "Para precios y tiempos, contale tu idea por el formulario de contacto.",
      acciones: [{ label: "Escribir mensaje", href: "#contacto" }],
    };
  }
  if (/contact|mail|correo|email|escrib|github|linkedin|redes|telefono|\bcv\b|curricul|descarg/.test(t)) {
    return {
      texto:
        "Podés contactarlo desde la sección Contacto: " +
        "mail a arielbarros313@gmail.com, teléfono +54 (260) 4293669, " +
        "GitHub y LinkedIn. También podés descargar su CV desde esta página. " +
        "Contale tu idea y te responde a la brevedad.",
      acciones: [{ label: "Ir a contacto", href: "#contacto" }],
    };
  }
  if (/sobre|quien|ariel|barros|desarrollador|presenta|vos/.test(t)) {
    return {
      texto:
        "Ariel Barros es Desarrollador Web Junior: desde 2022 desarrolla sitios " +
        "en WordPress y a medida, con el ciclo completo del proyecto. Es estudiante " +
        "de Ingeniería Informática en la UBA, con formación en Análisis de Sistemas " +
        "y Data Analytics, y busca aportar valor como Desarrollador Web Junior o Trainee.",
      acciones: [{ label: "Conocer más", href: "#sobre-mi" }],
    };
  }
  if (/disponib|empezar|cuando/.test(t)) {
    return {
      texto:
        "Para confirmar disponibilidad para un proyecto nuevo, lo más rápido es " +
        "dejar un mensaje en el formulario de contacto con tu idea y los plazos.",
      acciones: [{ label: "Consultar disponibilidad", href: "#contacto" }],
    };
  }
  if (/gracias/.test(t)) {
    return {
      texto: "¡De nada! Si querés seguir, te invito a ver los proyectos o a escribir por el formulario.",
      acciones: [{ label: "Ver proyectos", href: "#proyectos" }],
    };
  }
  if (/^(hola|buenas|hey|que tal)\b/.test(t) || /hola/.test(t)) {
    return {
      texto:
        "¡Hola! Puedo contarte sobre los proyectos, las habilidades, los servicios " +
        "o cómo contactar a Ariel. Probá con una de las preguntas sugeridas.",
      acciones: [{ label: "Ver proyectos", href: "#proyectos" }],
    };
  }
  return {
    texto:
      "Mmm, en esta demo local no tengo una respuesta para eso todavía. " +
      "Probá preguntar por proyectos, habilidades, servicios o contacto.\n" +
      "¿Seguimos por ahí o le escribís directamente a Ariel?",
    acciones: [{ label: "Ir a contacto", href: "#contacto" }],
  };
}

function setEstadoChat(escribiendo) {
  estaEscribiendo = escribiendo;
  chatStop.hidden = !escribiendo;
  chatSend.disabled = escribiendo;
  chatInput.disabled = escribiendo;
  sugerencias.forEach((sugerencia) => {
    sugerencia.disabled = escribiendo;
  });
  chatStatus.textContent = escribiendo ? "Escribiendo…" : "En línea";
}

function finalizarStream(parrafo, cursor, burbuja, acciones) {
  if (cursor) cursor.remove();
  if (streamTimer) {
    clearInterval(streamTimer);
    streamTimer = null;
  }
  agregarTarjetaAccion(burbuja, acciones);
  setEstadoChat(false);
  desplazarAlFinal();
}

function responderAsistente(respuesta) {
  const { burbuja, parrafo } = crearMensaje("assistant", "");
  setEstadoChat(true);

  if (movimientoReducido) {
    parrafo.textContent = respuesta.texto;
    finalizarStream(parrafo, null, burbuja, respuesta.acciones);
    return;
  }

  const cursor = document.createElement("span");
  cursor.className = "stream-cursor";
  cursor.setAttribute("aria-hidden", "true");
  burbuja.querySelector(".msg-text").after(cursor);

  const palabras = respuesta.texto.split(/(\s+)/);
  let indice = 0;
  streamTimer = setInterval(() => {
    if (indice >= palabras.length) {
      finalizarStream(parrafo, cursor, burbuja, respuesta.acciones);
      return;
    }
    parrafo.textContent += palabras[indice];
    indice += 1;
    desplazarAlFinal();
  }, 45);
}

chatStop.addEventListener("click", () => {
  if (!estaEscribiendo) return;
  const burbuja = chatMessages.querySelector(".msg-assistant:last-of-type .msg-bubble");
  const parrafo = burbuja?.querySelector(".msg-text");
  const cursor = burbuja?.querySelector(".stream-cursor");
  if (parrafo) parrafo.textContent += "…";
  finalizarStream(parrafo, cursor, burbuja, []);
  chatInput.focus();
});

function enviarPregunta(texto) {
  const limpio = texto.trim();
  if (estaEscribiendo) return;
  if (!limpio) {
    chatError.hidden = false;
    chatInput.focus();
    return;
  }
  chatError.hidden = true;
  crearMensaje("user", limpio);
  responderAsistente(buscarRespuesta(limpio));
}

chatForm.addEventListener("submit", (evento) => {
  evento.preventDefault();
  enviarPregunta(chatInput.value);
  chatInput.value = "";
});

chatInput.addEventListener("keydown", (evento) => {
  if (evento.key === "Enter" && !evento.shiftKey) {
    evento.preventDefault();
    enviarPregunta(chatInput.value);
    chatInput.value = "";
  }
});

chatInput.addEventListener("input", () => {
  if (chatInput.value.trim()) chatError.hidden = true;
});

sugerencias.forEach((sugerencia) => {
  sugerencia.addEventListener("click", () => enviarPregunta(sugerencia.dataset.question));
});

/* ---------- Formulario de contacto: validación inline + estado de carga ---------- */
const formulario = $("#contactForm");
const estadoFormulario = $("#formStatus");
const botonSubmit = $("#contactSubmit");
const textoOriginalBoton = botonSubmit.textContent;

const reglas = {
  name: {
    validar: (valor) => valor.trim().length >= 2,
    mensaje: "Escribí tu nombre (mínimo 2 caracteres).",
  },
  email: {
    validar: (valor) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor.trim()),
    mensaje: "Escribí un correo electrónico válido.",
  },
  message: {
    validar: (valor) => valor.trim().length >= 10,
    mensaje: "Contame un poco más (mínimo 10 caracteres).",
  },
};

function validarCampo(input) {
  const campo = input.closest(".field");
  const error = campo.querySelector(".field-error");
  const esValido = reglas[input.name].validar(input.value);
  campo.classList.toggle("is-invalid", !esValido);
  input.setAttribute("aria-invalid", String(!esValido));
  error.textContent = esValido ? "" : reglas[input.name].mensaje;
  return esValido;
}

$$(".field input, .field textarea", formulario).forEach((input) => {
  input.addEventListener("blur", () => validarCampo(input));
  input.addEventListener("input", () => {
    if (input.closest(".field").classList.contains("is-invalid")) validarCampo(input);
  });
});

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const campos = $$(".field input, .field textarea", formulario);
  const resultados = campos.map(validarCampo);

  if (resultados.includes(false)) {
    estadoFormulario.textContent = "Revisá los campos marcados e intentá de nuevo.";
    estadoFormulario.classList.remove("is-success");
    campos[resultados.indexOf(false)].focus();
    return;
  }

  /* Estado de carga mientras "envía" (demo sin backend) */
  botonSubmit.disabled = true;
  botonSubmit.textContent = "Enviando…";
  estadoFormulario.textContent = "";

  setTimeout(() => {
    botonSubmit.disabled = false;
    botonSubmit.textContent = textoOriginalBoton;
    estadoFormulario.textContent = "¡Gracias! Tu mensaje quedó listo. Te respondo a la brevedad.";
    estadoFormulario.classList.add("is-success");
    formulario.reset();
    campos.forEach((campo) => campo.closest(".field").classList.remove("is-invalid"));
  }, 900);
});
