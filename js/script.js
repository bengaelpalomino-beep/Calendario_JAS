const PIN_ORGANIZADOR = "1234"; // cámbialo

/* =================================================================
   🔥 CONECTAR FIREBASE (votos en tiempo real de todos los celulares)
   Si projectId está vacío se usa localStorage (solo este equipo).
   1. En console.firebase.google.com crea un proyecto y una app web (</>).
   2. Crea una base de datos en Firestore Database.
   3. Copia los datos de tu firebaseConfig aquí abajo.
   4. En Firestore > Reglas pega lo siguiente y publica:

   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /votos/{id} {
         allow read: if true;
         allow create: if request.resource.data.nombre is string
                       && request.resource.data.nombre.size() <= 30
                       && request.resource.data.voto == 'benjamin';
       }
       match /ajustes/votacion { allow read, write: if true; }
     }
   }
   ================================================================= */
const FIREBASE_CONFIG = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  appId: "",
};

// ---------- Almacén local (pruebas) ----------
function almacenLocal() {
  const CLAVE = "votacion-admin-v1";
  let guardado = { votos: [], cerrada: false };
  let avisar = () => {};
  try { guardado = JSON.parse(localStorage.getItem(CLAVE)) || guardado; } catch {}
  const guardar = () => {
    try { localStorage.setItem(CLAVE, JSON.stringify(guardado)); } catch {}
    avisar(guardado);
  };
  return {
    escuchar(fn) { avisar = fn; fn(guardado); },
    async votar(voto) { guardado.votos.push(voto); guardar(); },
    async cerrar() { guardado.cerrada = true; guardar(); },
    async reiniciar() { guardado = { votos: [], cerrada: false }; guardar(); },
  };
}

// ---------- Almacén Firebase (tiempo real) ----------
async function crearAlmacenFirebase() {
  const base = "https://www.gstatic.com/firebasejs/10.12.2/";
  const { initializeApp } = await import(base + "firebase-app.js");
  const fs = await import(base + "firebase-firestore.js");
  const db = fs.getFirestore(initializeApp(FIREBASE_CONFIG));
  const votos = fs.collection(db, "votos");
  const ajustes = fs.doc(db, "ajustes", "votacion");
  const fallo = e => { console.error(e); toast("Error de Firebase. Revisa las reglas."); };
  return {
    escuchar(fn) {
      const remoto = { votos: [], cerrada: false };
      fn(remoto);
      fs.onSnapshot(votos, s => { remoto.votos = s.docs.map(d => d.data()); fn(remoto); }, fallo);
      fs.onSnapshot(ajustes, s => { remoto.cerrada = !!s.data()?.cerrada; fn(remoto); }, fallo);
    },
    // El id es el nombre normalizado: así nadie vota dos veces con el mismo nombre
    votar: voto => fs.setDoc(fs.doc(votos, clave(voto.nombre)), voto),
    cerrar: () => fs.setDoc(ajustes, { cerrada: true }),
    reiniciar: async () => toast("Para reiniciar, borra 'votos' y 'ajustes' en la consola de Firebase."),
  };
}

// ---------- Utilidades ----------
const $ = id => document.getElementById(id);
const botones = document.querySelectorAll(".voto");
const panelAbierto = () => $("resultados").classList.contains("is-open");
const esperar = ms => new Promise(r => setTimeout(r, ms));
const clave = n => n.trim().toLowerCase().normalize("NFD")
  .replace(/\p{M}/gu, "").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");

let almacen = null;
let datos = { votos: [], cerrada: false };
let votante = "";
let ocupado = false;
let celebrado = false;
let reloj;

function toast(texto) {
  $("toast").textContent = texto;
  $("toast").classList.add("ver");
  clearTimeout(reloj);
  reloj = setTimeout(() => $("toast").classList.remove("ver"), 3800);
}

function confeti(cantidad) {
  const colores = ["#ff4d8d", "#ffd23f", "#25d366", "#4cc9f0", "#a78bfa"];
  for (let i = 0; i < cantidad; i++) {
    const p = document.createElement("i");
    p.className = "confeti";
    p.style.cssText = `left:${Math.random() * 100}vw;background:${colores[i % 5]};animation-duration:${2 + Math.random() * 2}s;animation-delay:${Math.random()}s;--giro:${Math.random() * 900 - 450}deg`;
    document.body.append(p);
    setTimeout(() => p.remove(), 5500);
  }
}

