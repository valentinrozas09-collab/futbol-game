/* Núcleo: utilidades, constantes de atributos, posiciones y formaciones */
var G = (typeof globalThis !== 'undefined' ? globalThis : window).G = {};

/* ---------- Aleatoriedad (semilla reproducible) ---------- */
G.seed = Date.now() % 2147483647 || 1;
G.rand = function () { G.seed = (G.seed * 16807) % 2147483647; return (G.seed - 1) / 2147483646; };
G.ri = function (a, b) { return a + Math.floor(G.rand() * (b - a + 1)); };
G.rf = function (a, b) { return a + G.rand() * (b - a); };
G.pick = function (arr) { return arr[Math.floor(G.rand() * arr.length)]; };
G.gauss = function () { var u = 0, v = 0; while (u === 0) u = G.rand(); v = G.rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
G.clamp = function (x, a, b) { return x < a ? a : x > b ? b : x; };
G.wpick = function (items, wf) {
  var tot = 0, i, w = [];
  for (i = 0; i < items.length; i++) { w[i] = Math.max(0, wf(items[i])); tot += w[i]; }
  if (tot <= 0) return items[Math.floor(G.rand() * items.length)];
  var r = G.rand() * tot;
  for (i = 0; i < items.length; i++) { r -= w[i]; if (r <= 0) return items[i]; }
  return items[items.length - 1];
};
G.shuffle = function (a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(G.rand() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
G.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

/* ---------- Dinero ---------- */
G.money = function (v) {
  var s = v < 0 ? '-' : ''; v = Math.abs(v);
  if (v >= 1e6) return s + '$' + (v / 1e6).toFixed(v >= 1e7 ? 1 : 2).replace(/\.?0+$/, '') + ' M';
  if (v >= 1e3) return s + '$' + Math.round(v / 1e3) + ' mil';
  return s + '$' + Math.round(v);
};

/* ---------- Fechas (días desde 1/1/2000, sin zonas horarias) ---------- */
G.MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
G.DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
G.dayNum = function (y, m, d) { return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(2000, 0, 1)) / 864e5); };
G.dateOf = function (n) { var dt = new Date(Date.UTC(2000, 0, 1) + n * 864e5); return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate(), wd: dt.getUTCDay() }; };
G.fmtDate = function (n, long) { var o = G.dateOf(n); return (long ? G.DIAS[o.wd] + ' ' : '') + o.d + ' ' + G.MESES[o.m - 1] + (long ? ' ' + o.y : ''); };

/* ---------- Atributos (escala 1-20) ---------- */
G.ATTRS = [
  // técnicos
  ['fin', 'Remate', 'T'], ['lon', 'Tiro lejano', 'T'], ['pas', 'Pase', 'T'], ['cro', 'Centros', 'T'],
  ['dri', 'Regate', 'T'], ['fir', 'Primer toque', 'T'], ['tec', 'Técnica', 'T'], ['hea', 'Cabezazo', 'T'],
  ['tck', 'Entradas', 'T'], ['mar', 'Marcaje', 'T'], ['fk', 'Balón parado', 'T'],
  // mentales
  ['agg', 'Agresividad', 'M'], ['ant', 'Anticipación', 'M'], ['cmp', 'Compostura', 'M'], ['cnt', 'Concentración', 'M'],
  ['dec', 'Decisiones', 'M'], ['det', 'Determinación', 'M'], ['ldr', 'Liderazgo', 'M'], ['otb', 'Desmarque', 'M'],
  ['pos', 'Colocación', 'M'], ['tea', 'Juego en equipo', 'M'], ['vis', 'Visión', 'M'], ['wor', 'Sacrificio', 'M'],
  // físicos
  ['acc', 'Aceleración', 'F'], ['agi', 'Agilidad', 'F'], ['jmp', 'Salto', 'F'], ['pac', 'Velocidad', 'F'],
  ['sta', 'Resistencia', 'F'], ['str', 'Fuerza', 'F'],
  // arquero
  ['ref', 'Reflejos', 'P'], ['han', 'Blocaje', 'P'], ['aer', 'Juego aéreo', 'P'], ['one', 'Mano a mano', 'P'], ['kic', 'Saque', 'P']
];
G.ATTR_NAME = {}; G.ATTRS.forEach(function (a) { G.ATTR_NAME[a[0]] = a[1]; });
G.GROUPS = { T: 'Técnicos', M: 'Mentales', F: 'Físicos', P: 'Arquero' };
G.PHYS = ['acc', 'agi', 'jmp', 'pac', 'sta', 'str'];
G.GKA = ['ref', 'han', 'aer', 'one', 'kic'];

