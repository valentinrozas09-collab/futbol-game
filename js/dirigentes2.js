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
  var debt = Math.round((cand.contract ? cand.contract.wage : 0) * c.arr / 1000) * 1000;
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

/* 4) El dirigente que mete jugadores. Un dirigente con un amigo representante presiona:
      - Con el mercado abierto (una vez por mercado, a veces): te recomienda fichar a un jugador libre de su amigo,
        que no es mejor que lo que tenés y pide un sueldo inflado. Ficharlo deja contento al dirigente (sube la
        confianza de la directiva) pero pagás de más y en el vestuario se habla; probarlo una semana deja decidir
        según cómo rinda (si no da la talla, el dirigente se molesta un poco); negarse le cae mal.
      - Durante el torneo (una vez por año, a veces): pide que pongas de titular a un jugador del plantel que es
        de su representante amigo. Si aceptás, queda la promesa: tiene que ser titular en al menos dos de los
        próximos tres partidos oficiales; si se cumple, la directiva te respalda; si no, se enoja más que si te
        hubieras negado. */
G.dirFriendDaily = function (o) {
  var S = G.S, c = S.clubs[S.user]; if (!c || S.inbox.some(function (m) { return (m.fn === 'dirsign' || m.fn === 'dirxi') && !m.done; })) return;
  var who = G.dirName ? G.dirName() : 'Un dirigente';
  // fichaje recomendado
  var win = G.windowOpen(), wk = S.year + (o.m <= 3 ? 'a' : 'b');
  if (win && c.dirSignK !== wk && G.rand() < 0.012) {
    c.dirSignK = wk;
    var sq = G.squadOf(c), str = G.clubStrength(c);
    var all = Object.keys(S.players).map(function (k) { return S.players[k]; }).filter(function (q) { return q && !q.loan && q.age >= 22 && q.age <= 32 && G.ovr(q) >= str - 9 && G.ovr(q) <= str - 2; });
    var p = all.filter(function (q) { return q.club < 0; }).sort(function () { return G.rand() - 0.5; })[0] ||
      all.filter(function (q) { return q.club >= 0 && q.club !== c.id && S.clubs[q.club].rep < c.rep && S.clubs[q.club].div !== 2; }).sort(function () { return G.rand() - 0.5; })[0];
    if (!p) return;
    var fee = p.club >= 0 ? Math.round(p.value * G.rf(1.25, 1.5) / 10000) * 10000 : 0, from = p.club >= 0 ? S.clubs[p.club] : null;
    var wage = Math.round(Math.max(500, G.calcWage(p, c.rep)) * G.rf(1.5, 1.9) / 100) * 100;
    G.msg(who, 'Te recomiendo un jugador', '<p>Míster, soy ' + G.esc(who) + ', de la comisión directiva. Un amigo representa a <a data-p="' + p.id + '">' + G.esc(G.fullname(p)) + '</a> (' + G.POS_NAME[p.pos].toLowerCase() + ', ' + p.age + ' años), ' + (from ? 'que juega en ' + G.esc(from.n) + ' y se puede traer por ' + G.money(fee) : 'que está libre') + '. Le haría muy bien al club.</p><p>Pide ' + G.money(wage) + ' por semana. Si lo fichás, en la directiva no nos vamos a olvidar.</p>', true,
      { act: 'opt', fn: 'dirsign', pid: p.id, from: from ? from.id : -1, fee: fee, wage: wage, who: who, opts: [['Ficharlo', 'sign'], ['Probarlo una semana', 'trial'], ['No, gracias', 'no']] });
    return;
  }
  // titular recomendado
  if (!win && o.m >= 4 && o.m <= 10 && c.dirXiY !== S.year && G.rand() < 0.006 && G.leagueGames(c.id) >= 3) {
    var xi = (c.xi || []).map(function (s) { return s.id; });
    var q = G.squadOf(c).filter(function (x) { return xi.indexOf(x.id) < 0 && !x.inj && x.age >= 20 && G.available(x); }).sort(function () { return G.rand() - 0.5; })[0];
    if (!q) return;
    c.dirXiY = S.year;
    G.msg(who, 'Un pedido', '<p>Míster, le hablo con confianza. ' + G.esc(G.fullname(q)) + ' es representado por un amigo mío y está buscando club afuera: necesita minutos para que lo vean. ¿Lo podés poner de titular en los próximos partidos?</p><p>Le haría un favor a la directiva.</p>', true,
      { act: 'opt', fn: 'dirxi', pid: q.id, who: who, opts: [['Le prometo que va a jugar', 'ok'], ['Juega el que esté mejor', 'no']] });
  }
};
G.OPTH.dirsign = function (m, k) {
  var S = G.S, c = S.clubs[S.user], p = S.players[m.pid];
  if (!p || p.club !== (m.from == null ? -1 : m.from)) return { err: 'El jugador ya firmó con otro club.' };
  var sign = function () {
    if (p.club >= 0) G.sellPlayer(p, c, m.fee); else G.signPlayer(p, c, m.wage, 2, G.ROLES[G.expectedRole(p, c)]);
    p.contract.wage = m.wage; S.know[p.id] = 100;
    c.conf = G.clamp(c.conf + 6, 0, 100);
    G.squadOf(c).forEach(function (q) { if (q !== p && q.contract && q.contract.wage < m.wage && G.ovr(q) >= G.ovr(p)) q.morale = G.clamp(q.morale - 2, 5, 100); });
    if (G.vestLog) G.vestLog('Llegó ' + G.fullname(p) + ', recomendado por un dirigente. En el vestuario se habla de su sueldo.');
  };
  if (k === 'sign') { if (!G.windowOpen()) return { err: 'El mercado ya cerró.' }; sign(); return { txt: 'Fichaste a ' + G.fullname(p) + '. ' + m.who + ' quedó muy agradecido (la confianza de la directiva subió), pero cobra más que otros que juegan mejor y en el vestuario se nota.' }; }
  if (k === 'trial') {
    var sq = G.squadOf(c).filter(function (q) { return q.pos === p.pos; }).map(G.ovr).sort(function (a, b) { return b - a; }), ref = sq[1] || sq[0] || 0;
    if (G.ovr(p) >= ref - 1) { if (!G.windowOpen()) return { err: 'El mercado ya cerró.' }; sign(); c.conf = G.clamp(c.conf - 2, 0, 100); return { txt: 'Lo probaste una semana y anduvo bien: lo fichaste. El dirigente contento, y esta vez con razón.' }; }
    c.conf = G.clamp(c.conf - 2, 0, 100);
    return { txt: 'Lo probaste una semana y no da la talla para el plantel. Le dijiste que no; ' + m.who + ' no quedó del todo conforme.' };
  }
  c.conf = G.clamp(c.conf - 4, 0, 100);
  return { txt: 'Le dijiste que no. ' + m.who + ' no lo tomó bien: en la directiva hay uno menos que te banca.' };
};
G.OPTH.dirxi = function (m, k) {
  var S = G.S, c = S.clubs[S.user], p = S.players[m.pid];
  if (!p || p.club !== S.user) return { txt: 'El jugador ya no está en el club.' };
  if (k === 'ok') { c.dirXi = { pid: p.id, n: 0, st: 0, who: m.who }; return { txt: 'Le prometiste minutos a ' + G.fullname(p) + ': tiene que ser titular en al menos dos de los próximos tres partidos oficiales.' }; }
  c.conf = G.clamp(c.conf - 3, 0, 100);
  return { txt: 'Le dijiste que juega el que esté mejor. ' + m.who + ' entendió, pero no le gustó.' };
};
// seguimiento de la promesa
(function () {
  var ar = G.applyResult;
  G.applyResult = function (fx, m) {
    var r = ar.apply(this, arguments), S = G.S, c = S.clubs[S.user], P = c && c.dirXi;
    if (!P || fx.comp === 'AMI' || (fx.h !== S.user && fx.a !== S.user)) return r;
    var side = m.sides[fx.h === S.user ? 0 : 1], started = side.on.concat(side.gone || []).some(function (s) { return s.id === P.pid && (s.on || 0) === 0; });
    P.n++; if (started) P.st++;
    if (P.st >= 2 || P.n >= 3) {
      var p = S.players[P.pid], n = p ? G.fullname(p) : 'el jugador';
      if (P.st >= 2) { c.conf = G.clamp(c.conf + 5, 0, 100); G.msg(P.who, 'Gracias, míster', '<p>Vi que ' + G.esc(n) + ' está jugando. No me voy a olvidar: en la directiva tenés un amigo.</p>', false); }
      else { c.conf = G.clamp(c.conf - 6, 0, 100); G.msg(P.who, 'Me fallaste', '<p>Me prometiste que ' + G.esc(n) + ' iba a jugar y no cumpliste. Esto se habla en la directiva.</p>', true); }
      c.dirXi = null;
    }
    return r;
  };
})();
G.DAILY.push(G.dirFriendDaily);
