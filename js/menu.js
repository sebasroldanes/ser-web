/* ==========================================================
   SER — Arma tu menú
   El cliente elige 3 proteínas, 3 carbohidratos y 3 grasas de
   10 opciones cada uno. Se guarda en datos.perfil.menu y Sebas
   lo ve en el panel del coach para armar el plan.
   Cada opción indica qué alimentos del registro de comidas
   (js/comidas.js) corresponden a ella, para mostrarlos primero.
   Usa variables de tablero.js: datos, usuario, guardar(), pintar(), celebrar().
   ========================================================== */

const MENU_OPCIONES = {
  proteinas: {
    titulo: 'Proteínas', porcion: '1 palma de la mano',
    opciones: [
      { id: 'pollo', nombre: 'Pollo', icono: '🍗', registro: ['Pechuga de pollo'] },
      { id: 'res', nombre: 'Carne de res', icono: '🥩', registro: ['Carne de res magra'] },
      { id: 'cerdo', nombre: 'Cerdo', icono: '🐖', registro: ['Lomo de cerdo'] },
      { id: 'pescado', nombre: 'Pescado', icono: '🐟', registro: ['Pescado blanco (tilapia, merluza)'] },
      { id: 'atun', nombre: 'Atún', icono: '🥫', registro: ['Atún en agua'] },
      { id: 'huevo', nombre: 'Huevo', icono: '🥚', registro: ['Huevo entero', 'Clara de huevo'] },
      { id: 'salmon', nombre: 'Salmón', icono: '🍣', registro: ['Salmón'] },
      { id: 'molida', nombre: 'Carne molida', icono: '🍔', registro: ['Carne molida'] },
      { id: 'pavo', nombre: 'Pavo', icono: '🦃', registro: ['Pechuga de pavo'] },
      { id: 'whey', nombre: 'Proteína en polvo', icono: '🥤', registro: ['Proteína en polvo'] },
    ],
  },
  carbohidratos: {
    titulo: 'Carbohidratos', porcion: '1 puño (1 taza)',
    opciones: [
      { id: 'arroz', nombre: 'Arroz', icono: '🍚', registro: ['Arroz blanco', 'Arroz integral'] },
      { id: 'arepa', nombre: 'Arepa', icono: '🫓', registro: ['Arepa de maíz'] },
      { id: 'papa', nombre: 'Papa', icono: '🥔', registro: ['Papa cocida'] },
      { id: 'platano', nombre: 'Plátano', icono: '🍌', registro: ['Plátano maduro asado', 'Patacón'] },
      { id: 'avena', nombre: 'Avena', icono: '🥣', registro: ['Avena en hojuelas'] },
      { id: 'pasta', nombre: 'Pasta', icono: '🍝', registro: ['Pasta'] },
      { id: 'yuca', nombre: 'Yuca', icono: '🌿', registro: ['Yuca cocida'] },
      { id: 'pan', nombre: 'Pan integral', icono: '🍞', registro: ['Pan integral', 'Pan tajado'] },
      { id: 'frijoles', nombre: 'Fríjoles o lentejas', icono: '🫘', registro: ['Fríjoles o lentejas'] },
      { id: 'frutas', nombre: 'Frutas', icono: '🍓', registro: ['Banano', 'Manzana', 'Fresas', 'Papaya'] },
    ],
  },
  grasas: {
    titulo: 'Grasas', porcion: '1 pulgar (1 cucharada)',
    opciones: [
      { id: 'aguacate', nombre: 'Aguacate', icono: '🥑', registro: ['Aguacate'] },
      { id: 'oliva', nombre: 'Aceite de oliva', icono: '🫒', registro: ['Aceite de oliva'] },
      { id: 'mani', nombre: 'Maní', icono: '🥜', registro: ['Maní o almendras'] },
      { id: 'almendras', nombre: 'Almendras', icono: '🌰', registro: ['Maní o almendras'] },
      { id: 'mantequilla', nombre: 'Mantequilla de maní', icono: '🥄', registro: ['Mantequilla de maní'] },
      { id: 'queso', nombre: 'Queso', icono: '🧀', registro: ['Queso campesino'] },
      { id: 'yema', nombre: 'Yema de huevo', icono: '🍳', registro: ['Yema de huevo'] },
      { id: 'coco', nombre: 'Coco', icono: '🥥', registro: ['Coco rallado'] },
      { id: 'chia', nombre: 'Chía o linaza', icono: '🌱', registro: ['Chía o linaza'] },
      { id: 'nueces', nombre: 'Nueces', icono: '🫐', registro: ['Nueces'] },
    ],
  },
};
const MENU_GRUPOS = ['proteinas', 'carbohidratos', 'grasas'];
const MENU_POR_GRUPO = 3;

