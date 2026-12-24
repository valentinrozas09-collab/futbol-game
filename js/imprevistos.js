/* Situaciones imprevistas en el plantel (además de la indisciplina y las peleas que ya maneja el vestuario):
   - un jugador se niega a renovar;
   - un titular cargado pide descanso;
   - un juvenil sorprende en los entrenamientos (estirón real de nivel);
   - un club grande hace una oferta inesperada por un titular;
   - un jugador pide permiso por un problema familiar;
   - un veterano anuncia su retiro antes de fin de año (se lo puede convencer o despedir).
   Cada una llega como mensaje con opciones y tiene consecuencias reales. Como máximo, un imprevisto por semana. */

G.surpriseDue = function () { var S = G.S; return !(S.lastSurp > S.day - 7); };
G.surpriseMark = function () { G.S.lastSurp = G.S.day; };

/* ---------- 1) se niega a renovar ---------- */
G.surpNoRenew = function (c) {
  var S = G.S, o = G.dateOf(S.day); if (o.m < 6 || o.m > 10) return false;
  var cands = G.squadOf(c).filter(function (p) {
    return p.contract && p.contract.years <= 1 && !p.loan && p.noRenew !== S.year && p.renewProm !== S.year && p.hid.amb >= 14 && p.age <= 30 && G.ovr(p) >= G.clubStrength(c) - 2;
  });
  if (!cands.length || G.rand() > 0.25) return false;
  var p = G.pick(cands); p.noRenew = S.year;
  G.msg(G.fullname(p), 'No voy a renovar', 'Míster, se lo quiero decir de frente: no voy a renovar mi contrato. Quiero dar un salto en mi carrera y siento que es el momento. Voy a cumplir hasta diciembre.', true,
    { pid: p.id, act: 'opt', fn: 'surp', sk: 'norenew', opts: [['Convencerlo con una oferta superadora', 'offer'], ['Ponerlo transferible para cobrar algo', 'sell'], ['Respetar su decisión', 'accept']] });
  return true;
};
// mientras mantenga la decisión, no se puede negociar su renovación
(function () {
  var base = G.offerContract;
  G.offerContract = function (pid, offer, ctx) {
    var S = G.S, p = S.players[pid];
    if (p && p.club === S.user && p.noRenew === S.year) return { ok: false, end: true, msg: G.fullname(p) + ' ya te dijo que no va a renovar. No quiere ni sentarse a hablar.' };
    return base.apply(this, arguments);
  };
})();

/* ---------- 2) un titular pide descanso ---------- */
G.surpRest = function (c) {
  var S = G.S, xi = (c.xi || []).map(function (s) { return S.players[s.id]; }).filter(Boolean);
  var cands = xi.filter(function (p) { return !p.inj && p.cond < 80 && (p.age >= 29 || p.hid.inj >= 12) && G.mlOff(p).slice(-4).filter(function (r) { return r[1] >= 80; }).length >= 4; });
  if (!cands.length || G.rand() > 0.35) return false;
  var p = G.pick(cands);
  G.msg(G.fullname(p), 'Necesito descansar', 'Míster, vengo jugando todo y siento las piernas pesadas. Le pido descansar el próximo partido para no romperme.', true,
    { pid: p.id, act: 'opt', fn: 'surp', sk: 'rest', opts: [['Darle descanso el próximo partido', 'grant'], ['Pedirle un esfuerzo más', 'deny']] });
  return true;
};
// riesgo de lesión si se le negó el descanso
(function () {
  var base = G.relapseF;
  G.relapseF = function (p) { var f = base(p); return p.overUntil && G.S.day <= p.overUntil ? f * 1.6 : f; };
})();

/* ---------- 3) un juvenil sorprende ---------- */
G.surpYouth = function (c) {
  var S = G.S, cands = G.squadOf(c).filter(function (p) { return p.age <= 19 && !p.loan && !p.surpY && (p.pa || 0) - G.ovr(p) >= 8; });
  if (!cands.length || G.rand() > 0.2) return false;
  var p = G.pick(cands); p.surpY = S.day;
  var keys = Object.keys(G.PW[p.pos]).sort(function (a, b) { return G.PW[p.pos][b] - G.PW[p.pos][a]; }).slice(0, 3);
  keys.forEach(function (k) { p.a[k] = Math.min(20, p.a[k] + 1); });
  G.msg('Asistente', 'Un juvenil sorprende: ' + G.pname(p), 'En las últimas semanas ' + G.esc(G.fullname(p)) + ' (' + p.age + ' años) dio un salto: mejoró en ' + keys.map(function (k) { return (G.ATTR_NAME[k] || k).toLowerCase(); }).join(', ') + '. Todo el cuerpo técnico habla de él. ¿Qué hacemos?', true,
    { pid: p.id, act: 'opt', fn: 'surp', sk: 'youth', opts: [['Prometerle minutos en primera', 'debut'], ['Que siga formándose con el plantel', 'keep'], ['Buscarle un préstamo para que juegue', 'loan']] });
  return true;
};

