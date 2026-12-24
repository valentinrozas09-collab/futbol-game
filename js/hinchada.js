/* Hinchada con opinión propia (club del usuario).
   c.fans (0-100) se mueve partido a partido según el resultado frente a lo esperado (un clásico pesa el triple),
   los goles, si juegan los pibes y cómo juega el equipo de local; cada semana vuelve de a poco a su nivel normal.
   No echa al técnico, pero pesa: más o menos gente en la cancha, empuje (o nervios) de local, ánimo del plantel
   y un leve tirón sobre la confianza de la directiva. c.fanOp guarda qué valora y qué le reprocha. */
G.FANS0 = 55;
G.fansOf = function (c) { if (c.fans == null) c.fans = G.FANS0; if (!c.fanOp) c.fanOp = { res: 0, der: 0, yth: 0, sty: 0, tk: 0 }; return c.fans; };
G.isDerby = function (fx) {
  if (fx.clasico) return true;
  var a = G.CLUB_KEYS[fx.h], b = G.CLUB_KEYS[fx.a];
  return !!a && !!b && G.DERBIES.some(function (d) { return (d[0] === a && d[1] === b) || (d[0] === b && d[1] === a); });
};
G.fansMood = function (v) { return v >= 80 ? 'De fiesta' : v >= 65 ? 'Ilusionada' : v >= 45 ? 'Expectante' : v >= 30 ? 'Fastidiada' : v >= 15 ? 'Enojada' : 'Furiosa'; };
G.fansAdd = function (c, k, d) { G.fansOf(c); c.fans = G.clamp(c.fans + d, 0, 100); c.fanOp[k] = G.clamp((c.fanOp[k] || 0) + d, -30, 30); };
G.fansAfterMatch = function (fx, m) {
  var S = G.S, i = fx.h === S.user ? 0 : fx.a === S.user ? 1 : -1;
  if (i < 0 || fx.comp === 'AMI') return;
  var c = S.clubs[S.user], opp = S.clubs[i === 0 ? fx.a : fx.h], v0 = G.fansOf(c), derby = G.isDerby(fx);
  if (derby) G.derbyAfter(fx, m);
  var exp = 0.5 + (G.clubStrength(c) - G.clubStrength(opp)) / 20 + (fx.neutral ? 0 : i === 0 ? 0.06 : -0.06);
  var res = m.winner === i ? 1 : m.winner === -1 ? 0.45 : 0, want = 0.485 + (G.clamp(exp, 0.1, 0.9) - 0.5) * 0.61;
  var big = fx.ko || (fx.stage && fx.stage !== 'p') ? 1.6 : 1;
  G.fansAdd(c, derby ? 'der' : 'res', (res - want) * 9 * (derby ? 3 : 1) * big);
  var gf = m.score[i];
  if (gf >= 3) G.fansAdd(c, 'sty', 1);
  // cómo juega de local: los grandes no le perdonan al DT que se encierre en su cancha
  var t = m.sides[i].tac;
  if (i === 0 && !fx.neutral) {
    if (t.ment <= 1) G.fansAdd(c, 'sty', c.rep >= 65 ? -1.5 : c.rep >= 45 ? -0.6 : 0);
    else if (t.ment >= 3) G.fansAdd(c, 'sty', 0.6);
  }
  // los pibes: a la gente le gusta ver chicos del club (o jóvenes) con minutos
  var kids = m.sides[i].on.concat(m.sides[i].gone).filter(function (s) { return S.players[s.id].age <= 21 && (s.off - s.on) >= 45; }).length;
  // (suma cada vez menos: es un plus, no reemplaza a los resultados)
  if (kids) G.fansAdd(c, 'yth', Math.min(0.6, kids * 0.25) * Math.max(0, 1 - Math.max(0, c.fanOp.yth) / 12));
  // ánimo del plantel según el clima de la tribuna (de local)
  if (i === 0 && !fx.neutral) G.squadOf(c).forEach(function (p) {
    if (c.fans >= 75) p.morale = G.clamp(p.morale + 1, 5, 100);
    else if (c.fans < 25 && p.age <= 22) p.morale = G.clamp(p.morale - 2, 5, 100); // a los chicos les pesan los silbidos
  });
  G.fansNews(c, v0);
};
// avisos cuando el humor cruza un umbral
G.fansNews = function (c, v0) {
  var v = c.fans, why = G.fansWhy(c), fl = c.fanFlag = c.fanFlag || {};
  // cada aviso sale una vez y se rearma cuando el humor se aleja bastante del umbral
  if (v < 65) fl.hi = 0; if (v > 40) fl.lo = 0; if (v > 25) fl.lo2 = 0;
  var cross = function (x, up) { var k = x === 80 ? 'hi' : x === 30 ? 'lo' : 'lo2'; if (fl[k]) return false; var hit = up ? v0 < x && v >= x : v0 >= x && v < x; if (hit) fl[k] = 1; return hit; };
  if (cross(80, true)) G.msg('Prensa', 'La hinchada está de fiesta', '<p>La gente está con el equipo' + (why.good ? ': ' + why.good : '') + '. Se esperan tribunas llenas y un empujón extra de local.</p>', false);
  else if (cross(30, false)) G.msg('Prensa', 'Malestar en la tribuna', '<p>Hubo silbidos y cantos contra el equipo' + (why.bad ? '. Lo que más le reprochan: ' + why.bad : '') + '. La directiva toma nota del clima.</p>', true);
  else if (cross(15, false)) G.msg('Prensa', 'La hinchada pide explicaciones', '<p>Banderas en contra y reuniones de la barra con dirigentes' + (why.bad ? '. El reclamo: ' + why.bad : '') + '. La hinchada no echa al técnico, pero la presión sobre la directiva crece cada semana.</p>', true);
};
G.FAN_TXT = {
  res: ['los resultados', 'los resultados'], der: ['cómo se jugaron los clásicos', 'los clásicos perdidos'],
  yth: ['que juegan los pibes', ''], sty: ['un equipo que sale a buscar', 'un equipo que se encierra de local'], tk: ['', 'el precio de las entradas']
};
G.fansWhy = function (c) {
  G.fansOf(c);
  var ks = Object.keys(c.fanOp).sort(function (a, b) { return c.fanOp[b] - c.fanOp[a]; });
  var good = ks.filter(function (k) { return c.fanOp[k] >= 2 && G.FAN_TXT[k][0]; }).slice(0, 2).map(function (k) { return G.FAN_TXT[k][0]; });
  var bad = ks.slice().reverse().filter(function (k) { return c.fanOp[k] <= -2 && G.FAN_TXT[k][1]; }).slice(0, 2).map(function (k) { return G.FAN_TXT[k][1]; });
  return { good: good.join(' y '), bad: bad.join(' y ') };
};
G.ticketBase = function (c) { return Math.round(3 + c.rep * 0.12); };
G.fansWeek = function (c) {
  var v0 = G.fansOf(c);
  if (c.ticket > G.ticketBase(c) * 1.3) G.fansAdd(c, 'tk', -0.4);
  c.fans += (G.FANS0 - c.fans) * 0.04; // la memoria de la gente se va acomodando
  Object.keys(c.fanOp).forEach(function (k) { c.fanOp[k] *= 0.93; });
  // presión: la tribuna empuja (o desgasta) a la directiva, pero no decide el despido
  c.conf = G.clamp(c.conf + (c.fans - 50) / 100 * 0.4, 0, 100);
  G.fansNews(c, v0);
};
// efecto en el partido del local: entre -3% y +2,5% de su ventaja de localía
G.crowdF = function (c) { return 1 + (G.fansOf(c) - G.FANS0) / 1800; };
// efecto en la taquilla: entre 85% y 115% de la gente esperada
G.fansGateF = function (c) { return 0.85 + G.fansOf(c) / 100 * 0.3; };
U.fansBox = function (c) {
  var v = Math.round(G.fansOf(c)), w = G.fansWhy(c);
  return '<div class="row" style="margin-top:6px"><span>Hinchada</span><span class="sp">' + U.bar(v) + '</span><b>' + G.fansMood(v) + '</b></div>' +
    (w.good || w.bad ? '<div class="small mute" style="margin-top:4px">' + (w.good ? 'Valora ' + w.good + '. ' : '') + (w.bad ? 'Le reprocha ' + w.bad + '.' : '') + '</div>' : '<div class="small mute" style="margin-top:4px">Juzga resultados, clásicos, si juegan los pibes y cómo juega el equipo de local.</div>');
};

