/* Mercado de pases: ofertas, negociación de contratos, IA compradora, ojeadores */

/* ---------- Conocimiento (ojeo) ---------- */
G.knowOf = function (p) {
  var S = G.S;
  if (p.club === S.user || (p.loan && p.loan.from === S.user)) return 100;
  if (S.know[p.id] != null) return S.know[p.id];
  var jca = G.sv(S.clubs[S.user], 'OJ', 'jca');
  if (p.club >= 0 && S.clubs[p.club].div === S.clubs[S.user].div) return Math.min(80, 42 + jca);
  return Math.min(60, 14 + jca);
};
G.attrShown = function (p, k) {
  var kn = G.knowOf(p), v = Math.round(p.a[k]);
  if (kn >= 100) return { t: String(v), v: v };
  var w = Math.round((100 - kn) / 14);
  var lo = G.clamp(v - w + ((p.id * 7 + k.charCodeAt(0)) % (w + 1)), 1, 20), hi = G.clamp(lo + w, 1, 20);
  return { t: lo === hi ? String(lo) : lo + '-' + hi, v: (lo + hi) / 2 };
};
G.ovrShown = function (p) {
  var kn = G.knowOf(p), o = G.ovr(p);
  if (kn >= 100) return String(o);
  var w = Math.round((100 - kn) / 9), lo = o - Math.floor(w / 2) - ((p.id % 3) - 1);
  return lo + '-' + (lo + w);
};
G.potShown = function (p) {
  var kn = G.knowOf(p);
  if (kn < 70) return null;
  var stars = function (x) { return G.clamp(Math.round((x - 35) / 12 * 2) / 2, 0.5, 5); };
  var jpp = G.sv(G.S.clubs[G.S.user], 'OJ', 'jpp');
  if (kn >= 100 && (jpp >= 12 || p.club === G.S.user)) return [stars(p.pa), stars(p.pa)];
  if (kn >= 100) { var off = jpp >= 8 ? 0 : (p.id % 2 ? 0.5 : -0.5); var s0 = G.clamp(stars(p.pa) + off, 0.5, 5); return [Math.max(0.5, s0 - 0.5), Math.min(5, s0 + 0.5)]; }
  return [Math.max(0.5, stars(p.pa) - 0.5), Math.min(5, stars(p.pa) + 0.5)];
};
G.SCOUT_COST = 6000;
G.maxScouts = function () { var r = G.sv(G.S.clubs[G.S.user], 'OJ', 'red'); return 2 + (r >= 10 ? 1 : 0) + (r >= 15 ? 1 : 0); };
G.startScout = function (pid) {
  var S = G.S, c = S.clubs[S.user], p = S.players[pid];
  if ((G.scoutsBusy ? G.scoutsBusy() : S.scouts.length) >= G.maxScouts()) return 'Tus ' + G.maxScouts() + ' ojeadores ya están ocupados. Un jefe de ojeadores con más contactos permite más seguimientos.';
  if (S.scouts.some(function (s) { return s.pid === pid; })) return 'Ya hay un ojeador siguiendo a este jugador.';
  if (c.bal < G.SCOUT_COST) return 'No hay fondos para el viaje del ojeador.';
  G.expense(c, 'Ojeo', G.SCOUT_COST);
  var days = Math.max(2, Math.round((p.club >= 0 && S.clubs[p.club].div === c.div ? 5 : 9) * (1.3 - G.sv(c, 'OJ', 'red') / 35)));
  S.scouts.push({ pid: pid, d: days, tot: days });
  return null;
};
G.dailyScouting = function () {
  var S = G.S;
  S.scouts = S.scouts.filter(function (s) {
    var p = S.players[s.pid];
    if (!p) return false;
    s.d--;
    S.know[s.pid] = Math.min(100, Math.max(G.knowOf(p), 25) + Math.round(75 / s.tot));
    if (s.d > 0) return true;
    S.know[s.pid] = 100;
    var o = G.ovr(p), mine = G.squadOf(S.clubs[S.user]).filter(function (q) { return q.pos === p.pos; }).map(G.ovr).sort(function (a, b) { return b - a; })[0] || 0;
    var verdict = o >= mine + 4 ? 'Sería titular indiscutido en nuestro equipo. <b>Recomiendo ficharlo.</b>' : o >= mine - 2 ? 'Pelearía el puesto con nuestros titulares.' : p.pa >= mine + 6 && p.age <= 21 ? 'Hoy no está para el primer equipo, pero tiene <b>muchísimo potencial</b>.' : 'No mejora lo que ya tenemos.';
    var pot = G.potShown(p);
    G.msg('Ojeador', 'Informe: ' + G.fullname(p), '<p><b>' + G.esc(G.fullname(p)) + '</b> (' + p.age + ' años, ' + G.POS_NAME[p.pos].toLowerCase() + ', ' + (p.club >= 0 ? G.esc(S.clubs[p.club].n) : 'libre') + ').</p><p>Valoración actual: <b>' + o + '</b>. Potencial estimado: <b>' + pot[0] + ' de 5 estrellas</b>. Valor de mercado: ' + G.money(p.value) + '.</p><p>Puntos fuertes: ' + G.strengths(p).join(', ') + '. Puntos débiles: ' + G.weaknesses(p).join(', ') + '.</p><p>' + verdict + '</p>', true, { pid: p.id });
    return false;
  });
};
G.strengths = function (p) { return Object.keys(G.PW[p.pos]).sort(function (a, b) { return p.a[b] - p.a[a]; }).slice(0, 3).map(function (k) { return G.ATTR_NAME[k].toLowerCase(); }); };
G.weaknesses = function (p) { return Object.keys(G.PW[p.pos]).sort(function (a, b) { return p.a[a] - p.a[b]; }).slice(0, 2).map(function (k) { return G.ATTR_NAME[k].toLowerCase(); }); };

