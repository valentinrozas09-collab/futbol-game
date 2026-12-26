/* Dirigentes (club del usuario): elecciones cada tres años, promesas de campaña que se cumplen o no y sueldos
   atrasados que pegan en el vestuario. */
G.ELEC_Y0 = 2027;
G.isElecYear = function (y) { return y >= G.ELEC_Y0 && (y - G.ELEC_Y0) % 3 === 0; };
G.PROMISES = {
  ref: ['traer refuerzos para el plantel', 'Refuerzos'],
  deuda: ['ordenar las cuentas y pagar los sueldos al día', 'Cuentas ordenadas'],
  obra: ['mejorar el predio y las instalaciones', 'Obras en el predio'],
  pibes: ['apostar por las inferiores', 'Inversión en inferiores']
};
G.dirName = function () { var pool = G.NAMES.es; return G.pick(pool.f) + ' ' + G.pick(pool.l); };
G.presOf = function (c) { if (!c.pres) c.pres = { n: G.dirName(), since: G.S.year - G.ri(0, 2) }; return c.pres; };
G.dirDaily = function (o) {
  var S = G.S, c = S.clubs[S.user]; if (!c) return;
  G.presOf(c);
  if (G.isElecYear(o.y) && o.m === 10 && o.d === 15) G.campaign(c);
  if (G.isElecYear(o.y) && o.m === 11 && o.d === 30 && c.elec && c.elec.y === o.y && !c.elec.done) G.vote(c);
  if (o.m === 7 && o.d === 1 && c.promise && c.promise.y === o.y) G.checkPromise(c);
};
G.campaign = function (c) {
  var S = G.S, ks = G.shuffle(Object.keys(G.PROMISES)), pres = G.presOf(c);
  var on = G.dirName(), tries = 0; while (on.split(' ').pop() === pres.n.split(' ').pop() && tries++ < 10) on = G.dirName();
  c.elec = { y: S.year, off: { n: pres.n, k: ks[0] }, opp: { n: on, k: ks[1] }, back: null, done: false };
  var e = c.elec;
  G.msg('Directiva', 'Elecciones en ' + c.n, '<p>El 30 de noviembre hay elecciones en el club. Se presentan dos listas:</p><ul>' +
    '<li><b>Oficialismo</b>, encabezado por ' + G.esc(e.off.n) + ' (presidente desde ' + pres.since + '): promete ' + G.PROMISES[e.off.k][0] + '.</li>' +
    '<li><b>Oposición</b>, encabezada por ' + G.esc(e.opp.n) + ': promete ' + G.PROMISES[e.opp.k][0] + '.</li></ul>' +
    '<p>Cuentan los resultados, el humor de la hinchada y cómo están las cuentas. Si apoyás a una lista y gana, te lo van a reconocer; si pierde, la nueva conducción no te debe nada. No meterte es más seguro, pero una conducción nueva siempre mira con desconfianza al técnico que heredó.</p>', true,
    { act: 'opt', fn: 'elec', opts: [['Apoyar al oficialismo', 'off'], ['Apoyar a la oposición', 'opp'], ['No meterme', 'none']] });
};
G.OPTH.elec = function (m, k) {
  var c = G.S.clubs[G.S.user]; if (!c.elec || c.elec.done) return { err: 'Las elecciones ya pasaron.' };
  c.elec.back = k;
  return { txt: k === 'off' ? 'Apoyaste públicamente al oficialismo.' : k === 'opp' ? 'Apoyaste públicamente a la oposición. Al oficialismo no le gustó.' : 'Dijiste que tu trabajo es dirigir y que no te metés en la política del club.' };
};
G.offChance = function (c) {
  var bill = G.wageBill(c);
  return G.clamp(0.4 + (G.fansOf(c) - 50) / 100 * 0.7 + (G.meetsObj(c) ? 0.12 : -0.08) + (c.bal > bill * 4 ? 0.1 : c.bal < 0 ? -0.15 : 0) + (c.arr ? -0.1 : 0), 0.12, 0.88);
};
G.vote = function (c) {
  var S = G.S, e = c.elec, offWins = G.rand() < G.offChance(c), w = offWins ? e.off : e.opp, txt = '';
  e.done = true; e.win = offWins ? 'off' : 'opp';
  if (e.back === (offWins ? 'off' : 'opp')) { c.conf = G.clamp(c.conf + 10, 0, 100); txt = 'Ganó la lista que apoyaste: la confianza en vos subió.'; }
  else if (e.back && e.back !== 'none') { c.conf = Math.min(c.conf, 40); txt = (offWins ? 'Ganó el oficialismo y no se olvida de que apoyaste a la oposición' : 'Ganó la lista que no apoyaste: la nueva conducción no te debe nada') + '. La confianza quedó en ' + Math.round(c.conf) + '%.'; }
  else if (!offWins) { c.conf = Math.round(c.conf * 0.8); txt = 'Hay conducción nueva: te miran con desconfianza y la confianza bajó a ' + Math.round(c.conf) + '%.'; }
  else txt = 'Sigue la misma conducción: nada cambia para vos.';
  if (!offWins) c.pres = { n: w.n, since: S.year + 1 };
  c.promise = { k: w.k, y: S.year + 1, by: w.n };
  G.news((offWins ? G.esc(w.n) + ' fue reelecto' : G.esc(w.n) + ' ganó las elecciones') + ' en ' + c.n + '. Prometió ' + G.PROMISES[w.k][0] + '.');
  G.msg('Directiva', 'Resultado de las elecciones', '<p>' + (offWins ? 'Ganó el oficialismo: ' + G.esc(w.n) + ' sigue al frente del club.' : 'Ganó la oposición: ' + G.esc(w.n) + ' es el nuevo presidente.') + '</p><p>' + txt + '</p><p>Su promesa de campaña: <b>' + G.PROMISES[w.k][0] + '</b>. Se va a ver si la cumple antes de mitad del año que viene.</p>', true);
};
// ¿se cumplió la promesa? Depende de cómo estén las cuentas del club
G.checkPromise = function (c) {
  var S = G.S, pr = c.promise, bill = G.wageBill(c), ok, txt;
  c.promise = null;
  if (pr.k === 'ref') { ok = c.bal > bill * 6; if (ok) { var add = Math.max(100000, Math.round(c.bal * 0.1 / 10000) * 10000); c.tBud += add; txt = 'La directiva habilitó ' + G.money(add) + ' más para fichajes.'; } }
  else if (pr.k === 'deuda') { ok = c.bal >= 0 && !c.arr; txt = ok ? 'Las cuentas están en orden y los sueldos se pagan al día.' : ''; }
  else if (pr.k === 'obra') { ok = c.bal > bill * 8 && c.facil < 20; if (ok) { c.facil++; G.expense(c, 'Obras', Math.round(bill * 3)); txt = 'Se inauguraron mejoras en el predio (instalaciones ' + c.facil + ').'; } }
  else { ok = c.bal > bill * 4 && c.youth < 20; if (ok) { c.youth++; txt = 'Se invirtió en las inferiores (cantera ' + c.youth + ').'; } }
  if (ok) {
    G.fansAdd(c, 'res', 2);
    G.msg('Directiva', 'Promesa cumplida', '<p>' + G.esc(pr.by) + ' cumplió lo que prometió en la campaña: ' + G.PROMISES[pr.k][0] + '. ' + txt + '</p>', false);
  } else {
    G.fansAdd(c, 'res', -4);
    G.squadOf(c).forEach(function (p) { p.morale = G.clamp(p.morale - 3, 5, 100); });
    if (G.vestLog) G.vestLog('La directiva no cumplió su promesa (' + G.PROMISES[pr.k][1].toLowerCase() + ') y el plantel lo siente.');
    G.msg('Directiva', 'Promesa incumplida', '<p>' + G.esc(pr.by) + ' había prometido ' + G.PROMISES[pr.k][0] + ', pero no se hizo. La hinchada lo reclama y en el vestuario hay malestar: bajó el ánimo del plantel.</p>', true);
  }
};

