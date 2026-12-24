/* Cuerpo técnico y préstamos */

/* ---------- Cuerpo técnico ---------- */
G.STAFF_ROLES = {
  AT: { n: 'Asistente técnico', a: { tac: 'Táctica', mot: 'Motivación', jud: 'Lectura de juego' }, fx: 'Acelera la familiaridad con la formación, potencia las charlas y afina el informe previo de cada rival.' },
  ET: { n: 'Entrenador de campo', a: { tec: 'Técnica', men: 'Mental', yth: 'Trabajo con juveniles' }, fx: 'Multiplica el desarrollo de los jugadores; el trabajo con juveniles pesa en los menores de 22.' },
  PF: { n: 'Preparador físico', a: { fis: 'Preparación física', rec: 'Recuperación', prev: 'Prevención' }, fx: 'Mejora la recuperación diaria, el crecimiento físico y reduce lesiones en los entrenamientos.' },
  MD: { n: 'Jefe médico', a: { fis: 'Fisioterapia', prev: 'Prevención', reh: 'Rehabilitación' }, fx: 'Reduce lesiones en los partidos y acorta los tiempos de recuperación.' },
  OJ: { n: 'Jefe de ojeadores', a: { jca: 'Juicio de nivel', jpp: 'Juicio de potencial', red: 'Red de contactos' }, fx: 'Más conocimiento de entrada, informes más rápidos y precisos, y más ojeadores en simultáneo.' },
  CI: { n: 'Coordinador de inferiores', a: { yth: 'Formación', cap: 'Captación' }, fx: 'Mejora la cantidad y la calidad de los juveniles que suben cada año.' }
};
G.ROLE_KEYS = Object.keys(G.STAFF_ROLES);

