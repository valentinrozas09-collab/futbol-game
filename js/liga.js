/* Formato real del fútbol argentino (temporada 2026, año calendario)

   LIGA PROFESIONAL (Primera División): 30 clubes en dos zonas de 15.
   - Dos torneos: Apertura (enero a mayo) y Clausura (julio a noviembre, con las localías invertidas).
   - Fase regular de 16 fechas: 14 partidos contra la propia zona, un interzonal (los dos clubes
     que quedan libres en cada fecha de zona se cruzan entre sí) y la fecha interzonal de clásicos.
   - Clasifican los 8 primeros de cada zona a octavos: 1A-8B, 4B-5A, 2B-7A, 3A-6B, 1B-8A, 4A-5B, 2A-7B, 3B-6A.
     Partido único en cancha del mejor ubicado; empate: penales. Final en cancha neutral, con alargue.
   - Tabla anual: suma los 32 partidos de fase regular. Descienden dos: el último de la tabla anual
     y el peor promedio (puntos por partido en Primera dentro del ciclo de tres temporadas; se reinicia cada tres).
   PRIMERA NACIONAL: 36 clubes en dos zonas de 18.
   - Todos contra todos ida y vuelta dentro de la zona (34 fechas) y dos fechas interzonales (7 y 25).
   - Final entre los ganadores de zona en cancha neutral: el ganador asciende como campeón.
   - Reducido por el segundo ascenso: del 2º al 8º de cada zona (2A-8B, 2B-8A, 3A-7B, 3B-7A, 4A-6B, 4B-6A, 5A-5B)
     a partido único en cancha del mejor ubicado; en cuartos se suma el perdedor de la final.
     Cuartos a partido único; semifinales a ida y vuelta con ventaja deportiva; final a ida y vuelta, con penales.
   - Descienden los dos últimos de cada zona (a la Primera B Metropolitana o al Federal A según su región).
   ASCENSO: Primera B Metropolitana y Torneo Federal A se simulan con su formato real (ascenso.js); de cada
   uno suben dos clubes a la Nacional. */

G.FMT = 2;
G.isLeague = function (comp) { return comp === 'AP' || comp === 'CL' || comp === 'PN' || (!!G.isAsc && G.isAsc(comp)); };
G.isRegular = function (fx) { return G.isLeague(fx.comp) && !fx.stage; };
G.COMP_NAMES = { AP: 'Torneo Apertura', CL: 'Torneo Clausura', PN: 'Primera Nacional' };
G.seasonLabel = function (y) { return String(y); };
G.newRow = function () { return { p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0, f: [] }; };

/* ---------- tablas ---------- */
// tabla de la zona en la que juega un club (Primera: la del torneo en curso)
G.tkeyOf = function (cid, comp) {
  var S = G.S, c = S.clubs[cid];
  if (c.div === 1) return 'PN_' + c.zone;
  if (c.div === 3 || c.div === 4) return S.asc && S.asc.tk[cid] || null;
  if (c.div === 0) return (comp || S.phase || 'AP') + '_' + c.zone;
  return null;
};
G.rowOf = function (cid) { var k = G.tkeyOf(cid), T = k && G.S.tables[k]; return T ? T[cid] : null; };
G.sortRows = function (T) {
  return Object.keys(T || {}).map(function (id) { return Object.assign({ id: +id }, T[id]); }).sort(function (a, b) {
    return b.pts - a.pts || (b.gf - b.ga) - (a.gf - a.ga) || b.gf - a.gf || G.S.clubs[a.id].n.localeCompare(G.S.clubs[b.id].n);
  });
};
G.sortedTable = function (key) { if (typeof key === 'number') key = key === 1 ? 'PN_A' : 'AN'; return G.sortRows(G.S.tables[key]); };
G.leagueStarted = function (key) { var T = G.S.tables[key]; return !!T && Object.keys(T).some(function (id) { return T[id].p > 0; }); };
G.posIn = function (key, cid) { var t = G.sortedTable(key); for (var i = 0; i < t.length; i++) if (t[i].id === cid) return i + 1; return 0; };
G.posOf = function (cid) { var k = G.tkeyOf(cid); return k ? G.posIn(k, cid) : 0; };
G.posLabel = function (cid) { var k = G.tkeyOf(cid), n = k ? G.posIn(k, cid) : 0; return n && G.leagueStarted(k) ? n + 'º' : '–'; };
// texto corto de dónde juega un club: "Primera · Zona A"
G.divLabel = function (c) { if (c.div === 4 && c.zone) { var tk = G.tkeyOf(c.id) || ''; return G.LEAGUES[4].short + ' · ' + (tk.indexOf('FA2_') === 0 ? 'Campeonato ' : tk.indexOf('FR_') === 0 ? 'Reválida ' : '') + 'Zona ' + (tk.slice(-1) || c.zone); } return c.div <= 1 ? G.LEAGUES[c.div].short + ' · Zona ' + c.zone : G.leagueShort ? G.leagueShort(c) : G.LEAGUES[c.div].short; };
// promedios: puntos por partido en Primera dentro del ciclo actual de tres temporadas (2026-2028, 2029-2031...).
// Al empezar cada ciclo todos arrancan de cero.
G.PROM_Y0 = 2026;
G.promCycle = function (y) { return Math.floor((y - G.PROM_Y0) / 3); };
G.promCycleLabel = function () { var a = G.PROM_Y0 + G.promCycle(G.S.year) * 3; return { from: a, to: a + 2, n: G.S.year - a + 1 }; };
G.promedio = function (cid) {
  var S = G.S, cy = G.promCycle(S.year), h = (S.prom && S.prom[cid] || []).filter(function (x) { return G.promCycle(x.y) === cy && x.y < S.year; }), an = S.tables.AN && S.tables.AN[cid];
  var pts = h.reduce(function (s, x) { return s + x.pts; }, 0) + (an ? an.pts : 0), p = h.reduce(function (s, x) { return s + x.p; }, 0) + (an ? an.p : 0);
  return { pts: pts, p: p, avg: p ? pts / p : 0, seasons: h.length + 1 };
};
G.promTable = function () {
  return G.S.clubs.filter(function (c) { return c.div === 0; }).map(function (c) { var o = G.promedio(c.id); o.id = c.id; return o; })
    .sort(function (a, b) { return b.avg - a.avg || b.pts - a.pts || G.S.clubs[a.id].n.localeCompare(G.S.clubs[b.id].n); });
};

