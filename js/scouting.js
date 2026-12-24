/* Scouting detallado y seguimiento.
   - Informe completo: cuando el ojeador termina, el informe suma un perfil por áreas (técnica, mental, física),
     el rendimiento de la temporada, la personalidad observada, el historial de lesiones, cómo encajaría en el
     equipo (rol táctico ideal, identidad del club, lugar en el plantel), el contrato y lo que costaría, y una
     nota final (A a D).
   - Seguimiento: se puede seguir hasta 15 jugadores. Cada mes llega un resumen de cómo evolucionaron (nivel,
     valor, partidos y promedio) y hay avisos al momento si uno queda transferible, cambia de club, se lesiona
     por mucho tiempo o entra en su último año de contrato. */

G.WATCH_MAX = 15;
G.watch = function () { var S = G.S; return S.watch || (S.watch = []); };
G.isWatched = function (pid) { return G.watch().some(function (w) { return w.pid === pid; }); };
G.toggleWatch = function (pid) {
  var S = G.S, W = G.watch(), p = S.players[pid];
  if (!p) return 'Jugador no encontrado.';
  var i = W.findIndex(function (w) { return w.pid === pid; });
  if (i >= 0) { W.splice(i, 1); return null; }
  if (p.club === S.user) return 'Ya es jugador tuyo.';
  if (W.length >= G.WATCH_MAX) return 'Ya seguís a ' + G.WATCH_MAX + ' jugadores. Dejá de seguir a alguno.';
  W.push({ pid: pid, d0: S.day, o0: G.ovr(p), v0: p.value, club: p.club, listed: !!p.listed, inj: !!p.inj, lastYr: p.contract && p.contract.years <= 1 });
  return null;
};
G.areaAvg = function (p, g) { var s = 0, n = 0; G.ATTRS.forEach(function (x) { if (x[2] === g) { s += p.a[x[0]]; n++; } }); return n ? s / n : 0; };
G.scoutGrade = function (p) {
  var S = G.S, c = S.clubs[S.user], o = G.ovr(p);
  var mine = G.squadOf(c).filter(function (q) { return q.pos === p.pos; }).map(G.ovr).sort(function (a, b) { return b - a; })[0] || 0;
  var sc = (o - mine) + (p.age <= 22 ? Math.max(0, p.pa - o) * 0.3 : 0) - (p.age >= 31 ? (p.age - 30) * 1.5 : 0);
  var inj = (p.injHist || []).filter(function (h) { return S.day - h[0] < 730; }).length; sc -= inj * 1.2;
  if (G.askingPrice && p.club >= 0 && p.club !== S.user && G.askingPrice(p) > c.tBud * 1.5) sc -= 3;
  return sc >= 5 ? 'A' : sc >= 1 ? 'B' : sc >= -4 ? 'C' : 'D';
};
G.GRADE_TXT = { A: 'Prioridad: mejoraría el equipo de inmediato.', B: 'Buena opción: suma y pelearía el puesto.', C: 'Opción de recambio o para seguir de cerca.', D: 'No lo recomiendo por ahora.' };
G.scoutDetail = function (p) {
  var S = G.S, c = S.clubs[S.user], o = G.ovr(p), bar = function (v) { return '<span style="display:inline-block;width:' + Math.round(v * 5) + 'px;height:7px;border-radius:3px;background:' + (v >= 14 ? 'var(--good)' : v >= 10 ? 'var(--accent,#c9a227)' : 'var(--red)') + ';vertical-align:middle"></span> ' + v.toFixed(1); };
  var h = '<h4 style="margin:10px 0 4px">Perfil por áreas</h4><p class="small" style="margin:0">Técnica ' + bar(G.areaAvg(p, 'T')) + ' · Mental ' + bar(G.areaAvg(p, 'M')) + ' · Física ' + bar(G.areaAvg(p, 'F')) + (p.pos === 'POR' ? ' · Arco ' + bar(G.areaAvg(p, 'P')) : '') + '</p>';
  var st = p.st || {}, pj = (st.apps || 0) + (st.sub || 0);
  h += '<h4 style="margin:10px 0 4px">Rendimiento de la temporada</h4><p class="small" style="margin:0">' + (pj ? pj + ' partidos (' + (st.apps || 0) + ' de titular), ' + (st.g || 0) + ' goles, ' + (st.as || 0) + ' asistencias, promedio ' + (st.rt / Math.max(1, pj)).toFixed(2) + (st.mom ? ', ' + st.mom + ' veces figura' : '') + '.' : 'Todavía no jugó partidos oficiales esta temporada.') + '</p>';
  if (G.persOf) { var pe = G.PERS[G.persOf(p)]; h += '<h4 style="margin:10px 0 4px">Personalidad observada</h4><p class="small" style="margin:0"><b>' + pe.n + '</b>: ' + pe.d + (p.hid.prof >= 15 ? ' Muy profesional.' : p.hid.prof <= 7 ? ' Le cuesta la disciplina.' : '') + (p.hid.amb >= 15 ? ' Quiere crecer: le atrae un club más grande.' : '') + '</p>'; }
  var inj = (p.injHist || []).filter(function (x) { return S.day - x[0] < 730; });
  h += '<h4 style="margin:10px 0 4px">Salud</h4><p class="small" style="margin:0">' + (p.inj ? '<b style="color:var(--red)">Lesionado ahora</b> (' + p.inj.d + ' días). ' : '') + (inj.length ? inj.length + ' lesión' + (inj.length > 1 ? 'es' : '') + ' en los últimos dos años' + (inj.length >= 3 ? ': <b>propenso a lesionarse</b>.' : '.') : 'Sin lesiones registradas en los últimos dos años.') + '</p>';
  var role = G.bestRole ? G.bestRole(p, p.pos) : '', fit = c.idt && G.styleFit ? G.styleFit(p, c.idt.k) : 0;
  var same = G.squadOf(c).filter(function (q) { return q.pos === p.pos; }).map(G.ovr).sort(function (a, b) { return b - a; }), better = same.filter(function (x) { return x > o; }).length;
  var slot = better === 0 ? 'titular en su puesto' : better === 1 ? 'el segundo de su puesto: pelearía la titularidad' : 'suplente en su puesto (hay ' + better + ' mejores)';
  h += '<h4 style="margin:10px 0 4px">Encaje en nuestro equipo</h4><p class="small" style="margin:0">' + (role && G.PROLES[p.pos][role] ? 'Rol ideal: <b>' + G.PROLES[p.pos][role].n + '</b>. ' : '') + (c.idt && G.IDT[c.idt.k] ? (fit >= 0.3 ? 'Encaja con nuestra identidad (' + c.idt.k.toLowerCase() + '). ' : fit <= -0.3 ? 'Le cuesta el estilo del club (' + c.idt.k.toLowerCase() + '). ' : '') : '') + 'Sería <b>' + slot + '</b>' + (better >= 1 && p.age <= 21 && p.pa >= same[0] ? ', con potencial para ganarse el lugar' : '') + '.</p>';
  var free = p.club < 0, price = free ? 0 : G.askingPrice(p);
  h += '<h4 style="margin:10px 0 4px">Contrato y costo</h4><p class="small" style="margin:0">' + (free ? 'Libre: solo hay que acordar el sueldo.' : 'Contrato por ' + p.contract.years + ' año' + (p.contract.years > 1 ? 's' : '') + ' más, cobra ' + G.money(p.contract.wage) + '/sem. Su club pediría unos <b>' + G.money(price) + '</b>' + (price > c.tBud ? ' (más que nuestro presupuesto de fichajes)' : '') + '.' + (p.contract.years <= 1 ? ' <b>Último año de contrato</b>: puede salir más barato o libre.' : '')) + (G.interest && !G.interest(p, c) ? ' Hoy no le interesa venir.' : '') + '</p>';
  var g = G.scoutGrade(p);
  h += '<p style="margin-top:10px"><span class="tag ' + (g === 'A' ? 'g' : g === 'D' ? 'r' : g === 'B' ? 'y' : '') + '" style="font-size:14px;font-weight:800">Nota ' + g + '</span> ' + G.GRADE_TXT[g] + '</p>';
  return h;
};
(function () {
  var ds = G.dailyScouting;
  G.dailyScouting = function () {
    var S = G.S, ending = (S.scouts || []).filter(function (s) { return s.d <= 1; }).map(function (s) { return s.pid; });
    var r = ds.apply(this, arguments);
    ending.forEach(function (pid) {
      var p = S.players[pid], m = S.inbox.find(function (x) { return x.pid === pid && x.day === S.day && /^Informe: /.test(x.subj) && !x.det; });
      if (!p || !m) return;
      m.det = 1; m.body += G.scoutDetail(p) + (G.isWatched(pid) ? '' : '<p class="small mute">Podés seguirlo desde su ficha para recibir novedades cada mes.</p>');
    });
    return r;
  };
})();

