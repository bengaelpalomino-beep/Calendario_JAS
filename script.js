/* ==================================================================
   EDITA AQUÍ TUS ACTIVIDADES (una línea por actividad)
   fecha: "2027-MM-DD" | hora: "HH:MM" (opcional)
   categoria: una de las claves de CATEGORIAS
   ================================================================== */
const CATEGORIAS = {
  trabajo:  { nombre: "Trabajo",  color: "#6366f1" },
  personal: { nombre: "Personal", color: "#ec4899" },
  salud:    { nombre: "Salud",    color: "#10b981" },
  estudio:  { nombre: "Estudio",  color: "#f59e0b" },
  evento:   { nombre: "Evento",   color: "#06b6d4" },
};

const ACTIVIDADES = [
  // Enero
  { fecha: "2027-01-01", titulo: "Año Nuevo", categoria: "evento", descripcion: "Descanso y celebración en familia." },
  { fecha: "2027-01-04", hora: "09:00", titulo: "Plan anual", categoria: "trabajo", descripcion: "Definir metas y prioridades del año." },
  { fecha: "2027-01-16", hora: "07:30", titulo: "Caminata", categoria: "salud", descripcion: "Ruta suave para empezar el año activo." },
  // Febrero
  { fecha: "2027-02-10", hora: "18:00", titulo: "Taller de productividad", categoria: "estudio", descripcion: "Técnicas para organizar el tiempo." },
  { fecha: "2027-02-14", hora: "20:00", titulo: "Cena de San Valentín", categoria: "personal", descripcion: "Reservar mesa con anticipación." },
  // Marzo
  { fecha: "2027-03-08", titulo: "Día de la Mujer", categoria: "evento", descripcion: "Actividad conmemorativa." },
  { fecha: "2027-03-22", hora: "08:30", titulo: "Chequeo médico", categoria: "salud", descripcion: "Control anual y análisis." },
  // Abril
  { fecha: "2027-04-07", hora: "10:00", titulo: "Revisión trimestral", categoria: "trabajo", descripcion: "Resultados del primer trimestre." },
  { fecha: "2027-04-23", titulo: "Día del Libro", categoria: "estudio", descripcion: "Elegir la próxima lectura." },
  // Mayo
  { fecha: "2027-05-01", titulo: "Día del Trabajo", categoria: "evento", descripcion: "Feriado." },
  { fecha: "2027-05-09", hora: "13:00", titulo: "Día de la Madre", categoria: "personal", descripcion: "Almuerzo familiar." },
  // Junio
  { fecha: "2027-06-05", hora: "09:00", titulo: "Jornada ambiental", categoria: "evento", descripcion: "Voluntariado de limpieza." },
  { fecha: "2027-06-20", hora: "13:00", titulo: "Día del Padre", categoria: "personal", descripcion: "Almuerzo y regalo." },
  // Julio
  { fecha: "2027-07-12", hora: "19:00", titulo: "Inicio de curso", categoria: "estudio", descripcion: "Primera clase del semestre." },
  { fecha: "2027-07-24", titulo: "Escapada de fin de semana", categoria: "personal", descripcion: "Preparar maleta y transporte." },
  // Agosto
  { fecha: "2027-08-06", hora: "16:00", titulo: "Control dental", categoria: "salud", descripcion: "Limpieza y revisión." },
  { fecha: "2027-08-21", hora: "19:30", titulo: "Reunión de amigos", categoria: "personal", descripcion: "Cada quien lleva algo." },
  // Septiembre
  { fecha: "2027-09-01", hora: "09:30", titulo: "Lanzamiento de proyecto", categoria: "trabajo", descripcion: "Reunión de arranque con el equipo." },
  { fecha: "2027-09-18", hora: "07:00", titulo: "Carrera 5K", categoria: "salud", descripcion: "Llevar agua y ropa ligera." },
  // Octubre
  { fecha: "2027-10-01", hora: "10:00", titulo: "Revisión trimestral", categoria: "trabajo", descripcion: "Ajustar objetivos del último trimestre." },
  { fecha: "2027-10-31", hora: "18:00", titulo: "Noche de disfraces", categoria: "evento", descripcion: "Fiesta temática." },
  // Noviembre
  { fecha: "2027-11-15", hora: "11:00", titulo: "Presupuesto 2028", categoria: "trabajo", descripcion: "Primer borrador." },
  { fecha: "2027-11-27", titulo: "Feria local", categoria: "evento", descripcion: "Visitar puestos artesanales." },
  // Diciembre
  { fecha: "2027-12-17", hora: "19:00", titulo: "Cierre del año", categoria: "trabajo", descripcion: "Celebración con el equipo." },
  { fecha: "2027-12-24", hora: "21:00", titulo: "Nochebuena", categoria: "personal", descripcion: "Cena familiar." },
  { fecha: "2027-12-31", hora: "22:00", titulo: "Fin de año", categoria: "evento", descripcion: "Despedir 2027." },
];

