/* Planificación de temporada y evaluación del proyecto.
   Al empezar cada temporada (o en cualquier momento, desde Club) se arma el plan:
   - Puestos a reforzar (hasta 3): con el mercado abierto, la secretaría acerca opciones para esos puestos.
   - Juveniles a promocionar (hasta 3): quedan con objetivo de minutos "desarrollo"; los de inferiores suben al plantel.
   - Transferibles: se marcan desde el mismo plan.
   - Política salarial: recortar, mantener o invertir (sobre la masa salarial aprobada).
   - Amistosos y pretemporada se siguen organizando con el preparador (mensaje de pretemporada).
   Al terminar el año llega la evaluación del proyecto: objetivo principal, secundarios de la directiva, refuerzos
   en los puestos elegidos, crecimiento de los juveniles, ventas y masa salarial, con una nota de 1 a 10. */

G.WAGEPOL = { cut: { n: 'Recortar', f: 0.95, d: 'Bajar la masa salarial a un 95% de lo aprobado.' }, keep: { n: 'Mantener', f: 1, d: 'No pasarse de la masa salarial aprobada.' }, inv: { n: 'Invertir', f: 1.08, d: 'Usar todo el margen y hasta un 8% más si hace falta reforzar.' } };
G.plan = function () {
  var S = G.S, c = S.clubs[S.user];
  if (!S.plan || S.plan.yr !== S.year) S.plan = { yr: S.year, reinf: [], youth: [], sell: [], wage: 'keep', posBest: {}, y0: {}, d0: S.day, sold: [], tips: {} };
  return S.plan;
};
G.posBest = function (c, pos) { return G.squadOf(c).filter(function (p) { return p.pos === pos; }).map(G.ovr).sort(function (a, b) { return b - a; })[0] || 0; };
G.planToggle = function (kind, v) {
  var S = G.S, c = S.clubs[S.user], P = G.plan();
  if (kind === 'reinf') {
    var i = P.reinf.indexOf(v);
    if (i >= 0) { P.reinf.splice(i, 1); return null; }
    if (P.reinf.length >= 3) return 'Elegí como máximo 3 puestos para reforzar.';
    P.reinf.push(v); P.posBest[v] = G.posBest(c, v); return null;
  }
  if (kind === 'youth') {
    var pid = +v, j = P.youth.indexOf(pid);
    if (j >= 0) { P.youth.splice(j, 1); var q = S.players[pid]; if (q && q.mtgt === 'dev' && q.mtgtPlan) { delete q.mtgt; delete q.mtgtPlan; } return null; }
    if (P.youth.length >= 3) return 'Elegí como máximo 3 juveniles para promocionar.';
    var A = G.acad ? G.acad() : { pl: [] }, ap = A.pl.find(function (x) { return x.id === pid; });
    if (ap) { var e = G.promoteYouth(pid); if (e) return e; }
    var p = S.players[pid]; if (!p || p.club !== S.user) return 'Ese jugador no está en el plantel.';
    P.youth.push(pid); P.y0[pid] = [G.ovr(p), (p.st && p.st.min) || 0];
    if (G.MTGT && !p.mtgt) { p.mtgt = 'dev'; p.mtgtPlan = 1; }
    return ap ? 'Sube al plantel desde inferiores.' : null;
  }
  if (kind === 'sell') {
    var s = S.players[+v]; if (!s || s.club !== S.user) return 'Jugador no encontrado.';
    s.listed = !s.listed;
    var k = P.sell.indexOf(s.id); if (s.listed && k < 0) P.sell.push(s.id); if (!s.listed && k >= 0) P.sell.splice(k, 1);
    return null;
  }
  if (kind === 'wage' && G.WAGEPOL[v]) { P.wage = v; return null; }
  return 'Opción inválida.';
};
// los transferibles del plan que ya dejaron el club (vendidos, cedidos con opción o liberados)
G.planSoldCheck = function () {
  var S = G.S, P = S.plan; if (!P || P.yr !== S.year) return;
  P.sell.forEach(function (pid) { var p = S.players[pid]; if ((!p || (p.club !== S.user && !(p.loan && p.loan.from === S.user))) && P.sold.indexOf(pid) < 0) P.sold.push(pid); });
};

