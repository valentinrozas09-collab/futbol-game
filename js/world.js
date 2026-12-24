/* Mundo: calendario, alineaciones de la IA, resultados, tablas, desarrollo, finanzas, directiva y fin de temporada */

/* ---------- Alineación automática ---------- */
G.available = function (p) { return p && !p.inj && !(p.sus > 0); };
G.autoLineup = function (c, keepForm) {
  var form = G.formOf(c), ps = G.squadOf(c).filter(G.available);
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
/* once alternativo: juegan los que no son titulares; un titular solo entra si no queda otro para ese puesto.
   Los titulares van al banco. */
G.altLineup = function (c) {
  G.autoLineup(c);
  var main = {}; c.xi.forEach(function (s) { main[s.id] = 1; });
  var form = G.formOf(c), ps = G.squadOf(c).filter(G.available), pairs = [];
  form.forEach(function (sl, si) {
    ps.forEach(function (p) {
      var o = G.ovrAt(p, sl[0]) * (p.cond < 80 ? 0.75 + p.cond / 320 : 1);
      if ((sl[0] === 'POR') !== (p.pos === 'POR')) o -= 2000; // arquero solo al arco
      if (main[p.id]) o -= 1000;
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
  var rest = ps.filter(function (p) { return !usedP[p.id]; }).sort(function (a, b) { return (main[b.id] ? 1 : 0) - (main[a.id] ? 1 : 0) || G.ovr(b) - G.ovr(a); });
  var bench = [], gk = rest.filter(function (p) { return p.pos === 'POR'; })[0];
  if (gk) bench.push(gk.id);
  rest.forEach(function (p) { if (bench.length < 9 && bench.indexOf(p.id) < 0) bench.push(p.id); });
  c.xi = xi.filter(Boolean); c.bench = bench;
  G.autoRoles(c);
};
/* Ofertas de trabajo: clubes de las categorías simuladas (Primera, Nacional, B Metro, Federal A) de un nivel parecido
   al del club que dejás. Al despedido lo buscan sobre todo clubes en crisis y algo más chicos; al que renuncia, de su nivel. */
G.jobOffers = function (old, resign, n) {
  var S = G.S, sim = function (c) { return c.div === 0 || c.div === 1 || c.div === 3 || c.div === 4; };
  var pres = G.mgrPrest ? G.mgrPrest() - 30 : 0; // prestigio del DT (carrera): 30 es el de un DT que recién empieza
  var tgt = old.rep + (resign ? 0 : -3) + pres * 0.15;
  var pool = S.clubs.filter(function (c) { return sim(c) && c.id !== old.id && c.id !== S.user && c.rep <= tgt + 6 && (!resign || c.rep >= old.rep - 25); });
  if (pool.length < 3) pool = S.clubs.filter(function (c) { return sim(c) && c.id !== old.id; }).sort(function (a, b) { return Math.abs(a.rep - tgt) - Math.abs(b.rep - tgt); }).slice(0, 8);
  var fit = function (c) { return G.styleFits && G.styleFits(c) ? 4 : 0; }; // los que juegan como vos te prefieren
  return pool.sort(function (a, b) { return (a.conf * 0.5 + Math.abs(a.rep - tgt) * 2 - fit(a)) - (b.conf * 0.5 + Math.abs(b.rep - tgt) * 2 - fit(b)); }).slice(0, n || (resign ? 4 : 3));
};
G.setCaptain = function (c, id) {
  var S = G.S, old = G.clubCaptain(c), np = S.players[id];
  c.capt = id; c.captain = id;
  if (!old || old.id === id) return;
  if (np) np.morale = G.clamp(np.morale + 6, 5, 100);
  if (old.a.ldr >= 13 || old.age >= 30) {
    old.morale = G.clamp(old.morale - 12, 5, 100); old.unhappy = (old.unhappy || 0) + 2;
    if (c.id === S.user) G.msg(G.fullname(old), 'Me sacaste la cinta', 'Míster, me enteré de que ya no soy el capitán. No lo comparto: el vestuario me respeta. Lo voy a aceptar, pero no me gustó.', true, { pid: old.id });
  }
};
G.clubCaptain = function (c) {
  var S = G.S, p = c.capt != null ? S.players[c.capt] : null;
  if (!p || p.club !== c.id) {
    var sq = G.squadOf(c); if (!sq.length) return null;
    p = sq.slice().sort(function (a, b) { return (b.a.ldr + b.age / 3) - (a.a.ldr + a.age / 3); })[0];
    c.capt = p.id;
  }
  return p;
};
/* Efecto del capitán en cancha: su liderazgo ordena al equipo (más aún cuando va perdiendo); otros referentes suman un poco */
G.leadF = function (ldr, losing) { return 1 + (ldr - 10) * 0.0025 + (losing ? (ldr - 10) * 0.002 : 0); };
G.autoRoles = function (c) {
  var on = (c.xi || []).map(function (s) { return G.S.players[s.id]; }).filter(Boolean);
  if (!on.length) return;
  var inXI = function (id) { return on.some(function (p) { return p.id === id; }); };
  // capitán del club (elegido por el DT): lleva la cinta cuando juega; si no, la lleva el de más liderazgo en cancha
  var cap = G.clubCaptain(c);
  if (cap && inXI(cap.id)) c.captain = cap.id;
  else if (c.vice != null && inXI(c.vice)) c.captain = c.vice; // sin el capitán, la cinta es del segundo capitán
  else if (!inXI(c.captain)) c.captain = on.slice().sort(function (a, b) { return (b.a.ldr + b.age / 3) - (a.a.ldr + a.age / 3); })[0].id;
  if (!inXI(c.pk)) c.pk = on.slice().sort(function (a, b) { return (b.a.fin + b.a.cmp) - (a.a.fin + a.a.cmp); })[0].id;
  if (!inXI(c.fkt)) c.fkt = on.slice().sort(function (a, b) { return b.a.fk - a.a.fk; })[0].id;
};
/* valida la alineación del usuario antes de un partido */
G.validateLineup = function (c) {
  var issues = [], form = G.formOf(c);
  // opción del usuario: el asistente arma el mejor once en cada partido, como en los clubes de la máquina
  // (una vez por día de partido: si el usuario retoca el once en la previa, se respeta)
  if (c.id === G.S.user && G.S.autoXI) { if (c.xiDay !== G.S.day || !c.xi || c.xi.length !== 11) { G.autoLineup(c); c.xiDay = G.S.day; } else return G.validateLineupBasic(c); return []; }
  return G.validateLineupBasic(c);
};
G.validateLineupBasic = function (c) {
  var issues = [], form = G.formOf(c);
  if (!c.xi || c.xi.length !== 11) { G.autoLineup(c); return ['Se completó la alineación automáticamente.']; }
  // titulares que se recuperaron: vuelven al puesto que ocupaban antes del reemplazo automático
  c.xi.forEach(function (s) {
    if (s.orig == null) return;
    var o = G.S.players[s.orig];
    if (!o || o.club !== c.id) { delete s.orig; return; }
    if (!G.available(o) || c.xi.some(function (x) { return x !== s && x.id === o.id; })) return;
    var sub = G.S.players[s.id];
    issues.push(G.pname(o) + ' ya está disponible y vuelve al equipo titular' + (sub ? ' (sale ' + G.pname(sub) + ')' : '') + '.');
    if (sub && c.bench.indexOf(sub.id) < 0) c.bench.unshift(sub.id);
    c.bench = c.bench.filter(function (b) { return b !== o.id; });
    s.id = o.id; delete s.orig;
  });
  var used = {};
  c.xi.forEach(function (s, i) {
    var p = G.S.players[s.id];
    if (!p || p.club !== c.id || !G.available(p) || used[s.id]) {
      var cands = G.squadOf(c).filter(function (q) { return G.available(q) && !used[q.id] && !c.xi.some(function (x) { return x.id === q.id; }); })
        .sort(function (a, b) { return G.ovrAt(b, s.pos) - G.ovrAt(a, s.pos); });
      if (cands[0]) { issues.push((p ? G.pname(p) : 'Un jugador') + ' no está disponible: entra ' + G.pname(cands[0]) + (p && p.club === c.id ? ' (vuelve cuando se recupere)' : '') + '.'); if (s.orig == null && p && p.club === c.id) s.orig = p.id; s.id = cands[0].id; c.bench = c.bench.filter(function (b) { return b !== s.id; }); }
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

/* La temporada, el fixture, las tablas y los playoffs están en liga.js */

/* ---------- Jugar un partido ---------- */
// familiaridad del equipo con su planteo: con dos dibujos (sin y con pelota) cuenta el promedio de los dos
G.hasDual = function (t) { return !!(t.formOff && t.formOff !== t.form && G.FORMS[t.formOff]); };
G.famOf = function (c, t) { t = t || c.tactic; var f = c.fam[t.form] || 30; return G.hasDual(t) ? (f + (c.fam[t.formOff] || 20)) / 2 : f; };
G.sideFor = function (c, isUser) {
  if (!isUser || !c.xi || c.xi.length !== 11) { if (!isUser) G.autoLineup(c); }
  return { club: c, xi: c.xi, bench: c.bench, tactic: c.tactic, fam: G.famOf(c), user: isUser, pk: c.pk, fkt: c.fkt, cap: c.captain, prep: G.prepOf(c) };
};
/* ---------- Estilo de los clubes de la máquina ----------
   Cada club tiene un estilo propio (según su peso en la categoría y su historia) y lo adapta a cada rival:
   el grande sale a buscar, el chico se cierra. Así ningún planteo del usuario sirve contra todos. */
G.clubStyle = function (c) {
  if (c.style && G.PRESETS[c.style]) return c.style;
  var S = G.S, same = S.clubs.filter(function (x) { return x.div === c.div; }).sort(function (a, b) { return b.rep - a.rep; });
  var q = same.length > 1 ? same.indexOf(c) / (same.length - 1) : 0.5, hsh = (c.id * 7919 + 13) % 6;
  var pool = q < 0.3 ? ['Posesión', 'Presión alta', 'Posesión', 'Por las bandas', 'Presión alta', 'Equilibrado']
    : q < 0.7 ? ['Equilibrado', 'Por las bandas', 'Juego directo', 'Presión alta', 'Contragolpe', 'Posesión']
    : ['Contragolpe', 'Bloque bajo', 'Juego directo', 'Contragolpe', 'Equilibrado', 'Bloque bajo'];
  c.style = pool[hsh];
  return c.style;
};
G.aiTactic = function (c, opp, home) {
  var t = Object.assign({}, G.PRESETS[G.clubStyle(c)], { form: c.tactic.form });
  if (!opp) return t;
  var d = G.clubStrength(c) - G.clubStrength(opp) + (home ? 1.5 : -1.5);
  if (d <= -7) { t.ment = Math.min(t.ment, 1); t.line = 0; t.press = 0; if (t.pass === 0) t.pass = 1; t.counter = 1; }
  else if (d <= -3.5) { t.ment = Math.max(0, t.ment - 1); if (t.line === 2) t.line = 1; }
  else if (d >= 7) { t.ment = Math.min(4, t.ment + 1); t.counter = 0; if (t.line === 0) t.line = 1; }
  else if (d >= 3.5 && t.ment < 3) t.ment++;
  return t;
};
G.fxKey = function (fx) { return G.S.year + '_' + fx.id + '_' + fx.h + '_' + fx.a; };
G.makeMatch = function (fx, live) {
  var S = G.S, h = S.clubs[fx.h], a = S.clubs[fx.a];
  if (h.id === S.user) G.validateLineup(h); else G.autoLineup(h);
  if (a.id === S.user) G.validateLineup(a); else G.autoLineup(a);
  var plan = G.planFor ? G.planFor(fx) : null;
  // amistoso con los suplentes: el usuario arma un once alternativo solo para este partido
  var uc = fx.comp === 'AMI' && fx.alt ? (h.id === S.user ? h : a.id === S.user ? a : null) : null, keep = uc ? G.altLineup(uc) : null;
  var sh = G.sideFor(h, h.id === S.user), sa = G.sideFor(a, a.id === S.user);
  if (keep) { uc.xi = keep.xi; uc.bench = keep.bench; uc.captain = keep.captain; uc.pk = keep.pk; uc.fkt = keep.fkt; }
  if (!sh.user) sh.tactic = G.aiTactic(h, a, !fx.neutral);
  if (!sa.user) sa.tactic = G.aiTactic(a, h, false);
  var mt = new G.Match(sh, sa, { live: live, ko: fx.ko, noET: fx.noET, agg: fx.leg === 2 ? G.aggFor(fx) : null, neutral: fx.neutral, crowd: h.id === S.user && G.crowdF ? G.crowdF(h) : 1, stadium: fx.venue || (fx.neutral ? 'Estadio Nacional' : h.stadium), plan: plan });
  // charla previa del usuario: vale para este partido
  var tk = S.talk;
  if (tk && tk.k === G.fxKey(fx)) { var ui = sh.user ? 0 : sa.user ? 1 : -1; if (ui >= 0) mt.setTalk(ui, tk.d); }
  if (G.derbyMatch) G.derbyMatch(fx, mt); // clásico: nervios y decisión de la semana
  if (G.ascMatch) G.ascMatch(fx, mt); // Ascenso: viaje del visitante y estado de la cancha
  return mt;
};
G.applyResult = function (fx, m) {
  var S = G.S;
  fx.done = true; fx.hg = m.score[0]; fx.ag = m.score[1]; fx.pen = m.pen;
  [S.clubs[fx.h], S.clubs[fx.a]].forEach(function (c) { c.ready = {}; c.prepBonus = 0; }); // la preparación se usa en este partido
  fx.goals = m.ev.filter(function (e) { return e.t === 'goal'; }).map(function (e) { return [e.m, e.s, e.p, e.as]; });
  fx.cards = m.ev.filter(function (e) { return e.t === 'rc' || e.t === 'yc'; }).map(function (e) { return [e.m, e.s, e.p, e.t]; });
  fx.mom = m.mom ? m.mom.id : null;
  fx.stats = { poss: m.poss, sh: [m.st[0].sh, m.st[1].sh], sot: [m.st[0].sot, m.st[1].sot], xg: [+m.st[0].xg.toFixed(2), +m.st[1].xg.toFixed(2)], cor: [m.st[0].cor, m.st[1].cor], fl: [m.st[0].fl, m.st[1].fl] };
  var involved = fx.h === S.user || fx.a === S.user;
  if (involved && fx.comp !== 'AMI' && G.mgrTrack) G.mgrTrack(m.sides[fx.h === S.user ? 0 : 1].tac); // estilo del DT
  if (involved && fx.comp !== 'AMI' && G.studyRecord) G.studyRecord(fx, m); // lo que los rivales aprenden de vos
  if (involved) fx.rat = [0, 1].map(function (i) { return m.sides[i].on.concat(m.sides[i].gone).map(function (s) { return [s.id, s.rt, s.pos, s.on, s.off]; }); });
  if (fx.comp === 'AMI') { // amistoso: suma ritmo y minutos de rodaje, sin estadísticas, tarjetas ni efecto en la directiva
    [0, 1].forEach(function (i) {
      var res = m.winner === i ? 1 : m.winner === -1 ? 0 : -1;
      m.sides[i].on.concat(m.sides[i].gone).forEach(function (s) {
        var p = S.players[s.id], mins = Math.max(0, s.off - s.on);
        p.cond = Math.round(s.cond); p.sharp = Math.min(100, p.sharp + mins / 7); p.minsW += mins;
        p.morale = G.clamp(p.morale + res + (s.rt - 6.6), 5, 100);
        if (s.inj) G.injure(p, m.sides[i].club);
      });
    });
    return fx;
  }
  // tabla
  if (G.tripCost) G.tripCost(fx); // el visitante del Ascenso paga el viaje
  if (G.isLeague(fx.comp)) G.leagueResult(fx, m);
  else if (fx.comp === 'CUP') {
    var w = m.winner === 0 ? fx.h : fx.a, l = m.winner === 0 ? fx.a : fx.h;
    S.cup.alive = S.cup.alive.filter(function (id) { return id !== l; });
    fx.winner = w;
    var prize = [100000, 150000, 300000, 600000, 1200000, 3000000][fx.r - 1];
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
    if (club.id === S.user && G.mlogRecord) G.mlogRecord(club, fx, all); // historial partido a partido de cada jugador
    if (club.id !== S.user) G.boardAfterMatch(club, fx, i, m); else G.boardAfterMatch(club, fx, i, m);
    if (!fx.neutral && i === 0) G.gate(club, fx);
  });
  if (G.isConm(fx.comp)) G.conmResult(fx, m);
  if (G.isNat && G.isNat(fx.comp)) G.natResult(fx, m);
  if (fx.comp === 'CUP') {
    var pending = S.fixtures.filter(function (f) { return f.comp === 'CUP' && f.r === fx.r && !f.done; });
    if (!pending.length) {
      if (fx.r < G.CUP_ROUNDS.length) { S.cup.round++; G.cupDraw(); G.cupDrawNews(); }
      else { S.cup.champion = fx.winner; G.news('🏆'.slice(0, 0) + G.S.clubs[fx.winner].n + ' es campeón de la ' + G.CUP_NAME + '.'); }
    }
  }
  if (G.fansAfterMatch) G.fansAfterMatch(fx, m);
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
  var t = G.rowOf(c.id);
  var formB = t ? t.f.filter(function (x) { return x === 'G'; }).length * 0.02 : 0;
  var priceF = Math.pow(Math.round(3 + c.rep * 0.12) / Math.max(1, c.ticket), 0.6);
  var fill = G.clamp((0.32 + c.rep / 150 + formB + (fx.comp === 'CUP' ? 0.08 * fx.r : G.isConm(fx.comp) ? (fx.comp === 'LIB' ? 0.15 : 0.08) + (fx.stage ? 0.1 : 0) : 0) + G.rf(-0.05, 0.05)) * priceF, 0.1, 1);
  if (c.id === G.S.user && G.fansGateF) fill = G.clamp(fill * G.fansGateF(c), 0.1, 1); // humor de la hinchada
  var att = Math.round(c.cap * fill);
  fx.att = att;
  G.income(c, 'Taquilla', att * c.ticket);
};
G.weeklyFinance = function (c) {
  G.expense(c, 'Sueldos', G.playerBill(c));
  G.expense(c, 'Cuerpo técnico', G.staffBill(c));
  G.expense(c, 'Operación del club', Math.round(c.rep * 300 + 3000));
  G.income(c, 'Comercial', Math.round(c.rep * c.rep * 5));
  G.income(c, 'Televisión', c.div === 0 || c.div === 2 ? 55000 : c.div === 1 ? 14000 : c.div <= 4 ? 4000 : 1500);
  if (c.div === 3 || c.div === 4) G.income(c, 'Aportes y sponsors', Math.round(G.wageBill(c) * (c.div === 4 ? 0.72 : 0.55) + 2000)); // el Ascenso vive de aportes de AFA y de su gente
  if (c.div === 2 || c.div >= 5) G.income(c, 'Liga local', Math.round(G.wageBill(c) * 1.05 + c.rep * 300 + 3000)); // su campeonato no se simula
};

/* ---------- Directiva ---------- */
// Primera: se mide por el puesto en la tabla anual (30 clubes). Nacional: por el puesto en la zona (18 clubes).
G.OBJ = [
  ['Pelear arriba en la tabla anual (entre los 3 primeros)', 3], ['Terminar entre los 5 primeros de la tabla anual', 5], ['Terminar en la mitad de arriba de la tabla anual', 12], ['Terminar en la mitad de la tabla anual', 18], ['Evitar el descenso', 28]
];
G.OBJ2 = [['Ganar la zona y ascender', 1], ['Terminar entre los 4 primeros de la zona', 4], ['Clasificar al Reducido', 8], ['Terminar en la mitad de la zona', 12], ['Evitar el descenso', 16]];
G.setObjectives = function () {
  var S = G.S, groups = [S.clubs.filter(function (c) { return c.div === 0; })];
  ['A', 'B'].forEach(function (z) { groups.push(S.clubs.filter(function (c) { return c.div === 1 && c.zone === z; })); });
  groups.push(S.clubs.filter(function (c) { return c.div === 3; })); // Primera B Metropolitana
  ['A', 'B', 'C', 'D'].forEach(function (z) { groups.push(S.clubs.filter(function (c) { return c.div === 4 && c.zone === z; })); }); // Federal A
  // primera temporada: el orden sale de la jerarquía fija de cada club, así cada partida nueva arranca con los mismos objetivos
  var first = !S.history.length, base = function (c) { return G.CLUB_META[c.id] ? G.CLUB_META[c.id][2] : c.rep; };
  groups.forEach(function (g, gi) {
    g.sort(function (a, b) { return first ? base(b) - base(a) || a.id - b.id : G.clubStrength(b) - G.clubStrength(a); }).forEach(function (c, i) {
      c.pred = i + 1;
      var k = gi === 0 ? (i === 0 ? 0 : i <= 4 ? 1 : i <= 11 ? 2 : i <= 17 ? 3 : 4) : gi === 3 ? (i === 0 ? 0 : i <= 3 ? 1 : i <= 8 ? 2 : i <= 14 ? 3 : 4) : gi > 3 ? (i === 0 ? 0 : i <= 3 ? 1 : i <= 5 ? 2 : i <= 7 ? 3 : 4) : (i === 0 ? 0 : i <= 3 ? 1 : i <= 7 ? 2 : i <= 11 ? 3 : 4);
      var st = first && G.CLUB_START[c.n];
      if (st && st.obj != null) k = st.obj;
      var list = gi === 0 ? G.OBJ : gi === 3 ? G.OBJ3 : gi > 3 ? G.OBJ4 : G.OBJ2;
      c.obj = list[k][0]; c.objPos = list[k][1];
    });
  });
};
// puesto con el que se evalúa el objetivo: tabla anual en Primera, zona en la Nacional
G.OBJ3 = [['Salir campeón y ascender', 1], ['Terminar entre los 4 primeros', 4], ['Clasificar al Reducido', 9], ['Terminar en la mitad de la tabla', 14], ['Evitar el descenso', 20]]; // Primera B (22)
G.OBJ4 = [['Ganar la zona', 1], ['Clasificar a la etapa campeonato', 4], ['Terminar entre los 6 primeros de la zona', 6], ['Terminar entre los 8 primeros de la zona', 8], ['No terminar último en la zona', 9]]; // Federal A (1ª etapa)
G.objPosOf = function (cid) { var c = G.S.clubs[cid]; return c.div === 0 ? G.posIn('AN', cid) : c.div === 4 && G.S.tables['FA_' + c.zone] ? G.posIn('FA_' + c.zone, cid) : G.posOf(cid); };
G.boardAfterMatch = function (c, fx, i, m) {
  var opp = G.S.clubs[i === 0 ? fx.a : fx.h];
  var exp = 0.5 + (G.clubStrength(c) - G.clubStrength(opp)) / 20 + (i === 0 ? 0.06 : -0.06);
  var res = m.winner === i ? 1 : m.winner === -1 ? 0.45 : 0;
  // resultado que de verdad se espera (con empates): medido sobre 6.000 partidos simulados,
  // un favorito con exp 0,9 promedia 0,73 y uno con 0,1 promedia 0,24. Así cumplir lo esperado no resta.
  var want = 0.485 + (G.clamp(exp, 0.1, 0.9) - 0.5) * 0.61;
  c.conf = G.clamp(c.conf + (res - want) * 6, 0, 100);
};
// ¿el equipo cumple hoy el objetivo de la directiva? (con al menos 5 partidos de liga jugados)
G.leagueGames = function (cid) { return G.S.fixtures.filter(function (f) { return f.done && G.isLeague(f.comp) && (f.h === cid || f.a === cid); }).length; };
G.meetsObj = function (c) { return G.leagueGames(c.id) >= 5 && G.objPosOf(c.id) <= c.objPos; };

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
  var tr = c ? c.train : { int: 1 }, daysF = G.trainDaysF(c), rest = daysF <= 0;
  var intF = [0.75, 1, 1.25][tr.int], o = G.posRating(p, p.pos) * 5, age = p.age;
  var base = age <= 19 ? 0.16 : age <= 21 ? 0.14 : age <= 23 ? 0.1 : age <= 26 ? 0.05 : age <= 29 ? 0.018 : 0;
  var minF = 0.65 + 0.55 * Math.min(1, p.minsW / 180);
  var persF = 0.55 + p.hid.prof / 40 + p.a.det / 40;
  var facF = c ? 0.8 + c.facil / 50 : 0.7;
  // cuerpo técnico: entrenador de campo (técnica/mental, juveniles) y preparador físico
  var coachF = 0.8 + (G.sv(c, 'ET', 'tec') + G.sv(c, 'ET', 'men')) / 100;
  if (age <= 21) coachF *= 0.88 + G.sv(c, 'ET', 'yth') / 80;
  if (G.gkCoachF) coachF *= G.gkCoachF(c, p); // entrenador de arqueros
  var physF = 0.75 + G.sv(c, 'PF', 'fis') / 40;
  var gain = rest ? 0 : base * G.clamp((p.pa - o) / 6, 0, 1.6) * intF * minF * persF * facF * coachF * daysF * (p.job ? (G.jobDevOf ? G.jobDevOf(p) : G.jobDevF) : 1);
  var w = G.PW[p.pos], ind = p.train;
  if (gain > 0) {
    G.ATTRS.forEach(function (at) {
      var k = at[0], g = at[2];
      if (p.pos !== 'POR' && g === 'P') return;
      var m = (w[k] ? 1 : 0.25) * G.trainMult(c, p, k, g) * (g === 'F' ? physF : 1);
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
  Object.keys(c.fam).forEach(function (f) { if (f !== c.tactic.form && f !== c.tactic.formOff) c.fam[f] = Math.max(0, c.fam[f] - 1); });
  // cuanto más aprendido está el sistema, menos se gana por semana; y se olvida de a poco (más si cambia mucho el once)
  var xiNow = (c.xi || []).map(function (s) { return s.id; }), xiOld = c.xiPrev || xiNow, chg = xiNow.filter(function (id) { return xiOld.indexOf(id) < 0; }).length;
  c.xiPrev = xiNow;
  // con dos dibujos (sin y con pelota) el trabajo táctico se reparte: cada uno avanza algo más de la mitad
  var dual = G.hasDual(c.tactic), share = dual ? 0.6 : 1;
  (dual ? [c.tactic.form, c.tactic.formOff] : [c.tactic.form]).forEach(function (fm) {
    var f0 = c.fam[fm] || 20, gain = Math.min(10, 2 + ((c.wk && c.wk._fam) || 0)) * (0.6 + G.sv(c, 'AT', 'tac') / 25) * Math.max(0, 1 - f0 / 110) * share;
    c.fam[fm] = G.clamp(f0 + gain - 0.8 - 0.6 * Math.max(0, chg - 2), 0, 100);
  });
  var ps = G.squadOf(c);
  // vestuario: un capitán con liderazgo sube el ánimo de base del plantel; uno enojado lo baja
  var cap = G.clubCaptain(c), moodT = 65 + (cap ? (cap.a.ldr - 10) * 0.8 - (cap.unhappy >= 4 ? 7 : 0) : 0);
  if (c.id === S.user && cap && cap.unhappy === 4) G.msg('Asistente', 'El capitán está molesto', G.esc(G.fullname(cap)) + ' está disconforme y se nota en el vestuario: el ánimo de todo el plantel viene bajando. Conviene hablar con él (Agenda) o pensar en otro capitán.', true, { pid: cap.id });
  if (c.div === 2 || c.div >= 5) { // minutos de su liga local (no simulada)
    ps.slice().sort(function (a, b) { return G.ovr(b) - G.ovr(a); }).slice(0, 14).forEach(function (p) { if (!p.inj) { p.minsW += 90; p.sharp = Math.min(100, p.sharp + 8); } });
  }
  ps.forEach(function (p) {
    G.develop(p, c);
    // el riesgo de lesión en los entrenamientos se calcula día por día según la sesión (entreno.js)
    p.sharp = Math.max(30, p.sharp - 4);
    // felicidad: minutos vs rol prometido
    if (c.id === S.user && p.contract && !p.inj) {
      var ri = G.ROLES.indexOf(G.roleOf(p)), share = S.weekGames ? p.minsSeason / Math.max(90, S.userMins) : 1;
      var played = S.userMins > 300;
      if (p.prom) { /* tiene una promesa de minutos en curso: espera */ }
      else if (played && ri <= 1 && share < G.ROLE_SHARE[ri] * 0.55) { p.unhappy++; p.morale = Math.max(5, p.morale - 3); }
      else if (!(played && G.vestMinutes && G.vestMinutes(c, p, ri, share))) p.unhappy = Math.max(0, p.unhappy - 1);
      if (p.unhappy === 4 && ri <= 1 && !p.prom && !(p.compDay > S.day - 35) && (p.compDay = S.day)) G.msg(G.fullname(p), 'Quiero jugar más', 'Míster, me prometieron un rol de <b>' + G.roleOf(p).toLowerCase() + '</b> y casi no estoy jugando. Si esto sigue así voy a pedir el transferible.', true, { pid: p.id, act: 'vest', vk: 'min', opts: [['Prometerle minutos', 'promise'], ['Que se gane el lugar', 'earn'], ['Ofrecerle un préstamo', 'loan']] });
      if (p.unhappy >= 8 && !p.listed && !p.loan && cap && cap.id !== p.id && cap.a.ldr >= 14 && !p.capMed) {
        // el capitán media una vez por temporada antes de que el conflicto se haga público
        p.capMed = 1; p.unhappy = 5;
        G.msg(G.fullname(cap), 'Hablé con ' + G.fullname(p), 'Míster, como capitán hablé con <b>' + G.esc(G.fullname(p)) + '</b>. Está caliente por los minutos, pero lo calmé por ahora. Si no juega más, no lo voy a poder frenar.', false, { pid: p.id });
      }
      if (p.unhappy >= 8 && !p.listed && !p.loan) { p.listed = true; G.msg(G.fullname(p), 'Pido salir del club', G.esc(G.fullname(p)) + ' hizo pública su intención de irse. Quedó en la lista de transferibles.', true, { pid: p.id }); }
    }
    p.morale += (moodT - p.morale) * 0.05;
    p.value = G.calcValue(p);
  });
  if (c.id === S.user && G.reserveWeek && !(S.preseason && !S.preseason.done)) { G.reserveWeek(c); G.competitionWeek(c); }
  if (c.id === S.user && G.vestWeek) G.vestWeek(c);
  if (c.id === S.user && G.careerWeek) G.careerWeek(c);
  c.wkLast = (c.wk && c.wk._days) || 0; // días entrenados la semana pasada (los usan los juveniles de inferiores)
  c.wk = {}; // las sesiones de la semana ya se aplicaron al desarrollo
  G.weeklyFinance(c);
};

/* ---------- Avance diario ---------- */
G.dayMatches = function (day) {
  var S = G.S;
  return S.fixtures.filter(function (f) {
    if (f.day !== day || f.done) return false;
    // protección: un partido sin uno de los dos clubes se anula en vez de trabar el juego
    if (!S.clubs[f.h] || !S.clubs[f.a]) { f.done = true; f.cancel = true; if (window.console) console.warn('Partido anulado (club inexistente)', f); return false; }
    return true;
  });
};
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
  // sesión de entrenamiento del día de cada club (la del usuario según su planificación)
  S.clubs.forEach(function (c) { G.dailyTraining(c, S.day); });
  S.day++;
  if (G.preseasonCheck) G.preseasonCheck();
  var o = G.dateOf(S.day);
  // recuperación diaria
  Object.keys(S.players).forEach(function (id) {
    var p = S.players[id];
    if (p.inj) { p.inj.d--; if (p.inj.d <= 0) { p.inj = null; p.cond = 70; p.retDay = S.day; if (p.club === S.user) G.msg('Cuerpo médico', 'Alta médica: ' + G.fullname(p), G.esc(G.fullname(p)) + ' recibió el alta y vuelve a estar disponible.', false, { pid: p.id }); } return; }
    var c = p.club >= 0 ? S.clubs[p.club] : null, intR = c ? [1.25, 1, 0.82][c.train.int] * (0.86 + G.sv(c, 'PF', 'rec') / 70) : 1;
    p.cond = Math.min(100, p.cond + (3.2 + p.a.sta / 20 * 2.5) * intR * (p.job ? (G.jobRecOf ? G.jobRecOf(p) : G.jobRecF) : 1)); // el que también trabaja se recupera peor
  });
  if (o.wd === 1) {
    S.userMins = S.fixtures.filter(function (f) { return f.done && f.comp !== 'AMI' && (f.h === S.user || f.a === S.user); }).length * 90;
    S.weekGames = true;
    if (G.jobSync) G.jobSync(); // Ascenso: quiénes también trabajan
    S.clubs.forEach(G.weeklyClub);
    if (G.weeklyAcad && S.user >= 0) G.weeklyAcad(S.clubs[S.user]); // juveniles de inferiores
    G.weeklyUserReport();
    if (G.preseasonWeek) G.preseasonWeek();
  }
  G.dailyTransfers();
  G.dailyLoans();
  G.dailyScouting();
  if (G.dailyYouthScouting) G.dailyYouthScouting();
  G.processNegotiations();
  G.calendarEvents(o);
  if (G.derbyWeek && S.user >= 0) G.derbyWeek();
  if (G.dirDaily && S.user >= 0) G.dirDaily(o); // elecciones y promesas de la directiva
  if (G.euroDaily && S.user >= 0) G.euroDaily(); // ofertas de Europa por los juveniles
  if (S.user >= 0) (G.DAILY || []).forEach(function (f) { f(o); }); // módulos diarios
  if (S.day === S.seasonEnd) G.endSeason();
};
G.weeklyUserReport = function () {
  var c = G.S.clubs[G.S.user];
  if (c.bal < 0 && G.rand() < 0.3) G.msg('Directiva', 'Preocupación por las finanzas', 'El club está en rojo (' + G.money(c.bal) + '). Necesitamos reducir gastos o vender jugadores.', true);
  // la tabla también pesa: cada semana la confianza se mueve según la distancia al puesto objetivo
  if (G.leagueGames(c.id) >= 5) c.conf = G.clamp(c.conf + G.clamp((c.objPos - G.objPosOf(c.id)) * 0.1, -0.6, 0.6), 0, 100);
  if (c.conf < 25 && !c.warned && !G.meetsObj(c)) { c.warned = true; G.msg('Directiva', 'Ultimátum de la directiva', 'Los resultados están muy por debajo de lo esperado. Si no hay una mejora inmediata, tu continuidad está en duda.', true); }
  if (c.conf > 35) c.warned = false;
  if (G.fansWeek) G.fansWeek(c);
  if (G.arrearsWeek) G.arrearsWeek(c); // sueldos atrasados
  if (G.euroWeek) G.euroWeek(c); // el que se quedó con las ganas de irse
  (G.WEEKLY || []).forEach(function (f) { f(c); }); // módulos semanales (cuerpo técnico, vestuario, físico...)
};
// libro de pases: enero-febrero y julio
G.windowOpenOn = function (day) { var m = G.dateOf(day).m; return m === 1 || m === 2 || m === 7; };
G.windowOpen = function () { return G.windowOpenOn(G.S.day); };
G.calendarEvents = function (o) {
  var S = G.S;
  if (o.m === 1 && o.d === 1) G.msg('Asociación de Fútbol', 'Se abre el mercado de pases', 'El mercado de pases de verano permanece abierto hasta fin de febrero.', false);
  if (o.m === 3 && o.d === 1) G.msg('Asociación de Fútbol', 'Cierre del mercado', 'Se cerró el mercado de pases de verano. Solo se pueden fichar agentes libres hasta julio.', false);
  if (o.m === 7 && o.d === 1) G.msg('Asociación de Fútbol', 'Se abre el mercado de invierno', 'El mercado de pases de mitad de año permanece abierto hasta el 31 de julio.', false);
  if (o.m === 8 && o.d === 1) G.msg('Asociación de Fútbol', 'Cierre del mercado', 'Se cerró el mercado de pases de invierno. Solo se pueden fichar agentes libres.', false);
  if (o.m === 7 && o.d === 10) {
    var stE = G.ROLE_KEYS.map(function (r) { return G.staffOf(S.clubs[S.user], r); }).filter(function (s) { return s && s.years <= 1; });
    if (stE.length) G.msg('Secretaría técnica', 'Cuerpo técnico: contratos que vencen', 'Terminan contrato en diciembre: ' + stE.map(function (s) { return G.esc(s.fn + ' ' + s.ln) + ' (' + G.STAFF_ROLES[s.role].n.toLowerCase() + ')'; }).join(', ') + '. Podés renovarlos desde Cuerpo técnico.', true);
    var exp = G.squadOf(S.clubs[S.user]).filter(function (p) { return p.contract && p.contract.years <= 1 && !p.loan; });
    if (exp.length) G.msg('Secretaría técnica', 'Contratos que vencen en diciembre', 'Estos jugadores terminan contrato a fin de año y se irán libres si no renuevan:<ul>' + exp.map(function (p) { return '<li><a data-p="' + p.id + '">' + G.esc(G.fullname(p)) + '</a> (' + p.age + ' años, MED ' + G.ovr(p) + ')</li>'; }).join('') + '</ul>', true);
  }
  // despido
  var c = S.clubs[S.user], played = S.fixtures.filter(function (f) { return f.done && G.isLeague(f.comp) && (f.h === S.user || f.a === S.user); }).length;
  if (c.conf < 10 && played >= 8 && !S.sacked && !G.meetsObj(c)) { S.sacked = true; S.stop = true; } // nadie es despedido mientras cumple el objetivo
};

/* ---------- Fin de temporada ---------- */
G.endSeason = function () {
  var S = G.S, Y = S.year, rec = { y: Y, fmt: G.FMT, champs: [S.champs.AP, S.champs.CL, S.champs.PN, S.champs.RED], cup: S.cup.champion, top: [], up: [], down: [] };
  var an = G.sortedTable('AN');
  rec.table0 = an.map(function (r) { return [r.id, r.pts]; });
  // goleador de Primera
  var all = Object.keys(S.players).map(function (k) { return S.players[k]; }).filter(function (p) { return p.club >= 0 && S.clubs[p.club].div === 0; });
  var tg = all.sort(function (a, b) { return b.st.g - a.st.g; })[0];
  if (tg) rec.top = [G.fullname(tg), S.clubs[tg.club].n, tg.st.g];
  // premios por la tabla anual y por la zona de la Nacional
  an.forEach(function (r, i) { G.income(S.clubs[r.id], 'Premios', Math.round(3e6 * Math.pow(0.88, i))); });
  if (S.tables.BM) G.sortedTable('BM').forEach(function (r, i) { G.income(S.clubs[r.id], 'Premios', Math.round(0.25e6 * Math.pow(0.88, i))); });
  ['PN_A', 'PN_B'].forEach(function (k) { G.sortedTable(k).forEach(function (r, i) { G.income(S.clubs[r.id], 'Premios', Math.round(0.8e6 * Math.pow(0.86, i))); }); });
  // evaluación del usuario
  var uc = S.clubs[S.user], div = uc.div, pos = G.objPosOf(S.user);
  var ok = pos <= uc.objPos, great = pos < uc.objPos - 2 || pos === 1 || S.champs.AP === S.user || S.champs.CL === S.user || (div === 1 && (S.champs.PN === S.user || S.champs.RED === S.user)) || (S.asc && [S.asc.bmChamp, S.asc.bmRed, S.asc.faChamp, S.asc.faRev].indexOf(S.user) >= 0);
  uc.conf = G.clamp(uc.conf + (great ? 25 : ok ? 12 : -Math.min(6, pos - uc.objPos) * 5), 0, 100);
  var where = div === 0 ? 'tabla anual' : div === 3 ? 'tabla' : 'Zona ' + uc.zone;
  S.manager.hist.push({ y: G.seasonLabel(Y), club: uc.n, div: G.LEAGUES[div].short, pos: pos, where: where, obj: uc.obj, cup: S.cup.champion === S.user, ok: ok, great: !!great });
  if (S.cup.champion === S.user) S.manager.trophies.push(G.CUP_NAME + ' ' + G.seasonLabel(Y));
  // ascensos y descensos (las copas internacionales se reparten entre los que mantienen la categoría)
  var mv = G.seasonMoves(), wasDiv = div, wasZone = uc.zone;
  rec.lib = S.conm && S.conm.LIB.champion; rec.sud = S.conm && S.conm.SUD.champion;
  G.conmQualify(an, mv);
  rec.down = mv.downLPF; rec.up = mv.upPN; rec.downPN = mv.downPN; rec.upAsc = mv.upAsc; rec.asc = S.asc ? [S.asc.bmChamp, S.asc.bmRed, S.asc.faChamp, S.asc.faRev] : null; rec.downAsc = (mv.bmDown || []).concat(mv.faDown || []); rec.relWhy = mv.rel;
  G.applyMoves(mv);
  [S.champs.AP, S.champs.CL].forEach(function (id) { if (id != null) S.clubs[id].rep = Math.min(95, S.clubs[id].rep + 1); });
  S.history.unshift(rec);
  if (G.natSeasonEnd) G.natSeasonEnd(an); // títulos del año al historial y clasificados a las Supercopas
  if (G.acadSeasonEnd) G.acadSeasonEnd(); // inferiores: cumplen años y los de 19 suben al plantel
  var body = '<p>Terminaste en el puesto <b>' + pos + '</b> de la ' + (wasDiv === 0 ? 'tabla anual de la ' + G.LEAGUES[0].n : wasDiv === 1 ? G.LEAGUES[1].n + ' (Zona ' + wasZone + ')' : wasDiv === 4 ? G.LEAGUES[4].n + ' (Zona ' + wasZone + ', 1ª etapa)' : G.LEAGUES[wasDiv].n) + '. El objetivo era: ' + G.esc(uc.obj) + '.</p><p>' + (great ? 'La directiva está encantada con tu trabajo.' : ok ? 'Se cumplió el objetivo. La directiva confía en vos.' : 'No se cumplió el objetivo. La directiva espera una mejora clara.') + '</p>';
  if (mv.upPN.indexOf(S.user) >= 0) body += '<p><b>¡Ascendiste a ' + G.LEAGUES[0].n + '!</b></p>';
  if (mv.downLPF.indexOf(S.user) >= 0) body += '<p><b>El equipo descendió a la ' + G.LEAGUES[1].n + '</b> (' + (mv.rel.anual === S.user ? 'último de la tabla anual' : 'peor promedio') + ').</p>';
  if (mv.downPN.indexOf(S.user) >= 0) body += '<p><b>El equipo descendió a la ' + G.LEAGUES[uc.div].n + '.</b> Seguís siendo el entrenador: el objetivo es volver cuanto antes.</p>';
  if (mv.upAsc.indexOf(S.user) >= 0) body += '<p><b>¡Ascendiste a la ' + G.LEAGUES[1].n + '!</b></p>';
  if ((mv.bmDown || []).concat(mv.faDown || []).indexOf(S.user) >= 0) { body += '<p><b>El equipo descendió a la ' + G.LEAGUES[uc.div].n + '.</b> Esa categoría no se simula: vas a tener que elegir un nuevo club.</p>'; S.sackAsc = true; S.sacked = true; }
  body += '<p class="small">Descienden de Primera: ' + mv.downLPF.map(function (id) { return G.esc(S.clubs[id].n); }).join(' y ') + '. Ascienden: ' + mv.upPN.map(function (id) { return G.esc(S.clubs[id].n); }).join(' y ') + '. Llegan a la Nacional desde el Ascenso: ' + mv.upAsc.map(function (id) { return G.esc(S.clubs[id].n); }).join(', ') + '.</p>';
  G.msg('Directiva', 'Balance de la temporada ' + G.seasonLabel(Y), body, true);
  if (uc.conf < 15 && !ok) S.sacked = true; // nunca se despide al que cumplió el objetivo
  if (G.careerSeasonEnd) G.careerSeasonEnd(Y, ok); // contrato del DT
  // vuelven los préstamos y se renueva el cuerpo técnico
  G.returnAllLoans();
  G.staffSeasonEnd();
  (G.SEASON_END || []).forEach(function (f) { f(); }); // módulos de fin de temporada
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
    var ret = p.retFix != null ? p.retFix : p.age >= 38 || (p.age >= 34 && G.rand() < (p.age - 32) * 0.18) || (p.club < 0 && p.age >= 32 && G.rand() < 0.4);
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
    p.ycAcc = 0; p.sus = 0; p.unhappy = 0; p.capMed = 0; delete p.prom; p.indis = 0; delete p.retFix; delete p.noRenew;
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
  S.day = G.dayNum(S.year, 1, 2) - 1; // receso de fin de año: la nueva temporada arranca el 2 de enero
  G.setupSeason();
  var nc = S.clubs[S.user];
  G.msg('Directiva', 'Objetivos para la temporada ' + G.seasonLabel(S.year), 'Para esta temporada en la ' + G.LEAGUES[nc.div].n + ' la directiva espera: <b>' + G.esc(nc.obj) + '</b>.<br>Presupuesto de fichajes: <b>' + G.money(nc.tBud) + '</b>. Masa salarial: <b>' + G.money(nc.wBud) + '/sem</b>.', true);
  if (G.preseasonMsg) G.preseasonMsg();
};
G.assignRolesAI = function (c) { if (c.id !== G.S.user) G.assignRoles(c); };
G.removePlayer = function (p) {
  if (p.loan) G.endLoan(p, true);
  if (p.club >= 0) { var c = G.S.clubs[p.club]; c.squad = c.squad.filter(function (x) { return x !== p.id; }); if (c.xi) c.xi = c.xi.filter(function (s) { return s.id !== p.id; }); if (c.bench) c.bench = c.bench.filter(function (x) { return x !== p.id; }); } // el que se retira sale también del once y del banco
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
