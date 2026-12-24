/* Dirigentes, segunda parte (club del usuario).

   1) Intimación por sueldos. Si los sueldos llevan más de dos meses atrasados (ocho semanas), los jugadores con
      más cartel empiezan a intimar al club por carta documento: si no se les paga, quedan libres. Las opciones:
      pagarle a él lo que se le debe (el resto del plantel lo ve y se enoja un poco), ofrecerle un plan de pagos
      (acepta o no según su ánimo, su profesionalismo y lo que quiera al club) o dejarlo ir gratis. Como mucho
      una intimación cada tres semanas. Si no se responde en una semana, queda libre. */

G.intimWeek = function (c) {
  var S = G.S;
  if (!c.arr || c.arr < 8) return;
  if (c.intimD && S.day - c.intimD < 21) return;
  var pend = S.inbox.some(function (m) { return m.fn === 'intim' && !m.done; }); if (pend) return;
  var sq = G.squadOf(c).filter(function (p) { return !p.loan && p.contract && !p.inPlan; });
  var cand = sq.sort(function (a, b) { return G.ovr(b) - G.ovr(a); }).slice(0, 8).filter(function (p) { return G.rand() < 0.25 + (p.hid.amb - 10) * 0.03 + (60 - p.morale) / 200; })[0];
  if (!cand) return;
  c.intimD = S.day;
  var debt = Math.round((cand.wage || 0) * c.arr / 1000) * 1000;
  G.msg('Abogado del club', 'Carta documento de ' + G.fullname(cand), '<p>' + G.esc(G.fullname(cand)) + ' intimó al club por carta documento: le debemos <b>' + c.arr + ' semanas</b> de sueldo (' + G.money(debt) + '). Si no le pagamos, puede considerarse despedido y quedar <b>libre</b>, sin que cobremos nada.</p>' +
    '<p>Podemos pagarle lo que se le debe (el resto del plantel lo va a ver), ofrecerle un plan de pagos (puede aceptar o no) o dejarlo ir. Tenemos una semana para responder.</p>', true,
    { act: 'opt', fn: 'intim', pid: cand.id, debt: debt, d0: S.day, opts: [['Pagarle lo adeudado (' + G.money(debt) + ')', 'pay'], ['Ofrecerle un plan de pagos', 'plan'], ['Dejarlo ir libre', 'free']] });
};
G.intimFree = function (p, why) {
  var S = G.S, c = S.clubs[p.club], n = G.fullname(p);
  G.releasePlayer(p);
  if (c) G.news(n + ' quedó libre de ' + c.n + ' después de intimar al club por sueldos atrasados.');
  if (G.vestLog) G.vestLog(n + ' se fue libre por los sueldos atrasados.');
  return n + ' ' + why;
};
G.OPTH.intim = function (m, k) {
  var S = G.S, c = S.clubs[S.user], p = S.players[m.pid];
  if (!p || p.club !== S.user) return { txt: 'El jugador ya no está en el club.' };
  if (k === 'pay') {
    G.expense(c, 'Sueldos', m.debt);
    p.morale = G.clamp(p.morale + 6, 5, 100);
    G.squadOf(c).forEach(function (q) { if (q !== p) q.morale = G.clamp(q.morale - 1.5, 5, 100); });
    return { txt: 'Le pagaste a ' + G.fullname(p) + ' lo que se le debía y retiró la intimación. En el vestuario hay quienes preguntan por qué a él sí y a ellos no.' };
  }
  if (k === 'plan') {
    var ch = 0.35 + (p.hid.prof - 10) * 0.03 + (p.morale - 50) / 150 + Math.min(4, (G.S.day - (p.joined || G.S.day)) / 365) * 0.04 - (p.hid.amb - 10) * 0.02;
    if (G.rand() < G.clamp(ch, 0.1, 0.85)) {
      p.inPlan = 1; G.expense(c, 'Sueldos', Math.round(m.debt * 0.25 / 1000) * 1000);
      return { txt: G.fullname(p) + ' aceptó el plan de pagos: se le pagó una primera cuota y el resto en cuotas. Se queda.' };
    }
    return { txt: G.intimFree(p, 'rechazó el plan de pagos y quedó libre. Se fue sin que el club cobre nada.') };
  }
  return { txt: G.intimFree(p, 'quedó libre. El club se ahorra la deuda, pero pierde al jugador sin cobrar nada.') };
};
// si no se responde en una semana, queda libre
G.intimDaily = function () {
  var S = G.S;
  S.inbox.forEach(function (m) {
    if (m.fn !== 'intim' || m.done || S.day - m.d0 < 7) return;
    var p = S.players[m.pid]; m.done = true;
    m.result = p && p.club === S.user ? G.intimFree(p, 'quedó libre: el club no respondió la intimación.') : 'El jugador ya no está en el club.';
  });
  var c = S.clubs[S.user]; if (c && !c.arr) G.squadOf(c).forEach(function (p) { if (p.inPlan) delete p.inPlan; });
};
G.WEEKLY = G.WEEKLY || []; G.WEEKLY.push(G.intimWeek);
G.DAILY = G.DAILY || []; G.DAILY.push(G.intimDaily);
