/* El Ascenso de verdad, segunda parte (club del usuario en la B Metro o el Federal A).

   1) Laburo contra partido. Cuando el partido cae un día de semana, a los que también trabajan no siempre les dan
      permiso. Dos días antes llega el aviso con los que tienen problemas (los de horario fijo, como el chofer de
      colectivo o el albañil, más seguido que el estudiante o el profe): pagarles el día, que el club hable con los
      patrones (puede salir bien o no) o jugar sin ellos. Si no se decide nada, van a trabajar.
      Una vez por temporada, un comercio del barrio puede ofrecer trabajo con horario flexible para los que
      laburan: con ese empleo siempre consiguen permiso y entrenan y se recuperan un poco mejor. */

G.ascUser = function () { var S = G.S, c = S.user >= 0 ? S.clubs[S.user] : null; return c && G.isAscClub(c) ? c : null; };
G.JOB_FIXED = { 'albañil': 0.6, 'chofer de colectivo': 0.65, 'metalúrgico': 0.6, 'empleado de una fábrica': 0.55, 'repartidor': 0.45, 'mozo': 0.4, 'electricista': 0.4, 'empleado de comercio': 0.45, 'empleado municipal': 0.35, 'remisero': 0.3, 'profesor de educación física': 0.25 };
G.JOB_FLEX = 'empleado del sponsor (horario flexible)';
G.jobDevOf = function (p) { return p.job === G.JOB_FLEX ? 0.85 : G.jobDevF; };
G.jobRecOf = function (p) { return p.job === G.JOB_FLEX ? 0.93 : G.jobRecF; };
G.labKey = function (fx) { return 'f' + fx.id; };
G.labDaily = function (o) {
  var S = G.S, c = G.ascUser(); if (!c) return;
  S.lab = S.lab || {};
  var fx = G.dayMatches(S.day + 2).filter(function (f) { return f.h === S.user || f.a === S.user; })[0];
  if (!fx || S.lab[G.labKey(fx)]) return;
  var wd = G.dateOf(fx.day).wd; if (wd === 0 || wd === 6) return; // fin de semana: no hay problema
  S.lab[G.labKey(fx)] = { st: 'none' };
  var core = (c.xi || []).map(function (s) { return S.players[s.id]; }).concat((c.bench || []).slice(0, 4).map(function (id) { return S.players[id]; }));
  var out = core.filter(function (p) { return p && p.job && p.job !== G.JOB_FLEX && !p.loan && G.rand() < (G.JOB_FIXED[p.job] != null ? G.JOB_FIXED[p.job] : 0.3); }).slice(0, 3);
  if (!out.length) return;
  var day = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'][wd], opp = S.clubs[fx.h === S.user ? fx.a : fx.h];
  var cost = out.reduce(function (a, p) { return a + Math.max(10000, Math.round((p.wage || 0) * 0.5 / 1000) * 1000); }, 0);
  S.lab[G.labKey(fx)] = { st: 'pend', pids: out.map(function (p) { return p.id; }), day: fx.day, cost: cost };
  G.msg('Ayudante de campo', 'No les dan permiso en el laburo', '<p>El partido con ' + G.esc(opp.n) + ' es el <b>' + day + '</b> y a ' + out.map(function (p) { return '<b>' + G.esc(G.pname(p)) + '</b> (' + G.esc(p.job) + ')'; }).join(', ') +
    ' no les dan permiso en el trabajo.</p><p>Podemos pagarles el día (' + G.money(cost) + ' en total), pedirle al presidente que hable con los patrones (a veces sale, a veces no) o jugar sin ellos. Si no decidimos nada, van a trabajar.</p>', true,
    { act: 'opt', fn: 'laburo', fx: fx.id, opts: [['Pagarles el día', 'pay'], ['Que el club hable con los patrones', 'boss'], ['Jugar sin ellos', 'out']] });
};
G.labOut = function (L) { var S = G.S; L.st = 'out'; L.pids.forEach(function (id) { var p = S.players[id]; if (p) p.away = Math.max(p.away || 0, L.day + 1); }); };
G.OPTH.laburo = function (m, k) {
  var S = G.S, c = S.clubs[S.user], L = S.lab && S.lab['f' + m.fx];
  if (!L || L.st !== 'pend') return { err: 'Ya está resuelto.' };
  if (S.day > L.day) return { err: 'El partido ya se jugó.' };
  if (k === 'pay') { G.expense(c, 'Varios', L.cost); L.st = 'play'; return { txt: 'Les pagaste el día: juegan. Les quedó claro que el club los banca.' }; }
  if (k === 'boss') {
    var ok = G.rand() < 0.45 + c.rep / 250 + (G.fansOf ? (G.fansOf(c) - 50) / 400 : 0);
    if (ok) { L.st = 'play'; c.conf = G.clamp(c.conf + 1, 0, 100); return { txt: 'El presidente habló con los patrones y consiguió el permiso. Juegan sin costo.' }; }
    G.labOut(L);
    L.pids.forEach(function (id) { var p = S.players[id]; if (p) p.morale = G.clamp(p.morale - 2, 5, 100); });
    return { txt: 'No hubo caso: los patrones no los dejan faltar. Esta vez juegan otros.' };
  }
  G.labOut(L);
  return { txt: 'Juegan otros. Ellos van a trabajar y vuelven para el próximo entrenamiento.' };
};
// si llega el partido sin decidir, van a trabajar
(function () {
  var mm = G.makeMatch;
  G.makeMatch = function (fx) {
    var S = G.S, L = S.lab && S.lab[G.labKey(fx)];
    if (L && L.st === 'pend' && (fx.h === S.user || fx.a === S.user)) {
      G.labOut(L);
      S.inbox.forEach(function (m) { if (m.fn === 'laburo' && m.fx === fx.id && !m.done) { m.done = true; m.result = 'No se decidió a tiempo: fueron a trabajar.'; } });
    }
    return mm.apply(this, arguments);
  };
})();
// comercio del barrio con trabajo de horario flexible (una vez por temporada, marzo a mayo)
G.sponsorJobs = function (o) {
  var S = G.S, c = G.ascUser(); if (!c || o.m < 3 || o.m > 5 || (c.flexY === S.year)) return;
  var w = G.squadOf(c).filter(function (p) { return p.job && p.job !== G.JOB_FLEX; });
  if (w.length < 2 || G.rand() > 0.02) return;
  c.flexY = S.year;
  var who = w.sort(function (a, b) { return G.ovr(b) - G.ovr(a); }).slice(0, 3), sp = G.pick(['un corralón del barrio', 'un supermercado de la zona', 'una fábrica de pastas', 'una distribuidora de bebidas', 'una concesionaria de la zona']);
  G.msg('Directiva', 'Trabajo para los jugadores', '<p>El dueño de ' + sp + ', hincha de toda la vida, ofrece emplear a ' + who.map(function (p) { return '<b>' + G.esc(G.pname(p)) + '</b>'; }).join(', ') + ' con <b>horario flexible</b>: siempre van a tener permiso para los partidos y van a poder entrenar y descansar mejor.</p><p>A cambio quiere su cartel en la cancha. ¿Aceptamos?</p>', true,
    { act: 'opt', fn: 'flexjob', pids: who.map(function (p) { return p.id; }), opts: [['Aceptar', 'ok'], ['No, gracias', 'no']] });
};
G.OPTH.flexjob = function (m, k) {
  var S = G.S;
  if (k !== 'ok') return { txt: 'Le agradeciste. Los chicos siguen con sus trabajos de siempre.' };
  var n = 0; m.pids.forEach(function (id) { var p = S.players[id]; if (p && p.club === S.user && p.job) { p.job = G.JOB_FLEX; n++; } });
  return { txt: n ? n + ' jugador' + (n > 1 ? 'es pasaron' : ' pasó') + ' a trabajar en el comercio del sponsor con horario flexible.' : 'Ya no quedaba nadie para ese trabajo.' };
};
G.DAILY = G.DAILY || []; G.DAILY.push(G.labDaily, G.sponsorJobs);