/* ---------- seguimiento ---------- */
G.watchDaily = function (o) {
  var S = G.S; if (!S.watch || !S.watch.length || S.user < 0) return;
  S.watch = S.watch.filter(function (w) { var p = S.players[w.pid]; return p && p.club !== S.user; });
  S.watch.forEach(function (w) {
    var p = S.players[w.pid], ev = [];
    if (p.listed && !w.listed) ev.push('quedó <b>transferible</b>: su club lo vende');
    if (p.club !== w.club) ev.push(p.club >= 0 ? 'fichó por <b>' + G.esc(S.clubs[p.club].n) + '</b>' : 'quedó <b>libre</b>');
    if (p.inj && p.inj.d >= 28 && !w.inj) ev.push('se lesionó: estará unos ' + Math.round(p.inj.d / 7) + ' semanas afuera');
    var ly = p.contract && p.contract.years <= 1 && p.club >= 0;
    if (ly && !w.lastYr) ev.push('entró en su <b>último año de contrato</b>');
    w.listed = !!p.listed; w.club = p.club; w.inj = !!p.inj; w.lastYr = ly;
    if (ev.length) G.msg('Ojeador', 'Seguimiento: ' + G.fullname(p), G.esc(G.fullname(p)) + ' ' + ev.join('; ') + '.', /transferible|libre|último/.test(ev.join()), { pid: p.id });
  });
  if (o.d === 1 && S.watch.length) {
    var rows = S.watch.map(function (w) {
      var p = S.players[w.pid], st = p.st || {}, pj = (st.apps || 0) + (st.sub || 0), dO = G.ovr(p) - w.o0, dV = p.value - w.v0;
      var kn = G.knowOf(p) >= 100;
      return '<li><a data-p="' + p.id + '">' + G.esc(G.fullname(p)) + '</a> (' + (p.club >= 0 ? G.esc(S.clubs[p.club].ab || S.clubs[p.club].n) : 'libre') + '): ' + (kn ? 'nivel ' + G.ovr(p) + (dO ? ' (' + (dO > 0 ? '+' : '') + dO + ')' : '') : 'nivel ' + G.ovrShown(p)) + ', valor ' + G.money(p.value) + (Math.abs(dV) >= w.v0 * 0.1 ? ' (' + (dV > 0 ? 'sube' : 'baja') + ')' : '') + ', ' + (pj ? pj + ' PJ, prom. ' + (st.rt / pj).toFixed(1) : 'sin partidos') + (p.inj ? ', lesionado' : '') + (p.listed ? ', <b>transferible</b>' : '') + '</li>';
    }).join('');
    G.msg('Ojeador', 'Resumen mensual de seguimiento', 'Así están los jugadores que seguimos:<ul>' + rows + '</ul>', false, {});
  }
};
G.DAILY = G.DAILY || []; G.DAILY.push(G.watchDaily);

