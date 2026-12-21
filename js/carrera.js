/* Carrera del DT: prestigio (según lo que ganaste y cumpliste), estilo de juego reconocible (según cómo
   planteás tus partidos), contrato propio con vencimiento y renovación, y ofertas de otros clubes mientras dirigís. */

/* ---------- Prestigio ---------- */
G.DIV_W = { LPF: 1.2, PN: 0.9 };
G.mgrPrest = function () {
  var S = G.S, m = S.manager; if (!m) return 30;
  var p = 30;
  (m.hist || []).forEach(function (h) {
    var w = G.DIV_W[h.div] || 0.7;
    if (/despedido/.test(h.club)) p -= 6;
    if (h.great) p += 9 * w; else if (h.ok === true) p += 5 * w; else if (h.ok === false) p -= 4;
  });
  p += Math.min(40, (m.trophies || []).length * 5);
  var c = S.user >= 0 ? S.clubs[S.user] : null;
  if (c) p += (c.rep - 50) * 0.15;
  return Math.round(G.clamp(p, 0, 100));
};
G.prestLabel = function (p) { return p >= 80 ? 'Entrenador de elite' : p >= 60 ? 'Prestigioso' : p >= 42 ? 'Reconocido' : p >= 25 ? 'En crecimiento' : 'Desconocido'; };

/* ---------- Estilo ---------- */
G.mgrTrack = function (t) {
  var m = G.S.manager; if (!m) return;
  var s = m.sty = m.sty || { n: 0, ment: 0, press: 0, pass: 0, counter: 0, line: 0 };
  s.n++; s.ment += t.ment; s.press += t.press; s.pass += t.pass; s.counter += t.counter ? 1 : 0; s.line += t.line;
};
G.mgrStyle = function () {
  var s = G.S.manager && G.S.manager.sty; if (!s || s.n < 5) return null;
  var a = function (k) { return s[k] / s.n; };
  if (a('counter') > 0.5 || a('ment') < 1.5) return { k: 'Contragolpe', n: 'Pragmático y de contragolpe' };
  if (a('press') >= 1.5) return { k: 'Presión alta', n: 'Presión alta e intensidad' };
  if (a('pass') <= 0.6 && a('ment') >= 2) return { k: 'Posesión', n: 'Posesión y pase corto' };
  if (a('pass') >= 1.5) return { k: 'Juego directo', n: 'Juego directo' };
  if (a('ment') >= 2.6) return { k: 'Todo al ataque', n: 'Ofensivo' };
  return { k: 'Equilibrado', n: 'Equilibrado' };
};
// qué estilos de club combinan con el del DT (para las ofertas)
G.STYLE_FIT = { 'Contragolpe': ['Contragolpe', 'Bloque bajo'], 'Presión alta': ['Presión alta'], 'Posesión': ['Posesión'], 'Juego directo': ['Juego directo', 'Por las bandas'], 'Todo al ataque': ['Presión alta', 'Por las bandas', 'Posesión'], 'Equilibrado': ['Equilibrado'] };
G.styleFits = function (c) { var st = G.mgrStyle(); return !!st && (G.STYLE_FIT[st.k] || []).indexOf(G.clubStyle(c)) >= 0; };

