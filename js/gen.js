/* Generación de jugadores, clubes y del mundo */
G.ROLES = ['Estrella', 'Titular', 'Rotación', 'Suplente', 'Promesa'];
G.ROLE_SHARE = [0.85, 0.65, 0.4, 0.15, 0.08]; // proporción de minutos que espera cada rol

G.pickNat = function (home) {
  if (G.rand() < 0.62) return 'ARG';
  return G.wpick(Object.keys(G.NATS), function (k) { return G.NATS[k].w; });
};

G.newPlayer = function (pos, target, age, nat) {
  var S = G.S;
  nat = nat || G.pickNat();
  var pool = G.NAMES[G.NATS[nat].pool];
  var p = {
    id: S.nextPid++, fn: G.pick(pool.f), ln: G.pick(pool.l), nat: nat, age: age, pos: pos,
    foot: pos === 'LI' || pos === 'MI' || pos === 'EI' ? (G.rand() < 0.75 ? 'I' : 'D') : (G.rand() < 0.75 ? 'D' : G.rand() < 0.7 ? 'I' : 'A'),
    h: Math.round(G.clamp(178 + G.gauss() * 6 + (pos === 'POR' || pos === 'DFC' ? 6 : 0) - (pos === 'ED' || pos === 'EI' || pos === 'MCO' ? 3 : 0), 160, 201)),
    a: {}, fam: {}, pa: 0,
    hid: { prof: G.ri(3, 20), amb: G.ri(3, 20), cons: G.ri(5, 20), inj: G.ri(1, 16), pres: G.ri(4, 20) },
    club: -1, contract: null, morale: G.ri(60, 80), cond: 100, sharp: 70, inj: null, sus: 0,
    st: G.emptyStats(), form: [], hist: [], value: 0, listed: false, train: '', dev: 0, minsW: 0, minsSeason: 0, unhappy: 0
  };
  var tq = target / 5, w = G.PW[pos], gk = pos === 'POR';
  G.ATTRS.forEach(function (at) {
    var k = at[0], g = at[2], v;
    if (gk) {
      if (g === 'P') v = tq + G.gauss() * 1.6;
      else if (g === 'T') v = tq * 0.45 + G.gauss() * 2;
      else if (g === 'F') v = tq * 0.8 + G.gauss() * 2;
      else v = tq * 0.85 + G.gauss() * 2.2;
    } else {
      if (g === 'P') v = G.ri(1, 5);
      else if (w[k]) v = tq + w[k] * 0.35 + G.gauss() * 1.8;
      else if (g === 'M') v = tq * 0.85 + G.gauss() * 2.4;
      else v = tq * 0.72 + G.gauss() * 2.6;
    }
    if (age >= 31 && g === 'F') v -= (age - 30) * 0.5;
    if (age >= 28 && g === 'M') v += 0.8;
    p.a[k] = G.clamp(v, 1, 20);
  });
  // ajuste fino para acercarse al objetivo
  for (var it = 0; it < 4; it++) {
    var d = (target - G.posRating(p, pos) * 5) / 5;
    for (var k in w) p.a[k] = G.clamp(p.a[k] + d, 1, 20);
  }
  for (k in p.a) p.a[k] = Math.round(p.a[k] * 10) / 10;
  // polivalencia
  G.POS.forEach(function (q) {
    if (q === pos) p.fam[q] = 20;
    else if (gk || q === 'POR') p.fam[q] = 1;
    else if (G.NEAR[pos].indexOf(q) >= 0) p.fam[q] = G.rand() < 0.55 ? G.ri(12, 19) : G.ri(6, 11);
    else if (G.LINE[q] === G.LINE[pos]) p.fam[q] = G.ri(4, 10);
    else p.fam[q] = G.ri(1, 5);
  });
  var o = G.ovr(p);
  var room = age <= 18 ? G.ri(8, 32) : age <= 21 ? G.ri(4, 24) : age <= 24 ? G.ri(0, 12) : age <= 27 ? G.ri(0, 4) : 0;
  if (G.rand() < 0.04 && age <= 20) room += G.ri(8, 18); // joya oculta
  p.pa = G.clamp(o + room, o, 96);
  p.value = G.calcValue(p);
  return p;
};
G.emptyStats = function () { return { apps: 0, sub: 0, g: 0, as: 0, rt: 0, mom: 0, yc: 0, rc: 0, cs: 0, min: 0 }; };
G.pname = function (p) { return p.fn ? p.fn.charAt(0) + '. ' + p.ln : p.ln; };
G.fullname = function (p) { return p.fn ? p.fn + ' ' + p.ln : p.ln; };

