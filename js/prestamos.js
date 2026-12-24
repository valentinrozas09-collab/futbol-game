/* Préstamos con seguimiento: de cada jugador que cediste se registra cuántos minutos le da su club (sobre el total
   del equipo), sus partidos, goles y promedio, y cómo evolucionó su nivel desde que se fue. Cada mes llega un
   informe de cedidos; si uno casi no juega, se le puede reclamar al club (que empiece a ponerlo) o, con el mercado
   abierto, repescarlo. Al volver, el informe final resume el préstamo. */

(function () {
  var sl = G.startLoan;
  G.startLoan = function (p, to) {
    var from = p.club, r = sl.apply(this, arguments);
    if (from === G.S.user) p.loanEv = { o0: G.ovr(p), d0: G.S.day, tg: 0, min: 0, rts: [] };
    return r;
  };
  var el = G.endLoan;
  G.endLoan = function (p, silent) {
    var S = G.S, ev = p.loanEv, mine = p.loan && p.loan.from === S.user, to = p.loan ? S.clubs[p.club] : null;
    var r = el.apply(this, arguments);
    if (mine && ev && !silent) {
      var d = G.ovr(p) - ev.o0, sh = ev.tg ? ev.min / (ev.tg * 90) : 0;
      G.msg('Secretaría técnica', 'Informe final del préstamo: ' + G.fullname(p), 'En ' + G.esc(to ? to.n : 'su club') + ' jugó el <b>' + Math.round(sh * 100) + '%</b> de los minutos (' + ev.min + '\' en ' + ev.tg + ' partidos del equipo). Su nivel pasó de ' + ev.o0 + ' a <b>' + G.ovr(p) + '</b> (' + (d > 0 ? '+' : '') + d + '). ' +
        (sh >= 0.6 && d > 0 ? 'El préstamo cumplió su objetivo: vuelve con rodaje y mejor.' : sh < 0.25 ? 'Casi no jugó: el préstamo no le sirvió para crecer.' : 'Un préstamo con altibajos.') + ' ¿Qué hacemos con él?', true,
        { pid: p.id, act: 'opt', fn: 'loanend', opts: [['Que se quede en el plantel', 'stay'], ['Volver a cederlo', 'loan'], ['Ponerlo transferible', 'sell']] });
    }
    if (ev) delete p.loanEv; delete p.loanPush;
    return r;
  };
  // minutos y partidos de los cedidos
  var ar = G.applyResult;
  G.applyResult = function (fx, m) {
    var r = ar.apply(this, arguments), S = G.S;
    if (!m || fx.comp === 'AMI') return r;
    [0, 1].forEach(function (i) {
      var club = m.sides[i].club; if (club.id === S.user) return; // los cedidos juegan en otros clubes
      var played = {}; m.sides[i].on.concat(m.sides[i].gone).forEach(function (s) { played[s.id] = s; });
      G.squadOf(club).forEach(function (p) {
        if (!p.loan || p.loan.from !== S.user || !p.loanEv) return;
        var s = played[p.id], ev = p.loanEv; ev.tg++;
        if (s) { ev.min += Math.max(0, s.off - s.on); ev.rts.push(Math.round(s.rt * 10) / 10); if (ev.rts.length > 10) ev.rts.shift(); }
      });
    });
    return r;
  };
  // el club que recibió el reclamo le da más lugar
  var al = G.autoLineup;
  G.autoLineup = function (c) {
    var r = al.apply(this, arguments), S = G.S;
    if (c.id === S.user || !c.xi) return r;
    G.squadOf(c).forEach(function (p) {
      if (!p.loanPush || !G.available(p) || c.xi.some(function (s) { return s.id === p.id; })) return;
      var same = c.xi.filter(function (s) { return s.pos === p.pos || G.LINE[s.pos] === G.LINE[p.pos]; }).sort(function (a, b) { return G.ovrAt(S.players[a.id], a.pos) - G.ovrAt(S.players[b.id], b.pos); })[0];
      if (same && G.ovrAt(p, same.pos) >= G.ovrAt(S.players[same.id], same.pos) - 8) same.id = p.id;
    });
    return r;
  };
})();
G.loanStatus = function (p) {
  var ev = p.loanEv; if (!ev) return null;
  var sh = ev.tg ? ev.min / (ev.tg * 90) : null, avg = ev.rts.length ? ev.rts.reduce(function (a, b) { return a + b; }, 0) / ev.rts.length : null;
  return { sh: sh, avg: avg, d: G.ovr(p) - ev.o0, tg: ev.tg, min: ev.min };
};
G.loanMonthly = function (o) {
  var S = G.S, c = S.clubs[S.user]; if (!c || o.d !== 1) return;
  var out = (c.loanOut || []).map(function (id) { return S.players[id]; }).filter(function (p) { return p && p.loan && p.loanEv && p.loanEv.tg >= 2; });
  if (!out.length) return;
  var bad = out.filter(function (p) { var st = G.loanStatus(p); return st.tg >= 5 && st.sh < 0.25 && !p.loanPush; });
  var body = out.map(function (p) {
    var st = G.loanStatus(p), cl = S.clubs[p.club];
    return '<b>' + G.esc(G.pname(p)) + '</b> (' + G.esc(cl.n) + '): ' + Math.round(st.sh * 100) + '% de los minutos, ' + (st.avg != null ? 'promedio ' + st.avg.toFixed(1) : 'sin calificación') + ', nivel ' + (st.d > 0 ? '+' + st.d : st.d === 0 ? 'estable' : st.d) + (st.sh < 0.25 && st.tg >= 5 ? ' — <span style="color:var(--red)">casi no juega</span>' + (p.loanPush ? ' (el club no cumplió con el reclamo)' : '') : st.sh >= 0.7 ? ' — titular' : '');
  }).join('<br>');
  G.msg('Secretaría técnica', 'Informe mensual de cedidos', body + (bad.length ? '<br><br>' + bad.map(function (p) { return G.esc(G.pname(p)); }).join(', ') + ' casi no ' + (bad.length > 1 ? 'juegan' : 'juega') + ': podés reclamarle al club o, con el mercado abierto, repescar' + (bad.length > 1 ? 'los' : 'lo') + ' desde Plantel.' : ''), false,
    bad.length ? { act: 'opt', fn: 'loanp', ids: bad.map(function (p) { return p.id; }), opts: [['Reclamar a los clubes que les den minutos', 'push'], ['Dejar las cosas como están', 'keep']] } : null);
};
G.OPTH.loanp = function (m, k) {
  var S = G.S;
  if (k !== 'push') return { txt: 'Sin cambios.' };
  var ok = [], no = [];
  (m.ids || []).forEach(function (id) { var p = S.players[id]; if (!p || !p.loan || p.loan.from !== S.user) return; if (G.rand() < 0.65) { p.loanPush = 1; ok.push(G.pname(p)); } else no.push(G.pname(p)); });
  return { txt: (ok.length ? 'Se comprometieron a darle más minutos a ' + ok.join(', ') + '. ' : '') + (no.length ? 'No hubo respuesta favorable por ' + no.join(', ') + ' (podés repescarlo con el mercado abierto).' : '') };
};
G.OPTH.loanend = function (m, k) {
  var S = G.S, p = S.players[m.pid];
  if (!p || p.club !== S.user || p.loan) return { err: 'El jugador ya no está en el plantel.' };
  if (k === 'loan') { p.loanListed = true; p.listed = false; return { txt: 'Queda ofrecido a préstamo: cuando abra el mercado llegarán pedidos de otros clubes.' }; }
  if (k === 'sell') { p.listed = true; p.loanListed = false; return { txt: 'Queda en la lista de transferibles.' }; }
  p.listed = false; p.loanListed = false; return { txt: 'Se queda en el plantel.' };
};
G.recallLoan = function (p) {
  var S = G.S;
  if (!p.loan || p.loan.from !== S.user) return 'No es un cedido tuyo.';
  if (!G.windowOpen()) return 'Solo se puede repescar con el mercado de pases abierto.';
  G.endLoan(p); G.S.clubs[S.user].tBud -= Math.round(p.contract.wage * 4); // compensación al club que lo tenía
  return null;
};
G.DAILY = G.DAILY || []; G.DAILY.push(G.loanMonthly);

