/* Mundo: calendario, alineaciones de la IA, resultados, tablas, desarrollo, finanzas, directiva y fin de temporada */

/* ---------- Alineación automática ---------- */
G.available = function (p) { return p && !p.inj && !(p.sus > 0); };
G.autoLineup = function (c, keepForm) {
  var form = G.FORMS[c.tactic.form], ps = G.squadOf(c).filter(G.available);
  var pairs = [];
  form.forEach(function (sl, si) {
    ps.forEach(function (p) {
      var o = G.ovrAt(p, sl[0]) * (p.cond < 80 ? 0.75 + p.cond / 320 : 1);
      if (sl[0] === 'POR' && p.pos !== 'POR') o *= 0.3;
      if (sl[0] !== 'POR' && p.pos === 'POR') o *= 0.2;
      pairs.push([o, si, p.id]);
    });
  });
  pairs.sort(function (a, b) { return b[0] - a[0]; });
  var usedS = {}, usedP = {}, xi = new Array(form.length);
  pairs.forEach(function (pr) {
    if (usedS[pr[1]] || usedP[pr[2]]) return;
    usedS[pr[1]] = 1; usedP[pr[2]] = 1;
    var sl = form[pr[1]]; xi[pr[1]] = { id: pr[2], pos: sl[0], x: sl[1], y: sl[2] };
  });
  xi = xi.filter(Boolean);
  var rest = ps.filter(function (p) { return !usedP[p.id]; }).sort(function (a, b) { return G.ovr(b) * (b.cond / 100) - G.ovr(a) * (a.cond / 100); });
  var bench = [], gk = rest.filter(function (p) { return p.pos === 'POR'; })[0];
  if (gk) bench.push(gk.id);
  rest.forEach(function (p) { if (bench.length < 9 && bench.indexOf(p.id) < 0) bench.push(p.id); });
  c.xi = xi; c.bench = bench;
  G.autoRoles(c);
};
G.autoRoles = function (c) {
  var on = (c.xi || []).map(function (s) { return G.S.players[s.id]; }).filter(Boolean);
  if (!on.length) return;
  var inXI = function (id) { return on.some(function (p) { return p.id === id; }); };
  if (!inXI(c.captain)) c.captain = on.slice().sort(function (a, b) { return (b.a.ldr + b.age / 3) - (a.a.ldr + a.age / 3); })[0].id;
  if (!inXI(c.pk)) c.pk = on.slice().sort(function (a, b) { return (b.a.fin + b.a.cmp) - (a.a.fin + a.a.cmp); })[0].id;
  if (!inXI(c.fkt)) c.fkt = on.slice().sort(function (a, b) { return b.a.fk - a.a.fk; })[0].id;
};
/* valida la alineación del usuario antes de un partido */
G.validateLineup = function (c) {
  var issues = [], form = G.FORMS[c.tactic.form];
  if (!c.xi || c.xi.length !== 11) { G.autoLineup(c); return ['Se completó la alineación automáticamente.']; }
  var used = {};
  c.xi.forEach(function (s, i) {
    var p = G.S.players[s.id];
    if (!p || p.club !== c.id || !G.available(p) || used[s.id]) {
      var cands = G.squadOf(c).filter(function (q) { return G.available(q) && !used[q.id] && !c.xi.some(function (x) { return x.id === q.id; }); })
        .sort(function (a, b) { return G.ovrAt(b, s.pos) - G.ovrAt(a, s.pos); });
      if (cands[0]) { issues.push((p ? G.pname(p) : 'Un jugador') + ' no está disponible: entra ' + G.pname(cands[0]) + '.'); s.id = cands[0].id; c.bench = c.bench.filter(function (b) { return b !== s.id; }); }
    }
    used[s.id] = 1;
  });
  c.bench = (c.bench || []).filter(function (id) { var p = G.S.players[id]; return p && p.club === c.id && G.available(p) && !used[id]; });
  if (c.bench.length < 5) {
    G.squadOf(c).filter(function (p) { return G.available(p) && !used[p.id] && c.bench.indexOf(p.id) < 0; })
      .sort(function (a, b) { return G.ovr(b) - G.ovr(a); }).forEach(function (p) { if (c.bench.length < 9) c.bench.push(p.id); });
  }
  G.autoRoles(c);
  return issues;
};