/* ---------- la secretaría acerca opciones para los puestos a reforzar ---------- */
G.planTips = function (o) {
  var S = G.S, c = S.clubs[S.user]; if (!c || !S.plan || S.plan.yr !== S.year || !S.plan.reinf.length || !G.windowOpen()) return;
  var P = S.plan;
  P.reinf.forEach(function (pos) {
    if (P.tips[pos] && S.day - P.tips[pos] < 12) return;
    var best = G.posBest(c, pos);
    var cands = Object.keys(S.players).map(function (k) { return S.players[k]; }).filter(function (p) {
      if (p.pos !== pos || p.club === S.user || p.loan || p.age > 32) return false;
      if (G.ovr(p) < best + 1) return false;
      var price = p.club < 0 ? 0 : G.askingPrice(p); return price <= c.tBud * 1.15;
    }).sort(function (a, b) { return (G.ovr(b) - b.age * 0.3) - (G.ovr(a) - a.age * 0.3); }).slice(0, 3);
    P.tips[pos] = S.day;
    if (!cands.length) { G.msg('Secretaría técnica', 'Refuerzo para ' + G.POS_NAME[pos].toLowerCase(), 'Buscamos opciones para el puesto, pero no encontramos jugadores mejores que los nuestros al alcance del presupuesto (' + G.money(c.tBud) + ').', false, {}); return; }
    G.msg('Secretaría técnica', 'Opciones para reforzar ' + G.POS_NAME[pos].toLowerCase(), 'Según el plan de temporada, estas son las mejores opciones al alcance:<ul>' + cands.map(function (p) { var kn = G.knowOf(p) >= 100; return '<li><a data-p="' + p.id + '">' + G.esc(G.fullname(p)) + '</a>, ' + p.age + ' años (' + (p.club >= 0 ? G.esc(S.clubs[p.club].n) : 'libre') + '): nivel ' + (kn ? G.ovr(p) : G.ovrShown(p)) + ', ' + (p.club < 0 ? 'sin costo de transferencia' : 'pedirían unos ' + G.money(G.askingPrice(p))) + (p.listed ? ' · transferible' : '') + '</li>'; }).join('') + '</ul>Nuestro mejor ' + G.POS_NAME[pos].toLowerCase() + ' hoy tiene nivel ' + best + '.', false, {});
  });
};
G.planDaily = function (o) {
  var S = G.S; if (S.user < 0) return;
  if ((!S.plan || S.plan.yr !== S.year) && o.m === 1 && o.d === 4) {
    G.plan();
    G.msg('Secretaría técnica', 'Plan de temporada ' + G.seasonLabel(S.year), 'Arranca la temporada: conviene armar el plan desde <b>Club</b>. Elegí hasta tres puestos a reforzar (te acercamos opciones mientras el mercado esté abierto), hasta tres juveniles para promocionar, quiénes son transferibles y la política salarial. Al terminar el año la directiva evalúa el proyecto completo.', true, {});
  }
  G.planSoldCheck();
  if (o.d % 3 === 0) G.planTips(o);
};