/* ---------- calendario ---------- */
G.nextWd = function (d, wd) { while (G.dateOf(d).wd !== wd) d++; return d; };
G.seasonDates = function (Y) {
  var sat = function (m, d) { return G.nextWd(G.dayNum(Y, m, d), 6); }, wkly = function (d0, n) { var o = []; for (var i = 0; i < n; i++) o.push(d0 + i * 7); return o; };
  var ap = wkly(sat(1, 24), 16), cl = wkly(sat(7, 18), 16);
  var apo = ap[15] + 7, clo = cl[15] + 7;
  return {
    AP: ap, CL: cl,
    APpo: [apo, apo + 4, apo + 8, apo + 14], // octavos (sáb), cuartos (mié), semis (dom), final (sáb)
    CLpo: [clo, clo + 4, clo + 8, clo + 14],
    PN: wkly(G.nextWd(G.dayNum(Y, 2, 14), 0), 36), // domingos
    PNfin: G.nextWd(G.dayNum(Y, 11, 7), 0) - 3, // final entre ganadores de zona: el jueves anterior a la 1ª fase del Reducido (su perdedor entra en cuartos)
    RED: [G.nextWd(G.dayNum(Y, 11, 7), 0), G.nextWd(G.dayNum(Y, 11, 14), 0), [G.nextWd(G.dayNum(Y, 11, 21), 0), G.nextWd(G.dayNum(Y, 11, 28), 0)], [G.nextWd(G.dayNum(Y, 12, 5), 0), G.nextWd(G.dayNum(Y, 12, 12), 0)]],
    CUP: [G.dayNum(Y, 2, 25), G.dayNum(Y, 4, 1), G.dayNum(Y, 6, 10), G.dayNum(Y, 8, 19), G.dayNum(Y, 9, 30), G.dayNum(Y, 10, 28)].map(function (d) { return G.nextWd(d, 3); }),
    end: G.dayNum(Y, 12, 22)
  };
};

/* ---------- fixture ---------- */
// clásicos y rivalidades regionales (por sigla original de data.js), en orden de prioridad para la fecha de clásicos
G.DERBIES = [['BOC', 'RIV'], ['IND', 'RAC'], ['SLO', 'HUR'], ['NOB', 'RCE'], ['EST', 'GIM'], ['TAL', 'BEL'], ['VEL', 'ARJ'], ['LAN', 'BAN'],
  ['PLA', 'TIG'], ['GMZ', 'IRI'], ['CCO', 'ATU'], ['RIE', 'BAR'], ['INS', 'ERC'], ['UNI', 'SAR'], ['DYJ', 'ALD'],
  ['UNI', 'COL'], ['GOD', 'IRI'], ['GOD', 'GMZ'], ['SMT', 'ATU'], ['INS', 'TAL'], ['INS', 'BEL'], ['TAL', 'RCO'], ['ARS', 'IND'], ['QUI', 'ARS'],
  ['CHA', 'ATL'], ['ATL', 'CHI'], ['FER', 'VEL'], ['HUR', 'ALM'], ['BAN', 'LAN'], ['TEM', 'BAN'], ['PAT', 'UNI'], ['RAF', 'COL'], ['GJU', 'GYT'], ['SMS', 'GMZ']];