/* ---------- Precio de venta que pide un club ---------- */
G.askingPrice = function (p) {
  var S = G.S, c = S.clubs[p.club];
  var rank = G.squadOf(c).sort(function (a, b) { return G.ovr(b) - G.ovr(a); }).indexOf(p);
  var imp = rank < 3 ? 0.7 : rank < 11 ? 0.35 : rank < 16 ? 0.1 : -0.1;
  var f = 1 + imp;
  if (p.listed) f *= 0.8;
  if (p.contract && p.contract.years <= 1) f *= 0.75;
  if (G.windowLate()) f *= 1.1;
  return Math.round(p.value * f / 10000) * 10000;
};
G.windowLate = function () { var o = G.dateOf(G.S.day); return (o.m === 2 && o.d > 20) || (o.m === 7 && o.d > 22); };

/* ---------- Ofertas del usuario ---------- */
G.makeBid = function (pid, fee) {
  var S = G.S, c = S.clubs[S.user], p = S.players[pid];
  if (!G.windowOpen()) return 'El mercado de pases está cerrado. Solo podés fichar agentes libres.';
  if (fee > c.tBud) return 'La oferta supera tu presupuesto de fichajes (' + G.money(c.tBud) + ').';
  if (p.loan) return 'Está cedido: su club no lo puede vender hasta que vuelva del préstamo.';
  if (S.neg.some(function (n) { return n.pid === pid; })) return 'Ya hay una negociación en curso por este jugador.';
  S.neg.push({ t: 'bid', pid: pid, fee: fee, due: S.day + G.ri(1, 3), club: p.club });
  return null;
};
G.processNegotiations = function () {
  var S = G.S;
  S.neg = S.neg.filter(function (n) {
    if (n.due > S.day) return true;
    var p = S.players[n.pid];
    if (!p || p.club !== n.club) return false;
    if (n.t === 'loan') { G.loanAnswer(n); return false; }
    if (n.t === 'bid') {
      var ask = G.askingPrice(p) * (G.ddNegF ? G.ddNegF(S.clubs[S.user]) : 1), cl = S.clubs[p.club]; // el director deportivo negocia
      var bigger = cl.rep > S.clubs[S.user].rep + 10 && G.squadOf(cl).sort(function (a, b) { return G.ovr(b) - G.ovr(a); }).indexOf(p) < 5;
      if (n.fee >= ask && !(bigger && n.fee < ask * 1.3)) {
        S.pending.push({ pid: p.id, fee: n.fee, until: S.day + 7 });
        G.msg(cl.n, 'Oferta aceptada por ' + G.fullname(p), G.esc(cl.n) + ' aceptó tu oferta de <b>' + G.money(n.fee) + '</b> por ' + G.esc(G.fullname(p)) + '. Tenés 7 días para acordar el contrato con el jugador.', true, { pid: p.id, act: 'negotiate' });
      } else if (n.fee >= ask * 0.7) {
        var counter = bigger ? Math.round(ask * 1.3 / 10000) * 10000 : ask;
        G.msg(cl.n, 'Contraoferta por ' + G.fullname(p), G.esc(cl.n) + ' rechazó tu oferta de ' + G.money(n.fee) + ', pero lo vendería por <b>' + G.money(counter) + '</b>.', true, { pid: p.id, act: 'rebid', fee: counter });
      } else {
        G.msg(cl.n, 'Oferta rechazada por ' + G.fullname(p), G.esc(cl.n) + ' rechazó tu oferta de ' + G.money(n.fee) + ' por ' + G.esc(G.fullname(p)) + '. Consideran que está muy lejos de su valor.', true, { pid: p.id });
      }
    }
    return false;
  });
  S.pending = S.pending.filter(function (x) { return x.until >= S.day; });
};