/* ---------- Temporada ---------- */
G.seasonLabel = function (y) { return y + '/' + String((y + 1) % 100).padStart(2, '0'); };
G.setupSeason = function () {
  var S = G.S, Y = S.year;
  S.fixtures = []; S.tables = [{}, {}]; S.cup = { round: 0, alive: [], draws: [] };
  var d = G.dayNum(Y, 8, 8); while (G.dateOf(d).wd !== 6) d++;
  var dates = [];
  while (dates.length < 30) {
    var o = G.dateOf(d);
    var winter = (o.m === 12 && o.d > 18) || (o.m === 1 && o.d < 22);
    if (!winter) dates.push(d);
    d += 7;
  }
  S.leagueDates = dates;
  [0, 1].forEach(function (div) {
    var teams = G.shuffle(S.clubs.filter(function (c) { return c.div === div; }).map(function (c) { return c.id; }));
    teams.forEach(function (id) { S.tables[div][id] = { p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0, f: [] }; });
    G.roundRobin(teams).forEach(function (rd, r) {
      rd.forEach(function (m) { S.fixtures.push({ id: S.fixtures.length, comp: 'L' + div, r: r + 1, day: dates[r] + (div === 1 ? 0 : 1), h: m[0], a: m[1], done: false }); });
    });
  });
  // copa: 32 equipos, eliminación directa a partido único
  S.cupDates = [4, 10, 16, 23, 28].map(function (i) { return dates[i] + 4; });
  S.cup.alive = S.clubs.filter(function (c) { return c.div <= 1; }).map(function (c) { return c.id; });
  G.cupDraw();
  S.seasonEnd = dates[29] + 14;
  S.clubs.forEach(function (c) { c.conf = c.conf || 60; c.seasonFin = { inc: 0, exp: 0 }; });
  G.setObjectives();
  S.clubs.forEach(function (c) { G.squadOf(c).forEach(function (p) { p.st = G.emptyStats(); p.minsSeason = 0; p.o0 = G.ovr(p); }); });
  G.intlSetup();
};
G.CUP_ROUNDS = ['Dieciseisavos', 'Octavos de final', 'Cuartos de final', 'Semifinal', 'Final'];
G.cupDraw = function () {
  var S = G.S, r = S.cup.round, teams = G.shuffle(S.cup.alive.slice());
  for (var i = 0; i < teams.length; i += 2) {
    var h = teams[i], a = teams[i + 1];
    if (S.clubs[h].div < S.clubs[a].div && r < 4) { var x = h; h = a; a = x; } // el de menor categoría es local
    S.fixtures.push({ id: S.fixtures.length, comp: 'CUP', r: r + 1, day: S.cupDates[r], h: h, a: a, done: false, ko: true, neutral: r === 4 });
  }
};
G.compName = function (comp) { return comp === 'CUP' ? G.CUP_NAME : comp === 'INT' ? G.INTL_NAME : G.LEAGUES[+comp.charAt(1)].n; };
G.roundName = function (fx) { return fx.comp === 'CUP' ? G.CUP_ROUNDS[fx.r - 1] : fx.comp === 'INT' ? G.intlStageName(fx) : 'Fecha ' + fx.r; };

/* ---------- Tablas ---------- */
G.sortedTable = function (div) {
  var t = G.S.tables[div];
  return Object.keys(t).map(function (id) { return Object.assign({ id: +id }, t[id]); }).sort(function (a, b) {
    return b.pts - a.pts || (b.gf - b.ga) - (a.gf - a.ga) || b.gf - a.gf || G.S.clubs[a.id].n.localeCompare(G.S.clubs[b.id].n);
  });
};
// la liga empezó si algún club de esa división jugó al menos un partido
G.leagueStarted = function (div) { var t = G.S.tables[div]; return !!t && Object.keys(t).some(function (id) { return t[id].p > 0; }); };
// puesto para mostrar: '–' antes de la primera fecha
G.posLabel = function (cid) { var c = G.S.clubs[cid], n = G.posOf(cid); return n && G.leagueStarted(c.div) ? n + 'º' : '–'; };
G.posOf = function (cid) { var c = G.S.clubs[cid]; if (!G.S.tables[c.div]) return 0; var t = G.sortedTable(c.div); for (var i = 0; i < t.length; i++) if (t[i].id === cid) return i + 1; return 0; };

