/* ==========================================================
   SER — Reglas del juego y cálculos del tablero
   Lo usan Mi tablero (tablero.js) y el panel del coach (coach.js).
   Puedes cambiar puntos, niveles, insignias y premios aquí.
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

/* ---------- FECHAS ---------- */
const aClave = (f) => `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
const deClave = (c) => { const [a, m, d] = c.split('-').map(Number); return new Date(a, m - 1, d); };
const sumarDias = (f, n) => { const r = new Date(f); r.setDate(r.getDate() + n); return r; };
const hoy = () => aClave(new Date());
const inicioSemana = (f) => { const d = (f.getDay() + 6) % 7; return aClave(sumarDias(f, -d)); }; // lunes
const DIAS_CORTOS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];


/* ---------- CÁLCULOS ---------- */
const diaCumplido = (d, c) => !!(d.dias[c] && d.dias[c].entreno && d.dias[c].comidas);

/* Recorre los días desde el primero registrado hasta hoy.
   Cada semana (lunes a domingo) tiene 1 día comodín: un día fallado no rompe la racha. */
function calcularRachas(d) {
  const claves = Object.keys(d.dias).sort();
  if (!claves.length) return { actual: 0, mejor: 0 };
  let f = deClave(claves[0]);
  const fin = new Date();
  let actual = 0, mejor = 0;
  const comodinUsado = {};
  while (aClave(f) <= aClave(fin)) {
    const c = aClave(f);
    if (diaCumplido(d, c)) {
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

function mejorSerieAgua(d) {
  const claves = Object.keys(d.dias).sort();
  let mejor = 0, serie = 0, anterior = null;
  claves.forEach((c) => {
    const seguido = anterior && aClave(sumarDias(deClave(anterior), 1)) === c;
    serie = d.dias[c].agua ? (seguido ? serie + 1 : 1) : 0;
    mejor = Math.max(mejor, serie);
    anterior = c;
  });
  return mejor;
}

function checkinsSeguidos(d) {
  const lista = d.checkins.map((x) => x.fecha).sort();
  let mejor = lista.length ? 1 : 0, serie = mejor;
  for (let i = 1; i < lista.length; i++) {
    const dif = (deClave(lista[i]) - deClave(lista[i - 1])) / 86400000;
    serie = dif >= 5 && dif <= 9 ? serie + 1 : 1;
    mejor = Math.max(mejor, serie);
  }
  return mejor;
}

function pesoActual(d) {
  const lista = [...d.checkins].sort((a, b) => a.fecha.localeCompare(b.fecha));
  return lista.length ? lista[lista.length - 1].peso : (d.perfil ? d.perfil.pesoInicial : null);
}

function calcularEstado(d) {
  let puntos = 0;
  Object.values(d.dias).forEach((dia) => TAREAS.forEach((t) => { if (dia[t.id]) puntos += t.puntos; }));
  puntos += d.checkins.length * PUNTOS_CHECKIN + d.records.length * PUNTOS_RECORD;

  const rachas = calcularRachas(d);
  const p = d.perfil;
  const actual = pesoActual(d);
  const insignias = {
    semana: rachas.mejor >= 7,
    racha30: rachas.mejor >= 30,
    madrugador: Object.values(d.dias).some((dia) => dia.madrugador),
    hidratado: mejorSerieAgua(d) >= 7,
    record: d.records.length > 0,
    menos5: !!(p && actual != null && p.pesoInicial - actual >= 5),
    checkins: checkinsSeguidos(d) >= 4,
  };

  let i = 0;
  while (i + 1 < NIVELES.length && puntos >= NIVELES[i + 1].desde) i++;
  const nivel = NIVELES[i], siguiente = NIVELES[i + 1] || null;

  return { puntos, rachas, insignias, nivel, nivelIndice: i, siguiente, pesoActual: actual };
}

