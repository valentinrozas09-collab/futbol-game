/* Ascenso: Primera B Metropolitana y Torneo Federal A (temporada 2026, formato real).

   PRIMERA B METROPOLITANA (div 3): 22 clubes directamente afiliados a AFA, liga larga de todos contra todos
   a dos ruedas (42 fechas). El campeón asciende a la Primera Nacional. Del 2º al 9º juegan el Reducido por el
   segundo ascenso. Los dos últimos descienden a la Primera C (que el juego no simula).

   TORNEO FEDERAL A (div 4): 37 clubes indirectamente afiliados, en cuatro zonas regionales (una de 10 y tres de 9).
   - 1ª etapa: todos contra todos a dos ruedas dentro de la zona. Clasifican 18 a la etapa campeonato:
     del 1º al 5º de la zona de 10, del 1º al 4º de las de 9 y el mejor 5º de esas zonas. El resto va a la Reválida.
   - Etapa campeonato: 2ª etapa en dos zonas de 9 a una rueda; los 4 primeros de cada una juegan cruces de ida y
     vuelta (3ª y 4ª etapa) y una final en cancha neutral. El campeón asciende a la Primera Nacional.
   - Reválida: 1ª fase en dos zonas a una rueda con los 19 que no clasificaron (pasan los 6 primeros de cada una).
     2ª fase: esos 12 + los 10 eliminados de la 2ª etapa + los 4 de la 3ª etapa (26), a ida y vuelta.
     3ª a 6ª fase: los 13 ganadores + los 2 perdedores de la 4ª etapa + el perdedor de la final (16), a ida y vuelta.
     El ganador de la 6ª fase es el segundo ascendido.
   - Descenso: con los puntos de la 1ª etapa y de la 1ª fase de la Reválida (promedio por partido), los dos
     peores de cada zona de la Reválida bajan al Regional Federal Amateur (cuatro en total).

   Fuente: Wikipedia, temporadas 2026 de la Primera B Metropolitana y del Torneo Federal A (que citan el
   reglamento oficial) y reglamento de la Primera B 2026 de AFA según la prensa. Algunos detalles no están
   confirmados y se resolvieron de forma aproximada: ver el comentario de cada fase. */

