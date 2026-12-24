/* Carga física acumulada y planes individuales.
   Además de la carga de entrenamiento (p.load, ver entreno.js), cada jugador del plantel acumula carga de partidos:
   - carga aguda: minutos de los últimos 7 días; carga crónica: promedio semanal de las últimas 4 semanas;
   - relación aguda/crónica: si salta muy por encima de lo habitual (>1,5) el cuerpo no está preparado;
   - partidos en 10 días, minutos del último mes, lesiones de los últimos 12 meses y edad.
   Todo eso arma un factor de riesgo de lesión (partidos y entrenamientos). Para cada jugador se puede elegir un plan
   individual: normal, cuidar (gestión de cargas), reforzar (físico extra) o readaptación (vuelta de lesión). */

G.LPLANS = {
  normal: { n: 'Normal', d: 'Sigue la planificación del plantel.', load: 1, risk: 1, phys: 1, gen: 1 },
  cuidar: { n: 'Cuidar', d: 'Gestión de cargas: entrena menos fuerte y se recupera mejor. Desarrolla un poco menos.', load: 0.6, risk: 0.8, phys: 0.85, gen: 0.9 },
  reforzar: { n: 'Reforzar físico', d: 'Trabajo físico extra: mejora resistencia y fuerza más rápido, pero suma carga.', load: 1.35, risk: 1.1, phys: 1.4, gen: 1 },
  readapt: { n: 'Readaptación', d: 'Vuelta progresiva tras una lesión: mucho menos riesgo de recaída, pero gana ritmo más lento.', load: 0.4, risk: 0.75, phys: 0.7, gen: 0.8 }
};
G.PHYS_K = ['sta', 'str', 'acc', 'pac', 'agi', 'jmp'];
G.lplanOf = function (p) { return G.LPLANS[p.lplan] || G.LPLANS.normal; };

/* ---------- historial de lesiones ---------- */
(function () {
  var inj = G.injure;
  G.injure = function (p) { var had = !!p.inj, r = inj.apply(this, arguments); if (p.inj && !had) { p.injHist = (p.injHist || []).concat([[G.S.day, p.inj.d, p.inj.n]]).slice(-10); } return r; };
})();

/* ---------- carga de partidos ---------- */
G.workload = function (p) {
  var S = G.S, ml = p.ml || [], ac = 0, ch = 0, m30 = 0, g10 = 0;
  ml.forEach(function (r) {
    var ago = S.day - r[0];
    if (ago < 7) ac += r[1];
    if (ago < 28) ch += r[1];
    if (ago < 30) m30 += r[1];
    if (ago < 10 && r[1] > 0) g10++;
  });
  ch /= 4;
  var ratio = ch >= 30 ? ac / ch : 1; // sin base de minutos (vuelta de un parate) no hay salto que medir
  var injY = (p.injHist || []).filter(function (h) { return S.day - h[0] < 365; }).length;
  return { ac: ac, ch: ch, ratio: ratio, m30: m30, g10: g10, injY: injY };
};
G.loadRiskF = function (p) {
  if (p.club !== G.S.user) return 1;
  var w = G.workload(p), f = 1;
  if (w.ratio > 1.5) f *= 1 + (w.ratio - 1.5) * 0.6;
  if (w.g10 >= 3) f *= 1.3;
  if (w.injY >= 2) f *= 1 + 0.12 * Math.min(4, w.injY);
  if (p.age >= 31) f *= 1 + (p.age - 30) * 0.04;
  if ((p.load || 0) > 7) f *= 1.15;
  return Math.min(2.5, f) * G.lplanOf(p).risk;
};
G.riskLevel = function (p) { var f = G.loadRiskF(p) * (p.hid.inj / 9) * (p.cond < 70 ? 1.4 : 1); return f >= 2 ? 2 : f >= 1.35 ? 1 : 0; };
(function () {
  var base = G.relapseF;
  G.relapseF = function (p) { return base(p) * G.loadRiskF(p); };
  // desarrollo según el plan individual
  var tm = G.trainMult;
  G.trainMult = function (c, p, k) { var m = tm.apply(this, arguments), pl = G.lplanOf(p); return m * (G.PHYS_K.indexOf(k) >= 0 ? pl.phys : pl.gen); };
})();

