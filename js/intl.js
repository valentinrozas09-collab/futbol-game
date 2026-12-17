/* Copa continental: 16 clubes, 4 grupos, cuartos y semis a ida y vuelta, final única en cancha neutral */
G.INTL_NAME = 'Copa Continental de Clubes';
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
  ['Liga Deportiva Volcán', 'LDV', '#ffffff', '#0b2d6b', 'Volcán', 'ECU', 70]
];
G.addForeignClubs = function () {
  var S = G.S;
  if (S.clubs.some(function (c) { return c.div === 2; })) return;
  G.FOREIGN.forEach(function (d) {
    var c = G.newClub(S.clubs.length, d, 2, d[6] + G.ri(-2, 2));
    c.nat = d[5]; c.country = G.NATS[d[5]].n;
    S.clubs.push(c);
    G.buildSquad(c);
    G.autoLineup(c);
  });
};
G.leagueShort = function (c) { return c.div === 2 ? c.country : G.LEAGUES[c.div].short; };

/* clasificados: campeones del Apertura y del Clausura, campeón de copa y los mejores de la tabla anual hasta completar cuatro */
G.intlQualifiers = function () {
  var S = G.S, q = (S.intlQual || []).filter(function (id) { return S.clubs[id] && S.clubs[id].div !== 2; });
  if (q.length < 4) {
    var dom = S.clubs.filter(function (c) { return c.div === 0 && q.indexOf(c.id) < 0; }).sort(function (a, b) { return G.clubStrength(b) - G.clubStrength(a); });
    while (q.length < 4 && dom.length) q.push(dom.shift().id);
  }
  return q.slice(0, 4);
};
G.intlSetup = function () {
  var S = G.S, D = S.dates.INT;
  var dom = G.intlQualifiers(), fr = S.clubs.filter(function (c) { return c.div === 2; }).sort(function (a, b) { return b.rep - a.rep; }).map(function (c) { return c.id; });
  // bombos: un club argentino por grupo; el resto por reputación
  var groups = [[], [], [], []];
  G.shuffle(dom).forEach(function (id, i) { groups[i].push(id); });
  [fr.slice(0, 4), fr.slice(4, 8), fr.slice(8, 12)].forEach(function (pot) { G.shuffle(pot).forEach(function (id, i) { groups[i].push(id); }); });
  S.intl = { groups: groups, tables: groups.map(function (g) { var t = {}; g.forEach(function (id) { t[id] = { p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 }; }); return t; }), stage: 'groups', champion: null, dates: { g: D.g, qf: D.qf, sf: D.sf, f: D.f } };
  groups.forEach(function (g, gi) {
    G.roundRobin(g).forEach(function (rd, r) {
      rd.forEach(function (m) { S.fixtures.push({ id: S.fixtures.length, comp: 'INT', r: r + 1, g: gi, day: S.intl.dates.g[r], h: m[0], a: m[1], done: false }); });
    });
  });
  G.intlGroupMsg();
};
G.intlGroupMsg = function () {
  var S = G.S, groups = S.intl.groups, gi = groups.findIndex(function (g) { return g.indexOf(S.user) >= 0; });
  if (gi >= 0 && S.user >= 0) G.msg('Confederación', 'Sorteo de la ' + G.INTL_NAME, '¡Jugamos la ' + G.INTL_NAME + '! Nos tocó el <b>Grupo ' + 'ABCD'.charAt(gi) + '</b> con ' + groups[gi].filter(function (id) { return id !== S.user; }).map(function (id) { var c = S.clubs[id]; return '<a data-c="' + id + '">' + G.esc(c.n) + '</a> (' + G.esc(G.leagueShort(c)) + ')'; }).join(', ') + '. Avanzan los dos primeros de cada grupo a cuartos de final.', true);
};
G.intlGroupTable = function (gi) {
  var t = G.S.intl.tables[gi];
  return Object.keys(t).map(function (id) { return Object.assign({ id: +id }, t[id]); }).sort(function (a, b) { return b.pts - a.pts || (b.gf - b.ga) - (a.gf - a.ga) || b.gf - a.gf || G.S.clubs[b.id].rep - G.S.clubs[a.id].rep; });
};
G.INTL_PRIZE = { win: 300000, draw: 100000, qf: 1500000, sf: 2500000, final: 3000000, champ: 6000000 };
/* se llama desde applyResult para partidos de la copa continental */
G.intlResult = function (fx, m) {
  var S = G.S, I = S.intl;
  if (fx.g != null && fx.r <= 6) {
    var T = I.tables[fx.g], th = T[fx.h], ta = T[fx.a];
    th.p++; ta.p++; th.gf += fx.hg; th.ga += fx.ag; ta.gf += fx.ag; ta.ga += fx.hg;
    if (fx.hg > fx.ag) { th.w++; th.pts += 3; ta.l++; G.income(S.clubs[fx.h], 'Premios', G.INTL_PRIZE.win); }
    else if (fx.hg < fx.ag) { ta.w++; ta.pts += 3; th.l++; G.income(S.clubs[fx.a], 'Premios', G.INTL_PRIZE.win); }
    else { th.d++; ta.d++; th.pts++; ta.pts++; G.income(S.clubs[fx.h], 'Premios', G.INTL_PRIZE.draw); G.income(S.clubs[fx.a], 'Premios', G.INTL_PRIZE.draw); }
    if (!S.fixtures.some(function (f) { return f.comp === 'INT' && !f.done; })) G.intlDrawQF();
    return;
  }
  if (fx.leg === 2 || fx.stage === 'f') {
    var w = fx.stage === 'f' ? (m.winner === 0 ? fx.h : fx.a) : (m.tieWinner === 0 ? fx.h : fx.a);
    fx.tw = w;
    if (fx.stage === 'f') {
      fx.winner = w; I.champion = w; I.stage = 'done';
      G.income(S.clubs[w], 'Premios', G.INTL_PRIZE.champ); G.income(S.clubs[w === fx.h ? fx.a : fx.h], 'Premios', G.INTL_PRIZE.final);
      S.clubs[w].rep = Math.min(95, S.clubs[w].rep + 3);
      G.news(S.clubs[w].n + ' se consagra campeón de la ' + G.INTL_NAME + '.');
      if (w === S.user) { S.manager.trophies.push(G.INTL_NAME + ' ' + G.seasonLabel(S.year)); G.msg('Directiva', '¡Campeones del continente!', '¡Histórico! Ganamos la <b>' + G.INTL_NAME + '</b>. Toda la ciudad está de fiesta. La directiva y la hinchada te lo van a agradecer siempre.', true); S.clubs[w].conf = Math.min(100, S.clubs[w].conf + 30); }
      return;
    }
    var loser = w === fx.h ? fx.a : fx.h;
    if (loser === S.user) G.msg('Confederación', G.INTL_NAME + ': eliminados', 'Quedamos afuera de la ' + G.INTL_NAME + ' en ' + (fx.stage === 'qf' ? 'cuartos de final' : 'semifinales') + ' ante ' + G.esc(S.clubs[w].n) + '.', true);
    var stage = fx.stage, left = S.fixtures.some(function (f) { return f.comp === 'INT' && f.stage === stage && !f.done; });
    if (!left) { if (stage === 'qf') G.intlDrawSF(); else if (stage === 'sf') G.intlDrawFinal(); }
  }
};
G.intlTie = function (stage, a, b, days, tieNo) { // a local en la ida, b en la vuelta
  var S = G.S, l1 = { id: S.fixtures.length, comp: 'INT', stage: stage, tie: tieNo, leg: 1, day: days[0], h: a, a: b, done: false, r: stage === 'qf' ? 7 : 8 };
  S.fixtures.push(l1);
  S.fixtures.push({ id: S.fixtures.length, comp: 'INT', stage: stage, tie: tieNo, leg: 2, pair: l1.id, day: days[1], h: b, a: a, done: false, ko: true, r: stage === 'qf' ? 7 : 8 });
};
G.intlDrawQF = function () {
  var S = G.S, I = S.intl, first = [], second = [];
  I.groups.forEach(function (g, gi) { var t = G.intlGroupTable(gi); first.push([t[0].id, gi]); second.push([t[1].id, gi]); });
  var sec = G.shuffle(second.slice()), pairs = [];
  // evitar cruces del mismo grupo
  for (var tries = 0; tries < 30; tries++) { if (first.every(function (f, i) { return f[1] !== sec[i][1]; })) break; sec = G.shuffle(second.slice()); }
  first.forEach(function (f, i) { G.intlTie('qf', sec[i][0], f[0], I.dates.qf, i); pairs.push([f[0], sec[i][0]]); });
  I.stage = 'qf';
  pairs.forEach(function (p) { G.income(S.clubs[p[0]], 'Premios', G.INTL_PRIZE.qf); G.income(S.clubs[p[1]], 'Premios', G.INTL_PRIZE.qf); });
  G.intlDrawNews('Cuartos de final');
};
G.intlWinners = function (stage) { return G.S.fixtures.filter(function (f) { return f.comp === 'INT' && f.stage === stage && f.leg === 2; }).sort(function (a, b) { return a.tie - b.tie; }).map(function (f) { return f.tw; }); };
G.intlDrawSF = function () {
  var S = G.S, w = G.shuffle(G.intlWinners('qf'));
  G.intlTie('sf', w[0], w[1], S.intl.dates.sf, 0); G.intlTie('sf', w[2], w[3], S.intl.dates.sf, 1);
  w.forEach(function (id) { G.income(S.clubs[id], 'Premios', G.INTL_PRIZE.sf); });
  S.intl.stage = 'sf'; G.intlDrawNews('Semifinales');
};
G.intlDrawFinal = function () {
  var S = G.S, w = G.intlWinners('sf');
  S.fixtures.push({ id: S.fixtures.length, comp: 'INT', stage: 'f', r: 9, day: S.intl.dates.f, h: w[0], a: w[1], done: false, ko: true, neutral: true });
  S.intl.stage = 'f'; G.intlDrawNews('Final');
};
G.intlDrawNews = function (name) {
  var S = G.S, mine = S.fixtures.filter(function (f) { return f.comp === 'INT' && !f.done && (f.h === S.user || f.a === S.user); }).sort(function (a, b) { return a.day - b.day; })[0];
  if (mine) {
    var opp = S.clubs[mine.h === S.user ? mine.a : mine.h];
    G.msg('Confederación', G.INTL_NAME + ': ' + name, (name === 'Final' ? '¡Estamos en la final! ' : '') + 'Rival: <b>' + G.esc(opp.n) + '</b> (' + G.esc(G.leagueShort(opp)) + '). ' + (mine.stage === 'f' ? 'Partido único en cancha neutral el ' + G.fmtDate(mine.day, true) + '.' : 'Ida el ' + G.fmtDate(mine.day, true) + (mine.h === S.user ? ' de local' : ' de visitante') + ', vuelta una semana después. Si el global termina igualado, hay alargue y penales.'), true);
  } else if (S.intl.groups.some(function (g) { return g.indexOf(S.user) >= 0; }) && name === 'Cuartos de final') G.msg('Confederación', G.INTL_NAME + ': eliminados', 'No pudimos superar la fase de grupos de la ' + G.INTL_NAME + '.', true);
};
G.intlStageName = function (fx) {
  if (fx.stage === 'f') return 'Final';
  if (fx.stage) return (fx.stage === 'qf' ? 'Cuartos de final' : 'Semifinal') + (fx.leg === 1 ? ' (ida)' : ' (vuelta)');
  return 'Grupo ' + 'ABCD'.charAt(fx.g) + ' · Fecha ' + fx.r;
};
/* goles de la ida acomodados al local y visitante de la vuelta */
G.aggFor = function (fx) {
  if (fx.leg !== 2) return null;
  var l1 = G.S.fixtures[fx.pair];
  return l1 && l1.done ? [l1.ag, l1.hg] : [0, 0];
};
/* clasificación al terminar la temporada (antes de ascensos y descensos) */
G.intlQualify = function (an) {
  var S = G.S, q = [], why = {}, add = function (id, w) { if (id != null && q.length < 4 && q.indexOf(id) < 0) { q.push(id); why[id] = w; } };
  add(S.champs.AP, 'campeón del ' + G.COMP_NAMES.AP); add(S.champs.CL, 'campeón del ' + G.COMP_NAMES.CL); add(S.cup.champion, 'campeón de la ' + G.CUP_NAME);
  an.forEach(function (r) { add(r.id, 'por la tabla anual'); });
  S.intlQual = q;
  if (q.indexOf(S.user) >= 0) G.msg('Confederación', 'Clasificados a la ' + G.INTL_NAME, '¡Felicitaciones! El club jugará la <b>' + G.INTL_NAME + '</b> la próxima temporada (' + why[S.user] + ').', true);
};
G.migrateIntl = function () {
  var S = G.S;
  if (!S.clubs.some(function (c) { return c.div === 2; })) {
    G.addForeignClubs();
    G.initStaff();
    S.clubs.forEach(function (c) { if (c.div === 2 && !c.wBud) { c.wBud = Math.round(G.wageBill(c) * 1.1 / 100) * 100; c.tBud = Math.round(c.bal * 0.35 / 10000) * 10000; c.seasonFin = { inc: 0, exp: 0 }; } });
  }
  if (!S.intl) {
    // si la fase de grupos ya empezó, la copa arranca la temporada que viene
    if (S.dates && S.dates.INT && S.day < S.dates.INT.g[0]) G.intlSetup();
    else S.intl = { skip: true, groups: [], tables: [], stage: 'none' };
  }
};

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
  G.INTL_NAME = txt(k.continental, G.INTL_NAME); G.INTL_SHORT = txt(k.continentalCorto, G.INTL_SHORT || 'Continental');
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
G.CUP_SHORT = 'Copa'; G.INTL_SHORT = 'Continental';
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