// [nombre, sigla, color 1, color 2, ciudad, división, zona del Federal A (región), jerarquía, afiliación]
// división 3: B Metro · 4: Federal A · 5: Primera C (no se simula) · 6: Regional Federal Amateur (no se simula)
G.ASC = [
  // Primera B Metropolitana 2026 (los otros cuatro ya estaban en el juego: Arsenal, Villa Dálmine, Excursionistas y Talleres de R. de E.)
  ['Argentino de Merlo', 'AME', '#6cc4ee', '#ffffff', 'Merlo', 3, '', 31, 'metro'],
  ['Argentino de Quilmes', 'AQU', '#6cc4ee', '#ffffff', 'Quilmes', 3, '', 33, 'metro'],
  ['Brown de Adrogué', 'BRA', '#ffd200', '#111111', 'Adrogué', 3, '', 34, 'metro'],
  ['Comunicaciones', 'COM', '#ffd200', '#111111', 'Agronomía', 3, '', 32, 'metro'],
  ['Defensores Unidos', 'DUN', '#e30613', '#ffffff', 'Zárate', 3, '', 31, 'metro'],
  ['Deportivo Armenio', 'ARM', '#e30613', '#0b2a8b', 'Ingeniero Maschwitz', 3, '', 32, 'metro'],
  ['Deportivo Laferrere', 'LAF', '#00843d', '#ffffff', 'Gregorio de Laferrere', 3, '', 30, 'metro'],
  ['Deportivo Merlo', 'DME', '#6cc4ee', '#ffffff', 'Merlo', 3, '', 31, 'metro'],
  ['Dock Sud', 'DOC', '#0b2a8b', '#ffffff', 'Dock Sud', 3, '', 30, 'metro'],
  ['Fénix', 'FEN', '#111111', '#e30613', 'Pilar', 3, '', 29, 'metro'],
  ['Flandria', 'FLA', '#ffd200', '#00843d', 'Jáuregui', 3, '', 32, 'metro'],
  ['Liniers', 'LIN', '#00843d', '#111111', 'Villegas', 3, '', 28, 'metro'],
  ['Real Pilar', 'RPI', '#0b2a6b', '#ffffff', 'Pilar', 3, '', 33, 'metro'],
  ['Sacachispas', 'SAC', '#8e6bbf', '#ffffff', 'Villa Soldati', 3, '', 29, 'metro'],
  ['San Martín de Burzaco', 'SMB', '#0b2a8b', '#e30613', 'Burzaco', 3, '', 30, 'metro'],
  ['Sportivo Italiano', 'ITA', '#1e6bd6', '#ffffff', 'Ciudad Evita', 3, '', 31, 'metro'],
  ['UAI Urquiza', 'UAI', '#ffffff', '#e30613', 'Villa Lynch', 3, '', 31, 'metro'],
  ['Villa San Carlos', 'VSC', '#6cc4ee', '#ffffff', 'Berisso', 3, '', 32, 'metro'],
  // Torneo Federal A 2026 · Zona A
  ['9 de Julio de Rafaela', 'NJR', '#e30613', '#ffffff', 'Rafaela', 4, 'A', 30, 'federal'],
  ['Atlético Escobar', 'ESC', '#5b2a86', '#111111', 'Ingeniero Maschwitz', 4, 'A', 26, 'federal'],
  ['Defensores de Belgrano de Villa Ramallo', 'DBR', '#7a1e3a', '#ffffff', 'Villa Ramallo', 4, 'A', 30, 'federal'],
  ['Douglas Haig', 'DOU', '#e30613', '#111111', 'Pergamino', 4, 'A', 32, 'federal'],
  ['El Linqueño', 'ELI', '#ffffff', '#0b2a8b', 'Lincoln', 4, 'A', 28, 'federal'],
  ['Gimnasia y Esgrima de Chivilcoy', 'GCH', '#00843d', '#ffffff', 'Chivilcoy', 4, 'A', 29, 'federal'],
  ['Gimnasia y Esgrima de Concepción del Uruguay', 'GCU', '#ffffff', '#6cc4ee', 'Concepción del Uruguay', 4, 'A', 31, 'federal'],
  ['Independiente de Chivilcoy', 'ICH', '#e30613', '#ffffff', 'Chivilcoy', 4, 'A', 28, 'federal'],
  ['Sportivo Belgrano', 'SBE', '#00843d', '#ffffff', 'San Francisco', 4, 'A', 31, 'federal'],
  ['Sportivo Las Parejas', 'SLP', '#e30613', '#00843d', 'Las Parejas', 4, 'A', 29, 'federal'],
  // Zona B (Boca Unidos, Juventud Antoniana, San Martín de Formosa y Sarmiento de Resistencia ya estaban)
  ['Bartolomé Mitre de Posadas', 'BMI', '#0b2a8b', '#ffd200', 'Posadas', 4, 'B', 28, 'federal'],
  ['Defensores de Vilelas', 'DVI', '#00843d', '#ffffff', 'Puerto Vilelas', 4, 'B', 26, 'federal'],
  ['Sarmiento de La Banda', 'SLB', '#ffffff', '#0b2a8b', 'La Banda', 4, 'B', 28, 'federal'],
  ['Sol de América de Formosa', 'SDA', '#0b2a8b', '#ffffff', 'Formosa', 4, 'B', 27, 'federal'],
  ['Tucumán Central', 'TCE', '#e30613', '#ffffff', 'San Miguel de Tucumán', 4, 'B', 27, 'federal'],
  // Zona C
  ['Argentino de Monte Maíz', 'AMM', '#6cc4ee', '#ffffff', 'Monte Maíz', 4, 'C', 27, 'federal'],
  ['Atenas de Río Cuarto', 'ATE', '#0b2a8b', '#ffffff', 'Río Cuarto', 4, 'C', 28, 'federal'],
  ['Cipolletti', 'CIP', '#111111', '#ffffff', 'Cipolletti', 4, 'C', 32, 'federal'],
  ['Costa Brava', 'CBR', '#e30613', '#ffffff', 'General Pico', 4, 'C', 27, 'federal'],
  ['Deportivo Rincón', 'RIN', '#111111', '#6cc4ee', 'Rincón de los Sauces', 4, 'C', 27, 'federal'],
  ['FADEP', 'FAD', '#0b2a8b', '#e30613', 'Russell', 4, 'C', 26, 'federal'],
  ['Huracán Las Heras', 'HLH', '#ffffff', '#e30613', 'Las Heras', 4, 'C', 29, 'federal'],
  ['Juventud Unida Universitario', 'JUU', '#0b2a8b', '#ffd200', 'San Luis', 4, 'C', 29, 'federal'],
  ['San Martín de Mendoza', 'SMM', '#e30613', '#ffffff', 'San Martín', 4, 'C', 28, 'federal'],
  // Zona D
  ['Alvarado', 'ALV', '#0b2a8b', '#ffffff', 'Mar del Plata', 4, 'D', 30, 'federal'],
  ['Círculo Deportivo', 'CIR', '#00843d', '#e30613', 'Comandante Nicanor Otamendi', 4, 'D', 27, 'federal'],
  ['Germinal', 'GER', '#00843d', '#ffffff', 'Rawson', 4, 'D', 26, 'federal'],
  ['Guillermo Brown', 'GBR', '#ffffff', '#6cc4ee', 'Puerto Madryn', 4, 'D', 31, 'federal'],
  ['Kimberley', 'KIM', '#ffffff', '#00843d', 'Mar del Plata', 4, 'D', 27, 'federal'],
  ['Olimpo', 'OLI', '#111111', '#ffd200', 'Bahía Blanca', 4, 'D', 32, 'federal'],
  ['Santamarina', 'SAN', '#111111', '#ffd200', 'Tandil', 4, 'D', 30, 'federal'],
  ['Sol de Mayo', 'SDM', '#6cc4ee', '#ffffff', 'Viedma', 4, 'D', 27, 'federal'],
  ['Villa Mitre', 'VMI', '#00843d', '#111111', 'Bahía Blanca', 4, 'D', 30, 'federal'],
  // Primera C (no se simula): Luján y Berazategui ganaron el ascenso a la B en 2026
  ['Luján', 'LUJ', '#ffffff', '#00843d', 'Luján', 5, '', 30, 'metro'],
  ['Berazategui', 'BER', '#00843d', '#ffd200', 'Berazategui', 5, '', 29, 'metro'],
  ['Cañuelas', 'CAN', '#e30613', '#ffffff', 'Cañuelas', 5, '', 27, 'metro'],
  ['Deportivo Español', 'DES', '#e30613', '#ffd200', 'Parque Avellaneda', 5, '', 28, 'metro'],
  ['Claypole', 'CLA', '#e30613', '#ffffff', 'Claypole', 5, '', 26, 'metro'],
  ['Central Córdoba de Rosario', 'CCR', '#0b2a8b', '#e30613', 'Rosario', 5, '', 27, 'metro'],
  ['Argentino de Rosario', 'ARO', '#6cc4ee', '#ffffff', 'Rosario', 5, '', 26, 'metro'],
  // Regional Federal Amateur (no se simula): los cuatro que descendieron del Federal A en 2025
  ['Gutiérrez', 'GUT', '#e30613', '#ffffff', 'Gutiérrez', 6, 'C', 27, 'federal'],
  ['Crucero del Norte', 'CRU', '#e30613', '#0b2a8b', 'Garupá', 6, 'B', 27, 'federal'],
  ['Ben Hur', 'BHU', '#0b2a8b', '#ffffff', 'Rafaela', 6, 'A', 27, 'federal'],
  ['Estudiantes de San Luis', 'ESL', '#00843d', '#ffffff', 'San Luis', 6, 'C', 27, 'federal']
];
G.BM_SIZE = 22; G.FA_SIZE = 37;
G.ASC_LEAGUES = [{ id: 3, n: 'Primera B Metropolitana', short: 'B Metro' }, { id: 4, n: 'Torneo Federal A', short: 'Federal A' }, { id: 5, n: 'Primera C', short: 'Primera C' }, { id: 6, n: 'Regional Federal Amateur', short: 'Regional' }];
G.ASC_LEAGUES.forEach(function (l) { G.LEAGUES[l.id] = l; });
G.ascTableName = function (tk) {
  if (tk === 'BM') return G.LEAGUES[3].n;
  var z = tk.slice(-1);
  return tk.indexOf('FA2_') === 0 ? 'Federal A · 2ª etapa · Zona ' + z : tk.indexOf('FR_') === 0 ? 'Federal A · Reválida · Zona ' + z : 'Federal A · Zona ' + z;
};
G.isAsc = function (comp) { return comp === 'BM' || comp === 'FA' || comp === 'FA2' || comp === 'FR'; };
G.ASC_COMP = { BM: 'Primera B Metropolitana', FA: 'Torneo Federal A', FA2: 'Torneo Federal A · 2ª etapa', FR: 'Torneo Federal A · Reválida' };
G.ASC_STAGES = {
  bq: 'Reducido · Cuartos de final', bs: 'Reducido · Semifinal', bf: 'Reducido · Final',
  c3: '3ª etapa', c4: '4ª etapa (semifinal)', c5: 'Final por el ascenso',
  v2: 'Reválida · 2ª fase', v3: 'Reválida · 3ª fase', v4: 'Reválida · 4ª fase', v5: 'Reválida · 5ª fase', v6: 'Reválida · Final'
};
Object.keys(G.ASC_STAGES).forEach(function (k) { G.STAGE_NAMES[k] = G.ASC_STAGES[k]; });

