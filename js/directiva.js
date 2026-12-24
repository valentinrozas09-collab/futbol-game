/* Directiva: objetivos negociables, objetivos secundarios y reuniones.
   - Al arrancar cada temporada la directiva propone el objetivo principal y dos objetivos secundarios
     (Copa, minutos para juveniles, masa salarial, ventas, cerrar sin déficit). Se puede aceptar, pedir un
     objetivo más accesible (puede negarse; si acepta, recorta el presupuesto de fichajes), comprometerse a uno
     más ambicioso (más presupuesto, pero fallar se paga más caro) o pedir cambiar un objetivo secundario.
   - Reuniones trimestrales (abril, julio y octubre): la directiva repasa la tabla, las finanzas y los objetivos;
     se le puede pedir más presupuesto para fichajes, más masa salarial o respaldo público. La respuesta depende
     de la confianza y de la caja del club.
   - Al cierre del año, cada objetivo secundario cumplido suma confianza y cada uno incumplido resta. */

G.objList = function (c) {
  var L = [G.OBJ, G.OBJ2, G.OBJ3, G.OBJ4].filter(Boolean);
  for (var i = 0; i < L.length; i++) for (var k = 0; k < L[i].length; k++) if (L[i][k][0] === c.obj) return { list: L[i], k: k };
  return null;
};
G.SECOBJ = {
  cup: { n: 'Llegar a cuartos de final de la Copa', ok: function (c, D) { return (D.cupR || 0) >= G.CUP_ROUNDS.indexOf('Cuartos de final') + 1; }, can: function (c) { return c.div <= 1 && G.S.cup && G.S.cup.alive.indexOf(c.id) >= 0; } },
  youth: { n: 'Darles minutos a los juveniles: que los de 21 años o menos jueguen al menos el 15% de los minutos', ok: function (c) { return G.dirYouthShare(c) >= 0.15; }, can: function () { return true; } },
  wage: { n: 'Cerrar el año con la masa salarial dentro del presupuesto', ok: function (c) { return G.wageBill(c) <= c.wBud; }, can: function () { return true; } },
  sales: { n: 'Recaudar por ventas al menos ', ok: function (c, D) { return ((c.fin && c.fin.inc && c.fin.inc['Ventas']) || 0) >= D.salesT; }, can: function () { return true; } },
  bal: { n: 'Cerrar el año sin saldo negativo en la caja', ok: function (c) { return c.bal >= 0; }, can: function (c) { return c.bal < c.rep * c.rep * 600; } }
};
G.dirYouthShare = function (c) {
  var tot = 0, y = 0; G.squadOf(c).forEach(function (p) { var m = (p.st && p.st.min) || 0; tot += m; if (p.age <= 21) y += m; });
  return tot ? y / tot : 0;
};
G.secName = function (k, D) { return G.SECOBJ[k].n + (k === 'sales' ? G.money(D.salesT) : ''); };
G.secPick = function (c, not) {
  var w = { cup: 3, youth: (c.youth || 10) >= 14 || (c.idt && c.idt.k === 'Juveniles') ? 4 : 1.5, wage: G.wageBill(c) > c.wBud * 0.95 ? 3 : 1, sales: c.bal < 0 ? 4 : 1.2, bal: c.bal < 0 ? 3 : 1 };
  var keys = Object.keys(G.SECOBJ).filter(function (k) { return G.SECOBJ[k].can(c) && (not || []).indexOf(k) < 0; });
  return keys.length ? G.wpick(keys, function (k) { return w[k] || 1; }) : null;
};
G.dirState = function () { var S = G.S; return S.dirB || (S.dirB = { yr: 0 }); };

