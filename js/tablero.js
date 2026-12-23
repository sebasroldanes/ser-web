/* ==========================================================
   SER — Mi tablero: racha, puntos, niveles, meta, insignias y premios
   Versión 2: con cuentas en la nube (si Firebase está configurado).
   ========================================================== */

/* ---------- GUARDADO ----------
   Siempre se guarda en el dispositivo. Si hay cuentas en la nube
   (js/nube.js), además se guarda en la cuenta de la persona. */
const CLAVE = 'ser-tablero-v1';
const vacio = () => ({ perfil: null, dias: {}, checkins: [], records: [], vistas: [] });
let datos = cargar();
let usuario = null;          // usuario de la nube, si inició sesión
let esperaNube = null;       // temporizador para no guardar en cada clic

function cargar() {
  try { return { ...vacio(), ...JSON.parse(localStorage.getItem(CLAVE) || '{}') }; }
  catch (e) { return vacio(); }
}
function guardar() {
  try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch (e) { /* almacenamiento no disponible */ }
  if (window.SERNube && usuario) {
    clearTimeout(esperaNube);
    esperaNube = setTimeout(() => {
      window.SERNube.guardarTablero(usuario, datos)
        .then(() => estadoNube('Progreso guardado en tu cuenta.'))
        .catch(() => estadoNube('No se pudo guardar en la nube. Tu progreso sigue guardado en este dispositivo.'));
    }, 800);
  }
}
function estadoNube(texto) { const el = document.getElementById('nube-estado'); if (el) el.textContent = texto; }

let diaSeleccionado = hoy();

/* ---------- PANTALLA ---------- */
const $ = (id) => document.getElementById(id);

function pintar() {
  const tienePerfil = !!datos.perfil;
  const pideCuenta = !!window.SERNube && !usuario;
  $('acceso').hidden = !pideCuenta;
  $('cuenta').hidden = !usuario;
  if (usuario) $('cuenta-correo').textContent = usuario.email || '';
  if (pideCuenta) { $('bienvenida').hidden = true; $('tablero').hidden = true; return; }
  $('bienvenida').hidden = tienePerfil;
  $('tablero').hidden = !tienePerfil;
  if (!tienePerfil) return;

  const e = calcularEstado(datos);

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
    const clase = diaCumplido(datos, c) ? 'cumplido' : marcadas ? 'parcial' : '';
    return `<button type="button" class="dia ${clase} ${c === diaSeleccionado ? 'seleccionado' : ''}" data-dia="${c}" aria-pressed="${c === diaSeleccionado}">
      <span class="dia__nombre">${c === hoy() ? 'Hoy' : DIAS_CORTOS[f.getDay()]}</span>
      <span class="dia__numero">${f.getDate()}</span>
      <span class="dia__estado" aria-hidden="true">${diaCumplido(datos, c) ? '🔥' : marcadas ? '•' : ''}</span>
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

  if (window.pintarMenu) window.pintarMenu();
  if (window.pintarEscaner) window.pintarEscaner();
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
      $('perfil-error').textContent = 'Escribe tu nombre, tu peso actual y tu peso meta.';
      $('perfil-error').hidden = false;
      return;
    }
    if (!$('perfil-autorizo').checked) {
      $('perfil-error').textContent = 'Para empezar, necesito tu autorización para guardar tus datos.';
      $('perfil-error').hidden = false;
      return;
    }
    datos.perfil = { nombre, pesoInicial, pesoMeta, inicio: hoy() };
    datos.autorizacion = { fecha: new Date().toISOString(), texto: 'Autoriza el uso de sus datos, incluidos los de salud, para acompañar su plan SER.' };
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
    const e = calcularEstado(datos);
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
    if (usuario) datos.autorizacion = cargar().autorizacion || null;
    guardar();
    diaSeleccionado = hoy();
    pintar();
  });

  $('anio').textContent = new Date().getFullYear();
}

/* ---------- CUENTAS EN LA NUBE ---------- */
function configurarCuentas() {
  const N = window.SERNube;
  if (!N) return;
  const errorAcceso = (t) => { $('acceso-error').textContent = t; $('acceso-error').hidden = !t; };

  $('entrar-google').addEventListener('click', () => {
    errorAcceso('');
    N.entrarConGoogle().catch((e) => errorAcceso(N.traducir(e)));
  });
  $('form-acceso').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const correo = $('acceso-correo').value.trim(), clave = $('acceso-clave').value;
    const accion = ev.submitter && ev.submitter.id === 'crear-cuenta' ? 'crear' : 'entrar';
    errorAcceso('');
    (accion === 'crear' ? N.crearCuenta(correo, clave) : N.entrarConCorreo(correo, clave))
      .catch((e) => errorAcceso(N.traducir(e)));
  });
  $('olvide-clave').addEventListener('click', () => {
    const correo = $('acceso-correo').value.trim();
    if (!correo) { errorAcceso('Escribe tu correo y vuelve a tocar «Olvidé mi contraseña».'); return; }
    N.recuperarClave(correo)
      .then(() => errorAcceso('Te enviamos un correo para crear una nueva contraseña.'))
      .catch((e) => errorAcceso(N.traducir(e)));
  });
  $('salir').addEventListener('click', () => N.salir().then(() => {
    try { localStorage.removeItem(CLAVE); } catch (e) { /* sin almacenamiento */ }
    datos = vacio();
    pintar();
  }));

  N.alCambiarUsuario(async (u) => {
    usuario = u;
    /* Si vino desde la Academia para registrarse, vuelve a su lección */
    if (u && new URLSearchParams(location.search).get('volver') === 'academia') {
      location.href = 'academia.html' + (location.hash || '');
      return;
    }
    if (!u) { datos = cargar(); pintar(); return; }
    estadoNube('Cargando tu progreso…');
    try {
      const enNube = await N.leerTablero(u.uid);
      if (enNube) {
        delete enNube.actualizado; delete enNube.email;
        datos = { ...vacio(), ...enNube, uid: u.uid };
        try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch (e) { /* sin almacenamiento */ }
        estadoNube('Progreso sincronizado con tu cuenta.');
      } else if (datos.perfil && (!datos.uid || datos.uid === u.uid)) {
        datos.uid = u.uid;
        guardar(); // primera vez: sube lo que ya tenía en este dispositivo
      } else if (datos.uid && datos.uid !== u.uid) {
        datos = { ...vacio(), uid: u.uid }; // el dispositivo tenía datos de otra cuenta
      } else {
        estadoNube('');
      }
    } catch (e) {
      estadoNube('No se pudo cargar tu progreso de la nube. Revisa tu conexión.');
    }
    pintar();
  });
}

document.addEventListener('DOMContentLoaded', () => { configurar(); configurarCuentas(); pintar(); });
