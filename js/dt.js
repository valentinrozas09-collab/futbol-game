/* Decisiones del DT: plan de partido, parte médico, conferencia de prensa,
   pretemporada y reuniones con la directiva. */

/* ---------- PLAN DE PARTIDO ----------
   S.plan = { fx, mark, zone, limits: {pid: minuto}, oppMot, claim, press }
   Vale solo para el partido fx; se borra después de jugarlo. */
G.planGet = function (fx) {
  var S = G.S;
  if (!S.plan || S.plan.fx !== fx.id) {
    var uc = S.clubs[S.user], mot = uc && uc.nextOppMot && fx.comp !== 'AMI' ? 2 : 0; // declaraciones soberbias del partido anterior
    if (mot) uc.nextOppMot = 0;
    S.plan = { fx: fx.id, mark: null, zone: 'auto', limits: {}, oppMot: mot, claim: 0, press: null };
  }
  return S.plan;
};
G.planFor = function (fx) {
  var S = G.S, pl = S.plan;
  if (!pl || pl.fx !== fx.id || (fx.h !== S.user && fx.a !== S.user)) return null;
  var lim = {}; Object.keys(pl.limits || {}).forEach(function (k) { lim[k] = pl.limits[k]; });
  return { side: fx.h === S.user ? 0 : 1, mark: pl.mark, zone: pl.zone, limits: lim, oppMot: pl.oppMot || 0, exploit: G.exploitsFor ? G.exploitsFor(fx) : null };
};

/* ---------- PARTE MÉDICO ----------
   Probabilidad aproximada de lesionarse en 90 minutos con el mismo cálculo del motor */
G.injRisk = function (p, c) {
  var t = c.tactic, cond = p.cond, risk = 0, medF = 1.3 - (G.sv(c, 'MD', 'prev') + G.sv(c, 'MD', 'fis')) / 70;
  var drop = 0.34 * (1.45 - p.a.sta / 20 * 0.8) * (1 + 0.22 * (t.press - 1)) * (1 + 0.12 * (t.tempo - 1)), noInj = 1;
  for (var m = 1; m <= 90; m++) {
    cond = Math.max(20, cond - drop);
    var ip = 0.00011 * (p.hid.inj / 9) * (cond < 60 ? 2.2 : 1) * (1 + 0.3 * (t.press - 1)) * medF * G.relapseF(p);
    noInj *= 1 - ip;
  }
  risk = 1 - noInj;
  return risk;
};
// minuto en el que el físico baja de 60 (desde ahí el riesgo se duplica)
G.condMinute = function (p, c) {
  var t = c.tactic, drop = 0.34 * (1.45 - p.a.sta / 20 * 0.8) * (1 + 0.22 * (t.press - 1)) * (1 + 0.12 * (t.tempo - 1));
  return p.cond <= 60 ? 0 : Math.min(91, Math.ceil((p.cond - 60) / drop));
};

/* ---------- CONFERENCIA DE PRENSA ----------
   Cada respuesta: [texto, efecto en la moral del plantel, confianza de la directiva, motivación del rival, compromiso]
   compromiso +1 = prometiste ganar (si perdés, se paga), −1 = bajaste el perfil */