G.SQUAD_TEMPLATE = ['POR', 'POR', 'POR', 'DFC', 'DFC', 'DFC', 'DFC', 'LD', 'LD', 'LI', 'LI', 'MCD', 'MCD', 'MC', 'MC', 'MC', 'MD', 'MI', 'MCO', 'MCO', 'ED', 'EI', 'DC', 'DC', 'DC'];

G.signPlayer = function (p, club, wage, years, role) {
  p.club = club.id;
  p.contract = { wage: wage, years: years, role: role };
  if (club.squad.indexOf(p.id) < 0) club.squad.push(p.id);
  p.listed = false; p.joined = G.S.day;
};

G.newClub = function (i, def, div, rep) {
  var c = {
    id: i, n: def[0], ab: def[1], c1: def[2], c2: def[3], city: def[4], div: div, rep: rep,
    stadium: G.pick(G.STADIUM_PREFIX) + ' ' + def[4], cap: Math.round((8000 + rep * rep * 6 + G.ri(0, 8000)) / 500) * 500,
    squad: [], tactic: G.defaultTactic(G.pick(['4-4-2', '4-3-3', '4-2-3-1', '4-4-2', '4-3-1-2', '3-5-2', '4-1-4-1'])),
    fam: {}, xi: null, youth: G.clamp(Math.round(rep / 6 + G.ri(-3, 3)), 3, 20), facil: G.clamp(Math.round(rep / 6 + G.ri(-2, 2)), 3, 20),
    train: { focus: 'Equilibrado', int: 1 }, conf: 60, obj: '', ticket: Math.round(3 + rep * 0.12),
    fin: { inc: {}, exp: {} }, captain: -1, pk: -1, fkt: -1
  };
  c.fam[c.tactic.form] = 85; // al elegir club arranca la pretemporada y baja (G.seasonReset)
  c.bal = Math.round(rep * rep * rep * 22 / 1000) * 1000 + 300000;
  return c;
};

// qRep: reputación de referencia del club (fija, sin la variación al azar de c.rep). Si se pasa, el plantel
// se calibra para que su fuerza sea siempre la misma en cada partida nueva; cambian los jugadores, no el nivel.
G.buildSquad = function (c, qRep) {
  var mean = 38 + (qRep == null ? c.rep : qRep) * 0.42;
  G.SQUAD_TEMPLATE.forEach(function (pos, idx) {
    var depth = idx % 2 === 0 ? 0 : 1;
    var age = G.ri(18, 34);
    if (G.rand() < 0.15) age = G.ri(17, 20);
    var t = mean + G.gauss() * 4 - depth * 4 - (age <= 20 ? 6 : 0) - (age >= 33 ? 2 : 0);
    if (pos === 'POR' && idx === 2) { t -= 10; age = G.ri(17, 21); }
    var p = G.newPlayer(pos, G.clamp(t, 30, 90), age, c.nat && G.rand() < 0.8 ? c.nat : null);
    G.S.players[p.id] = p;
    var role = 2;
    G.signPlayer(p, c, G.calcWage(p, c.rep), G.ri(1, 4), G.ROLES[role]);
  });
  if (qRep != null) G.calibrateSquad(c, mean);
  G.assignRoles(c);
};
// sube o baja a todo el plantel por igual hasta que la fuerza (promedio de los 14 mejores) quede en el objetivo
G.calibrateSquad = function (c, target) {
  for (var it = 0; it < 10; it++) {
    var d = target - G.clubStrength(c);
    if (Math.abs(d) < 0.1) break;
    G.squadOf(c).forEach(function (p) {
      var o0 = G.ovr(p), w = G.PW[p.pos];
      for (var k in w) p.a[k] = G.clamp(Math.round((p.a[k] + d / 5) * 10) / 10, 1, 20);
      var o1 = G.ovr(p);
      p.pa = G.clamp(p.pa + o1 - o0, o1, 96);
    });
  }
  G.squadOf(c).forEach(function (p) { p.value = G.calcValue(p); p.contract.wage = G.calcWage(p, c.rep); });
};
G.assignRoles = function (c) {
  var ps = c.squad.map(function (id) { return G.S.players[id]; }).sort(function (a, b) { return G.ovr(b) - G.ovr(a); });
  ps.forEach(function (p, i) {
    var r = i < 2 ? 0 : i < 11 ? 1 : i < 17 ? 2 : 3;
    if (p.age <= 20 && r >= 2) r = 4;
    p.contract.role = G.ROLES[r];
  });
};