G.addFx = function (o) { var S = G.S; o.id = S.fixtures.length; o.done = false; S.fixtures.push(o); return o; };
// pares de la fecha de clásicos: primero los clásicos conocidos con un club en cada zona, el resto al azar
G.derbyPairs = function (A, B) {
  var pairs = [], usedA = {}, usedB = {}, key = function (k) { var i = G.CLUB_KEYS.indexOf(k); return i < 0 ? null : i; };
  G.DERBIES.forEach(function (d) {
    var x = key(d[0]), y = key(d[1]);
    if (x == null || y == null) return;
    if (A.indexOf(y) >= 0 && B.indexOf(x) >= 0) { var t = x; x = y; y = t; }
    if (A.indexOf(x) >= 0 && B.indexOf(y) >= 0 && !usedA[x] && !usedB[y]) { pairs.push([x, y]); usedA[x] = usedB[y] = 1; }
  });
  var ra = G.shuffle(A.filter(function (id) { return !usedA[id]; })), rb = G.shuffle(B.filter(function (id) { return !usedB[id]; }));
  ra.forEach(function (id, i) { pairs.push([id, rb[i]]); });
  return pairs;
};
// round robin de una vuelta con un número impar de equipos: devuelve las fechas y quién queda libre en cada una
G.rrOdd = function (teams) {
  var t = teams.slice(); t.push(-1);
  var rounds = G.roundRobin(t).slice(0, t.length - 1);
  return rounds.map(function (rd) {
    var bye = null, ms = [];
    rd.forEach(function (m) { if (m[0] === -1) bye = m[1]; else if (m[1] === -1) bye = m[0]; else ms.push(m); });
    return { ms: ms, bye: bye };
  });
};
// reparte las localías fecha por fecha: es local el que lleva menos partidos en casa (si empatan, el que vino de visitante)
G.assignHomes = function (rounds) {
  var home = {}, last = {};
  rounds.forEach(function (rd) {
    rd.forEach(function (m) {
      var x = m.t[0], y = m.t[1], hx = home[x] || 0, hy = home[y] || 0, xh;
      if (hx !== hy) xh = hx < hy;
      else if (last[x] !== last[y]) xh = last[x] === 'A';
      else xh = G.rand() < 0.5;
      m.h = xh ? x : y; m.a = xh ? y : x;
      home[m.h] = (home[m.h] || 0) + 1; last[m.h] = 'H'; last[m.a] = 'A';
    });
  });
  return rounds;
};
G.lpfFixtures = function (D) {
  var S = G.S, A = S.clubs.filter(function (c) { return c.div === 0 && c.zone === 'A'; }).map(function (c) { return c.id; });
  var B = S.clubs.filter(function (c) { return c.div === 0 && c.zone === 'B'; }).map(function (c) { return c.id; });
  var derby = G.derbyPairs(A, B), isDerby = function (x, y) { return derby.some(function (p) { return (p[0] === x && p[1] === y) || (p[0] === y && p[1] === x); }); };
  var ra, rb, tries = 0;
  do { ra = G.rrOdd(G.shuffle(A)); rb = G.rrOdd(G.shuffle(B)); tries++; } while (tries < 50 && ra.some(function (r, i) { return isDerby(r.bye, rb[i].bye); }));
  var CLASICO = 8, rounds = [], r = 0; // la fecha de clásicos es la 9ª
  for (var f = 0; f < 16; f++) {
    if (f === CLASICO) { rounds.push(derby.map(function (p) { return { t: p, inter: true, clasico: true }; })); continue; }
    var za = ra[r], zb = rb[r]; r++;
    rounds.push(za.ms.concat(zb.ms).map(function (m) { return { t: m }; }).concat([{ t: [za.bye, zb.bye], inter: true }]));
  }
  G.assignHomes(rounds);
  // el Clausura repite el fixture con las localías invertidas
  ['AP', 'CL'].forEach(function (comp) {
    var rev = comp === 'CL';
    rounds.forEach(function (rd, f) { rd.forEach(function (m) { G.addFx({ comp: comp, r: f + 1, day: D[comp][f], h: rev ? m.a : m.h, a: rev ? m.h : m.a, inter: m.inter, clasico: m.clasico }); }); });
  });
};
G.pnFixtures = function (D) {
  var S = G.S, zone = function (z) { return S.clubs.filter(function (c) { return c.div === 1 && c.zone === z; }).map(function (c) { return c.id; }); };
  var A = G.shuffle(zone('A')), B = G.shuffle(zone('B'));
  var ra = G.roundRobin(A).slice(0, 17), rb = G.roundRobin(B).slice(0, 17); // primera rueda: 17 fechas por zona
  var inter = function () { var o = G.shuffle(B.slice()); return A.map(function (id, i) { return { t: [id, o[i]], inter: true }; }); };
  var half = function (interRound) {
    var rounds = [], r = 0;
    for (var f = 0; f < 18; f++) {
      if (f === 6) { rounds.push(interRound); continue; }
      rounds.push(ra[r].concat(rb[r]).map(function (m) { return { t: m }; })); r++;
    }
    return rounds;
  };
  var first = G.assignHomes(half(inter()));
  var i2 = inter(); G.assignHomes([i2]);
  // segunda rueda: los mismos cruces de zona con la localía invertida; la fecha 25 es el segundo interzonal (otro rival)
  var second = first.map(function (rd, f) { return f === 6 ? i2 : rd.map(function (m) { return { h: m.a, a: m.h, inter: m.inter }; }); });
  first.concat(second).forEach(function (rd, f) { rd.forEach(function (m) { G.addFx({ comp: 'PN', r: f + 1, day: D.PN[f], h: m.h, a: m.a, inter: m.inter }); }); });
};