G.PRESS = [
  { k: 'fav', q: function (o) { return 'Llegan como favoritos ante ' + o + '. ¿Es obligación ganar?'; }, a: [
    ['"Somos superiores y lo vamos a demostrar en la cancha."', 3, 2, 2, 1],
    ['"No hay partidos fáciles. Respeto mucho al rival."', 0, 0, -2, -1],
    ['"La obligación es jugar bien; el resultado viene solo."', 1, 1, 0, 0]] },
  { k: 'under', q: function (o) { return 'Enfrente está ' + o + ', que en los papeles es superior. ¿Hay chances?'; }, a: [
    ['"Vamos a ir a ganar. No le tenemos miedo a nadie."', 3, 1, 2, 1],
    ['"Ellos son favoritos; nosotros vamos a competir con humildad."', -1, 0, -2, -1],
    ['"Es un partido ideal para que mis jugadores se muestren."', 2, 0, 0, 0]] },
  { k: 'bad', q: function () { return 'Llevan varios partidos sin ganar. ¿Siente que su cargo está en riesgo?'; }, a: [
    ['"Confío en este plantel. Vamos a salir de esta juntos."', 3, -1, 0, 0],
    ['"Algunos jugadores tienen que dar mucho más."', -4, 2, 0, 0],
    ['"Me hago cargo. La responsabilidad es mía."', 1, 2, 0, 0]] },
  { k: 'good', q: function () { return 'El equipo viene en racha. ¿Hasta dónde puede llegar?'; }, a: [
    ['"Vamos por el campeonato, sin dudas."', 3, 2, 2, 1],
    ['"Partido a partido. No nos podemos relajar."', 1, 1, -1, -1],
    ['"El mérito es de los jugadores, que se matan en cada pelota."', 4, 0, 0, 0]] },
  { k: 'cup', q: function (o, comp) { return 'Se viene ' + comp + ' ante ' + o + '. ¿Va a priorizar la copa o el torneo?'; }, a: [
    ['"Esta copa es un objetivo. Vamos con todo."', 2, 1, 1, 1],
    ['"La prioridad es el torneo; vamos a rotar."', -2, 0, -1, -1],
    ['"Cada partido es una final."', 1, 0, 0, 0]] },
  { k: 'star', q: function (o, comp, star) { return '¿Cómo piensan frenar a ' + star + '?'; }, a: [
    ['"Lo tenemos estudiado. No va a tener espacios."', 1, 0, 2, 1],
    ['"Es un jugadorazo, pero nosotros también tenemos lo nuestro."', 2, 0, 0, 0],
    ['"No me preocupa un jugador. Nos preocupa lo que hagamos nosotros."', 1, 0, -1, 0]] },
  { k: 'ref', q: function () { return 'En el último partido hubo polémica con el arbitraje. ¿Qué opina?'; }, a: [
    ['"Nos perjudicaron. Hay cosas que no se pueden permitir."', 3, -2, 0, 0, 'multa'],
    ['"No hablo de los árbitros. Hablo de mi equipo."', 0, 1, 0, 0],
    ['"Errores hay siempre; tenemos que ser mejores nosotros."', -1, 1, 0, 0]] }
];
G.pressQuestion = function (fx) {
  var S = G.S, c = S.clubs[S.user], opp = S.clubs[fx.h === S.user ? fx.a : fx.h];
  var diff = G.clubStrength(c) - G.clubStrength(opp) + (fx.h === S.user ? 1.5 : -1.5);
  var last = S.fixtures.filter(function (f) { return f.done && !f.cancel && f.comp !== 'AMI' && (f.h === S.user || f.a === S.user); }).sort(function (a, b) { return b.day - a.day; }).slice(0, 4);
  var res = last.map(function (f) { var gf = f.h === S.user ? f.hg : f.ag, ga = f.h === S.user ? f.ag : f.hg, w = f.winner != null ? (f.winner === S.user ? 1 : -1) : gf > ga ? 1 : gf < ga ? -1 : 0; return w; });
  var noWin = res.length >= 3 && res.slice(0, 3).every(function (x) { return x <= 0; });
  var streak = res.length >= 3 && res.slice(0, 3).every(function (x) { return x > 0; });
  var star = opp.xi ? opp.xi.map(function (s) { return S.players[s.id]; }).filter(function (p) { return G.LINE[p.pos] === 'M' || G.LINE[p.pos] === 'A'; }).sort(function (a, b) { return G.ovr(b) - G.ovr(a); })[0] : null;
  var pool = [];
  if (noWin) pool.push('bad', 'bad'); if (streak) pool.push('good', 'good');
  if (fx.comp === 'CUP' || G.isConm(fx.comp) || (G.isNat && G.isNat(fx.comp))) pool.push('cup', 'cup');
  if (diff > 2.5) pool.push('fav'); else if (diff < -2.5) pool.push('under'); else pool.push('fav', 'under');
  if (star && G.ovr(star) >= G.clubStrength(opp) + 4) pool.push('star');
  if (res.length && G.rand() < 0.15) pool.push('ref');
  var k = G.pick(pool), Q = G.PRESS.filter(function (x) { return x.k === k; })[0];
  return { k: k, text: Q.q(opp.n, G.compName(fx.comp), star ? G.pname(star) : ''), a: Q.a };
};
G.applyPress = function (fx, q, i) {
  var S = G.S, c = S.clubs[S.user], a = q.a[i], pl = G.planGet(fx), out = [];
  if (pl.press) return '';
  pl.press = { q: q.text, a: a[0] };
  G.squadOf(c).forEach(function (p) { p.morale = G.clamp(p.morale + a[1] * (0.7 + G.rand() * 0.6), 5, 100); });
  c.conf = G.clamp(c.conf + a[2], 0, 100);
  pl.oppMot = a[3]; pl.claim = a[4];
  if (a[1] >= 3) out.push('El plantel tomó bien tus palabras.'); else if (a[1] < 0) out.push('Algunos jugadores no se tomaron bien el mensaje.');
  if (a[2] > 0) out.push('La directiva valora tu postura.'); else if (a[2] < 0) out.push('A la directiva no le gustó la declaración.');
  if (a[3] > 0) out.push('El rival usará tus palabras como motivación.'); else if (a[3] < 0) out.push('El rival llega más confiado.');
  if (a[4] > 0) out.push('Ojo: si no ganás, la prensa te lo va a recordar.');
  if (a[5] === 'multa') { var fine = Math.round((20000 + c.rep * 600) / 1000) * 1000; G.expense(c, 'Multas', fine); out.push('La liga te multó con ' + G.money(fine) + ' por las declaraciones.'); }
  return out.join(' ') || 'Declaraciones sin mayores repercusiones.';
};
// consecuencias de lo dicho y limpieza del plan después del partido
G.afterPlan = function (fx, m) {
  var S = G.S, pl = S.plan;
  if (!pl || pl.fx !== fx.id) return;
  var c = S.clubs[S.user], side = fx.h === S.user ? 0 : 1;
  // winner / tieWinner son el índice del lado (0 local, 1 visitante, -1 empate)
  var w = fx.leg === 2 ? m.tieWinner : m.winner;
  var won = w === side, lost = w === 1 - side;
  if (pl.claim > 0 && lost) {
    c.conf = G.clamp(c.conf - 4, 0, 100);
    G.msg('Prensa', 'Te recuerdan tus palabras', 'Antes del partido dijiste: ' + G.esc(pl.press.a) + ' Después de la derrota, los medios no te lo perdonan. La directiva también tomó nota.', false);
  } else if (pl.claim > 0 && won) c.conf = G.clamp(c.conf + 2, 0, 100);
  delete S.plan;
};
(function () {
  var base = G.applyResult;
  G.applyResult = function (fx, m) { var r = base.apply(this, arguments); G.afterPlan(fx, m); return r; };
})();

