/* ==========================================================
   SER — Registro de comidas por porciones
   El cliente elige alimentos y porciones; la página calcula una
   aproximación de calorías y macronutrientes y la guarda en su día.
   Valores por porción estándar (aproximados, cocidos salvo que
   se indique). Sebas puede ajustar o agregar alimentos aquí.
   Usa variables de tablero.js: datos, usuario, diaSeleccionado,
   guardar(), pintar(), celebrar(), hoy(), deClave().
   ========================================================== */

/* [nombre, porción, kcal, proteína, carbohidratos, grasas] */
const ALIMENTOS = {
  'Proteínas': [
    ['Pechuga de pollo', '1 palma (120 g)', 200, 37, 0, 4],
    ['Carne de res magra', '1 palma (120 g)', 250, 32, 0, 13],
    ['Carne molida', '1 palma (120 g)', 290, 29, 0, 19],
    ['Lomo de cerdo', '1 palma (120 g)', 240, 33, 0, 11],
    ['Pescado blanco (tilapia, merluza)', '1 palma (120 g)', 155, 32, 0, 3],
    ['Salmón', '1 palma (120 g)', 250, 27, 0, 15],
    ['Atún en agua', '1 lata escurrida', 130, 29, 0, 1],
    ['Huevo entero', '1 unidad', 72, 6, 0, 5],
    ['Clara de huevo', '1 unidad', 17, 4, 0, 0],
    ['Salchicha', '1 unidad', 130, 5, 1, 12],
    ['Proteína en polvo', '1 scoop (30 g)', 120, 24, 3, 2],
    ['Pechuga de pavo', '1 palma (120 g)', 165, 35, 0, 2],
  ],
  'Carbohidratos': [
    ['Arroz blanco', '1 taza / 1 puño', 205, 4, 45, 0],
    ['Arroz integral', '1 taza / 1 puño', 215, 5, 45, 2],
    ['Arepa de maíz', '1 mediana', 160, 3, 32, 2],
    ['Pan tajado', '1 tajada', 70, 2, 13, 1],
    ['Pan integral', '1 tajada', 70, 4, 12, 1],
    ['Papa cocida', '1 mediana', 130, 3, 30, 0],
    ['Yuca cocida', '1 trozo (100 g)', 160, 1, 38, 0],
    ['Plátano maduro asado', '½ unidad', 120, 1, 32, 0],
    ['Patacón', '1 unidad', 110, 1, 15, 5],
    ['Pasta', '1 taza / 1 puño', 220, 8, 43, 1],
    ['Avena en hojuelas', '½ taza (cruda)', 150, 5, 27, 3],
    ['Fríjoles o lentejas', '1 taza', 230, 16, 40, 1],
  ],
  'Frutas y verduras': [
    ['Banano', '1 mediano', 105, 1, 27, 0],
    ['Manzana', '1 mediana', 95, 0, 25, 0],
    ['Fresas', '1 taza', 50, 1, 12, 0],
    ['Papaya', '1 taza', 55, 1, 14, 0],
    ['Ensalada de verduras (sin salsa)', '1 taza', 25, 1, 5, 0],
    ['Verduras cocidas', '1 taza', 55, 4, 11, 0],
  ],
  'Grasas': [
    ['Aguacate', '¼ de unidad', 80, 1, 4, 7],
    ['Aceite', '1 cucharada / 1 pulgar', 120, 0, 0, 14],
    ['Aceite de oliva', '1 cucharada / 1 pulgar', 120, 0, 0, 14],
    ['Mantequilla de maní', '1 cucharada / 1 pulgar', 95, 4, 3, 8],
    ['Maní o almendras', '1 puñado (28 g)', 165, 6, 6, 14],
    ['Queso campesino', '1 tajada (30 g)', 85, 6, 1, 6],
    ['Nueces', '1 puñado (28 g)', 185, 4, 4, 18],
    ['Yema de huevo', '1 unidad', 55, 3, 0, 5],
    ['Coco rallado', '2 cucharadas (10 g)', 65, 1, 2, 6],
    ['Chía o linaza', '1 cucharada', 60, 2, 5, 4],
  ],
  'Lácteos y bebidas': [
    ['Leche entera', '1 vaso (240 ml)', 150, 8, 12, 8],
    ['Leche descremada', '1 vaso (240 ml)', 85, 8, 12, 0],
    ['Yogur griego natural', '1 vaso (170 g)', 100, 17, 6, 1],
    ['Jugo natural con azúcar', '1 vaso', 140, 1, 34, 0],
    ['Gaseosa', '1 lata (350 ml)', 140, 0, 39, 0],
    ['Tinto con azúcar', '1 pocillo', 20, 0, 5, 0],
    ['Cerveza', '1 lata (330 ml)', 150, 2, 13, 0],
  ],
  'Comidas rápidas': [
    ['Empanada frita', '1 mediana', 250, 7, 25, 14],
    ['Buñuelo', '1 unidad', 160, 4, 16, 9],
    ['Pandebono', '1 unidad', 160, 5, 18, 8],
    ['Pizza', '1 porción', 285, 12, 36, 10],
    ['Hamburguesa', '1 sencilla', 500, 25, 40, 26],
    ['Papas a la francesa', '1 porción mediana', 365, 4, 48, 17],
    ['Chocolatina', '1 pequeña (40 g)', 210, 3, 24, 12],
  ],
};

