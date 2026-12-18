/* ==========================================================
   SER — Muñeco animado para la biblioteca de ejercicios (v2)
   Cada ejercicio define dos posturas (A y B) con ángulos absolutos.
   Convención de ángulos (grados): 0 = hacia abajo, 90 = hacia
   adelante (derecha), 180 = hacia arriba, -90 = hacia atrás.
   Tronco: 0 = erguido, 90 = horizontal con la cabeza adelante,
   -90 = horizontal con la cabeza atrás (acostado boca arriba).
   Cada extremidad lleva [lado lejano, lado cercano].
   «trabaja» ilumina los músculos: cuadriceps, isquios, gluteos,
   pantorrillas, pecho, espalda, abdomen, hombros, biceps, triceps.
   ========================================================== */
window.SERMuneco = (function () {
  const L = { tronco: 50, cuello: 7, cabeza: 11, brazo: 29, antebrazo: 27, muslo: 40, pierna: 39, pie: 13 };
  const ANCHO = 240, ALTO = 230, SUELO = 214;
  const rad = (g) => (g * Math.PI) / 180;
  const dir = (g) => [Math.sin(rad(g)), Math.cos(rad(g))];
  const mas = (p, g, l) => { const d = dir(g); return [p[0] + d[0] * l, p[1] + d[1] * l]; };
  const mezcla = (a, b, f) => a + (b - a) * f;
  const n1 = (v) => v.toFixed(1);

  /* ---------- Cinemática ---------- */
  function esqueleto(po, frente) {
    const cad = [0, 0];
    const u = [Math.sin(rad(po.t)), -Math.cos(rad(po.t))];
    const cuello = [u[0] * L.tronco, u[1] * L.tronco];
    const tc = po.t + (po.c || 0);
    const cab = [cuello[0] + Math.sin(rad(tc)) * (L.cuello + L.cabeza), cuello[1] - Math.cos(rad(tc)) * (L.cuello + L.cabeza)];
    const s = { cad, cuello, cab, lados: [] };
    for (let i = 0; i < 2; i++) {
      const signo = frente ? (i === 0 ? -1 : 1) : 1;
      const ang = (g) => (frente ? g * signo : g);
      const hombro = frente ? [cuello[0] + 15 * signo, cuello[1] + 5] : [cuello[0] - u[0] * 4, cuello[1] - u[1] * 4];
      const caderaLado = frente ? [cad[0] + 8 * signo, cad[1]] : cad;
      const codo = mas(hombro, ang(po.ua[i]), L.brazo);
      const mano = mas(codo, ang(po.fa[i]), L.antebrazo);
      const rodilla = mas(caderaLado, ang(po.th[i]), L.muslo);
      const tobillo = mas(rodilla, ang(po.sh[i]), L.pierna);
      const punta = mas(tobillo, ang(po.ft ? po.ft[i] : 90), frente ? 7 : L.pie);
      s.lados.push({ hombro, caderaLado, codo, mano, rodilla, tobillo, punta });
    }
    return s;
  }

  function punto(s, nombre, lado) {
    if (nombre === 'cadera') return s.cad;
    if (nombre === 'cuello') return s.cuello;
    return s.lados[lado == null ? 1 : lado][nombre];
  }

  function mapear(s, fn) {
    return { cad: fn(s.cad), cuello: fn(s.cuello), cab: fn(s.cab),
      lados: s.lados.map((l) => Object.fromEntries(Object.entries(l).map(([k, v]) => [k, fn(v)]))) };
  }
  const trasladar = (s, dx, dy) => mapear(s, (p) => [p[0] + dx, p[1] + dy]);

  function puntos(s) {
    const out = [s.cad, s.cuello, [s.cab[0], s.cab[1] - L.cabeza], [s.cab[0], s.cab[1] + L.cabeza], [s.cab[0] - L.cabeza, s.cab[1]], [s.cab[0] + L.cabeza, s.cab[1]]];
    s.lados.forEach((l) => out.push(l.hombro, l.codo, l.mano, l.rodilla, l.tobillo, l.punta));
    return out;
  }

  function interpolar(a, b, f) {
    const m = (x, y) => (Array.isArray(x) ? x.map((v, i) => mezcla(v, y[i], f)) : mezcla(x || 0, y || 0, f));
    return { t: m(a.t, b.t), c: m(a.c, b.c), ua: m(a.ua, b.ua), fa: m(a.fa, b.fa), th: m(a.th, b.th), sh: m(a.sh, b.sh), ft: m(a.ft || [90, 90], b.ft || [90, 90]) };
  }

  /* Encaje: traslación y escala para que el movimiento completo quepa y llene el cuadro */
  function preparar(ej) {
    if (ej._prep) return ej._prep;
    const frente = ej.vista === 'frente';
    const ancla = ej.ancla || { punto: 'tobillo', lado: 1 };
    const marcos = [];
    let pA = null;
    for (let i = 0; i <= 8; i++) {
      const f = i / 8;
      let s = esqueleto(interpolar(ej.a, ej.b, f), frente);
      const p = punto(s, ancla.punto, ancla.lado);
      if (!pA) pA = p;
      s = trasladar(s, pA[0] - p[0], pA[1] - p[1] - (ej.salto || 0) * f);
      marcos.push(s);
    }
    const todos = marcos.flatMap(puntos);
    const minX = Math.min(...todos.map((p) => p[0])) - 12, maxX = Math.max(...todos.map((p) => p[0])) + 12;
    const minY = Math.min(...todos.map((p) => p[1])) - 10;
    const sA = marcos[0];
    let k, Y0, refY;
    if (ej.colgado) {
      refY = punto(sA, 'mano', 1)[1];
      const maxY = Math.max(...todos.map((p) => p[1])) + 8;
      k = Math.min(1.25, (ANCHO - 30) / (maxX - minX), (ALTO - 40) / (maxY - refY));
      Y0 = 30;
    } else {
      refY = Math.max(...puntos(sA).map((p) => p[1])) + 5; // apoyo en el piso
      k = Math.min(1.3, (ANCHO - 24) / (maxX - minX), (SUELO - 12) / (refY - minY));
      Y0 = SUELO;
    }
    const cx = (minX + maxX) / 2;
    const conv = (p) => [ANCHO / 2 + (p[0] - cx) * k, Y0 + (p[1] - refY) * k];
    ej._prep = { frente, ancla, pA, k, conv };
    return ej._prep;
  }

  function posturaEn(ej, f) {
    const pr = preparar(ej);
    let s = esqueleto(interpolar(ej.a, ej.b, f), pr.frente);
    const p = punto(s, pr.ancla.punto, pr.ancla.lado);
    s = trasladar(s, pr.pA[0] - p[0], pr.pA[1] - p[1] - (ej.salto || 0) * f);
    return mapear(s, pr.conv);
  }

  /* ---------- Formas ---------- */
  function capsula(p, q, r1, r2, fill) {
    const dx = q[0] - p[0], dy = q[1] - p[1];
    const d = Math.hypot(dx, dy) || 0.001;
    const nx = -dy / d, ny = dx / d;
    const pts = [[p[0] + nx * r1, p[1] + ny * r1], [q[0] + nx * r2, q[1] + ny * r2], [q[0] - nx * r2, q[1] - ny * r2], [p[0] - nx * r1, p[1] - ny * r1]];
    return `<g fill="${fill}"><polygon points="${pts.map((v) => `${n1(v[0])},${n1(v[1])}`).join(' ')}"/><circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="${n1(r1)}"/><circle cx="${n1(q[0])}" cy="${n1(q[1])}" r="${n1(r2)}"/></g>`;
  }
  const circulo = (p, r, fill) => `<circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="${n1(r)}" fill="${fill}"/>`;

  function mancuerna(p, k, vertical, color) {
    const [x, y] = p; const a = 9 * k, b = 3.4 * k, w = 6 * k, h = 14 * k;
    return vertical
      ? `<g fill="${color}"><rect x="${n1(x - b / 2)}" y="${n1(y - a)}" width="${n1(b)}" height="${n1(2 * a)}" rx="${n1(b / 2)}"/><rect x="${n1(x - h / 2)}" y="${n1(y - a - w / 2)}" width="${n1(h)}" height="${n1(w)}" rx="2"/><rect x="${n1(x - h / 2)}" y="${n1(y + a - w / 2)}" width="${n1(h)}" height="${n1(w)}" rx="2"/></g>`
      : `<g fill="${color}"><rect x="${n1(x - a)}" y="${n1(y - b / 2)}" width="${n1(2 * a)}" height="${n1(b)}" rx="${n1(b / 2)}"/><rect x="${n1(x - a - w / 2)}" y="${n1(y - h / 2)}" width="${n1(w)}" height="${n1(h)}" rx="2"/><rect x="${n1(x + a - w / 2)}" y="${n1(y - h / 2)}" width="${n1(w)}" height="${n1(h)}" rx="2"/></g>`;
  }

  const DEFS = `<defs>
    <linearGradient id="serPiel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4F4F5"/><stop offset="1" stop-color="#C4C4CC"/></linearGradient>
    <linearGradient id="serPielLejos" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8A8A94"/><stop offset="1" stop-color="#5A5A64"/></linearGradient>
    <linearGradient id="serCamiseta" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#EF4444"/><stop offset="1" stop-color="#B91C1C"/></linearGradient>
    <linearGradient id="serPesa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E4E4E7"/><stop offset="1" stop-color="#71717A"/></linearGradient>
    <radialGradient id="serBrillo"><stop offset="0" stop-color="#FDE047" stop-opacity=".95"/><stop offset=".55" stop-color="#F59E0B" stop-opacity=".55"/><stop offset="1" stop-color="#F59E0B" stop-opacity="0"/></radialGradient>
    <radialGradient id="serSombra"><stop offset="0" stop-color="#000" stop-opacity=".6"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  </defs>`;

  /* ---------- Dibujo ---------- */
  function cuerpo(s, k, pr, fantasma) {
    const g = [];
    const R = (r) => r * k;
    const c = fantasma
      ? { piel: '#FFF', lejos: '#FFF', short: '#FFF', shortLejos: '#FFF', zapato: '#FFF', zapatoLejos: '#FFF', camiseta: '#FFF' }
      : { piel: 'url(#serPiel)', lejos: pr.frente ? 'url(#serPiel)' : 'url(#serPielLejos)', short: '#202026', shortLejos: pr.frente ? '#202026' : '#131317',
          zapato: '#B91C1C', zapatoLejos: pr.frente ? '#B91C1C' : '#6B1212', camiseta: 'url(#serCamiseta)' };

    const pierna = (l, piel, sh, zap) => {
      const medio = [mezcla(l.caderaLado[0], l.rodilla[0], 0.45), mezcla(l.caderaLado[1], l.rodilla[1], 0.45)];
      g.push(capsula(l.caderaLado, l.rodilla, R(7.6), R(5.4), piel));
      g.push(capsula(l.caderaLado, medio, R(8.3), R(7.2), sh));
      g.push(capsula(l.rodilla, l.tobillo, R(5.6), R(3.6), piel));
      g.push(capsula(l.tobillo, l.punta, R(4.2), R(3.2), zap));
    };
    const brazo = (l, piel) => {
      g.push(capsula(l.hombro, l.codo, R(5.6), R(4.3), piel));
      g.push(capsula(l.codo, l.mano, R(4.3), R(3.3), piel));
      g.push(circulo(l.mano, R(4.3), piel));
    };

    pierna(s.lados[0], c.lejos, c.shortLejos, c.zapatoLejos);
    brazo(s.lados[0], c.lejos);
    if (pr.frente) {
      const [a, b] = s.lados;
      const pts = [[a.hombro[0] - R(4), a.hombro[1] - R(3)], [b.hombro[0] + R(4), b.hombro[1] - R(3)], [b.caderaLado[0] + R(5), b.caderaLado[1] + R(1)], [a.caderaLado[0] - R(5), a.caderaLado[1] + R(1)]];
      g.push(`<path d="M${pts.map((p) => `${n1(p[0])},${n1(p[1])}`).join(' L')} Z" fill="${c.camiseta}" stroke="${fantasma ? '#FFF' : '#B91C1C'}" stroke-width="${n1(R(6))}" stroke-linejoin="round"/>`);
      g.push(capsula([a.caderaLado[0] - R(2), a.caderaLado[1]], [b.caderaLado[0] + R(2), b.caderaLado[1]], R(8.5), R(8.5), c.short));
    } else {
      g.push(capsula(s.cad, s.cuello, R(9.6), R(11.2), c.camiseta));
      g.push(circulo(s.cad, R(9.4), c.short));
    }
    g.push(capsula(s.cuello, s.cab, R(4.3), R(4.3), c.piel));
    g.push(circulo(s.cab, R(L.cabeza), c.piel));
    if (!pr.frente && !fantasma) {
      /* Nariz: indica hacia dónde mira el muñeco */
      const u = [s.cab[0] - s.cuello[0], s.cab[1] - s.cuello[1]];
      const d = Math.hypot(u[0], u[1]) || 1;
      g.push(circulo([s.cab[0] - (u[1] / d) * R(10.6), s.cab[1] + (u[0] / d) * R(10.6)], R(2.6), '#D4D4D8'));
    }
    pierna(s.lados[1], c.piel, c.short, c.zapato);
    brazo(s.lados[1], c.piel);
    return g.join('');
  }

  /* Ilumina los músculos que trabaja: más fuerte en la postura B */
  function brillos(ej, s, k, f, pr) {
    const t = ej.trabaja || [];
    if (!t.length) return '';
    const g = [];
    const R = (r) => r * k;
    const u = [s.cuello[0] - s.cad[0], s.cuello[1] - s.cad[1]];
    const d = Math.hypot(u[0], u[1]) || 1;
    const fw = pr.frente ? [0, 0] : [-u[1] / d, u[0] / d];
    const en = (a, b) => [s.cad[0] + u[0] * a + fw[0] * R(b), s.cad[1] + u[1] * a + fw[1] * R(b)];
    const mancha = (p, r) => circulo(p, R(r), 'url(#serBrillo)');
    const tramo = (a, b, r) => mancha([mezcla(a[0], b[0], 0.5), mezcla(a[1], b[1], 0.5)], r);
    (pr.frente ? [0, 1] : [1]).forEach((i) => {
      const l = s.lados[i];
      if (t.includes('cuadriceps') || t.includes('isquios')) g.push(tramo(l.caderaLado, l.rodilla, 17));
      if (t.includes('pantorrillas')) g.push(tramo(l.rodilla, l.tobillo, 13));
      if (t.includes('biceps') || t.includes('triceps')) g.push(tramo(l.hombro, l.codo, 13));
      if (t.includes('hombros')) g.push(mancha(l.hombro, 13));
    });
    if (t.includes('gluteos')) g.push(mancha(en(0.06, pr.frente ? 0 : -7), 16));
    if (t.includes('pecho')) g.push(mancha(en(0.72, pr.frente ? 0 : 7), 16));
    if (t.includes('espalda')) g.push(mancha(en(0.62, pr.frente ? 0 : -7), 18));
    if (t.includes('abdomen')) g.push(mancha(en(0.38, pr.frente ? 0 : 6), 16));
    return `<g opacity="${(0.3 + 0.7 * f).toFixed(2)}">${g.join('')}</g>`;
  }

  /* Banco calculado desde la postura A */
  function bancoDe(ej) {
    if (ej._banco) return ej._banco;
    const sA = posturaEn(ej, 0);
    const k = preparar(ej).k;
    const bajo = (ej.banco || {}).bajo;
    let b;
    if (bajo === 'manos') {
      const m = sA.lados[1].mano;
      b = { x: m[0] - 66 * k, ancho: 72 * k, alto: SUELO - m[1] - 4 * k };
    } else if (bajo === 'manos-centro') {
      const m = sA.lados[1].mano;
      b = { x: m[0] - 34 * k, ancho: 68 * k, alto: SUELO - m[1] - 4 * k };
    } else if (bajo === 'pie-atras') {
      const l = sA.lados[0];
      const top = Math.max(l.punta[1], l.tobillo[1]) + 4 * k;
      b = { x: Math.min(l.punta[0], l.tobillo[0]) - 40 * k, ancho: 56 * k, alto: SUELO - top };
    } else if (bajo === 'espalda') {
      const h = sA.lados[1].hombro;
      b = { x: h[0] - 44 * k, ancho: 54 * k, alto: SUELO - h[1] - 10 * k };
    } else {
      const x1 = Math.min(sA.cad[0], sA.cuello[0]) - 8 * k, x2 = Math.max(sA.cad[0], sA.cuello[0]) + 8 * k;
      b = { x: x1, ancho: x2 - x1, alto: SUELO - Math.max(sA.cad[1], sA.cuello[1]) - 10 * k };
    }
    ej._banco = b;
    return b;
  }

  function dibujarBanco(b) {
    const y = SUELO - b.alto;
    return `<g><rect x="${n1(b.x + 10)}" y="${n1(y + 6)}" width="6" height="${n1(b.alto - 6)}" fill="#3F3F46"/><rect x="${n1(b.x + b.ancho - 16)}" y="${n1(y + 6)}" width="6" height="${n1(b.alto - 6)}" fill="#3F3F46"/><rect x="${n1(b.x)}" y="${n1(y - 2)}" width="${n1(b.ancho)}" height="10" rx="5" fill="#52525B"/><rect x="${n1(b.x + 4)}" y="${n1(y - 1)}" width="${n1(b.ancho - 8)}" height="3" rx="1.5" fill="#71717A"/></g>`;
  }

  /* Dibuja el ejercicio en la fase f (0 = postura A, 1 = postura B) */
  function dibujar(ej, f, opciones) {
    const pr = preparar(ej);
    const k = pr.k;
    const s = posturaEn(ej, f);
    const eq = ej.equipo || [];
    const g = [];

    if (!ej.colgado) {
      g.push(`<line x1="8" y1="${SUELO}" x2="${ANCHO - 8}" y2="${SUELO}" stroke="#2E2E35" stroke-width="3" stroke-linecap="round"/>`);
      const xs = s.lados.flatMap((l) => [l.tobillo[0], l.punta[0]]).concat([s.cad[0]]);
      const a = Math.min(...xs), b = Math.max(...xs);
      g.push(`<ellipse cx="${n1((a + b) / 2)}" cy="${SUELO + 1}" rx="${n1((b - a) / 2 + 22 * k)}" ry="${n1(6 * k)}" fill="url(#serSombra)"/>`);
    }
    if (eq.includes('colchoneta')) g.push(`<rect x="20" y="${SUELO - 4}" width="${ANCHO - 40}" height="5" rx="2.5" fill="#7F1D1D"/>`);
    if (eq.includes('barra-fija') || eq.includes('barra-baja')) {
      const yb = posturaEn(ej, 0).lados[1].mano[1];
      if (eq.includes('barra-baja')) g.push(`<rect x="30" y="${n1(yb)}" width="6" height="${n1(SUELO - yb)}" fill="#3F3F46"/><rect x="${ANCHO - 36}" y="${n1(yb)}" width="6" height="${n1(SUELO - yb)}" fill="#3F3F46"/>`);
      g.push(`<line x1="24" y1="${n1(yb)}" x2="${ANCHO - 24}" y2="${n1(yb)}" stroke="#B4B4BC" stroke-width="6" stroke-linecap="round"/>`);
    }
    if (eq.includes('banco')) g.push(dibujarBanco(bancoDe(ej)));
    if (eq.includes('banco-inclinado')) {
      /* Respaldo inclinado detrás de la espalda y asiento bajo la cadera */
      const sA = posturaEn(ej, 0);
      const u = [sA.cuello[0] - sA.cad[0], sA.cuello[1] - sA.cad[1]];
      const d = Math.hypot(u[0], u[1]) || 1;
      const atras = [u[1] / d, -u[0] / d];
      const off = 13 * k;
      const p1 = [sA.cad[0] + atras[0] * off, sA.cad[1] + atras[1] * off];
      const p2 = [sA.cuello[0] + atras[0] * off + (u[0] / d) * 8 * k, sA.cuello[1] + atras[1] * off + (u[1] / d) * 8 * k];
      const yAsiento = sA.cad[1] + 12 * k;
      g.push(`<line x1="${n1(p1[0])}" y1="${n1(p1[1])}" x2="${n1(p1[0])}" y2="${SUELO}" stroke="#3F3F46" stroke-width="6"/>`);
      g.push(`<line x1="${n1(p1[0])}" y1="${n1(p1[1])}" x2="${n1(p2[0])}" y2="${n1(p2[1])}" stroke="#52525B" stroke-width="${n1(10 * k)}" stroke-linecap="round"/>`);
      g.push(`<line x1="${n1(p1[0])}" y1="${n1(yAsiento)}" x2="${n1(sA.cad[0] + 26 * k)}" y2="${n1(yAsiento)}" stroke="#52525B" stroke-width="${n1(9 * k)}" stroke-linecap="round"/>`);
    }

    /* Silueta opcional de la posición final ({ fantasma: true }) */
    if (opciones && opciones.fantasma) g.push(`<g opacity=".09">${cuerpo(posturaEn(ej, 1), k, pr, true)}</g>`);

    const pesas = (lado, color) => {
      const m = s.lados[lado].mano;
      if (eq.includes('mancuernas')) g.push(mancuerna(m, k, ej.mancuernaVertical, color));
      if (eq.includes('mancuerna') && lado === 1) g.push(mancuerna(m, k * 1.25, true, color));
    };
    if (!pr.frente) pesas(0, '#52525B');
    g.push(cuerpo(s, k, pr, false));
    g.push(brillos(ej, s, k, f, pr));
    pesas(1, 'url(#serPesa)');
    if (pr.frente) pesas(0, 'url(#serPesa)');
    if (eq.includes('barra')) {
      const m = s.lados[1].mano;
      g.push(`<circle cx="${n1(m[0])}" cy="${n1(m[1])}" r="${n1(15 * k)}" fill="#27272A" stroke="url(#serPesa)" stroke-width="${n1(5 * k)}"/><circle cx="${n1(m[0])}" cy="${n1(m[1])}" r="${n1(3.5 * k)}" fill="#A1A1AA"/>`);
    }
    return g.join('');
  }

  function svg(ej, f) {
    return `<svg viewBox="0 0 ${ANCHO} ${ALTO}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Animación: ${ej.nombre}">${DEFS}<g class="ser-dibujo">${dibujar(ej, f || 0)}</g></svg>`;
  }

  return { svg, dibujar, esqueleto, ANCHO, ALTO };
})();