/* ---------- clubes ---------- */
// agrega los clubes del Ascenso que falten (partida nueva o guardada): van después de los extranjeros
G.ascAdd = function () {
  var S = G.S, have = {};
  S.clubs.forEach(function (c) { if (c.ax != null) have[c.ax] = 1; });
  G.ASC.forEach(function (d, i) {
    if (have[i]) return;
    var c = G.newClub(S.clubs.length, d, d[5], G.clamp(d[7] + G.ri(-2, 2), 15, 95));
    c.ax = i; c.zone = d[5] === 4 ? d[6] : ''; c.reg = d[6] || ''; c.lg = d[8];
    c.cap = Math.round((3000 + d[7] * d[7] * 4 + G.ri(0, 4000)) / 500) * 500;
    S.clubs.push(c);
    G.buildSquad(c, d[7]);
    G.autoLineup(c);
  });
};
// partidas guardadas antes del Ascenso simulado: los del Federal A que estaban en el pozo de ascenso pasan a la división 4
G.ascMigrate = function () {
  var S = G.S; if (!S || !S.clubs || S.ascV) return;
  S.clubs.forEach(function (c) {
    if (c.div === 3 && c.lg === 'federal') { c.div = 4; c.reg = c.reg || 'B'; c.zone = c.reg; }
  });
  var n0 = S.clubs.length;
  G.ascAdd();
  G.initStaff();
  S.clubs.slice(n0).forEach(function (c) { c.conf = 60; c.seasonFin = { inc: 0, exp: 0 }; c.wBud = Math.round(G.wageBill(c) * 1.1 / 100) * 100; c.tBud = Math.round(c.bal * 0.35 / 10000) * 10000; G.squadOf(c).forEach(function (p) { p.o0 = G.ovr(p); }); });
  S.ascV = 1;
};

