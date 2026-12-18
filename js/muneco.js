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
    <linearGradient id="serPiel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E2E2E6"/></linearGradient>
    <linearGradient id="serPielLejos" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D4D4D8"/><stop offset="1" stop-color="#B8B8BF"/></linearGradient>
    <linearGradient id="serPesa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#71717A"/><stop offset="1" stop-color="#3F3F46"/></linearGradient>
    <linearGradient id="serMusculo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F87171"/><stop offset="1" stop-color="#B91C1C"/></linearGradient>
    <radialGradient id="serSombra"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  </defs>`;

  /* ---------- Formas anatómicas ---------- */
  /* Marco local de un segmento: s a lo largo (0 = p, 1 = q), w de lado (en unidades, + = frente) */
  function marco(p, q, k, signo) {
    const dx = q[0] - p[0], dy = q[1] - p[1];
    const len = Math.hypot(dx, dy) || 0.001;
    const a = [dx / len, dy / len];
    const nf = [a[1] * signo, -a[0] * signo];
    return (s, w) => [p[0] + a[0] * s * len + nf[0] * w * k, p[1] + a[1] * s * len + nf[1] * w * k];
  }
  /* Curva cerrada suave que pasa por los puntos (Catmull-Rom) */
  function curva(pts, cerrada) {
    const n = pts.length;
    if (n < 3) return '';
    const P = (i) => pts[cerrada ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    let d = `M${n1(pts[0][0])},${n1(pts[0][1])}`;
    const fin = cerrada ? n : n - 1;
    for (let i = 0; i < fin; i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${n1(c1[0])},${n1(c1[1])} ${n1(c2[0])},${n1(c2[1])} ${n1(p2[0])},${n1(p2[1])}`;
    }
    return d + (cerrada ? ' Z' : '');
  }
  /* Silueta de un segmento a partir de su perfil de frente y de espalda */
  function perfil(m, frente, espalda) {
    const pts = frente.map(([s, w]) => m(s, w)).concat(espalda.slice().reverse().map(([s, w]) => m(s, -w)));
    return curva(pts, true);
  }

  const PERFIL = {
    muslo: { f: [[0, 7.4], [0.22, 8.6], [0.55, 8], [0.85, 6], [1, 5.2]], e: [[0, 8.2], [0.3, 8.2], [0.62, 7], [0.9, 5.6], [1, 5.2]] },
    pierna: { f: [[0, 5.2], [0.3, 4.6], [0.75, 3.6], [1, 3.2]], e: [[0, 5.4], [0.22, 7], [0.48, 5.8], [0.8, 3.7], [1, 3.2]] },
    brazo: { f: [[0, 6.2], [0.4, 6.2], [0.8, 4.7], [1, 4.3]], e: [[0, 6.4], [0.35, 6.5], [0.8, 4.8], [1, 4.3]] },
    antebrazo: { f: [[0, 4.4], [0.28, 4.9], [0.75, 3.5], [1, 3.1]], e: [[0, 4.4], [0.22, 5.1], [0.75, 3.5], [1, 3.1]] },
    tronco: { f: [[0, 7.5], [0.2, 6.8], [0.5, 7.2], [0.72, 9.8], [0.88, 9.2], [1, 5]], e: [[0, 10.5], [0.12, 11.2], [0.27, 8.6], [0.5, 8.2], [0.72, 9.8], [0.9, 8.4], [1, 5]] },
  };

  /* Músculos en el marco de su segmento: [segmento, contorno [s, w]] */
  const MUSCULOS = {
    cuadriceps: ['muslo', [[0.12, 1], [0.22, 8], [0.55, 7.6], [0.86, 5.4], [0.95, 2], [0.6, 0.6], [0.3, 0.6]]],
    isquios: ['muslo', [[0.2, -1], [0.3, -7.8], [0.62, -6.8], [0.9, -5], [0.92, -1.5], [0.55, -0.6]]],
    pantorrillas: ['pierna', [[0.08, -1.2], [0.16, -5.6], [0.3, -6.8], [0.52, -5.3], [0.72, -2.6], [0.5, -0.8]]],
    biceps: ['brazo', [[0.2, 1], [0.32, 5.8], [0.62, 6], [0.86, 4.2], [0.86, 1.2], [0.5, 0.6]]],
    triceps: ['brazo', [[0.12, -1], [0.25, -6.2], [0.6, -6.2], [0.86, -4.3], [0.8, -1.2], [0.45, -0.6]]],
    hombros: ['brazo', [[-0.16, -3.6], [-0.06, -6.8], [0.14, -6.8], [0.4, -3.4], [0.42, 1.5], [0.15, 6.6], [-0.06, 6.8], [-0.16, 3.6]]],
    pecho: ['tronco', [[0.6, 1.6], [0.64, 9], [0.76, 9.9], [0.9, 7.6], [0.94, 2], [0.78, 1]]],
    abdomen: ['tronco', [[0.08, 1.6], [0.12, 6.4], [0.35, 6.6], [0.6, 7.4], [0.64, 1.6]]],
    espalda: ['tronco', [[0.32, -2.4], [0.42, -8], [0.62, -8.6], [0.84, -8.2], [0.9, -3], [0.6, -1.6]]],
    gluteos: ['tronco', [[-0.06, -3], [0, -10.4], [0.12, -11.3], [0.26, -8.4], [0.22, -3], [0.06, -1.6]]],
  };
  /* Contornos de referencia que se ven aunque no trabajen */
  const SIEMPRE = ['cuadriceps', 'pantorrillas', 'biceps', 'hombros', 'pecho', 'abdomen'];

  function musculo(m, contorno, activo, f, k) {
    const d = curva(contorno.map(([s, w]) => m(s, w)), true);
    if (!activo) return `<path d="${d}" fill="none" stroke="#A1A1AA" stroke-width="${n1(0.7 * k)}" stroke-linejoin="round" opacity=".75"/>`;
    /* Fibras: líneas a lo largo del músculo */
    const ss = contorno.map((c) => c[0]), ws = contorno.map((c) => c[1]);
    const s0 = Math.min(...ss), s1 = Math.max(...ss), w0 = Math.min(...ws), w1 = Math.max(...ws);
    const fibras = [0.25, 0.45, 0.65, 0.82].map((t) => {
      const w = w0 + (w1 - w0) * t;
      return curva([m(s0 + (s1 - s0) * 0.18, w * 0.9), m((s0 + s1) / 2, w), m(s1 - (s1 - s0) * 0.18, w * 0.9)], false);
    }).join(' ');
    const op = (0.6 + 0.4 * f).toFixed(2);
    return `<g opacity="${op}"><path d="${d}" fill="url(#serMusculo)" stroke="#991B1B" stroke-width="${n1(0.7 * k)}"/><path d="${fibras}" fill="none" stroke="#7F1D1D" stroke-width="${n1(0.5 * k)}" opacity=".55"/></g>`;
  }

  /* ---------- Dibujo del cuerpo ---------- */
  function cuerpo(s, k, pr, ej, f) {
    const g = [];
    const t = (ej && ej.trabaja) || [];
    const R = (r) => r * k;
    const borde = `stroke="#52525B" stroke-width="${n1(1 * k)}" stroke-linejoin="round"`;
    const forma = (d, fill) => `<path d="${d}" fill="${fill}" ${borde}/>`;
    const marcos = (l) => ({
      muslo: marco(l.caderaLado, l.rodilla, k, 1), pierna: marco(l.rodilla, l.tobillo, k, 1),
      brazo: marco(l.hombro, l.codo, k, 1), antebrazo: marco(l.codo, l.mano, k, 1),
    });
    const pierna = (l, fill, cerca) => {
      const ms = marcos(l);
      g.push(forma(perfil(ms.pierna, PERFIL.pierna.f, PERFIL.pierna.e), fill));
      /* pie */
      const mp = marco(l.tobillo, l.punta, k, 1);
      g.push(forma(curva([mp(-0.25, 0), mp(-0.1, -3.2), mp(0.6, -2.6), mp(1.05, -1), mp(1.05, 1.4), mp(0.4, 2.6), mp(-0.1, 3)], true), fill));
      g.push(forma(perfil(ms.muslo, PERFIL.muslo.f, PERFIL.muslo.e), fill));
      return ms;
    };
    const brazo = (l, fill) => {
      const ms = marcos(l);
      g.push(forma(perfil(ms.brazo, PERFIL.brazo.f, PERFIL.brazo.e), fill));
      g.push(forma(perfil(ms.antebrazo, PERFIL.antebrazo.f, PERFIL.antebrazo.e), fill));
      g.push(`<circle cx="${n1(l.mano[0])}" cy="${n1(l.mano[1])}" r="${n1(R(4.4))}" fill="${fill}" ${borde}/>`);
      return ms;
    };
    const pantaloneta = (l) => {
      const m = marco(l.caderaLado, l.rodilla, k, 1);
      return `<path d="${curva([m(-0.12, 0), m(0, 8.8), m(0.3, 8.9), m(0.33, 0), m(0.3, -8.9), m(0, -9.2)], true)}" fill="#27272A"/>`;
    };
    const lejos = pr.frente ? 'url(#serPiel)' : 'url(#serPielLejos)';

    /* Lado lejano */
    pierna(s.lados[0], lejos, false);
    g.push(pantaloneta(s.lados[0]));
    brazo(s.lados[0], lejos);

    /* Tronco y cabeza */
    if (pr.frente) {
      const [a, b] = s.lados;
      const mid = (p, q, x) => [mezcla(p[0], q[0], x), mezcla(p[1], q[1], x)];
      const pts = [[a.hombro[0] - R(5), a.hombro[1] - R(3)], [b.hombro[0] + R(5), b.hombro[1] - R(3)], [b.hombro[0] + R(3), b.hombro[1] + R(14)],
        [mid(b.hombro, b.caderaLado, 0.75)[0] + R(1), mid(b.hombro, b.caderaLado, 0.75)[1]], [b.caderaLado[0] + R(7), b.caderaLado[1] + R(3)],
        [a.caderaLado[0] - R(7), a.caderaLado[1] + R(3)], [mid(a.hombro, a.caderaLado, 0.75)[0] - R(1), mid(a.hombro, a.caderaLado, 0.75)[1]], [a.hombro[0] - R(3), a.hombro[1] + R(14)]];
      g.push(forma(curva(pts, true), 'url(#serPiel)'));
      const c = s.cuello, h = s.cad;
      const mt = (sgn) => (u, w) => [mezcla(c[0], h[0], u) + sgn * w * k, mezcla(c[1], h[1], u)];
      [[-1], [1]].forEach(([sgn]) => g.push(musculo(mt(sgn), [[0.12, 1], [0.1, 13], [0.3, 14], [0.42, 8.5], [0.4, 1]], t.includes('pecho'), f, k)));
      g.push(musculo(mt(1), [[0.45, -6], [0.45, 6], [0.95, 5], [0.97, -5]], t.includes('abdomen'), f, k));
      g.push(`<path d="${curva([[a.caderaLado[0] - R(8), a.caderaLado[1] - R(2)], [b.caderaLado[0] + R(8), b.caderaLado[1] - R(2)], [b.caderaLado[0] + R(9), b.caderaLado[1] + R(10)], [h[0], h[1] + R(7)], [a.caderaLado[0] - R(9), a.caderaLado[1] + R(10)]], true)}" fill="#27272A"/>`);
    } else {
      const mTronco = marco(s.cad, s.cuello, k, -1);
      g.push(forma(perfil(mTronco, PERFIL.tronco.f, PERFIL.tronco.e), 'url(#serPiel)'));
      /* pantaloneta sobre la cadera */
      g.push(`<path d="${curva([mTronco(-0.14, 0), mTronco(-0.1, 8.6), mTronco(0.12, 7.6), mTronco(0.15, 0), mTronco(0.12, -10.4), mTronco(-0.06, -10.8)], true)}" fill="#27272A"/>`);
    }
    /* cuello y cabeza */
    const mc = marco(s.cuello, s.cab, k, -1);
    g.push(forma(perfil(mc, [[0, 5], [1, 4.4]], [[0, 5], [1, 4.4]]), 'url(#serPiel)'));
    g.push(`<circle cx="${n1(s.cab[0])}" cy="${n1(s.cab[1])}" r="${n1(R(L.cabeza))}" fill="url(#serPiel)" ${borde}/>`);
    if (pr.frente) {
      g.push(`<path d="${curva([[s.cab[0] - R(10.5), s.cab[1] - R(2)], [s.cab[0] - R(8), s.cab[1] - R(9)], [s.cab[0], s.cab[1] - R(11.6)], [s.cab[0] + R(8), s.cab[1] - R(9)], [s.cab[0] + R(10.5), s.cab[1] - R(2)], [s.cab[0], s.cab[1] - R(7)]], true)}" fill="#3F3F46"/>`);
    } else {
      /* pelo atrás y arriba, oreja y nariz: muestran hacia dónde mira */
      const mh = marco(s.cuello, s.cab, k, -1);
      const len = Math.hypot(s.cab[0] - s.cuello[0], s.cab[1] - s.cuello[1]) / k;
      const S = (x) => (len + x) / len;
      g.push(`<path d="${curva([mh(S(-5), -10.6), mh(S(4), -10.4), mh(S(10.6), -3), mh(S(11.4), 4), mh(S(8), 3), mh(S(5), -4), mh(S(-2), -8)], true)}" fill="#3F3F46"/>`);
      g.push(`<ellipse cx="${n1(mh(S(-1), -1.5)[0])}" cy="${n1(mh(S(-1), -1.5)[1])}" rx="${n1(R(2.2))}" ry="${n1(R(3))}" fill="#E4E4E7" stroke="#A1A1AA" stroke-width="${n1(0.6 * k)}"/>`);
      const nariz = mh(S(-1), 11.6);
      g.push(`<circle cx="${n1(nariz[0])}" cy="${n1(nariz[1])}" r="${n1(R(2))}" fill="#F4F4F5" stroke="#A1A1AA" stroke-width="${n1(0.6 * k)}"/>`);
    }

    /* Lado cercano, con músculos */
    g.push(musculosTronco(s, k, pr, ej, f));
    const msP = pierna(s.lados[1], 'url(#serPiel)', true);
    g.push(pantaloneta(s.lados[1]));
    const msB = brazo(s.lados[1], 'url(#serPiel)');
    const lados = pr.frente ? [0, 1] : [1];
    lados.forEach((i) => {
      const ms = i === 1 ? Object.assign({}, msP, msB) : marcos(s.lados[0]);
      ['cuadriceps', 'isquios', 'pantorrillas', 'biceps', 'triceps', 'hombros'].forEach((nombre) => {
        if (pr.frente && (nombre === 'isquios' || nombre === 'triceps')) return;
        const activo = t.includes(nombre);
        if (!activo && !SIEMPRE.includes(nombre)) return;
        const [seg, contorno] = MUSCULOS[nombre];
        const cont = pr.frente && nombre === 'cuadriceps' ? [[0.15, -4], [0.15, 4], [0.55, 5.2], [0.9, 2], [0.9, -2], [0.55, -5.2]] : contorno;
        if (i === 0 && pr.frente) g.push(musculo(ms[seg], cont, activo, f, k));
        if (i === 1) g.push(musculo(ms[seg], cont, activo, f, k));
      });
    });
    /* el glúteo activo se ve por encima de la pantaloneta */
    if (!pr.frente && t.includes('gluteos')) g.push(musculo(marco(s.cad, s.cuello, k, -1), MUSCULOS.gluteos[1], true, f, k));
    return g.join('');
  }

  /* Los músculos del tronco van debajo de las extremidades cercanas */
  function musculosTronco(s, k, pr, ej, f) {
    if (pr.frente) return '';
    const t = (ej && ej.trabaja) || [];
    const m = marco(s.cad, s.cuello, k, -1);
    return ['pecho', 'abdomen', 'espalda'].map((nombre) => {
      const activo = t.includes(nombre);
      if (!activo && !SIEMPRE.includes(nombre)) return '';
      return musculo(m, MUSCULOS[nombre][1], activo, f, k);
    }).join('');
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
      g.push(`<line x1="8" y1="${SUELO}" x2="${ANCHO - 8}" y2="${SUELO}" stroke="#D4D4D8" stroke-width="3" stroke-linecap="round"/>`);
      const xs = s.lados.flatMap((l) => [l.tobillo[0], l.punta[0]]).concat([s.cad[0]]);
      const a = Math.min(...xs), b = Math.max(...xs);
      g.push(`<ellipse cx="${n1((a + b) / 2)}" cy="${SUELO + 1}" rx="${n1((b - a) / 2 + 22 * k)}" ry="${n1(6 * k)}" fill="url(#serSombra)"/>`);
    }
    if (eq.includes('colchoneta')) g.push(`<rect x="20" y="${SUELO - 4}" width="${ANCHO - 40}" height="5" rx="2.5" fill="#FCA5A5"/>`);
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
    if (opciones && opciones.fantasma) g.push(`<g opacity=".09">${cuerpo(posturaEn(ej, 1), k, pr, null, 0)}</g>`);

    const pesas = (lado, color) => {
      const m = s.lados[lado].mano;
      if (eq.includes('mancuernas')) g.push(mancuerna(m, k, ej.mancuernaVertical, color));
      if (eq.includes('mancuerna') && lado === 1) g.push(mancuerna(m, k * 1.25, true, color));
    };
    if (!pr.frente) pesas(0, '#52525B');
    g.push(cuerpo(s, k, pr, ej, f));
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
