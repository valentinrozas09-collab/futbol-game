/* Capitán con liderazgo real.
   - Influencia del capitán (c.capInf, 0-100): sube si está contento, juega y el equipo responde; baja si está
     molesto, no juega o el equipo se cae. Escala todo lo que aporta su liderazgo.
   - En el partido: después de un gol en contra el equipo se descoloca unos minutos; un capitán con liderazgo e
     influencia lo ordena enseguida (y en vivo se ve cómo junta al equipo).
   - En la semana: integra a juveniles y recién llegados (sostiene su ánimo) y, después de una mala racha, puede
     convocar una reunión de jugadores que levanta al grupo... o que se vuelve contra el DT si el capitán perdió peso.
   - Si pierde influencia, el asistente avisa: hablar con él, sostenerlo o cambiarle la cinta (con reacciones). */

G.capInfOf = function (c) { if (c.capInf == null) c.capInf = 70; return c.capInf; };
// liderazgo efectivo del capitán en cancha (la influencia escala su efecto)
G.capLdr = function (side, capS) {
  var p = G.S.players[capS.id], c = side.club;
  return 10 + (p.a.ldr - 10) * (0.55 + 0.45 * G.capInfOf(c) / 100);
};
// después de un gol en contra: unos minutos de desorden; el capitán lo acorta
(function () {
  var goal = G.Match.prototype.goal;
  G.Match.prototype.goal = function (at, shooter, creator, intro) {
    goal.apply(this, arguments);
    var dS = this.sides[1 - at], m = this.min, cap = dS.on.filter(function (s) { return s.id === dS.cap && !s.rc; })[0];
    var ages = dS.on.map(function (s) { return G.S.players[s.id].age; }), young = ages.reduce(function (a, b) { return a + b; }, 0) / Math.max(1, ages.length) < 24;
    var calm = cap ? G.clamp((G.capLdr(dS, cap) - 8) / 10, 0, 0.85) : 0;
    dS.shake = { until: m + 8, v: -0.06 * (1 - calm) * (young ? 1.2 : 1) };
    if (cap && calm >= 0.5 && this.opt.live) this.log(m, dS.idx, 'info', this.nm(cap) + ' junta a sus compañeros en el círculo central: "¡Tranquilos, que hay tiempo!".');
  };
  var units = G.Match.prototype.units;
  G.Match.prototype.units = function (side) {
    var u = units.apply(this, arguments), sh = side.shake;
    if (sh && this.min <= sh.until) { var f = 1 + sh.v; u.D *= f; u.M *= f; u.A *= f; }
    return u;
  };
})();