/* ---------- Contrato ---------- */
G.mgrWage = function (c, prest) { return Math.round((c.rep * c.rep * 5 + prest * 150) / 1000) * 1000; };
G.mgrContract = function () {
  var S = G.S, m = S.manager; if (!m || S.user < 0) return null;
  if (!m.ct || m.ct.club !== S.user) m.ct = { club: S.user, from: S.year, until: S.year + 1, wage: G.mgrWage(S.clubs[S.user], G.mgrPrest()) };
  return m.ct;
};
G.careerWeek = function (c) {
  var S = G.S, m = S.manager, ct = G.mgrContract(); if (!ct) return;
  m.earn = (m.earn || 0) + ct.wage;
  if (S.preseason && !S.preseason.done) return;
  var mo = G.dateOf(S.day).m;
  // renovación: en el último año, si la directiva está conforme, te ofrece seguir
  if (ct.until === S.year && mo >= 8 && mo <= 11 && !ct.asked && c.conf >= 50) {
    ct.asked = S.year;
    var nw = Math.round(ct.wage * 1.12 / 1000) * 1000;
    G.msg('Directiva', 'Propuesta de renovación', 'Estamos conformes con tu trabajo. Te ofrecemos renovar el contrato por <b>dos temporadas más</b> (hasta ' + (S.year + 2) + '), con un sueldo de <b>' + G.money(nw) + '</b> por semana.', true,
      { act: 'career', ck: 'renew', wage: nw, opts: [['Renovar', 'yes'], ['Por ahora no', 'no']] });
  }
  // ofertas de otros clubes: más chances con más prestigio y si el equipo rinde por encima de lo esperado
  if (S.day - (m.lastOffer || -999) < 56 || G.leagueGames(c.id) < 6) return;
  var prest = G.mgrPrest(), pos = G.objPosOf(c.id), perf = pos < c.objPos ? 1.6 : pos === c.objPos ? 1 : 0.4;
  if (G.rand() > 0.025 * (0.4 + prest / 50) * perf) return;
  var sim = function (x) { return x.div === 0 || x.div === 1 || x.div === 3 || x.div === 4; };
  var top = c.rep + 3 + Math.max(0, prest - 30) * 0.2;
  var pool = S.clubs.filter(function (x) { return sim(x) && x.id !== c.id && x.rep >= c.rep + 2 && x.rep <= top + 4; });
  if (!pool.length) return;
  pool.sort(function (a, b) { return (G.styleFits(b) ? 6 : 0) - (G.styleFits(a) ? 6 : 0) + a.conf * 0.1 - b.conf * 0.1; });
  var o = pool[G.ri(0, Math.min(2, pool.length - 1))];
  m.lastOffer = S.day;
  var w = Math.round(G.mgrWage(o, prest) * 1.1 / 1000) * 1000;
  G.msg('Representante', 'Oferta de ' + o.n, '<b>' + G.esc(o.n) + '</b> (' + G.esc(G.divLabel(o)) + ', ' + G.posLabel(o.id) + ') te quiere como entrenador. Ofrecen contrato hasta ' + (S.year + 2) + ' y <b>' + G.money(w) + '</b> por semana (hoy cobrás ' + G.money(ct.wage) + ').' + (G.styleFits(o) ? ' Les gusta tu forma de jugar.' : '') + '<br>Si aceptás, dejás ' + G.esc(c.n) + ' en el acto.', true,
    { act: 'career', ck: 'offer', club: o.id, wage: w, opts: [['Aceptar el cargo', 'yes'], ['Rechazarla', 'no']].concat(ct.until <= S.year + 1 ? [['Usarla para renovar', 'leverage']] : []) });
};
G.careerSeasonEnd = function (Y, ok) {
  var S = G.S, ct = G.mgrContract(), c = S.clubs[S.user]; if (!ct) return;
  if (ct.until > Y || S.sacked) return;
  if (ok || c.conf >= 45) { ct.until = Y + 1; ct.asked = 0; G.msg('Directiva', 'Contrato extendido', 'Se te terminaba el contrato: la directiva lo extendió por una temporada más (hasta ' + (Y + 1) + ').', false); }
  else { S.sacked = true; S.ctEnd = true; }
};
// respuesta a los mensajes de la carrera; devuelve { err } o { boot: true } si cambiaste de club
G.careerAct = function (m, k) {
  var S = G.S, ct = G.mgrContract(), c = S.clubs[S.user];
  if (m.done) return { err: 'Ya respondiste.' };
  if (m.ck === 'renew') {
    if (k === 'yes') { ct.until = S.year + 2; ct.wage = m.wage; m.result = 'Renovaste hasta ' + ct.until + '.'; c.conf = Math.min(100, c.conf + 3); }
    else m.result = 'Dejaste la renovación para más adelante.';
  } else if (m.ck === 'offer') {
    var o = S.clubs[m.club];
    if (k === 'yes') { m.done = true; m.result = 'Aceptaste la oferta de ' + o.n + '.'; G.takeJob(c, o, ' (se fue a ' + o.n + ')', m.wage); return { boot: true }; }
    if (k === 'no') { c.conf = Math.min(100, c.conf + 2); G.news(S.manager.name + ' rechazó una oferta de ' + o.n + ' para seguir en ' + c.n + '.'); m.result = 'Rechazaste la oferta. La directiva valora tu compromiso.'; }
    if (k === 'leverage') {
      if (c.conf >= 40 || G.rand() < 0.5) { ct.until = S.year + 2; ct.wage = Math.round(Math.max(ct.wage * 1.15, m.wage * 0.95) / 1000) * 1000; m.result = 'Usaste la oferta para renovar: contrato hasta ' + ct.until + ' y ' + G.money(ct.wage) + ' por semana.'; }
      else { c.conf = Math.max(0, c.conf - 5); m.result = 'La directiva no quiso negociar bajo presión y se molestó.'; }
    }
  }
  m.done = true;
  return {};
};
// cambio de club (por despido, renuncia, fin de contrato u oferta aceptada)
G.takeJob = function (old, c, tag, wage) {
  var S = G.S, H = S.manager.hist, last = H[H.length - 1];
  // despido al cierre de la temporada: ya hay una fila con el puesto final y la temporada nueva todavía no se jugó: se marca ahí
  if (last && last.club === old.n && G.leagueGames(old.id) === 0) last.club = old.n + tag;
  else if (!S.sackAsc) H.push({ y: G.seasonLabel(S.year), club: old.n + tag, div: G.LEAGUES[old.div].short, pos: G.objPosOf(old.id), where: old.div === 0 ? 'tabla anual' : 'Zona ' + old.zone, obj: old.obj });
  S.sackAsc = false; S.ctEnd = false;
  S.user = c.id; S.sacked = false; c.conf = 55; S.pending = []; S.neg = []; S.scouts = []; S.acad = null;
  S.manager.ct = { club: c.id, from: S.year, until: S.year + (wage ? 2 : 1), wage: wage || G.mgrWage(c, G.mgrPrest()) };
  G.squadOf(c).forEach(function (p) { S.know[p.id] = 100; });
  G.msg('Directiva', 'Bienvenido a ' + c.n, 'Confiamos en vos para esta etapa. Objetivo: <b>' + G.esc(c.obj) + '</b>. Contrato hasta ' + S.manager.ct.until + ' con un sueldo de ' + G.money(S.manager.ct.wage) + ' por semana.', false);
};

/* ---------- Vista (dentro de Club) ---------- */
U.careerHtml = function () {
  var S = G.S, m = S.manager, ct = G.mgrContract(), pr = G.mgrPrest(), st = G.mgrStyle();
  return '<div class="kv" style="margin-bottom:10px"><div><small>Prestigio</small><b>' + pr + '/100</b><span class="small mute">' + G.prestLabel(pr) + '</span></div><div><small>Estilo</small><b style="font-size:15px">' + (st ? st.n : 'Todavía no definido') + '</b></div><div><small>Contrato</small><b style="font-size:15px">Hasta ' + (ct ? ct.until : '–') + '</b><div class="small mute">' + (ct ? G.money(ct.wage) + ' por semana' : '') + '</div></div><div><small>Ganado en tu carrera</small><b style="font-size:15px">' + G.money(m.earn || 0) + '</b></div></div>' +
    '<p class="small mute" style="margin-top:0">El prestigio sube cuando cumplís objetivos y ganás títulos, y baja con los despidos: define qué clubes te buscan. El estilo sale de cómo planteás tus partidos; los clubes que juegan parecido te prefieren. Mientras dirigís pueden llegar ofertas de clubes más grandes, sobre todo si el equipo rinde por encima de lo esperado.</p>';
};