/* 2) La cancha propia. Cada cancha del Ascenso arranca con su estado (según el club). Desde Club se puede:
      - resembrar (mejora bastante; una vez cada dos meses),
      - hacer el drenaje (obra cara, una sola vez: con lluvia la cancha se pone mucho menos pesada y no se rompe),
      - elegir el cuidado semanal: mantenimiento (cuesta por semana y la va mejorando), normal (vuelve a su estado
        de siempre) o dejarla pesada a propósito (pasto largo y sin regar: baja hasta quedar castigada).
      La cancha en mal estado complica el pase corto, sobre todo al visitante: dejarla pesada es una ventaja de
      local si tu equipo juega directo, y un problema si te gusta tocar. Sin drenaje, cada partido con lluvia en
      casa la rompe un poco más. */
G.pitchOf = function (c) {
  if (!c.pitch) { var q = G.pitchQBase ? G.pitchQBase(c) : 1; c.pitch = { q: q, base: q, mode: 'normal', drain: false, seed: -999 }; }
  return c.pitch;
};
(function () {
  G.pitchQBase = G.pitchQ;
  G.pitchQ = function (c) {
    var S = G.S;
    if (!c || !S || c.id !== S.user || !G.isAscClub(c)) return G.pitchQBase(c);
    return Math.round(G.pitchOf(c).q * 100) / 100;
  };
})();
G.pitchCost = function (c, k) { var b = G.wageBill(c); return Math.round((k === 'seed' ? b * 2 : k === 'drain' ? b * 8 : b * 0.25) / 1000) * 1000; };
G.pitchAct = function (k) {
  var S = G.S, c = G.ascUser(); if (!c) return 'Solo en el Ascenso.';
  var P = G.pitchOf(c);
  if (k === 'seed') {
    if (S.day - P.seed < 60) return 'Ya se resembró hace poco: hay que esperar que agarre.';
    G.expense(c, 'Obras', G.pitchCost(c, 'seed')); P.seed = S.day; P.q = Math.min(0.95, P.q + 0.12);
    return 'Se resembró la cancha: quedó ' + G.pitchTxt(P.q) + '.';
  }
  if (k === 'drain') {
    if (P.drain) return 'La cancha ya tiene drenaje.';
    G.expense(c, 'Obras', G.pitchCost(c, 'drain')); P.drain = true;
    return 'Se hizo el drenaje: con lluvia la cancha aguanta mucho mejor.';
  }
  if (['care', 'normal', 'heavy'].indexOf(k) >= 0) { P.mode = k; return k === 'care' ? 'Mantenimiento semanal: la cancha va a ir mejorando.' : k === 'heavy' ? 'Pasto largo y sin regar: la cancha se va a poner pesada.' : 'Cuidado normal.'; }
  return '';
};
G.WEEKLY = G.WEEKLY || [];
G.WEEKLY.push(function (c) {
  if (!G.isAscClub(c)) return;
  var P = G.pitchOf(c);
  if (P.mode === 'care') { G.expense(c, 'Obras', G.pitchCost(c, 'care')); P.q = Math.min(0.95, P.q + 0.015); }
  else if (P.mode === 'heavy') P.q = Math.max(0.5, P.q - 0.025);
  else P.q += (P.base - P.q) * 0.08;
});
// con lluvia: el drenaje la salva; sin drenaje, cada partido con lluvia en casa la rompe un poco más
(function () {
  var wf = G.weatherFor;
  if (wf) G.weatherFor = function (fx) {
    var w = wf.apply(this, arguments), S = G.S, h = S.clubs[fx.h];
    if (h && h.id === S.user && G.isAscClub(h) && G.pitchOf(h).drain && (w.k === 'lluvia' || w.k === 'temporal')) {
      var b = G.pitchQ(h); w.pitch = Math.round(Math.max(0.35, Math.min(b, w.k === 'lluvia' ? 0.86 : 0.76)) * 100) / 100;
    }
    return w;
  };
  var ar = G.applyResult;
  G.applyResult = function (fx, m) {
    var r = ar.apply(this, arguments), S = G.S, h = S.clubs[fx.h];
    if (h && h.id === S.user && G.isAscClub(h) && G.weatherFor) {
      var w = G.weatherFor(fx), P = G.pitchOf(h);
      if (!P.drain && (w.k === 'lluvia' || w.k === 'temporal')) P.q = Math.max(0.45, P.q - (w.k === 'temporal' ? 0.06 : 0.03));
    }
    return r;
  };
})();
U.pitchBox = function (c) {
  var P = G.pitchOf(c), S = G.S, seedWait = S.day - P.seed < 60;
  var mode = function (k, n) { return '<button data-pt2="' + k + '" class="' + (P.mode === k ? 'grn' : '') + '">' + n + '</button>'; };
  return '<div class="box" style="margin-top:14px"><h3>Tu cancha</h3><p class="small" style="margin-top:0">Estado: <b>' + G.pitchTxt(P.q) + '</b> (' + Math.round(P.q * 100) + '/100)' + (P.drain ? ' · con drenaje' : ' · sin drenaje') + '. Una cancha pesada complica el pase corto, más al visitante que a vos: si jugás directo es ventaja de local; si te gusta tocar, te perjudica.' + (P.drain ? '' : ' Sin drenaje, cada partido con lluvia la rompe un poco más.') + '</p>' +
    '<div class="row small" style="flex-wrap:wrap;gap:6px;margin-bottom:8px"><span>Cuidado semanal:</span>' + mode('care', 'Mantenimiento (' + G.money(G.pitchCost(c, 'care')) + '/sem)') + mode('normal', 'Normal') + mode('heavy', 'Dejarla pesada') + '</div>' +
    '<div class="row small" style="flex-wrap:wrap;gap:6px"><button data-pt2="seed"' + (seedWait ? ' disabled' : '') + '>Resembrar (' + G.money(G.pitchCost(c, 'seed')) + ')</button>' + (P.drain ? '' : '<button data-pt2="drain">Hacer el drenaje (' + G.money(G.pitchCost(c, 'drain')) + ')</button>') + '</div></div>';
};
(function () {
  var base = U.vClub;
  U.vClub = function () {
    base.apply(this, arguments);
    var c = G.ascUser(), v = document.getElementById('view'); if (!c || !v) return;
    var rq = [].filter.call(v.querySelectorAll('.box'), function (x) { var h = x.querySelector('h3'); return h && /Renunciar/.test(h.textContent); })[0];
    if (rq) rq.insertAdjacentHTML('beforebegin', U.pitchBox(c)); else v.insertAdjacentHTML('beforeend', U.pitchBox(c));
    v.querySelectorAll('[data-pt2]').forEach(function (b) { b.onclick = function () { U.toast(G.pitchAct(b.dataset.pt2)); U.render(); }; });
  };
})();
