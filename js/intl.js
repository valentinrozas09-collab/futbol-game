/* Copas internacionales de clubes: Copa Libertadores y Copa Sudamericana, con el formato y los cupos reales */
G.INTL_NAME = 'Copa Libertadores';
G.LEAGUES[2] = { id: 2, n: 'Liga extranjera', short: 'Exterior' };
/* clubes ficticios del exterior: [nombre, abreviatura, color1, color2, ciudad, nacionalidad, reputación] */
G.FOREIGN = [
  ['Esporte Clube Vale Dourado', 'EVD', '#0b8a3e', '#ffd400', 'Vale Dourado', 'BRA', 86],
  ['Sociedade Atlética Porto Azul', 'SPA', '#0d3c91', '#ffffff', 'Porto Azul', 'BRA', 82],
  ['Clube Regatas Serra Alta', 'CRS', '#111111', '#e10600', 'Serra Alta', 'BRA', 78],
  ['Club Nacional de Bahía Celeste', 'NBC', '#4fb3e8', '#ffffff', 'Bahía Celeste', 'URU', 80],
  ['Wanderers del Cerro', 'WDC', '#1b1b1b', '#ffffff', 'El Cerro', 'URU', 70],
  ['Club Deportivo Cordillera', 'CDC', '#d0021b', '#1a2b6d', 'Cordillera', 'CHI', 74],
  ['Universitario del Pacífico', 'UDP', '#0a3d91', '#e30613', 'Pacífico', 'CHI', 68],
  ['Atlético Cafetero', 'ACF', '#b0001e', '#ffffff', 'Valle Cafetero', 'COL', 76],
  ['Independiente Sabana Verde', 'ISV', '#00843d', '#ffffff', 'Sabana Verde', 'COL', 71],
  ['Club Guaraní del Este', 'CGE', '#ffd000', '#111111', 'Ciudad del Este', 'PAR', 69],
  ['Sporting Inca', 'SPI', '#ffffff', '#c8102e', 'Valle Sagrado', 'PER', 66],
  ['Liga Deportiva Volcán', 'LDV', '#ffffff', '#0b2d6b', 'Volcán', 'ECU', 70],
  ['Associação Desportiva Monte Verde', 'ADM', '#006b3f', '#ffffff', 'Monte Verde', 'BRA', 80],
  ['Esporte Clube Praia Alegre', 'EPA', '#e4002b', '#111111', 'Praia Alegre', 'BRA', 79],
  ['Clube Atlético Pedra Branca', 'CPB', '#111111', '#ffffff', 'Pedra Branca', 'BRA', 77],
  ['Associação Atlética Lagoa Funda', 'ALF', '#1d3f8f', '#ffd400', 'Lagoa Funda', 'BRA', 75],
  ['Esporte Clube Bandeirantes do Sul', 'EBS', '#7a0019', '#ffffff', 'Campos do Sul', 'BRA', 74],
  ['Sociedade Esportiva Ouro Verde', 'SEO', '#00843d', '#ffd400', 'Ouro Verde', 'BRA', 73],
  ['Clube Náutico Baía Clara', 'CNB', '#d2001f', '#ffffff', 'Baía Clara', 'BRA', 72],
  ['Atlético Cerrado Futebol Clube', 'ACE', '#e35205', '#111111', 'Cerrado', 'BRA', 71],
  ['Esporte Clube Vila Serena', 'EVS', '#5b2a86', '#ffffff', 'Vila Serena', 'BRA', 70],
  ['União Ribeirinha', 'URB', '#0077c8', '#ffffff', 'Ribeira Alta', 'BRA', 69],
  ['Club Atlético Rambla Oeste', 'RAO', '#111111', '#ffd100', 'Rambla Oeste', 'URU', 72],
  ['Defensores del Prado', 'DDP', '#6a1b9a', '#ffffff', 'El Prado', 'URU', 66],
  ['Racing del Puerto Viejo', 'RPV', '#00843d', '#ffffff', 'Puerto Viejo', 'URU', 62],
  ['Club Deportes Valle del Sol', 'DVS', '#ffffff', '#003da5', 'Valle del Sol', 'CHI', 70],
  ['Unión Austral', 'UAU', '#e4002b', '#ffffff', 'Puerto Austral', 'CHI', 65],
  ['Deportes Mineros del Norte', 'DMN', '#f39200', '#111111', 'Minas del Norte', 'CHI', 61],
  ['Deportivo Montaña Azul', 'DMA', '#003da5', '#ffffff', 'Montaña Azul', 'COL', 74],
  ['Once Llaneros', 'OLL', '#ffd100', '#d2001f', 'Los Llanos', 'COL', 70],
  ['Atlético Caribeño', 'ACB', '#111111', '#e4002b', 'Costa Caribe', 'COL', 68],
  ['Real Cumbres', 'RCU', '#5b2a86', '#ffd100', 'Cumbres', 'COL', 64],
  ['Deportivo Chaco Boreal', 'DCB', '#111111', '#ffffff', 'Chaco Boreal', 'PAR', 68],
  ['Club Atlético Mbaracayú', 'CAM', '#e4002b', '#003da5', 'Mbaracayú', 'PAR', 64],
  ['Sportivo Lago Azul', 'SLA', '#0077c8', '#ffffff', 'Lago Azul', 'PAR', 61],
  ['Club 12 de Mayo', 'DMY', '#00843d', '#ffffff', 'Villa Mayo', 'PAR', 58],
  ['Club Deportivo Huaca Grande', 'CHG', '#003da5', '#ffd100', 'Huaca Grande', 'PER', 66],
  ['Atlético Andino', 'ATA', '#d2001f', '#111111', 'Altiplano', 'PER', 63],
  ['Deportivo Costa Verde', 'DCV', '#00843d', '#ffffff', 'Costa Verde', 'PER', 60],
  ['Unión Amazonas', 'UAM', '#ffd100', '#00843d', 'Selva Baja', 'PER', 57],
  ['Club Sport Malecón', 'CSM', '#ffd100', '#111111', 'Malecón', 'ECU', 72],
  ['Deportivo Mitad del Mundo', 'DMM', '#003da5', '#d2001f', 'Mitad del Mundo', 'ECU', 69],
  ['Club Atlético Páramo', 'CAP', '#ffffff', '#5b2a86', 'Páramo', 'ECU', 65],
  ['Delfines del Pacífico', 'DDL', '#0077c8', '#ffffff', 'Bahía Delfín', 'ECU', 63],
  ['Club Técnico Volcanes', 'CTV', '#e4002b', '#ffffff', 'Volcanes', 'ECU', 60],
  ['Club Deportivo Illimani', 'CDI', '#4fb3e8', '#ffffff', 'Illimani', 'BOL', 60],
  ['Club Atlético Valle Alto', 'CVA', '#e4002b', '#ffffff', 'Valle Alto', 'BOL', 58],
  ['Club Real Tierras Bajas', 'RTB', '#00843d', '#ffffff', 'Tierras Bajas', 'BOL', 55],
  ['Club Mineros del Cerro Rico', 'MCR', '#5b2a86', '#ffd100', 'Cerro Rico', 'BOL', 53],
  ['Deportivo Llanos Orientales', 'DLO', '#d2001f', '#ffd100', 'Llanos Orientales', 'VEN', 58],
  ['Club Atlético Ávila', 'CAV', '#7a0019', '#ffffff', 'El Ávila', 'VEN', 55],
  ['Unión Costa Oriental', 'UCO', '#003da5', '#ffffff', 'Costa Oriental', 'VEN', 52]
];
// agrega los clubes extranjeros que falten (partida nueva o guardada con menos clubes): el id sigue el orden de G.FOREIGN
G.addForeignClubs = function () {
  var S = G.S, have = S.clubs.filter(function (c) { return c.div === 2; }).length, added = [];
  if (S.clubs.length !== G.CLUBS.length + have) return added;
  G.FOREIGN.slice(have).forEach(function (d) {
    var c = G.newClub(S.clubs.length, d, 2, d[6] + G.ri(-2, 2));
    c.nat = d[5]; c.country = G.NATS[d[5]].n;
    S.clubs.push(c);
    G.buildSquad(c);
    G.autoLineup(c);
    added.push(c);
  });
  return added;
};
G.leagueShort = function (c) { return c.div === 2 ? c.country : G.LEAGUES[c.div].short; };
G.natOf = function (c) { return c.div === 2 ? c.nat : 'ARG'; };