/* ---------- Jugar un partido ---------- */
G.sideFor = function (c, isUser) {
  if (!isUser || !c.xi || c.xi.length !== 11) { if (!isUser) G.autoLineup(c); }
  return { club: c, xi: c.xi, bench: c.bench, tactic: c.tactic, fam: c.fam[c.tactic.form] || 30, user: isUser, pk: c.pk, fkt: c.fkt };
};
G.makeMatch = function (fx, live) {
  var S = G.S, h = S.clubs[fx.h], a = S.clubs[fx.a];
  if (h.id === S.user) G.validateLineup(h); else G.autoLineup(h);
  if (a.id === S.user) G.validateLineup(a); else G.autoLineup(a);
  var plan = G.planFor ? G.planFor(fx) : null;
  return new G.Match(G.sideFor(h, h.id === S.user), G.sideFor(a, a.id === S.user), { live: live, ko: fx.ko, agg: fx.comp === 'INT' ? G.aggFor(fx) : null, neutral: fx.neutral, stadium: fx.neutral ? 'Estadio Nacional' : h.stadium, plan: plan });
};
G.applyResult = function (fx, m) {
  var S = G.S;
  fx.done = true; fx.hg = m.score[0]; fx.ag = m.score[1]; fx.pen = m.pen;
  fx.goals = m.ev.filter(function (e) { return e.t === 'goal'; }).map(function (e) { return [e.m, e.s, e.p, e.as]; });
  fx.cards = m.ev.filter(function (e) { return e.t === 'rc' || e.t === 'yc'; }).map(function (e) { return [e.m, e.s, e.p, e.t]; });
  fx.mom = m.mom ? m.mom.id : null;
  fx.stats = { poss: m.poss, sh: [m.st[0].sh, m.st[1].sh], sot: [m.st[0].sot, m.st[1].sot], xg: [+m.st[0].xg.toFixed(2), +m.st[1].xg.toFixed(2)], cor: [m.st[0].cor, m.st[1].cor], fl: [m.st[0].fl, m.st[1].fl] };
  var involved = fx.h === S.user || fx.a === S.user;
  if (involved) fx.rat = [0, 1].map(function (i) { return m.sides[i].on.concat(m.sides[i].gone).map(function (s) { return [s.id, s.rt, s.pos, s.on, s.off]; }); });
  // tabla
  if (fx.comp.charAt(0) === 'L') {
    var div = +fx.comp.charAt(1), T = S.tables[div], th = T[fx.h], ta = T[fx.a];
    th.p++; ta.p++; th.gf += fx.hg; th.ga += fx.ag; ta.gf += fx.ag; ta.ga += fx.hg;
    if (fx.hg > fx.ag) { th.w++; th.pts += 3; ta.l++; th.f.push('G'); ta.f.push('P'); }
    else if (fx.hg < fx.ag) { ta.w++; ta.pts += 3; th.l++; th.f.push('P'); ta.f.push('G'); }
    else { th.d++; ta.d++; th.pts++; ta.pts++; th.f.push('E'); ta.f.push('E'); }
    if (th.f.length > 5) th.f.shift(); if (ta.f.length > 5) ta.f.shift();
  } else if (fx.comp === 'CUP') {
    var w = m.winner === 0 ? fx.h : fx.a, l = m.winner === 0 ? fx.a : fx.h;
    S.cup.alive = S.cup.alive.filter(function (id) { return id !== l; });
    fx.winner = w;
    var prize = [150000, 300000, 600000, 1200000, 3000000][fx.r - 1];
    G.income(S.clubs[w], 'Premios', prize);
  }
  // jugadores
  [0, 1].forEach(function (i) {
    var side = m.sides[i], club = side.club, res = m.winner === i ? 1 : m.winner === -1 ? 0 : -1;
    var all = side.on.concat(side.gone);
    var playedIds = {};
    all.forEach(function (s) {
      var p = S.players[s.id]; playedIds[s.id] = 1;
      var mins = Math.max(0, s.off - s.on);
      p.st.apps += s.sub ? 0 : 1; if (s.sub) p.st.sub++;
      p.st.g += s.g; p.st.as += s.as; p.st.rt += s.rt; p.st.min += mins; p.st.cs += s.cs || 0;
      if (p.loan && p.loanSt) { p.loanSt.apps++; p.loanSt.g += s.g; p.loanSt.as += s.as; p.loanSt.rt += s.rt; }
      p.st.yc += s.yc ? 1 : 0; p.st.rc += s.rc ? 1 : 0;
      if (m.mom === s) p.st.mom++;
      p.form.push(s.rt); if (p.form.length > 6) p.form.shift();
      p.cond = Math.round(s.cond); p.sharp = Math.min(100, p.sharp + mins / 12);
      p.minsW += mins; p.minsSeason += mins;
      p.morale = G.clamp(p.morale + res * 4 + (s.rt - 6.6) * 3, 5, 100);
      if (s.yc && !s.rc) { p.ycAcc = (p.ycAcc || 0) + 1; if (p.ycAcc >= 5) { p.ycAcc = 0; p.sus += 1; G.note(club, p, ' acumuló cinco amarillas y cumplirá una fecha de suspensión.'); } }
      if (s.rc) { var b = s.yc >= 2 ? 1 : G.ri(1, 3); p.sus += b; G.note(club, p, ' fue expulsado y será suspendido por ' + b + ' partido' + (b > 1 ? 's' : '') + '.'); }
      if (s.inj) G.injure(p, club);
    });
    G.squadOf(club).forEach(function (p) {
      if (!playedIds[p.id] && p.sus > 0) p.sus--;
      if (!playedIds[p.id]) p.morale = G.clamp(p.morale + res * 1.5, 5, 100);
    });
    if (club.id !== S.user) G.boardAfterMatch(club, fx, i, m); else G.boardAfterMatch(club, fx, i, m);
    if (!fx.neutral && i === 0) G.gate(club, fx);
  });
  if (fx.comp === 'INT') G.intlResult(fx, m);
  if (fx.comp === 'CUP') {
    var pending = S.fixtures.filter(function (f) { return f.comp === 'CUP' && f.r === fx.r && !f.done; });
    if (!pending.length) {
      if (fx.r < 5) { S.cup.round++; G.cupDraw(); G.cupDrawNews(); }
      else { S.cup.champion = fx.winner; G.news('🏆'.slice(0, 0) + G.S.clubs[fx.winner].n + ' es campeón de la ' + G.CUP_NAME + '.'); }
    }
  }
  return fx;
};
G.cupDrawNews = function () {
  var S = G.S, r = S.cup.round, mine = S.fixtures.filter(function (f) { return f.comp === 'CUP' && f.r === r + 1 && (f.h === S.user || f.a === S.user); })[0];
  if (mine) { var opp = S.clubs[mine.h === S.user ? mine.a : mine.h]; G.msg('Asociación de Fútbol', 'Sorteo de ' + G.CUP_ROUNDS[r] + ' de la ' + G.CUP_NAME, 'Tu rival será <b>' + G.esc(opp.n) + '</b> (' + G.LEAGUES[opp.div].short + '), ' + (mine.h === S.user ? 'de local' : mine.neutral ? 'en cancha neutral' : 'de visitante') + ', el ' + G.fmtDate(mine.day, true) + '.', true); }
};
G.injure = function (p, club) {
  var inj = G.wpick(G.INJURIES, function (x) { return 60 / (x[1] + 5); });
  var mdc = p.club >= 0 ? G.S.clubs[p.club] : null;
  var days = Math.max(1, Math.round(G.ri(inj[1], inj[2]) * (1.25 - G.sv(mdc, 'MD', 'reh') / 40)));
  p.inj = { n: inj[0], d: days };
  if (club && club.id === G.S.user) G.msg('Cuerpo médico', 'Lesión: ' + G.fullname(p), '<b>' + G.esc(G.fullname(p)) + '</b> sufrió: ' + inj[0].toLowerCase() + '. Tiempo estimado de baja: <b>' + G.durTxt(days) + '</b>.', true, { pid: p.id });
};
G.durTxt = function (d) { return d < 7 ? d + ' días' : d < 30 ? Math.round(d / 7) + ' semanas' : Math.round(d / 30) + ' meses'; };
G.note = function (club, p, txt) { if (club.id === G.S.user) G.msg('Asistente', 'Sanción: ' + G.fullname(p), G.esc(G.fullname(p)) + txt, false, { pid: p.id }); };

