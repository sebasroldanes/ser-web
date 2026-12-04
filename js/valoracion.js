/* ==========================================================
   SER — Valoración gratuita
   Formulario de 5 preguntas + nombre. Al enviar, abre WhatsApp
   con las respuestas ordenadas y un plan sugerido.
   ========================================================== */

(function () {
  const form = document.getElementById('form-valoracion');
  if (!form) return;

  const TOTAL = 6;
  let paso = 1;
  const $ = (id) => document.getElementById(id);
  const valor = (nombre) => (form.querySelector(`input[name="${nombre}"]:checked`) || {}).value || '';

  /* Plan sugerido según las respuestas (Sebas puede ajustar estas reglas) */
  function planSugerido() {
    const elegido = valor('plan');
    if (elegido && elegido !== 'No estoy seguro') return elegido;
    if (valor('objetivo') === 'Prepararme para una competencia') return 'SER Competidor';
    if (valor('lesion') === 'Sí' || valor('nivel') === 'Avanzado' || Number(valor('dias')) >= 5) return 'SER Pro';
    if (valor('nivel') === 'Principiante') return 'SER Básico';
    return 'SER Pro';
  }

  /* Validación de cada paso */
  function validar(n) {
    switch (n) {
      case 1: return valor('objetivo') ? '' : 'Elige tu objetivo principal.';
      case 2: return valor('nivel') ? '' : 'Elige tu nivel de entrenamiento.';
      case 3:
        if (!valor('dias')) return 'Elige cuántos días puedes entrenar.';
        return valor('lugar') ? '' : 'Elige dónde vas a entrenar.';
      case 4:
        if (!valor('lesion')) return 'Indica si tienes alguna lesión o condición médica.';
        if (valor('lesion') === 'Sí' && !$('val-lesion-texto').value.trim()) return 'Cuéntame brevemente cuál es tu lesión o condición.';
        return '';
      case 5: return valor('plan') ? '' : 'Elige el tipo de acompañamiento que buscas.';
      case 6:
        if (!$('val-nombre').value.trim()) return 'Escribe tu nombre.';
        return $('val-autorizo').checked ? '' : 'Para enviar tu valoración, necesito tu autorización para usar estos datos.';
      default: return '';
    }
  }

  function lesionTexto() {
    return valor('lesion') === 'Sí' ? `Sí: ${$('val-lesion-texto').value.trim()}` : 'No';
  }

  function mostrarResumen() {
    const filas = [
      ['Objetivo', valor('objetivo')],
      ['Nivel', valor('nivel')],
      ['Entrenamiento', `${valor('dias')} días por semana, ${valor('lugar')}`],
      ['Lesiones o condiciones', lesionTexto()],
      ['Acompañamiento', valor('plan')],
    ];
    const caja = $('val-resumen');
    caja.textContent = '';
    filas.forEach(([k, v]) => {
      const p = document.createElement('p');
      const b = document.createElement('strong');
      b.textContent = `${k}: `;
      p.append(b, v);
      caja.append(p);
    });
    const rec = document.createElement('p');
    rec.className = 'resumen-val__plan';
    rec.textContent = `Plan sugerido para ti: ${planSugerido()}`;
    caja.append(rec);
  }

  function irA(n) {
    paso = n;
    form.querySelectorAll('.paso-val').forEach((f) => { f.hidden = Number(f.dataset.paso) !== n; });
    $('val-paso-texto').textContent = `Paso ${n} de ${TOTAL}`;
    $('val-barra').style.width = `${(n / TOTAL) * 100}%`;
    $('val-atras').hidden = n === 1;
    $('val-siguiente').hidden = n === TOTAL;
    $('val-enviar').hidden = n !== TOTAL;
    $('val-error').hidden = true;
    if (n === TOTAL) mostrarResumen();
    const primero = form.querySelector(`.paso-val[data-paso="${n}"] input, .paso-val[data-paso="${n}"] textarea`);
    if (primero) primero.focus({ preventScroll: true });
  }

  function error(texto) {
    $('val-error').textContent = texto;
    $('val-error').hidden = !texto;
    return !texto;
  }

  /* Avanza solo al elegir una opción en las preguntas de una sola respuesta */
  form.addEventListener('change', (ev) => {
    const t = ev.target;
    if (t.name === 'lesion') {
      $('val-lesion-detalle').hidden = t.value !== 'Sí';
      if (t.value === 'Sí') $('val-lesion-texto').focus();
    }
    if (['objetivo', 'nivel', 'plan'].includes(t.name) || (t.name === 'lesion' && t.value === 'No')) {
      setTimeout(() => { if (error(validar(paso))) irA(paso + 1); }, 250);
    }
    if ((t.name === 'dias' || t.name === 'lugar') && valor('dias') && valor('lugar')) {
      setTimeout(() => irA(4), 250);
    }
  });

  /* Al corregir algo, se borra el mensaje de error */
  form.addEventListener('input', () => { $('val-error').hidden = true; });

  $('val-siguiente').addEventListener('click', () => { if (error(validar(paso))) irA(paso + 1); });
  $('val-atras').addEventListener('click', () => irA(paso - 1));

  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    if (!error(validar(6))) return;
    const mensaje = [
      'Hola, Sebas. Quiero mi valoración gratuita.',
      '',
      `*Nombre:* ${$('val-nombre').value.trim()}`,
      `*Objetivo:* ${valor('objetivo')}`,
      `*Nivel:* ${valor('nivel')}`,
      `*Entrenamiento:* ${valor('dias')} días por semana, ${valor('lugar')}`,
      `*Lesiones o condiciones:* ${lesionTexto()}`,
      `*Acompañamiento que busco:* ${valor('plan')}`,
      `*Plan sugerido por la página:* ${planSugerido()}`,
      '',
      'Autorizo el uso de estos datos para preparar mi valoración.',
    ].join('\n');
    window.open(enlaceWhatsApp(mensaje), '_blank', 'noopener');
  });
})();