/* ---------- COPA LIBERTADORES Y COPA SUDAMERICANA (formato CONMEBOL) ----------
   Ambas: 32 clubes en 8 grupos de 4, todos contra todos ida y vuelta.
   Libertadores: los dos primeros de cada grupo van a octavos; los terceros pasan a los playoffs de la Sudamericana.
     Antes de los grupos se juega la Fase 3 (previa) a ida y vuelta: los ganadores entran a los grupos y los
     perdedores a los grupos de la Sudamericana.
   Sudamericana: los primeros van a octavos; los segundos juegan un playoff contra los terceros de la Libertadores.
   Las llaves son a ida y vuelta (si el global queda igualado, penales sin alargue); la final es a partido único en
   cancha neutral, con alargue y penales. Define de local la vuelta el mejor clasificado en la fase de grupos.
   Cupos de Argentina (como en la vida real): Libertadores 6 (campeones del Apertura, del Clausura y de la Copa
   Argentina y los mejores de la tabla anual; los dos últimos van a la Fase 3), más un cupo extra para el campeón
   argentino de la Libertadores o la Sudamericana. Sudamericana 6: los siguientes de la tabla anual.
   Solo juegan los clubes que mantienen la categoría (salvo el campeón de la Copa Argentina). */
G.CONM = ['LIB', 'SUD'];
G.isConm = function (comp) { return comp === 'LIB' || comp === 'SUD'; };
G.SUD_NAME = 'Copa Sudamericana'; G.SUD_SHORT = 'Sudamericana';
G.conmName = function (comp) { return comp === 'SUD' ? G.SUD_NAME : G.INTL_NAME; };
G.conmShort = function (comp) { return comp === 'SUD' ? G.SUD_SHORT : G.INTL_SHORT; };
G.CONM_PRIZE = {
  LIB: { win: 300000, draw: 100000, p: 400000, po: 0, o: 1250000, q: 1700000, s: 2300000, final: 3000000, champ: 6000000 },
  SUD: { win: 120000, draw: 40000, p: 0, po: 500000, o: 600000, q: 800000, s: 1000000, final: 1500000, champ: 3000000 }
};
G.CONM_STAGES = { p: 'Fase 3', po: 'Playoffs', o: 'Octavos de final', q: 'Cuartos de final', s: 'Semifinal', f: 'Final' };
G.conmDates = function (Y) {
  var tue = function (m, d) { return G.nextWd(G.dayNum(Y, m, d), 2); }, thu = function (m, d) { return G.nextWd(G.dayNum(Y, m, d), 4); }, sat = function (m, d) { return G.nextWd(G.dayNum(Y, m, d), 6); };
  return {
    LIB: { p: [tue(2, 24), tue(3, 3)], g: [tue(4, 7), tue(4, 14), tue(4, 28), tue(5, 5), tue(5, 12), tue(5, 26)], o: [tue(8, 4), tue(8, 11)], q: [tue(9, 1), tue(9, 15)], s: [tue(10, 6), tue(10, 20)], f: sat(12, 5) },
    SUD: { g: [thu(4, 9), thu(4, 16), thu(4, 30), thu(5, 7), thu(5, 14), thu(5, 28)], po: [thu(7, 16), thu(7, 23)], o: [thu(8, 6), thu(8, 13)], q: [thu(9, 3), thu(9, 17)], s: [thu(10, 8), thu(10, 22)], f: sat(11, 28) }
  };
};
// clasificados argentinos de la primera temporada (no hay temporada anterior): por jerarquía
G.conmDefaultQual = function () {
  var l = G.S.clubs.filter(function (c) { return c.div === 0; }).sort(function (a, b) { return b.rep - a.rep; }).map(function (c) { return c.id; });
  return { LIB: l.slice(0, 4), LIBP: l.slice(4, 6), SUD: l.slice(6, 12), why: {} };
};
// clubes extranjeros de cada copa: los de mejor momento (jerarquía y azar), con un máximo por país en la Libertadores
G.conmForeign = function (nLib) {
  var S = G.S, cap = { BRA: 7, VEN: 3 }, used = {}, lib = [], rest = [];
  var pool = S.clubs.filter(function (c) { return c.div === 2; }).map(function (c) { return { id: c.id, nat: c.nat, sc: c.rep + G.rf(0, 12) }; }).sort(function (a, b) { return b.sc - a.sc; });
  pool.forEach(function (x) { var mx = cap[x.nat] || 4; if (lib.length < nLib && (used[x.nat] || 0) < mx) { lib.push(x.id); used[x.nat] = (used[x.nat] || 0) + 1; } else rest.push(x.id); });
  return { lib: lib, prev: rest.slice(0, 2), sud: rest.slice(2, 26) };
};
G.newConm = function (comp, D) { return { comp: comp, groups: [], tables: [], stage: 'none', champion: null, dates: D, seed: {}, ar: [] }; };
G.conmSetup = function () {
  var S = G.S, D = G.conmDates(S.year), q = S.conmQual || G.conmDefaultQual();
  S.conm = { LIB: G.newConm('LIB', D.LIB), SUD: G.newConm('SUD', D.SUD) };
  var libD = q.LIB.slice(0, 6), libP = q.LIBP.slice(0, 2), sud = q.SUD.slice(0, 6);
  var fo = G.conmForeign(30 - libD.length);
  S.conm.LIB.direct = libD.concat(fo.lib); S.conm.SUD.direct = sud.concat(fo.sud);
  S.conm.LIB.ar = libD.concat(libP); S.conm.SUD.ar = sud.slice();
  S.conm.why = q.why || {};
  // Fase 3: los argentinos que entran por la previa contra los dos mejores extranjeros restantes
  var opp = G.shuffle(fo.prev.slice());
  libP.forEach(function (id, i) { var o = opp[i]; if (o == null) { S.conm.LIB.direct.push(id); return; } var top = S.clubs[o].rep >= S.clubs[id].rep ? o : id; G.conmTie('LIB', 'p', top === o ? id : o, top, D.LIB.p, i); });
  S.conm.LIB.stage = libP.length && fo.prev.length ? 'p' : 'groups';
  if (S.conm.LIB.stage === 'groups') G.conmGroups();
  G.conmStartMsg();
};
G.conmStartMsg = function () {
  var S = G.S, u = S.user, C = S.conm; if (u < 0 || !C) return;
  var inP = S.fixtures.filter(function (f) { return f.comp === 'LIB' && f.stage === 'p' && f.leg === 1 && (f.h === u || f.a === u); })[0];
  var why = C.why[u] ? ' (' + C.why[u] + ')' : '';
  if (inP) { var o = S.clubs[inP.h === u ? inP.a : inP.h]; G.msg('CONMEBOL', G.INTL_NAME + ': Fase 3', 'Jugamos la <b>' + G.INTL_NAME + '</b>' + why + ', pero entramos por la Fase 3. Rival: <a data-c="' + o.id + '">' + G.esc(o.n) + '</a> (' + G.esc(G.leagueShort(o)) + '), ida el ' + G.fmtDate(inP.day, true) + ' y vuelta una semana después. Si ganamos entramos a la fase de grupos; si perdemos pasamos a la ' + G.SUD_NAME + '.', true); }
  else if (C.LIB.direct.indexOf(u) >= 0) G.msg('CONMEBOL', 'Jugamos la ' + G.INTL_NAME, '¡Estamos en la fase de grupos de la <b>' + G.INTL_NAME + '</b>' + why + '! El sorteo de los grupos es en marzo.', true);
  else if (C.SUD.direct.indexOf(u) >= 0) G.msg('CONMEBOL', 'Jugamos la ' + G.SUD_NAME, 'Este año jugamos la <b>' + G.SUD_NAME + '</b>' + why + '. El sorteo de los grupos es en marzo.', true);
};
// sorteo de grupos: bombos de 8 por jerarquía, sin dos clubes del mismo país en un grupo (si se puede)
G.drawGroups = function (ids) {
  var S = G.S, sorted = ids.slice().sort(function (a, b) { return S.clubs[b].rep - S.clubs[a].rep; }), best = null;
  for (var t = 0; t < 300 && !best; t++) {
    var groups = [[], [], [], [], [], [], [], []], ok = true;
    for (var p = 0; p < 4; p++) {
      var pot = G.shuffle(sorted.slice(p * 8, p * 8 + 8)), free = [0, 1, 2, 3, 4, 5, 6, 7];
      pot.forEach(function (id) {
        var n = G.natOf(S.clubs[id]), cand = free.filter(function (g) { return !groups[g].some(function (x) { return G.natOf(S.clubs[x]) === n; }); });
        if (!cand.length) { ok = false; cand = free; }
        var g = cand[Math.floor(G.rand() * cand.length)]; groups[g].push(id); free.splice(free.indexOf(g), 1);
      });
    }
    if (ok || t === 299) best = groups;
  }
  return best;
};
G.conmGroups = function () {
  var S = G.S;
  G.CONM.forEach(function (comp) {
    var C = S.conm[comp]; if (C.groups.length) return;
    var ids = C.direct.slice(0, 32);
    if (ids.length < 32) return;
    C.groups = G.drawGroups(ids);
    C.tables = C.groups.map(function (g) { var t = {}; g.forEach(function (id) { t[id] = { p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 }; }); return t; });
    C.stage = 'groups';
    C.groups.forEach(function (g, gi) {
      G.roundRobin(g).forEach(function (rd, r) { rd.forEach(function (m) { G.addFx({ comp: comp, r: r + 1, g: gi, day: C.dates.g[r], h: m[0], a: m[1] }); }); });
    });
    var gi = C.groups.findIndex(function (g) { return g.indexOf(S.user) >= 0; });
    if (gi >= 0 && S.user >= 0) G.msg('CONMEBOL', 'Sorteo de la ' + G.conmName(comp), 'Nos tocó el <b>Grupo ' + 'ABCDEFGH'.charAt(gi) + '</b> de la ' + G.conmName(comp) + ' con ' + C.groups[gi].filter(function (id) { return id !== S.user; }).map(function (id) { var c = S.clubs[id]; return '<a data-c="' + id + '">' + G.esc(c.n) + '</a> (' + G.esc(G.leagueShort(c)) + ')'; }).join(', ') + '. ' + (comp === 'LIB' ? 'Los dos primeros van a octavos de final y el tercero pasa a los playoffs de la ' + G.SUD_NAME + '.' : 'El primero va a octavos de final y el segundo juega un playoff contra un tercero de la ' + G.INTL_NAME + '.'), true);
  });
};
G.conmGroupTable = function (comp, gi) {
  var t = G.S.conm[comp].tables[gi];
  return Object.keys(t).map(function (id) { return Object.assign({ id: +id }, t[id]); }).sort(function (a, b) { return b.pts - a.pts || (b.gf - b.ga) - (a.gf - a.ga) || b.gf - a.gf || G.S.clubs[b.id].rep - G.S.clubs[a.id].rep; });
};
// ida y vuelta: 'a' es local en la ida y 'b' (el mejor clasificado) define de local
G.conmTie = function (comp, stage, a, b, days, tieNo) {
  var l1 = G.addFx({ comp: comp, stage: stage, tie: tieNo, leg: 1, day: days[0], h: a, a: b });
  G.addFx({ comp: comp, stage: stage, tie: tieNo, leg: 2, pair: l1.id, day: days[1], h: b, a: a, ko: true, noET: true });
};
G.conmSeedCmp = function (C, x, y) { var a = C.seed[x] || { pts: 0, gd: 0, gf: 0 }, b = C.seed[y] || { pts: 0, gd: 0, gf: 0 }; return (b.pts - a.pts) || (b.gd - a.gd) || (b.gf - a.gf); };
G.conmPair = function (C, x, y) { return G.conmSeedCmp(C, x, y) <= 0 ? [y, x] : [x, y]; }; // [local en la ida, local en la vuelta]
G.conmResult = function (fx, m) {
  var S = G.S, C = S.conm[fx.comp], P = G.CONM_PRIZE[fx.comp];
  if (fx.g != null) {
    var T = C.tables[fx.g], th = T[fx.h], ta = T[fx.a];
    th.p++; ta.p++; th.gf += fx.hg; th.ga += fx.ag; ta.gf += fx.ag; ta.ga += fx.hg;
    if (fx.hg > fx.ag) { th.w++; th.pts += 3; ta.l++; G.income(S.clubs[fx.h], 'Premios', P.win); }
    else if (fx.hg < fx.ag) { ta.w++; ta.pts += 3; th.l++; G.income(S.clubs[fx.a], 'Premios', P.win); }
    else { th.d++; ta.d++; th.pts++; ta.pts++; G.income(S.clubs[fx.h], 'Premios', P.draw); G.income(S.clubs[fx.a], 'Premios', P.draw); }
    if (!S.fixtures.some(function (f) { return f.comp === fx.comp && f.g != null && !f.done; })) G.conmGroupsEnd(fx.comp);
    return;
  }
  if (fx.stage === 'f') {
    var w = m.winner === 0 ? fx.h : fx.a, l = w === fx.h ? fx.a : fx.h;
    fx.winner = fx.tw = w; C.champion = w; C.stage = 'done';
    G.income(S.clubs[w], 'Premios', P.champ); G.income(S.clubs[l], 'Premios', P.final);
    S.clubs[w].rep = Math.min(95, S.clubs[w].rep + (fx.comp === 'LIB' ? 3 : 2));
    G.news(S.clubs[w].n + ' es campeón de la ' + G.conmName(fx.comp) + '.');
    if (w === S.user) { S.manager.trophies.push(G.conmName(fx.comp) + ' ' + G.seasonLabel(S.year)); S.clubs[w].conf = Math.min(100, S.clubs[w].conf + (fx.comp === 'LIB' ? 30 : 20)); G.msg('Directiva', '¡Campeones de la ' + G.conmName(fx.comp) + '!', '¡Histórico! Ganamos la <b>' + G.conmName(fx.comp) + '</b>. Además nos da un lugar en la ' + G.INTL_NAME + ' del año que viene.', true); }
    else if (l === S.user) G.msg('Asistente', 'Perdimos la final', 'Se nos escapó la ' + G.conmName(fx.comp) + ' en la final ante ' + G.esc(S.clubs[w].n) + '.', true);
    return;
  }
  if (fx.leg !== 2) return;
  var tw = m.tieWinner === 0 ? fx.h : fx.a, tl = tw === fx.h ? fx.a : fx.h;
  fx.tw = fx.winner = tw;
  if (fx.stage === 'p') {
    if (tl === S.user) G.msg('CONMEBOL', 'Eliminados en la Fase 3', 'Perdimos la serie ante ' + G.esc(S.clubs[tw].n) + ' y no entramos a los grupos de la ' + G.INTL_NAME + '. Seguimos en la <b>' + G.SUD_NAME + '</b>.', true);
    if (tw === S.user) G.msg('CONMEBOL', '¡Entramos a los grupos!', 'Superamos la Fase 3 ante ' + G.esc(S.clubs[tl].n) + ' y jugamos la fase de grupos de la <b>' + G.INTL_NAME + '</b>.', true);
    G.income(S.clubs[tw], 'Premios', P.p);
    C.direct.push(tw); S.conm.SUD.direct.push(tl);
    if (S.clubs[tl].div !== 2) S.conm.SUD.ar.push(tl);
    if (!S.fixtures.some(function (f) { return f.comp === 'LIB' && f.stage === 'p' && !f.done; })) G.conmGroups();
    return;
  }
  if (tl === S.user) G.msg('CONMEBOL', G.conmName(fx.comp) + ': eliminados', 'Quedamos afuera de la ' + G.conmName(fx.comp) + ' (' + G.CONM_STAGES[fx.stage].toLowerCase() + ') ante ' + G.esc(S.clubs[tw].n) + '.', true);
  var st = fx.stage;
  if (S.fixtures.some(function (f) { return f.comp === fx.comp && f.stage === st && !f.done; })) return;
  if (st === 'po') return G.sudOctavos();
  var next = { o: 'q', q: 's', s: 'f' }[st], ws = G.conmWinners(fx.comp, st);
  ws.forEach(function (id) { G.income(S.clubs[id], 'Premios', P[next === 'f' ? 'final' : next] * (next === 'f' ? 0 : 1)); });
  if (next === 'f') { G.addFx({ comp: fx.comp, stage: 'f', day: C.dates.f, h: ws[0], a: ws[1], ko: true, neutral: true }); C.stage = 'f'; }
  else { for (var i = 0; i < ws.length; i += 2) { var pr = G.conmPair(C, ws[i], ws[i + 1]); G.conmTie(fx.comp, next, pr[0], pr[1], C.dates[next], i / 2); } C.stage = next; }
  G.conmNews(fx.comp, next);
};
G.conmWinners = function (comp, stage) { return G.S.fixtures.filter(function (f) { return f.comp === comp && f.stage === stage && f.leg === 2; }).sort(function (a, b) { return a.tie - b.tie; }).map(function (f) { return f.tw; }); };
G.conmGroupsEnd = function (comp) {
  var S = G.S, C = S.conm[comp], P = G.CONM_PRIZE[comp], first = [], second = [], third = [];
  C.groups.forEach(function (g, gi) {
    var t = G.conmGroupTable(comp, gi);
    t.forEach(function (r) { C.seed[r.id] = { pts: r.pts, gd: r.gf - r.ga, gf: r.gf }; });
    first.push([t[0].id, gi]); second.push([t[1].id, gi]); third.push(t[2].id);
    if (S.user >= 0 && (t[2].id === S.user || t[3].id === S.user) && comp === 'LIB') G.msg('CONMEBOL', 'Fase de grupos terminada', t[2].id === S.user ? 'Terminamos terceros en el grupo: seguimos en la <b>' + G.SUD_NAME + '</b>, en los playoffs de julio.' : 'Terminamos últimos en el grupo y quedamos afuera de las copas internacionales.', true);
    if (S.user >= 0 && comp === 'SUD' && (t[2].id === S.user || t[3].id === S.user)) G.msg('CONMEBOL', G.SUD_NAME + ': eliminados', 'No pudimos superar la fase de grupos de la ' + G.SUD_NAME + '.', true);
  });
  if (comp === 'LIB') {
    C.thirds = third;
    var sec = G.shuffle(second.slice());
    for (var t = 0; t < 50 && first.some(function (f, i) { return f[1] === sec[i][1]; }); t++) sec = G.shuffle(second.slice());
    first.forEach(function (f, i) { G.conmTie('LIB', 'o', sec[i][0], f[0], C.dates.o, i); G.income(S.clubs[f[0]], 'Premios', P.o); G.income(S.clubs[sec[i][0]], 'Premios', P.o); });
    C.stage = 'o'; G.conmNews('LIB', 'o');
    if (S.conm.SUD.groups.length && !S.fixtures.some(function (f) { return f.comp === 'SUD' && f.g != null && !f.done; })) G.sudPlayoffs();
  } else {
    C.first = first.map(function (f) { return f[0]; }); C.second = second.map(function (f) { return f[0]; });
    if (S.conm.LIB.thirds) G.sudPlayoffs();
  }
};
G.sudPlayoffs = function () {
  var S = G.S, C = S.conm.SUD, L = S.conm.LIB;
  if (!C.second || !L.thirds || S.fixtures.some(function (f) { return f.comp === 'SUD' && f.stage === 'po'; })) return;
  var th = G.shuffle(L.thirds.slice());
  th.forEach(function (id) { C.seed[id] = L.seed[id]; });
  C.second.forEach(function (id, i) { G.conmTie('SUD', 'po', th[i], id, C.dates.po, i); G.income(S.clubs[id], 'Premios', G.CONM_PRIZE.SUD.po); G.income(S.clubs[th[i]], 'Premios', G.CONM_PRIZE.SUD.po); });
  C.stage = 'po'; G.conmNews('SUD', 'po');
};
G.sudOctavos = function () {
  var S = G.S, C = S.conm.SUD, ws = G.shuffle(G.conmWinners('SUD', 'po'));
  C.first.forEach(function (id, i) { G.conmTie('SUD', 'o', ws[i], id, C.dates.o, i); G.income(S.clubs[id], 'Premios', G.CONM_PRIZE.SUD.o); G.income(S.clubs[ws[i]], 'Premios', G.CONM_PRIZE.SUD.o); });
  C.stage = 'o'; G.conmNews('SUD', 'o');
};
G.conmNews = function (comp, stage) {
  var S = G.S, mine = S.fixtures.filter(function (f) { return f.comp === comp && f.stage === stage && !f.done && (f.h === S.user || f.a === S.user); }).sort(function (a, b) { return a.day - b.day; })[0];
  if (!mine) return;
  var opp = S.clubs[mine.h === S.user ? mine.a : mine.h];
  G.msg('CONMEBOL', G.conmName(comp) + ': ' + G.CONM_STAGES[stage], (stage === 'f' ? '¡Estamos en la final! ' : '') + 'Rival: <b>' + G.esc(opp.n) + '</b> (' + G.esc(G.leagueShort(opp)) + '). ' + (stage === 'f' ? 'Partido único en cancha neutral el ' + G.fmtDate(mine.day, true) + '.' : 'Ida el ' + G.fmtDate(mine.day, true) + (mine.h === S.user ? ' de local' : ' de visitante') + ', vuelta dos semanas después' + (mine.h === S.user ? ' de visitante' : ' de local') + '. Si el global termina igualado, se define por penales.'), true);
};
G.conmStageName = function (fx) {
  if (fx.g != null) return 'Grupo ' + 'ABCDEFGH'.charAt(fx.g) + ' · Fecha ' + fx.r;
  return G.CONM_STAGES[fx.stage] + (fx.leg ? (fx.leg === 1 ? ' (ida)' : ' (vuelta)') : '');
};
/* goles de la ida acomodados al local y visitante de la vuelta */
G.aggFor = function (fx) {
  if (fx.leg !== 2) return null;
  var l1 = G.S.fixtures[fx.pair];
  return l1 && l1.done ? [l1.ag, l1.hg] : [0, 0];
};
/* clasificados para la temporada siguiente (se calcula con los descensos ya definidos) */
// reparto de cupos argentinos: sirve para el cierre de temporada y para la proyección de la tabla anual
// la temporada 2027 define las copas 2028, las primeras con el sistema nuevo (el 9º de la anual va a la Fase 3)
G.cupos2028 = function (y) { return (y == null ? G.S.year : y) >= 2027; };
// texto de los cupos argentinos para las ayudas
G.cuposTxt = function () {
  return G.cupos2028()
    ? 'a la ' + G.INTL_NAME + ' van seis: campeones del ' + G.COMP_NAMES.AP + ', del ' + G.COMP_NAMES.CL + ' y de la ' + G.CUP_NAME + ', los dos mejores de la tabla anual y, por la Fase 3, el siguiente a los que van a la ' + G.SUD_NAME + ' (normalmente el 9º); a la ' + G.SUD_NAME + ' van los seis siguientes de la tabla anual (normalmente del 3º al 8º)'
    : 'a la ' + G.INTL_NAME + ' van seis (campeones del ' + G.COMP_NAMES.AP + ', del ' + G.COMP_NAMES.CL + ' y de la ' + G.CUP_NAME + ' y los mejores de la tabla anual; los dos últimos cupos, por la Fase 3) y a la ' + G.SUD_NAME + ' los seis siguientes de la tabla anual';
};
G.conmCupos = function (an, down) {
  var S = G.S, why = {}, lib = [], extra = [];
  var ok = function (id) { return id != null && S.clubs[id] && S.clubs[id].div !== 2 && down.indexOf(id) < 0; };
  // cupo extra: campeón argentino de la Libertadores o de la Sudamericana
  G.CONM.forEach(function (comp) { var ch = S.conm && S.conm[comp] && S.conm[comp].champion; if (ch != null && S.clubs[ch].div !== 2 && extra.indexOf(ch) < 0) { extra.push(ch); why[ch] = 'campeón de la ' + G.conmName(comp); } });
  var add = function (id, w) { if (id != null && lib.length < 6 && lib.indexOf(id) < 0 && extra.indexOf(id) < 0) { lib.push(id); why[id] = w; } };
  if (ok(S.champs.AP)) add(S.champs.AP, 'campeón del ' + G.COMP_NAMES.AP);
  if (ok(S.champs.CL)) add(S.champs.CL, 'campeón del ' + G.COMP_NAMES.CL);
  if (S.cup.champion != null) add(S.cup.champion, 'campeón de la ' + G.CUP_NAME);
  var pos = {}; an.forEach(function (r, i) { pos[r.id] = i + 1; }); // puesto real en la tabla (los descendidos no clasifican pero ocupan su lugar)
  var anual = an.map(function (r) { return r.id; }).filter(ok);
  var sud = [], free = function (id) { return lib.indexOf(id) < 0 && extra.indexOf(id) < 0 && sud.indexOf(id) < 0; };
  if (G.cupos2028()) {
    // sistema AFA desde las copas 2028: cinco cupos a la Libertadores por títulos y tabla anual (normalmente 1º y 2º),
    // los seis siguientes a la Sudamericana (normalmente 3º a 8º) y el siguiente a esos (normalmente el 9º) a la Fase 3
    anual.forEach(function (id) { if (lib.length < 5) add(id, pos[id] + 'º en la tabla anual'); });
    anual.forEach(function (id) { if (sud.length < 6 && free(id)) { sud.push(id); why[id] = pos[id] + 'º en la tabla anual'; } });
    anual.forEach(function (id) { if (lib.length < 6 && free(id)) add(id, pos[id] + 'º en la tabla anual'); });
  } else {
    anual.forEach(function (id) { add(id, pos[id] + 'º en la tabla anual'); });
    anual.forEach(function (id) { if (sud.length < 6 && free(id)) { sud.push(id); why[id] = pos[id] + 'º en la tabla anual'; } });
  }
  return { LIB: extra.concat(lib.slice(0, 4)), LIBP: lib.slice(4, 6), SUD: sud, why: why };
};
G.conmQualify = function (an, mv) {
  var S = G.S;
  S.conmQual = G.conmCupos(an, mv.downLPF);
  var u = S.user, why = S.conmQual.why, sud = S.conmQual.SUD;
  if (S.conmQual.LIB.indexOf(u) >= 0) G.msg('CONMEBOL', 'Clasificados a la ' + G.INTL_NAME, '¡Felicitaciones! El año que viene jugamos la fase de grupos de la <b>' + G.INTL_NAME + '</b> (' + why[u] + ').', true);
  else if (S.conmQual.LIBP.indexOf(u) >= 0) G.msg('CONMEBOL', 'Clasificados a la ' + G.INTL_NAME, 'El año que viene jugamos la <b>' + G.INTL_NAME + '</b> (' + why[u] + '), desde la Fase 3.', true);
  else if (sud.indexOf(u) >= 0) G.msg('CONMEBOL', 'Clasificados a la ' + G.SUD_NAME, 'El año que viene jugamos la <b>' + G.SUD_NAME + '</b> (' + why[u] + ').', true);
};
/* proyección "si la temporada terminara hoy": campeones ya definidos, el resto por la tabla anual,
   sin los que hoy descenderían (último de la anual y peor promedio). tag[id] = 'LIB' | 'LIBP' | 'SUD' */