/* ---------- propuesta de objetivos al empezar la temporada ---------- */
G.dirNewSeason = function (late) {
  var S = G.S, c = S.clubs[S.user], D = G.dirState();
  var a = G.secPick(c), b = G.secPick(c, [a]);
  S.dirB = { yr: S.year, sec: [a, b].filter(Boolean), salesT: Math.round(c.rep * c.rep * 250 / 10000) * 10000 + 200000, bet: null, neg: 0, swap: 0, cupR: 0, asked: {}, supp: 0 };
  D = S.dirB;
  var L = G.objList(c);
  if (late) { G.msg('Directiva', 'Objetivos secundarios', 'Además del objetivo principal, la directiva te pide:<ul>' + D.sec.map(function (k) { return '<li>' + G.esc(G.secName(k, D)) + '</li>'; }).join('') + '</ul>Se evalúan al cierre del año.', false, {}); return; }
  var opts = [['Aceptar los objetivos', 'ok']];
  if (L && L.k < L.list.length - 1) opts.push(['Pedir un objetivo más accesible', 'low']);
  if (L && L.k > 0) opts.push(['Comprometerme a algo más ambicioso', 'high']);
  opts.push(['Pedir cambiar un objetivo secundario', 'swap']);
  G.msg(G.presOf ? G.presOf(c).n + ' (presidente)' : 'Directiva', 'Reunión de objetivos ' + G.seasonLabel(S.year),
    'Te proponemos para esta temporada:<ul><li>Objetivo principal: <b>' + G.esc(c.obj) + '</b>.</li>' + D.sec.map(function (k) { return '<li>Objetivo secundario: ' + G.esc(G.secName(k, D)) + '.</li>'; }).join('') + '</ul>' +
    'Podemos hablarlo. Si querés un objetivo más accesible, vamos a invertir menos en refuerzos; si te comprometés a más, ponemos más plata, pero no cumplir va a pesar más.', true,
    { act: 'opt', fn: 'dirobj', opts: opts });
};
G.OPTH.dirobj = function (m, k) {
  var S = G.S, c = S.clubs[S.user], D = G.dirState(), L = G.objList(c);
  if (k === 'ok') return { txt: 'Objetivos aceptados.' };
  if (k === 'swap') {
    if (D.swap) return { err: 'Ya cambiaste un objetivo secundario esta temporada.' };
    var out = D.sec[D.sec.length - 1], nw = G.secPick(c, D.sec);
    if (!nw) return { err: 'No hay otro objetivo secundario para proponer.' };
    D.sec[D.sec.length - 1] = nw; D.swap = 1;
    return { txt: 'En lugar de "' + G.secName(out, D) + '", el objetivo secundario pasa a ser: <b>' + G.secName(nw, D) + '</b>.' };
  }
  if (!L) return { err: 'No se pudo identificar el objetivo.' };
  if (k === 'low') {
    var ch = G.clamp(0.2 + c.conf / 180 + (S.manager && S.manager.hist ? S.manager.hist.filter(function (h) { return h.ok; }).length * 0.05 : 0), 0.15, 0.8);
    if (G.rand() < ch) {
      var o = L.list[L.k + 1]; c.obj = o[0]; c.objPos = o[1]; c.tBud = Math.round(c.tBud * 0.85 / 10000) * 10000; c.conf = Math.max(0, c.conf - 2); D.neg = -1;
      return { txt: 'La directiva aceptó: el objetivo pasa a ser <b>' + G.esc(o[0]) + '</b>. A cambio, el presupuesto de fichajes baja a ' + G.money(c.tBud) + '.' };
    }
    c.conf = Math.max(0, c.conf - 4);
    return { txt: 'La directiva no aceptó: el objetivo se mantiene y no les gustó el pedido (la confianza baja un poco).' };
  }
  if (k === 'high') {
    var o2 = L.list[L.k - 1]; c.obj = o2[0]; c.objPos = o2[1]; c.tBud = Math.round(c.tBud * 1.2 / 10000) * 10000 + 100000; c.conf = Math.min(100, c.conf + 3); D.bet = 'high'; D.neg = 1;
    return { txt: 'Compromiso asumido: <b>' + G.esc(o2[0]) + '</b>. La directiva sube el presupuesto de fichajes a ' + G.money(c.tBud) + '. Si no se cumple, el golpe en la confianza será mayor.' };
  }
  return { txt: 'Sin cambios.' };
};