G.newStaff = function (role, q) {
  var S = G.S, pool = G.NAMES.es, R = G.STAFF_ROLES[role];
  var s = { id: S.nextSid++, fn: G.pick(pool.f), ln: G.pick(pool.l), age: G.ri(31, 66), role: role, a: {}, club: -1, wage: 0, years: 0 };
  Object.keys(R.a).forEach(function (k) { s.a[k] = Math.round(G.clamp(q + G.gauss() * 2.4, 1, 20)); });
  s.wage = G.staffWage(s);
  return s;
};
G.staffQ = function (s) { var v = Object.values(s.a); return v.reduce(function (a, b) { return a + b; }, 0) / v.length; };
G.staffWage = function (s) { var q = G.staffQ(s); var w = 300 + q * q * 18; var mag = Math.pow(10, Math.floor(Math.log10(w)) - 1); return Math.round(w / mag) * mag; };
G.staffOf = function (c, role) { var id = c.staff && c.staff[role]; return id != null ? G.S.staff[id] : null; };
/* valor de un atributo del cuerpo técnico; 5 si el puesto está vacante */
G.sv = function (c, role, k) { if (!c) return 8; var s = G.staffOf(c, role); return s ? s.a[k] : 5; };
G.staffBill = function (c) { var t = 0; G.ROLE_KEYS.forEach(function (r) { var s = G.staffOf(c, r); if (s) t += s.wage; }); return t; };
G.hireStaff = function (s, c, wage, years) {
  var old = G.staffOf(c, s.role);
  if (old) { old.club = -1; old.years = 0; }
  c.staff[s.role] = s.id; s.club = c.id; s.wage = wage; s.years = years;
};
G.initStaff = function () {
  var S = G.S;
  if (!S.staff) { S.staff = {}; S.nextSid = 1; }
  S.clubs.forEach(function (c) {
    if (!c.staff) c.staff = {};
    if (!c.loanOut) c.loanOut = [];
    G.ROLE_KEYS.forEach(function (r) {
      if (c.staff[r] != null) return;
      if (G.roleOptional && G.roleOptional(c, r)) return; // los clubes chicos no tienen todos los puestos
      var s = G.newStaff(r, 3 + c.rep / 8 + G.gauss() * 1.5);
      S.staff[s.id] = s; G.hireStaff(s, c, s.wage, G.ri(1, 3));
    });
  });
  G.refillStaffPool();
};
G.refillStaffPool = function () {
  var S = G.S, free = Object.values(S.staff).filter(function (s) { return s.club < 0; });
  G.ROLE_KEYS.forEach(function (r) {
    var n = free.filter(function (s) { return s.role === r; }).length;
    for (var i = n; i < 8; i++) { var s = G.newStaff(r, G.ri(4, 17)); S.staff[s.id] = s; }
  });
};
/* pretensión salarial para firmar con un club */
G.staffDemand = function (s, c) {
  var base = G.staffWage(s), w = base * (1 + Math.max(0, 60 - c.rep) / 120);
  var mag = Math.pow(10, Math.floor(Math.log10(w)) - 1);
  return Math.round(w / mag) * mag;
};
G.staffInterest = function (s, c) { return !(G.staffQ(s) >= 15 && c.rep < 45); };
G.offerStaff = function (sid, wage, years) {
  var S = G.S, c = S.clubs[S.user], s = S.staff[sid];
  if (!G.staffInterest(s, c)) return { ok: false, msg: s.fn + ' ' + s.ln + ' no quiere trabajar en un club de tan poca reputación.' };
  var old = G.staffOf(c, s.role), oldW = old ? old.wage : 0;
  if (G.wageBill(c) - oldW + wage > c.wBud) return { ok: false, msg: 'Superaría la masa salarial (' + G.money(c.wBud) + '/sem). Ajustá el presupuesto en Finanzas.' };
  var need = G.staffDemand(s, c);
  if (wage < need * 0.97) return { ok: false, msg: 'Pide al menos ' + G.money(need) + '/sem.', ask: need };
  var comp = old ? Math.round(old.wage * 52 * Math.max(0, old.years) * 0.5) : 0;
  if (comp) G.expense(c, 'Indemnizaciones', comp);
  G.hireStaff(s, c, wage, years);
  return { ok: true, msg: s.fn + ' ' + s.ln + ' es el nuevo ' + G.STAFF_ROLES[s.role].n.toLowerCase() + '.' + (comp ? ' Indemnización a su antecesor: ' + G.money(comp) + '.' : '') };
};
G.fireStaff = function (s) {
  var c = G.S.clubs[s.club], comp = Math.round(s.wage * 52 * Math.max(0, s.years) * 0.5);
  G.expense(c, 'Indemnizaciones', comp);
  delete c.staff[s.role]; s.club = -1; s.years = 0;
  return comp;
};
G.staffSeasonEnd = function () {
  var S = G.S;
  Object.values(S.staff).forEach(function (s) {
    s.age++;
    if (s.club < 0) { if (s.age >= 68 || G.rand() < 0.15) delete S.staff[s.id]; return; }
    var c = S.clubs[s.club];
    s.years--;
    if (s.years <= 0) {
      if (c.id !== S.user && G.rand() < 0.75) { s.years = G.ri(1, 3); return; }
      if (c.id === S.user) G.msg('Secretaría técnica', 'Se va ' + s.fn + ' ' + s.ln, 'Terminó el contrato de nuestro ' + G.STAFF_ROLES[s.role].n.toLowerCase() + ' y dejó el club. El puesto quedó vacante: buscá reemplazante en Cuerpo técnico.', true);
      delete c.staff[s.role]; s.club = -1;
    }
    // pequeño progreso o declive
    Object.keys(s.a).forEach(function (k) { s.a[k] = G.clamp(s.a[k] + (s.age < 45 ? G.ri(0, 1) : s.age > 58 ? -G.ri(0, 1) : 0), 1, 20); });
  });
  // la IA cubre vacantes
  S.clubs.forEach(function (c) {
    if (c.id === S.user) return;
    G.ROLE_KEYS.forEach(function (r) {
      if (G.staffOf(c, r)) return;
      if (G.roleOptional && G.roleOptional(c, r)) return;
      var s = G.newStaff(r, 3 + c.rep / 8 + G.gauss() * 1.5); S.staff[s.id] = s; G.hireStaff(s, c, s.wage, G.ri(1, 3));
    });
  });
  G.refillStaffPool();
};