/* ---------- calendario ---------- */
G.ascDates = function (Y) {
  var bm = [], d = G.nextWd(G.dayNum(Y, 2, 1), 6), i;
  for (i = 0; i < 42; i++) { bm.push(d); var wd = G.dateOf(d).wd; d += wd === 6 && i % 8 === 3 ? 4 : wd === 3 ? 3 : 7; } // cinco fechas entre semana
  var last = bm[41], s1 = G.nextWd(last + 1, 6);
  var fa = []; d = G.nextWd(G.dayNum(Y, 3, 20), 0);
  for (i = 0; i < 40; i++) fa.push(d + i * 7);
  return { BM: bm, BMred: [[s1, s1 + 7], [s1 + 14, s1 + 21], [s1 + 28, s1 + 35]], FA: fa };
};

/* ---------- fixture ---------- */
// todos contra todos (una o dos ruedas) de una lista de clubes; con número impar, uno queda libre en cada fecha
G.ascRR = function (ids, dbl, comp, tk, days) {
  var S = G.S, t = G.shuffle(ids.slice());
  if (t.length % 2) t.push(-1);
  var rds = G.roundRobin(t); if (!dbl) rds = rds.slice(0, t.length - 1);
  S.tables[tk] = S.tables[tk] || {};
  ids.forEach(function (id) { S.tables[tk][id] = G.newRow(); S.asc.tk[id] = tk; });
  rds.forEach(function (rd, i) { rd.forEach(function (m) { if (m[0] < 0 || m[1] < 0) return; G.addFx({ comp: comp, r: i + 1, day: days[i], h: m[0], a: m[1], tk: tk }); }); });
  return rds.length;
};
// reparte las zonas del Federal A: cada club en su región, equilibrando tamaños (una zona de 10 y tres de 9 con 37)
G.faZones = function (ids) {
  var S = G.S, Z = ['A', 'B', 'C', 'D'], n = ids.length, size = {}, by = { A: [], B: [], C: [], D: [] };
  Z.forEach(function (z, i) { size[z] = Math.floor(n / 4) + (i < n % 4 ? 1 : 0); });
  ids.forEach(function (id) { var c = S.clubs[id], r = c.reg || c.zone, z = Z.indexOf(r) >= 0 ? r : null; if (z && !c.reg) c.reg = z; if (z) by[z].push(id); else by[Z.slice().sort(function (a, b) { return by[a].length - by[b].length; })[0]].push(id); });
  // la zona más grande se queda con el lugar extra
  var order = Z.slice().sort(function (a, b) { return by[b].length - by[a].length; }), tgt = {};
  order.forEach(function (z, i) { tgt[z] = Math.floor(n / 4) + (i < n % 4 ? 1 : 0); });
  var extra = [];
  Z.forEach(function (z) { while (by[z].length > tgt[z]) extra.push(by[z].splice(G.ri(0, by[z].length - 1), 1)[0]); });
  extra.forEach(function (id) { var z = Z.filter(function (q) { return by[q].length < tgt[q]; })[0]; by[z].push(id); });
  Z.forEach(function (z) { by[z].forEach(function (id) { S.clubs[id].zone = z; }); });
  return by;
};
G.ascSetup = function (D) {
  var S = G.S, Y = S.year, AD = G.ascDates(Y);
  S.asc = { d: AD, tk: {}, seed: {}, bmChamp: null, bmRed: null, faChamp: null, faRev: null, faDown: null, bmDown: null };
  var bm = S.clubs.filter(function (c) { return c.div === 3; }).map(function (c) { return c.id; });
  if (bm.length >= 4) { G.ascRR(bm, true, 'BM', 'BM', AD.BM); S.asc.bmN = bm.length; }
  var fa = S.clubs.filter(function (c) { return c.div === 4; }).map(function (c) { return c.id; });
  if (fa.length >= 16) {
    var by = G.faZones(fa);
    ['A', 'B', 'C', 'D'].forEach(function (z) { G.ascRR(by[z], true, 'FA', 'FA_' + z, AD.FA); });
    S.asc.faN = fa.length;
  }
};