/* ---------- Negociación de contrato con el jugador ---------- */
G.demand = function (p, club, role) {
  var S = G.S;
  var base = G.calcWage(p, club.rep);
  var fromRep = p.club >= 0 ? S.clubs[p.club].rep : 40;
  var drop = Math.max(0, fromRep - club.rep);
  var ri = G.ROLES.indexOf(role), exp = G.expectedRole(p, club);
  var roleF = ri > exp ? 1 + (ri - exp) * 0.18 : 1 - (exp - ri) * 0.04;
  var w = base * (1 + drop / 60) * (0.85 + p.hid.amb / 60) * roleF;
  if (p.club === club.id) w = Math.max(w, p.contract.wage * 1.05);
  var mag = Math.pow(10, Math.floor(Math.log10(Math.max(w, 100))) - 1);
  return Math.round(w / mag) * mag;
};
G.expectedRole = function (p, club) {
  var mine = G.squadOf(club).filter(function (q) { return q.id !== p.id; }).map(G.ovr).sort(function (a, b) { return b - a; });
  var o = G.ovr(p), rank = mine.filter(function (x) { return x > o; }).length;
  if (p.age <= 19 && rank > 12) return 4;
  return rank < 2 ? 0 : rank < 11 ? 1 : rank < 17 ? 2 : 3;
};
G.interest = function (p, club) {
  var S = G.S, fromRep = p.club >= 0 ? S.clubs[p.club].rep : 30;
  if (p.club === club.id) return true;
  return !(club.rep < fromRep - 18 && p.hid.amb > 12 && p.age < 30);
};
/* propuesta: {wage, years, role}. Devuelve {ok, msg} */
G.offerContract = function (pid, offer, ctx) {
  var S = G.S, c = S.clubs[S.user], p = S.players[pid];
  ctx.rounds = (ctx.rounds || 0) + 1;
  if (!G.interest(p, c)) return { ok: false, end: true, msg: G.fullname(p) + ' no tiene interés en jugar en ' + c.n + '. Apunta a un club de mayor nivel.' };
  var need = G.demand(p, c, offer.role);
  var yrsPref = p.age >= 31 ? 3 : p.age <= 23 ? 4 : 3;
  need *= 1 + Math.max(0, offer.years - yrsPref) * 0.04 - (p.age >= 31 ? Math.max(0, offer.years - 1) * 0.04 : 0);
  var wb = G.wageBill(c) - (p.club === c.id ? p.contract.wage : 0) + offer.wage;
  if (wb > c.wBud) return { ok: false, msg: 'La directiva no aprueba el contrato: superaría la masa salarial (' + G.money(c.wBud) + '/sem). Liberá sueldos o ajustá el presupuesto en Finanzas.' };
  if (offer.wage >= need * 0.97) return { ok: true, msg: '¡Acuerdo! ' + G.fullname(p) + ' acepta las condiciones.' };
  if (ctx.rounds >= 3) return { ok: false, end: true, msg: 'Las negociaciones se rompieron. ' + G.fullname(p) + ' no quiere seguir hablando.' };
  var ask = Math.round(need * (1 + (3 - ctx.rounds) * 0.03) / 100) * 100;
  return { ok: false, msg: 'Su representante pide <b>' + G.money(ask) + '/sem</b> con ese rol. Quedan ' + (3 - ctx.rounds) + ' intentos.', ask: ask };
};
G.completeTransfer = function (pid, fee, offer) {
  var S = G.S, c = S.clubs[S.user], p = S.players[pid];
  var from = p.club >= 0 ? S.clubs[p.club] : null;
  if (from && from.id !== c.id) {
    G.expense(c, 'Fichajes', fee); c.tBud -= fee;
    G.income(from, 'Ventas', fee); from.tBud += Math.round(fee * 0.5);
    from.squad = from.squad.filter(function (x) { return x !== pid; });
    if (from.xi) from.xi = from.xi.filter(function (s) { return s.id !== pid; });
    if (from.bench) from.bench = from.bench.filter(function (x) { return x !== pid; });
    G.news(c.n + ' ficha a ' + G.fullname(p) + ' (' + from.n + ') por ' + G.money(fee) + '.');
  } else if (!from) {
    var bonus = offer.wage * 4; G.expense(c, 'Primas de fichaje', bonus);
    G.news(c.n + ' incorpora al agente libre ' + G.fullname(p) + '.');
  }
  G.signPlayer(p, c, offer.wage, offer.years, offer.role);
  p.morale = 80; S.know[pid] = 100; p.unhappy = 0;
  S.pending = S.pending.filter(function (x) { return x.pid !== pid; });
};