G.conmProjection = function () {
  var S = G.S; if (!G.leagueStarted('AN')) return null;
  var rel = G.relegationLPF(), q = G.conmCupos(G.sortedTable('AN'), [rel.anual, rel.prom]), tag = {};
  q.LIB.forEach(function (id) { tag[id] = 'LIB'; }); q.LIBP.forEach(function (id) { tag[id] = 'LIBP'; }); q.SUD.forEach(function (id) { tag[id] = 'SUD'; });
  q.tag = tag;
  q.pending = [S.champs.AP == null ? G.COMP_NAMES.AP : null, S.champs.CL == null ? G.COMP_NAMES.CL : null, S.cup.champion == null ? G.CUP_NAME : null].filter(Boolean);
  return q;
};
// compatibilidad: partidos de la copa continental anterior que quedaron en partidas guardadas
G.intlStageName = function (fx) { return fx.cancel ? 'Cancelado' : fx.g != null ? 'Grupo ' + 'ABCD'.charAt(fx.g) + ' · Fecha ' + fx.r : ({ qf: 'Cuartos de final', sf: 'Semifinal', f: 'Final' }[fx.stage] || '') + (fx.leg ? (fx.leg === 1 ? ' (ida)' : ' (vuelta)') : ''); };
G.intlSetup = G.conmSetup;
// partidas guardadas con la copa continental anterior: se agregan los clubes nuevos y las copas reales
G.migrateConm = function () {
  var S = G.S;
  if (S.conm) return;
  var added = G.addForeignClubs();
  if (added.length) { G.initStaff(); added.forEach(function (c) { c.wBud = Math.round(G.wageBill(c) * 1.1 / 100) * 100; c.tBud = Math.round(c.bal * 0.35 / 10000) * 10000; c.seasonFin = { inc: 0, exp: 0 }; c.conf = 60; }); }
  S.fixtures.forEach(function (f) { if (f.comp === 'INT' && !f.done) { f.done = true; f.cancel = true; } });
  delete S.intl;
  var D = G.conmDates(S.year);
  if (S.day < D.LIB.p[0]) G.conmSetup();
  else {
    S.conm = { LIB: G.newConm('LIB', D.LIB), SUD: G.newConm('SUD', D.SUD), why: {} }; S.conm.LIB.skip = S.conm.SUD.skip = true;
    if (S.user >= 0) G.msg('CONMEBOL', 'Llegan la Libertadores y la Sudamericana', 'Desde la próxima temporada se juegan la <b>' + G.INTL_NAME + '</b> y la <b>' + G.SUD_NAME + '</b> con el formato y los cupos reales. La copa continental de este año quedó cancelada.', true);
  }
};
G.migrateIntl = G.migrateConm;