/* ---------- Finanzas ---------- */
G.income = function (c, cat, v) { c.bal += v; c.fin.inc[cat] = (c.fin.inc[cat] || 0) + v; c.seasonFin.inc += v; G.ledger(c, 'inc', cat, v); };
G.expense = function (c, cat, v) { c.bal -= v; c.fin.exp[cat] = (c.fin.exp[cat] || 0) + v; c.seasonFin.exp += v; G.ledger(c, 'exp', cat, v); };
// registro de movimientos del club del usuario mientras se avanzan varios días seguidos
G.ledger = function (c, k, cat, v) { var L = G.S.ledger; if (L && c.id === G.S.user) L[k][cat] = (L[k][cat] || 0) + v; };
G.ledgerStart = function () { var S = G.S; S.ledger = { inc: {}, exp: {}, d0: S.day, b0: S.clubs[S.user].bal }; };
G.ledgerEnd = function (minDays) {
  var S = G.S, L = S.ledger; delete S.ledger;
  if (!L || S.user < 0 || S.day - L.d0 < minDays) return;
  var c = S.clubs[S.user], sum = function (o) { return Object.keys(o).reduce(function (a, k) { return a + o[k]; }, 0); };
  var ti = sum(L.inc), te = sum(L.exp);
  if (!ti && !te) return;
  var rows = function (o) { var ks = Object.keys(o).filter(function (k) { return o[k]; }).sort(function (a, b) { return o[b] - o[a]; }); return ks.length ? ks.map(function (k) { return '<tr><td>' + G.esc(k) + '</td><td class="num">' + G.money(o[k]) + '</td></tr>'; }).join('') : '<tr><td class="mute">Sin movimientos</td><td></td></tr>'; };
  G.msg('Tesorería', 'Resumen de caja: ' + G.fmtDate(L.d0) + ' al ' + G.fmtDate(S.day), '<p>Movimientos del ' + G.fmtDate(L.d0, true) + ' al ' + G.fmtDate(S.day, true) + ' (' + (S.day - L.d0) + ' días).</p>' +
    '<table class="small"><thead><tr><th>Ingresos</th><th class="num">' + G.money(ti) + '</th></tr></thead><tbody>' + rows(L.inc) + '</tbody></table>' +
    '<table class="small" style="margin-top:8px"><thead><tr><th>Gastos</th><th class="num">' + G.money(te) + '</th></tr></thead><tbody>' + rows(L.exp) + '</tbody></table>' +
    '<p><b>Resultado del período: ' + (ti - te >= 0 ? '+' : '−') + G.money(Math.abs(ti - te)) + '</b>. Caja: ' + G.money(L.b0) + ' → ' + G.money(c.bal) + '.</p><p class="small mute">El detalle de toda la temporada está en Finanzas.</p>', false);
};
G.gate = function (c, fx) {
  var t = G.S.tables[c.div] && G.S.tables[c.div][c.id];
  var formB = t ? t.f.filter(function (x) { return x === 'G'; }).length * 0.02 : 0;
  var priceF = Math.pow(Math.round(3 + c.rep * 0.12) / Math.max(1, c.ticket), 0.6);
  var fill = G.clamp((0.32 + c.rep / 150 + formB + (fx.comp === 'CUP' ? 0.08 * fx.r : fx.comp === 'INT' ? 0.15 + 0.05 * fx.r : 0) + G.rf(-0.05, 0.05)) * priceF, 0.1, 1);
  var att = Math.round(c.cap * fill);
  fx.att = att;
  G.income(c, 'Taquilla', att * c.ticket);
};
G.weeklyFinance = function (c) {
  G.expense(c, 'Sueldos', G.playerBill(c));
  G.expense(c, 'Cuerpo técnico', G.staffBill(c));
  G.expense(c, 'Operación del club', Math.round(c.rep * 300 + 3000));
  G.income(c, 'Comercial', Math.round(c.rep * c.rep * 5));
  G.income(c, 'Televisión', c.div === 1 ? 14000 : 55000);
  if (c.div === 2) G.income(c, 'Liga local', Math.round(G.wageBill(c) * 1.05 + c.rep * 300 + 3000)); // su campeonato no se simula
};

/* ---------- Directiva ---------- */
G.OBJ = [
  ['Ganar el campeonato', 1], ['Terminar entre los 4 primeros', 4], ['Terminar en la mitad de arriba', 8], ['Terminar en la mitad de tabla', 11], ['Evitar el descenso', 13]
];
G.OBJ2 = [['Ascender como campeón', 1], ['Conseguir el ascenso', 3], ['Pelear los puestos de ascenso', 6], ['Terminar en la mitad de tabla', 11], ['Evitar los últimos puestos', 14]];
G.setObjectives = function () {
  [0, 1].forEach(function (div) {
    var cl = G.S.clubs.filter(function (c) { return c.div === div; }).sort(function (a, b) { return G.clubStrength(b) - G.clubStrength(a); });
    cl.forEach(function (c, i) {
      c.pred = i + 1;
      var list = div === 0 ? G.OBJ : G.OBJ2;
      var k = i === 0 ? 0 : i <= 3 ? 1 : i <= 6 ? 2 : i <= 10 ? 3 : 4;
      c.obj = list[k][0]; c.objPos = list[k][1];
    });
  });
};
G.boardAfterMatch = function (c, fx, i, m) {
  var opp = G.S.clubs[i === 0 ? fx.a : fx.h];
  var exp = 0.5 + (G.clubStrength(c) - G.clubStrength(opp)) / 20 + (i === 0 ? 0.06 : -0.06);
  var res = m.winner === i ? 1 : m.winner === -1 ? 0.45 : 0;
  c.conf = G.clamp(c.conf + (res - G.clamp(exp, 0.1, 0.9)) * 6, 0, 100);
};