G.capWeek = function (c) {
  var S = G.S; if (c.id !== S.user) return;
  var cap = G.clubCaptain(c); if (!cap) return;
  var inf = G.capInfOf(c), sq = G.squadOf(c);
  var mins = G.recentMins ? G.recentMins(cap, 4) : null, rec = G.userRecent ? G.userRecent(4) : [];
  var losses = rec.filter(function (x) { return x === 'P'; }).length;
  // 1) evolución de la influencia
  var d = 0;
  if ((cap.unhappy || 0) >= 4 || cap.morale < 35) d -= 4;
  else if (cap.morale >= 65) d += 1;
  if (mins != null) d += mins < 0.3 ? -3 : mins > 0.7 ? 0.7 : 0;
  if (losses >= 3) d -= 1.5;
  d += (cap.a.ldr - 12) * 0.15;
  c.capInf = inf = G.clamp(inf + d + (55 - inf) * 0.06, 0, 100);
  // 2) integra a juveniles y recién llegados
  if (cap.a.ldr >= 13 && inf >= 55 && cap.morale >= 55) {
    sq.forEach(function (p) { if (p !== cap && (p.age <= 21 || (G.tenOf && G.tenOf(p) === 0)) && p.morale < 70) p.morale = Math.min(100, p.morale + 1.5); });
  }
  // 3) reunión de jugadores tras una mala racha
  if (losses >= 3 && !(c.capMeet > S.day - 45)) {
    c.capMeet = S.day;
    if (inf >= 55 && cap.morale >= 45) {
      sq.forEach(function (p) { p.morale = Math.min(100, p.morale + 4); });
      G.msg('Asistente', 'Reunión de jugadores', G.esc(G.fullname(cap)) + ' convocó a una reunión solo de jugadores después de la mala racha. Salieron unidos: "Esto lo damos vuelta entre todos". El ánimo del plantel mejoró.', false, { pid: cap.id });
    } else {
      var v = G.vestState ? G.vestState() : null; if (v) v.auth = Math.max(0, v.auth - 4);
      sq.forEach(function (p) { if (p.age >= 26) p.morale = Math.max(5, p.morale - 2); });
      G.msg('Asistente', 'Reunión de jugadores', 'Hubo una reunión de jugadores sin el cuerpo técnico. Con un capitán sin peso, la charla derivó en críticas al planteo. Tu autoridad quedó golpeada.', true, { pid: cap.id });
    }
  }
  // 4) el capitán perdió influencia
  if (inf < 35 && !(c.capWarn > S.day - 60)) {
    c.capWarn = S.day;
    G.msg('Asistente', 'El capitán perdió peso', 'El vestuario ya no sigue a ' + G.esc(G.fullname(cap)) + ' como antes (influencia ' + Math.round(inf) + '/100). Un capitán sin peso no ordena al equipo en los momentos difíciles. ¿Qué hacemos?', true,
      { pid: cap.id, act: 'opt', fn: 'cap', opts: [['Hablar con él (1 h de agenda)', 'talk'], ['Respaldarlo públicamente', 'back'], ['Darle la cinta a otro', 'change']] });
  }
};
G.OPTH.cap = function (m, k) {
  var S = G.S, c = S.clubs[S.user], cap = S.players[m.pid];
  if (!cap || cap.club !== S.user || G.clubCaptain(c) !== cap) return { txt: 'Ya no es el capitán.' };
  if (k === 'talk') {
    if (G.agendaLeft && G.agendaLeft() < 1) return { err: 'No te quedan horas en la agenda esta semana (cuesta 1 h).' };
    if (G.agendaState) G.agendaState().used += 1;
    c.capInf = Math.min(100, c.capInf + 15); cap.morale = Math.min(100, cap.morale + 6); cap.unhappy = Math.max(0, cap.unhappy - 1);
    return { txt: 'Hablaron a fondo. ' + G.fullname(cap) + ' recupera confianza y vuelve a tomar la palabra en el vestuario.' };
  }
  if (k === 'back') {
    var v = G.vestState ? G.vestState() : { auth: 50 };
    if (v.auth >= 55) { c.capInf = Math.min(100, c.capInf + 10); return { txt: 'Tu respaldo pesa: el plantel vuelve a seguir a ' + G.fullname(cap) + '.' }; }
    c.capInf = Math.min(100, c.capInf + 3); return { txt: 'Lo respaldaste, pero con poca autoridad el gesto no alcanzó.' };
  }
  var cands = G.squadOf(c).filter(function (p) { return p !== cap && !p.loan && !p.listed; }).sort(function (a, b) { return G.influence(b, c) - G.influence(a, c); });
  var np = (c.vice != null && S.players[c.vice] && S.players[c.vice].club === c.id) ? S.players[c.vice] : cands[0];
  if (!np) return { err: 'No hay otro jugador para darle la cinta.' };
  G.setCaptain(c, np.id);
  return { txt: 'La cinta ahora es de ' + G.fullname(np) + '.' };
};
// cambio de capitán: la nueva influencia arranca según el peso del elegido, y el que esperaba la cinta lo siente
(function () {
  var base = G.setCaptain;
  G.setCaptain = function (c, id) {
    var S = G.S, old = G.clubCaptain(c);
    base.apply(this, arguments);
    if (!old || old.id === id || c.id !== S.user || !G.influence) return;
    var np = S.players[id]; if (!np) return;
    c.capInf = G.clamp(G.influence(np, c) + 25, 20, 85);
    var top = G.squadOf(c).filter(function (p) { return p.id !== id && p !== old; }).sort(function (a, b) { return G.influence(b, c) - G.influence(a, c); })[0];
    if (top && G.influence(top, c) >= G.influence(np, c) + 20) {
      top.morale = Math.max(5, top.morale - 6);
      if (G.vestLog) G.vestLog(G.fullname(top) + ' esperaba la cinta de capitán y no le tocó.');
    }
    if (np.age <= 22) G.squadOf(c).forEach(function (p) { if (p.age >= 29 && p !== np) p.morale = Math.max(5, p.morale - 2); });
  };
})();
G.WEEKLY = G.WEEKLY || []; G.WEEKLY.push(G.capWeek);

U.capInfHtml = function (c) {
  var inf = Math.round(G.capInfOf(c));
  return '<div class="row" style="align-items:center;margin-top:6px"><span class="small" style="margin-right:8px">Influencia en el vestuario</span><div style="flex:1">' + U.bar(inf) + '</div><b style="margin-left:8px">' + inf + '</b></div>' +
    '<p class="small mute" style="margin:4px 0 0">Ordena al equipo después de un gol en contra, integra a juveniles y recién llegados y encabeza las reuniones de jugadores. Sube si está contento y juega; baja si está molesto, no juega o el equipo se cae.</p>';
};