/* ---------- NOMBRES EDITABLES (nombres.js) ---------- */
G.applyNameConfig = function () {
  var N = typeof NOMBRES !== 'undefined' ? NOMBRES : null;
  if (!N) return;
  var txt = function (v, d) { return typeof v === 'string' && v.trim() ? v.trim() : d; };
  var col = function (v, d) { return typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v.trim()) ? v.trim() : d; };
  var k = N.competiciones || {};
  G.LEAGUES[0].n = txt(k.primera, G.LEAGUES[0].n); G.LEAGUES[0].short = txt(k.primeraCorto, G.LEAGUES[0].short);
  G.LEAGUES[1].n = txt(k.nacional, G.LEAGUES[1].n); G.LEAGUES[1].short = txt(k.nacionalCorto, G.LEAGUES[1].short);
  G.CUP_NAME = txt(k.copa, G.CUP_NAME); G.CUP_SHORT = txt(k.copaCorto, G.CUP_SHORT || 'Copa');
  G.INTL_NAME = txt(k.continental, G.INTL_NAME); G.INTL_SHORT = txt(k.continentalCorto, G.INTL_SHORT || 'Libertadores');
  G.SUD_NAME = txt(k.sudamericana, G.SUD_NAME); G.SUD_SHORT = txt(k.sudamericanaCorto, G.SUD_SHORT);
  var fix = function (list, defs) {
    if (!Array.isArray(list)) return;
    defs.forEach(function (d, i) {
      var e = list[i]; if (!e || typeof e !== 'object') return;
      d[0] = txt(e.nombre, d[0]);
      d[1] = txt(e.sigla, d[1]).slice(0, 4).toUpperCase();
      var cs = Array.isArray(e.colores) ? e.colores : [];
      d[2] = col(cs[0], d[2]); d[3] = col(cs[1], d[3]);
      d[4] = txt(e.ciudad, d[4]);
      d.c3 = col(cs[2], '');
      d.kit = ['liso', 'franjas', 'banda', 'faja', 'mitades', 'v'].indexOf(e['diseño'] || e.diseno) >= 0 ? (e['diseño'] || e.diseno) : '';
      d.est = txt(e.estadio, '');
    });
  };
  fix(N.clubes, G.CLUBS); fix(N.clubesExtranjeros, G.FOREIGN);
};
G.CUP_SHORT = 'Copa'; G.INTL_SHORT = 'Libertadores';
try { G.applyNameConfig(); } catch (e) { console.error('nombres.js', e); }
// copia los nombres al mundo (partida nueva o guardada): el club con id i es la línea i de la lista
G.applyNamesToSave = function (S) {
  if (!S || !S.clubs) return;
  var nd = G.CLUBS.length;
  S.clubs.forEach(function (c) {
    var d = c.div === 2 ? G.FOREIGN[c.id - nd] : G.CLUBS[c.id];
    if (!d || (c.div === 2) !== (c.id >= nd)) return;
    c.n = d[0]; c.ab = d[1]; c.c1 = d[2]; c.c2 = d[3];
    if (d.kit) c.kit = d.kit; else delete c.kit;
    if (d.c3) c.c3 = d.c3; else delete c.c3;
    if (d.est) c.stadium = d.est;
    else if (c.city && c.city !== d[4] && c.stadium.slice(-c.city.length) === c.city) c.stadium = c.stadium.slice(0, -c.city.length) + d[4];
    c.city = d[4];
  });
  if (G.applyPlayerNames) G.applyPlayerNames(S);
};