/* ---------- evaluación del proyecto ---------- */
G.planEval = function () {
  G.planSoldCheck();
  var S = G.S, c = S.clubs[S.user], P = S.plan, D = S.dirB;
  var last = S.manager && S.manager.hist ? S.manager.hist[S.manager.hist.length - 1] : null;
  var rows = [], pts = 0, max = 0;
  var add = function (name, sc, mx, txt) { pts += sc; max += mx; rows.push('<tr><td>' + name + '</td><td class="num"><b>' + sc + '</b>/' + mx + '</td><td class="small">' + txt + '</td></tr>'); };
  if (last) add('Objetivo principal', last.great ? 4 : last.ok ? 3 : last.pos <= c.objPos + 3 ? 1 : 0, 4, G.esc(last.obj) + ': terminaste ' + last.pos + 'º' + (last.great ? ', por encima de lo esperado.' : last.ok ? '.' : ', no se cumplió.'));
  if (D && D.sec && D.sec.length) { var okN = D.sec.filter(function (k) { return G.SECOBJ[k].ok(c, D); }).length; add('Objetivos de la directiva', okN, D.sec.length, okN + ' de ' + D.sec.length + ' cumplidos.'); }
  if (P && P.yr === S.year) {
    if (P.reinf.length) {
      var up = P.reinf.filter(function (pos) { return G.posBest(c, pos) >= (P.posBest[pos] || 0) + 2; });
      add('Refuerzos', up.length, P.reinf.length, P.reinf.map(function (pos) { var b = G.posBest(c, pos); return G.POS_NAME[pos] + ' ' + (P.posBest[pos] || 0) + ' → ' + b; }).join(', ') + '.');
    }
    if (P.youth.length) {
      var yo = 0, yt = P.youth.map(function (pid) { var p = S.players[pid]; if (!p) return null; var y0 = P.y0[pid] || [G.ovr(p), 0], dm = ((p.st && p.st.min) || 0) - y0[1], dO = G.ovr(p) - y0[0]; var ok = dm >= 600 && dO >= 1; if (ok) yo++; return G.esc(G.pname(p)) + ' (' + dm + '\', ' + (dO > 0 ? '+' : '') + dO + ')'; }).filter(Boolean);
      add('Juveniles', yo, P.youth.length, yt.join(', ') + '. Se espera que sumen al menos 600 minutos y mejoren.');
    }
    if (P.sell.length) { add('Transferibles', Math.min(P.sell.length, P.sold.length), P.sell.length, P.sold.length + ' de ' + P.sell.length + ' salieron del club.'); }
    var wp = G.WAGEPOL[P.wage], wb = G.wageBill(c), okW = wb <= c.wBud * wp.f;
    add('Masa salarial', okW ? 2 : wb <= c.wBud * (wp.f + 0.05) ? 1 : 0, 2, 'Política: ' + wp.n.toLowerCase() + '. Cerrás en ' + G.money(wb) + '/sem sobre ' + G.money(c.wBud) + ' aprobados.');
  } else rows.push('<tr><td colspan="3" class="small mute">No armaste un plan de temporada: solo se evalúan los objetivos.</td></tr>');
  if (!max) return;
  var note = Math.max(1, Math.round(pts / max * 10)), dc = note >= 8 ? 4 : note >= 6 ? 1 : note >= 4 ? -1 : -3;
  c.conf = G.clamp(c.conf + dc, 0, 100);
  S.projHist = S.projHist || []; S.projHist.push({ y: G.seasonLabel(S.year), club: c.n, note: note });
  G.msg('Directiva', 'Evaluación del proyecto ' + G.seasonLabel(S.year), '<table><tbody>' + rows.join('') + '</tbody></table><p>Nota del proyecto: <b style="font-size:18px">' + note + '/10</b>. ' + (note >= 8 ? 'Un año muy bien planificado.' : note >= 6 ? 'Un proyecto que va por buen camino.' : note >= 4 ? 'Hubo cosas que no salieron como se planearon.' : 'El proyecto no cumplió lo que se propuso.') + ' Confianza ' + (dc >= 0 ? '+' : '') + dc + '.</p>', true, {});
};
G.DAILY = G.DAILY || []; G.SEASON_END = G.SEASON_END || [];
G.DAILY.push(G.planDaily); G.SEASON_END.push(G.planEval);

