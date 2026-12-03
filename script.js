var API_BASE = "https://portfolio-api-three-black.vercel.app/api/v1";
var ITSON_ID = "270601";

document.getElementById("anio").textContent = new Date().getFullYear();

var root = document.documentElement;
document.getElementById("tema").addEventListener("click", function () {
  var actual = root.getAttribute("data-theme") ||
    (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  root.setAttribute("data-theme", actual === "dark" ? "light" : "dark");
});

var estado = document.getElementById("estado");
var lista = document.getElementById("lista-proyectos");

function crearTarjeta(proyecto) {
  var tarjeta = document.createElement("article");
  tarjeta.className = "tarjeta";

  if (proyecto.images && proyecto.images.length > 0) {
    var img = document.createElement("img");
    img.src = proyecto.images[0];
    img.alt = proyecto.title;
    tarjeta.appendChild(img);
  }

  var h3 = document.createElement("h3");
  h3.textContent = proyecto.title;
  tarjeta.appendChild(h3);

  if (proyecto.description) {
    var p = document.createElement("p");
    p.textContent = proyecto.description;
    tarjeta.appendChild(p);
  }

  if (proyecto.technologies && proyecto.technologies.length > 0) {
    var ul = document.createElement("ul");
    ul.className = "chips";
    proyecto.technologies.forEach(function (t) {
      var li = document.createElement("li");
      li.textContent = t;
      ul.appendChild(li);
    });
    tarjeta.appendChild(ul);
  }

  if (proyecto.repository) {
    var a = document.createElement("a");
    a.className = "enlace";
    a.href = /^https?:\/\//i.test(proyecto.repository) ? proyecto.repository : "#";
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = "Ver repositorio →";
    tarjeta.appendChild(a);
  }

  return tarjeta;
}

async function cargarProyectos() {
  try {
    var respuesta = await fetch(API_BASE + "/publicProjects/" + ITSON_ID);
    if (respuesta.status === 404) {
      estado.textContent = "Este ITSON ID todavía no está registrado en la API.";
      return;
    }
    if (!respuesta.ok) throw new Error("Error " + respuesta.status);
    var proyectos = await respuesta.json();

    if (!Array.isArray(proyectos) || proyectos.length === 0) {
      estado.textContent = "Aún no hay proyectos públicos.";
      return;
    }

    estado.hidden = true;
    proyectos.forEach(function (p) {
      lista.appendChild(crearTarjeta(p));
    });
  } catch (error) {
    console.error(error);
    estado.textContent = "No se pudieron cargar los proyectos. Intenta más tarde.";
  }
}

if (lista && estado) {
  cargarProyectos();
}