/* ---------- temporada ---------- */
G.setupSeason = function () {
  var S = G.S, Y = S.year, D = G.seasonDates(Y);
  S.fmt = G.FMT; S.dates = D; S.phase = 'AP';
  S.fixtures = []; S.champs = { AP: null, CL: null, PN: null, RED: null }; S.redFinalLoser = null;
  S.tables = {};
  ['AP_A', 'AP_B', 'CL_A', 'CL_B', 'AN', 'PN_A', 'PN_B'].forEach(function (k) { S.tables[k] = {}; });
  S.clubs.forEach(function (c) {
    if (c.div === 0) { S.tables['AP_' + c.zone][c.id] = G.newRow(); S.tables['CL_' + c.zone][c.id] = G.newRow(); S.tables.AN[c.id] = G.newRow(); }
    if (c.div === 1) S.tables['PN_' + c.zone][c.id] = G.newRow();
  });
  G.lpfFixtures(D);
  G.pnFixtures(D);
  if (G.ascSetup) G.ascSetup(D); // Primera B Metropolitana y Federal A
  S.leagueDates = D.AP; // compatibilidad: fechas de referencia
  // copa nacional: 64 clubes (los 30 de Primera y los 34 de mejor jerarquía de la Nacional), eliminación directa
  S.cup = { round: 0, alive: [], draws: [] }; S.cupDates = D.CUP;
  var pn = S.clubs.filter(function (c) { return c.div === 1; }).sort(function (a, b) { return b.rep - a.rep; }).slice(0, 34);
  S.cup.alive = S.clubs.filter(function (c) { return c.div === 0; }).concat(pn).map(function (c) { return c.id; });
  G.cupDraw();
  S.seasonEnd = D.end;
  S.clubs.forEach(function (c) { c.conf = c.conf || 60; c.seasonFin = { inc: 0, exp: 0 }; });
  G.setObjectives();
  S.clubs.forEach(function (c) { G.squadOf(c).forEach(function (p) { p.st = G.emptyStats(); p.minsSeason = 0; p.o0 = G.ovr(p); }); });
  G.conmSetup();
  if (G.natSetup) G.natSetup(); // Supercopas con los títulos de la temporada anterior (titulos.js)
};
G.CUP_ROUNDS = ['32avos de final', '16avos de final', 'Octavos de final', 'Cuartos de final', 'Semifinal', 'Final'];
G.cupDraw = function () {
  var S = G.S, r = S.cup.round, teams = G.shuffle(S.cup.alive.slice()), last = G.CUP_ROUNDS.length - 1;
  for (var i = 0; i < teams.length; i += 2) {
    var h = teams[i], a = teams[i + 1];
    if (S.clubs[h].div < S.clubs[a].div && r < last) { var x = h; h = a; a = x; } // el de menor categoría es local
    G.addFx({ comp: 'CUP', r: r + 1, day: S.cupDates[r], h: h, a: a, ko: true, neutral: r === last });
  }
};
G.compName = function (comp) { if (comp === 'AMI') return 'Amistoso'; if (G.isAsc && G.isAsc(comp)) return G.ASC_COMP[comp]; return G.isNat && G.isNat(comp) ? G.NAT[comp] : comp === 'CUP' ? G.CUP_NAME : G.isConm(comp) ? G.conmName(comp) : comp === 'INT' ? 'Copa Continental' : comp === 'PN' ? G.LEAGUES[1].n : G.LEAGUES[0].n + ' · ' + G.COMP_NAMES[comp]; };
G.STAGE_NAMES = { o: 'Octavos de final', q: 'Cuartos de final', s: 'Semifinal', f: 'Final', fin: 'Final por el ascenso', r1: 'Reducido · 1ª fase', r2: 'Reducido · Cuartos de final', r3: 'Reducido · Semifinal', r4: 'Reducido · Final' };
G.roundName = function (fx) {
  if (fx.comp === 'CUP') return G.CUP_ROUNDS[fx.r - 1];
  if (fx.comp === 'AMI') return fx.inSeason ? (fx.alt ? 'Entre semana (suplentes)' : 'Entre semana') : 'Pretemporada';
  if (G.isNat && G.isNat(fx.comp)) return G.natRound(fx);
  if (G.isConm(fx.comp)) return G.conmStageName(fx);
  if (fx.comp === 'INT') return G.intlStageName(fx);
  if (fx.stage) return G.STAGE_NAMES[fx.stage] + (fx.leg ? (fx.leg === 1 ? ' (ida)' : ' (vuelta)') : '');
  return 'Fecha ' + fx.r + (fx.clasico ? ' · Clásicos' : fx.inter ? ' · Interzonal' : '');
};