/* ---------- Posiciones ---------- */
G.POS = ['POR', 'DFC', 'LD', 'LI', 'MCD', 'MC', 'MD', 'MI', 'MCO', 'ED', 'EI', 'DC'];
G.POS_NAME = { POR: 'Arquero', DFC: 'Defensor central', LD: 'Lateral derecho', LI: 'Lateral izquierdo', MCD: 'Mediocentro defensivo', MC: 'Mediocampista central', MD: 'Volante derecho', MI: 'Volante izquierdo', MCO: 'Enganche', ED: 'Extremo derecho', EI: 'Extremo izquierdo', DC: 'Delantero centro' };
G.LINE = { POR: 'G', DFC: 'D', LD: 'D', LI: 'D', MCD: 'M', MC: 'M', MD: 'M', MI: 'M', MCO: 'A', ED: 'A', EI: 'A', DC: 'A' };
/* pesos de atributos por posición: definen la valoración (MED) */
G.PW = {
  POR: { ref: 6, han: 4, aer: 3, one: 4, kic: 2, cmp: 2, cnt: 3, pos: 3, dec: 2, agi: 3, ant: 2 },
  DFC: { tck: 4, mar: 5, hea: 4, pos: 5, str: 3, jmp: 3, ant: 3, cnt: 3, cmp: 2, dec: 2, pac: 2, pas: 1 },
  LD: { tck: 3, mar: 3, pos: 3, pac: 4, acc: 3, sta: 4, cro: 3, pas: 2, dri: 1, wor: 3, ant: 2, dec: 2 },
  LI: { tck: 3, mar: 3, pos: 3, pac: 4, acc: 3, sta: 4, cro: 3, pas: 2, dri: 1, wor: 3, ant: 2, dec: 2 },
  MCD: { tck: 4, mar: 3, pos: 4, ant: 3, pas: 3, dec: 3, cnt: 2, wor: 3, sta: 2, str: 2, tea: 2 },
  MC: { pas: 5, vis: 3, dec: 4, fir: 3, tec: 3, tea: 3, wor: 3, sta: 3, tck: 2, otb: 2, lon: 1, ant: 2 },
  MD: { cro: 4, pac: 4, acc: 3, dri: 3, sta: 3, pas: 3, wor: 3, tec: 2, otb: 2, dec: 2 },
  MI: { cro: 4, pac: 4, acc: 3, dri: 3, sta: 3, pas: 3, wor: 3, tec: 2, otb: 2, dec: 2 },
  MCO: { pas: 4, vis: 5, tec: 4, fir: 4, dri: 3, dec: 3, otb: 3, lon: 2, cmp: 3, fin: 2, agi: 2 },
  ED: { dri: 5, pac: 5, acc: 4, tec: 3, fir: 3, cro: 3, otb: 3, fin: 2, agi: 3, cmp: 2 },
  EI: { dri: 5, pac: 5, acc: 4, tec: 3, fir: 3, cro: 3, otb: 3, fin: 2, agi: 3, cmp: 2 },
  DC: { fin: 5, otb: 5, cmp: 4, fir: 3, hea: 3, pac: 3, acc: 3, ant: 3, str: 2, tec: 2, dri: 2 }
};
/* posiciones vecinas (para generar polivalencia) */
G.NEAR = { POR: [], DFC: ['MCD', 'LD', 'LI'], LD: ['MD', 'DFC'], LI: ['MI', 'DFC'], MCD: ['MC', 'DFC'], MC: ['MCD', 'MCO'], MD: ['ED', 'LD', 'MC'], MI: ['EI', 'LI', 'MC'], MCO: ['MC', 'DC', 'ED', 'EI'], ED: ['MD', 'EI', 'DC'], EI: ['MI', 'ED', 'DC'], DC: ['MCO', 'ED', 'EI'] };

