// ====== Configuración ======
var API_BASE = "https://portfolio-api-three-black.vercel.app/api/v1";
var ITSON_ID = "270691"; // Cambia este valor si tu ID de ITSON es otro

// Proyecto que no está en la API; bórralo si ya lo registraste allá.
var PROYECTOS_LOCALES = [
  {
    title: "Proyecto Final",
    description: "Proyecto final de quinto semestre de la universidad.",
    technologies: ["HTML", "CSS", "JavaScript"],
    repository: "https://luis270691.github.io/00000270691_Proyecto-Final/",
    images: []
  }
];

var lista = document.getElementById("lista");
var conteo = document.getElementById("conteo");

// ====== Utilidades ======
function el(tag, clase, texto) {
  var e = document.createElement(tag);
  if (clase) e.className = clase;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

function urlSegura(valor) {
  try {
    var u = new URL(valor);
    return (u.protocol === "https:" || u.protocol === "http:") ? u.href : null;
  } catch (e) { return null; }
}

// ====== Tarjeta de proyecto ======
function crearTarjeta(p) {
  var titulo = p.title || "Sin título";
  var card = el("article", "proyecto");

  var media = el("div", "media");
  var imagen = Array.isArray(p.images) ? urlSegura(p.images[0]) : null;
  var inicial = el("span", "inicial", titulo.charAt(0).toUpperCase());
  inicial.setAttribute("aria-hidden", "true");
  if (imagen) {
    var img = el("img");
    img.src = imagen;
    img.alt = "Captura de " + titulo;
    img.loading = "lazy";
    img.onerror = function () { media.replaceChildren(inicial); };
    media.appendChild(img);
  } else {
    media.appendChild(inicial);
  }
  card.appendChild(media);

  var cuerpo = el("div", "cuerpo");
  cuerpo.appendChild(el("h3", null, titulo));
  if (p.description) cuerpo.appendChild(el("p", null, p.description));

  if (Array.isArray(p.technologies) && p.technologies.length) {
    var tags = el("ul", "tags");
    tags.setAttribute("aria-label", "Tecnologías");
    p.technologies.forEach(function (t) { tags.appendChild(el("li", null, t)); });
    cuerpo.appendChild(tags);
  }

  var repo = urlSegura(p.repository);
  if (repo) {
    var enlaces = el("div", "enlaces");
    var a = el("a", null, repo.indexOf("github.com") > -1 ? "Ver repositorio" : "Ver proyecto");
    a.href = repo;
    a.target = "_blank";
    a.rel = "noopener";
    enlaces.appendChild(a);
    cuerpo.appendChild(enlaces);
  }

  card.appendChild(cuerpo);
  return card;
}

// ====== Estados ======
function mostrarCargando() {
  lista.setAttribute("aria-busy", "true");
  lista.replaceChildren(el("div", "esqueleto"), el("div", "esqueleto"), el("div", "esqueleto"));
  conteo.textContent = "Cargando proyectos…";
}

function mostrarMensaje(titulo, detalle, reintentar) {
  var caja = el("div", "estado");
  caja.setAttribute("role", "status");
  caja.appendChild(el("strong", null, titulo));
  caja.appendChild(el("p", null, detalle));
  if (reintentar) {
    var b = el("button", null, "Reintentar");
    b.type = "button";
    b.addEventListener("click", cargarProyectos);
    caja.appendChild(b);
  }
  lista.replaceChildren(caja);
  lista.setAttribute("aria-busy", "false");
  conteo.textContent = "";
}

function mostrarProyectos(proyectos) {
  lista.replaceChildren.apply(lista, proyectos.map(crearTarjeta));
  lista.setAttribute("aria-busy", "false");
  conteo.textContent = proyectos.length + (proyectos.length === 1 ? " proyecto" : " proyectos");
}

// ====== Llamada a la API: GET /publicProjects/:itsonId ======
async function obtenerProyectosPublicos(itsonId) {
  var res = await fetch(API_BASE + "/publicProjects/" + encodeURIComponent(itsonId));
  if (!res.ok) throw new Error("La API respondió con el código " + res.status);
  var data = await res.json();
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.projects)) return data.projects;
  return [];
}

async function cargarProyectos() {
  mostrarCargando();
  try {
    var deApi = await obtenerProyectosPublicos(ITSON_ID);
    var todos = deApi.concat(PROYECTOS_LOCALES);
    if (!todos.length) {
      mostrarMensaje("Aún no hay proyectos", "No se encontraron proyectos públicos para el ID " + ITSON_ID + ".", false);
      return;
    }
    mostrarProyectos(todos);
  } catch (err) {
    console.error(err);
    if (PROYECTOS_LOCALES.length) {
      mostrarProyectos(PROYECTOS_LOCALES);
      conteo.textContent += " (no se pudieron cargar los de la API)";
    } else {
      mostrarMensaje("No se pudieron cargar los proyectos", "Revisa tu conexión e inténtalo de nuevo.", true);
    }
  }
}

// ====== Tema claro / oscuro ======
var root = document.documentElement;
var botonTema = document.getElementById("tema");
var preferenciaOscura = window.matchMedia("(prefers-color-scheme: dark)");

function temaActual() {
  return root.getAttribute("data-theme") || (preferenciaOscura.matches ? "dark" : "light");
}
function aplicarTema(tema) {
  root.setAttribute("data-theme", tema);
  botonTema.textContent = tema === "dark" ? "Modo claro" : "Modo oscuro";
  botonTema.setAttribute("aria-pressed", String(tema === "dark"));
}
botonTema.addEventListener("click", function () {
  aplicarTema(temaActual() === "dark" ? "light" : "dark");
});
aplicarTema(temaActual());

// ====== Inicio ======
document.getElementById("anio").textContent = new Date().getFullYear();
cargarProyectos();