/* ---------- reuniones trimestrales ---------- */
G.dirMood = function (c) { return c.conf >= 70 ? 'muy conforme' : c.conf >= 50 ? 'conforme' : c.conf >= 30 ? 'preocupada' : 'muy disconforme'; };
G.secProgress = function (c, k, D) {
  if (k === 'cup') return (D.cupR || 0) ? 'llegó hasta ' + G.CUP_ROUNDS[Math.min(D.cupR, G.CUP_ROUNDS.length) - 1].toLowerCase() : 'todavía sin jugar';
  if (k === 'youth') return Math.round(G.dirYouthShare(c) * 100) + '% de los minutos';
  if (k === 'wage') return G.money(G.wageBill(c)) + ' de ' + G.money(c.wBud) + '/sem';
  if (k === 'sales') return G.money((c.fin && c.fin.inc && c.fin.inc['Ventas']) || 0) + ' recaudados';
  if (k === 'bal') return 'caja ' + G.money(c.bal);
  return '';
};
G.dirMeeting = function () {
  var S = G.S, c = S.clubs[S.user], D = G.dirState(), pos = G.objPosOf ? G.objPosOf(S.user) : null;
  var pt = pos != null ? 'Hoy estamos <b>' + pos + 'º</b> y el objetivo pide terminar <b>' + c.objPos + 'º</b> o mejor' + (pos <= c.objPos ? ': vamos bien.' : pos <= c.objPos + 3 ? ': estamos cerca, pero hay que mejorar.' : ': estamos lejos.') : '';
  var sec = (D.sec || []).map(function (k) { return '<li>' + G.esc(G.secName(k, D)) + ' — ' + G.secProgress(c, k, D) + (G.SECOBJ[k].ok(c, D) ? ' <span class="tag g">en camino</span>' : '') + '</li>'; }).join('');
  G.msg(G.presOf ? G.presOf(c).n + ' (presidente)' : 'Directiva', 'Reunión de directiva', 'La comisión está <b>' + G.dirMood(c) + '</b> con tu trabajo (confianza ' + Math.round(c.conf) + '%). ' + pt + '<br>Caja: ' + G.money(c.bal) + ' · presupuesto de fichajes ' + G.money(c.tBud) + ' · masa salarial ' + G.money(G.wageBill(c)) + ' de ' + G.money(c.wBud) + '/sem.' + (sec ? '<br>Objetivos secundarios:<ul>' + sec + '</ul>' : '') + '¿Querés plantear algo?', false,
    { act: 'opt', fn: 'dirmeet', opts: [['Pedir más presupuesto para fichajes', 'tbud'], ['Pedir ampliar la masa salarial', 'wbud'], ['Pedir respaldo público', 'supp'], ['Nada por ahora', 'no']] });
};
G.OPTH.dirmeet = function (m, k) {
  var S = G.S, c = S.clubs[S.user], D = G.dirState();
  D.asked = D.asked || {};
  if (k === 'no') return { txt: 'La reunión terminó sin pedidos.' };
  if (D.asked[k] >= 2) return { err: 'Ya hiciste ese pedido dos veces esta temporada.' };
  D.asked[k] = (D.asked[k] || 0) + 1;
  if (k === 'tbud') {
    var extra = Math.round(Math.max(0, c.bal) * 0.12 / 10000) * 10000;
    if (c.conf >= 55 && extra >= 50000) { c.tBud += extra; return { txt: 'Aprobado: suman ' + G.money(extra) + ' al presupuesto de fichajes (ahora ' + G.money(c.tBud) + ').' }; }
    if (c.conf < 40) c.conf = Math.max(0, c.conf - 2);
    return { txt: extra < 50000 ? 'No hay caja para más refuerzos.' : 'Por ahora no: primero quieren ver resultados.' };
  }
  if (k === 'wbud') {
    if (c.conf >= 60 && c.bal > c.wBud * 20) { var add = Math.round(c.wBud * 0.08 / 100) * 100; c.wBud += add; return { txt: 'Aprobado: la masa salarial sube ' + G.money(add) + '/sem (ahora ' + G.money(c.wBud) + ').' }; }
    if (c.conf < 40) c.conf = Math.max(0, c.conf - 2);
    return { txt: 'No: la masa salarial no se toca por ahora.' };
  }
  if (k === 'supp') {
    if (D.supp) return { err: 'La directiva ya te respaldó públicamente esta temporada.' };
    D.supp = 1;
    if (c.conf >= 30 && c.conf < 65) { c.conf = Math.min(100, c.conf + 5); G.news('La directiva de ' + c.n + ' ratificó al entrenador.'); return { txt: 'El presidente salió a respaldarte en los medios. La confianza sube.' }; }
    if (c.conf >= 65) return { txt: 'Te respaldan, pero no hacía falta: la confianza ya es alta.' };
    return { txt: 'Prefirieron no salir a hablar: la situación es delicada.' };
  }
  return { txt: 'Sin cambios.' };
};