/* ---------- Bandeja de entrada y noticias ---------- */
G.msg = function (from, subj, body, imp, extra) {
  var S = G.S;
  var m = Object.assign({ id: S.msgId++, day: S.day, from: from, subj: subj, body: body, read: false, imp: !!imp }, extra || {});
  S.inbox.unshift(m);
  if (S.inbox.length > 150) S.inbox.length = 150;
  if (imp) S.stop = true;
  return m;
};
G.news = function (t) { G.S.news.unshift({ day: G.S.day, t: t }); if (G.S.news.length > 60) G.S.news.length = 60; };

/* ---------- Entrenamiento y desarrollo ---------- */
G.FOCUS = {
  'Equilibrado': null, 'Físico': ['acc', 'agi', 'jmp', 'pac', 'sta', 'str'], 'Técnico': ['pas', 'fir', 'tec', 'dri', 'cro', 'lon', 'fk'],
  'Táctico': ['pos', 'dec', 'ant', 'tea', 'cnt', 'vis', 'otb'], 'Ataque': ['fin', 'otb', 'cmp', 'dri', 'cro', 'lon'], 'Defensa': ['tck', 'mar', 'pos', 'hea', 'ant', 'cnt'], 'Descanso': []
};
G.INDIV = { '': 'Según el plan del equipo', 'T': 'Técnica', 'M': 'Mental', 'F': 'Física', 'P': 'Arquero', 'fin': 'Definición', 'pas': 'Pase', 'tck': 'Quite', 'hea': 'Juego aéreo', 'fk': 'Pelota parada' };
G.INTS = ['Suave', 'Normal', 'Intenso'];
G.develop = function (p, c) {
  var tr = c ? c.train : { focus: 'Equilibrado', int: 1 }, rest = tr.focus === 'Descanso';
  var intF = [0.75, 1, 1.25][tr.int], o = G.posRating(p, p.pos) * 5, age = p.age;
  var base = age <= 19 ? 0.16 : age <= 21 ? 0.14 : age <= 23 ? 0.1 : age <= 26 ? 0.05 : age <= 29 ? 0.018 : 0;
  var minF = 0.65 + 0.55 * Math.min(1, p.minsW / 180);
  var persF = 0.55 + p.hid.prof / 40 + p.a.det / 40;
  var facF = c ? 0.8 + c.facil / 50 : 0.7;
  // cuerpo técnico: entrenador de campo (técnica/mental, juveniles) y preparador físico
  var coachF = 0.8 + (G.sv(c, 'ET', 'tec') + G.sv(c, 'ET', 'men')) / 100;
  if (age <= 21) coachF *= 0.88 + G.sv(c, 'ET', 'yth') / 80;
  var physF = 0.75 + G.sv(c, 'PF', 'fis') / 40;
  var gain = rest ? 0 : base * G.clamp((p.pa - o) / 6, 0, 1.6) * intF * minF * persF * facF * coachF;
  var w = G.PW[p.pos], fk = G.FOCUS[tr.focus] || [], ind = p.train;
  if (gain > 0) {
    G.ATTRS.forEach(function (at) {
      var k = at[0], g = at[2];
      if (p.pos !== 'POR' && g === 'P') return;
      var m = (w[k] ? 1 : 0.25) * (fk.indexOf(k) >= 0 ? 1.6 : 1) * (ind === g || ind === k ? 2 : 1) * (g === 'F' ? physF : 1);
      p.a[k] = Math.min(20, p.a[k] + gain / 5 * m * G.rf(0.3, 1.7));
    });
  }
  // declive por edad
  if (age >= 30) {
    var dec = (age - 29) * 0.009 * (1.3 - p.hid.prof / 40) * (1.2 - G.sv(c, 'PF', 'fis') / 50);
    G.PHYS.forEach(function (k) { p.a[k] = Math.max(1, p.a[k] - dec * G.rf(0.4, 1.6)); });
    if (age >= 33) ['tec', 'fir', 'dri'].forEach(function (k) { p.a[k] = Math.max(1, p.a[k] - dec * 0.4); });
    ['dec', 'pos', 'ant', 'cmp'].forEach(function (k) { p.a[k] = Math.min(20, p.a[k] + 0.006); });
  }
  // reconversión de posición
  if (ind && ind.indexOf('pos:') === 0) {
    var np = ind.slice(4);
    p.fam[np] = Math.min(20, (p.fam[np] || 1) + 0.35 * (0.6 + p.a.dec / 25));
    if (p.fam[np] >= 20) { p.train = ''; if (c && c.id === G.S.user) G.msg('Cuerpo técnico', 'Reconversión completada', G.esc(G.fullname(p)) + ' ya domina la posición de ' + G.POS_NAME[np].toLowerCase() + '.', false, { pid: p.id }); }
  }
  p.minsW = 0;
};
G.weeklyClub = function (c) {
  var S = G.S, tr = c.train;
  // familiaridad táctica
  Object.keys(c.fam).forEach(function (f) { if (f !== c.tactic.form) c.fam[f] = Math.max(0, c.fam[f] - 1); });
  c.fam[c.tactic.form] = Math.min(100, (c.fam[c.tactic.form] || 20) + (tr.focus === 'Táctico' ? 9 : 4) * (0.6 + G.sv(c, 'AT', 'tac') / 25));
  var ps = G.squadOf(c);
  if (c.div === 2) { // minutos de su liga local (no simulada)
    ps.slice().sort(function (a, b) { return G.ovr(b) - G.ovr(a); }).slice(0, 14).forEach(function (p) { if (!p.inj) { p.minsW += 90; p.sharp = Math.min(100, p.sharp + 8); } });
  }
  ps.forEach(function (p) {
    G.develop(p, c);
    // riesgo de lesión en entrenamiento
    if (!p.inj && G.rand() < 0.004 * [0.5, 1, 1.8][tr.int] * p.hid.inj / 10 * (1.35 - G.sv(c, 'PF', 'prev') / 30)) G.injure(p, c);
    if (tr.focus === 'Descanso') p.morale = Math.min(100, p.morale + 2);
    p.sharp = Math.max(30, p.sharp - 4);
    // felicidad: minutos vs rol prometido
    if (c.id === S.user && p.contract && !p.inj) {
      var ri = G.ROLES.indexOf(G.roleOf(p)), share = S.weekGames ? p.minsSeason / Math.max(90, S.userMins) : 1;
      var played = S.userMins > 300;
      if (played && ri <= 1 && share < G.ROLE_SHARE[ri] * 0.55) { p.unhappy++; p.morale = Math.max(5, p.morale - 3); }
      else p.unhappy = Math.max(0, p.unhappy - 1);
      if (p.unhappy === 4) G.msg(G.fullname(p), 'Quiero jugar más', 'Míster, me prometieron un rol de <b>' + G.roleOf(p).toLowerCase() + '</b> y casi no estoy jugando. Si esto sigue así voy a pedir el transferible.', true, { pid: p.id });
      if (p.unhappy >= 8 && !p.listed && !p.loan) { p.listed = true; G.msg(G.fullname(p), 'Pido salir del club', G.esc(G.fullname(p)) + ' hizo pública su intención de irse. Quedó en la lista de transferibles.', true, { pid: p.id }); }
    }
    p.morale += (65 - p.morale) * 0.05;
    p.value = G.calcValue(p);
  });
  G.weeklyFinance(c);
};

