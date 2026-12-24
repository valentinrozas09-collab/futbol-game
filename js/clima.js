/* Clima y estado del campo.
   Cada partido tiene un pronóstico según el mes (verano caluroso, invierno frío y más lluvia en verano) y la ciudad,
   que se conoce de antemano en el informe previo y se anuncia al arrancar:
   - lluvia / temporal: la cancha se pone pesada (el pase corto sufre, sobre todo al visitante), la pelota resbala
     (más remates de afuera que terminan en gol) y se gambetea peor;
   - calor: todos se cansan más rápido (más aún con presión y ritmo altos);
   - frío: más riesgo de lesiones musculares;
   - viento: centros y remates de lejos pierden precisión;
   - altura (algunos estadios andinos en la Copa): el visitante se funde y la pelota vuela más.
   La máquina adapta su planteo (con lluvia juega más directo) y el estado de la cancha se combina con el del Ascenso. */

G.ALTITUDE = ['Sabana Verde', 'Valle Sagrado', 'Volcán', 'Montaña Azul', 'Cumbres', 'Altiplano', 'Mitad del Mundo', 'Páramo', 'Volcanes', 'Illimani', 'Valle Alto', 'Cerro Rico'];
G.TEMP_M = [30, 29, 26, 21, 17, 13, 12, 14, 17, 21, 25, 28];
G.RAIN_M = [0.24, 0.22, 0.2, 0.16, 0.14, 0.13, 0.12, 0.12, 0.15, 0.2, 0.22, 0.24];
G.WX = {
  sol: { n: 'Despejado', i: '☀️' }, nub: { n: 'Nublado', i: '☁️' }, lluvia: { n: 'Lluvia', i: '🌧️' }, temporal: { n: 'Lluvia intensa', i: '⛈️' },
  calor: { n: 'Calor agobiante', i: '🥵' }, frio: { n: 'Frío intenso', i: '🥶' }, viento: { n: 'Viento fuerte', i: '💨' }
};
G.weatherFor = function (fx) {
  var S = G.S, o = G.dateOf(fx.day), h = S.clubs[fx.h], r1 = G.pairHash(fx.day * 7 + 1, fx.h * 131 + fx.a + 3), r2 = G.pairHash(fx.day * 3 + 11, fx.a * 97 + fx.h + 5), r3 = G.pairHash(fx.day + 101, fx.h + fx.a * 7 + 17);
  var alt = h && G.ALTITUDE.indexOf(h.city) >= 0;
  var temp = Math.round(G.TEMP_M[o.m - 1] + (r2 - 0.5) * 12 - (alt ? 10 : 0) - (G.kickoff && G.kickoff(fx) >= 21 ? 3 : 0));
  var k = 'sol', rain = G.RAIN_M[o.m - 1];
  if (r1 < rain * 0.3) k = 'temporal'; else if (r1 < rain) k = 'lluvia';
  else if (temp >= 31) k = 'calor'; else if (temp <= 6) k = 'frio';
  else if (r3 < 0.1) k = 'viento'; else if (r3 < 0.4) k = 'nub';
  var base = G.pitchQ ? G.pitchQ(h) : 1, pitch = base;
  if (k === 'lluvia') pitch = Math.min(base, 0.74); if (k === 'temporal') pitch = Math.min(base, 0.6) - (base < 0.7 ? 0.08 : 0);
  return { k: k, temp: temp, alt: alt, pitch: Math.round(Math.max(0.35, pitch) * 100) / 100 };
};
G.wxPitchTxt = function (q) { return q >= 0.9 ? 'en muy buen estado' : q >= 0.8 ? 'en condiciones' : q >= 0.68 ? 'pesada' : q >= 0.5 ? 'muy pesada, con charcos' : 'embarrada, casi injugable'; };
G.wxTxt = function (w) { return G.WX[w.k].i + ' ' + G.WX[w.k].n + ', ' + w.temp + '°' + (w.alt ? ' · en la altura' : '') + ' · cancha ' + G.wxPitchTxt(w.pitch); };

(function () {
  var mm = G.makeMatch;
  G.makeMatch = function (fx) {
    var mt = mm.apply(this, arguments), w = G.weatherFor(fx), S = G.S;
    mt.wx = w;
    if (w.pitch < 1) mt.opt.pitch = Math.min(mt.opt.pitch || 1, w.pitch);
    mt.sides.forEach(function (sd, i) {
      sd.fatW = (w.k === 'calor' ? 1.22 * (1 + 0.08 * (sd.tac.press + sd.tac.tempo - 2)) : 1) * (w.alt && i === 1 ? 1.35 : 1);
      sd.injW = w.k === 'frio' ? 1.25 : w.k === 'temporal' ? 1.12 : 1;
      // la máquina se adapta: con cancha pesada abandona el pase corto; con calor baja el ritmo
      if (!sd.user) {
        if ((w.k === 'lluvia' || w.k === 'temporal') && sd.tac.pass === 0 && G.rand() < 0.6) sd.tac.pass = 1 + (w.k === 'temporal' ? 1 : 0);
        if ((w.k === 'calor' || (w.alt && i === 1)) && sd.tac.tempo === 2 && G.rand() < 0.6) sd.tac.tempo = 1;
      }
    });
    mt.ev[0].x += ' ' + G.WX[w.k].i + ' ' + G.WX[w.k].n + ', ' + w.temp + '°' + (w.pitch < 0.8 ? '; la cancha está ' + G.wxPitchTxt(w.pitch) : '') + (w.alt ? '; se juega en la altura' : '') + '.';
    return mt;
  };
})();
G.XG_MODS.push(function (mt, aS, dS, type, xg) {
  var w = mt.wx; if (!w) return xg;
  if ((w.k === 'lluvia' || w.k === 'temporal') && type === 'long') xg *= w.k === 'temporal' ? 1.18 : 1.1; // pelota mojada: el arquero da rebote
  if ((w.k === 'lluvia' || w.k === 'temporal') && type === 'dribble') xg *= 0.9;
  if (w.k === 'viento' && (type === 'cross' || type === 'long' || type === 'fk')) xg *= 0.88;
  if (w.alt && type === 'long') xg *= 1.12;
  return xg;
});

/* ---------- informe previo ---------- */
(function () {
  var base = G.studyPreNote;
  G.studyPreNote = function (opp, ot, c) {
    var t = base ? base.apply(this, arguments) || '' : '', fx = G.userMatchToday ? G.userMatchToday() : null;
    if (!fx) return t;
    var w = G.weatherFor(fx), tip = '';
    if (w.k === 'lluvia' || w.k === 'temporal') tip = ' Con la cancha pesada, el pase corto sufre: conviene jugar más directo y probar de afuera.';
    else if (w.k === 'calor') tip = ' Con este calor, presionar arriba y a mucho ritmo funde al equipo: dosificá y pensá los cambios antes.';
    else if (w.k === 'frio') tip = ' Con frío aumentan las lesiones musculares: cuidado con los que vienen cargados.';
    else if (w.k === 'viento') tip = ' Con viento, los centros y los remates de lejos pierden precisión.';
    if (w.alt && fx.a === G.S.user) tip += ' En la altura el equipo se va a cansar mucho más: bajá el ritmo y tené los cambios listos.';
    return t + ' <b>Pronóstico:</b> ' + G.wxTxt(w) + '.' + tip;
  };
})();