/* ---------- resultados ---------- */
G.ascLeague = function (fx) {
  var S = G.S, T = S.tables[fx.tk];
  G.addSide(T, fx.h, fx.hg, fx.ag); G.addSide(T, fx.a, fx.ag, fx.hg);
  var phaseDone = function (comp) { return !S.fixtures.some(function (f) { return f.comp === comp && !f.stage && !f.done; }); };
  var any = function (pred) { return S.fixtures.some(pred); };
  if (fx.comp === 'BM' && phaseDone('BM') && !any(function (f) { return f.comp === 'BM' && f.stage; })) G.bmReducido();
  if (fx.comp === 'FA' && phaseDone('FA') && !any(function (f) { return f.comp === 'FA2'; })) G.faStage2();
  if ((fx.comp === 'FA2' || fx.comp === 'FR') && phaseDone('FA2') && phaseDone('FR')) {
    if (S.asc.faDown == null) G.faRelegation();
    if (!any(function (f) { return f.stage === 'c3'; })) G.faStage3();
  }
};
// posición y puntos de un club en la tabla de su fase (para ordenar y dar ventaja deportiva)
G.ascSeedVal = function (id) {
  var S = G.S, tk = S.asc.tk[id], T = tk && S.tables[tk], r = T && T[id] || G.newRow();
  return { pos: tk ? G.posIn(tk, id) : 99, ppg: r.p ? r.pts / r.p : 0, gd: r.gf - r.ga, gf: r.gf };
};
G.ascCmp = function (x, y) {
  var S = G.S, sx = S.asc.seed[x], sy = S.asc.seed[y];
  if (sx != null && sy != null && sx !== sy) return sx - sy;
  var a = G.ascSeedVal(x), b = G.ascSeedVal(y);
  return a.pos - b.pos || b.ppg - a.ppg || b.gd - a.gd || b.gf - a.gf || x - y;
};
// serie de ida y vuelta: el mejor ubicado define de local; adv = quién pasa si empatan en el global (null: penales)
G.ascTie = function (comp, stage, top, low, days, slot, adv) {
  var l1 = G.addFx({ comp: comp, stage: stage, slot: slot, leg: 1, day: days[0], h: low, a: top, adv: adv });
  G.addFx({ comp: comp, stage: stage, slot: slot, leg: 2, pair: l1.id, day: days[1], h: top, a: low, adv: adv, ko: adv == null, noET: true });
};
// cruces del mejor contra el peor de una lista ordenada
G.ascPairs = function (comp, stage, ids, days, adv) {
  var n = ids.length;
  for (var i = 0; i < n / 2; i++) G.ascTie(comp, stage, ids[i], ids[n - 1 - i], days, i, adv ? ids[i] : null);
  G.ascNews(comp, stage);
};
G.ascKo = function (fx, m) {
  var S = G.S, st = fx.stage;
  if (st === 'c5') { // final del Federal A a partido único: penales
    var w = m.winner === 0 ? fx.h : fx.a, l = w === fx.h ? fx.a : fx.h;
    fx.winner = w; S.asc.faChamp = w; S.asc.seed[l] = 0;
    G.ascPromoted(w, 'Torneo Federal A', 'campeón del ');
    if (l === S.user) G.msg('Asistente', 'Perdimos la final', 'Se escapó el ascenso directo, pero seguimos en carrera: entramos a la 3ª fase de la Reválida.', true);
    G.faNext();
    return;
  }
  if (fx.leg !== 2) return;
  var tw = m.tieWinner === 0 ? fx.h : m.tieWinner === 1 ? fx.a : fx.adv;
  fx.winner = tw; fx.tw = tw;
  var lo = tw === fx.h ? fx.a : fx.h;
  if (lo === S.user) G.msg('Asistente', 'Eliminados', 'Quedamos afuera en ' + G.STAGE_NAMES[st].toLowerCase() + ' ante ' + G.esc(S.clubs[tw].n) + '.', true);
  if (st === 'bf') { S.asc.bmRed = tw; G.ascPromoted(tw, 'Reducido de la Primera B', 'ganador del '); return; }
  if (st === 'v6') { S.asc.faRev = tw; G.ascPromoted(tw, 'Reválida del Federal A', 'ganador de la '); return; }
  if (fx.comp === 'BM') G.bmNext(); else G.faNext();
};
G.ascPromoted = function (id, what, pre) {
  var S = G.S;
  G.news(S.clubs[id].n + ', ' + pre + what + ', asciende a la ' + G.LEAGUES[1].n + '.');
  G.income(S.clubs[id], 'Premios', 400000);
  if (id === S.user) { S.manager.trophies.push(what + ' ' + S.year); G.msg('Directiva', '¡Ascendimos!', '¡Somos ' + pre + '<b>' + what + '</b>! El año que viene jugamos en la <b>' + G.LEAGUES[1].n + '</b>.', true); }
};
G.ascNews = function (comp, st) {
  var S = G.S, mine = S.fixtures.filter(function (f) { return f.stage === st && !f.done && (f.h === S.user || f.a === S.user); }).sort(function (a, b) { return a.day - b.day; })[0];
  if (!mine) return;
  var opp = S.clubs[mine.h === S.user ? mine.a : mine.h];
  G.msg('Asociación de Fútbol', G.STAGE_NAMES[st], 'Rival: <b>' + G.esc(opp.n) + '</b>' + (mine.neutral ? ', en cancha neutral' : '') + ', el ' + G.fmtDate(mine.day, true) + '.' + (mine.adv != null ? ' Si la serie termina igualada, pasa ' + (mine.adv === S.user ? 'nuestro equipo' : G.esc(S.clubs[mine.adv].n)) + ' por ventaja deportiva.' : ''), true);
};