/* ---------- resultados de liga y llaves ---------- */
G.leagueResult = function (fx, m) {
  var S = G.S;
  if (G.isAsc(fx.comp)) { if (fx.stage) G.ascKo(fx, m); else G.ascLeague(fx); return; }
  if (!fx.stage) {
    var kh = fx.comp === 'PN' ? G.tkeyOf(fx.h) : fx.comp + '_' + S.clubs[fx.h].zone, ka = fx.comp === 'PN' ? G.tkeyOf(fx.a) : fx.comp + '_' + S.clubs[fx.a].zone;
    // cada club suma en la tabla de su zona (en los interzonales, cada uno en la suya)
    G.addSide(S.tables[kh], fx.h, fx.hg, fx.ag); G.addSide(S.tables[ka], fx.a, fx.ag, fx.hg);
    if (fx.comp !== 'PN') { G.addSide(S.tables.AN, fx.h, fx.hg, fx.ag, true); G.addSide(S.tables.AN, fx.a, fx.ag, fx.hg, true); }
    G.checkRegularEnd(fx.comp);
    return;
  }
  G.koResult(fx, m);
};
// suma un resultado a un solo club de la tabla
G.addSide = function (T, id, gf, ga, noForm) {
  var r = T && T[id]; if (!r) return;
  r.p++; r.gf += gf; r.ga += ga;
  var x = gf > ga ? 'G' : gf < ga ? 'P' : 'E';
  if (x === 'G') { r.w++; r.pts += 3; } else if (x === 'P') r.l++; else { r.d++; r.pts++; }
  if (!noForm) { r.f.push(x); if (r.f.length > 5) r.f.shift(); }
};
G.regularDone = function (comp) { return !G.S.fixtures.some(function (f) { return f.comp === comp && !f.stage && !f.done; }); };
G.checkRegularEnd = function (comp) {
  var S = G.S;
  if (!G.regularDone(comp)) return;
  if (comp === 'PN') { if (!S.fixtures.some(function (f) { return f.comp === 'PN' && f.stage; })) G.pnPlayoffs(); return; }
  if (!S.fixtures.some(function (f) { return f.comp === comp && f.stage; })) G.lpfOctavos(comp);
  if (comp === 'CL' && G.natLiga) G.natLiga(); // la tabla anual quedó cerrada: Trofeo de Liga
};
// posición en la fase regular para decidir localía y ventaja deportiva
G.seedVal = function (comp, id) {
  var S = G.S, c = S.clubs[id], k = comp === 'PN' ? 'PN_' + c.zone : comp + '_' + c.zone, row = S.tables[k][id] || G.newRow();
  return { pos: G.posIn(k, id), pts: row.pts, gd: row.gf - row.ga, gf: row.gf };
};
G.better = function (comp, x, y) { // devuelve el mejor ubicado de los dos
  var a = G.seedVal(comp, x), b = G.seedVal(comp, y);
  if (a.pos !== b.pos) return a.pos < b.pos ? x : y;
  if (a.pts !== b.pts) return a.pts > b.pts ? x : y;
  if (a.gd !== b.gd) return a.gd > b.gd ? x : y;
  return a.gf >= b.gf ? x : y;
};
G.lpfOctavos = function (comp) {
  var S = G.S, A = G.sortedTable(comp + '_A').map(function (r) { return r.id; }), B = G.sortedTable(comp + '_B').map(function (r) { return r.id; });
  var pairs = [[A[0], B[7]], [B[3], A[4]], [B[1], A[6]], [A[2], B[5]], [B[0], A[7]], [A[3], B[4]], [A[1], B[6]], [B[2], A[5]]];
  var day = S.dates[comp + 'po'][0];
  pairs.forEach(function (p, i) { G.addFx({ comp: comp, stage: 'o', slot: i, day: day, h: p[0], a: p[1], ko: true, noET: true }); });
  G.koNews(comp, 'o');
};
G.KO_NEXT = { o: 'q', q: 's', s: 'f' };
G.koResult = function (fx, m) {
  var S = G.S, comp = fx.comp, st = fx.stage;
  if (comp !== 'PN') {
    fx.winner = m.winner === 0 ? fx.h : fx.a;
    var left = S.fixtures.some(function (f) { return f.comp === comp && f.stage === st && !f.done; });
    if (st === 'f') return G.lpfChampion(comp, fx);
    if (!left) {
      var ws = S.fixtures.filter(function (f) { return f.comp === comp && f.stage === st; }).sort(function (a, b) { return a.slot - b.slot; }).map(function (f) { return f.winner; });
      var nx = G.KO_NEXT[st], di = { q: 1, s: 2, f: 3 }[nx], day = S.dates[comp + 'po'][di];
      for (var i = 0; i < ws.length; i += 2) {
        var h = G.better(comp, ws[i], ws[i + 1]), a = h === ws[i] ? ws[i + 1] : ws[i];
        G.addFx({ comp: comp, stage: nx, slot: i / 2, day: day, h: h, a: a, ko: true, noET: nx !== 'f', neutral: nx === 'f' });
      }
      G.koNews(comp, nx);
    }
    return;
  }
  G.pnKoResult(fx, m);
};
G.lpfChampion = function (comp, fx) {
  var S = G.S, w = fx.winner, l = w === fx.h ? fx.a : fx.h;
  S.champs[comp] = w;
  G.income(S.clubs[w], 'Premios', 4000000); G.income(S.clubs[l], 'Premios', 1500000);
  S.clubs[w].rep = Math.min(95, S.clubs[w].rep + 2);
  G.news(S.clubs[w].n + ' es campeón del ' + G.COMP_NAMES[comp] + '.');
  if (w === S.user) { S.manager.trophies.push(G.COMP_NAMES[comp] + ' ' + S.year); S.clubs[w].conf = G.clamp(S.clubs[w].conf + 15, 0, 100); G.msg('Directiva', '¡Campeones del ' + G.COMP_NAMES[comp] + '!', '¡Somos campeones! Ganamos el <b>' + G.COMP_NAMES[comp] + '</b> ' + S.year + '. La directiva y la hinchada están de fiesta.', true); }
  else if (l === S.user) G.msg('Asistente', 'Perdimos la final', 'Se nos escapó el ' + G.COMP_NAMES[comp] + ' en la final ante ' + G.esc(S.clubs[w].n) + '.', true);
  if (comp === 'AP') S.phase = 'CL';
  if (comp === 'CL' && G.natTC) G.natTC(); // ya están los dos campeones: Trofeo de Campeones
};
G.koNews = function (comp, st) {
  var S = G.S, mine = S.fixtures.filter(function (f) { return f.comp === comp && f.stage === st && !f.done && (f.h === S.user || f.a === S.user); }).sort(function (a, b) { return a.day - b.day; })[0];
  var title = (comp === 'PN' ? G.LEAGUES[1].n : G.COMP_NAMES[comp]) + ': ' + G.STAGE_NAMES[st];
  if (mine) {
    var opp = S.clubs[mine.h === S.user ? mine.a : mine.h];
    G.msg('Asociación de Fútbol', title, 'Rival: <b>' + G.esc(opp.n) + '</b>, ' + (mine.neutral ? 'en cancha neutral' : mine.h === S.user ? 'de local' : 'de visitante') + ', el ' + G.fmtDate(mine.day, true) + '.' + (mine.adv != null ? ' Si la serie termina igualada, avanza ' + (mine.adv === S.user ? '<b>nuestro equipo</b> por ventaja deportiva.' : G.esc(S.clubs[mine.adv].n) + ' por ventaja deportiva.') : ''), true);
  } else if (st === 'o' && comp !== 'PN' && S.clubs[S.user].div === 0) G.msg('Asistente', G.COMP_NAMES[comp] + ': sin playoffs', 'No logramos meternos entre los ocho primeros de la zona. Nos quedamos afuera de los playoffs del ' + G.COMP_NAMES[comp] + '.', true);
};

