/* ==========================================================
   SER — Mi tablero: racha, puntos, niveles, meta, insignias y premios
   Versión 1: los datos se guardan en el navegador de cada persona.
   ========================================================== */

/* ---------- REGLAS DEL JUEGO (puedes cambiarlas aquí) ---------- */
const TAREAS = [
  { id: 'entreno', nombre: 'Cumplí mi entrenamiento', detalle: 'O mi descanso programado', puntos: 10, icono: '🏋️' },
  { id: 'comidas', nombre: 'Cumplí mis comidas', detalle: 'Según mi plan de alimentación', puntos: 10, icono: '🍽️' },
  { id: 'agua',    nombre: 'Tomé mi agua',      detalle: 'Los litros que indica mi plan', puntos: 5,  icono: '💧' },
  { id: 'sueno',   nombre: 'Dormí bien',        detalle: 'Siete horas o más',                puntos: 5,  icono: '😴' },
];
const PUNTOS_CHECKIN = 25;
const PUNTOS_RECORD = 15;
const HORA_MADRUGADOR = 7; // entrenar antes de las 7:00 a. m.

const NIVELES = [
  { nombre: 'Novato',       desde: 0 },
  { nombre: 'Constante',    desde: 100 },
  { nombre: 'Disciplinado', desde: 300 },
  { nombre: 'Guerrero',     desde: 600 },
  { nombre: 'Atleta',       desde: 1000 },
  { nombre: 'Competidor',   desde: 1600 },
  { nombre: 'SER',          desde: 2500 }, // lo que sueñas ser
];

const INSIGNIAS = [
  { id: 'semana',     icono: '📅', nombre: 'Primera semana',  meta: 'Siete días de racha' },
  { id: 'racha30',    icono: '🔥', nombre: '30 días de racha', meta: '30 días seguidos cumpliendo tu plan' },
  { id: 'madrugador', icono: '🌅', nombre: 'Madrugador',      meta: 'Entrenar antes de las 7:00 a. m.' },
  { id: 'hidratado',  icono: '💧', nombre: 'Hidratado',       meta: 'Siete días seguidos cumpliendo con el agua' },
  { id: 'record',     icono: '🏆', nombre: 'Récord personal', meta: 'Subir de peso en un ejercicio' },
  { id: 'menos5',     icono: '⚖️', nombre: 'Primeros −5 kg',   meta: 'Bajar 5 kg desde tu peso inicial' },
  { id: 'checkins',   icono: '✅', nombre: 'Reporte perfecto', meta: 'Cuatro reportes semanales seguidos' },
];

const PREMIOS = [
  { id: 'descuento',    nombre: 'Descuento en tu siguiente mensualidad', requisito: 'Llega al nivel Guerrero',
    cumple: (e) => e.puntos >= 600 },
  { id: 'camiseta',     nombre: 'Camiseta o gorra SER', requisito: 'Desbloquea la insignia «30 días de racha»',
    cumple: (e) => e.insignias.racha30 },
  { id: 'videollamada', nombre: 'Videollamada en vivo con Sebas', requisito: 'Llega al nivel Atleta',
    cumple: (e) => e.puntos >= 1000 },
  { id: 'atleta-mes',   nombre: 'Ser el «Atleta SER del mes»', requisito: 'Consigue la insignia «Reporte perfecto» y postúlate',
    cumple: (e) => e.insignias.checkins },
];

/* ---------- GUARDADO ---------- */
const CLAVE = 'ser-tablero-v1';
const vacio = () => ({ perfil: null, dias: {}, checkins: [], records: [], vistas: [] });
let datos = cargar();

function cargar() {
  try { return { ...vacio(), ...JSON.parse(localStorage.getItem(CLAVE) || '{}') }; }
  catch (e) { return vacio(); }
}
function guardar() {
  try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch (e) { /* almacenamiento no disponible */ }
}