/* ---------- Ventas del usuario: ofertas de la IA ---------- */
G.respondOffer = function (msgId, action) {
  var S = G.S, m = S.inbox.filter(function (x) { return x.id === msgId; })[0];
  if (!m || m.done) return 'Esta oferta ya no está vigente.';
  var p = S.players[m.pid], buyer = S.clubs[m.buyer], uc = S.clubs[S.user];
  if (!p || p.club !== S.user) { m.done = true; return 'El jugador ya no pertenece al club.'; }
  if (action === 'reject') { m.done = true; m.result = 'Rechazaste la oferta.'; p.morale = Math.max(5, p.morale - (p.hid.amb > 13 && buyer.rep > uc.rep ? 12 : 0)); return null; }
  var fee = m.fee;
  if (action === 'counter') {
    var cf = Math.round(m.fee * 1.25 / 10000) * 10000;
    if (G.rand() < 0.5 && buyer.tBud >= cf) fee = cf;
    else { m.done = true; m.result = buyer.n + ' no aceptó tu contraoferta de ' + G.money(cf) + ' y se retiró.'; return null; }
  }
  if (!G.windowOpen()) { m.done = true; return 'El mercado ya cerró.'; }
  G.sellPlayer(p, buyer, fee);
  m.done = true; m.result = 'Vendiste a ' + G.fullname(p) + ' por ' + G.money(fee) + '.';
  return null;
};
G.sellPlayer = function (p, buyer, fee) {
  var S = G.S, seller = S.clubs[p.club];
  G.income(seller, 'Ventas', fee); seller.tBud += Math.round(fee * (seller.id === S.user ? 0.6 : 0.5));
  G.expense(buyer, 'Fichajes', fee); buyer.tBud -= fee;
  G.releasePlayer(p);
  G.signPlayer(p, buyer, Math.max(G.calcWage(p, buyer.rep), 500), G.ri(2, 4), G.ROLES[G.expectedRole(p, buyer)]);
  G.news(buyer.n + ' compra a ' + G.fullname(p) + ' a ' + seller.n + ' por ' + G.money(fee) + '.');
};

