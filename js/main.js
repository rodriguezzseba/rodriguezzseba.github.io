// Podio Studio · main.js
// Cambiá este correo por el de la marca.
var CORREO = "somospodiostudio@gmail.com";

var botones = document.querySelectorAll(".filtros__boton");
var grupos = document.querySelectorAll(".grupo");
var enlaces = document.querySelectorAll(".tarjeta__enlace");
var visor = document.querySelector(".visor");
var escenario = document.querySelector(".visor__escenario");
var leyenda = document.querySelector(".visor__leyenda");
var botonCerrar = document.querySelector(".visor__cerrar");
var visibles = [];
var actual = 0;
var ultimoEnfoque = null;

/* ----- Filtros: el botón activo se marca con la clase "activo" ----- */
function filtrar(categoria) {
  botones.forEach(function (boton) {
    boton.classList.toggle("activo", boton.dataset.categoria === categoria);
  });
  grupos.forEach(function (grupo) {
    var coincide = categoria === "todo" || grupo.dataset.categoria === categoria;
    grupo.classList.toggle("oculto", !coincide);
  });
}
botones.forEach(function (boton) {
  boton.addEventListener("click", function () {
    filtrar(boton.dataset.categoria);
  });
});

/* ----- Visor: abre la pieza, navega con flechas y se cierra con Esc ----- */
function listarVisibles() {
  visibles = [];
  enlaces.forEach(function (enlace) {
    if (!enlace.closest(".grupo").classList.contains("oculto")) {
      visibles.push(enlace);
    }
  });
}

function mostrar() {
  var enlace = visibles[actual];
  var archivo = enlace.getAttribute("href");
  var titulo = enlace.querySelector(".tarjeta__titulo").textContent;
  var categoria = enlace.querySelector(".tarjeta__categoria").textContent;
  if (enlace.dataset.tipo === "video") {
    escenario.innerHTML = '<video src="' + archivo + '" controls autoplay loop playsinline></video>';
  } else {
    escenario.innerHTML = '<img src="' + archivo + '" alt="' + titulo + '">';
  }
  leyenda.textContent = titulo + " · " + categoria;
}

function abrir(enlace) {
  listarVisibles();
  actual = visibles.indexOf(enlace);
  ultimoEnfoque = enlace;
  mostrar();
  visor.hidden = false;
  document.body.style.overflow = "hidden";
  botonCerrar.focus();
}

function cerrar() {
  visor.hidden = true;
  escenario.innerHTML = "";
  document.body.style.overflow = "";
  if (ultimoEnfoque) { ultimoEnfoque.focus(); }
}

function mover(paso) {
  actual = (actual + paso + visibles.length) % visibles.length;
  mostrar();
}

enlaces.forEach(function (enlace) {
  enlace.addEventListener("click", function (evento) {
    evento.preventDefault(); // sin JavaScript, el enlace abre el archivo
    abrir(enlace);
  });
  var video = enlace.querySelector("video");
  // Vista previa solo en dispositivos con mouse (en el celular no se reproduce al tocar)
  if (video && window.matchMedia("(hover: hover)").matches) {
    enlace.addEventListener("mouseenter", function () {
      video.play().catch(function () {}); // si el mouse sale antes de arrancar, se ignora el aviso
    });
    enlace.addEventListener("mouseleave", function () {
      video.pause();
      video.load(); // reinicia el video y vuelve a mostrar la miniatura (poster)
    });
  }
});

document.querySelector(".visor__flecha--atras").addEventListener("click", function () { mover(-1); });
document.querySelector(".visor__flecha--adelante").addEventListener("click", function () { mover(1); });
botonCerrar.addEventListener("click", cerrar);
visor.addEventListener("click", function (evento) {
  if (evento.target === visor) { cerrar(); }
});
document.addEventListener("keydown", function (evento) {
  if (visor.hidden) { return; }
  if (evento.key === "Escape") { cerrar(); }
  if (evento.key === "ArrowLeft") { mover(-1); }
  if (evento.key === "ArrowRight") { mover(1); }
});

/* ----- Portada: el video de fondo queda quieto si se prefiere menos movimiento ----- */
if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.querySelector(".portada__fondo").pause();
}

/* ----- Menú: marca la sección visible ----- */
var enlacesMenu = document.querySelectorAll(".menu__enlace");
function marcarMenu() {
  var posicion = window.scrollY + window.innerHeight * 0.45;
  enlacesMenu.forEach(function (enlace) {
    var seccion = document.querySelector(enlace.getAttribute("href"));
    var dentro = posicion >= seccion.offsetTop && posicion < seccion.offsetTop + seccion.offsetHeight;
    enlace.classList.toggle("activo", dentro);
  });
}
window.addEventListener("scroll", marcarMenu);
marcarMenu();

/* ----- Formulario: valida y abre el correo con el mensaje armado ----- */
var formulario = document.querySelector(".formulario");
var estado = document.querySelector(".formulario__estado");
formulario.addEventListener("submit", function (evento) {
  evento.preventDefault();
  var nombre = formulario.nombre.value.trim();
  var correo = formulario.correo.value.trim();
  var mensaje = formulario.mensaje.value.trim();
  if (nombre === "" || mensaje === "" || correo.indexOf("@") === -1) {
    estado.textContent = "Completá tu nombre, un email válido y el proyecto.";
    estado.classList.add("error");
    return;
  }
  estado.classList.remove("error");
  estado.textContent = "Abriendo tu programa de correo…";
  var asunto = encodeURIComponent("Consulta de " + nombre);
  var cuerpo = encodeURIComponent(mensaje + "\n\n" + nombre + " — " + correo);
  window.location.href = "mailto:" + CORREO + "?subject=" + asunto + "&body=" + cuerpo;
});