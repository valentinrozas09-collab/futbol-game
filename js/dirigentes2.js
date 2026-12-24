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

/* 2) Asamblea y balance. Cada 15 de septiembre hay asamblea de socios para aprobar el balance del año. Votan
      según cómo vienen las cuentas (resultado de la temporada y caja), el humor de la hinchada y la campaña. Si se
      aprueba, la comisión directiva sale fortalecida; si se rechaza, queda débil: recorta el presupuesto de
      fichajes y el oficialismo llega peor a las próximas elecciones.
   3) Caja vacía. Cuando el club se queda sin plata (en rojo y sin colchón), la directiva propone cómo salir:
      una rifa y colecta entre los socios (junta según la hinchada y su humor), vender al jugador que más vale
      (venta apurada, con el mercado abierto) o pedir un adelanto de la televisión (plata ahora, que se descuenta
      en cuotas durante las próximas 20 semanas). Como mucho una vez cada cuatro meses. */
G.assemblyDaily = function (o) {
  var S = G.S, c = S.clubs[S.user]; if (!c || o.m !== 9 || o.d !== 15 || c.asmY === S.year) return;
  c.asmY = S.year;
  var bill = G.wageBill(c), sf = c.seasonFin || { inc: 0, exp: 0 }, res = sf.inc - sf.exp, fans = G.fansOf ? G.fansOf(c) : 50;
  var ch = G.clamp(0.55 + (res > 0 ? 0.15 : -0.15) + (c.bal > bill * 6 ? 0.1 : c.bal < 0 ? -0.2 : 0) + (fans - 50) / 160 + (c.arr ? -0.15 : 0), 0.12, 0.92);
  var ok = G.rand() < ch, yes = Math.round(ch * 100 + G.rf(-8, 8)), no = 100 - yes;
  if (!ok && yes > 50) { yes = 50 - G.ri(1, 6); no = 100 - yes; } if (ok && yes < 50) { yes = 50 + G.ri(1, 6); no = 100 - yes; }
  var pres = G.presOf ? G.presOf(c).n : 'el presidente';
  if (ok) {
    c.conf = G.clamp(c.conf + 2, 0, 100);
    G.msg('Directiva', 'La asamblea aprobó el balance', '<p>Los socios aprobaron el balance con el <b>' + yes + '%</b> de los votos (resultado del año: ' + G.money(res) + ', caja: ' + G.money(c.bal) + '). ' + G.esc(pres) + ' sale fortalecido y te respalda.</p>', false);
  } else {
    var cut = Math.round(c.tBud * 0.25 / 10000) * 10000; c.tBud -= cut; c.balRej = S.year;
    if (G.fansAdd) G.fansAdd(c, 'res', -2);
    G.news('En una asamblea caliente, los socios de ' + c.n + ' rechazaron el balance.');
    G.msg('Directiva', 'La asamblea rechazó el balance', '<p>Asamblea caliente: el balance se rechazó con el <b>' + no + '%</b> de los votos (resultado del año: ' + G.money(res) + ', caja: ' + G.money(c.bal) + ').</p><p>La comisión directiva queda débil: recortó ' + G.money(cut) + ' del presupuesto de fichajes y el oficialismo llega peor a las próximas elecciones.</p>', true);
  }
};
// el rechazo pesa en las elecciones del año siguiente
(function () {
  var base = G.offChance;
  if (base) G.offChance = function (c) { var r = base.apply(this, arguments); return c.balRej && G.S.year - c.balRej <= 1 ? Math.max(0.08, r - 0.12) : r; };
})();
G.cashDaily = function (o) {
  var S = G.S, c = S.clubs[S.user]; if (!c) return;
  var bill = G.wageBill(c);
  if (c.tvAdv && c.tvAdv.n > 0 && G.dateOf(S.day).wd === 1) { G.expense(c, 'Adelanto de TV', c.tvAdv.q); c.tvAdv.n--; }
  if (c.bal > -bill || (c.cashD && S.day - c.cashD < 120)) return;
  if (S.inbox.some(function (m) { return m.fn === 'cash' && !m.done; })) return;
  c.cashD = S.day;
  var fans = G.fansOf ? G.fansOf(c) : 50, rifa = Math.round(bill * (1.5 + fans / 30) / 1000) * 1000;
  var top = G.squadOf(c).filter(function (p) { return !p.loan; }).sort(function (a, b) { return b.value - a.value; })[0];
  var fee = top ? Math.round(top.value * 0.75 / 10000) * 10000 : 0, adv = Math.round(bill * 8 / 1000) * 1000;
  var opts = [['Rifa y colecta de los socios (unos ' + G.money(rifa) + ')', 'rifa'], ['Adelanto de la televisión (' + G.money(adv) + ', se descuenta en 20 semanas)', 'tv']];
  if (top && G.windowOpen()) opts.splice(1, 0, ['Vender a ' + G.pname(top) + ' (' + G.money(fee) + ')', 'sell']);
  G.msg('Directiva', 'La caja está vacía', '<p>No hay plata: el club está en <b>' + G.money(c.bal) + '</b> y no alcanza para los gastos de todos los días. La comisión directiva propone una salida y quiere saber qué pensás.</p>' +
    '<p>Una rifa y colecta entre los socios depende de cuánto acompañe la gente; vender al que más vale' + (G.windowOpen() ? ' (' + G.esc(G.fullname(top)) + ') sería una venta apurada, por menos de lo que vale' : ' no se puede ahora: el mercado está cerrado') + '; el adelanto de la televisión da aire ya, pero después se descuenta.</p>', true,
    { act: 'opt', fn: 'cash', pid: top ? top.id : -1, fee: fee, rifa: rifa, adv: adv, opts: opts });
};
G.OPTH.cash = function (m, k) {
  var S = G.S, c = S.clubs[S.user];
  if (k === 'rifa') {
    var fans = G.fansOf ? G.fansOf(c) : 50, got = Math.round(m.rifa * G.rf(0.6, 1.25) * (0.7 + fans / 170) / 1000) * 1000;
    G.income(c, 'Rifa y colecta', got);
    if (G.fansAdd) G.fansAdd(c, 'res', 1);
    return { txt: 'La rifa y la colecta juntaron ' + G.money(got) + '. Los socios pusieron el hombro.' };
  }
  if (k === 'sell') {
    var p = S.players[m.pid]; if (!p || p.club !== S.user) return { err: 'El jugador ya no está en el club.' };
    if (!G.windowOpen()) return { err: 'El mercado ya cerró.' };
    var buyer = S.clubs.filter(function (x) { return x.id !== c.id && x.div !== 2 && x.rep >= c.rep - 5 && x.tBud >= m.fee * 0.6; }).sort(function (a, b) { return b.tBud - a.tBud; })[0];
    if (!buyer) return { err: 'Ningún club puede pagar lo que piden por él.' };
    G.sellPlayer(p, buyer, m.fee);
    if (G.fansAdd) G.fansAdd(c, 'res', -1);
    if (G.vestLog) G.vestLog('La directiva vendió a ' + G.fullname(p) + ' para pagar las deudas.');
    return { txt: 'Se vendió a ' + G.fullname(p) + ' a ' + buyer.n + ' por ' + G.money(m.fee) + '. Duele, pero entra aire.' };
  }
  G.income(c, 'Adelanto de TV', m.adv); c.tvAdv = { n: 20, q: Math.round(m.adv * 1.15 / 20 / 100) * 100 };
  return { txt: 'Entró el adelanto de la televisión: ' + G.money(m.adv) + '. Durante 20 semanas se descuentan ' + G.money(c.tvAdv.q) + ' por semana.' };
};
G.DAILY.push(G.assemblyDaily, G.cashDaily);