/* ---------- IA compradora ---------- */
G.dailyTransfers = function () {
  var S = G.S;
  if (!G.windowOpen()) return;
  S.clubs.forEach(function (c) {
    if (c.id === S.user || G.rand() > 0.03) return;
    var sq = G.squadOf(c);
    if (sq.length >= 30) return;
    var str = G.clubStrength(c);
    // buscar la posición más débil
    var weakest = null, wv = 99;
    Object.keys(G.PW).forEach(function (pos) {
      var best = sq.filter(function (p) { return p.pos === pos; }).map(G.ovr).sort(function (a, b) { return b - a; })[0] || 0;
      var v = best - str + G.rf(-3, 3);
      if (v < wv) { wv = v; weakest = pos; }
    });
    var bestNow = sq.filter(function (p) { return p.pos === weakest; }).map(G.ovr).sort(function (a, b) { return b - a; })[0] || 30;
    var cands = Object.keys(S.players).map(function (k) { return S.players[k]; }).filter(function (p) {
      return !p.loan && !p.leaveDay && p.pos === weakest && p.club !== c.id && p.age <= 31 && G.ovr(p) >= bestNow + 2 && G.ovr(p) <= str + 10 && (p.club < 0 || S.clubs[p.club].rep <= c.rep + 8);
    });
    if (!cands.length) return;
    var p = G.idtPick ? G.idtPick(c, cands) : G.pick(cands); // busca jugadores que encajen con la identidad del club
    if (p.club < 0) {
      if (G.wageBill(c) + G.calcWage(p, c.rep) > c.wBud * 1.05) return;
      G.signPlayer(p, c, G.calcWage(p, c.rep), G.ri(1, 3), G.ROLES[G.expectedRole(p, c)]);
      G.news(c.n + ' incorpora al agente libre ' + G.fullname(p) + '.');
      return;
    }
    var fee = Math.round(p.value * G.rf(0.9, 1.25) / 10000) * 10000;
    if (fee > c.tBud) return;
    if (p.club === S.user) {
      if (S.inbox.some(function (m) { return m.pid === p.id && m.act === 'aioffer' && !m.done; })) return;
      G.msg(c.n, 'Oferta por ' + G.fullname(p), G.esc(c.n) + ' ofrece <b>' + G.money(fee) + '</b> por ' + G.esc(G.fullname(p)) + ' (valor de mercado ' + G.money(p.value) + ').', true, { pid: p.id, act: 'aioffer', fee: fee, buyer: c.id });
      return;
    }
    if (fee >= G.askingPrice(p) * 0.95) G.sellPlayer(p, c, fee);
  });
  // ofertas por jugadores transferibles del usuario
  G.squadOf(S.clubs[S.user]).forEach(function (p) {
    if (!p.listed || p.loan || G.rand() > 0.04) return;
    var buyers = S.clubs.filter(function (c) { return c.id !== S.user && c.tBud > p.value * 0.6 && Math.abs(G.clubStrength(c) - G.ovr(p)) < 9; });
    if (!buyers.length || S.inbox.some(function (m) { return m.pid === p.id && m.act === 'aioffer' && !m.done; })) return;
    var b = G.pick(buyers), fee = Math.round(Math.min(b.tBud, p.value * G.rf(0.65, 1.05)) / 10000) * 10000;
    G.msg(b.n, 'Oferta por ' + G.fullname(p), G.esc(b.n) + ' ofrece <b>' + G.money(fee) + '</b> por ' + G.esc(G.fullname(p)) + ', que está en la lista de transferibles.', true, { pid: p.id, act: 'aioffer', fee: fee, buyer: b.id });
  });
};

/* ---------- Búsqueda ---------- */
G.search = function (f) {
  var S = G.S, out = [];
  Object.keys(S.players).forEach(function (k) {
    var p = S.players[k];
    if (p.club === S.user) return;
    if (f.pos && p.pos !== f.pos && !(p.fam[f.pos] >= 15)) return;
    if (f.maxAge && p.age > f.maxAge) return;
    if (f.free && p.club >= 0) return;
    if (f.listed && !p.listed) return;
    if (f.loanable && !(p.loanListed || (p.club >= 0 && p.age <= 22 && !p.loan && G.squadOf(G.S.clubs[p.club]).filter(function (q) { return G.ovr(q) > G.ovr(p); }).length >= 14))) return;
    if (p.loan && p.loan.from === S.user) return;
    if (f.div !== '' && f.div != null && (p.club < 0 || S.clubs[p.club].div !== +f.div)) return;
    if (f.maxVal && p.value > f.maxVal) return;
    var o = G.ovr(p), kn = G.knowOf(p);
    var est = kn >= 100 ? o : o + ((p.id % 5) - 2);
    if (f.minOvr && est < f.minOvr) return;
    if (f.q && G.fullname(p).toLowerCase().indexOf(f.q.toLowerCase()) < 0) return;
    out.push(p);
  });
  out.sort(function (a, b) { return G.ovr(b) - G.ovr(a); });
  return out.slice(0, 120);
};