/* ---------- Préstamos ---------- */
G.parentOf = function (p) { return p.loan ? G.S.clubs[p.loan.from] : p.club >= 0 ? G.S.clubs[p.club] : null; };
G.startLoan = function (p, to, pct, fee, opt, role) {
  var S = G.S, from = S.clubs[p.club];
  from.squad = from.squad.filter(function (x) { return x !== p.id; });
  if (from.xi) from.xi = from.xi.filter(function (s) { return s.id !== p.id; });
  if (from.bench) from.bench = from.bench.filter(function (x) { return x !== p.id; });
  if (from.loanOut.indexOf(p.id) < 0) from.loanOut.push(p.id);
  if (fee) { G.expense(to, 'Préstamos', fee); G.income(from, 'Préstamos', fee); if (to.id === S.user) to.tBud -= fee; }
  p.loan = { from: from.id, pct: pct, fee: fee || 0, opt: opt || 0, role: role || 'Rotación', since: S.day };
  p.club = to.id; to.squad.push(p.id); p.listed = false; p.loanListed = false; p.unhappy = 0;
  p.loanSt = G.emptyStats();
  G.news(to.n + ' recibe a préstamo a ' + G.fullname(p) + ' (' + from.n + ').');
};
G.endLoan = function (p, silent) {
  var S = G.S;
  if (!p.loan) return;
  var to = S.clubs[p.club], from = S.clubs[p.loan.from];
  to.squad = to.squad.filter(function (x) { return x !== p.id; });
  if (to.xi) to.xi = to.xi.filter(function (s) { return s.id !== p.id; });
  if (to.bench) to.bench = to.bench.filter(function (x) { return x !== p.id; });
  from.loanOut = from.loanOut.filter(function (x) { return x !== p.id; });
  var info = p.loanSt;
  p.club = from.id; from.squad.push(p.id); p.loan = null; p.loanSt = null;
  if (!silent && from.id === S.user) G.msg('Secretaría técnica', 'Vuelve de su préstamo: ' + G.fullname(p), G.esc(G.fullname(p)) + ' regresó de ' + G.esc(to.n) + ' con ' + (info ? info.apps + ' partidos, ' + info.g + ' goles y promedio ' + (info.apps ? (info.rt / info.apps).toFixed(2) : '-') : 'pocos minutos') + '. MED actual: ' + G.ovr(p) + '.', false, { pid: p.id });
};
/* el club del usuario ejerce la opción de compra */
G.exerciseOption = function (p) {
  var S = G.S, c = S.clubs[S.user], from = S.clubs[p.loan.from], fee = p.loan.opt;
  if (!G.windowOpen()) return 'El mercado está cerrado.';
  if (fee > c.tBud) return 'No alcanza el presupuesto de fichajes.';
  if (G.wageBill(c) + p.contract.wage * (1 - p.loan.pct / 100) > c.wBud) return 'El sueldo completo superaría la masa salarial.';
  G.expense(c, 'Fichajes', fee); c.tBud -= fee; G.income(from, 'Ventas', fee); from.tBud += Math.round(fee * 0.5);
  from.loanOut = from.loanOut.filter(function (x) { return x !== p.id; });
  p.contract.role = p.loan.role; p.loan = null; p.loanSt = null; p.joined = S.day;
  G.news(c.n + ' ejerce la opción de compra de ' + G.fullname(p) + ' por ' + G.money(fee) + '.');
  return null;
};
/* pedido de préstamo del usuario: respuesta del club dueño */
G.loanRequest = function (pid, pct, fee, opt, role) {
  var S = G.S, p = S.players[pid], c = S.clubs[S.user];
  if (!G.windowOpen()) return 'El mercado de pases está cerrado.';
  if (p.loan) return 'Ya está cedido en otro club.';
  if (fee > c.tBud) return 'El cargo supera tu presupuesto de fichajes.';
  if (G.wageBill(c) + p.contract.wage * pct / 100 > c.wBud) return 'Su sueldo (' + pct + '%) superaría la masa salarial.';
  if (S.neg.some(function (n) { return n.pid === pid; })) return 'Ya hay una negociación en curso por este jugador.';
  S.neg.push({ t: 'loan', pid: pid, pct: pct, fee: fee, opt: opt, role: role, due: S.day + G.ri(1, 3), club: p.club });
  return null;
};
G.loanAnswer = function (n) {
  var S = G.S, p = S.players[n.pid], owner = S.clubs[p.club], c = S.clubs[S.user];
  var rank = G.squadOf(owner).sort(function (a, b) { return G.ovr(b) - G.ovr(a); }).indexOf(p);
  var ri = G.ROLES.indexOf(n.role);
  var why = null;
  if (rank < 11 && !(p.age <= 21 && rank >= 8)) why = 'Es importante en su plantel y no lo van a ceder.';
  else if (n.pct < (owner.rep > c.rep + 10 ? 50 : 75) && n.fee < p.value * 0.05) why = 'Quieren que te hagas cargo de una parte mayor del sueldo o que pagues un cargo por el préstamo.';
  else if (p.age <= 23 && ri >= 3) why = 'Quieren que juegue: pidieron que le prometas al menos un rol de rotación.';
  else if (n.opt && n.opt < G.askingPrice(p) * 0.9) why = 'La opción de compra les parece baja (pretenden unos ' + G.money(G.askingPrice(p)) + ').';
  else if (!G.interest(p, c)) why = G.fullname(p) + ' no quiere ir a préstamo a tu club.';
  if (why) { G.msg(owner.n, 'Préstamo rechazado: ' + G.fullname(p), G.esc(owner.n) + ' rechazó tu pedido de préstamo por ' + G.esc(G.fullname(p)) + '. ' + G.esc(why), true, { pid: p.id }); return; }
  G.startLoan(p, c, n.pct, n.fee, n.opt, n.role);
  S.know[p.id] = 100; p.morale = Math.max(p.morale, 70);
  G.msg(owner.n, 'Préstamo cerrado: ' + G.fullname(p), G.esc(G.fullname(p)) + ' llega a préstamo hasta fin de temporada. Pagás el ' + n.pct + '% de su sueldo (' + G.money(Math.round(p.contract.wage * n.pct / 100)) + '/sem)' + (n.fee ? ' y un cargo de ' + G.money(n.fee) : '') + '.' + (n.opt ? ' Tenés opción de compra por ' + G.money(n.opt) + '.' : ''), true, { pid: p.id });
};
/* ofertas de la IA por jugadores del usuario ofrecidos a préstamo, y préstamos entre clubes de la IA */
G.dailyLoans = function () {
  var S = G.S;
  if (!G.windowOpen()) return;
  G.squadOf(S.clubs[S.user]).forEach(function (p) {
    if (!p.loanListed || p.loan || G.rand() > 0.05) return;
    if (S.inbox.some(function (m) { return m.pid === p.id && m.act === 'loanoffer' && !m.done; })) return;
    var o = G.ovr(p), cands = S.clubs.filter(function (c) { return c.id !== S.user && G.clubStrength(c) <= o + 6 && G.clubStrength(c) >= o - 16; });
    if (!cands.length) return;
    var b = G.pick(cands), role = G.ROLES[Math.min(2, G.expectedRole(p, b))];
    var pct = G.pick([50, 75, 100]), fee = G.rand() < 0.3 ? Math.round(p.value * 0.05 / 10000) * 10000 : 0;
    G.msg(b.n, 'Pedido de préstamo por ' + G.fullname(p), G.esc(b.n) + ' (' + G.LEAGUES[b.div].short + ') quiere a ' + G.esc(G.fullname(p)) + ' a préstamo hasta fin de temporada. Pagarían el <b>' + pct + '%</b> del sueldo' + (fee ? ' y un cargo de <b>' + G.money(fee) + '</b>' : '') + ', y le prometen un rol de <b>' + role.toLowerCase() + '</b>.', true, { pid: p.id, act: 'loanoffer', buyer: b.id, pct: pct, fee: fee, role: role });
  });
  if (G.rand() < 0.15) {
    var giver = G.pick(S.clubs.filter(function (c) { return c.id !== S.user; }));
    var sq = G.squadOf(giver).sort(function (a, b) { return G.ovr(b) - G.ovr(a); });
    var y = sq.slice(16).filter(function (p) { return p.age <= 21 && !p.loan; })[0];
    if (!y) return;
    var takers = S.clubs.filter(function (c) { return c.id !== S.user && c.id !== giver.id && c.rep < giver.rep && G.squadOf(c).length < 28; });
    if (takers.length) G.startLoan(y, G.pick(takers), 75, 0, 0, 'Rotación');
  }
};
G.respondLoanOffer = function (m, accept) {
  var S = G.S, p = S.players[m.pid];
  if (m.done) return 'Este pedido ya no está vigente.';
  m.done = true;
  if (!accept) { m.result = 'Rechazaste el pedido de préstamo.'; return null; }
  if (!p || p.club !== S.user || p.loan) return 'El jugador ya no está disponible.';
  if (!G.windowOpen()) return 'El mercado ya cerró.';
  G.startLoan(p, S.clubs[m.buyer], m.pct, m.fee, 0, m.role);
  m.result = G.fullname(p) + ' se fue a préstamo a ' + S.clubs[m.buyer].n + '.';
  return null;
};
G.returnAllLoans = function () { Object.values(G.S.players).forEach(function (p) { if (p.loan) G.endLoan(p); }); };

