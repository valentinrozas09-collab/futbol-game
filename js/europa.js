/* El pibe que se va a Europa a mitad de torneo.
   Durante los mercados europeos (enero y del 15 de julio al 31 de agosto) puede llegar una oferta grande de un
   club europeo por tu mejor juvenil (22 años o menos). En agosto el mercado local ya cerró: si se va, no hay
   reemplazo hasta enero. Opciones: venderlo ya, venderlo con la condición de que se quede hasta fin de torneo
   (el club europeo puede no aceptar esperar) o rechazar la oferta (el chico se enoja y anda con la cabeza en otro
   lado unas semanas). Los clubes de la máquina también pierden a sus figuras jóvenes en estas ventanas. */
G.EURO_COUNTRIES = ['España', 'Italia', 'Portugal', 'Inglaterra', 'Francia', 'Alemania', 'Países Bajos', 'Bélgica'];
G.euroWindow = function (o) { return (o.m === 1 && o.d >= 5) || (o.m === 7 && o.d >= 15) || o.m === 8; };
G.euroKey = function (o) { return G.S.year + (o.m === 1 ? 'i' : 'v'); };
G.euroProspect = function (c) {
  var str = G.clubStrength(c);
  return G.squadOf(c).filter(function (p) { return p.age <= 22 && !p.loan && !p.leaveDay && !p.inj && G.ovr(p) >= Math.max(55, str - 2) && p.pa >= 70; })
    .sort(function (a, b) { return b.value - a.value; })[0] || null;
};
G.euroDaily = function () {
  var S = G.S, o = G.dateOf(S.day), c = S.clubs[S.user];
  // se va el que ya tenía la venta cerrada para fin de torneo
  G.squadOf(c).forEach(function (p) { if (p.leaveDay && S.day >= p.leaveDay) G.euroLeave(p, true); });
  // la oferta vence con el cierre del mercado europeo
  if (!G.euroWindow(o)) {
    S.inbox.forEach(function (m) { if (m.fn === 'euro' && !m.done) { m.done = true; m.result = 'Cerró el mercado europeo y la oferta venció.'; var p = S.players[m.pid]; if (p && p.club === S.user) { p.morale = G.clamp(p.morale - 8, 5, 100); } } });
    return;
  }
  // los clubes de la máquina también pierden a sus figuras jóvenes
  if (G.rand() < 0.06) {
    var ai = G.pick(S.clubs.filter(function (x) { return x.id !== S.user && (x.div === 0 || x.div === 1); }));
    var pa = ai && G.euroProspect(ai);
    if (pa && G.ovr(pa) >= 66) { var fee = Math.round(pa.value * G.rf(1.2, 1.8) / 10000) * 10000; G.income(ai, 'Ventas', fee); G.news(G.fullname(pa) + ' deja ' + ai.n + ' y se va a un club de ' + G.pick(G.EURO_COUNTRIES) + ' por ' + G.money(fee) + '.'); G.euroLeave(pa, false); }
  }
  S.euroDone = S.euroDone || {};
  var key = G.euroKey(o);
  if (S.euroDone[key] || G.rand() > 0.015) return; // alrededor de 50% de chance en el mercado de mitad de año y 33% en enero, si hay un juvenil candidato
  var p = G.euroProspect(c); if (!p) return;
  S.euroDone[key] = 1;
  var country = G.pick(G.EURO_COUNTRIES), fee = Math.round(p.value * G.rf(1.4, 2.1) / 10000) * 10000, closed = !G.windowOpen();
  var role = (c.xi || []).some(function (s) { return s.id === p.id; }) ? 'titular' : 'del plantel';
  G.msg('Secretaría técnica', 'Oferta de Europa por ' + G.fullname(p), '<p>Un club de la primera división de <b>' + country + '</b> ofrece <b>' + G.money(fee) + '</b> por ' + G.esc(G.fullname(p)) + ' (' + p.age + ' años, ' + role + ', valor de mercado ' + G.money(p.value) + ').</p>' +
    '<p>El chico ya lo sabe y ' + (p.hid.amb >= 13 ? 'sueña con irse: si no lo dejás, lo va a sentir.' : 'quiere irse, aunque entendería esperar.') + ' ' + (closed ? '<b>El mercado local está cerrado:</b> si se va ahora, no vas a poder traer un reemplazo hasta el próximo mercado.' : 'El mercado local sigue abierto, así que todavía podrías buscar un reemplazo.') + '</p>' +
    '<p>Podés pedir que se quede hasta fin de torneo, pero el club europeo pagaría menos y puede no aceptar esperar.</p>', true,
    { act: 'opt', fn: 'euro', pid: p.id, fee: fee, country: country, opts: [['Venderlo ya', 'now'], ['Venderlo, pero que se quede hasta fin de torneo', 'stay'], ['Rechazar la oferta', 'no']] });
};
G.euroLeave = function (p, notify) {
  var S = G.S, c = S.clubs[p.club], was = c ? c.id === S.user : false;
  if (notify && was) G.msg('Secretaría técnica', 'Se fue ' + G.fullname(p), '<p>' + G.esc(G.fullname(p)) + ' cumplió su compromiso hasta fin de torneo y viajó a Europa. ¡Suerte, pibe!</p>', false);
  G.releasePlayer(p); delete S.players[p.id]; delete S.know[p.id];
  if (c && c.xi && c.id === S.user) G.autoRoles(c);
};
G.OPTH.euro = function (m, k) {
  var S = G.S, c = S.clubs[S.user], p = S.players[m.pid];
  if (!p || p.club !== S.user) return { txt: 'El jugador ya no está en el club.' };
  if (k === 'now') {
    G.income(c, 'Ventas', m.fee); c.tBud += Math.round(m.fee * 0.6);
    G.news(G.fullname(p) + ' deja ' + c.n + ' y se va a un club de ' + m.country + ' por ' + G.money(m.fee) + '.');
    if (G.fansAdd) G.fansAdd(c, 'yth', -2);
    G.euroLeave(p, false);
    return { txt: 'Vendiste a ' + G.fullname(p) + ' por ' + G.money(m.fee) + '. Ya viajó: hay que reacomodar el equipo.' + (G.windowOpen() ? '' : ' El mercado local está cerrado.') };
  }
  if (k === 'stay') {
    if (m.noStay) return { err: 'El club europeo ya dijo que no espera.' };
    if (G.rand() < 0.5) {
      m.noStay = true;
      m.opts = m.opts.filter(function (o) { return o[1] !== 'stay'; });
      return { err: 'El club europeo no acepta esperar: o viaja ahora o no hay trato. Elegí entre venderlo ya o rechazar.' };
    }
    var fee = Math.round(m.fee * 0.85 / 10000) * 10000;
    G.income(c, 'Ventas', fee); c.tBud += Math.round(fee * 0.6);
    var o = G.dateOf(S.day); // fin del torneo en curso: el Apertura en junio, el Clausura en diciembre
    p.leaveDay = o.m <= 6 ? Math.round((Date.UTC(o.y, 5, 30) - Date.UTC(2000, 0, 1)) / 864e5) : S.seasonEnd - 1; p.morale = G.clamp(p.morale + 5, 5, 100); p.listed = false;
    G.news(G.fullname(p) + ' fue vendido a un club de ' + m.country + ': se queda en ' + c.n + ' hasta fin de torneo.');
    return { txt: 'Trato hecho por ' + G.money(fee) + ': ' + G.fullname(p) + ' se queda hasta fin de torneo y después viaja. Contento con la decisión.' };
  }
  var hit = 12 + Math.max(0, p.hid.amb - 10) * 1.5;
  p.morale = G.clamp(p.morale - hit, 5, 100); p.euroUpset = 6;
  if (G.fansAdd) G.fansAdd(c, 'yth', 2);
  if (G.vestLog) G.vestLog('Rechazaste la oferta de Europa por ' + G.fullname(p) + ': el chico quedó dolido.');
  return { txt: 'Rechazaste la oferta. A la gente le gustó que el pibe se quede, pero ' + G.fullname(p) + ' quedó muy dolido: durante unas semanas va a tener la cabeza en otro lado.' };
};
// semanas con la cabeza en Europa: el ánimo no levanta
G.euroWeek = function (c) {
  G.squadOf(c).forEach(function (p) {
    if (!p.euroUpset) return;
    p.euroUpset--; p.morale = G.clamp(Math.min(p.morale, 55) - 2, 5, 100);
    if (!p.euroUpset && c.id === G.S.user) G.msg(G.fullname(p), 'Ya di vuelta la página', '<p>Míster, me costó, pero ya está: ahora estoy enfocado en el club.</p>', false);
  });
};