/* ---------- PRETEMPORADA ---------- */
G.PRESEASON = {
  fisica: { n: 'Pretemporada física intensa', d: 'Doble turno y cargas altas. Llegan con ritmo de competencia, pero hay riesgo de sobrecargas y algún malhumor.' },
  tactica: { n: 'Trabajo táctico', d: 'Mucha pizarra y fútbol reducido. El equipo domina el esquema desde la fecha 1, con menos ritmo físico.' },
  gira: { n: 'Gira de amistosos en el exterior', d: 'Partidos ante rivales de nivel y un ingreso extra para el club. Buen ritmo y buen clima, pero poco trabajo táctico y algún golpe.' },
  equilibrada: { n: 'Plan equilibrado', d: 'Un poco de todo, sin riesgos.' }
};
/* La pretemporada dura desde el 2 de enero hasta el primer partido oficial: el plan se aplica semana a semana
   (no de un clic) y en el medio se juegan amistosos. Al empezar cada temporada el equipo arranca con poco ritmo
   y con la familiaridad táctica en baja (vacaciones, altas y bajas). */
G.PRE_WEEK = { // efecto por semana (hasta 5 semanas)
  fisica: { sharp: 14, fam: 1.5, mor: -0.5, inj: 0.02 },
  tactica: { sharp: 6, fam: 6, mor: 0, inj: 0 },
  gira: { sharp: 10, fam: 1, mor: 1, inj: 0.012 },
  equilibrada: { sharp: 9, fam: 3, mor: 0, inj: 0.004 }
};
G.firstOfficial = function () {
  var S = G.S; return S.fixtures.filter(function (f) { return f.comp !== 'AMI' && (f.h === S.user || f.a === S.user); }).sort(function (a, b) { return a.day - b.day; })[0] || null;
};
G.seasonReset = function () {
  var S = G.S;
  S.clubs.forEach(function (c) { [c.tactic.form, c.tactic.formOff].forEach(function (f) { if (f && c.fam[f] != null) c.fam[f] = Math.round(Math.max(35, c.fam[f] * 0.6)); }); var f0 = c.tactic.form; if (c.fam[f0] == null) c.fam[f0] = 35; });
  Object.keys(S.players).forEach(function (id) { var p = S.players[id]; p.sharp = Math.min(p.sharp, 45); });
};
G.preseasonMsg = function () {
  var S = G.S; if (S.user < 0) return;
  var c = S.clubs[S.user], fee = G.giraFee(c);
  if (!S.preseason || S.preseason.y !== S.year) G.seasonReset();
  S.preseason = { y: S.year, done: false, wk: 0 };
  var n = G.scheduleFriendlies(), fo = G.firstOfficial();
  G.msg('Preparador físico', 'Plan de pretemporada ' + G.seasonLabel(S.year), '<p>Arrancamos la pretemporada' + (fo ? ': el primer partido oficial es el <b>' + G.fmtDate(fo.day) + '</b>' : '') + '. Necesito que definas el plan; se aplica semana a semana hasta el debut:</p><ul>' + Object.keys(G.PRESEASON).map(function (k) { var o = G.PRESEASON[k]; return '<li><b>' + o.n + '</b>: ' + o.d + (k === 'gira' ? ' Ingreso estimado: <b>' + G.money(fee) + '</b>.' : '') + '</li>'; }).join('') + '</ul><p class="small">' + (n ? 'Te armé ' + n + ' amistoso' + (n > 1 ? 's' : '') + ' de preparación (están en el Calendario): sirven para sumar ritmo y probar variantes, y no cuentan para nada oficial. ' : '') + 'Mientras no elijas, trabajamos con el plan equilibrado.</p>', true, { act: 'pretemp' });
};
/* Amistosos de pretemporada: uno por semana antes del debut (hasta 4), ante rivales libres esos días */
G.scheduleFriendlies = function () {
  var S = G.S, fo = G.firstOfficial(); if (!fo) return 0;
  var u = S.user, uc = S.clubs[u], busy = function (cid, d) { return S.fixtures.some(function (f) { return (f.h === cid || f.a === cid) && Math.abs(f.day - d) <= 2; }); };
  var days = []; for (var d = S.day + 7; d <= fo.day - 4 && days.length < 4; d += 7) days.push(d);
  var us = G.clubStrength(uc), used = {};
  days.forEach(function (d, i) {
    var want = i % 3 === 0 ? 3 : i % 3 === 1 ? -3 : 0; // uno más fuerte, uno más débil, uno parejo
    var cand = S.clubs.filter(function (c) { return c.id !== u && !used[c.id] && (c.div === 0 || c.div === 1 || c.div === 3 || c.div === 4) && !busy(c.id, d); });
    if (!cand.length) return;
    cand.sort(function (a, b) { return Math.abs(G.clubStrength(a) - us - want) - Math.abs(G.clubStrength(b) - us - want); });
    var o = cand[G.ri(0, Math.min(3, cand.length - 1))]; used[o.id] = 1;
    G.addFx({ comp: 'AMI', r: i + 1, day: d, h: i % 2 ? o.id : u, a: i % 2 ? u : o.id });
  });
  return days.length;
};
G.giraFee = function (c) { return Math.round(c.rep * c.rep * 55 / 10000) * 10000; };
G.applyPreseason = function (k, auto) {
  var S = G.S, c = S.clubs[S.user], out = '';
  if (!S.preseason || S.preseason.done) return '';
  S.preseason.done = true; S.preseason.k = k;
  if (k === 'gira') { var fee = G.giraFee(c); G.income(c, 'Amistosos', fee); out = 'Ingreso por la gira: ' + G.money(fee) + '. '; }
  var fo = G.firstOfficial(), wl = fo ? Math.max(0, Math.ceil((fo.day - S.day) / 7)) : 0;
  out += 'Plan elegido: ' + G.PRESEASON[k].n.toLowerCase() + '. ' + (wl ? 'Se aplica semana a semana hasta el debut (' + Math.min(5, wl) + ' semana' + (wl > 1 ? 's' : '') + ' de trabajo).' : 'Ya no queda tiempo de pretemporada.');
  if (auto) G.msg('Preparador físico', 'Pretemporada: plan equilibrado', 'Como no elegiste un plan, seguimos con el equilibrado.', false);
  return out;
};
/* cada lunes de la pretemporada: trabajo de la semana según el plan (el equilibrado mientras no se elija) */
G.preseasonWeek = function () {
  var S = G.S, P = S.preseason; if (!P || P.y !== S.year || P.over || P.wk == null || S.user < 0) return; // wk == null: partida vieja, ya aplicada de una vez
  var fo = G.firstOfficial(); if (!fo || S.day >= fo.day) { P.over = true; return; }
  if ((P.wk || 0) >= 5) return;
  P.wk = (P.wk || 0) + 1;
  var c = S.clubs[S.user], k = P.k || 'equilibrada', w = G.PRE_WEEK[k], form = c.tactic.form, inj = [];
  c.fam[form] = Math.min(100, (c.fam[form] || 30) + w.fam * (0.6 + G.sv(c, 'AT', 'tac') / 25));
  G.squadOf(c).forEach(function (p) {
    if (p.inj) return;
    p.sharp = Math.min(100, p.sharp + w.sharp); p.morale = G.clamp(p.morale + w.mor, 5, 100);
    if (w.inj && G.rand() < w.inj * (p.hid.inj / 10)) { var d = G.ri(4, 14); p.inj = { n: G.pick(['Sobrecarga muscular', 'Contractura', 'Molestias en el aductor']), d: d }; inj.push(G.fullname(p) + ' (' + d + ' días)'); }
  });
  var ps = G.squadOf(c), sh = Math.round(ps.reduce(function (s, p) { return s + p.sharp; }, 0) / Math.max(1, ps.length));
  G.msg('Preparador físico', 'Pretemporada: semana ' + P.wk, 'Trabajamos con el plan <b>' + G.esc(G.PRESEASON[k].n.toLowerCase()) + '</b>. Familiaridad con el ' + form + ': <b>' + Math.round(c.fam[form]) + '%</b>. Ritmo de juego promedio: <b>' + sh + '%</b>.' + (inj.length ? ' Lesionados: ' + G.esc(inj.join(', ')) + '.' : '') + ' Faltan ' + Math.max(1, Math.ceil((fo.day - S.day) / 7)) + ' semana(s) para el debut.', !!inj.length);
};
// si llega el primer partido sin elegir, queda el plan equilibrado
G.preseasonCheck = function () {
  var S = G.S; if (!S.preseason || S.preseason.done || S.preseason.y !== S.year || S.user < 0) return;
  var fx = G.firstOfficial();
  if (fx && S.day >= fx.day) { G.applyPreseason('equilibrada', true); S.inbox.forEach(function (m) { if (m.act === 'pretemp') { m.done = true; m.result = 'Se aplicó el plan equilibrado.'; } }); }
};