/* ---------- seguimiento y cierre ---------- */
(function () {
  var ar = G.applyResult;
  G.applyResult = function (fx, m) {
    var r = ar.apply(this, arguments), S = G.S;
    if (fx.comp === 'CUP' && (fx.h === S.user || fx.a === S.user)) { var D = G.dirState(); D.cupR = Math.max(D.cupR || 0, fx.r || 0); }
    return r;
  };
})();
G.dirDailyB = function (o) {
  var S = G.S; if (S.user < 0 || !S.clubs[S.user]) return;
  var D = G.dirState();
  if (D.yr !== S.year) { G.dirNewSeason(o.m > 3); return; }
  if (o.d === 1 && (o.m === 4 || o.m === 7 || o.m === 10)) G.dirMeeting();
};
G.dirSeasonEndB = function () {
  var S = G.S, c = S.clubs[S.user], D = S.dirB; if (!c || !D || !D.sec) return;
  var lines = [], dc = 0;
  D.sec.forEach(function (k) { var ok = G.SECOBJ[k].ok(c, D); dc += ok ? 4 : -3; lines.push('<li>' + G.esc(G.secName(k, D)) + ': ' + (ok ? '<b style="color:var(--good)">cumplido</b>' : '<b style="color:var(--red)">no cumplido</b>') + ' (' + G.secProgress(c, k, D) + ')</li>'); });
  var last = S.manager && S.manager.hist ? S.manager.hist[S.manager.hist.length - 1] : null, txt = '';
  if (D.bet === 'high' && last) { if (last.ok) { dc += 5; txt = 'Cumpliste el objetivo ambicioso al que te comprometiste: la directiva lo valora especialmente.'; } else { dc -= 8; txt = 'No se cumplió el objetivo ambicioso al que te comprometiste: pesa en la confianza.'; } }
  c.conf = G.clamp(c.conf + dc, 0, 100);
  G.msg('Directiva', 'Objetivos secundarios: balance', '<ul>' + lines.join('') + '</ul>' + txt + ' Confianza ' + (dc >= 0 ? '+' : '') + dc + '.', false, {});
};
G.DAILY = G.DAILY || []; G.SEASON_END = G.SEASON_END || [];
G.DAILY.push(G.dirDailyB); G.SEASON_END.push(G.dirSeasonEndB);

/* ---------- interfaz (Inicio, recuadro de la directiva) ---------- */
(function () {
  var base = U.dirBox;
  U.dirBox = function (c) {
    var h = base ? base.apply(this, arguments) || '' : '', D = G.S.dirB;
    if (!D || !D.sec || !D.sec.length) return h;
    return h + '<div class="small" style="margin-top:8px"><b>Objetivos secundarios</b>' + (D.bet === 'high' ? ' <span class="tag y">Te comprometiste a más</span>' : D.neg < 0 ? ' <span class="tag">Objetivo negociado</span>' : '') + '<ul style="margin:4px 0 0;padding-left:18px">' + D.sec.map(function (k) { var ok = G.SECOBJ[k].ok(c, D); return '<li>' + G.esc(G.secName(k, D)) + ' <span class="mute">(' + G.secProgress(c, k, D) + ')</span>' + (ok ? ' ✓' : '') + '</li>'; }).join('') + '</ul></div>';
  };
})();