/* ---------- B Metro: Reducido (del 2º al 9º) ---------- */
// Formato del Reducido aproximado: cuartos y semifinales a ida y vuelta con ventaja deportiva para el mejor ubicado;
// final a ida y vuelta con penales. (El cruce exacto y la ventaja deportiva no están confirmados en las fuentes.)
G.bmReducido = function () {
  var S = G.S, t = G.sortedTable('BM').map(function (r) { return r.id; });
  S.asc.bmChamp = t[0];
  G.ascPromoted(t[0], 'Primera B Metropolitana', 'campeones de la ');
  S.asc.bmDown = t.slice(-2);
  S.asc.bmDown.forEach(function (id) { if (id === S.user) G.msg('Directiva', 'Descendimos', 'Terminamos entre los dos últimos de la Primera B y el año que viene jugamos en la Primera C.', true); });
  var red = t.slice(1, 9);
  red.forEach(function (id, i) { S.asc.seed[id] = i + 1; });
  G.ascPairs('BM', 'bq', red, S.asc.d.BMred[0], true);
  if (S.clubs[S.user].div === 3 && red.indexOf(S.user) < 0 && t[0] !== S.user) G.msg('Asistente', 'Terminó la temporada regular', 'No alcanzamos los puestos del Reducido (del 2º al 9º).', true);
};
G.bmNext = function () {
  var S = G.S, step = { bq: ['bs', 1, true], bs: ['bf', 2, false] };
  ['bq', 'bs'].forEach(function (st) {
    var fx = S.fixtures.filter(function (f) { return f.comp === 'BM' && f.stage === st && f.leg === 2; }), nx = step[st];
    if (!fx.length || fx.some(function (f) { return !f.done; }) || S.fixtures.some(function (f) { return f.stage === nx[0]; })) return;
    var ws = fx.map(function (f) { return f.winner; }).sort(G.ascCmp);
    G.ascPairs('BM', nx[0], ws, S.asc.d.BMred[nx[1]], nx[2]);
  });
};

