/* ==========================================================
   SER — Panel del coach
   Sebas entra con su cuenta de Google y ve el progreso
   de todos sus clientes. Solo funciona con el
   correo autorizado en las reglas de Firestore (privadas).
   ========================================================== */

(function () {
  const $ = (id) => document.getElementById(id);
  const N = window.SERNube;
  const DIAS_ALERTA = 3; // días sin marcar tareas para avisar

  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (n) => (n == null ? '—' : (Math.round(n * 10) / 10).toLocaleString('es-CO'));

  function mostrar(vista) {
    ['coach-sin-config', 'coach-acceso', 'coach-sin-permiso', 'coach-panel'].forEach((id) => { $(id).hidden = id !== vista; });
  }

  /* Resumen de un cliente a partir de su tablero */
  function resumen(t) {
    const d = { perfil: null, dias: {}, checkins: [], records: [], vistas: [], ...t };
    const e = calcularEstado(d);
    const marcados = Object.keys(d.dias).filter((c) => TAREAS.some((x) => d.dias[c][x.id])).sort();
    const ultimo = marcados.length ? marcados[marcados.length - 1] : null;
    const diasSin = ultimo ? Math.round((deClave(hoy()) - deClave(ultimo)) / 86400000) : null;
    let cumplidos = 0;
    for (let i = 1; i <= 7; i++) if (diaCumplido(d, aClave(sumarDias(new Date(), -i)))) cumplidos++;
    const reportes = [...d.checkins].sort((a, b) => b.fecha.localeCompare(a.fecha));
    return {
      id: t.id,
      nombre: d.perfil ? d.perfil.nombre : '(sin perfil)',
      email: t.email || '',
      nivel: e.nivel.nombre,
      puntos: e.puntos,
      racha: e.rachas.actual,
      semana: Math.round((cumplidos / 7) * 100),
      diasSin,
      alerta: diasSin == null || diasSin >= DIAS_ALERTA,
      pesoInicial: d.perfil ? d.perfil.pesoInicial : null,
      pesoActual: e.pesoActual,
      pesoMeta: d.perfil ? d.perfil.pesoMeta : null,
      menu: d.perfil && d.perfil.menu && typeof nombreMenu === 'function'
        ? ['proteinas', 'carbohidratos', 'grasas'].map((g) => (d.perfil.menu[g] || []).map((id) => nombreMenu(g, id)).join(', ')).join(' · ')
        : '',
      ultimoReporte: reportes.length ? reportes[0].fecha : null,
      insignias: INSIGNIAS.filter((i) => e.insignias[i.id]).length,
    };
  }

  const haceDias = (n) => (n == null ? 'Nunca' : n === 0 ? 'Hoy' : n === 1 ? 'Ayer' : `Hace ${n} días`);
  const fechaCorta = (c) => (c ? deClave(c).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }) : '—');

  async function cargarPanel() {
    $('coach-estado').textContent = 'Cargando clientes…';
    try {
      const lista = (await N.todosLosTableros()).map(resumen)
        .sort((a, b) => (b.alerta - a.alerta) || (b.diasSin || 0) - (a.diasSin || 0) || a.nombre.localeCompare(b.nombre));

      $('k-clientes').textContent = lista.length;
      $('k-riesgo').textContent = lista.filter((c) => c.alerta).length;
      $('k-racha').textContent = lista.length ? Math.round(lista.reduce((s, c) => s + c.racha, 0) / lista.length) : 0;
      $('k-semana').textContent = `${lista.length ? Math.round(lista.reduce((s, c) => s + c.semana, 0) / lista.length) : 0} %`;

      $('coach-filas').innerHTML = lista.map((c) => `
        <tr class="${c.alerta ? 'en-riesgo' : ''}">
          <td><strong>${esc(c.nombre)}</strong><small>${esc(c.email)}</small><small class="menu-coach">${c.menu ? '🍽️ ' + esc(c.menu) : 'Sin menú todavía'}</small></td>
          <td>${esc(c.nivel)}<small>${c.puntos.toLocaleString('es-CO')} puntos · ${c.insignias} insignias</small></td>
          <td>${c.racha} días</td>
          <td>${c.semana} %</td>
          <td>${c.alerta ? '<span class="alerta">' : ''}${haceDias(c.diasSin)}${c.alerta ? '</span>' : ''}</td>
          <td>${fmt(c.pesoInicial)} → <strong>${fmt(c.pesoActual)}</strong> → ${fmt(c.pesoMeta)} kg<small>Último reporte: ${fechaCorta(c.ultimoReporte)}</small></td>
        </tr>`).join('') || '<tr><td colspan="6" class="texto-suave">Todavía no hay clientes con cuenta.</td></tr>';

      $('coach-estado').textContent = `Actualizado: ${new Date().toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' })}`;
    } catch (e) {
      if (e && e.code === 'permission-denied') { mostrar('coach-sin-permiso'); return; }
      $('coach-estado').textContent = 'No se pudieron cargar los clientes. Revisa tu conexión.';
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    $('anio').textContent = new Date().getFullYear();
    if (!N) { mostrar('coach-sin-config'); return; }

    $('coach-google').addEventListener('click', () => {
      $('coach-error').hidden = true;
      N.entrarConGoogle().catch((e) => { $('coach-error').textContent = N.traducir(e); $('coach-error').hidden = false; });
    });
    document.querySelectorAll('[data-salir]').forEach((b) => b.addEventListener('click', () => N.salir()));
    $('coach-actualizar').addEventListener('click', cargarPanel);

    N.alCambiarUsuario((u) => {
      if (!u) { mostrar('coach-acceso'); return; }
      // El permiso lo deciden las reglas de Firestore: si la cuenta no es la del coach, la lectura se rechaza.
      $('coach-otro-correo').textContent = u.email || '';
      $('coach-correo').textContent = u.email;
      mostrar('coach-panel');
      cargarPanel();
    });
  });
})();