/* ---------- interfaz (Club) ---------- */
U.planBox = function () {
  var S = G.S, c = U.uc(), P = G.plan(), A = G.acad ? G.acad() : { pl: [] };
  var chip = function (on, attr, v, label, title) { return '<button class="' + (on ? 'pri' : '') + '" ' + attr + '="' + v + '"' + (title ? ' title="' + G.esc(title) + '"' : '') + ' style="margin:2px">' + label + '</button>'; };
  var ys = G.squadOf(c).filter(function (p) { return p.age <= 21; }).concat(A.pl.filter(function (p) { return p.age >= 16; })).sort(function (a, b) { return G.ovr(b) - G.ovr(a); });
  var sq = G.squadOf(c).sort(function (a, b) { return G.ovr(a) - G.ovr(b); });
  return '<div class="box" style="margin-top:14px"><h3>Plan de temporada ' + G.seasonLabel(S.year) + '</h3><p class="small mute" style="margin-top:0">Lo que elijas acá se evalúa al terminar el año junto con los objetivos de la directiva.</p>' +
    '<p class="small"><b>Puestos a reforzar</b> (hasta 3; con el mercado abierto llegan opciones):<br>' + G.POS.map(function (pos) { return chip(P.reinf.indexOf(pos) >= 0, 'data-preinf', pos, pos, G.POS_NAME[pos] + ' · mejor actual ' + G.posBest(c, pos)); }).join('') + '</p>' +
    '<p class="small"><b>Juveniles a promocionar</b> (hasta 3; quedan con objetivo de minutos de desarrollo):<br>' + (ys.length ? ys.map(function (p) { var acad = !S.players[p.id]; return chip(P.youth.indexOf(p.id) >= 0, 'data-pyouth', p.id, G.esc(G.pname(p)) + ' · ' + p.age + ' · ' + G.ovr(p) + (acad ? ' (inferiores)' : ''), acad ? 'Al elegirlo sube al plantel' : ''); }).join('') : '<span class="mute">No hay juveniles de 21 años o menos.</span>') + '</p>' +
    '<p class="small"><b>Transferibles</b> (tocá para marcar o desmarcar):<br>' + sq.map(function (p) { return chip(p.listed, 'data-psell', p.id, G.esc(G.pname(p)) + ' · ' + p.pos + ' ' + G.ovr(p)); }).join('') + '</p>' +
    '<p class="small"><b>Política salarial</b>: ' + Object.keys(G.WAGEPOL).map(function (k) { return chip(P.wage === k, 'data-pwage', k, G.WAGEPOL[k].n, G.WAGEPOL[k].d); }).join('') + ' <span class="mute">Hoy: ' + G.money(G.wageBill(c)) + ' de ' + G.money(c.wBud) + '/sem.</span></p>' +
    '<p class="small mute" style="margin-bottom:0">Amistosos y pretemporada: se organizan con el preparador físico desde el mensaje de pretemporada y la Agenda.' + (S.projHist && S.projHist.length ? ' Proyectos anteriores: ' + S.projHist.slice(-4).map(function (h) { return h.y + ' ' + G.esc(h.club) + ' ' + h.note + '/10'; }).join(' · ') + '.' : '') + '</p></div>';
};
(function () {
  var base = U.vClub;
  U.vClub = function () {
    base.apply(this, arguments);
    var v = $('#view'), h = $('#view h2');
    if (h) h.insertAdjacentHTML('afterend', U.planBox()); else v.insertAdjacentHTML('beforeend', U.planBox());
    var bind = function (attr, kind) { v.querySelectorAll('[' + attr + ']').forEach(function (b) { b.onclick = function () { var e = G.planToggle(kind, b.getAttribute(attr)); if (e) U.toast(e); var y = window.scrollY; U.vClub(); U.bindLinks($('#view')); window.scrollTo(0, y); }; }); };
    bind('data-preinf', 'reinf'); bind('data-pyouth', 'youth'); bind('data-psell', 'sell'); bind('data-pwage', 'wage');
  };
})();