/* ---------- interfaz ---------- */
U.loanBox = function (c) {
  var S = G.S, out = (c.loanOut || []).map(function (id) { return S.players[id]; }).filter(function (p) { return p && p.loan; });
  if (!out.length) return '';
  return '<div class="box" style="margin-top:14px"><h3>Seguimiento de cedidos</h3><div class="scroll"><table><thead><tr><th>Jugador</th><th>Club</th><th class="num">% minutos</th><th class="num">Min.</th><th class="num">Prom. últimos</th><th class="num">MED al irse → hoy</th><th></th></tr></thead><tbody>' +
    out.map(function (p) {
      var st = G.loanStatus(p) || { sh: null, avg: null, d: 0, min: 0 }, ev = p.loanEv;
      return '<tr><td class="nm">' + U.pos(p.pos) + ' <a data-p="' + p.id + '">' + G.esc(G.pname(p)) + '</a></td><td>' + G.esc(S.clubs[p.club].n) + '</td><td class="num" style="font-weight:700;color:' + (st.sh == null ? '' : st.sh < 0.25 ? 'var(--red)' : st.sh >= 0.6 ? 'var(--good)' : '') + '">' + (st.sh == null ? '-' : Math.round(st.sh * 100) + '%') + '</td><td class="num">' + st.min + '</td><td class="num">' + (st.avg != null ? st.avg.toFixed(1) : '-') + '</td><td class="num">' + (ev ? ev.o0 + ' → ' + G.ovr(p) : G.ovr(p)) + '</td><td>' + (p.loanPush ? '<span class="tag">Reclamado</span> ' : '') + '<button data-recall="' + p.id + '"' + (G.windowOpen() ? '' : ' disabled title="Solo con el mercado abierto"') + '>Repescar</button></td></tr>';
    }).join('') + '</tbody></table></div><p class="small mute" style="margin-bottom:0">Repescar cuesta una compensación de cuatro semanas de su sueldo para el club que lo tenía.</p></div>';
};
(function () {
  var base = U.vPlantel;
  U.vPlantel = function () {
    base.apply(this, arguments);
    var v = $('#view'), h = U.loanBox(U.uc()); if (!h) return;
    v.insertAdjacentHTML('beforeend', h); U.bindLinks(v);
    v.querySelectorAll('[data-recall]').forEach(function (b) { b.onclick = function () { var e = G.recallLoan(G.S.players[+b.dataset.recall]); U.toast(e || 'Vuelve al club.'); U.vPlantel(); }; });
  };
})();
G.PLAYER_EXTRA = G.PLAYER_EXTRA || [];
G.PLAYER_EXTRA.push(function (p) {
  var st = p.loan && p.loan.from === G.S.user ? G.loanStatus(p) : null; if (!st) return '';
  return '<p class="small">Seguimiento del préstamo: ' + (st.sh != null ? Math.round(st.sh * 100) + '% de los minutos de su equipo' : 'todavía sin partidos') + ', nivel ' + p.loanEv.o0 + ' → ' + G.ovr(p) + '.</p>';
});