/* ---------- Primera Nacional: final y reducido ---------- */
G.pnPlayoffs = function () {
  var S = G.S, D = S.dates, A = G.sortedTable('PN_A').map(function (r) { return r.id; }), B = G.sortedTable('PN_B').map(function (r) { return r.id; });
  G.addFx({ comp: 'PN', stage: 'fin', day: D.PNfin, h: A[0], a: B[0], ko: true, neutral: true });
  var pairs = [[A[1], B[7]], [B[1], A[7]], [A[2], B[6]], [B[2], A[6]], [A[3], B[5]], [B[3], A[5]], [A[4], B[4]]];
  pairs.forEach(function (p, i) { var h = G.better('PN', p[0], p[1]), a = h === p[0] ? p[1] : p[0]; G.addFx({ comp: 'PN', stage: 'r1', slot: i, day: D.RED[0], h: h, a: a, adv: h }); });
  G.koNews('PN', 'fin'); if (!S.fixtures.some(function (f) { return f.stage === 'fin' && (f.h === S.user || f.a === S.user); })) G.koNews('PN', 'r1');
  if (S.clubs[S.user].div === 1 && !S.fixtures.some(function (f) { return f.comp === 'PN' && f.stage && (f.h === S.user || f.a === S.user); })) G.msg('Asistente', 'Terminó la fase regular', 'No alcanzamos los puestos de la final ni del Reducido. La temporada en la ' + G.LEAGUES[1].n + ' terminó para nosotros.', true);
};
// orden del reducido: el perdedor de la final primero; después por puesto en su zona y puntos
G.redSeed = function (ids) {
  var S = G.S, lf = S.redFinalLoser;
  return ids.slice().sort(function (x, y) {
    if (x === lf) return -1; if (y === lf) return 1;
    var a = G.seedVal('PN', x), b = G.seedVal('PN', y);
    return a.pos - b.pos || b.pts - a.pts || b.gd - a.gd || b.gf - a.gf;
  });
};
G.pnKoResult = function (fx, m) {
  var S = G.S, D = S.dates, st = fx.stage;
  if (st === 'fin') {
    var w = m.winner === 0 ? fx.h : fx.a, l = w === fx.h ? fx.a : fx.h;
    fx.winner = w; S.champs.PN = w; S.redFinalLoser = l;
    G.income(S.clubs[w], 'Premios', 1500000);
    G.news(S.clubs[w].n + ' es campeón de la ' + G.LEAGUES[1].n + ' y asciende a Primera.');
    if (w === S.user) { S.manager.trophies.push(G.LEAGUES[1].n + ' ' + S.year); G.msg('Directiva', '¡Campeones y ascenso!', '¡Ganamos la final y somos campeones de la <b>' + G.LEAGUES[1].n + '</b>! El año que viene jugamos en Primera.', true); }
    if (l === S.user) G.msg('Asistente', 'Perdimos la final', 'Se escapó el ascenso directo, pero seguimos en carrera: entramos al Reducido en cuartos de final.', true);
    G.redQuarters();
    return;
  }
  if (st === 'r1' || st === 'r2') {
    // partido único: si empatan avanza el de ventaja deportiva (el local, mejor ubicado)
    fx.winner = m.winner === 0 ? fx.h : m.winner === 1 ? fx.a : fx.adv;
    G.redLoserMsg(fx);
    if (st === 'r1') G.redQuarters(); else G.redSemis();
    return;
  }
  // series de ida y vuelta
  if (fx.leg !== 2) return;
  var tw = m.tieWinner === 0 ? fx.h : m.tieWinner === 1 ? fx.a : fx.adv;
  fx.winner = tw; fx.tw = tw;
  if (st === 'r3') { G.redLoserMsg(fx); G.redFinal(); return; }
  S.champs.RED = tw;
  G.news(S.clubs[tw].n + ' gana el Reducido y consigue el segundo ascenso a Primera.');
  if (tw === S.user) { S.manager.trophies.push('Ascenso por el Reducido ' + S.year); G.msg('Directiva', '¡Ascendimos!', '¡Ganamos el Reducido! El año que viene jugamos en <b>Primera División</b>.', true); }
  else if (fx.h === S.user || fx.a === S.user) G.msg('Asistente', 'Se escapó el ascenso', 'Perdimos la final del Reducido ante ' + G.esc(S.clubs[tw].n) + '.', true);
};
G.redLoserMsg = function (fx) {
  var S = G.S, l = fx.winner === fx.h ? fx.a : fx.h;
  if (l === S.user) G.msg('Asistente', 'Eliminados del Reducido', 'Quedamos afuera del Reducido (' + G.STAGE_NAMES[fx.stage].replace('Reducido · ', '').toLowerCase() + ') ante ' + G.esc(S.clubs[fx.winner].n) + '.', true);
};
G.redQuarters = function () {
  var S = G.S, r1 = S.fixtures.filter(function (f) { return f.comp === 'PN' && f.stage === 'r1'; });
  if (S.redFinalLoser == null || r1.some(function (f) { return !f.done; }) || S.fixtures.some(function (f) { return f.stage === 'r2'; })) return;
  var s = G.redSeed(r1.map(function (f) { return f.winner; }).concat([S.redFinalLoser]));
  [[0, 7], [1, 6], [2, 5], [3, 4]].forEach(function (p, i) { G.addFx({ comp: 'PN', stage: 'r2', slot: i, day: S.dates.RED[1], h: s[p[0]], a: s[p[1]], adv: s[p[0]] }); });
  G.koNews('PN', 'r2');
};
G.redTie = function (stage, top, low, days, slot, adv) { // el mejor ubicado define de local (vuelta)
  var l1 = G.addFx({ comp: 'PN', stage: stage, slot: slot, leg: 1, day: days[0], h: low, a: top, adv: adv });
  G.addFx({ comp: 'PN', stage: stage, slot: slot, leg: 2, pair: l1.id, day: days[1], h: top, a: low, adv: adv, ko: adv == null, noET: true });
};
G.redSemis = function () {
  var S = G.S, r2 = S.fixtures.filter(function (f) { return f.comp === 'PN' && f.stage === 'r2'; });
  if (r2.some(function (f) { return !f.done; }) || S.fixtures.some(function (f) { return f.stage === 'r3'; })) return;
  var s = G.redSeed(r2.map(function (f) { return f.winner; }));
  G.redTie('r3', s[0], s[3], S.dates.RED[2], 0, s[0]); G.redTie('r3', s[1], s[2], S.dates.RED[2], 1, s[1]);
  G.koNews('PN', 'r3');
};
G.redFinal = function () {
  var S = G.S, r3 = S.fixtures.filter(function (f) { return f.comp === 'PN' && f.stage === 'r3' && f.leg === 2; });
  if (r3.some(function (f) { return !f.done; }) || S.fixtures.some(function (f) { return f.stage === 'r4'; })) return;
  var s = G.redSeed(r3.map(function (f) { return f.winner; }));
  G.redTie('r4', s[0], s[1], S.dates.RED[3], 0, null); // final sin ventaja deportiva: penales
  G.koNews('PN', 'r4');
};