/* ---------- Formaciones: posición + coordenadas (x 0-100 ancho, y 0-100 desde arco propio) ---------- */
G.FORMS = {
  '4-4-2': [['POR', 50, 5], ['LD', 85, 25], ['DFC', 62, 20], ['DFC', 38, 20], ['LI', 15, 25], ['MD', 85, 52], ['MC', 60, 48], ['MC', 40, 48], ['MI', 15, 52], ['DC', 60, 80], ['DC', 40, 80]],
  '4-3-3': [['POR', 50, 5], ['LD', 85, 25], ['DFC', 62, 20], ['DFC', 38, 20], ['LI', 15, 25], ['MCD', 50, 40], ['MC', 68, 52], ['MC', 32, 52], ['ED', 84, 76], ['EI', 16, 76], ['DC', 50, 84]],
  '4-2-3-1': [['POR', 50, 5], ['LD', 85, 25], ['DFC', 62, 20], ['DFC', 38, 20], ['LI', 15, 25], ['MCD', 62, 40], ['MCD', 38, 40], ['ED', 84, 66], ['MCO', 50, 64], ['EI', 16, 66], ['DC', 50, 84]],
  '4-1-4-1': [['POR', 50, 5], ['LD', 85, 25], ['DFC', 62, 20], ['DFC', 38, 20], ['LI', 15, 25], ['MCD', 50, 38], ['MD', 85, 58], ['MC', 62, 55], ['MC', 38, 55], ['MI', 15, 58], ['DC', 50, 82]],
  '4-3-1-2': [['POR', 50, 5], ['LD', 85, 25], ['DFC', 62, 20], ['DFC', 38, 20], ['LI', 15, 25], ['MCD', 50, 40], ['MC', 70, 50], ['MC', 30, 50], ['MCO', 50, 64], ['DC', 62, 82], ['DC', 38, 82]],
  '3-5-2': [['POR', 50, 5], ['DFC', 72, 20], ['DFC', 50, 17], ['DFC', 28, 20], ['MD', 88, 50], ['MCD', 50, 38], ['MC', 66, 52], ['MC', 34, 52], ['MI', 12, 50], ['DC', 60, 80], ['DC', 40, 80]],
  '3-4-3': [['POR', 50, 5], ['DFC', 72, 20], ['DFC', 50, 17], ['DFC', 28, 20], ['MD', 88, 48], ['MC', 60, 46], ['MC', 40, 46], ['MI', 12, 48], ['ED', 80, 76], ['EI', 20, 76], ['DC', 50, 84]],
  '5-3-2': [['POR', 50, 5], ['LD', 88, 32], ['DFC', 70, 20], ['DFC', 50, 17], ['DFC', 30, 20], ['LI', 12, 32], ['MC', 70, 50], ['MCD', 50, 44], ['MC', 30, 50], ['DC', 60, 80], ['DC', 40, 80]],
  '4-5-1': [['POR', 50, 5], ['LD', 85, 25], ['DFC', 62, 20], ['DFC', 38, 20], ['LI', 15, 25], ['MD', 85, 55], ['MC', 65, 50], ['MCD', 50, 40], ['MC', 35, 50], ['MI', 15, 55], ['DC', 50, 80]]
};

