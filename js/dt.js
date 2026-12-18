/* Decisiones del DT: plan de partido, parte médico, conferencia de prensa,
   pretemporada y reuniones con la directiva. */

/* ---------- PLAN DE PARTIDO ----------
   S.plan = { fx, mark, zone, limits: {pid: minuto}, oppMot, claim, press }
   Vale solo para el partido fx; se borra después de jugarlo. */
G.planGet = function (fx) {
  var S = G.S;
  if (!S.plan || S.plan.fx !== fx.id) S.plan = { fx: fx.id, mark: null, zone: 'auto', limits: {}, oppMot: 0, claim: 0, press: null };
  return S.plan;
};
G.planFor = function (fx) {
  var S = G.S, pl = S.plan;
  if (!pl || pl.fx !== fx.id || (fx.h !== S.user && fx.a !== S.user)) return null;
  var lim = {}; Object.keys(pl.limits || {}).forEach(function (k) { lim[k] = pl.limits[k]; });
  return { side: fx.h === S.user ? 0 : 1, mark: pl.mark, zone: pl.zone, limits: lim, oppMot: pl.oppMot || 0 };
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
  var last = S.fixtures.filter(function (f) { return f.done && !f.cancel && (f.h === S.user || f.a === S.user); }).sort(function (a, b) { return b.day - a.day; }).slice(0, 4);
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
G.preseasonMsg = function () {
  var S = G.S; if (S.user < 0) return;
  var c = S.clubs[S.user], fee = G.giraFee(c);
  S.preseason = { y: S.year, done: false };
  G.msg('Preparador físico', 'Plan de pretemporada ' + G.seasonLabel(S.year), '<p>Antes de arrancar necesito que definas el plan de pretemporada:</p><ul>' + Object.keys(G.PRESEASON).map(function (k) { var o = G.PRESEASON[k]; return '<li><b>' + o.n + '</b>: ' + o.d + (k === 'gira' ? ' Ingreso estimado: <b>' + G.money(fee) + '</b>.' : '') + '</li>'; }).join('') + '</ul><p class="small">Si no elegís antes del primer partido, aplico el plan equilibrado.</p>', true, { act: 'pretemp' });
};
G.giraFee = function (c) { return Math.round(c.rep * c.rep * 55 / 10000) * 10000; };
G.applyPreseason = function (k, auto) {
  var S = G.S, c = S.clubs[S.user], ps = G.squadOf(c).filter(function (p) { return !p.inj; }), out = '';
  if (!S.preseason || S.preseason.done) return '';
  S.preseason.done = true; S.preseason.k = k;
  var form = c.tactic.form, fam = function (n) { c.fam[form] = Math.min(100, (c.fam[form] || 30) + n); };
  var hurt = function (prob) { var n = []; ps.forEach(function (p) { if (G.rand() < prob * (p.hid.inj / 10)) { var d = G.ri(4, 14); p.inj = { n: G.pick(['Sobrecarga muscular', 'Contractura', 'Molestias en el aductor']), d: d }; n.push(G.fullname(p) + ' (' + d + ' días)'); } }); return n; };
  var inj = [];
  if (k === 'fisica') { ps.forEach(function (p) { p.sharp = Math.max(p.sharp, 88); p.morale = G.clamp(p.morale - 2, 5, 100); }); fam(8); inj = hurt(0.06); }
  else if (k === 'tactica') { ps.forEach(function (p) { p.sharp = Math.max(p.sharp, 62); }); fam(35); }
  else if (k === 'gira') { var fee = G.giraFee(c); G.income(c, 'Amistosos', fee); ps.forEach(function (p) { p.sharp = Math.max(p.sharp, 80); p.morale = G.clamp(p.morale + 3, 5, 100); }); fam(6); inj = hurt(0.035); out = 'Ingreso por la gira: ' + G.money(fee) + '. '; }
  else { ps.forEach(function (p) { p.sharp = Math.max(p.sharp, 72); }); fam(15); }
  out += 'Pretemporada terminada (' + G.PRESEASON[k].n.toLowerCase() + '). Familiaridad con el ' + form + ': ' + Math.round(c.fam[form]) + '%.' + (inj.length ? ' Lesionados: ' + inj.join(', ') + '.' : '');
  if (auto) G.msg('Preparador físico', 'Pretemporada: plan equilibrado', 'Como no elegiste un plan, hicimos el equilibrado. ' + G.esc(out), false);
  return out;
};
// si llega el primer partido sin elegir, se aplica el plan equilibrado
G.preseasonCheck = function () {
  var S = G.S; if (!S.preseason || S.preseason.done || S.preseason.y !== S.year || S.user < 0) return;
  var fx = S.fixtures.filter(function (f) { return f.h === S.user || f.a === S.user; }).sort(function (a, b) { return a.day - b.day; })[0];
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