/* ---------- Federal A ---------- */
// clasificados a la etapa campeonato: 5 de la zona de 10 (o más), 4 de las de 9 y el resto hasta 18 con los mejores 5º
G.faStage2 = function () {
  var S = G.S, Z = ['A', 'B', 'C', 'D'], q = [], rest = [], fifths = [];
  Z.forEach(function (z) {
    var t = G.sortedTable('FA_' + z).map(function (r) { return r.id; }), k = t.length >= 10 ? 5 : 4;
    q = q.concat(t.slice(0, k)); if (k === 4 && t[4] != null) fifths.push(t[4]); rest = rest.concat(t.slice(k).filter(function (id) { return id !== t[4] || k === 5; }));
  });
  fifths.sort(function (x, y) { return G.ascCmp(x, y); });
  while (q.length < 18 && fifths.length) q.push(fifths.shift());
  rest = rest.concat(fifths);
  // 2ª etapa: dos zonas de 9 a una rueda (el orden de clasificación se reparte en zig-zag)
  var qs = q.slice().sort(G.ascCmp), A2 = [], B2 = [];
  qs.forEach(function (id, i) { ((i % 4 === 0 || i % 4 === 3) ? A2 : B2).push(id); });
  var d = S.asc.d.FA, from = 18;
  G.ascRR(A2, false, 'FA2', 'FA2_A', d.slice(from)); G.ascRR(B2, false, 'FA2', 'FA2_B', d.slice(from));
  // Reválida 1ª fase: los que no clasificaron, en dos zonas a una rueda
  var rs = rest.slice().sort(function (x, y) { return S.clubs[x].zone.localeCompare(S.clubs[y].zone) || G.ascCmp(x, y); }), RA = [], RB = [];
  rs.forEach(function (id, i) { (i < Math.ceil(rs.length / 2) ? RA : RB).push(id); });
  G.ascRR(RA, false, 'FR', 'FR_A', d.slice(from)); G.ascRR(RB, false, 'FR', 'FR_B', d.slice(from));
  var u = S.user, uc = S.clubs[u];
  if (uc.div === 4) G.msg('Asociación de Fútbol', 'Federal A: terminó la 1ª etapa', q.indexOf(u) >= 0 ? '¡Clasificamos a la etapa campeonato! Jugamos la 2ª etapa en la <b>Zona ' + (A2.indexOf(u) >= 0 ? 'A' : 'B') + '</b>.' : 'No clasificamos a la etapa campeonato: jugamos la <b>Reválida</b> (Zona ' + (RA.indexOf(u) >= 0 ? 'A' : 'B') + '). Ojo con el descenso: cuentan los puntos de la 1ª etapa y de esta fase.', true);
};
// descenso: puntos de la 1ª etapa + 1ª fase de la Reválida, por promedio; bajan los dos peores de cada zona
G.faRelTable = function (z) {
  var S = G.S, T = S.tables['FR_' + z] || {};
  return Object.keys(T).map(function (k) {
    var id = +k, r1 = S.tables['FA_' + S.clubs[id].zone] && S.tables['FA_' + S.clubs[id].zone][id] || G.newRow(), r2 = T[id];
    var pts = r1.pts + r2.pts, p = r1.p + r2.p;
    return { id: id, pts: pts, p: p, avg: p ? pts / p : 0, gd: r1.gf - r1.ga + r2.gf - r2.ga };
  }).sort(function (a, b) { return b.avg - a.avg || b.pts - a.pts || b.gd - a.gd; });
};
G.faRelegation = function () {
  var S = G.S, down = [];
  ['A', 'B'].forEach(function (z) { var t = G.faRelTable(z); down = down.concat(t.slice(-2).map(function (r) { return r.id; })); });
  S.asc.faDown = down;
  G.news('Descienden del Federal A al Regional Amateur: ' + down.map(function (id) { return S.clubs[id].n; }).join(', ') + '.');
  if (down.indexOf(S.user) >= 0) G.msg('Directiva', 'Descendimos', 'Quedamos entre los dos peores promedios de nuestra zona de la Reválida: el año que viene jugamos el Regional Federal Amateur.', true);
};
// 3ª etapa (cuartos, 1A-4B, 2A-3B, 1B-4A, 2B-3A) y 2ª fase de la Reválida (cuando terminan los cuartos).
// La ventaja deportiva en los cruces del Federal A es aproximada: pasa el mejor ubicado si empatan en el global.
G.faStage3 = function () {
  var S = G.S, A = G.sortedTable('FA2_A').map(function (r) { return r.id; }), B = G.sortedTable('FA2_B').map(function (r) { return r.id; }), d = S.asc.d.FA;
  [[A[0], B[3]], [A[1], B[2]], [B[0], A[3]], [B[1], A[2]]].forEach(function (p, i) { G.ascTie('FA', 'c3', p[0], p[1], [d[27], d[28]], i, p[0]); });
  G.ascNews('FA', 'c3');
  // orden para la Reválida: eliminados de la 2ª etapa (5º a 9º) y los 6 primeros de cada zona de la 1ª fase
  A.slice(4).concat(B.slice(4)).forEach(function (id) { S.asc.seed[id] = 20 + G.ascSeedVal(id).pos; });
  ['FR_A', 'FR_B'].forEach(function (k) { G.sortedTable(k).forEach(function (r, i) { S.asc.seed[r.id] = i < 6 ? 30 + i : 99; }); });
  var u = S.user;
  if (S.clubs[u].div === 4 && A.slice(0, 4).concat(B.slice(0, 4)).indexOf(u) < 0 && !(S.asc.seed[u] < 99)) G.msg('Asistente', 'Terminó nuestro Federal A', 'No pasamos a la 2ª fase de la Reválida. La temporada terminó para nosotros.', true);
};
G.faNext = function () {
  var S = G.S, d = S.asc.d.FA, stage = function (st) { return S.fixtures.filter(function (f) { return f.comp === 'FA' && f.stage === st && (f.leg === 2 || st === 'c5'); }); };
  var done = function (st) { var x = stage(st); return x.length && !x.some(function (f) { return !f.done; }); }, exists = function (st) { return S.fixtures.some(function (f) { return f.stage === st; }); };
  var losers = function (st) { return stage(st).map(function (f) { return f.winner === f.h ? f.a : f.h; }); }, winners = function (st) { return stage(st).map(function (f) { return f.winner; }); };
  if (done('c3') && !exists('c4')) {
    var w = winners('c3'); // semifinales: ganador del cruce 0 contra el 1 y del 2 contra el 3
    [[w[0], w[1]], [w[2], w[3]]].forEach(function (p, i) { var s = [p[0], p[1]].sort(G.ascCmp); G.ascTie('FA', 'c4', s[0], s[1], [d[29], d[30]], i, s[0]); });
    G.ascNews('FA', 'c4');
  }
  if (done('c3') && !exists('v2')) {
    losers('c3').forEach(function (id) { S.asc.seed[id] = 10 + G.ascSeedVal(id).pos; });
    var v2 = Object.keys(S.asc.seed).map(Number).filter(function (id) { return S.asc.seed[id] >= 10 && S.asc.seed[id] < 99; }).sort(G.ascCmp);
    G.ascPairs('FA', 'v2', v2, [d[29], d[30]], true);
  }
  if (done('c4') && !exists('c5')) {
    var f = winners('c4'); G.addFx({ comp: 'FA', stage: 'c5', slot: 0, day: d[31], h: f[0], a: f[1], ko: true, neutral: true });
    losers('c4').forEach(function (id) { S.asc.seed[id] = 1; });
    G.ascNews('FA', 'c5');
  }
  if (done('c5') && done('v2') && !exists('v3')) G.ascPairs('FA', 'v3', winners('v2').concat(losers('c4'), losers('c5')).sort(G.ascCmp), [d[32], d[33]], true);
  [['v3', 'v4', 34, true], ['v4', 'v5', 36, true], ['v5', 'v6', 38, false]].forEach(function (s) {
    if (done(s[0]) && !exists(s[1])) G.ascPairs('FA', s[1], winners(s[0]).sort(G.ascCmp), [d[s[2]], d[s[2] + 1]], s[3]);
  });
};