/* ---------- Instrucciones de equipo ---------- */
G.TACT_OPTS = {
  ment: { n: 'Mentalidad', o: ['Muy defensiva', 'Defensiva', 'Equilibrada', 'Ofensiva', 'Muy ofensiva'] },
  press: { n: 'Presión', o: ['Baja', 'Media', 'Alta'] },
  tempo: { n: 'Ritmo', o: ['Lento', 'Normal', 'Rápido'] },
  width: { n: 'Amplitud', o: ['Estrecha', 'Normal', 'Amplia'] },
  line: { n: 'Línea defensiva', o: ['Baja', 'Media', 'Alta'] },
  pass: { n: 'Estilo de pase', o: ['Corto', 'Mixto', 'Directo'] },
  counter: { n: 'Contraataque', o: ['No', 'Sí'] }
};
/* Estilos de juego (botones de Táctica y estilos de los clubes de la máquina) */
G.PRESETS = {
  'Equilibrado': { ment: 2, press: 1, tempo: 1, width: 1, line: 1, pass: 1, counter: 0 },
  'Posesión': { ment: 2, press: 1, tempo: 0, width: 1, line: 2, pass: 0, counter: 0 },
  'Presión alta': { ment: 3, press: 2, tempo: 2, width: 1, line: 2, pass: 1, counter: 0 },
  'Contragolpe': { ment: 1, press: 0, tempo: 2, width: 1, line: 0, pass: 2, counter: 1 },
  'Por las bandas': { ment: 3, press: 1, tempo: 1, width: 2, line: 1, pass: 1, counter: 0 },
  'Juego directo': { ment: 2, press: 1, tempo: 2, width: 1, line: 1, pass: 2, counter: 0 },
  'Bloque bajo': { ment: 1, press: 0, tempo: 1, width: 0, line: 0, pass: 1, counter: 0 },
  'Cerrar el partido': { ment: 0, press: 0, tempo: 0, width: 0, line: 0, pass: 1, counter: 1 }
};
G.defaultTactic = function (form) { return { form: form || '4-4-2', ment: 2, press: 1, tempo: 1, width: 1, line: 1, pass: 1, counter: 0 }; };

/* ---------- Valoración de un jugador ---------- */
G.posRating = function (p, pos) {
  var w = G.PW[pos], s = 0, t = 0, k;
  for (k in w) { s += p.a[k] * w[k]; t += w[k]; }
  return s / t; // 1-20
};
G.famFactor = function (f) { return f >= 20 ? 1 : f >= 15 ? 0.94 : f >= 10 ? 0.84 : f >= 5 ? 0.7 : 0.55; };
G.ovrAt = function (p, pos) { return G.clamp(Math.round(G.posRating(p, pos) * 5 * G.famFactor(p.fam[pos] || 1)), 1, 99); };
G.ovr = function (p) { return G.clamp(Math.round(G.posRating(p, p.pos) * 5), 1, 99); };
G.ovrColor = function (o) { return o >= 80 ? 'o5' : o >= 70 ? 'o4' : o >= 60 ? 'o3' : o >= 50 ? 'o2' : 'o1'; };

/* ---------- Valor de mercado ---------- */
G.calcValue = function (p) {
  var o = G.ovr(p), age = p.age;
  var base = Math.pow(1.14, o - 40) * 60000;
  var ageF = age <= 20 ? 1.25 : age <= 23 ? 1.35 : age <= 27 ? 1.2 : age <= 29 ? 1 : age <= 31 ? 0.7 : age <= 33 ? 0.4 : 0.2;
  var potF = age <= 23 ? 1 + Math.max(0, p.pa - o) / 25 : 1;
  var cF = p.contract ? (p.contract.years <= 0 ? 0.3 : p.contract.years === 1 ? 0.75 : 1) : 1;
  var v = base * ageF * potF * cF;
  var mag = Math.pow(10, Math.floor(Math.log10(Math.max(v, 1000))) - 1);
  return Math.max(10000, Math.round(v / mag) * mag);
};
G.calcWage = function (p, rep) { // salario semanal pretendido
  var o = G.ovr(p);
  var w = Math.pow(1.1, o - 40) * 550 * (0.6 + (rep || 50) / 100);
  if (p.age <= 19) w *= 0.5;
  var mag = Math.pow(10, Math.floor(Math.log10(Math.max(w, 100))) - 1);
  return Math.max(300, Math.round(w / mag) * mag);
};
