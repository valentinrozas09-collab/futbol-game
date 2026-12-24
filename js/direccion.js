/* Clubes de la máquina con dirección deportiva propia.
   - Cada club tiene un entrenador con nombre, perfil (formador, resultadista u ofensivo), estilo y esquema.
   - La directiva lo evalúa cada semana según los últimos resultados y el puesto contra su objetivo. Si la confianza
     se derrumba, lo despide y contrata a otro: el nuevo trae su estilo (muchas veces el de la identidad del club),
     su esquema y el envión del debut en los primeros partidos.
   - Con una mala racha sin despido, el técnico ajusta: se vuelve más prudente por unas semanas.
   - El técnico formador les da lugar a los juveniles de proyección en el once.
   - Al cierre del año: los que se quedaron muy lejos del objetivo pueden cambiar de técnico, los clubes con la
     caja en rojo ponen en venta a sus sueldos más altos y los que superaron lo esperado suben un poco su reputación.
   Así, cuando dejás un club y llegás a otro, el mundo siguió moviéndose. */

G.CPROF = { form: 'Formador', res: 'Resultadista', ofe: 'Ofensivo' };
G.AI_STYLES = ['Equilibrado', 'Posesión', 'Presión alta', 'Contragolpe', 'Por las bandas', 'Juego directo', 'Bloque bajo'];
G.coachName = function () { var pool = G.NAMES.es; return G.pick(pool.f) + ' ' + G.pick(pool.l); };
G.aiActive = function (c) { var S = G.S; return !!c && c.id !== S.user && (c.div === 0 || c.div === 1 || c.div === 3 || c.div === 4); }; // categorías que se simulan con tabla y objetivo
G.newCoach = function (c, prev) {
  var S = G.S, idt = c.idt && G.IDT[c.idt.k] ? G.IDT[c.idt.k].tac : null;
  var style = idt && G.rand() < 0.55 ? idt : G.pick(G.AI_STYLES.filter(function (s) { return !prev || s !== prev.style; }));
  var prof = style === 'Bloque bajo' || style === 'Contragolpe' ? (G.rand() < 0.7 ? 'res' : 'form') : style === 'Por las bandas' || style === 'Presión alta' ? (G.rand() < 0.6 ? 'ofe' : 'form') : G.pick(['form', 'res', 'ofe']);
  if (c.idt && c.idt.k === 'Juveniles' && G.rand() < 0.6) prof = 'form';
  var forms = (G.BASE_FORMS || Object.keys(G.FORMS)).filter(function (f) { return G.FORMS[f]; });
  return { n: G.coachName(), since: S.day, yr: S.year, style: style, prof: prof, form: G.rand() < 0.4 ? c.tactic.form : G.pick(forms) };
};
G.coachOf = function (c) {
  if (!c.coach) { c.coach = G.newCoach(c); c.coach.style = c.style || c.coach.style; c.coach.form = c.tactic.form; c.coach.since = G.S.day - G.ri(30, 700); c.aiConf = 60; }
  return c.coach;
};
G.hireCoach = function (c, why) {
  var S = G.S, old = G.coachOf(c);
  c.coachHist = (c.coachHist || []).concat([[old.n, old.yr, S.year, why]]).slice(-6);
  var nc = G.newCoach(c, old); c.coach = nc; c.aiConf = 62; c.newCoachD = S.day;
  c.style = nc.style; c.tactic.form = nc.form; c.fam[nc.form] = Math.max(c.fam[nc.form] || 0, 45);
  S.coachMoves = S.coachMoves || []; S.coachMoves.push([S.day, c.id, old.n, nc.n]); if (S.coachMoves.length > 60) S.coachMoves.shift();
  G.news(c.n + ' despidió a ' + old.n + '. Llega ' + nc.n + ' (' + G.CPROF[nc.prof].toLowerCase() + ', ' + nc.style.toLowerCase() + ', ' + nc.form + ').');
  var u = S.clubs[S.user];
  if (u && (c.div === u.div || (G.nextUserFx && (function () { var f = G.nextUserFx(); return f && (f.h === c.id || f.a === c.id); })())))
    G.msg('Prensa', 'Cambio de entrenador en ' + c.n, G.esc(c.n) + ' despidió a <b>' + G.esc(old.n) + '</b> ' + why + '. El nuevo técnico es <b>' + G.esc(nc.n) + '</b>: ' + G.CPROF[nc.prof].toLowerCase() + ', propone ' + nc.style.toLowerCase() + ' con ' + nc.form + '. Ojo: los equipos con técnico nuevo suelen arrancar con envión.', false, {});
};
G.lastPts = function (c, n) {
  var S = G.S, f = S.fixtures.filter(function (x) { return x.done && x.comp !== 'AMI' && (x.h === c.id || x.a === c.id); }).sort(function (a, b) { return b.day - a.day; }).slice(0, n);
  var pts = f.reduce(function (s, x) { var gf = x.h === c.id ? x.hg : x.ag, ga = x.h === c.id ? x.ag : x.hg; return s + (gf > ga ? 3 : gf === ga ? 1 : 0); }, 0);
  return { n: f.length, ppg: f.length ? pts / f.length : 1.3 };
};
G.aiDirWeek = function () {
  var S = G.S;
  S.clubs.forEach(function (c) {
    if (!G.aiActive(c)) return;
    var co = G.coachOf(c), lp = G.lastPts(c, 5); if (lp.n < 3) return;
    var pos = G.objPosOf ? G.objPosOf(c.id) : null, obj = c.objPos || 10;
    c.aiConf = G.clamp((c.aiConf == null ? 60 : c.aiConf) + (lp.ppg - 1.3) * 6 + (pos == null ? 0 : pos <= obj ? 1.5 : -Math.min(4, (pos - obj) * 0.5)) + (c.aiConf < 50 ? 0.5 : 0), 0, 100);
    if (c.aiConf < 18 && S.day - co.since > 45 && G.rand() < 0.5) { G.hireCoach(c, 'tras una racha de malos resultados'); return; }
    // ajuste sin despido: unas semanas más prudente
    if (lp.ppg < 0.8 && !c.aiPrud) { c.aiPrud = S.day + 21; c.style = co.prof === 'ofe' ? 'Equilibrado' : 'Bloque bajo'; }
    else if (c.aiPrud && S.day > c.aiPrud) { c.aiPrud = 0; c.style = co.style; }
  });
};
G.WEEKLY = G.WEEKLY || []; G.WEEKLY.push(function (c) { if (c.id === G.S.user) G.aiDirWeek(); });
// envión del técnico nuevo y lugar para los juveniles del formador
(function () {
  var mm = G.makeMatch;
  G.makeMatch = function (fx) {
    var mt = mm.apply(this, arguments), S = G.S;
    mt.sides.forEach(function (sd) { var c = sd.club; if (G.aiActive(c) && c.newCoachD && S.day - c.newCoachD <= 21) sd.on.forEach(function (s) { s.mot = (s.mot || 1) * 1.025; }); });
    return mt;
  };
  var al = G.autoLineup;
  G.autoLineup = function (c) {
    var r = al.apply(this, arguments), S = G.S;
    if (!G.aiActive(c) || !c.xi || !c.coach || c.coach.prof !== 'form') return r;
    var y = G.squadOf(c).filter(function (p) { return p.age <= 20 && p.pa >= 68 && G.available(p) && !c.xi.some(function (s) { return s.id === p.id; }); }).sort(function (a, b) { return b.pa - a.pa; })[0];
    if (!y) return r;
    var same = c.xi.filter(function (s) { return G.LINE[s.pos] === G.LINE[y.pos]; }).sort(function (a, b) { return G.ovrAt(S.players[a.id], a.pos) - G.ovrAt(S.players[b.id], b.pos); })[0];
    if (same && G.ovrAt(y, same.pos) >= G.ovrAt(S.players[same.id], same.pos) - 4) same.id = y.id;
    return r;
  };
  // la identidad no pisa el estilo del técnico al cargar una partida
  var mg = G.idtMigrate;
  if (mg) G.idtMigrate = function () { var r = mg.apply(this, arguments); G.S.clubs.forEach(function (c) { if (G.aiActive(c) && c.coach) c.style = c.aiPrud ? c.style : c.coach.style; }); return r; };
})();
G.aiDirSeasonEnd = function () {
  var S = G.S, sacked = [];
  S.clubs.forEach(function (c) {
    if (!G.aiActive(c)) return;
    var co = G.coachOf(c), pos = G.objPosOf ? G.objPosOf(c.id) : null, obj = c.objPos || 10;
    c.aiPrud = 0;
    if (pos != null && pos > obj + 5 && S.year > co.yr && G.rand() < 0.5) { G.hireCoach(c, 'después de un año muy por debajo de lo esperado'); sacked.push(c.n); }
    else { c.style = co.style; if (pos != null && pos < obj - 3) c.rep = Math.min(95, c.rep + 1); }
    if (c.bal < 0) G.squadOf(c).filter(function (p) { return p.age >= 27; }).sort(function (a, b) { return b.contract.wage - a.contract.wage; }).slice(0, 2).forEach(function (p) { p.listed = true; });
  });
  var moves = (S.coachMoves || []).filter(function (m) { return S.day - m[0] < 370; });
  if (moves.length && S.user >= 0) G.msg('Prensa', 'El año de los técnicos', 'Hubo <b>' + moves.length + '</b> cambios de entrenador en el año:<ul>' + moves.slice(-12).map(function (m) { return '<li>' + G.esc(S.clubs[m[1]].n) + ': ' + G.esc(m[2]) + ' → ' + G.esc(m[3]) + '</li>'; }).join('') + '</ul>', false, {});
};
G.SEASON_END = G.SEASON_END || []; G.SEASON_END.push(G.aiDirSeasonEnd);

/* ---------- interfaz: ficha del club ---------- */
(function () {
  var base = U.clubView;
  U.clubView = function (cid) {
    var r = base.apply(this, arguments), c = G.S.clubs[cid];
    if (!G.aiActive(c)) return r;
    var co = G.coachOf(c), h = document.querySelector('.mdh');
    if (h) h.insertAdjacentHTML('afterend', '<p class="small" style="margin:8px 18px 0">Entrenador: <b>' + G.esc(co.n) + '</b> (' + G.CPROF[co.prof].toLowerCase() + ', desde ' + G.dateOf(co.since).y + ') · ' + G.esc(c.style) + (c.aiPrud ? ' (más prudente por la mala racha)' : '') + ' · ' + G.esc(c.tactic.form) + (c.coachHist && c.coachHist.length ? '<br><span class="mute">Anteriores: ' + c.coachHist.slice(-3).reverse().map(function (x) { return G.esc(x[0]) + ' (' + x[1] + '–' + x[2] + ')'; }).join(', ') + '</span>' : '') + '</p>');
    return r;
  };
})();
