/* Filosofía del entrenador, reconocida a lo largo de la carrera (no se elige en un menú).
   Cada partido oficial suma puntos a cuatro filosofías según la táctica con la que jugaste y el trabajo de la semana:
   - Asociativo: pase corto, ritmo pausado, construcción desde el fondo (ejercicios de salida).
   - Intenso: presión alta, ritmo alto, línea adelantada (ejercicios de presión y transiciones).
   - Pragmático: mentalidad prudente, contragolpe, bloque bajo (ejercicios de bloque defensivo).
   - Ofensivo: mentalidad de ataque y amplitud.
   Al cierre de cada año lo acumulado pesa un 60% y la temporada nueva se suma encima: la filosofía cambia, pero
   despacio. Con al menos una temporada dirigida, la prensa la reconoce (o la define como mixta si dos están parejas).
   Efectos: cuando el equipo juega con las ideas de su entrenador, las entiende mejor (+1 a +2,5% en la calidad de
   las ocasiones, según lo marcada que sea la filosofía), y los clubes con una identidad afín la valoran en las ofertas. */

G.PHIL = {
  aso: { n: 'Asociativo', d: 'Prioriza posesión, circulación y construcción desde el fondo.', idt: ['Posesión'] },
  int: { n: 'Intenso', d: 'Prioriza presión, recuperación rápida y transiciones.', idt: ['Presión alta'] },
  pra: { n: 'Pragmático', d: 'Prioriza orden defensivo, solidez y eficacia.', idt: ['Contraataque'] },
  ofe: { n: 'Ofensivo', d: 'Prioriza amplitud, creatividad y generación de ocasiones.', idt: ['Juego directo', 'Posesión'] }
};
G.PHIL_ADJ = { aso: 'asociativo', int: 'intenso', pra: 'pragmático', ofe: 'ofensivo' };
G.philScore = function (t, c) {
  var ex = (c && c.exw) || {}, r = { aso: 0, int: 0, pra: 0, ofe: 0 };
  r.aso += t.pass === 0 ? 1.2 : t.pass === 1 ? 0.3 : 0; r.aso += t.tempo === 0 ? 0.5 : 0; r.aso += ex.salida > 0 ? 0.3 : 0;
  r.int += t.press >= 2 ? 1.2 : t.press === 1 ? 0.25 : 0; r.int += t.tempo >= 2 ? 0.4 : 0; r.int += t.line >= 2 ? 0.4 : 0; r.int += ex.presion > 0 || ex.trans > 0 ? 0.3 : 0;
  r.pra += t.ment <= 1 ? 0.9 : 0; r.pra += t.counter ? 0.6 : 0; r.pra += t.line === 0 ? 0.5 : 0; r.pra += ex.bloque > 0 ? 0.3 : 0;
  r.ofe += t.ment >= 3 ? 1 : 0; r.ofe += t.ment >= 4 ? 0.4 : 0; r.ofe += t.width >= 2 ? 0.6 : 0;
  return r;
};
G.phil = function () { var m = G.S.manager; if (!m) return null; return m.phil || (m.phil = { tot: { aso: 0, int: 0, pra: 0, ofe: 0 }, cur: { aso: 0, int: 0, pra: 0, ofe: 0 }, n: 0, totN: 0, hist: [], known: null }); };
G.philDist = function () {
  var P = G.phil(); if (!P) return null;
  var s = {}, sum = 0; Object.keys(G.PHIL).forEach(function (k) { s[k] = P.tot[k] + P.cur[k]; sum += s[k]; });
  Object.keys(s).forEach(function (k) { s[k] = sum ? s[k] / sum : 0.25; });
  return s;
};
G.philOf = function () {
  var P = G.phil(); if (!P || P.totN + P.n < 25) return null;
  var d = G.philDist(), ks = Object.keys(d).sort(function (a, b) { return d[b] - d[a]; });
  var top = ks[0], sec = ks[1], str = G.clamp((d[top] - 0.25) / 0.35, 0, 1);
  if (d[top] < 0.3) return { k: 'mix', n: 'Sin una filosofía marcada', top: top, str: 0 };
  if (d[top] - d[sec] < 0.06) return { k: top, k2: sec, n: G.PHIL[top].n + ' y ' + G.PHIL_ADJ[sec], top: top, str: str * 0.7 };
  return { k: top, n: G.PHIL[top].n, top: top, str: str };
};
// cada partido oficial del usuario
(function () {
  var ar = G.applyResult;
  G.applyResult = function (fx, m) {
    var r = ar.apply(this, arguments), S = G.S;
    if (m && fx.comp !== 'AMI' && (fx.h === S.user || fx.a === S.user) && S.manager) {
      var P = G.phil(), sc = G.philScore(m.sides[fx.h === S.user ? 0 : 1].tac, S.clubs[S.user]);
      Object.keys(sc).forEach(function (k) { P.cur[k] += sc[k]; }); P.n++;
    }
    return r;
  };
  // jugar con las ideas propias: el equipo las entiende mejor
  var mm = G.makeMatch;
  G.makeMatch = function (fx) {
    var mt = mm.apply(this, arguments), S = G.S, ui = fx.h === S.user ? 0 : fx.a === S.user ? 1 : -1;
    if (ui >= 0 && fx.comp !== 'AMI') {
      var ph = G.philOf(), t = mt.sides[ui].tac;
      if (ph && ph.k !== 'mix' && t) {
        var sc = G.philScore(t, S.clubs[S.user]), best = Object.keys(sc).sort(function (a, b) { return sc[b] - sc[a]; })[0];
        if (sc[best] > 0.6 && (best === ph.k || best === ph.k2)) mt.philBoost = [ui, 1 + 0.01 + 0.015 * ph.str];
      }
    }
    return mt;
  };
  G.XG_MODS = G.XG_MODS || [];
  G.XG_MODS.push(function (mt, aS, dS, type, xg) { return mt.philBoost && mt.sides[mt.philBoost[0]] === aS ? xg * mt.philBoost[1] : xg; });
  // ofertas: los clubes con una identidad afín valoran la filosofía
  var sf = G.styleFits;
  if (sf) G.styleFits = function (c) { if (sf.apply(this, arguments)) return true; var ph = G.philOf(); return !!(ph && ph.k !== 'mix' && c.idt && (G.PHIL[ph.k].idt.indexOf(c.idt.k) >= 0 || (ph.k2 && G.PHIL[ph.k2].idt.indexOf(c.idt.k) >= 0))); };
})();
// la prensa reconoce (o vuelve a definir) la filosofía
G.philWeek = function (c) {
  var S = G.S, P = G.phil(); if (!P || c.id !== S.user) return;
  var ph = G.philOf(); if (!ph) return;
  if (P.known !== ph.n) {
    var first = !P.known; P.known = ph.n;
    G.msg('Prensa', first ? 'Ya tenés una filosofía reconocible' : 'Tu filosofía está cambiando', (first ? 'Después de muchos partidos, la prensa ya te define como un entrenador ' : 'Tus últimas decisiones cambiaron cómo te ven: ahora te definen como ') + '<b>' + G.esc(ph.n.toLowerCase()) + '</b>. ' + (ph.k !== 'mix' ? G.PHIL[ph.k].d + ' Cuando el equipo juega con esas ideas, las entiende mejor; y los clubes con una identidad afín lo valoran.' : 'Variás mucho tus planteos: nadie sabe bien qué esperar de tus equipos.'), false, {});
  }
};
G.WEEKLY = G.WEEKLY || []; G.WEEKLY.push(G.philWeek);
G.philSeasonEnd = function () {
  var S = G.S, P = G.phil(); if (!P || !P.n) return;
  var sum = 0; Object.keys(P.cur).forEach(function (k) { sum += P.cur[k]; });
  P.hist.push({ y: G.seasonLabel(S.year), club: S.user >= 0 ? S.clubs[S.user].ab || S.clubs[S.user].n : '', n: P.n, d: Object.keys(P.cur).reduce(function (o, k) { o[k] = sum ? Math.round(P.cur[k] / sum * 100) : 0; return o; }, {}) });
  if (P.hist.length > 12) P.hist.shift();
  Object.keys(P.tot).forEach(function (k) { P.tot[k] = P.tot[k] * 0.6 + P.cur[k]; P.cur[k] = 0; });
  P.totN = Math.round(P.totN * 0.6 + P.n); P.n = 0;
};
G.SEASON_END = G.SEASON_END || []; G.SEASON_END.push(G.philSeasonEnd);