/* Fixture todos contra todos (método del círculo), ida y vuelta */
G.roundRobin = function (teams) {
  var t = teams.slice(), n = t.length, rounds = [];
  for (var r = 0; r < n - 1; r++) {
    var m = [];
    for (var i = 0; i < n / 2; i++) {
      var h = t[i], a = t[n - 1 - i];
      if ((r + i) % 2 === 1) { var x = h; h = a; a = x; }
      m.push([h, a]);
    }
    rounds.push(m);
    t.splice(1, 0, t.pop());
  }
  var back = rounds.map(function (rd) { return rd.map(function (m) { return [m[1], m[0]]; }); });
  return rounds.concat(back);
};

G.newWorld = function (managerName) {
  G.seed = (Date.now() % 2147483646) + 1;
  var S = G.S = {
    v: 1, fmt: G.FMT, day: G.dayNum(2026, 1, 2), year: 2026, user: -1, manager: { name: managerName || 'Entrenador', hist: [], trophies: [] },
    clubs: [], players: {}, nextPid: 1, comps: null, inbox: [], know: {}, scouts: [], neg: [], pending: [],
    history: [], msgId: 1, staff: {}, nextSid: 1, fixtures: [], lastResults: [], news: []
  };
  G.CLUBS.forEach(function (def, i) {
    var meta = G.CLUB_META[i], rep = G.clamp(meta[2] + G.ri(-2, 2), 20, 95);
    var c = G.newClub(i, def, meta[0], rep);
    c.zone = meta[1]; c.lg = meta[3];
    S.clubs.push(c);
    var st = G.CLUB_START[def[0]];
    G.buildSquad(c, st && st.q != null ? st.q : meta[2]);
  });
  G.addForeignClubs();
  if (G.ascAdd) G.ascAdd(); S.ascV = 1; // Primera B Metropolitana, Federal A y su pozo de ascenso
  // agentes libres
  for (var k = 0; k < 60; k++) {
    var p = G.newPlayer(G.pick(G.SQUAD_TEMPLATE), G.ri(38, 62), G.ri(19, 34));
    p.contract = null; S.players[p.id] = p;
  }
  G.initStaff();
  S.clubs.forEach(function (c) { c.wBud = Math.round(G.wageBill(c) * 1.1 / 100) * 100; c.tBud = Math.round(c.bal * 0.35 / 10000) * 10000; G.autoLineup(c); });
  G.setupSeason();
  if (G.applyNamesToSave) G.applyNamesToSave(S);
  if (G.planMigrate) G.planMigrate();
  return S;
};
G.playerBill = function (c) {
  var S = G.S, t = c.squad.reduce(function (s, id) { var p = S.players[id]; return s + (p && p.contract ? p.contract.wage * (p.loan ? p.loan.pct / 100 : 1) : 0); }, 0);
  (c.loanOut || []).forEach(function (id) { var p = S.players[id]; if (p && p.loan && p.contract) t += p.contract.wage * (1 - p.loan.pct / 100); });
  return Math.round(t);
};
G.wageBill = function (c) { return G.playerBill(c) + (G.staffBill ? G.staffBill(c) : 0); };
G.roleOf = function (p) { return p.loan ? p.loan.role : p.contract ? p.contract.role : ''; };
G.squadOf = function (c) { return c.squad.map(function (id) { return G.S.players[id]; }).filter(Boolean); };
G.clubStrength = function (c) {
  var ps = G.squadOf(c).map(G.ovr).sort(function (a, b) { return b - a; }).slice(0, 14);
  return ps.reduce(function (s, x) { return s + x; }, 0) / Math.max(1, ps.length);
};