/* ---------- Mensajes con opciones (genérico): m.act = 'opt', m.fn = nombre del manejador en G.OPTH ---------- */
G.OPTH = {};
G.optAct = function (m, k) {
  if (m.done) return 'Ya lo resolviste.';
  var h = G.OPTH[m.fn]; if (!h) return 'Esta decisión ya no está disponible.';
  var r = h(m, k); if (r && r.err) return r.err;
  m.done = true; m.result = r && r.txt || 'Hecho.';
  return null;
};

/* ---------- Semana de clásico ----------
   Cinco días antes de un clásico oficial llega el clima previo: cómo está la gente, el historial reciente y
   quiénes pueden sentir la presión. El DT elige cómo encarar la semana. En el partido hay más fricción (más faltas
   y tarjetas) y los que no manejan la presión rinden algo menos; después, ganar o perder pesa de verdad. */
G.DERBY_OPTS = [['Concentración cerrada', 'conc'], ['Entrenamiento abierto con la hinchada', 'open'], ['Calentar el clásico en la prensa', 'heat'], ['Bajar el tono', 'calm']];
G.derbyRival = function (fx) { var S = G.S; return S.clubs[fx.h === S.user ? fx.a : fx.h]; };
G.derbyNervous = function (c) { return (c.xi || []).map(function (s) { return G.S.players[s.id]; }).filter(function (p) { return p && (p.hid.pres <= 8 || (p.age <= 21 && p.hid.pres <= 11)); }); };
G.derbyWeek = function () {
  var S = G.S, c = S.clubs[S.user];
  S.fixtures.forEach(function (fx) {
    if (fx.done || fx.dwk || fx.comp === 'AMI' || (fx.h !== S.user && fx.a !== S.user) || fx.day - S.day > 5 || fx.day < S.day || !G.isDerby(fx)) return;
    var opp = G.derbyRival(fx), rec = (c.derbyRec && c.derbyRec[opp.id]) || [], nerv = G.derbyNervous(c);
    fx.dwk = { k: null };
    var last = rec.length ? rec[rec.length - 1] : null;
    G.msg('Prensa', 'Semana de clásico: ' + opp.n, '<p>El ' + G.fmtDate(fx.day) + ' se juega el clásico ' + (fx.h === S.user ? 'en casa' : 'en cancha de ' + G.esc(opp.n)) + '. En la ciudad no se habla de otra cosa.</p>' +
      '<ul><li>Tu hinchada: <b>' + G.fansMood(G.fansOf(c)) + '</b>. Un clásico pesa el triple que un partido común en su humor.</li>' +
      '<li>' + (last ? 'El último clásico contra ellos: ' + (last === 'G' ? '<b>lo ganaste</b>' : last === 'P' ? '<b>lo perdiste</b>, y la gente no se olvida' : 'empate') + '.' : 'Es tu primer clásico contra ellos.') + '</li>' +
      '<li>' + (nerv.length ? 'Pueden sentir la presión: ' + nerv.slice(0, 4).map(function (p) { return G.esc(G.pname(p)); }).join(', ') + (nerv.length > 4 ? ' y ' + (nerv.length - 4) + ' más' : '') + '.' : 'El once que tenés pensado maneja bien la presión.') + '</li></ul>' +
      '<p>¿Cómo encarás la semana? Si no elegís, el equipo llega sin preparación especial.</p>', true,
      { act: 'opt', fn: 'derby', fx: fx.id, opts: G.DERBY_OPTS });
  });
};
G.OPTH.derby = function (m, k) {
  var S = G.S, fx = S.fixtures[m.fx], c = S.clubs[S.user];
  if (!fx || fx.done) return { err: 'El clásico ya se jugó.' };
  fx.dwk = { k: k };
  var sq = G.squadOf(c), t = '';
  if (k === 'conc') { c.prepBonus = (c.prepBonus || 0) + 0.012; sq.forEach(function (p) { if (p.age >= 29) p.morale = G.clamp(p.morale - 2, 5, 100); }); t = 'Concentración cerrada: el equipo llega enfocado y los nervios pesan la mitad. A algunos referentes no les gustó el encierro.'; }
  if (k === 'open') { G.fansAdd(c, 'der', 4); sq.forEach(function (p) { p.morale = G.clamp(p.morale + 4, 5, 100); }); t = 'La gente llenó el entrenamiento: el plantel se cargó de energía y la hinchada lo agradeció. Ojo: a los más chicos tanto ruido los puede cargar de presión.'; }
  if (k === 'heat') { G.fansAdd(c, 'der', 3); sq.forEach(function (p) { if (p.a.det >= 14) p.morale = G.clamp(p.morale + 3, 5, 100); }); t = 'Tus declaraciones encendieron la semana: tus jugadores con más carácter están enchufados, pero el rival también. Si se pierde, la gente te lo va a cobrar doble.'; }
  if (k === 'calm') { G.fansAdd(c, 'der', -1); t = 'Bajaste el tono: el plantel llega tranquilo y los nervios pesan la mitad. A una parte de la hinchada le pareció poco.'; }
  return { txt: t };
};
// efecto en el partido: nervios de los que no manejan la presión (y la decisión de la semana)
G.derbyMatch = function (fx, mt) {
  if (!G.isDerby(fx) || fx.comp === 'AMI') return;
  var S = G.S; mt.opt.derby = true;
  mt.sides.forEach(function (side) {
    var k = side.user && fx.dwk ? fx.dwk.k : null, calm = k === 'conc' || k === 'calm';
    side.on.forEach(function (s) {
      var p = S.players[s.id], nerv = Math.max(0, 10 - p.hid.pres) * 0.006 + (p.age <= 21 ? 0.008 : 0);
      if (k === 'open' && p.age <= 21) nerv += 0.01;
      if (calm) nerv *= 0.5;
      if (G.psyNerveF) nerv *= G.psyNerveF(side.club); // el psicólogo calma los nervios
      var f = 1 - nerv;
      if (k === 'heat' && p.a.det >= 14) f *= 1.01;
      s.mot = (s.mot || 1) * f;
    });
    if (!side.user) { var me = mt.sides[1 - side.idx]; if (me.user && fx.dwk && fx.dwk.k === 'heat') side.on.forEach(function (s) { s.mot = (s.mot || 1) * 1.01; }); } // el rival también se enchufa
  });
};
// consecuencias: directiva, vestuario e historial del clásico
G.derbyAfter = function (fx, m) {
  var S = G.S, i = fx.h === S.user ? 0 : fx.a === S.user ? 1 : -1;
  if (i < 0 || fx.comp === 'AMI' || !G.isDerby(fx)) return;
  var c = S.clubs[S.user], opp = G.derbyRival(fx), r = m.winner === i ? 'G' : m.winner === -1 ? 'E' : 'P', heat = fx.dwk && fx.dwk.k === 'heat';
  c.derbyRec = c.derbyRec || {}; (c.derbyRec[opp.id] = c.derbyRec[opp.id] || []).push(r);
  var sq = G.squadOf(c);
  if (r === 'G') { c.conf = G.clamp(c.conf + 4, 0, 100); sq.forEach(function (p) { p.morale = G.clamp(p.morale + 4, 5, 100); }); G.news(c.n + ' ganó el clásico ante ' + opp.n + ' y la ciudad es una fiesta.'); }
  else if (r === 'P') {
    c.conf = G.clamp(c.conf - (heat ? 6 : 4), 0, 100); sq.forEach(function (p) { p.morale = G.clamp(p.morale - 4, 5, 100); });
    if (heat) G.fansAdd(c, 'der', -5);
    G.news(opp.n + ' se quedó con el clásico ante ' + c.n + '. Semana durísima en ' + c.n + '.');
  }
  fx.dwk = fx.dwk || { k: null }; fx.dwk.r = r;
};