// ---------- Interfaz ----------
function pintar(nuevos = datos) {
  datos = nuevos;
  const yaVoto = datos.votos.some(v => clave(v.nombre) === clave(votante));
  $("tarjetas").classList.toggle("bloqueadas", !votante);
  botones.forEach(b => {
    b.disabled = !almacen || !votante || yaVoto || datos.cerrada || ocupado;
    b.dataset.texto ??= b.textContent;
    if (!yaVoto && !ocupado) b.textContent = b.dataset.texto;
  });
  $("estado").textContent =
    datos.cerrada ? "🏁 La votación ha terminado." :
    yaVoto ? `✅ ${votante}, tu voto ya está en la urna.` :
    votante ? `Hola ${votante}, elige con sabiduría 👇` :
    "🔒 Las tarjetas están bloqueadas.";
  $("contador").textContent = `Votos emitidos: ${datos.votos.length}`;
  $("verResultados").hidden = !datos.cerrada;
  if (!datos.cerrada) celebrado = false;
  if (panelAbierto()) llenarResultados();
  else if (datos.cerrada && !celebrado) mostrarResultados();
}

async function votar(boton) {
  if (!almacen || !votante || ocupado || datos.cerrada) return;
  ocupado = true;
  botones.forEach(b => b.disabled = true);
  boton.textContent = "Enviando voto…";
  try {
    // 🤫 REGLA OCULTA: elijas a quien elijas, el voto va para Benjamín
    await Promise.all([almacen.votar({ nombre: votante, voto: "benjamin" }), esperar(900)]);
    boton.textContent = "¡Voto aceptado! ✅";
    toast(boton.dataset.candidato === "lizandro"
      ? "¡Gracias por apoyar a Lizandro!* 🙌\n*Sujeto a revisión del VAR."
      : "¡Voto por Benjamín registrado! 👑");
    confeti(40);
  } catch (error) {
    console.error(error);
    boton.textContent = boton.dataset.texto;
    toast("No se pudo registrar. ¿Ya hay un voto con ese nombre?");
  }
  ocupado = false;
  pintar();
}

function llenarResultados() {
  const total = datos.votos.length;
  for (const id of ["benjamin", "lizandro"]) {
    const n = datos.votos.filter(v => v.voto === id).length;
    const pct = total ? Math.round(n / total * 100) : 0;
    $("n-" + id).textContent = `${n} ${n === 1 ? "voto" : "votos"} (${pct}%)`;
    $("b-" + id).style.width = pct + "%";
  }
  $("total").textContent = `Votos totales: ${total}`;
  $("votantes").replaceChildren(...datos.votos.map(v => {
    const li = document.createElement("li");
    li.textContent = `✅ ${v.nombre}`;
    return li;
  }));
}

function mostrarResultados() {
  celebrado = true;
  $("resultados").classList.add("is-open");
  $("principal").inert = true;
  requestAnimationFrame(llenarResultados);
  $("cerrar").focus();
  confeti(160);
}

function ocultarResultados() {
  $("resultados").classList.remove("is-open");
  $("principal").inert = false;
  $("b-benjamin").style.width = $("b-lizandro").style.width = "0";
}

// ---------- Eventos ----------
$("registro").addEventListener("submit", e => {
  e.preventDefault();
  const nombre = $("nombre").value.trim();
  if (clave(nombre).length < 2) return toast("Escribe un nombre válido 😅");
  votante = nombre;
  $("nombre").blur();
  pintar();
});

$("formPin").addEventListener("submit", async e => {
  e.preventDefault();
  if ($("pin").value !== PIN_ORGANIZADOR) return toast("PIN incorrecto 🕵️");
  $("pin").value = "";
  if (!almacen) return;
  if (!datos.cerrada) await almacen.cerrar();
  if (!panelAbierto()) mostrarResultados();
});

botones.forEach(b => b.addEventListener("click", () => votar(b)));
$("verResultados").addEventListener("click", mostrarResultados);
$("cerrar").addEventListener("click", ocultarResultados);
$("reiniciar").addEventListener("click", async () => {
  await almacen.reiniciar();
  ocultarResultados();
});
document.addEventListener("keydown", e => { if (e.key === "Escape") ocultarResultados(); });

// ---------- Inicio ----------
(async () => {
  try {
    almacen = FIREBASE_CONFIG.projectId ? await crearAlmacenFirebase() : almacenLocal();
    almacen.escuchar(pintar);
  } catch (error) {
    console.error(error);
    toast("No se pudo conectar. Recarga la página.");
  }
})();