/* ---------- REUNIONES CON LA DIRECTIVA ----------
   Cada pedido se puede hacer una vez por temporada. */
G.BOARD_REQ = {
  fichajes: { n: 'Pedir más presupuesto de fichajes', d: 'Si aceptan, suman plata para comprar. Si rechazan, la confianza baja.' },
  instalaciones: { n: 'Mejorar las instalaciones de entrenamiento', d: 'Los jugadores progresan más rápido. El club paga la obra.' },
  cantera: { n: 'Invertir en la cantera', d: 'Mejores juveniles en las próximas camadas. El club paga la inversión.' },
  respaldo: { n: 'Pedir respaldo público', d: 'Solo si la confianza está baja. Te da aire, pero se usa una vez.' }
};
G.boardCost = function (c, k) { var lv = k === 'instalaciones' ? c.facil : c.youth; return Math.round((250000 + lv * lv * 9000) * (0.6 + c.rep / 100) / 10000) * 10000; };
G.boardState = function () {
  var S = G.S; if (!S.board || S.board.y !== S.year) S.board = { y: S.year, used: {} };
  return S.board;
};
G.boardAvail = function (k) {
  var S = G.S, c = S.clubs[S.user], B = G.boardState();
  if (B.used[k]) return 'Ya lo pediste esta temporada (' + B.used[k] + ').';
  if (k === 'instalaciones' && c.facil >= 20) return 'Las instalaciones ya son de primer nivel.';
  if (k === 'cantera' && c.youth >= 20) return 'La cantera ya es de primer nivel.';
  if (k === 'respaldo' && c.conf >= 45) return 'Disponible solo cuando la confianza baja de 45%.';
  return '';
};
G.boardRequest = function (k) {
  var S = G.S, c = S.clubs[S.user], B = G.boardState(), why = G.boardAvail(k), r;
  if (why) return why;
  var bill = G.wageBill(c) * 52;
  if (k === 'fichajes') {
    var p = G.clamp(0.15 + (c.conf - 50) / 60 + (c.bal > bill * 0.5 ? 0.2 : c.bal < 0 ? -0.3 : 0) + (G.objPosOf(c.id) && G.objPosOf(c.id) <= c.objPos ? 0.1 : -0.05), 0.05, 0.85);
    if (G.rand() < p) { var add = Math.max(100000, Math.round(Math.max(0, c.bal) * 0.12 / 10000) * 10000); c.tBud += add; B.used[k] = 'aprobado'; r = 'La directiva aprobó ' + G.money(add) + ' más para fichajes.'; }
    else { c.conf = G.clamp(c.conf - 5, 0, 100); B.used[k] = 'rechazado'; r = 'La directiva rechazó el pedido: "No es el momento". La confianza bajó un poco.'; }
  } else if (k === 'instalaciones' || k === 'cantera') {
    var cost = G.boardCost(c, k), ok = c.conf >= 50 && c.bal > cost * 1.5;
    if (ok) { G.expense(c, k === 'instalaciones' ? 'Obras' : 'Cantera', cost); if (k === 'instalaciones') c.facil++; else c.youth++; B.used[k] = 'aprobado'; r = 'Aprobado. Se invierten ' + G.money(cost) + '. ' + (k === 'instalaciones' ? 'Instalaciones: ' + c.facil + '/20.' : 'Cantera: ' + c.youth + '/20.'); }
    else { c.conf = G.clamp(c.conf - 2, 0, 100); B.used[k] = 'rechazado'; r = c.conf < 50 ? 'Rechazado: la directiva no confía lo suficiente en el proyecto (hace falta 50% de confianza).' : 'Rechazado: el club no tiene caja suficiente (hace falta ' + G.money(Math.round(cost * 1.5)) + ').'; }
  } else if (k === 'respaldo') {
    c.conf = G.clamp(c.conf + 10, 0, 100); B.used[k] = 'otorgado'; r = 'El presidente te respaldó públicamente. La confianza subió, pero no habrá una segunda vez esta temporada.';
  }
  G.msg('Directiva', G.BOARD_REQ[k].n, '<p>' + G.esc(r) + '</p>', false);
  return r;
};