/* ---------- 4) oferta inesperada de un club grande ---------- */
G.surpOffer = function (c) {
  var S = G.S; if (!G.windowOpen()) return false;
  var big = S.clubs.filter(function (b) { return b.id !== c.id && b.rep >= c.rep + 8 && b.tBud > 0; });
  var xi = (c.xi || []).map(function (s) { return S.players[s.id]; }).filter(function (p) { return p && !p.loan && p.age <= 28 && p.surpO !== S.year; });
  if (!big.length || !xi.length || G.rand() > 0.3) return false;
  var p = xi.sort(function (a, b) { return G.ovr(b) - G.ovr(a); })[G.ri(0, Math.min(3, xi.length - 1))];
  var b = big.filter(function (x) { return x.tBud >= p.value * 1.4; }).sort(function () { return G.rand() - 0.5; })[0]; if (!b) return false;
  p.surpO = S.year;
  var fee = Math.round(p.value * G.rf(1.4, 1.8) / 10000) * 10000;
  G.msg(b.n, 'Oferta inesperada por ' + G.fullname(p), 'Sin aviso previo, ' + G.esc(b.n) + ' pone sobre la mesa <b>' + G.money(fee) + '</b> por ' + G.esc(G.fullname(p)) + ' (valor de mercado ' + G.money(p.value) + '). El jugador ya se enteró' + (p.hid.amb >= 13 ? ' y le encantaría ir' : '') + '.', true,
    { pid: p.id, act: 'aioffer', fee: fee, buyer: b.id });
  return true;
};

/* ---------- 5) permiso por un problema familiar ---------- */
G.surpFamily = function (c) {
  var S = G.S, cands = G.squadOf(c).filter(function (p) { return !p.inj && !p.loan && !(p.famAsk > S.day - 200); });
  if (!cands.length || G.rand() > 0.06) return false;
  var p = G.pick(cands); p.famAsk = S.day;
  G.msg(G.fullname(p), 'Le pido un permiso', 'Míster, tengo un problema familiar y necesito viajar unos días. Sé que hay partido, pero me gustaría estar con mi familia.', true,
    { pid: p.id, act: 'opt', fn: 'surp', sk: 'fam', opts: [['Darle el permiso (se pierde unos días)', 'grant'], ['Pedirle que se quede', 'deny']] });
  return true;
};
(function () {
  var base = G.available;
  G.available = function (p) { return base(p) && !(p && p.away && G.S.day < p.away); };
})();

/* ---------- 6) un veterano anuncia su retiro ---------- */
G.retireRoll = function (age) { return age >= 38 || (age >= 34 && G.rand() < (age - 32) * 0.18); };
G.surpRetire = function (o) {
  var S = G.S, c = S.clubs[S.user]; if (!c || !(o.m === 9 && o.d === 1)) return;
  G.squadOf(c).forEach(function (p) {
    if (p.age < 33 || p.loan || p.retFix != null) return;
    p.retFix = G.retireRoll(p.age + 1);
    if (!p.retFix) return;
    G.msg(G.fullname(p), 'Quiero anunciar mi retiro', 'Míster, lo pensé mucho con mi familia: en diciembre dejo el fútbol. Quería que lo supiera usted antes que nadie.', true,
      { pid: p.id, act: 'opt', fn: 'surp', sk: 'retire', opts: [['Intentar convencerlo de seguir un año más', 'convince'], ['Organizarle una despedida', 'homage'], ['Aceptar su decisión', 'accept']] });
  });
};

