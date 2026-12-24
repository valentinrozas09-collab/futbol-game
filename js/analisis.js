/* Los rivales estudian tus partidos.
   Cada partido oficial queda registrado (cómo planteaste y qué resultado sacaste). Si repetís un planteo y te va bien,
   se vuelve conocido: los cuerpos técnicos rivales preparan el partido para neutralizarlo (cambian su táctica y entrenan
   la respuesta), tanto más cuanto mejor leen el juego. Tu asistente detecta la tendencia y te avisa. Variar el planteo
   hace que la lectura se enfríe. */

G.STUDY_TRAITS = {
  presion: { n: 'Presión alta', f: function (t) { return t.press === 2; }, anti: 'press', resp: 'saltar tu presión con pelotazos', risk: 'Te van a jugar largo para saltar la presión: cuidá la espalda de los volantes y el desgaste.' },
  linea: { n: 'Línea alta', f: function (t) { return t.line === 2; }, anti: 'line', resp: 'esperar y tirar pelotas a la espalda de tu línea alta', risk: 'Van a esperar y buscar la espalda de tu defensa: con centrales lentos, bajá un poco la línea.' },
  posesion: { n: 'Toque corto', f: function (t) { return t.pass === 0; }, anti: 'through', resp: 'presionar tu salida y cerrar los pases entre líneas', risk: 'Saben que salís jugando: te van a presionar la salida. Un pase más directo de vez en cuando los descoloca.' },
  directo: { n: 'Juego directo', f: function (t) { return t.pass === 2; }, anti: 'long', resp: 'bajar la línea para que tus pelotazos no encuentren espacio', risk: 'Te van a esperar con la línea baja: los pelotazos rinden menos. Probá tener más la pelota.' },
  bandas: { n: 'Juego por las bandas', f: function (t) { return t.width === 2; }, anti: 'cross', resp: 'cerrar los costados y ganar los centros', risk: 'Van a doblar la marca en los costados: los centros van a rendir menos. El juego por adentro puede sorprenderlos.' },
  bloque: { n: 'Bloque bajo', f: function (t) { return t.line === 0; }, anti: 'block', resp: 'tener paciencia y cargar el área con centros contra tu bloque bajo', risk: 'Van a tener la pelota y tirar centros contra tu bloque: cuidá el juego aéreo.' },
  contra: { n: 'Contragolpe', f: function (t) { return !!t.counter; }, anti: 'counter', resp: 'no regalar espacios para tus contragolpes', risk: 'Saben que jugás de contra: no se van a abrir. Vas a tener que proponer más.' }
};
G.STUDY_KEYS = Object.keys(G.STUDY_TRAITS);
G.STUDY_N = 6; // partidos que mira un rival