/* ---------- fin de temporada ---------- */
G.pickPool = function (div, n, prefer) {
  var S = G.S, pool = S.clubs.filter(function (c) { return c.div === div; }), out = [];
  (prefer || []).forEach(function (nm) { var c = pool.filter(function (x) { return x.n === nm; })[0]; if (c && out.length < n) { out.push(c.id); pool = pool.filter(function (x) { return x !== c; }); } });
  while (out.length < n && pool.length) { var c = G.wpick(pool, function (x) { return Math.pow(x.rep, 3); }); out.push(c.id); pool = pool.filter(function (x) { return x !== c; }); }
  return out;
};
// ascensos y descensos del Ascenso; devuelve los que suben a la Nacional (y completa los que falten por sorteo)
G.ascMoves = function (mv) {
  var S = G.S, A = S.asc || {}, metroDown = mv.downPN.filter(function (id) { return S.clubs[id].lg !== 'federal'; }).length, fedDown = mv.downPN.length - metroDown;
  var upM = [A.bmChamp, A.bmRed].filter(function (x) { return x != null; }), upF = [A.faChamp, A.faRev].filter(function (x) { return x != null; });
  var fill = function (list, div, lg) { while (list.length < 2) { var c = G.pickAscenso(lg, 1, mv.downPN.concat(list), div); if (!c.length) break; list.push(c[0]); } return list; };
  upM = fill(upM, 3, 'metro'); upF = fill(upF, 4, 'federal');
  var bmDown = (A.bmDown || []).slice(), faDown = (A.faDown || []).slice();
  var nBM = S.clubs.filter(function (c) { return c.div === 3; }).length, nFA = S.clubs.filter(function (c) { return c.div === 4; }).length;
  // si la categoría quedaría con más clubes que su tamaño real (p. ej. la primera temporada de una partida vieja), bajan los peores
  var trim = function (div, size, up, down, plus, rank) {
    var extra = (S.clubs.filter(function (c) { return c.div === div; }).length - up.length - down.length + plus) - size;
    if (extra <= 0) return;
    S.clubs.filter(function (c) { return c.div === div && up.indexOf(c.id) < 0 && down.indexOf(c.id) < 0; }).sort(rank).slice(0, extra).forEach(function (c) { down.push(c.id); });
  };
  var bmPos = function (c) { return S.tables.BM && S.tables.BM[c.id] ? G.posIn('BM', c.id) : 0; };
  trim(3, G.BM_SIZE, upM, bmDown, metroDown, function (a, b) { return bmPos(b) - bmPos(a) || a.rep - b.rep; });
  trim(4, G.FA_SIZE, upF, faDown, fedDown, function (a, b) { return a.rep - b.rep; });
  var first = !S.history.length;
  var upC = G.pickPool(5, Math.max(0, G.BM_SIZE - (nBM - upM.length - bmDown.length + metroDown)), first ? ['Luján', 'Berazategui'] : null);
  var upR = G.pickPool(6, Math.max(0, G.FA_SIZE - (nFA - upF.length - faDown.length + fedDown)), null);
  mv.upAsc = upM.concat(upF); mv.bmDown = bmDown; mv.faDown = faDown; mv.upC = upC; mv.upR = upR;
  return mv;
};
G.ascApply = function (mv) {
  var S = G.S, set = function (id, div, zone) { var c = S.clubs[id]; c.div = div; c.zone = zone || ''; };
  (mv.bmDown || []).forEach(function (id) { set(id, 5); S.clubs[id].rep = Math.max(15, S.clubs[id].rep - 3); });
  (mv.faDown || []).forEach(function (id) { set(id, 6); S.clubs[id].rep = Math.max(15, S.clubs[id].rep - 3); });
  (mv.upC || []).forEach(function (id) { set(id, 3); S.clubs[id].rep = Math.min(45, S.clubs[id].rep + 3); });
  (mv.upR || []).forEach(function (id) { var c = S.clubs[id]; set(id, 4, c.reg); c.rep = Math.min(45, c.rep + 3); });
};
