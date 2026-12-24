/* Historial de minutos y objetivos de minutos.
   - Historial: minutos por mes de cada jugador (partidos oficiales), titularidades, ingresos desde el banco y porcentaje
     de los minutos del equipo, en la temporada y en los últimos 30 días.
   - Objetivos: además de lo que espera por su rol de contrato, el DT puede fijar un objetivo de minutos por jugador
     (desarrollo de un juvenil, titular indiscutido, gestión de un veterano, poco prioritario). El asistente sigue
     el cumplimiento: cumplir el objetivo de desarrollo acelera la evolución del juvenil y el de gestión cuida al
     veterano; si un objetivo se desvía mucho, avisa. */

G.MTGT = {
  rol: { n: 'Según su rol', d: 'Lo que espera por su contrato.' },
  dev: { n: 'Desarrollo (25-50%)', lo: 0.25, hi: 0.5, d: 'Juvenil que necesita minutos para crecer: si los suma, evoluciona más rápido.' },
  tit: { n: 'Titular indiscutido (75%+)', lo: 0.75, hi: 1, d: 'Juega siempre que esté bien.' },
  ges: { n: 'Gestión (40-65%)', lo: 0.4, hi: 0.65, d: 'Veterano o propenso a lesiones: dosificarlo baja el riesgo.' },
  baja: { n: 'Poco prioritario (<15%)', lo: 0, hi: 0.15, d: 'Fuera de los planes: juega solo si hace falta.' }
};
G.mtgtOf = function (p) {
  var k = p.mtgt && G.MTGT[p.mtgt] ? p.mtgt : 'rol';
  if (k !== 'rol') return { k: k, lo: G.MTGT[k].lo, hi: G.MTGT[k].hi };
  var ri = G.ROLES.indexOf(G.roleOf ? G.roleOf(p) : (p.contract ? p.contract.role : 'Suplente')), e = G.ROLE_SHARE[ri < 0 ? 3 : ri];
  return { k: 'rol', lo: Math.max(0, e - 0.15), hi: Math.min(1, e + 0.2) };
};
// minutos del equipo (partidos oficiales) entre dos días
G.teamMins = function (from, to) {
  var S = G.S;
  return S.fixtures.filter(function (f) { return f.done && !f.cancel && f.comp !== 'AMI' && f.day >= from && f.day <= to && (f.h === S.user || f.a === S.user); }).length * 90;
};
G.minHist = function (p) {
  var S = G.S, y0 = G.dayNum(S.year, 1, 1), months = {}, st = 0, sub = 0;
  G.mlOff(p).forEach(function (r) {
    if (r[0] < y0) return;
    var m = G.dateOf(r[0]).m; months[m] = (months[m] || 0) + r[1];
    if (r[1] > 0) { if (r[5]) sub++; else st++; }
  });
  var tm = G.teamMins(y0, S.day), t30 = G.teamMins(S.day - 30, S.day), m30 = G.mlOff(p).filter(function (r) { return S.day - r[0] <= 30; }).reduce(function (a, r) { return a + r[1]; }, 0);
  return { months: months, st: st, sub: sub, share: tm ? Math.min(1, (p.minsSeason || 0) / tm) : null, share30: t30 >= 180 ? Math.min(1, m30 / t30) : null, m30: m30 };
};
G.mtgtStatus = function (p) {
  var t = G.mtgtOf(p), h = G.minHist(p), s = h.share30 != null ? h.share30 : h.share;
  if (s == null) return { s: null, ok: null, t: t };
  var ok = s < t.lo - 0.05 ? -1 : s > t.hi + 0.1 ? 1 : 0;
  if (ok === 1 && (t.k === 'dev' || t.k === 'tit' || t.k === 'rol')) ok = 0; // jugar de más no es un problema para un juvenil en desarrollo
  if (ok === -1 && t.k === 'baja') ok = 0;
  return { s: s, t: t, ok: ok };
};
// efectos de cumplir el objetivo
(function () {
  var tm = G.trainMult;
  G.trainMult = function (c, p) { var m = tm.apply(this, arguments); if (p.mtgt === 'dev' && p.club === G.S.user) { var st = G.mtgtStatus(p); if (st.ok === 0) m *= 1.12; } return m; };
  var lr = G.loadRiskF;
  if (lr) G.loadRiskF = function (p) { var f = lr(p); if (p.mtgt === 'ges' && p.club === G.S.user) { var st = G.mtgtStatus(p); if (st.ok === 0 || st.ok === -1) f *= 0.85; } return f; };
})();
G.mtgtWeek = function (c) {
  var S = G.S; if (c.id !== S.user) return;
  var off = G.squadOf(c).filter(function (p) {
    if (!p.mtgt || p.inj || p.loan) return false;
    var st = G.mtgtStatus(p); return st.ok != null && st.ok !== 0 && !(p.mtgtWarn > S.day - 28);
  });
  if (!off.length) return;
  off.forEach(function (p) { p.mtgtWarn = S.day; });
  G.msg('Asistente', 'Objetivos de minutos desviados', 'Estos jugadores se alejan del objetivo de minutos que fijaste: ' + off.map(function (p) {
    var st = G.mtgtStatus(p); return '<b>' + G.esc(G.pname(p)) + '</b> (' + G.MTGT[p.mtgt].n.toLowerCase() + ': viene jugando el ' + Math.round(st.s * 100) + '%, ' + (st.ok < 0 ? 'menos' : 'más') + ' de lo previsto)';
  }).join(', ') + '. Podés ajustar el objetivo o la rotación en Plantel.', false, { tag: 'mtgt' });
};
G.WEEKLY = G.WEEKLY || []; G.WEEKLY.push(G.mtgtWeek);

