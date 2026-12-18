/* ==========================================================
   SER — Biblioteca de ejercicios: interfaz
   Filtra por grupo o búsqueda y anima solo los muñecos visibles.
   ========================================================== */
(function () {
  const $ = (id) => document.getElementById(id);
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sinTildes = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const TODOS = 'Todos';
  const reducido = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EQUIPO = { mancuernas: 'Mancuernas', mancuerna: 'Mancuerna', barra: 'Barra', banco: 'Banco', 'banco-inclinado': 'Banco inclinado', 'barra-fija': 'Barra fija', 'barra-baja': 'Barra baja', colchoneta: 'Colchoneta' };
  let grupo = TODOS;
  const visibles = new Set();
  const porId = Object.fromEntries(EJERCICIOS.map((e) => [e.id, e]));

  function tarjeta(e) {
    const equipo = (e.equipo || []).filter((x) => x !== 'colchoneta').map((x) => EQUIPO[x]);
    return `<article class="ej" id="ej-${e.id}">
      <div class="ej__muneco" data-anima="${e.id}" role="button" tabindex="0" aria-label="Pausar o reanudar la animación de ${esc(e.nombre)}">${SERMuneco.svg(e, 0)}<span class="ej__pausa" aria-hidden="true"></span><span class="ej__leyenda"><i></i>Músculo que trabaja</span></div>
      <div class="ej__cuerpo">
        <p class="ej__grupo">${esc(e.grupo)}</p>
        <h2 class="ej__nombre">${esc(e.nombre)}</h2>
        <p class="ej__musculos">${esc(e.musculos)}</p>
        <div class="ej__etiquetas">
          <span class="ej__etiqueta ej__etiqueta--${sinTildes(e.nivel)}">${esc(e.nivel)}</span>
          <span class="ej__etiqueta">${equipo.length ? esc(equipo.join(' + ')) : 'Sin equipo'}</span>
        </div>
        <details class="ej__detalle">
          <summary>Cómo se hace</summary>
          <ol>${e.pasos.map((p) => `<li>${esc(p)}</li>`).join('')}</ol>
          <h3>Errores comunes</h3>
          <ul>${e.errores.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
          <p class="ej__consejo"><strong>Consejo SER:</strong> ${esc(e.consejo)}</p>
        </details>
      </div>
    </article>`;
  }

  function pintarGrupos() {
    $('ej-grupos').innerHTML = [TODOS, ...GRUPOS_EJERCICIOS].map((g) =>
      `<button type="button" role="tab" class="chip-ej${g === grupo ? ' activo' : ''}" aria-selected="${g === grupo}" data-grupo="${esc(g)}">${esc(g)}</button>`).join('');
  }

  const observador = 'IntersectionObserver' in window ? new IntersectionObserver((entradas) => {
    entradas.forEach((en) => { if (en.isIntersecting) visibles.add(en.target); else visibles.delete(en.target); });
  }, { rootMargin: '100px' }) : null;

  function pintarLista() {
    const q = sinTildes($('ej-buscar').value.trim());
    const orden = (e) => GRUPOS_EJERCICIOS.indexOf(e.grupo);
    const lista = EJERCICIOS.slice().sort((x, y) => orden(x) - orden(y)).filter((e) => (grupo === TODOS || e.grupo === grupo)
      && (!q || sinTildes(`${e.nombre} ${e.musculos} ${e.grupo}`).includes(q)));
    visibles.clear();
    if (observador) observador.disconnect();
    $('ej-lista').innerHTML = lista.map(tarjeta).join('')
      || '<p class="texto-suave">No encontramos ese ejercicio. Prueba con otro nombre o con el músculo que quieres trabajar.</p>';
    $('ej-contador').textContent = `${lista.length} ${lista.length === 1 ? 'ejercicio' : 'ejercicios'}`;
    document.querySelectorAll('[data-anima]').forEach((el) => { if (observador) observador.observe(el); else visibles.add(el); });
  }

  /* Animación de ida y vuelta, suave, solo en los muñecos visibles */
  /* Ciclo de 3,2 s: baja, pausa breve, sube, pausa breve (como una repetición real) */
  const PERIODO = 3200;
  const suave = (x) => x * x * (3 - 2 * x);
  function fase(ms) {
    const x = (ms % PERIODO) / PERIODO;
    if (x < 0.4) return suave(x / 0.4);
    if (x < 0.5) return 1;
    if (x < 0.9) return 1 - suave((x - 0.5) / 0.4);
    return 0;
  }
  function cuadro(ms) {
    if (!reducido) {
      visibles.forEach((el) => {
        if (el.classList.contains('pausado')) return;
        const capa = el.querySelector('.ser-dibujo');
        if (capa) capa.innerHTML = SERMuneco.dibujar(porId[el.dataset.anima], fase(ms));
      });
    }
    requestAnimationFrame(cuadro);
  }

  document.addEventListener('DOMContentLoaded', () => {
    /* Abre directo un ejercicio si viene en la dirección: ejercicios.html#ej-sentadilla */
    pintarGrupos(); pintarLista();
    $('ej-grupos').addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-grupo]');
      if (!b) return;
      grupo = b.dataset.grupo; $('ej-buscar').value = '';
      pintarGrupos(); pintarLista();
    });
    $('ej-buscar').addEventListener('input', () => { if ($('ej-buscar').value) { grupo = TODOS; pintarGrupos(); } pintarLista(); });
    const alternar = (el) => { el.classList.toggle('pausado'); };
    $('ej-lista').addEventListener('click', (ev) => { const el = ev.target.closest('[data-anima]'); if (el) alternar(el); });
    $('ej-lista').addEventListener('keydown', (ev) => {
      const el = ev.target.closest('[data-anima]');
      if (el && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); alternar(el); }
    });
    if (location.hash.startsWith('#ej-')) {
      const t = document.querySelector(location.hash);
      if (t) { t.querySelector('details').open = true; t.scrollIntoView({ block: 'start' }); }
    }
    if (reducido) {
      /* Sin animación: muestra la postura final al pasar el dedo o el mouse */
      $('ej-lista').addEventListener('pointerover', (ev) => {
        const el = ev.target.closest('[data-anima]');
        if (el) el.querySelector('.ser-dibujo').innerHTML = SERMuneco.dibujar(porId[el.dataset.anima], 1);
      });
    }
    requestAnimationFrame(cuadro);
  });
})();