/* ---------- interfaz ---------- */
U.watchBox = function () {
  var S = G.S, W = G.watch(); if (!W.length) return '<div class="box" style="margin-top:12px"><h3>Seguimiento</h3><p class="small mute" style="margin:0">No seguís a ningún jugador. Desde la ficha de cualquiera podés seguirlo para recibir novedades cada mes y avisos si queda transferible o en su último año.</p></div>';
  return '<div class="box" style="margin-top:12px"><h3>Seguimiento (' + W.length + '/' + G.WATCH_MAX + ')</h3><div class="scroll"><table><thead><tr><th>Pos</th><th>Jugador</th><th class="num">Edad</th><th class="num">MED</th><th class="num" title="Cambio de nivel desde que lo seguís">Cambio</th><th>Club</th><th class="num">Valor</th><th>Estado</th><th></th></tr></thead><tbody>' +
    W.map(function (w) {
      var p = S.players[w.pid]; if (!p) return '';
      var kn = G.knowOf(p) >= 100, dO = G.ovr(p) - w.o0;
      return '<tr class="cl" data-p="' + p.id + '"><td>' + U.pos(p.pos) + '</td><td class="nm">' + G.esc(G.fullname(p)) + '</td><td class="num">' + p.age + '</td><td class="num">' + (kn ? G.ovr(p) : G.ovrShown(p)) + '</td><td class="num">' + (kn && dO ? '<span style="color:' + (dO > 0 ? 'var(--good)' : 'var(--red)') + '">' + (dO > 0 ? '+' : '') + dO + '</span>' : '-') + '</td><td>' + (p.club >= 0 ? G.esc(S.clubs[p.club].n) : 'Libre') + '</td><td class="num">' + G.money(p.value) + '</td><td>' + (p.listed ? '<span class="tag y">Transferible</span> ' : '') + (p.contract && p.contract.years <= 1 && p.club >= 0 ? '<span class="tag">Último año</span> ' : '') + (p.inj ? '<span class="tag r">Lesionado</span>' : '') + '</td><td><button data-unwatch="' + p.id + '" aria-label="Dejar de seguir" title="Dejar de seguir">✕</button></td></tr>';
    }).join('') + '</tbody></table></div></div>';
};
(function () {
  var base = U.vFichajes;
  U.vFichajes = function () {
    base.apply(this, arguments);
    var v = $('#view'); v.insertAdjacentHTML('beforeend', U.watchBox()); U.bindLinks(v);
    v.querySelectorAll('[data-unwatch]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); G.toggleWatch(+b.dataset.unwatch); U.vFichajes(); }; });
  };
})();
G.PLAYER_EXTRA = G.PLAYER_EXTRA || [];
G.PLAYER_EXTRA.push(function (p, mine) {
  if (mine || p.club === G.S.user || (p.loan && p.loan.from === G.S.user)) return '';
  var w = G.isWatched(p.id);
  return '<p class="small"><button data-watch="' + p.id + '">' + (w ? '★ Siguiendo (dejar de seguir)' : '☆ Seguir a este jugador') + '</button>' + (G.knowOf(p) >= 100 ? ' <span class="tag">Nota de ojeo ' + G.scoutGrade(p) + '</span>' : '') + '</p>';
});
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('[data-watch]'); if (!b) return;
  var pid = +b.dataset.watch, er = G.toggleWatch(pid);
  if (er) { U.toast(er); return; }
  var w = G.isWatched(pid); b.textContent = w ? '★ Siguiendo (dejar de seguir)' : '☆ Seguir a este jugador';
  U.toast(w ? 'Lo seguís: vas a recibir novedades cada mes.' : 'Dejaste de seguirlo.');
});