/* ---------- fin de temporada: ascensos, descensos y zonas ---------- */
G.relegationLPF = function () {
  var S = G.S, an = G.sortedTable('AN'), lastAn = an[an.length - 1].id;
  var prom = G.promTable().filter(function (r) { return r.id !== lastAn; }), lastProm = prom[prom.length - 1].id;
  return { anual: lastAn, prom: lastProm };
};
G.pickAscenso = function (lg, n, exclude, div) {
  var pool = G.S.clubs.filter(function (c) { return c.div === (div || 3) && c.lg === lg && exclude.indexOf(c.id) < 0; }), out = [];
  while (out.length < n && pool.length) { var c = G.wpick(pool, function (x) { return Math.pow(x.rep, 3); }); out.push(c.id); pool = pool.filter(function (x) { return x !== c; }); }
  return out;
};
G.seasonMoves = function () {
  var S = G.S, rel = G.relegationLPF();
  var downLPF = [rel.anual, rel.prom];
  var upPN = [S.champs.PN, S.champs.RED].filter(function (x) { return x != null; });
  var downPN = [];
  ['A', 'B'].forEach(function (z) { var t = G.sortedTable('PN_' + z); downPN.push(t[t.length - 1].id, t[t.length - 2].id); });
  // suben el campeón y el ganador del Reducido de la Primera B y el campeón y el ganador de la Reválida del Federal A
  return G.ascMoves({ rel: rel, downLPF: downLPF, upPN: upPN, downPN: downPN });
};
G.applyMoves = function (mv) {
  var S = G.S, set = function (id, div, zone) { var c = S.clubs[id]; c.div = div; c.zone = zone || ''; };
  // los que suben ocupan la zona de los que bajan
  var zDownLPF = mv.downLPF.map(function (id) { return S.clubs[id].zone; }), zUpPN = mv.upPN.map(function (id) { return S.clubs[id].zone; });
  var zDownPN = mv.downPN.map(function (id) { return S.clubs[id].zone; });
  mv.downLPF.forEach(function (id, i) { set(id, 1, zUpPN[i] || 'A'); S.clubs[id].rep = Math.max(30, S.clubs[id].rep - 5); });
  mv.upPN.forEach(function (id, i) { set(id, 0, zDownLPF[i] || 'A'); S.clubs[id].rep = Math.min(90, S.clubs[id].rep + 5); });
  mv.downPN.forEach(function (id) { var c = S.clubs[id], fed = c.lg === 'federal'; set(id, fed ? 4 : 3, fed ? c.reg : ''); c.rep = Math.max(25, c.rep - 4); });
  mv.upAsc.forEach(function (id, i) { set(id, 1, zDownPN[i] || 'A'); S.clubs[id].rep = Math.min(60, S.clubs[id].rep + 4); });
  G.ascApply(mv);
  // promedios: guardar la temporada de los que siguen en Primera
  S.prom = S.prom || {};
  Object.keys(S.tables.AN).forEach(function (id) { var r = S.tables.AN[id]; (S.prom[id] = S.prom[id] || []).push({ y: S.year, pts: r.pts, p: r.p }); if (S.prom[id].length > 3) S.prom[id].shift(); });
  // si la temporada que viene abre un ciclo nuevo, los promedios se reinician
  if (G.promCycle(S.year + 1) !== G.promCycle(S.year)) { S.prom = {}; G.news('Se reinician los promedios: arranca un nuevo ciclo de tres temporadas (' + (S.year + 1) + '-' + (S.year + 3) + ').'); }
  mv.downLPF.forEach(function (id) { delete S.prom[id]; });
};