/* ---------- FECHAS ---------- */
const aClave = (f) => `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
const deClave = (c) => { const [a, m, d] = c.split('-').map(Number); return new Date(a, m - 1, d); };
const sumarDias = (f, n) => { const r = new Date(f); r.setDate(r.getDate() + n); return r; };
const hoy = () => aClave(new Date());
const inicioSemana = (f) => { const d = (f.getDay() + 6) % 7; return aClave(sumarDias(f, -d)); }; // lunes
const DIAS_CORTOS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

let diaSeleccionado = hoy();

/* ---------- CÁLCULOS ---------- */
const diaCumplido = (c) => !!(datos.dias[c] && datos.dias[c].entreno && datos.dias[c].comidas);

/* Recorre los días desde el primero registrado hasta hoy.
   Cada semana (lunes a domingo) tiene 1 día comodín: un día fallado no rompe la racha. */
function calcularRachas() {
  const claves = Object.keys(datos.dias).sort();
  if (!claves.length) return { actual: 0, mejor: 0 };
  let f = deClave(claves[0]);
  const fin = new Date();
  let actual = 0, mejor = 0;
  const comodinUsado = {};
  while (aClave(f) <= aClave(fin)) {
    const c = aClave(f);
    if (diaCumplido(c)) {
      actual += 1;
    } else if (c === hoy()) {
      // hoy todavía no termina: no rompe la racha
    } else if (!comodinUsado[inicioSemana(f)] && actual > 0) {
      comodinUsado[inicioSemana(f)] = true; // se usa el comodín de esa semana
    } else {
      actual = 0;
    }
    mejor = Math.max(mejor, actual);
    f = sumarDias(f, 1);
  }
  return { actual, mejor, comodinEstaSemana: !!comodinUsado[inicioSemana(new Date())] };
}

function mejorSerieAgua() {
  const claves = Object.keys(datos.dias).sort();
  let mejor = 0, serie = 0, anterior = null;
  claves.forEach((c) => {
    const seguido = anterior && aClave(sumarDias(deClave(anterior), 1)) === c;
    serie = datos.dias[c].agua ? (seguido ? serie + 1 : 1) : 0;
    mejor = Math.max(mejor, serie);
    anterior = c;
  });
  return mejor;
}

function checkinsSeguidos() {
  const lista = datos.checkins.map((x) => x.fecha).sort();
  let mejor = lista.length ? 1 : 0, serie = mejor;
  for (let i = 1; i < lista.length; i++) {
    const dif = (deClave(lista[i]) - deClave(lista[i - 1])) / 86400000;
    serie = dif >= 5 && dif <= 9 ? serie + 1 : 1;
    mejor = Math.max(mejor, serie);
  }
  return mejor;
}

function pesoActual() {
  const lista = [...datos.checkins].sort((a, b) => a.fecha.localeCompare(b.fecha));
  return lista.length ? lista[lista.length - 1].peso : (datos.perfil ? datos.perfil.pesoInicial : null);
}

function calcularEstado() {
  let puntos = 0;
  Object.values(datos.dias).forEach((d) => TAREAS.forEach((t) => { if (d[t.id]) puntos += t.puntos; }));
  puntos += datos.checkins.length * PUNTOS_CHECKIN + datos.records.length * PUNTOS_RECORD;

  const rachas = calcularRachas();
  const p = datos.perfil;
  const actual = pesoActual();
  const insignias = {
    semana: rachas.mejor >= 7,
    racha30: rachas.mejor >= 30,
    madrugador: Object.values(datos.dias).some((d) => d.madrugador),
    hidratado: mejorSerieAgua() >= 7,
    record: datos.records.length > 0,
    menos5: !!(p && actual != null && p.pesoInicial - actual >= 5),
    checkins: checkinsSeguidos() >= 4,
  };

  let i = 0;
  while (i + 1 < NIVELES.length && puntos >= NIVELES[i + 1].desde) i++;
  const nivel = NIVELES[i], siguiente = NIVELES[i + 1] || null;

  return { puntos, rachas, insignias, nivel, nivelIndice: i, siguiente, pesoActual: actual };
}

/* ---------- PANTALLA ---------- */
const $ = (id) => document.getElementById(id);

function pintar() {
  const tienePerfil = !!datos.perfil;
  $('bienvenida').hidden = tienePerfil;
  $('tablero').hidden = !tienePerfil;
  if (!tienePerfil) return;

  const e = calcularEstado();

  // Encabezado
  $('saludo').textContent = `Hola, ${datos.perfil.nombre}`;
  $('racha-numero').textContent = e.rachas.actual;
  $('racha-texto').textContent = e.rachas.actual === 1 ? 'día de racha' : 'días de racha';
  $('comodin').textContent = e.rachas.comodinEstaSemana ? 'Comodín de esta semana: usado' : 'Comodín de esta semana: disponible';
  $('puntos').textContent = e.puntos.toLocaleString('es-CO');

  // Nivel
  $('nivel-nombre').innerHTML = e.nivel.nombre === 'SER' ? '<span class="marca">SER</span>' : e.nivel.nombre;
  if (e.siguiente) {
    const tramo = e.siguiente.desde - e.nivel.desde;
    const avance = Math.min(100, ((e.puntos - e.nivel.desde) / tramo) * 100);
    $('nivel-barra').style.width = `${avance}%`;
    $('nivel-falta').textContent = `Te faltan ${e.siguiente.desde - e.puntos} puntos para llegar a ${e.siguiente.nombre}.`;
  } else {
    $('nivel-barra').style.width = '100%';
    $('nivel-falta').textContent = 'Llegaste al nivel máximo: eres lo que soñabas ser.';
  }
  $('niveles').innerHTML = NIVELES.map((n, i) =>
    `<li class="${i < e.nivelIndice ? 'pasado' : i === e.nivelIndice ? 'actual' : ''}">${n.nombre === 'SER' ? '<span class="marca">SER</span>' : n.nombre}</li>`).join('');

  // Meta de peso
  const p = datos.perfil;
  const total = Math.abs(p.pesoInicial - p.pesoMeta) || 1;
  const hecho = Math.min(total, Math.max(0, (p.pesoInicial - e.pesoActual) * Math.sign(p.pesoInicial - p.pesoMeta)));
  $('meta-barra').style.width = `${(hecho / total) * 100}%`;
  $('meta-texto').textContent =
    `Inicio: ${fmt(p.pesoInicial)} kg · Hoy: ${fmt(e.pesoActual)} kg · Meta: ${fmt(p.pesoMeta)} kg · Te faltan ${fmt(Math.max(0, total - hecho))} kg.`;

  // Semana (últimos 7 días)
  const dias = [];
  for (let i = 6; i >= 0; i--) dias.push(aClave(sumarDias(new Date(), -i)));
  $('semana').innerHTML = dias.map((c) => {
    const f = deClave(c), d = datos.dias[c] || {};
    const marcadas = TAREAS.filter((t) => d[t.id]).length;
    const clase = diaCumplido(c) ? 'cumplido' : marcadas ? 'parcial' : '';
    return `<button type="button" class="dia ${clase} ${c === diaSeleccionado ? 'seleccionado' : ''}" data-dia="${c}" aria-pressed="${c === diaSeleccionado}">
      <span class="dia__nombre">${c === hoy() ? 'Hoy' : DIAS_CORTOS[f.getDay()]}</span>
      <span class="dia__numero">${f.getDate()}</span>
      <span class="dia__estado" aria-hidden="true">${diaCumplido(c) ? '🔥' : marcadas ? '•' : ''}</span>
    </button>`;
  }).join('');

  // Tareas del día seleccionado
  const d = datos.dias[diaSeleccionado] || {};
  $('dia-titulo').textContent = diaSeleccionado === hoy() ? 'Tareas de hoy' : `Tareas del ${deClave(diaSeleccionado).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' })}`;
  $('tareas').innerHTML = TAREAS.map((t) => `
    <label class="tarea ${d[t.id] ? 'hecha' : ''}">
      <input type="checkbox" data-tarea="${t.id}" ${d[t.id] ? 'checked' : ''}>
      <span class="tarea__icono" aria-hidden="true">${t.icono}</span>
      <span class="tarea__texto"><strong>${t.nombre}</strong><small>${t.detalle}</small></span>
      <span class="tarea__puntos">+${t.puntos}</span>
    </label>`).join('');

  // Insignias
  $('insignias').innerHTML = INSIGNIAS.map((i) => `
    <li class="insignia-item ${e.insignias[i.id] ? 'ganada' : ''}">
      <span class="insignia-item__icono" aria-hidden="true">${i.icono}</span>
      <strong>${i.nombre}</strong>
      <small>${e.insignias[i.id] ? '¡Desbloqueada!' : i.meta}</small>
    </li>`).join('');

  // Premios
  $('premios').innerHTML = PREMIOS.map((pr) => {
    const listo = pr.cumple(e);
    const msg = `Hola, Sebas. Desbloqueé el premio «${pr.nombre}» en mi tablero SER. ` +
      `Nombre: ${datos.perfil.nombre}. Nivel: ${e.nivel.nombre}. Puntos: ${e.puntos}. Racha: ${e.rachas.actual} días.`;
    return `<li class="premio ${listo ? 'listo' : ''}">
      <div><strong>${pr.nombre}</strong><small>${pr.requisito}</small></div>
      ${listo
        ? `<a class="boton boton--rojo" href="${enlaceWhatsApp(msg)}" target="_blank" rel="noopener">Reclamar</a>`
        : '<span class="premio__candado">Bloqueado</span>'}
    </li>`;
  }).join('');

  // Historial de reportes semanales y récords
  $('historial').innerHTML = [
    ...datos.checkins.map((c) => ({ fecha: c.fecha, texto: `Reporte semanal: ${fmt(c.peso)} kg` })),
    ...datos.records.map((r) => ({ fecha: r.fecha, texto: `Récord en ${esc(r.ejercicio)}: ${fmt(r.peso)} kg` })),
  ].sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 8)
    .map((h) => `<li><span>${deClave(h.fecha).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })}</span>${h.texto}</li>`).join('')
    || '<li class="texto-suave">Todavía no hay registros.</li>';

  // Celebrar insignias nuevas
  const nuevas = INSIGNIAS.filter((i) => e.insignias[i.id] && !datos.vistas.includes(i.id));
  if (nuevas.length) {
    datos.vistas.push(...nuevas.map((i) => i.id));
    guardar();
    celebrar(`${nuevas[0].icono} ¡Nueva insignia: ${nuevas[0].nombre}!`);
  }
}