G.studyRecord = function (fx, m) {
  var S = G.S, ui = fx.h === S.user ? 0 : 1, t = m.sides[ui].tac, gf = m.score[ui], ga = m.score[1 - ui];
  var st = S.study = S.study || { h: [], known: {} };
  st.h.push({ d: S.day, press: t.press, line: t.line, pass: t.pass, width: t.width, counter: t.counter ? 1 : 0, ment: t.ment, pts: gf > ga ? 3 : gf === ga ? 1 : 0, rv: fx.h === S.user ? fx.a : fx.h, prep: m.sides[1 - ui].tac.studied || null, gf: gf, ga: ga });
  if (st.h.length > 12) st.h.shift();
  G.studyNotice();
};
/* Tendencia: qué tanto repetís cada planteo en los últimos partidos (los recientes pesan más), y qué tanto te sirvió */
G.userTrend = function () {
  var st = G.S.study, h = st && st.h ? st.h.slice(-G.STUDY_N) : [];
  var out = { n: h.length, tr: {}, ppg: 0, notor: 0.6 };
  if (!h.length) return out;
  var wsum = 0;
  h.forEach(function (x, i) { var w = 0.6 + 0.4 * (i + 1) / h.length; wsum += w; out.ppg += x.pts * w; });
  out.ppg /= wsum;
  out.notor = 0.6 + 0.6 * out.ppg / 3; // al que gana, lo estudian más
  G.STUDY_KEYS.forEach(function (k) {
    var T = G.STUDY_TRAITS[k], s = 0;
    h.forEach(function (x, i) { var w = 0.6 + 0.4 * (i + 1) / h.length; if (T.f(x)) s += w; });
    out.tr[k] = h.length >= 3 ? s / wsum : 0;
  });
  return out;
};
G.knownTraits = function () {
  var tr = G.userTrend(); return G.STUDY_KEYS.filter(function (k) { return tr.tr[k] >= 0.6; }).sort(function (a, b) { return tr.tr[b] - tr.tr[a]; });
};
/* aviso del asistente cuando un planteo pasa a ser conocido (y cuando deja de serlo) */
G.studyNotice = function () {
  var S = G.S, st = S.study, tr = G.userTrend(), c = S.clubs[S.user]; if (!c) return;
  G.STUDY_KEYS.forEach(function (k) {
    var v = tr.tr[k], was = st.known[k];
    if (!was && v >= 0.75 && tr.n >= 4) {
      st.known[k] = S.day;
      var T = G.STUDY_TRAITS[k];
      G.msg(G.staffOf(c, 'AT') ? G.fullname(G.staffOf(c, 'AT')) : 'Asistente', 'Los rivales ya te conocen: ' + T.n.toLowerCase(),
        'En los últimos partidos jugaste casi siempre con <b>' + T.n.toLowerCase() + '</b>' + (tr.ppg >= 1.8 ? ' y te fue bien, así que todos lo están mirando' : '') + '. Los cuerpos técnicos rivales empiezan a preparar el partido para ' + T.resp + '.<br><br>' + T.risk + '<br><br><i>Variar el planteo hace que esa lectura se enfríe en pocas fechas.</i>', false, { tag: 'study' });
    } else if (was && v < 0.4) delete st.known[k];
  });
};
/* semilla fija por club y día: el informe previo y el partido coinciden */
G.studyRnd = function (c) { var x = Math.sin(G.S.day * 12.9898 + c.id * 78.233) * 43758.5453; return x - Math.floor(x); };
/* ¿el rival preparó el partido contra tu planteo? devuelve los rasgos que trabajó */
G.studyPlan = function (c) {
  var S = G.S, tr = G.userTrend(); if (tr.n < 3 || c.id === S.user) return null;
  var known = G.knownTraits(); if (!known.length) return null;
  var read = (G.sv(c, 'AT', 'jud') + G.sv(c, 'AT', 'tac')) / 2 + (G.anaQ ? G.anaQ(c) : 0);
  var top = tr.tr[known[0]];
  var p = G.clamp(top * tr.notor * (0.1 + read / 36), 0, 0.85);
  if (G.studyRnd(c) > p) return null;
  var ks = [known[0]];
  if (known[1] && G.studyRnd({ id: c.id + 991 }) < p * 0.7) ks.push(known[1]);
  return ks;
};
/* respuesta táctica a cada rasgo (sobre la táctica de la máquina) */
G.studyApply = function (c, t, ks, oppClub) {
  var str = G.clubStrength(c) - G.clubStrength(oppClub);
  ks.forEach(function (k) {
    if (k === 'presion') { t.pass = 2; t.tempo = 2; }
    else if (k === 'linea') { t.pass = 2; if (str < 3) { t.counter = 1; t.ment = Math.max(1, t.ment - 1); } }
    else if (k === 'posesion') { if (str > -4) { t.press = 2; t.line = Math.max(t.line, 1); } else { t.line = 0; t.counter = 1; } }
    else if (k === 'directo') { t.line = 0; }
    else if (k === 'bandas') { t.width = Math.max(1, t.width); }
    else if (k === 'bloque') { t.width = 2; t.pass = Math.min(t.pass, 1); }
    else if (k === 'contra') { t.line = Math.min(t.line, 1); t.ment = Math.min(t.ment, 2); t.counter = 0; }
  });
  t.anti = {}; ks.forEach(function (k) { t.anti[G.STUDY_TRAITS[k].anti] = 1; });
  t.studied = ks;
  return t;
};
(function () {
  var base = G.aiTactic;
  G.aiTactic = function (c, opp, home) {
    var t = base(c, opp, home);
    if (opp && opp.id === G.S.user && !G.S.noStudy) { var ks = G.studyPlan(c); if (ks) G.studyApply(c, t, ks, opp); }
    return t;
  };
})();
/* efecto en el partido: entrenaron la respuesta (multiplicadores sobre lo que hace el usuario) */
G.antiF = function (side, k) { return side && side.tac && side.tac.anti && side.tac.anti[k] ? 1 : 0; };

/* ---------- interfaz ---------- */
G.studyPreNote = function (opp, ot, c) {
  if (!ot.studied) return '';
  var jud = G.sv(c, 'AT', 'jud') + (G.anaQ ? G.anaQ(c) : 0);
  var seen = jud >= 9 || G.studyRnd({ id: opp.id + 17 }) < 0.5; // un asistente flojo a veces no lo detecta
  if (!seen) return '';
  return ' <b>Ojo: ' + G.esc(opp.n) + ' estudió tus últimos partidos</b> y preparó el partido para ' + ot.studied.map(function (k) { return G.STUDY_TRAITS[k].resp; }).join(' y ') + '. ' + G.STUDY_TRAITS[ot.studied[0]].risk;
};
U.studyBox = function (c) {
  var tr = G.userTrend(), known = G.knownTraits();
  var rows = G.STUDY_KEYS.filter(function (k) { return tr.tr[k] > 0.15; }).sort(function (a, b) { return tr.tr[b] - tr.tr[a]; }).map(function (k) {
    var v = tr.tr[k], lab = v >= 0.6 ? '<b style="color:var(--red,#b3261e)">conocido</b>' : v >= 0.4 ? 'empiezan a notarlo' : 'poco visto';
    return '<div class="row" style="justify-content:space-between;gap:8px"><span class="small">' + G.STUDY_TRAITS[k].n + '</span><span style="flex:1;max-width:120px">' + '<div class="bar"><i class="' + (v >= 0.6 ? 'b' : v >= 0.4 ? 'w' : '') + '" style="width:' + Math.round(v * 100) + '%"></i></div>' + '</span><span class="small">' + lab + '</span></div>';
  }).join('');
  var h = '<div class="box" style="margin-top:12px"><h3>Lo que los rivales saben de vos</h3>';
  if (tr.n < 3) return h + '<p class="small mute" style="margin:0">Todavía jugaste pocos partidos oficiales: nadie te tiene estudiado.</p></div>';
  h += rows || '<p class="small mute" style="margin:0">Vas variando: no tenés un planteo previsible.</p>';
  h += '<p class="small mute" style="margin:8px 0 0">Según tus últimos ' + tr.n + ' partidos oficiales (' + tr.ppg.toFixed(1) + ' puntos por partido). ' + (known.length ? 'Los rivales con buen cuerpo técnico preparan el partido contra lo que es conocido. Cambiar de planteo por unas fechas enfría esa lectura.' : 'Si repetís un planteo y te va bien, los rivales van a empezar a prepararse.') + '</p></div>';
  return h;
};
