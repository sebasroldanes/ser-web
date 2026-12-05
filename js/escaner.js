/* ==========================================================
   SER — Escáner de platos con inteligencia artificial
   El cliente toma una foto, la IA estima alimentos, porciones
   y macronutrientes, el cliente ajusta y guarda en su día.
   La foto NO se guarda: solo se envía para analizarla.
   Usa variables de tablero.js: datos, usuario, diaSeleccionado,
   guardar(), pintar(), celebrar(), hoy(), deClave().
   ========================================================== */

(function () {
  const $ = (id) => document.getElementById(id);
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (n) => Math.round(Number(n) || 0);
  const LADO_MAXIMO = 1024; // la foto se reduce antes de enviarla

  let imagen = null;      // { data, mimeType }
  let analisis = null;    // { descripcion, consejo, items: [{ nombre, gramos, porGramo: { kcal, proteina, carbohidratos, grasas } }] }
  let ocupado = false;

  /* ---------- Foto: reducir tamaño y pasar a base64 ---------- */
  function prepararFoto(archivo) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(archivo);
      const img = new Image();
      img.onload = () => {
        const escala = Math.min(1, LADO_MAXIMO / Math.max(img.width, img.height));
        const lienzo = document.createElement('canvas');
        lienzo.width = Math.round(img.width * escala);
        lienzo.height = Math.round(img.height * escala);
        lienzo.getContext('2d').drawImage(img, 0, 0, lienzo.width, lienzo.height);
        const dataUrl = lienzo.toDataURL('image/jpeg', 0.82);
        URL.revokeObjectURL(url);
        resolve({ dataUrl, data: dataUrl.split(',')[1], mimeType: 'image/jpeg' });
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('foto')); };
      img.src = url;
    });
  }

  /* ---------- Cálculos ---------- */
  const valoresDe = (item) => ({
    kcal: num(item.porGramo.kcal * item.gramos),
    proteina: num(item.porGramo.proteina * item.gramos),
    carbohidratos: num(item.porGramo.carbohidratos * item.gramos),
    grasas: num(item.porGramo.grasas * item.gramos),
  });
  function sumar(lista) {
    return lista.reduce((t, v) => ({
      kcal: t.kcal + v.kcal, proteina: t.proteina + v.proteina,
      carbohidratos: t.carbohidratos + v.carbohidratos, grasas: t.grasas + v.grasas,
    }), { kcal: 0, proteina: 0, carbohidratos: 0, grasas: 0 });
  }

  /* ---------- Resultado del análisis ---------- */
  function pintarResultado() {
    $('plato-resultado').hidden = !analisis;
    if (!analisis) return;
    $('plato-descripcion').textContent = analisis.descripcion;
    $('plato-consejo').textContent = analisis.consejo;
    $('plato-filas').innerHTML = analisis.items.map((it, i) => {
      const v = valoresDe(it);
      return `<tr>
        <td>${esc(it.nombre)}<label class="gramos"><input type="number" min="0" inputmode="numeric" value="${num(it.gramos)}" data-i="${i}" aria-label="Gramos de ${esc(it.nombre)}"> g</label></td>
        <td>${v.kcal}</td><td>${v.proteina}</td><td>${v.carbohidratos}</td><td>${v.grasas}</td>
        <td><button type="button" class="quitar" data-quitar="${i}" aria-label="Quitar ${esc(it.nombre)}">×</button></td>
      </tr>`;
    }).join('');
    const t = sumar(analisis.items.map(valoresDe));
    $('pt-kcal').textContent = t.kcal;
    $('pt-p').textContent = `${t.proteina} g`;
    $('pt-c').textContent = `${t.carbohidratos} g`;
    $('pt-g').textContent = `${t.grasas} g`;
  }

  /* ---------- Comidas del día seleccionado ---------- */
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

    const esHoy = diaSeleccionado === hoy();
    const fecha = deClave(diaSeleccionado).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
    $('dia-comidas-titulo').textContent = esHoy ? 'Lo que he comido hoy' : `Lo que comí el ${fecha}`;

    const comidas = comidasDelDia();
    const total = sumar(comidas.map((c) => c.total));
    const meta = Number(datos.perfil.metaKcal) || 0;
    $('dia-meta-caja').hidden = !meta && !comidas.length;
    $('dia-kcal-barra').style.width = meta ? `${Math.min(100, (total.kcal / meta) * 100)}%` : '0%';
    $('dia-kcal-texto').textContent = meta
      ? `${total.kcal.toLocaleString('es-CO')} de ${meta.toLocaleString('es-CO')} kcal · Proteína ${total.proteina} g · Carbohidratos ${total.carbohidratos} g · Grasas ${total.grasas} g`
      : `${total.kcal.toLocaleString('es-CO')} kcal · Proteína ${total.proteina} g · Carbohidratos ${total.carbohidratos} g · Grasas ${total.grasas} g`;
    if (meta && document.activeElement !== $('meta-kcal')) $('meta-kcal').value = meta;

    $('dia-comidas').innerHTML = comidas.map((c, i) => `
      <li><span>${esc(c.hora)}</span><div style="flex: 1">${esc(c.descripcion)}<small class="texto-suave" style="display: block">${c.total.kcal} kcal · P ${c.total.proteina} g · C ${c.total.carbohidratos} g · G ${c.total.grasas} g</small></div>
      <button type="button" class="boton--texto" data-borrar-comida="${i}">Quitar</button></li>`).join('')
      || '<li class="texto-suave">Todavía no has registrado comidas este día.</li>';
  };

  function estado(texto) { $('plato-estado').textContent = texto; }

  function reiniciar() {
    imagen = null; analisis = null;
    $('plato-foto').value = ''; $('plato-nota').value = '';
    $('plato-vista').hidden = true; $('plato-analizar').disabled = true;
    estado(''); pintarResultado();
  }

  /* ---------- Eventos ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    if (!$('escaner')) return;

    $('plato-foto').addEventListener('change', async (ev) => {
      const archivo = ev.target.files && ev.target.files[0];
      if (!archivo) return;
      analisis = null; pintarResultado();
      try {
        const foto = await prepararFoto(archivo);
        imagen = { data: foto.data, mimeType: foto.mimeType };
        $('plato-vista').src = foto.dataUrl;
        $('plato-vista').hidden = false;
        $('plato-analizar').disabled = false;
        estado('Foto lista. Toca «Analizar mi plato».');
      } catch (e) {
        estado('No se pudo leer la foto. Intenta con otra imagen.');
      }
    });

    $('plato-analizar').addEventListener('click', async () => {
      if (!imagen || ocupado) return;
      ocupado = true;
      $('plato-analizar').disabled = true;
      estado('Analizando tu plato… esto tarda unos segundos.');
      try {
        const r = await window.SERNube.analizarPlato(imagen, $('plato-nota').value.trim());
        if (!r || !r.es_comida || !Array.isArray(r.alimentos) || !r.alimentos.length) {
          estado('No encontré comida en la foto. Intenta con una foto del plato completo, desde arriba y con buena luz.');
          return;
        }
        analisis = {
          descripcion: String(r.descripcion || 'Mi plato').slice(0, 120),
          consejo: r.consejo ? String(r.consejo).slice(0, 200) : '',
          items: r.alimentos.slice(0, 15).map((a) => {
            const g = Math.max(1, Number(a.gramos) || 100);
            return {
              nombre: String(a.nombre || 'Alimento').slice(0, 60),
              gramos: g,
              porGramo: {
                kcal: (Number(a.kcal) || 0) / g, proteina: (Number(a.proteina) || 0) / g,
                carbohidratos: (Number(a.carbohidratos) || 0) / g, grasas: (Number(a.grasas) || 0) / g,
              },
            };
          }),
        };
        const confianza = { alta: 'alta', media: 'media', baja: 'baja' }[r.confianza] || 'media';
        estado(`Listo. Confianza de la estimación: ${confianza}. Ajusta los gramos si algo no coincide con tu plato.`);
        pintarResultado();
      } catch (e) {
        const codigo = String((e && ((e.code || '') + ' ' + (e.message || ''))) || '');
        if (/api-not-enabled|not.?enabled|SERVICE_DISABLED|PERMISSION_DENIED|403/i.test(codigo)) {
          estado('El escáner todavía no está activado en Firebase. Avísale a Sebas.');
        } else if (/App Check/i.test(codigo)) {
          estado('El escáner está en mantenimiento por seguridad. Vuelve a intentarlo más tarde.');
        } else if (/quota|429|RESOURCE_EXHAUSTED/i.test(codigo)) {
          estado('Hay muchas consultas en este momento. Intenta de nuevo en un minuto.');
        } else {
          estado('No se pudo analizar la foto. Revisa tu conexión e inténtalo de nuevo.');
        }
        console.error('[SER escáner]', e);
        const detalle = document.createElement('small');
        detalle.className = 'nota';
        detalle.style.display = 'block';
        const st = e && e.customErrorData ? ` [${e.customErrorData.status || ''} ${e.customErrorData.statusText || ''}]` : '';
        detalle.textContent = 'Detalle técnico: ' + ((e && e.code) || '') + st + ' — ' + String((e && e.message) || '').slice(0, 400);
        $('plato-estado').appendChild(detalle);
      } finally {
        ocupado = false;
        $('plato-analizar').disabled = !imagen;
      }
    });

    $('plato-filas').addEventListener('input', (ev) => {
      const i = ev.target.dataset.i;
      if (i == null || !analisis) return;
      analisis.items[i].gramos = Math.max(0, Number(ev.target.value) || 0);
      const fila = ev.target.closest('tr').children;
      const v = valoresDe(analisis.items[i]);
      fila[1].textContent = v.kcal; fila[2].textContent = v.proteina; fila[3].textContent = v.carbohidratos; fila[4].textContent = v.grasas;
      const t = sumar(analisis.items.map(valoresDe));
      $('pt-kcal').textContent = t.kcal; $('pt-p').textContent = `${t.proteina} g`;
      $('pt-c').textContent = `${t.carbohidratos} g`; $('pt-g').textContent = `${t.grasas} g`;
    });
    $('plato-filas').addEventListener('click', (ev) => {
      const i = ev.target.dataset.quitar;
      if (i == null || !analisis) return;
      analisis.items.splice(Number(i), 1);
      if (!analisis.items.length) analisis = null;
      pintarResultado();
    });

    $('plato-guardar').addEventListener('click', () => {
      if (!analisis) return;
      const items = analisis.items.filter((it) => it.gramos > 0).map((it) => ({ nombre: it.nombre, gramos: num(it.gramos), ...valoresDe(it) }));
      if (!items.length) return;
      const d = datos.dias[diaSeleccionado] || (datos.dias[diaSeleccionado] = {});
      if (!Array.isArray(d.comidas)) d.comidas = [];
      const ahora = new Date();
      d.comidas.push({
        hora: diaSeleccionado === hoy() ? ahora.toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' }) : '—',
        descripcion: analisis.descripcion,
        items,
        total: sumar(items),
      });
      guardar();
      reiniciar();
      pintar();
      celebrar('Comida guardada en tu día.');
    });
    $('plato-descartar').addEventListener('click', reiniciar);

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
  });
})();