(function () {
  const $ = (id) => document.getElementById(id);
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (n) => Math.round(Number(n) || 0);
  const fmtPorciones = (n) => String(n).replace('.', ',');

  /* Catálogo plano con id estable */
  const CATALOGO = [];
  Object.entries(ALIMENTOS).forEach(([cat, lista]) => lista.forEach(([nombre, porcion, kcal, p, c, g]) => {
    CATALOGO.push({ id: CATALOGO.length, cat, nombre, porcion, kcal, p, c, g });
  }));
  const sinTildes = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  const FAVORITOS = 'Mis favoritos';
  const favoritos = () => (typeof favoritosDelMenu === 'function' && typeof datos !== 'undefined' && datos.perfil)
    ? favoritosDelMenu(datos.perfil.menu) : [];
  const categorias = () => (favoritos().length ? [FAVORITOS] : []).concat(Object.keys(ALIMENTOS));
  let categoria = null;
  let categoriaManual = false;
  const plato = new Map(); // id -> porciones

  function sumar(lista) {
    return lista.reduce((t, v) => ({
      kcal: t.kcal + v.kcal, proteina: t.proteina + v.proteina,
      carbohidratos: t.carbohidratos + v.carbohidratos, grasas: t.grasas + v.grasas,
    }), { kcal: 0, proteina: 0, carbohidratos: 0, grasas: 0 });
  }
  const valores = (a, n) => ({ kcal: num(a.kcal * n), proteina: num(a.p * n), carbohidratos: num(a.c * n), grasas: num(a.g * n) });

  /* ---------- Lista de alimentos ---------- */
  function pintarCategorias() {
    const busca = $('comida-buscar').value.trim();
    if (!categoriaManual || !categoria || !categorias().includes(categoria)) categoria = categorias()[0];
    $('comida-categorias').innerHTML = categorias().map((c) =>
      `<button type="button" role="tab" class="chip${!busca && c === categoria ? ' chip--activo' : ''}" aria-selected="${!busca && c === categoria}" data-cat="${esc(c)}">${esc(c)}</button>`).join('');
  }

  function pintarLista() {
    const busca = sinTildes($('comida-buscar').value.trim());
    const favs = favoritos();
    const lista = busca ? CATALOGO.filter((a) => sinTildes(a.nombre).includes(busca))
      : categoria === FAVORITOS ? favs.map((n) => CATALOGO.find((a) => a.nombre === n)).filter(Boolean)
      : CATALOGO.filter((a) => a.cat === categoria);
    $('comida-lista').innerHTML = lista.map((a) => {
      const n = plato.get(a.id) || 0;
      return `<li class="alimento${n ? ' alimento--elegido' : ''}">
        <div class="alimento__info"><strong>${esc(a.nombre)}</strong><small>${esc(a.porcion)} · ${a.kcal} kcal</small></div>
        <div class="contador" role="group" aria-label="Porciones de ${esc(a.nombre)}">
          <button type="button" data-menos="${a.id}" aria-label="Quitar media porción" ${n ? '' : 'disabled'}>−</button>
          <span aria-live="polite">${fmtPorciones(n)}</span>
          <button type="button" data-mas="${a.id}" aria-label="Agregar porción">+</button>
        </div>
      </li>`;
    }).join('') || '<li class="texto-suave">No encontramos ese alimento. Prueba con otro nombre o elige el más parecido.</li>';
  }

  function pintarPlato() {
    const elegidos = [...plato.entries()].map(([id, n]) => ({ a: CATALOGO[id], n }));
    $('mi-plato').hidden = !elegidos.length;
    if (!elegidos.length) return;
    $('mi-plato-lista').innerHTML = elegidos.map(({ a, n }) =>
      `<li><span>${fmtPorciones(n)} × ${esc(a.nombre)}</span><span>${num(a.kcal * n)} kcal</span></li>`).join('');
    const t = sumar(elegidos.map(({ a, n }) => valores(a, n)));
    $('mp-kcal').textContent = t.kcal.toLocaleString('es-CO');
    $('mp-p').textContent = `${t.proteina} g`;
    $('mp-c').textContent = `${t.carbohidratos} g`;
    $('mp-g').textContent = `${t.grasas} g`;
  }

  function cambiar(id, delta) {
    const actual = plato.get(id) || 0;
    const n = actual === 0 && delta > 0 ? 1 : Math.max(0, Math.min(20, actual + delta));
    if (n) plato.set(id, n); else plato.delete(id);
    pintarLista(); pintarPlato(); estado('');
  }

  function estado(texto) { $('plato-estado').textContent = texto; }

  /* ---------- Comidas guardadas del día ---------- */
  function comidasDelDia() {
    const d = datos.dias[diaSeleccionado];
    return (d && Array.isArray(d.comidas)) ? d.comidas : [];
  }

  window.pintarEscaner = function () {
    const panel = $('escaner');
    if (!panel) return;
    const disponible = !!(window.SERNube && usuario && datos.perfil);
    panel.hidden = !disponible;
    if (!disponible) return;
    pintarCategorias(); pintarLista();

    const esHoy = diaSeleccionado === hoy();
    const fecha = deClave(diaSeleccionado).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
    $('dia-comidas-titulo').textContent = esHoy ? 'Lo que he comido hoy' : `Lo que comí el ${fecha}`;

    const comidas = comidasDelDia();
    const total = sumar(comidas.map((c) => c.total));
    const meta = Number(datos.perfil.metaKcal) || 0;
    $('dia-meta-caja').hidden = !meta && !comidas.length;
    $('dia-kcal-barra').style.width = meta ? `${Math.min(100, (total.kcal / meta) * 100)}%` : '0%';
    const macros = `Proteína ${total.proteina} g · Carbohidratos ${total.carbohidratos} g · Grasas ${total.grasas} g`;
    $('dia-kcal-texto').textContent = meta
      ? `${total.kcal.toLocaleString('es-CO')} de ${meta.toLocaleString('es-CO')} kcal · ${macros}`
      : `${total.kcal.toLocaleString('es-CO')} kcal · ${macros}`;
    if (meta && document.activeElement !== $('meta-kcal')) $('meta-kcal').value = meta;

    $('dia-comidas').innerHTML = comidas.map((c, i) => `
      <li><span>${esc(c.hora)}</span><div style="flex: 1">${esc(c.descripcion)}<small class="texto-suave" style="display: block">${c.total.kcal} kcal · P ${c.total.proteina} g · C ${c.total.carbohidratos} g · G ${c.total.grasas} g</small></div>
      <button type="button" class="boton--texto" data-borrar-comida="${i}">Quitar</button></li>`).join('')
      || '<li class="texto-suave">Todavía no has registrado comidas este día.</li>';
  };

  /* ---------- Eventos ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    if (!$('escaner')) return;
    pintarCategorias(); pintarLista();

    $('comida-categorias').addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-cat]');
      if (!b) return;
      categoria = b.dataset.cat;
      categoriaManual = true;
      $('comida-buscar').value = '';
      pintarCategorias(); pintarLista();
    });
    $('comida-buscar').addEventListener('input', () => { pintarCategorias(); pintarLista(); });

    $('comida-lista').addEventListener('click', (ev) => {
      const mas = ev.target.closest('[data-mas]');
      const menos = ev.target.closest('[data-menos]');
      if (mas) cambiar(Number(mas.dataset.mas), 0.5);
      if (menos) cambiar(Number(menos.dataset.menos), -0.5);
    });

    $('plato-guardar').addEventListener('click', () => {
      if (!plato.size) return;
      const items = [...plato.entries()].map(([id, n]) => {
        const a = CATALOGO[id];
        return { nombre: a.nombre, porciones: n, ...valores(a, n) };
      });
      const d = datos.dias[diaSeleccionado] || (datos.dias[diaSeleccionado] = {});
      if (!Array.isArray(d.comidas)) d.comidas = [];
      const momento = $('comida-momento').value;
      const resumen = items.map((it) => `${it.nombre} ×${fmtPorciones(it.porciones)}`).join(', ');
      d.comidas.push({
        hora: diaSeleccionado === hoy() ? new Date().toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' }) : '—',
        descripcion: `${momento}: ${resumen}`.slice(0, 200),
        items,
        total: sumar(items),
      });
      plato.clear();
      guardar();
      pintarLista(); pintarPlato();
      pintar();
      celebrar(`${momento} guardado en tu día.`);
    });
    $('plato-descartar').addEventListener('click', () => { plato.clear(); pintarLista(); pintarPlato(); });

    $('dia-comidas').addEventListener('click', (ev) => {
      const i = ev.target.dataset.borrarComida;
      if (i == null) return;
      comidasDelDia().splice(Number(i), 1);
      guardar();
      pintar();
    });

    $('form-meta-kcal').addEventListener('submit', (ev) => {
      ev.preventDefault();
      const meta = Number($('meta-kcal').value);
      if (!(meta >= 800 && meta <= 6000)) { estado('Escribe una meta entre 800 y 6.000 kcal.'); return; }
      datos.perfil.metaKcal = Math.round(meta);
      guardar();
      pintar();
      celebrar('Meta diaria guardada.');
    });

    /* Hora sugerida según el momento del día */
    const h = new Date().getHours();
    $('comida-momento').value = h < 10 ? 'Desayuno' : h < 12 ? 'Media mañana' : h < 15 ? 'Almuerzo' : h < 18 ? 'Algo' : 'Cena';
  });
})();