/* ---------- Migración de partidas guardadas ---------- */
G.OLD_FMT_MSG = 'Esta partida es de una versión anterior del juego (temporada julio–junio con clubes ficticios) y no es compatible con el formato real de 2026. Sigue guardada, pero para jugar hay que empezar una partida nueva.';
G.migrate = function (S) {
  // las partidas anteriores al formato real (sin S.fmt) usan otros clubes y otro calendario: no se pueden continuar
  if (!S.fmt || S.fmt < G.FMT) { var e = new Error(G.OLD_FMT_MSG); e.oldFmt = true; throw e; }
  G.S = S;
  if (G.syncForms) G.syncForms(); // formaciones propias de esta partida
  if (!S.staff) G.initStaff();
  if (G.staffMigrate) G.staffMigrate(); // puestos nuevos del cuerpo técnico y personalidades
  if (G.migrateIntl) G.migrateIntl();
  // calendario de la Nacional: la final por el ascenso debe jugarse antes de la 1ª fase del Reducido
  if (S.dates && S.dates.RED && S.dates.PNfin >= S.dates.RED[0] && !S.fixtures.some(function (f) { return f.comp === 'PN' && f.stage === 'fin'; })) { S.dates.PNfin = S.dates.RED[0] - 3; S.redFinalLoser = null; }
  if (G.applyNamesToSave) G.applyNamesToSave(S);
  S.clubs.forEach(function (c) { if (!c.loanOut) c.loanOut = []; if (!c.staff) c.staff = {}; });
  // objetivo "Pelear arriba": ahora pide terminar entre los 3 primeros (antes exigía el 1º)
  S.clubs.forEach(function (c) { if (c.obj === 'Pelear arriba en la tabla anual') { c.obj = G.OBJ[0][0]; c.objPos = G.OBJ[0][1]; } });
  // títulos nacionales (Trofeo de Liga, Trofeo de Campeones, Supercopas, Recopa): desde esta temporada
  if (G.natMigrate) G.natMigrate();
  if (G.acadMigrate) G.acadMigrate();
  if (G.ascMigrate) G.ascMigrate(); // clubes de la Primera B Metropolitana y del Federal A
  if (G.planMigrate) G.planMigrate();
  return S;
};