/* ---------- interfaz ---------- */
U.MES_C = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
U.minutesBox = function (c) {
  var S = G.S, ps = G.squadOf(c).filter(function (p) { return !(p.loan && p.club !== c.id); }).sort(function (a, b) { return (b.minsSeason || 0) - (a.minsSeason || 0); });
  var cur = G.dateOf(S.day).m, ms = []; for (var m = 1; m <= cur; m++) ms.push(m);
  ms = ms.filter(function (m) { return ps.some(function (p) { return G.minHist(p).months[m]; }); });
  var pc = function (x) { return x == null ? '-' : Math.round(x * 100) + '%'; };
  return '<div class="box" style="margin-top:14px"><h3>Minutos y objetivos</h3><p class="small mute" style="margin-top:0">Minutos oficiales por mes de esta temporada. El objetivo por defecto es el de su rol de contrato; podés fijar otro: ' +
    Object.keys(G.MTGT).filter(function (k) { return k !== 'rol'; }).map(function (k) { return '<b>' + G.MTGT[k].n + '</b>: ' + G.MTGT[k].d; }).join(' ') + '</p><div class="scroll"><table><thead><tr><th>Jugador</th>' + ms.map(function (m) { return '<th class="num">' + U.MES_C[m - 1] + '</th>'; }).join('') +
    '<th class="num">Tit.</th><th class="num">Ing.</th><th class="num">% temp.</th><th class="num">% 30 días</th><th>Objetivo</th></tr></thead><tbody>' +
    ps.map(function (p) {
      var h = G.minHist(p), st = G.mtgtStatus(p), col = st.ok == null ? '' : st.ok === 0 ? 'var(--good)' : 'var(--red)';
      return '<tr><td class="nm">' + U.pos(p.pos) + ' <a data-p="' + p.id + '">' + G.esc(G.pname(p)) + '</a></td>' + ms.map(function (m) { return '<td class="num">' + (h.months[m] || '') + '</td>'; }).join('') +
        '<td class="num">' + h.st + '</td><td class="num">' + h.sub + '</td><td class="num">' + pc(h.share) + '</td><td class="num" style="color:' + col + ';font-weight:700" title="Objetivo: ' + Math.round(st.t.lo * 100) + '-' + Math.round(st.t.hi * 100) + '%">' + pc(h.share30) + '</td><td><select data-mt="' + p.id + '">' +
        Object.keys(G.MTGT).map(function (k) { return '<option value="' + k + '" ' + ((p.mtgt || 'rol') === k ? 'selected' : '') + '>' + G.MTGT[k].n + '</option>'; }).join('') + '</select></td></tr>';
    }).join('') + '</tbody></table></div></div>';
};
(function () {
  var base = U.vPlantel;
  U.vPlantel = function () {
    base.apply(this, arguments);
    var v = $('#view'); v.insertAdjacentHTML('beforeend', U.minutesBox(U.uc())); U.bindLinks(v);
    v.querySelectorAll('[data-mt]').forEach(function (s) { s.onchange = function () { var p = G.S.players[+s.dataset.mt]; p.mtgt = s.value === 'rol' ? null : s.value; U.vPlantel(); }; });
  };
})();
G.PLAYER_EXTRA = G.PLAYER_EXTRA || [];
G.PLAYER_EXTRA.push(function (p, mine) {
  if (!mine) return '';
  var h = G.minHist(p), st = G.mtgtStatus(p), ks = Object.keys(h.months).map(Number).sort(function (a, b) { return a - b; });
  if (!ks.length) return '';
  var mx = Math.max.apply(null, ks.map(function (k) { return h.months[k]; }).concat([1]));
  return '<div class="small" style="margin:8px 0"><b>Minutos por mes</b> · ' + h.st + ' titular, ' + h.sub + ' desde el banco' + (h.share != null ? ' · ' + Math.round(h.share * 100) + '% de los minutos del equipo' : '') + ' · objetivo ' + G.MTGT[st.t.k].n.toLowerCase() + ' (' + Math.round(st.t.lo * 100) + '-' + Math.round(st.t.hi * 100) + '%)' +
    '<div style="display:flex;gap:4px;align-items:flex-end;height:46px;margin-top:4px">' + ks.map(function (k) { return '<div title="' + U.MES_C[k - 1] + ': ' + h.months[k] + '\'" style="flex:1;max-width:34px;text-align:center"><div style="background:var(--grn,#1a7f3c);height:' + Math.max(2, Math.round(h.months[k] / mx * 32)) + 'px;border-radius:3px 3px 0 0"></div><div class="mute" style="font-size:10px">' + U.MES_C[k - 1] + '</div></div>'; }).join('') + '</div></div>';
});