/* ========== Lógica ========== */
const MESES = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const SEMANA = ["dom","lun","mar","mié","jue","vie","sáb"];
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]));
const cat = a => CATEGORIAS[a.categoria] || { nombre: a.categoria || "Otro", color: "#8b8fa8" };
const plural = n => `${n} ${n === 1 ? "actividad" : "actividades"}`;

const principal = $("principal");
const overlay = $("overlay");
let actual = 0;
let ultimaTarjeta = null;

// Agrupa por mes (la fecha se separa a mano para evitar desfases de zona horaria)
const porMes = MESES.map(() => []);
ACTIVIDADES.forEach(a => {
  const [y, m, d] = String(a.fecha).split("-").map(Number);
  const f = new Date(y, m - 1, d);
  if (y === 2027 && f.getMonth() === m - 1 && f.getDate() === d) {
    porMes[m - 1].push({ ...a, dia: d, semana: SEMANA[f.getDay()] });
  } else {
    console.warn("Fecha no válida, actividad omitida:", a);
  }
});
porMes.forEach(l => l.sort((a, b) => a.dia - b.dia || (a.hora || "").localeCompare(b.hora || "")));

function crearTarjeta(lista, m) {
  const vacias = (new Date(2027, m, 1).getDay() + 6) % 7; // semana desde lunes
  const total = new Date(2027, m + 1, 0).getDate();
  let dias = [..."LMMJVSD"].map(l => `<i>${l}</i>`).join("") + "<span></span>".repeat(vacias);
  for (let d = 1; d <= total; d++) {
    const ev = lista.find(a => a.dia === d);
    dias += ev ? `<span class="ev" style="--c:${cat(ev).color}">${d}</span>` : `<span>${d}</span>`;
  }
  const tarjeta = document.createElement("button");
  tarjeta.type = "button";
  tarjeta.className = "mes";
  tarjeta.setAttribute("aria-label", `${MESES[m]}: ${plural(lista.length)}`);
  tarjeta.innerHTML = `<span class="cab"><b>${MESES[m]}</b><span class="cont">${plural(lista.length)}</span></span><span class="dias">${dias}</span>`;
  tarjeta.addEventListener("click", () => abrir(m, tarjeta));
  return tarjeta;
}

function pintar(m, direccion = 0) {
  actual = (m + 12) % 12;
  const lista = porMes[actual];
  $("titulo").textContent = `${MESES[actual]} 2027`;
  $("detalle").textContent = plural(lista.length);
  $("lista").style.setProperty("--dx", `${direccion * 40}px`);
  $("lista").innerHTML = lista.map((a, i) => `
    <li class="act" style="--c:${cat(a).color};animation-delay:${i * 60}ms">
      <div class="fecha"><b>${a.dia}</b>${a.semana}</div>
      <div>
        <h3>${esc(a.titulo)}</h3>
        <p>${a.hora ? esc(a.hora) + " h. " : ""}${esc(a.descripcion)}</p>
        <span class="etiqueta">${esc(cat(a).nombre)}</span>
      </div>
    </li>`).join("") || '<li class="vacio">No hay actividades este mes.</li>';
  $("lista").scrollTop = 0;
}

function alternar(abierto) {
  overlay.classList.toggle("is-open", abierto);
  document.body.classList.toggle("sin-scroll", abierto);
  principal.inert = abierto; // bloquea el fondo para teclado y lectores
}

function abrir(m, tarjeta) {
  ultimaTarjeta = tarjeta;
  pintar(m);
  alternar(true);
  $("cerrar").focus();
}

function cerrar() {
  alternar(false);
  ultimaTarjeta?.focus();
}

// Vista general
$("resumen").textContent = `${plural(porMes.flat().length)} en el año. Elige un mes para ver el detalle.`;
$("leyenda").innerHTML = Object.values(CATEGORIAS)
  .map(c => `<span style="--c:${c.color}">${esc(c.nombre)}</span>`).join("");
$("grid").append(...porMes.map(crearTarjeta));

// Eventos
$("cerrar").addEventListener("click", cerrar);
$("ant").addEventListener("click", () => pintar(actual - 1, -1));
$("sig").addEventListener("click", () => pintar(actual + 1, 1));
overlay.addEventListener("click", e => { if (e.target === overlay) cerrar(); });
document.addEventListener("keydown", e => {
  if (!overlay.classList.contains("is-open")) return;
  if (e.key === "Escape") cerrar();
  if (e.key === "ArrowLeft") pintar(actual - 1, -1);
  if (e.key === "ArrowRight") pintar(actual + 1, 1);
});