/* ---------- Avance diario ---------- */
G.dayMatches = function (day) { return G.S.fixtures.filter(function (f) { return f.day === day && !f.done; }); };
G.userMatchToday = function () { var S = G.S; return G.dayMatches(S.day).filter(function (f) { return f.h === S.user || f.a === S.user; })[0]; };
G.simDayMatches = function () {
  var S = G.S;
  G.dayMatches(S.day).forEach(function (fx) {
    if (fx.h === S.user || fx.a === S.user) return;
    var m = G.makeMatch(fx, false).runAll();
    G.applyResult(fx, m);
  });
};
G.endDay = function () {
  var S = G.S;
  G.simDayMatches();
  S.day++;
  if (G.preseasonCheck) G.preseasonCheck();
  var o = G.dateOf(S.day);
  // recuperación diaria
  Object.keys(S.players).forEach(function (id) {
    var p = S.players[id];
    if (p.inj) { p.inj.d--; if (p.inj.d <= 0) { p.inj = null; p.cond = 70; p.retDay = S.day; if (p.club === S.user) G.msg('Cuerpo médico', 'Alta médica: ' + G.fullname(p), G.esc(G.fullname(p)) + ' recibió el alta y vuelve a estar disponible.', false, { pid: p.id }); } return; }
    var c = p.club >= 0 ? S.clubs[p.club] : null, intR = c ? [1.25, 1, 0.82][c.train.int] * (0.86 + G.sv(c, 'PF', 'rec') / 70) : 1;
    p.cond = Math.min(100, p.cond + (3.2 + p.a.sta / 20 * 2.5) * intR);
  });
  if (o.wd === 1) {
    S.userMins = S.fixtures.filter(function (f) { return f.done && (f.h === S.user || f.a === S.user); }).length * 90;
    S.weekGames = true;
    S.clubs.forEach(G.weeklyClub);
    G.weeklyUserReport();
  }
  G.dailyTransfers();
  G.dailyLoans();
  G.dailyScouting();
  G.processNegotiations();
  G.calendarEvents(o);
  if (S.day === S.seasonEnd) G.endSeason();
};
G.weeklyUserReport = function () {
  var c = G.S.clubs[G.S.user];
  if (c.bal < 0 && G.rand() < 0.3) G.msg('Directiva', 'Preocupación por las finanzas', 'El club está en rojo (' + G.money(c.bal) + '). Necesitamos reducir gastos o vender jugadores.', true);
  if (c.conf < 25 && !c.warned) { c.warned = true; G.msg('Directiva', 'Ultimátum de la directiva', 'Los resultados están muy por debajo de lo esperado. Si no hay una mejora inmediata, tu continuidad está en duda.', true); }
  if (c.conf > 35) c.warned = false;
};
G.windowOpen = function () {
  var o = G.dateOf(G.S.day), d = G.S.day;
  return (o.m === 7 || o.m === 8) || o.m === 1 || (d > G.S.seasonEnd - 1 && o.m === 6);
};
G.calendarEvents = function (o) {
  var S = G.S;
  if (o.m === 1 && o.d === 1) G.msg('Asociación de Fútbol', 'Se abre el mercado de invierno', 'El mercado de pases permanece abierto hasta el 31 de enero.', false);
  if (o.m === 2 && o.d === 1) G.msg('Asociación de Fútbol', 'Cierre del mercado', 'Se cerró el mercado de pases de invierno. Solo se pueden fichar agentes libres.', false);
  if (o.m === 1 && o.d === 10) {
    var stE = G.ROLE_KEYS.map(function (r) { return G.staffOf(S.clubs[S.user], r); }).filter(function (s) { return s && s.years <= 1; });
    if (stE.length) G.msg('Secretaría técnica', 'Cuerpo técnico: contratos que vencen', 'Terminan contrato en junio: ' + stE.map(function (s) { return G.esc(s.fn + ' ' + s.ln) + ' (' + G.STAFF_ROLES[s.role].n.toLowerCase() + ')'; }).join(', ') + '. Podés renovarlos desde Cuerpo técnico.', true);
    var exp = G.squadOf(S.clubs[S.user]).filter(function (p) { return p.contract && p.contract.years <= 1 && !p.loan; });
    if (exp.length) G.msg('Secretaría técnica', 'Contratos que vencen en junio', 'Estos jugadores terminan contrato a fin de temporada y se irán libres si no renuevan:<ul>' + exp.map(function (p) { return '<li><a data-p="' + p.id + '">' + G.esc(G.fullname(p)) + '</a> (' + p.age + ' años, MED ' + G.ovr(p) + ')</li>'; }).join('') + '</ul>', true);
  }
  // despido
  var c = S.clubs[S.user], played = S.fixtures.filter(function (f) { return f.done && f.comp.charAt(0) === 'L' && (f.h === S.user || f.a === S.user); }).length;
  if (c.conf < 10 && played >= 8 && !S.sacked) { S.sacked = true; S.stop = true; }
};