/* Nombre legible de una opción guardada */
function nombreMenu(grupo, id) {
  const op = (MENU_OPCIONES[grupo] || { opciones: [] }).opciones.find((o) => o.id === id);
  return op ? op.nombre : id;
}

/* Nombres del registro de comidas que el cliente marcó como favoritos */
function favoritosDelMenu(menu) {
  if (!menu) return [];
  const nombres = [];
  MENU_GRUPOS.forEach((g) => (menu[g] || []).forEach((id) => {
    const op = MENU_OPCIONES[g].opciones.find((o) => o.id === id);
    if (op) op.registro.forEach((n) => { if (!nombres.includes(n)) nombres.push(n); });
  }));
  return nombres;
}

(function () {
  const $ = (id) => document.getElementById(id);
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let editando = false;
  let paso = 0; // 0, 1, 2 = grupos; 3 = resumen
  let eleccion = { proteinas: [], carbohidratos: [], grasas: [] };

  const menuGuardado = () => (datos.perfil && datos.perfil.menu) || null;
  const completo = (m) => !!m && MENU_GRUPOS.every((g) => Array.isArray(m[g]) && m[g].length === MENU_POR_GRUPO);

  function ejemplos(m) {
    return [0, 1, 2].map((i) => MENU_GRUPOS.map((g) => nombreMenu(g, m[g][i])));
  }

  function htmlResumen(m) {
    const grupos = MENU_GRUPOS.map((g) => `
      <div class="menu-grupo">
        <h4>${MENU_OPCIONES[g].titulo} <small>· ${MENU_OPCIONES[g].porcion}</small></h4>
        <div class="menu-etiquetas">${m[g].map((id) => {
          const op = MENU_OPCIONES[g].opciones.find((o) => o.id === id) || { icono: '', nombre: id };
          return `<span class="menu-etiqueta">${op.icono} ${esc(op.nombre)}</span>`;
        }).join('')}</div>
      </div>`).join('');
    const platos = ejemplos(m).map(([p, c, g], i) =>
      `<li><strong>Plato ${i + 1}:</strong> ${esc(p)} + ${esc(c)} + ${esc(g)}</li>`).join('');
    return `${grupos}
      <div class="menu-platos">
        <h4>Ideas de platos con tu menú</h4>
        <ul>${platos}</ul>
        <p class="nota">Cada plato: 1 palma de proteína, 1 puño de carbohidrato y 1 pulgar de grasa. Sebas ajusta las porciones exactas en tu plan.</p>
      </div>`;
  }

  function pintarPaso() {
    const cuerpo = $('menu-cuerpo');
    $('menu-progreso').hidden = false;
    $('menu-progreso').innerHTML = MENU_GRUPOS.map((g, i) =>
      `<span class="menu-progreso__paso${i === paso ? ' activo' : ''}${i < paso ? ' hecho' : ''}">${i + 1}. ${MENU_OPCIONES[g].titulo}</span>`).join('')
      + `<span class="menu-progreso__paso${paso === 3 ? ' activo' : ''}">4. Tu menú</span>`;

    if (paso === 3) {
      cuerpo.innerHTML = `<p class="texto-suave">Así queda tu menú. Puedes guardarlo o volver para cambiar algo.</p>${htmlResumen(eleccion)}`;
      $('menu-atras').hidden = false;
      $('menu-siguiente').textContent = 'Guardar mi menú';
      $('menu-siguiente').disabled = false;
      $('menu-estado').textContent = '';
      return;
    }
    const g = MENU_GRUPOS[paso];
    const elegidas = eleccion[g];
    cuerpo.innerHTML = `
      <p class="texto-suave">Elige las <strong>${MENU_POR_GRUPO} ${MENU_OPCIONES[g].titulo.toLowerCase()}</strong> que más te gustan.</p>
      <div class="menu-opciones" role="group" aria-label="${esc(MENU_OPCIONES[g].titulo)}">
        ${MENU_OPCIONES[g].opciones.map((o) => {
          const on = elegidas.includes(o.id);
          return `<button type="button" class="menu-opcion${on ? ' activa' : ''}" data-op="${o.id}" aria-pressed="${on}">
            <span class="menu-opcion__icono" aria-hidden="true">${o.icono}</span><span>${esc(o.nombre)}</span></button>`;
        }).join('')}
      </div>`;
    $('menu-estado').textContent = `${elegidas.length} de ${MENU_POR_GRUPO} elegidas`;
    $('menu-atras').hidden = paso === 0;
    $('menu-siguiente').textContent = 'Siguiente';
    $('menu-siguiente').disabled = elegidas.length !== MENU_POR_GRUPO;
  }

  window.pintarMenu = function () {
    const panel = $('menu');
    if (!panel) return;
    const disponible = !!(usuario && datos.perfil);
    panel.hidden = !disponible;
    if (!disponible) return;
    const m = menuGuardado();
    const listo = completo(m);
    $('menu-pendiente').hidden = listo;

    if (editando) { $('menu-acciones').hidden = false; $('menu-cambiar').hidden = true; return; }
    $('menu-progreso').hidden = true;
    $('menu-estado').textContent = '';
    if (listo) {
      $('menu-cuerpo').innerHTML = htmlResumen(m);
      $('menu-acciones').hidden = true;
      $('menu-cambiar').hidden = false;
      $('menu-cambiar').textContent = 'Cambiar mi menú';
    } else {
      $('menu-cuerpo').innerHTML = '<p class="texto-suave">Cuéntanos qué te gusta comer: elige 3 proteínas, 3 carbohidratos y 3 grasas. Con eso Sebas arma tu plan de alimentación a tu gusto. Toma menos de un minuto.</p>';
      $('menu-acciones').hidden = true;
      $('menu-cambiar').hidden = false;
      $('menu-cambiar').textContent = 'Armar mi menú';
    }
  };

  function empezar() {
    const m = menuGuardado();
    eleccion = completo(m)
      ? { proteinas: [...m.proteinas], carbohidratos: [...m.carbohidratos], grasas: [...m.grasas] }
      : { proteinas: [], carbohidratos: [], grasas: [] };
    editando = true; paso = 0;
    $('menu-acciones').hidden = false;
    $('menu-cambiar').hidden = true;
    pintarPaso();
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!$('menu')) return;

    $('menu-cambiar').addEventListener('click', empezar);

    $('menu-cuerpo').addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-op]');
      if (!b || paso > 2) return;
      const lista = eleccion[MENU_GRUPOS[paso]];
      const i = lista.indexOf(b.dataset.op);
      if (i >= 0) lista.splice(i, 1);
      else if (lista.length < MENU_POR_GRUPO) lista.push(b.dataset.op);
      else { $('menu-estado').textContent = `Ya elegiste ${MENU_POR_GRUPO}. Quita una para cambiarla.`; return; }
      pintarPaso();
    });

    $('menu-atras').addEventListener('click', () => { if (paso > 0) { paso -= 1; pintarPaso(); } });

    $('menu-siguiente').addEventListener('click', () => {
      if (paso < 3) {
        if (eleccion[MENU_GRUPOS[paso]].length !== MENU_POR_GRUPO) return;
        paso += 1; pintarPaso();
        $('menu').scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      const primeraVez = !completo(menuGuardado());
      datos.perfil.menu = { ...eleccion, actualizado: hoy() };
      editando = false;
      guardar();
      pintar();
      celebrar(primeraVez ? '¡Tu menú SER está listo! Sebas lo usará para tu plan.' : 'Menú actualizado.');
    });

    $('menu-cancelar').addEventListener('click', () => { editando = false; pintar(); });
  });
})();