/* ---------- NOMBRES DE JUGADORES (nombres.js) ---------- */
G.setPlayerName = function (p, full) {
  var w = String(full).trim().split(/\s+/);
  if (!w[0]) return;
  if (w.length === 1) { p.fn = ''; p.ln = w[0]; } else { p.fn = w[0]; p.ln = w.slice(1).join(' '); }
};
G.POS_LINE = { POR: 'G', DFC: 'D', LD: 'D', LI: 'D', MCD: 'M', MC: 'M', MD: 'M', MI: 'M', MCO: 'M', ED: 'A', EI: 'A', DC: 'A' };
G.applyPlayerNames = function (S) {
  var N = typeof NOMBRES !== 'undefined' ? NOMBRES : null;
  if (!N || !S || !S.players) return;
  S.nameMap = S.nameMap || {};
  var J = N.jugadores && typeof N.jugadores === 'object' ? N.jugadores : {};
  var used = {}; Object.keys(S.nameMap).forEach(function (k) { used[S.nameMap[k]] = 1; });
  Object.keys(J).forEach(function (clubKey) {
    var list = J[clubKey], ck = String(clubKey).trim().toLowerCase();
    var c = S.clubs.filter(function (x) { return x.n.toLowerCase() === ck || x.ab.toLowerCase() === ck; })[0];
    if (!c || !Array.isArray(list)) return;
    list.forEach(function (e, i) {
      var name = typeof e === 'string' ? e : e && e.nombre, pos = e && typeof e === 'object' && e.pos ? String(e.pos).toUpperCase().trim() : '';
      if (!name || !String(name).trim()) return;
      var key = c.id + '|' + i, pid = S.nameMap[key];
      if (pid == null) {
        var free = G.squadOf(c).filter(function (p) { return !used[p.id] && true; }).sort(function (a, b) { return G.ovr(b) - G.ovr(a); });
        var pick = (pos && free.filter(function (p) { return p.pos === pos; })[0]) || (pos && free.filter(function (p) { return G.POS_LINE[p.pos] === G.POS_LINE[pos]; })[0]) || free[0];
        if (!pick) return;
        pid = S.nameMap[key] = pick.id; used[pid] = 1;
      }
      var p = S.players[pid];
      if (p) G.setPlayerName(p, name); // si el jugador se retiró, el nombre no pasa a otro
    });
  });
  var R = N.renombrar && typeof N.renombrar === 'object' ? N.renombrar : {};
  var keys = Object.keys(R).filter(function (k) { return typeof R[k] === 'string' && R[k].trim(); });
  if (keys.length) Object.keys(S.players).forEach(function (id) {
    var p = S.players[id], f = G.fullname(p).trim().toLowerCase();
    keys.forEach(function (k) { if (k.trim().toLowerCase() === f) G.setPlayerName(p, R[k]); });
  });
};
