var API_BASE = "https://portfolio-api-three-black.vercel.app/api/v1";
var ITSON_ID = "270601";

document.getElementById("anio").textContent = new Date().getFullYear();

var root = document.documentElement;
document.getElementById("tema").addEventListener("click", function () {
  var actual = root.getAttribute("data-theme") ||
    (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  root.setAttribute("data-theme", actual === "dark" ? "light" : "dark");
});

var aviso = document.getElementById("aviso");
var sesion = document.getElementById("sesion");
var misProyectos = document.getElementById("mis-proyectos");

function mensaje(texto) { aviso.textContent = texto; }

function leerSesion() {
  try { return JSON.parse(sessionStorage.getItem("sesion")); } catch (e) { return null; }
}
function guardarSesion(token, usuario) {
  sessionStorage.setItem("sesion", JSON.stringify({ token: token, nombre: usuario && usuario.name }));
  pintarSesion();
}
function pintarSesion() {
  var s = leerSesion();
  sesion.textContent = s ? "Sesión iniciada como " + (s.nombre || "usuario") + "." : "Sin sesión iniciada.";
}

async function pedir(ruta, opciones) {
  var res = await fetch(API_BASE + ruta, opciones);
  var datos = null;
  try { datos = await res.json(); } catch (e) {}
  if (!res.ok) {
    var detalle = datos && datos.message ? datos.message : "código " + res.status;
    throw new Error(detalle);
  }
  return datos;
}

function datosDeFormulario(form) {
  var o = {};
  new FormData(form).forEach(function (v, k) { o[k] = String(v).trim(); });
  return o;
}

// 1. Registro
document.getElementById("form-registro").addEventListener("submit", async function (e) {
  e.preventDefault();
  mensaje("Registrando…");
  try {
    await pedir("/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datosDeFormulario(e.target))
    });
    mensaje("Registro completado. Ahora inicia sesión en el paso 2.");
  } catch (err) { mensaje("No se pudo registrar: " + err.message); }
});

// 2. Login (la API responde { token, userPublicData })
document.getElementById("form-login").addEventListener("submit", async function (e) {
  e.preventDefault();
  mensaje("Iniciando sesión…");
  try {
    var d = await pedir("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datosDeFormulario(e.target))
    });
    guardarSesion(d.token, d.userPublicData);
    mensaje("Sesión iniciada.");
  } catch (err) { mensaje("No se pudo iniciar sesión: " + err.message); }
});

// 3. Crear proyecto (el userId lo pone la API desde el token)
document.getElementById("form-proyecto").addEventListener("submit", async function (e) {
  e.preventDefault();
  var s = leerSesion();
  if (!s) { mensaje("Inicia sesión primero (paso 2)."); return; }
  var f = datosDeFormulario(e.target);
  var proyecto = {
    title: f.title,
    description: f.description,
    technologies: f.technologies.split(",").map(function (t) { return t.trim(); }).filter(Boolean),
    images: f.image ? [f.image] : []
  };
  if (f.repository) proyecto.repository = f.repository;
  mensaje("Publicando…");
  try {
    await pedir("/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json", "auth-token": s.token },
      body: JSON.stringify(proyecto)
    });
    mensaje("Proyecto publicado. Ya debe aparecer en el portafolio.");
    cargarMisProyectos();
  } catch (err) { mensaje("No se pudo publicar: " + err.message); }
});

// Lista lo que hay publicado con GET /publicProjects/:itsonId
async function cargarMisProyectos() {
  misProyectos.replaceChildren();
  try {
    var lista = await pedir("/publicProjects/" + ITSON_ID);
    if (!lista.length) { mensaje("Tu usuario existe, pero aún no tiene proyectos."); return; }
    lista.forEach(function (p) {
      var art = document.createElement("article");
      art.className = "tarjeta";
      var h = document.createElement("h3");
      h.textContent = p.title;
      var d = document.createElement("p");
      d.textContent = p.description;
      art.append(h, d);
      misProyectos.appendChild(art);
    });
  } catch (err) {
    if (/not found/i.test(err.message)) mensaje("Tu ITSON ID aún no está registrado: usa el paso 1.");
  }
}

pintarSesion();
cargarMisProyectos();
