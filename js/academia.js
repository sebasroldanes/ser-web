/* ==========================================================
   SER — Academia: camino de lecciones, lectura y quiz
   El progreso se guarda en este navegador (localStorage).
   ========================================================== */
(function () {
  const $ = (id) => document.getElementById(id);
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CLAVE = 'ser-academia-v1';
  const PUNTOS_LECCION = 20, PUNTOS_PERFECTO = 10;
  const LIBRES = 2; // las primeras lecciones no piden cuenta
  const N = window.SERNube || null;
  let usuario = null, pendiente = null;
  const TODAS = ACADEMIA.flatMap((m) => m.lecciones.map((l) => Object.assign({ modulo: m.id }, l)));

  let estado = { hechas: {}, puntos: 0 };
  try { estado = Object.assign(estado, JSON.parse(localStorage.getItem(CLAVE)) || {}); } catch (e) { /* sin almacenamiento */ }
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch (e) { /* nada */ } };

  const indice = (id) => TODAS.findIndex((l) => l.id === id);
  const desbloqueada = (i) => i === 0 || !!estado.hechas[TODAS[i - 1].id] || !!estado.hechas[TODAS[i].id];
  const siguiente = () => TODAS.findIndex((l) => !estado.hechas[l.id]);

  /* ---------- Camino ---------- */
  function pintarMapa() {
    const total = TODAS.length, hechas = Object.keys(estado.hechas).length;
    $('ac-hechas').textContent = `${hechas}/${total}`;
    $('ac-puntos').textContent = estado.puntos;
    $('ac-barra').style.width = `${(hechas / total) * 100}%`;
    const sig = siguiente();
    $('ac-modulos').innerHTML = ACADEMIA.map((m) => `
      <div class="modulo-ac">
        <h2>${esc(m.titulo)}</h2>
        <p class="texto-suave">${esc(m.descripcion)}</p>
        <ol class="camino-ac">
          ${m.lecciones.map((l, j) => {
            const i = indice(l.id);
            const hecha = !!estado.hechas[l.id];
            const abierta = desbloqueada(i);
            const actual = i === sig;
            const clase = hecha ? 'hecha' : actual ? 'actual' : abierta ? 'abierta' : 'bloqueada';
            return `<li class="paso-ac paso-ac--${j % 2 ? 'der' : 'izq'}">
              <button type="button" class="nodo-ac nodo-ac--${clase}" data-leccion="${l.id}" ${abierta ? '' : 'disabled'} aria-label="${esc(l.titulo)}${hecha ? ', completada' : abierta ? '' : ', bloqueada'}">
                <span class="nodo-ac__icono" aria-hidden="true">${hecha ? '✓' : abierta ? l.icono : '🔒'}</span>
              </button>
              ${actual ? '<span class="nodo-ac__globo">Siguiente</span>' : ''}
              <div class="nodo-ac__texto"><strong>${esc(l.titulo)}</strong><small>${l.minutos} min${hecha && estado.hechas[l.id].perfecto ? ' · quiz perfecto ⭐' : ''}</small></div>
            </li>`;
          }).join('')}
        </ol>
      </div>`).join('');
  }

  /* ---------- Lección ---------- */
  let actual = null, respuestas = [];

  function bloque(b, l) {
    if (b.tipo === 'texto') return `<div class="bloque-ac"><h3>${esc(b.titulo)}</h3><p>${esc(b.texto)}</p></div>`;
    if (b.tipo === 'lista') return `<div class="bloque-ac"><h3>${esc(b.titulo)}</h3><ul>${b.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
    if (b.tipo === 'ejemplo') return `<div class="bloque-ac bloque-ac--ejemplo"><span class="bloque-ac__tag">Ejemplo</span><p>${esc(b.texto)}</p></div>`;
    if (b.tipo === 'clave') return `<div class="bloque-ac bloque-ac--clave"><span class="bloque-ac__tag">Para recordar</span><p>${esc(b.texto)}</p></div>`;
    if (b.tipo === 'enlace') return `<p class="bloque-ac"><a class="boton boton--borde" href="${esc(b.url)}">${esc(b.texto)}</a></p>`;
    if (b.tipo === 'ciencia') {
      const f = l.fuentes[b.fuente];
      return `<div class="bloque-ac bloque-ac--ciencia"><span class="bloque-ac__tag">🔬 Lo dice la ciencia</span><p>${esc(b.texto)}</p>${f ? `<a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.texto)}</a>` : ''}</div>`;
    }
    return '';
  }

  function abrir(id) {
    const i = indice(id);
    if (i < 0 || !desbloqueada(i)) return;
    if (i >= LIBRES && N && !usuario) { pedirCuenta(id); return; }
    actual = TODAS[i]; respuestas = [];
    const l = actual;
    $('ac-leccion').innerHTML = `
      <p class="etiqueta">${esc(ACADEMIA.find((m) => m.id === l.modulo).titulo)} · Lección ${i + 1} de ${TODAS.length}</p>
      <h1 class="titulo leccion__titulo"><span aria-hidden="true">${l.icono}</span> ${esc(l.titulo)}</h1>
      <p class="texto-suave">${l.minutos} minutos de lectura</p>
      ${l.bloques.map((b) => bloque(b, l)).join('')}
      ${l.fuentes.length ? `<details class="fuentes-ac"><summary>Fuentes científicas (${l.fuentes.length})</summary><ul>${l.fuentes.map((f) => `<li><a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.texto)}</a></li>`).join('')}</ul></details>` : ''}
      <div class="quiz-ac" id="ac-quiz"></div>`;
    pintarPregunta(0);
    $('mapa').hidden = true; $('leccion').hidden = false;
    history.replaceState(null, '', `#${id}`);
    window.scrollTo({ top: 0 });
  }

  function pintarPregunta(n) {
    const l = actual, q = l.quiz[n];
    $('ac-quiz').innerHTML = `
      <h2>Quiz · pregunta ${n + 1} de ${l.quiz.length}</h2>
      <p class="quiz-ac__p">${esc(q.p)}</p>
      <div class="quiz-ac__opciones">${q.o.map((o, k) => `<button type="button" class="opcion-ac" data-k="${k}">${esc(o)}</button>`).join('')}</div>
      <div class="quiz-ac__feedback" id="ac-feedback" aria-live="polite"></div>`;
    $('ac-quiz').dataset.n = n;
  }

  function responder(k) {
    const l = actual, n = Number($('ac-quiz').dataset.n), q = l.quiz[n];
    if (respuestas[n] != null) return;
    respuestas[n] = k;
    const bien = k === q.c;
    document.querySelectorAll('.opcion-ac').forEach((b) => {
      b.disabled = true;
      const kk = Number(b.dataset.k);
      if (kk === q.c) b.classList.add('correcta');
      else if (kk === k) b.classList.add('incorrecta');
    });
    const ultima = n === l.quiz.length - 1;
    $('ac-feedback').innerHTML = `<p class="${bien ? 'ok' : 'mal'}"><strong>${bien ? '¡Correcto!' : 'Casi.'}</strong> ${esc(q.e)}</p>
      <button type="button" class="boton boton--rojo" id="ac-continuar">${ultima ? 'Terminar lección' : 'Siguiente pregunta'}</button>`;
    $('ac-continuar').addEventListener('click', () => (ultima ? terminar() : pintarPregunta(n + 1)));
  }

  function terminar() {
    const l = actual;
    const aciertos = respuestas.filter((r, n) => r === l.quiz[n].c).length;
    const perfecto = aciertos === l.quiz.length;
    const nueva = !estado.hechas[l.id];
    let ganados = 0;
    if (nueva) { ganados = PUNTOS_LECCION + (perfecto ? PUNTOS_PERFECTO : 0); estado.puntos += ganados; }
    else if (perfecto && !estado.hechas[l.id].perfecto) { ganados = PUNTOS_PERFECTO; estado.puntos += ganados; }
    estado.hechas[l.id] = { fecha: new Date().toISOString().slice(0, 10), perfecto: perfecto || (estado.hechas[l.id] || {}).perfecto || false };
    guardar();
    const sig = siguiente();
    $('ac-quiz').innerHTML = `
      <div class="fin-ac">
        <div class="fin-ac__icono" aria-hidden="true">${perfecto ? '🏆' : '✅'}</div>
        <h2>${perfecto ? '¡Lección perfecta!' : '¡Lección completada!'}</h2>
        <p>${aciertos} de ${l.quiz.length} respuestas correctas${ganados ? ` · <strong>+${ganados} puntos</strong>` : ''}</p>
        ${!perfecto ? '<p class="texto-suave">Puedes repetirla cuando quieras para sacar el quiz perfecto y ganar la estrella.</p>' : ''}
        <div class="acciones">
          ${sig >= 0 ? `<button type="button" class="boton boton--rojo" data-leccion="${TODAS[sig].id}">Siguiente lección: ${esc(TODAS[sig].titulo)}</button>` : '<p><strong>¡Terminaste todas las lecciones disponibles!</strong> Muy pronto vienen más módulos.</p>'}
          <button type="button" class="boton boton--borde" id="ac-al-camino">Ver mi camino</button>
        </div>
        <p class="texto-suave">¿Quieres un plan hecho para ti con todo esto? <a href="index.html#valoracion">Haz tu valoración gratuita</a>.</p>
      </div>`;
    $('ac-al-camino').addEventListener('click', volver);
  }

  /* Registro: desde la lección 3 se necesita una cuenta gratis */
  function pedirCuenta(id) {
    pendiente = id;
    const l = TODAS[indice(id)];
    $('ac-leccion').innerHTML = `
      <div class="registro-ac">
        <div class="registro-ac__icono" aria-hidden="true">🔓</div>
        <p class="etiqueta">Siguiente: ${esc(l.titulo)}</p>
        <h1 class="titulo">Crea tu cuenta gratis para seguir</h1>
        <p class="texto-suave">Ya terminaste las lecciones de prueba. Con tu cuenta <span class="marca">SER</span> desbloqueas toda la academia y además:</p>
        <ul class="registro-ac__lista">
          <li>Desbloqueas todas las lecciones y los módulos nuevos que vayan saliendo.</li>
          <li>Tienes acceso a Mi tablero: rachas, niveles, premios y registro de comidas.</li>
          <li>Tu tablero queda guardado en tu cuenta y lo ves desde cualquier celular o computador.</li>
        </ul>
        <button type="button" class="boton boton--rojo registro-ac__google" id="ac-google">Continuar con Google</button>
        <a class="boton boton--borde" href="tablero.html?volver=academia#${esc(id)}">Entrar o crear cuenta con correo</a>
        <p class="texto-suave registro-ac__nota" id="ac-registro-estado" aria-live="polite">Es gratis y toma menos de un minuto.</p>
      </div>`;
    $('mapa').hidden = true; $('leccion').hidden = false;
    history.replaceState(null, '', `#${id}`);
    window.scrollTo({ top: 0 });
    $('ac-google').addEventListener('click', async () => {
      $('ac-registro-estado').textContent = 'Abriendo Google…';
      try { await N.entrarConGoogle(); }
      catch (e) { $('ac-registro-estado').textContent = 'No se pudo entrar con Google. Intenta de nuevo o usa tu correo.'; }
    });
  }

  function volver() {
    $('leccion').hidden = true; $('mapa').hidden = false;
    history.replaceState(null, '', location.pathname);
    pintarMapa();
    const n = document.querySelector('.nodo-ac--actual');
    if (n) n.scrollIntoView({ block: 'center' });
  }

  document.addEventListener('DOMContentLoaded', () => {
    pintarMapa();
    if (N) {
      N.alCambiarUsuario((u) => {
        usuario = u;
        const cuenta = $('ac-cuenta');
        if (cuenta) cuenta.textContent = u ? `Sesión iniciada: ${u.email || 'tu cuenta'}` : `Las primeras ${LIBRES} lecciones son libres; luego necesitas una cuenta gratis.`;
        if (u && pendiente) { const id = pendiente; pendiente = null; abrir(id); }
      });
    }
    document.addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-leccion]');
      if (b && !b.disabled) abrir(b.dataset.leccion);
      const o = ev.target.closest('.opcion-ac');
      if (o && !o.disabled) responder(Number(o.dataset.k));
    });
    $('ac-volver').addEventListener('click', volver);
    const id = location.hash.slice(1);
    if (id && indice(id) >= 0) abrir(id);
  });
})();
