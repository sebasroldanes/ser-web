/* ==========================================================
   SER — Muñeco animado para la biblioteca de ejercicios
   Cada ejercicio define dos posturas (A y B) con ángulos absolutos.
   Convención de ángulos (grados): 0 = hacia abajo, 90 = hacia
   adelante (derecha), 180 = hacia arriba, -90 = hacia atrás.
   Tronco: 0 = erguido, 90 = horizontal con la cabeza adelante,
   -90 = horizontal con la cabeza atrás (acostado boca arriba).
   Cada extremidad lleva [lado lejano, lado cercano].
   ========================================================== */
window.SERMuneco = (function () {
  const L = { tronco: 50, cuello: 7, cabeza: 11, brazo: 29, antebrazo: 27, muslo: 40, pierna: 39, pie: 13 };
  const ANCHO = 240, ALTO = 230, SUELO = 214;
  const COLOR = { lejos: '#5B5B66', cerca: '#E4E4E7', tronco: '#DC2626', piel: '#E4E4E7', equipo: '#A1A1AA', suelo: '#3F3F46' };
  const rad = (g) => (g * Math.PI) / 180;
  const dir = (g) => [Math.sin(rad(g)), Math.cos(rad(g))];
  const mas = (p, g, l) => { const d = dir(g); return [p[0] + d[0] * l, p[1] + d[1] * l]; };
  const mezcla = (a, b, f) => a + (b - a) * f;

  /* Esqueleto sin trasladar (cadera en 0,0) */
  function esqueleto(po, frente) {
    const cad = [0, 0];
    const cuello = [Math.sin(rad(po.t)) * L.tronco, -Math.cos(rad(po.t)) * L.tronco];
    const cab = [cuello[0] + Math.sin(rad(po.t + (po.c || 0))) * (L.cuello + L.cabeza), cuello[1] - Math.cos(rad(po.t + (po.c || 0))) * (L.cuello + L.cabeza)];
    const s = { cad, cuello, cab, lados: [] };
    for (let i = 0; i < 2; i++) {
      const signo = frente ? (i === 0 ? -1 : 1) : 1;
      const ang = (g) => (frente ? g * signo : g);
      const hombro = frente ? [cuello[0] + 15 * signo, cuello[1] + 4] : [cuello[0] - Math.sin(rad(po.t)) * 4, cuello[1] + Math.cos(rad(po.t)) * 4];
      const caderaLado = frente ? [cad[0] + 9 * signo, cad[1]] : cad;
      const codo = mas(hombro, ang(po.ua[i]), L.brazo);
      const mano = mas(codo, ang(po.fa[i]), L.antebrazo);
      const rodilla = mas(caderaLado, ang(po.th[i]), L.muslo);
      const tobillo = mas(rodilla, ang(po.sh[i]), L.pierna);
      const punta = mas(tobillo, ang(po.ft ? po.ft[i] : 90), frente ? 6 : L.pie);
      s.lados.push({ hombro, caderaLado, codo, mano, rodilla, tobillo, punta });
    }
    return s;
  }

  function punto(s, nombre, lado) {
    if (nombre === 'cadera') return s.cad;
    if (nombre === 'cuello') return s.cuello;
    return s.lados[lado == null ? 1 : lado][nombre];
  }

  function trasladar(s, dx, dy) {
    const t = (p) => [p[0] + dx, p[1] + dy];
    return { cad: t(s.cad), cuello: t(s.cuello), cab: t(s.cab),
      lados: s.lados.map((l) => Object.fromEntries(Object.entries(l).map(([k, v]) => [k, t(v)]))) };
  }

  function puntos(s) {
    const out = [s.cad, s.cuello];
    s.lados.forEach((l) => out.push(l.hombro, l.codo, l.mano, l.rodilla, l.tobillo, l.punta));
    return out;
  }

  function interpolar(a, b, f) {
    const m = (x, y) => (Array.isArray(x) ? x.map((v, i) => mezcla(v, y[i], f)) : mezcla(x || 0, y || 0, f));
    return { t: m(a.t, b.t), c: m(a.c, b.c), ua: m(a.ua, b.ua), fa: m(a.fa, b.fa), th: m(a.th, b.th), sh: m(a.sh, b.sh), ft: m(a.ft || [90, 90], b.ft || [90, 90]) };
  }

  /* Calcula la traslación global una sola vez por ejercicio */
  function preparar(ej) {
    if (ej._prep) return ej._prep;
    const frente = ej.vista === 'frente';
    const ancla = ej.ancla || { punto: 'tobillo', lado: 1 };
    const sA = esqueleto(ej.a, frente);
    const sB = esqueleto(ej.b, frente);
    const pA = punto(sA, ancla.punto, ancla.lado);
    const pB = punto(sB, ancla.punto, ancla.lado);
    const sB2 = trasladar(sB, pA[0] - pB[0], pA[1] - pB[1] - (ej.salto || 0));
    const todos = puntos(sA).concat(puntos(sB2), [sA.cab, sB2.cab]);
    const minX = Math.min(...todos.map((p) => p[0])) - 14;
    const maxX = Math.max(...todos.map((p) => p[0])) + 14;
    let dy;
    if (ej.colgado) {
      const mano = punto(sA, 'mano', 1);
      dy = 26 - mano[1];
    } else {
      const ptsA = puntos(sA).concat([[sA.cab[0], sA.cab[1] + L.cabeza - 5]]);
      dy = SUELO - 5 - Math.max(...ptsA.map((p) => p[1])) - (ej.elevar || 0);
    }
    const dx = ANCHO / 2 - (minX + maxX) / 2;
    ej._prep = { frente, ancla, pA, dx, dy };
    return ej._prep;
  }

  /* Banco calculado desde la postura A: bajo el tronco o bajo las manos */
  function bancoDe(ej, pr) {
    if (ej._banco) return ej._banco;
    const sA = trasladar(esqueleto(ej.a, pr.frente), pr.dx, pr.dy);
    let b;
    if ((ej.banco || {}).bajo === 'manos') {
      const m = sA.lados[1].mano;
      b = { x: m[0] - 70, ancho: 76, alto: Math.round(SUELO - m[1] - 5) };
    } else {
      const x1 = Math.min(sA.cad[0], sA.cuello[0]) - 6, x2 = Math.max(sA.cad[0], sA.cuello[0]) + 6;
      b = { x: x1, ancho: x2 - x1, alto: Math.round(SUELO - Math.max(sA.cad[1], sA.cuello[1]) - 8) };
    }
    ej._banco = b;
    return b;
  }

  function linea(p, q, color, ancho) {
    return `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}" stroke="${color}" stroke-width="${ancho}" stroke-linecap="round"/>`;
  }
  function circulo(p, r, color) { return `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r}" fill="${color}"/>`; }

  function mancuerna(p, color, vertical) {
    const [x, y] = p;
    return vertical
      ? `<g fill="${color}"><rect x="${x - 2}" y="${y - 9}" width="4" height="18" rx="2"/><rect x="${x - 6}" y="${y - 12}" width="12" height="6" rx="2"/><rect x="${x - 6}" y="${y + 6}" width="12" height="6" rx="2"/></g>`
      : `<g fill="${color}"><rect x="${x - 9}" y="${y - 2}" width="18" height="4" rx="2"/><rect x="${x - 12}" y="${y - 6}" width="6" height="12" rx="2"/><rect x="${x + 6}" y="${y - 6}" width="6" height="12" rx="2"/></g>`;
  }

  /* Dibuja el ejercicio en la fase f (0 = postura A, 1 = postura B) */
  function dibujar(ej, f) {
    const pr = preparar(ej);
    const po = interpolar(ej.a, ej.b, f);
    let s = esqueleto(po, pr.frente);
    const p = punto(s, pr.ancla.punto, pr.ancla.lado);
    s = trasladar(s, pr.pA[0] - p[0] + pr.dx, pr.pA[1] - p[1] + pr.dy - (ej.salto || 0) * f);
    const g = [];
    const eq = ej.equipo || [];

    if (!ej.colgado) g.push(linea([10, SUELO], [ANCHO - 10, SUELO], COLOR.suelo, 3));
    if (eq.includes('colchoneta')) g.push(`<rect x="22" y="${SUELO - 4}" width="${ANCHO - 44}" height="4" rx="2" fill="#7F1D1D"/>`);
    if (eq.includes('barra-fija')) {
      const m = punto(s, 'mano', 1);
      g.push(linea([30, m[1]], [ANCHO - 30, m[1]], COLOR.equipo, 5));
    }
    if (eq.includes('banco')) {
      const b = bancoDe(ej, pr);
      g.push(`<g fill="#52525B"><rect x="${b.x}" y="${SUELO - b.alto}" width="${b.ancho}" height="8" rx="3"/><rect x="${b.x + 8}" y="${SUELO - b.alto + 8}" width="6" height="${b.alto - 8}"/><rect x="${b.x + b.ancho - 14}" y="${SUELO - b.alto + 8}" width="6" height="${b.alto - 8}"/></g>`);
    }

    const extremidades = (l, color, ancho) => [
      linea(l.caderaLado, l.rodilla, color, ancho), linea(l.rodilla, l.tobillo, color, ancho), linea(l.tobillo, l.punta, color, ancho - 2),
    ];
    const brazo = (l, color, ancho) => [linea(l.hombro, l.codo, color, ancho), linea(l.codo, l.mano, color, ancho - 1)];
    const lejos = pr.frente ? COLOR.cerca : COLOR.lejos;

    g.push(...extremidades(s.lados[0], lejos, 10));
    g.push(...brazo(s.lados[0], lejos, 9));
    if (eq.includes('mancuernas') && !pr.frente) g.push(mancuerna(s.lados[0].mano, '#71717A', ej.mancuernaVertical));
    if (pr.frente) {
      g.push(linea(s.lados[0].hombro, s.lados[1].hombro, COLOR.tronco, 10));
      g.push(`<path d="M${s.lados[0].hombro[0]},${s.lados[0].hombro[1]} L${s.lados[1].hombro[0]},${s.lados[1].hombro[1]} L${s.lados[1].caderaLado[0]},${s.lados[1].caderaLado[1]} L${s.lados[0].caderaLado[0]},${s.lados[0].caderaLado[1]} Z" fill="${COLOR.tronco}" stroke="${COLOR.tronco}" stroke-width="8" stroke-linejoin="round"/>`);
    } else {
      g.push(linea(s.cad, s.cuello, COLOR.tronco, 15));
    }
    g.push(linea(s.cuello, s.cab, COLOR.piel, 6));
    g.push(circulo(s.cab, L.cabeza, COLOR.piel));
    g.push(...extremidades(s.lados[1], COLOR.cerca, 10));
    g.push(...brazo(s.lados[1], COLOR.cerca, 9));
    if (eq.includes('mancuernas')) {
      g.push(mancuerna(s.lados[1].mano, COLOR.equipo, ej.mancuernaVertical));
      if (pr.frente) g.push(mancuerna(s.lados[0].mano, COLOR.equipo, ej.mancuernaVertical));
    }
    if (eq.includes('barra')) {
      const m = s.lados[1].mano;
      g.push(`<circle cx="${m[0]}" cy="${m[1]}" r="13" fill="none" stroke="${COLOR.equipo}" stroke-width="5"/><circle cx="${m[0]}" cy="${m[1]}" r="3" fill="${COLOR.equipo}"/>`);
    }
    return g.join('');
  }

  function svg(ej, f) {
    return `<svg viewBox="0 0 ${ANCHO} ${ALTO}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Animación: ${ej.nombre}">${dibujar(ej, f || 0)}</svg>`;
  }

  return { svg, dibujar, esqueleto, ANCHO, ALTO };
})();