/* ---------- aviso semanal del preparador físico ---------- */
G.loadWeek = function (c) {
  var S = G.S; if (c.id !== S.user) return;
  var hot = G.squadOf(c).filter(function (p) { return !p.inj && !(p.loan && p.club !== c.id) && G.riskLevel(p) === 2 && (p.lplan || 'normal') === 'normal'; });
  // los que vuelven de una lesión larga pasan solos a readaptación si el preparador es bueno
  G.squadOf(c).forEach(function (p) {
    if (p.retDay === S.day - 1 && (p.injLen || 0) >= 21 && G.sv(c, 'PF', 'prev') >= 13 && !p.lplan) { p.lplan = 'readapt'; p.lplanAuto = S.day + 21; }
    if (p.lplanAuto && S.day >= p.lplanAuto) { if (p.lplan === 'readapt') p.lplan = 'normal'; p.lplanAuto = null; }
  });
  if (hot.length && !(c.loadWarn > S.day - 21)) {
    c.loadWarn = S.day;
    G.msg('Preparador físico', 'Riesgo de lesión alto: ' + hot.map(function (p) { return G.pname(p); }).slice(0, 4).join(', '), 'Vienen con mucha carga acumulada (partidos seguidos, saltos de minutos o lesiones recientes): ' +
      hot.map(function (p) { var w = G.workload(p); return '<b>' + G.esc(G.pname(p)) + '</b> (' + w.m30 + '\' en el mes, ' + w.g10 + ' partidos en 10 días' + (w.injY ? ', ' + w.injY + ' lesión' + (w.injY > 1 ? 'es' : '') + ' en el año' : '') + ')'; }).join(', ') + '. Sugiero pasarlos a un plan de cuidado unas semanas o rotarlos.', true,
      { act: 'opt', fn: 'load', ids: hot.map(function (p) { return p.id; }), opts: [['Pasarlos a plan "Cuidar"', 'care'], ['Seguir igual', 'keep']] });
  }
};
G.OPTH.load = function (m, k) {
  var S = G.S;
  if (k === 'care') { (m.ids || []).forEach(function (id) { var p = S.players[id]; if (p && p.club === S.user) { p.lplan = 'cuidar'; p.lplanAuto = S.day + 21; } }); return { txt: 'Pasaron a plan de cuidado por tres semanas.' }; }
  return { txt: 'Siguen con la planificación normal.' };
};
G.WEEKLY = G.WEEKLY || []; G.WEEKLY.push(G.loadWeek);

/* ---------- interfaz ---------- */
U.loadBox = function (c) {
  var ps = G.squadOf(c).filter(function (p) { return !(p.loan && p.club !== c.id); }).sort(function (a, b) { return G.loadRiskF(b) * b.hid.inj - G.loadRiskF(a) * a.hid.inj; });
  var lvl = ['<span style="color:var(--good);font-weight:700">Bajo</span>', '<span style="color:#c98a00;font-weight:700">Medio</span>', '<span style="color:var(--red);font-weight:700">Alto</span>'];
  return '<div class="box" style="margin-top:14px"><h3>Carga física y planes individuales</h3><p class="small mute" style="margin-top:0">El riesgo combina la carga de partidos (minutos de la semana contra lo habitual, partidos seguidos), la de entrenamiento, las lesiones del último año, la edad y la propensión a lesionarse. ' +
    Object.keys(G.LPLANS).map(function (k) { return '<b>' + G.LPLANS[k].n + '</b>: ' + G.LPLANS[k].d; }).join(' ') + '</p><div class="scroll"><table><thead><tr><th>Jugador</th><th class="num">Min. 7 días</th><th class="num">Prom. semanal</th><th class="num">Min. mes</th><th class="num">PJ 10 días</th><th class="num">Lesiones año</th><th>Riesgo</th><th>Plan</th></tr></thead><tbody>' +
    ps.map(function (p) {
      var w = G.workload(p), r = p.inj ? '<span class="tag r">Lesionado</span>' : lvl[G.riskLevel(p)];
      return '<tr><td class="nm">' + U.pos(p.pos) + ' <a data-p="' + p.id + '">' + G.esc(G.pname(p)) + '</a></td><td class="num">' + w.ac + '</td><td class="num">' + Math.round(w.ch) + (w.ratio > 1.5 ? ' <span class="tag r" title="Jugó mucho más que lo habitual">↑</span>' : '') + '</td><td class="num">' + w.m30 + '</td><td class="num">' + w.g10 + '</td><td class="num">' + w.injY + '</td><td>' + r + '</td><td><select data-lp="' + p.id + '">' +
        Object.keys(G.LPLANS).map(function (k) { return '<option value="' + k + '" ' + ((p.lplan || 'normal') === k ? 'selected' : '') + '>' + G.LPLANS[k].n + '</option>'; }).join('') + '</select></td></tr>';
    }).join('') + '</tbody></table></div></div>';
};
(function () {
  var base = U.vEntreno;
  U.vEntreno = function () {
    base.apply(this, arguments);
    var c = U.uc(), v = $('#view'); v.insertAdjacentHTML('beforeend', U.loadBox(c));
    v.querySelectorAll('[data-lp]').forEach(function (s) { s.onchange = function () { var p = G.S.players[+s.dataset.lp]; p.lplan = s.value === 'normal' ? null : s.value; p.lplanAuto = null; }; });
  };
})();
G.PLAYER_EXTRA = G.PLAYER_EXTRA || [];
G.PLAYER_EXTRA.push(function (p, mine) {
  if (!mine) return '';
  var w = G.workload(p), r = ['bajo', 'medio', 'alto'][G.riskLevel(p)];
  return '<p class="small">Carga: ' + w.m30 + '\' en el último mes · ' + w.g10 + ' partidos en 10 días · ' + w.injY + ' lesión' + (w.injY === 1 ? '' : 'es') + ' en el año · riesgo <b>' + r + '</b> · plan <b>' + G.lplanOf(p).n.toLowerCase() + '</b>.</p>';
});