const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n) => (Math.round(n * 10) / 10).toLocaleString('es-CO');

function celebrar(texto) {
  const aviso = $('aviso');
  aviso.textContent = texto;
  aviso.classList.remove('visible');
  void aviso.offsetWidth; // reinicia la animación
  aviso.classList.add('visible');
}

/* ---------- ACCIONES ---------- */
function configurar() {
  $('form-perfil').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const nombre = $('perfil-nombre').value.trim();
    const pesoInicial = parseFloat($('perfil-peso').value);
    const pesoMeta = parseFloat($('perfil-meta').value);
    if (!nombre || !(pesoInicial > 30) || !(pesoMeta > 30)) {
      $('perfil-error').hidden = false;
      return;
    }
    datos.perfil = { nombre, pesoInicial, pesoMeta, inicio: hoy() };
    guardar();
    pintar();
    celebrar('¡Te damos la bienvenida a SER! Tu transformación empieza hoy.');
  });

  $('semana').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-dia]');
    if (!b) return;
    diaSeleccionado = b.dataset.dia;
    pintar();
  });

  $('tareas').addEventListener('change', (ev) => {
    const id = ev.target.dataset.tarea;
    if (!id) return;
    const d = datos.dias[diaSeleccionado] || (datos.dias[diaSeleccionado] = {});
    d[id] = ev.target.checked;
    if (id === 'entreno' && ev.target.checked && diaSeleccionado === hoy() && new Date().getHours() < HORA_MADRUGADOR) {
      d.madrugador = true;
    }
    guardar();
    const t = TAREAS.find((x) => x.id === id);
    if (ev.target.checked) celebrar(`+${t.puntos} puntos SER`);
    pintar();
  });

  $('form-checkin').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const peso = parseFloat($('checkin-peso').value);
    if (!(peso > 30)) return;
    const yaHoy = datos.checkins.find((c) => c.fecha === hoy());
    if (yaHoy) yaHoy.peso = peso; else datos.checkins.push({ fecha: hoy(), peso });
    guardar();
    ev.target.reset();
    celebrar(yaHoy ? 'Reporte semanal actualizado' : `+${PUNTOS_CHECKIN} puntos: reporte semanal enviado`);
    pintar();
  });

  $('form-record').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const ejercicio = $('record-ejercicio').value.trim();
    const peso = parseFloat($('record-peso').value);
    if (!ejercicio || !(peso > 0)) return;
    datos.records.push({ fecha: hoy(), ejercicio, peso });
    guardar();
    ev.target.reset();
    celebrar(`+${PUNTOS_RECORD} puntos: ¡nuevo récord en ${ejercicio}!`);
    pintar();
  });

  $('enviar-sebas').addEventListener('click', () => {
    const e = calcularEstado();
    const ganadas = INSIGNIAS.filter((i) => e.insignias[i.id]).map((i) => i.nombre).join(', ') || 'ninguna todavía';
    const msg = `Hola, Sebas. Este es mi tablero SER. Nombre: ${datos.perfil.nombre}. Nivel: ${e.nivel.nombre}. ` +
      `Puntos: ${e.puntos}. Racha: ${e.rachas.actual} días (mejor racha: ${e.rachas.mejor}). Peso actual: ${fmt(e.pesoActual)} kg. Insignias: ${ganadas}.`;
    window.open(enlaceWhatsApp(msg), '_blank', 'noopener');
  });

  $('reiniciar').addEventListener('click', () => {
    if (!$('reiniciar').dataset.confirmar) {
      $('reiniciar').dataset.confirmar = '1';
      $('reiniciar').textContent = 'Toca de nuevo para borrar todo';
      setTimeout(() => { delete $('reiniciar').dataset.confirmar; $('reiniciar').textContent = 'Reiniciar mi tablero'; }, 4000);
      return;
    }
    datos = vacio();
    guardar();
    diaSeleccionado = hoy();
    pintar();
  });

  $('anio').textContent = new Date().getFullYear();
}

document.addEventListener('DOMContentLoaded', () => { configurar(); pintar(); });