/* ---------- Sueldos atrasados ----------
   Con el club en rojo (y en el Ascenso, a veces con la caja floja) se atrasan los sueldos: cada semana baja el
   ánimo del plantel, más cuanto más dura. A la segunda semana el plantel reclama y elegís cómo responder; si
   pasan cinco semanas, no se presenta a entrenar. Se regulariza cuando el club recupera un colchón. */
G.arrearsWeek = function (c) {
  var S = G.S, bill = G.playerBill(c), sq = G.squadOf(c);
  if (c.arr) {
    if (c.bal >= bill * 2) {
      c.arr = 0; c.arrCalm = 0;
      sq.forEach(function (p) { p.morale = G.clamp(p.morale + 3, 5, 100); });
      G.msg('Directiva', 'Se pagaron los sueldos', '<p>La directiva regularizó los sueldos atrasados. El plantel respira.</p>', false);
      return;
    }
    c.arr++;
    var hit = Math.min(4, 1 + c.arr * 0.5) * (c.arrCalm > 0 ? 0.5 : 1);
    if (c.arrCalm > 0) c.arrCalm--;
    sq.forEach(function (p) { p.morale = G.clamp(p.morale - hit * ((p.contract ? p.contract.wage : 0) > bill / sq.length * 1.5 ? 1.3 : 1), 5, 100); });
    if (c.arr === 2) G.msg('Capitán', 'El plantel reclama los sueldos', '<p>Míster, hace semanas que no cobramos. El grupo está caliente y quiere saber qué va a pasar.</p>', true,
      { act: 'opt', fn: 'arr', opts: [['Dar la cara y pedir paciencia', 'face'], ['Presionar a la directiva', 'push'], ['Ponerme del lado de la directiva', 'board']] });
    if (c.arr === 5) {
      sq.forEach(function (p) { p.morale = G.clamp(p.morale - 5, 5, 100); p.sharp = Math.max(0, p.sharp - 6); });
      G.news('El plantel de ' + c.n + ' no se presentó a entrenar por los sueldos atrasados.');
      G.msg('Prensa', 'El plantel no se presentó a entrenar', '<p>Por los sueldos atrasados, los jugadores no se presentaron a entrenar esta semana. Se pierde ritmo y el clima es pesado.</p>', true);
    }
    return;
  }
  var poor = (c.div === 3 || c.div === 4) && c.bal < bill * 3 && G.rand() < 0.04;
  if (c.bal < -bill || (c.bal < 0 && G.rand() < 0.5) || poor) {
    c.arr = 1;
    G.msg('Directiva', 'Sueldos atrasados', '<p>Este mes no alcanza para pagar los sueldos completos. La directiva pide paciencia y promete regularizar "en cuanto entre plata". Si se estira, el vestuario lo va a sentir.</p>', true);
  }
};
G.OPTH.arr = function (m, k) {
  var S = G.S, c = S.clubs[S.user], v = G.vestState ? G.vestState() : { auth: 50 }, cap = G.clubCaptain(c);
  if (!c.arr) return { txt: 'Los sueldos ya se pagaron.' };
  if (k === 'face') {
    var ok = v.auth >= 50 || (cap && cap.a.ldr >= 14);
    if (ok) { c.arrCalm = 3; return { txt: 'El grupo valoró que des la cara: durante tres semanas el malestar pega la mitad.' }; }
    G.squadOf(c).forEach(function (p) { p.morale = G.clamp(p.morale - 2, 5, 100); });
    return { txt: 'Pediste paciencia, pero el grupo no te creyó: no tenés tanta autoridad en el vestuario.' };
  }
  if (k === 'push') {
    c.conf = G.clamp(c.conf - 5, 0, 100);
    if (G.rand() < 0.55) { var w = G.playerBill(c) * 2; G.expense(c, 'Sueldos', w); c.arr = 0; G.squadOf(c).forEach(function (p) { p.morale = G.clamp(p.morale + 4, 5, 100); }); return { txt: 'La directiva se enojó, pero consiguió la plata (' + G.money(w) + ') y pagó lo adeudado. El plantel te lo agradece.' }; }
    return { txt: 'Presionaste a la directiva, que se molestó y no consiguió la plata. Los sueldos siguen atrasados.' };
  }
  c.conf = G.clamp(c.conf + 3, 0, 100);
  G.squadOf(c).forEach(function (p) { p.morale = G.clamp(p.morale - 5, 5, 100); });
  return { txt: 'Te pusiste del lado de la directiva: arriba lo agradecieron, pero el vestuario lo tomó como una traición.' };
};
U.dirBox = function (c) {
  var pr = G.presOf(c), e = c.elec, ny = G.S.year; while (!G.isElecYear(ny) || (e && e.y === ny && e.done)) ny++;
  return '<div class="small" style="margin-top:6px">Presidente: <b>' + G.esc(pr.n) + '</b> · próximas elecciones: noviembre de ' + ny + '</div>' +
    (c.promise ? '<div class="small mute">Promesa de campaña: ' + G.PROMISES[c.promise.k][0] + ' (se evalúa en julio de ' + c.promise.y + ')</div>' : '') +
    (c.arr ? '<div class="small" style="color:var(--red)">Sueldos atrasados: ' + c.arr + ' semana' + (c.arr > 1 ? 's' : '') + '</div>' : '');
};