/* ---------- interfaz (Club) ---------- */
U.philBox = function () {
  var P = G.phil(); if (!P) return '';
  var d = G.philDist(), ph = G.philOf(), cols = { aso: '#2a7fba', int: '#c2412d', pra: '#5b6b5f', ofe: '#d39b16' };
  var bar = '<div style="display:flex;height:12px;border-radius:6px;overflow:hidden;margin:6px 0">' + Object.keys(G.PHIL).map(function (k) { return '<div title="' + G.PHIL[k].n + ' ' + Math.round(d[k] * 100) + '%" style="width:' + (d[k] * 100).toFixed(1) + '%;background:' + cols[k] + '"></div>'; }).join('') + '</div>';
  var leg = Object.keys(G.PHIL).map(function (k) { return '<span style="white-space:nowrap;margin-right:10px"><span style="display:inline-block;width:9px;height:9px;border-radius:2px;background:' + cols[k] + '"></span> ' + G.PHIL[k].n + ' ' + Math.round(d[k] * 100) + '%</span>'; }).join('');
  return '<div class="box" style="margin-top:14px"><h3>Filosofía del entrenador</h3>' +
    (ph ? '<p style="margin:0 0 4px"><b style="font-size:16px">' + G.esc(ph.n) + '</b></p><p class="small mute" style="margin-top:0">' + (ph.k !== 'mix' ? G.PHIL[ph.k].d + ' Jugar con esas ideas da un plus de hasta ' + (1 + 1.5 * ph.str).toFixed(1) + '% en la calidad de las ocasiones.' : 'Ninguna idea predomina.') + '</p>' : '<p class="small mute" style="margin-top:0">Todavía no hay una filosofía reconocible: se define con los partidos que dirigís (hacen falta unos 25 oficiales). ' + (P.n + P.totN) + ' hasta ahora.</p>') +
    bar + '<div class="small">' + leg + '</div>' +
    (P.hist.length ? '<p class="small mute" style="margin-bottom:0">Por temporada: ' + P.hist.slice(-5).map(function (h) { var t = Object.keys(h.d).sort(function (a, b) { return h.d[b] - h.d[a]; })[0]; return h.y + ' ' + G.esc(h.club) + ': ' + G.PHIL_ADJ[t] + ' ' + h.d[t] + '%'; }).join(' · ') + '</p>' : '<p class="small mute" style="margin-bottom:0">Se reconoce por tus decisiones durante muchas temporadas: lo acumulado pesa, pero cada año nuevo la puede ir cambiando.</p>') + '</div>';
};
(function () {
  var base = U.vClub;
  U.vClub = function () {
    base.apply(this, arguments);
    var v = $('#view'), bx = v.querySelectorAll('.box'), after = bx[1] || bx[0]; // después del plan y las especialidades
    if (after) after.insertAdjacentHTML('afterend', U.philBox()); else v.insertAdjacentHTML('beforeend', U.philBox());
  };
})();