G.OPTH.surp = function (m, k) {
  var S = G.S, c = S.clubs[S.user], p = S.players[m.pid], sq = G.squadOf(c);
  if (!p || p.club !== S.user) return { txt: 'El jugador ya no está en el club.' };
  var name = G.fullname(p);
  if (m.sk === 'norenew') {
    if (k === 'offer') {
      if (p.hid.amb >= 17 || G.rand() < 0.45) { p.morale = Math.max(5, p.morale - 2); return { txt: name + ' agradeció la oferta, pero no cambió de idea: se va en diciembre.' }; }
      p.noRenew = null; p.wantRaise = 1.25; return { txt: name + ' aceptó escucharte. Podés negociar la renovación en su ficha, pero va a pedir bastante más.' };
    }
    if (k === 'sell') { p.listed = true; return { txt: name + ' quedó transferible. Si llega una oferta en el próximo mercado, te avisan.' }; }
    p.morale = Math.min(100, p.morale + 3); return { txt: 'Respetaste su decisión. ' + name + ' promete dejar todo hasta el último día.' };
  }
  if (m.sk === 'rest') {
    if (k === 'grant') { p.away = S.day + 4; p.cond = Math.min(100, p.cond + 10); p.morale = Math.min(100, p.morale + 5); return { txt: name + ' descansa los próximos días y vuelve más fresco.' }; }
    p.overUntil = S.day + 14; p.morale = Math.max(5, p.morale - (p.hid.prof >= 14 ? 1 : 5));
    return { txt: name + ' va a jugar, pero el preparador advierte que el riesgo de lesión es más alto las próximas dos semanas.' };
  }
  if (m.sk === 'youth') {
    if (k === 'debut') { p.prom = { until: S.day + 28, m0: p.minsSeason, u0: S.userMins }; p.morale = Math.min(100, p.morale + 10); return { txt: 'Le prometiste minutos a ' + name + '. Si cumplís, el vestuario y la hinchada lo van a valorar.' }; }
    if (k === 'loan') { p.loanListed = true; return { txt: name + ' quedó disponible para préstamo.' }; }
    p.morale = Math.min(100, p.morale + 3); return { txt: name + ' sigue entrenando con el plantel.' };
  }
  if (m.sk === 'fam') {
    if (k === 'grant') {
      p.away = S.day + G.ri(4, 7); p.morale = Math.min(100, p.morale + 8);
      sq.forEach(function (q) { if (q !== p && q.a.tea >= 13) q.morale = Math.min(100, q.morale + 1); });
      return { txt: name + ' viaja con su familia. El plantel valoró el gesto.' };
    }
    p.morale = Math.max(5, p.morale - 10); G.setCfx(p, -0.04, 14);
    return { txt: name + ' se queda, pero con la cabeza en otro lado.' };
  }
  if (m.sk === 'retire') {
    if (k === 'convince') {
      var fr = G.lastRatings(p, 6), avg = fr.length ? fr.reduce(function (a, b) { return a + b; }, 0) / fr.length : 6.3;
      if (avg >= 6.6 && p.hid.prof >= 10 && G.rand() < 0.55) { p.retFix = false; if (p.contract) p.contract.years = Math.max(p.contract.years, 2); return { txt: '¡Lo convenciste! ' + name + ' sigue un año más (su contrato se extiende).' }; }
      return { txt: name + ' lo pensó, pero su decisión está tomada.' };
    }
    if (k === 'homage') {
      sq.forEach(function (q) { q.morale = Math.min(100, q.morale + 3); });
      if (G.fansAdd) G.fansAdd(c, 'res', 0.5);
      return { txt: 'La despedida de ' + name + ' emocionó al plantel y a la hinchada.' };
    }
    return { txt: 'Aceptaste la decisión de ' + name + '.' };
  }
  return { txt: 'Hecho.' };
};

G.surpWeek = function (c) {
  var S = G.S; if (c.id !== S.user || !G.surpriseDue()) return;
  if (S.preseason && !S.preseason.done) return;
  var fns = [G.surpNoRenew, G.surpRest, G.surpYouth, G.surpOffer, G.surpFamily].sort(function () { return G.rand() - 0.5; });
  for (var i = 0; i < fns.length; i++) if (fns[i](c)) { G.surpriseMark(); return; }
};
G.WEEKLY = G.WEEKLY || []; G.DAILY = G.DAILY || [];
G.WEEKLY.push(G.surpWeek); G.DAILY.push(G.surpRetire);
// el que aceptó volver a hablar de su renovación pide más
(function () {
  var base = G.demand;
  G.demand = function (p) { var d = base.apply(this, arguments); return p && p.wantRaise && p.club === G.S.user ? d * p.wantRaise : d; };
})();