/* ---------- Fin de temporada ---------- */
G.endSeason = function () {
  var S = G.S, Y = S.year, rec = { y: Y, champs: [], cup: S.cup.champion, top: [], up: [], down: [] };
  var t0 = G.sortedTable(0), t1 = G.sortedTable(1);
  rec.champs = [t0[0].id, t1[0].id];
  rec.table0 = t0.map(function (r) { return [r.id, r.pts]; });
  // goleadores
  var all = Object.keys(S.players).map(function (k) { return S.players[k]; }).filter(function (p) { return p.club >= 0 && S.clubs[p.club].div === 0; });
  var tg = all.sort(function (a, b) { return b.st.g - a.st.g; })[0];
  if (tg) rec.top = [G.fullname(tg), S.clubs[tg.club].n, tg.st.g];
  // premios
  t0.forEach(function (r, i) { G.income(S.clubs[r.id], 'Premios', Math.round(5e6 * Math.pow(0.84, i))); });
  t1.forEach(function (r, i) { G.income(S.clubs[r.id], 'Premios', Math.round(1.2e6 * Math.pow(0.84, i))); });
  // evaluación del usuario
  var uc = S.clubs[S.user], pos = G.posOf(S.user), div = uc.div;
  var ok = pos <= uc.objPos, great = pos < uc.objPos - 2 || pos === 1;
  uc.conf = G.clamp(uc.conf + (great ? 25 : ok ? 12 : -(pos - uc.objPos) * 5), 0, 100);
  S.manager.hist.push({ y: G.seasonLabel(Y), club: uc.n, div: G.LEAGUES[div].short, pos: pos, obj: uc.obj, cup: S.cup.champion === S.user });
  if (pos === 1) S.manager.trophies.push(G.LEAGUES[div].n + ' ' + G.seasonLabel(Y));
  if (S.cup.champion === S.user) S.manager.trophies.push(G.CUP_NAME + ' ' + G.seasonLabel(Y));
  G.intlQualify(t0);
  // ascensos y descensos
  var down = t0.slice(-3).map(function (r) { return r.id; }), up = t1.slice(0, 3).map(function (r) { return r.id; });
  down.forEach(function (id) { S.clubs[id].div = 1; S.clubs[id].rep = Math.max(25, S.clubs[id].rep - 5); });
  up.forEach(function (id) { S.clubs[id].div = 0; S.clubs[id].rep = Math.min(90, S.clubs[id].rep + 5); });
  rec.up = up; rec.down = down;
  t0.slice(0, 3).forEach(function (r, i) { S.clubs[r.id].rep = Math.min(95, S.clubs[r.id].rep + 3 - i); });
  S.history.unshift(rec);
  var body = '<p>Terminaste en el puesto <b>' + pos + '</b> de la ' + G.LEAGUES[div].n + '. El objetivo era: ' + G.esc(uc.obj) + '.</p><p>' + (great ? 'La directiva está encantada con tu trabajo.' : ok ? 'Se cumplió el objetivo. La directiva confía en vos.' : 'No se cumplió el objetivo. La directiva espera una mejora clara.') + '</p>';
  if (up.indexOf(S.user) >= 0) body += '<p><b>¡Ascendiste a ' + G.LEAGUES[0].n + '!</b></p>';
  if (down.indexOf(S.user) >= 0) body += '<p><b>El equipo descendió.</b></p>';
  G.msg('Directiva', 'Balance de la temporada ' + G.seasonLabel(Y), body, true);
  if (uc.conf < 15) S.sacked = true;
  // vuelven los préstamos y se renueva el cuerpo técnico
  G.returnAllLoans();
  G.staffSeasonEnd();
  // contratos, edad, retiros
  S.clubs.forEach(function (c) {
    G.squadOf(c).forEach(function (p) {
      if (c.id !== S.user && p.contract.years <= 1) {
        var med = G.clubStrength(c);
        if (p.age < 32 && G.ovr(p) >= med - 6 && G.rand() < 0.8) { p.contract.years += G.ri(1, 3); p.contract.wage = Math.max(p.contract.wage, G.calcWage(p, c.rep)); }
      }
    });
  });
  var released = [];
  Object.keys(S.players).forEach(function (k) {
    var p = S.players[k];
    p.hist.push({ y: G.seasonLabel(Y), c: p.club >= 0 ? S.clubs[p.club].ab : '—', apps: p.st.apps + p.st.sub, g: p.st.g, as: p.st.as, rt: p.st.apps + p.st.sub ? +(p.st.rt / (p.st.apps + p.st.sub)).toFixed(2) : 0 });
    if (p.hist.length > 12) p.hist.shift();
    p.age++;
    var ret = p.age >= 38 || (p.age >= 34 && G.rand() < (p.age - 32) * 0.18) || (p.club < 0 && p.age >= 32 && G.rand() < 0.4);
    if (ret) {
      if (p.club === S.user) G.msg(G.fullname(p), 'Anuncio mi retiro', G.esc(G.fullname(p)) + ' anunció que se retira del fútbol profesional a los ' + p.age + ' años. ¡Gracias por todo!', false);
      G.removePlayer(p); return;
    }
    if (p.contract) {
      p.contract.years--;
      if (p.contract.years <= 0) {
        if (p.club === S.user) released.push(G.fullname(p));
        G.releasePlayer(p);
      }
    }
    p.ycAcc = 0; p.sus = 0; p.unhappy = 0;
  });
  if (released.length) G.msg('Secretaría técnica', 'Jugadores que se van libres', 'Terminaron su contrato y dejan el club: ' + released.map(G.esc).join(', ') + '.', true);
  // cantera
  S.clubs.forEach(function (c) { G.youthIntake(c); G.trimSquad(c); G.assignRolesAI(c); });
  // depurar y reponer agentes libres
  var faL = Object.keys(S.players).map(function (k) { return S.players[k]; }).filter(function (p) { return p.club < 0; })
    .sort(function (a, b) { return (G.ovr(b) - b.age) - (G.ovr(a) - a.age); });
  faL.slice(110).forEach(function (p) { if (!S.scouts.some(function (s) { return s.pid === p.id; })) G.removePlayer(p); });
  var fa = Math.min(faL.length, 110);
  for (var i = fa; i < 70; i++) { var np = G.newPlayer(G.pick(G.SQUAD_TEMPLATE), G.ri(38, 64), G.ri(19, 33)); S.players[np.id] = np; }
  // presupuestos para la nueva temporada
  S.clubs.forEach(function (c) {
    c.wBud = Math.max(Math.round(G.wageBill(c) * 1.08 / 100) * 100, Math.round(c.rep * c.rep * 4.5 / 100) * 100);
    c.tBud = Math.max(0, Math.round(c.bal * 0.4 / 10000) * 10000);
    c.fin = { inc: {}, exp: {} };
  });
  S.year++;
  S.day = G.dayNum(S.year, 7, 1) - 1; // salta al 30 de junio
  G.setupSeason();
  var nc = S.clubs[S.user];
  G.msg('Directiva', 'Objetivos para la temporada ' + G.seasonLabel(S.year), 'Para esta temporada en la ' + G.LEAGUES[nc.div].n + ' la directiva espera: <b>' + G.esc(nc.obj) + '</b>.<br>Presupuesto de fichajes: <b>' + G.money(nc.tBud) + '</b>. Masa salarial: <b>' + G.money(nc.wBud) + '/sem</b>.', true);
  if (G.preseasonMsg) G.preseasonMsg();
};
G.assignRolesAI = function (c) { if (c.id !== G.S.user) G.assignRoles(c); };
G.removePlayer = function (p) {
  if (p.loan) G.endLoan(p, true);
  if (p.club >= 0) { var c = G.S.clubs[p.club]; c.squad = c.squad.filter(function (x) { return x !== p.id; }); }
  delete G.S.players[p.id]; delete G.S.know[p.id];
};
G.releasePlayer = function (p) {
  if (p.loan) G.endLoan(p, true);
  if (p.club >= 0) { var c = G.S.clubs[p.club]; c.squad = c.squad.filter(function (x) { return x !== p.id; }); if (c.xi) c.xi = c.xi.filter(function (s) { return s.id !== p.id; }); if (c.bench) c.bench = c.bench.filter(function (x) { return x !== p.id; }); }
  p.club = -1; p.contract = null; p.listed = false;
};
G.youthIntake = function (c) {
  var S = G.S, ciY = G.sv(c, 'CI', 'yth'), ciC = G.sv(c, 'CI', 'cap');
  var n = G.ri(2, 4) + (ciC >= 12 ? 1 : 0) + (ciC >= 16 ? 1 : 0), list = [];
  for (var i = 0; i < n; i++) {
    var p = G.newPlayer(G.pick(G.SQUAD_TEMPLATE), G.clamp(22 + c.youth * 1.3 + (ciY - 10) * 0.6 + G.gauss() * 5, 20, 58), G.ri(16, 17), G.rand() < 0.85 ? (c.nat || 'ARG') : null);
    p.pa = G.clamp(G.ovr(p) + G.ri(10, 22) + Math.round(c.youth * 0.9) + Math.round((ciY - 10) * 0.7) + (G.rand() < 0.03 + ciC / 400 ? 12 : 0), 30, 95);
    S.players[p.id] = p;
    G.signPlayer(p, c, 300 + c.rep * 6, 3, 'Promesa');
    list.push(p);
  }
  if (c.id === S.user) G.msg('Coordinador de inferiores', 'Llegan los juveniles de la cantera', 'Subieron ' + n + ' juveniles al plantel:<ul>' + list.map(function (p) { return '<li><a data-p="' + p.id + '">' + G.esc(G.fullname(p)) + '</a>, ' + G.POS_NAME[p.pos].toLowerCase() + ', ' + p.age + ' años</li>'; }).join('') + '</ul>Revisalos y decidí si se quedan.', true);
};
G.trimSquad = function (c) {
  if (c.id === G.S.user) return;
  var ps = G.squadOf(c).sort(function (a, b) { return (G.ovr(a) - a.age * 0.3) - (G.ovr(b) - b.age * 0.3); });
  while (ps.length > 28) { G.releasePlayer(ps.shift()); }
  // completar el plantel hasta 24 con jugadores del nivel del club (mercado local)
  var guard = 0;
  while (G.squadOf(c).length < 24 && guard++ < 12) {
    var sq = G.squadOf(c), worst = null, wr = 99;
    G.POS.forEach(function (pos) {
      var need = G.SQUAD_TEMPLATE.filter(function (x) { return x === pos; }).length;
      var r = sq.filter(function (p) { return p.pos === pos; }).length / need;
      if (r < wr) { wr = r; worst = pos; }
    });
    var p = G.newPlayer(worst, G.clamp(38 + c.rep * 0.42 + G.gauss() * 4 - 2, 30, 88), G.ri(20, 29));
    G.S.players[p.id] = p; G.signPlayer(p, c, G.calcWage(p, c.rep), G.ri(1, 3), 'Rotación');
  }
};
