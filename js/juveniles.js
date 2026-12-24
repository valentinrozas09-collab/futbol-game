/* Categorías juveniles: Sub-15, Sub-17 y Sub-20, con su propio torneo.
   - Sub-15: chicos de inferiores de 15 años; Sub-17: de 16 y 17; Sub-20: los de 18 de inferiores más los jugadores
     del plantel de 20 años o menos que casi no tienen minutos en primera (la Sub-20 les da rodaje).
   - Cada domingo de la temporada (marzo a noviembre) cada categoría juega una fecha del Torneo Juvenil contra
     otros 15 clubes. La fuerza de cada equipo sale de sus chicos (y de la cantera de cada club para completar).
   - Jugar suma minutos y desarrollo; el que se destaca varias fechas seguidas llama la atención del coordinador
     (subirlo al plantel o que siga en su categoría). En julio se juega la Copa Internacional Sub-20.
   - Al final del año: tabla final; salir campeón mejora un poco la reputación y el nivel de la cantera. */

G.YCATS = { s15: { n: 'Sub-15' }, s17: { n: 'Sub-17' }, s20: { n: 'Sub-20' } };
G.yCatOf = function (p, acad) { if (acad) return p.age <= 15 ? 's15' : p.age <= 17 ? 's17' : 's20'; return p.age <= 20 ? 's20' : null; };
G.ylState = function () {
  var S = G.S;
  if (!S.yl || S.yl.yr !== S.year) {
    var parts = S.clubs.filter(function (c) { return c.div <= 1 && c.id !== S.user; }).sort(function (a, b) { return b.rep - a.rep; }).slice(0, 15).map(function (c) { return c.id; });
    if (S.user >= 0) parts.push(S.user);
    S.yl = { yr: S.year, parts: parts, cats: {}, cup: null };
    Object.keys(G.YCATS).forEach(function (k) { var t = {}; parts.forEach(function (id) { t[id] = [0, 0, 0, 0]; }); S.yl.cats[k] = { tbl: t, last: [], st: {} }; });
  }
  return S.yl;
};
// plantel de cada categoría del usuario
G.yCatPlayers = function (k) {
  var S = G.S, c = S.clubs[S.user], A = G.acad ? G.acad() : { pl: [] };
  var ps = A.pl.filter(function (p) { return G.yCatOf(p, true) === k; });
  if (k === 's20') ps = ps.concat(G.squadOf(c).filter(function (p) { if (p.age > 20 || p.inj || p.loan) return false; var sh = G.recentMins ? G.recentMins(p, 4) : null; return sh == null || sh < 0.3; }));
  return ps.sort(function (a, b) { return G.ovr(b) - G.ovr(a); });
};
G.yFill = function (c) { return 38 + (c.youth || 10) * 1.1; };
G.yStrength = function (cid, k) {
  var S = G.S, c = S.clubs[cid], base = k === 's15' ? 0 : k === 's17' ? 4 : 9;
  if (cid !== S.user) return G.yFill(c) + base + c.rep * 0.08 + (G.pairHash(cid * 3 + base, S.year) - 0.5) * 8;
  // los once mejores entre los chicos seguidos y el resto de la categoría (los que no fichaste, al nivel de la cantera)
  var fill = G.yFill(c) + base, vals = G.yCatPlayers(k).map(function (p) { return G.ovr(p); });
  for (var i = 0; i < 11; i++) vals.push(fill - 3 + i * 0.6);
  vals.sort(function (a, b) { return b - a; });
  return vals.slice(0, 11).reduce(function (s, v) { return s + v; }, 0) / 11 + c.rep * 0.08;
};
G.yGoals = function (a, b) { var lam = 1.25 * Math.pow(a / b, 2.2), g = 0, L = Math.exp(-lam), p = 1; do { g++; p *= G.rand(); } while (p > L && g < 10); return g - 1; };
G.yPlayRound = function () {
  var S = G.S, Y = G.ylState(), parts = Y.parts.slice();
  Object.keys(G.YCATS).forEach(function (k) {
    var cat = Y.cats[k], order = parts.slice().sort(function () { return G.rand() - 0.5; });
    for (var i = 0; i + 1 < order.length; i += 2) {
      var h = order[i], a = order[i + 1], sh = G.yStrength(h, k), sa = G.yStrength(a, k);
      var gh = G.yGoals(sh * 1.04, sa), ga = G.yGoals(sa, sh * 1.04), th = cat.tbl[h], ta = cat.tbl[a];
      th[0]++; ta[0]++; th[2] += gh; th[3] += ga; ta[2] += ga; ta[3] += gh;
      if (gh > ga) th[1] += 3; else if (gh < ga) ta[1] += 3; else { th[1]++; ta[1]++; }
      if (h === S.user || a === S.user) { var me = h === S.user, opp = me ? a : h, gf = me ? gh : ga, gc = me ? ga : gh; cat.last.unshift([S.day, opp, gf, gc]); if (cat.last.length > 6) cat.last.length = 6; G.yPlayerStats(k, gf, gc); }
    }
  });
};
// estadísticas de los chicos en el partido del usuario
G.yPlayerStats = function (k, gf, gc) {
  var S = G.S, Y = G.ylState(), cat = Y.cats[k], ps = G.yCatPlayers(k).slice(0, 14);
  if (!ps.length) return;
  var avg = ps.reduce(function (s, p) { return s + G.ovr(p); }, 0) / ps.length, res = gf > gc ? 0.4 : gf < gc ? -0.4 : 0;
  var scorers = [];
  for (var g = 0; g < gf; g++) if (G.rand() < Math.min(11, ps.length) / 11) scorers.push(G.wpick(ps, function (p) { return (G.SHOOT_W[p.pos] || 0.3) * Math.pow(p.a.fin / 10, 2) + 0.05; }).id);
  ps.forEach(function (p, i) {
    var mins = i < 11 ? 90 : 25, gl = scorers.filter(function (x) { return x === p.id; }).length;
    var rt = G.clamp(6.3 + res + (G.ovr(p) - avg) / 12 + gl * 0.8 + G.gauss() * 0.55, 4.5, 9.8);
    var s = cat.st[p.id] = cat.st[p.id] || { pj: 0, g: 0, rt: 0, last: [] };
    s.pj++; s.g += gl; s.rt += rt; s.last.push(Math.round(rt * 10) / 10); if (s.last.length > 4) s.last.shift();
    p.yMinsW = (p.yMinsW || 0) + mins;
    if (G.S.players[p.id] && p.club === S.user) p.minsW += mins; // los del plantel suman rodaje en la Sub-20
    p.morale = G.clamp((p.morale || 65) + res * 2 + (rt - 6.5), 5, 100);
    // el que se destaca llama la atención
    if (s.last.length >= 4 && s.last.reduce(function (a, b) { return a + b; }, 0) / 4 >= 7.6 && !(p.yStar > S.day - 150)) {
      p.yStar = S.day;
      var acad = !G.S.players[p.id];
      G.msg('Coordinador de inferiores', G.YCATS[k].n + ': se destaca ' + G.pname(p), G.esc(G.fullname(p)) + ' (' + p.age + ' años, ' + G.POS_NAME[p.pos].toLowerCase() + ') viene siendo la figura de la ' + G.YCATS[k].n + ': promedio ' + (s.last.reduce(function (a, b) { return a + b; }, 0) / 4).toFixed(1) + ' en las últimas cuatro fechas' + (s.g ? ' y ' + s.g + ' gol' + (s.g > 1 ? 'es' : '') + ' en el torneo' : '') + '.', false,
        acad && p.age >= 16 ? { pid: p.id, act: 'opt', fn: 'ystar', opts: [['Subirlo al plantel', 'up'], ['Que siga en su categoría', 'stay']] } : { pid: p.id });
    }
  });
};
G.OPTH.ystar = function (m, k) {
  if (k === 'up') { var e = G.promoteYouth(m.pid); if (e) return { err: e }; return { txt: 'Sube al plantel con contrato de promesa.' }; }
  return { txt: 'Sigue en su categoría, sumando minutos.' };
};
// los minutos de los torneos juveniles cuentan para el desarrollo de los chicos de inferiores
(function () {
  var dv = G.develop;
  G.develop = function (p) { if (p.yMinsW && !G.S.players[p.id]) { p.minsW = Math.max(p.minsW || 0, p.yMinsW); p.yMinsW = 0; } else if (p.yMinsW) p.yMinsW = 0; return dv.apply(this, arguments); };
})();

/* ---------- Copa Internacional Sub-20 (julio) ---------- */
G.yCup = function (o) {
  var S = G.S, c = S.clubs[S.user]; if (!c) return;
  var Y = G.ylState(), rounds = [10, 13, 16, 19], ri = o.m === 7 ? rounds.indexOf(o.d) : -1;
  if (ri < 0) return;
  if (ri === 0) Y.cup = { alive: true, res: [] };
  var cup = Y.cup; if (!cup || !cup.alive) return;
  var foes = S.clubs.filter(function (x) { return x.div === 2; }), opp = foes.length ? foes[(S.year * 7 + ri * 13) % foes.length] : S.clubs[Y.parts[ri]];
  var sm = G.yStrength(S.user, 's20'), so = G.yFill(opp) + 9 + opp.rep * 0.1 + ri * 1.5;
  var gf = G.yGoals(sm, so), gc = G.yGoals(so, sm), pens = gf === gc ? (G.rand() < sm / (sm + so) ? 'g' : 'p') : null;
  G.yPlayerStats('s20', gf, gc);
  var won = gf > gc || pens === 'g', stage = ['octavos', 'cuartos', 'semifinal', 'final'][ri];
  cup.res.push([stage, opp.n, gf, gc, pens]);
  if (!won) cup.alive = false;
  var txt = 'Copa Internacional Sub-20, ' + stage + ': ' + G.esc(c.n) + ' ' + gf + '-' + gc + ' ' + G.esc(opp.n) + (pens ? ' (' + (pens === 'g' ? 'ganó' : 'perdió') + ' por penales)' : '') + '.';
  if (won && ri === 3) { c.rep = Math.min(99, c.rep + 1); G.squadOf(c).forEach(function (p) { if (p.age <= 20) p.morale = Math.min(100, p.morale + 8); }); txt += ' <b>¡Campeones de la Copa Internacional Sub-20!</b> El club gana prestigio y los chicos vuelven con la moral por las nubes.'; G.news(c.n + ' gana la Copa Internacional Sub-20.'); }
  else if (!won) txt += ' Quedamos afuera.';
  G.msg('Coordinador de inferiores', 'Copa Sub-20: ' + stage, txt, ri === 3 && won, {});
};

G.yDaily = function (o) {
  var S = G.S; if (S.user < 0) return;
  if (o.m >= 3 && o.m <= 11 && S.day % 7 === 3 && !(o.m === 7 && o.d >= 8 && o.d <= 20)) G.yPlayRound();
  G.yCup(o);
};
G.ySeasonEnd = function () {
  var S = G.S, Y = S.yl, c = S.clubs[S.user]; if (!Y || !c) return;
  var lines = [], champ = 0;
  Object.keys(G.YCATS).forEach(function (k) {
    var t = Y.cats[k].tbl, ids = Object.keys(t).sort(function (a, b) { return t[b][1] - t[a][1] || (t[b][2] - t[b][3]) - (t[a][2] - t[a][3]); }), pos = ids.indexOf(String(S.user)) + 1;
    var me = t[S.user] || [0, 0, 0, 0];
    lines.push('<li><b>' + G.YCATS[k].n + '</b>: ' + pos + 'º de ' + ids.length + ' (' + me[1] + ' puntos, ' + me[2] + '-' + me[3] + ' en goles)' + (pos === 1 ? ' — <b>¡campeón!</b>' : '') + ' · campeón: ' + G.esc(S.clubs[+ids[0]].n) + '</li>');
    if (pos === 1) champ++;
  });
  if (champ) { c.rep = Math.min(99, c.rep + champ * 0.5); if ((c.youth || 10) < 20) c.youth = Math.min(20, (c.youth || 10) + 0.5 * champ); }
  G.msg('Coordinador de inferiores', 'Balance del Torneo Juvenil', '<ul>' + lines.join('') + '</ul>' + (champ ? 'Los títulos suman prestigio y mejoran la cantera.' : ''), !!champ, {});
};
G.DAILY = G.DAILY || []; G.SEASON_END = G.SEASON_END || [];
G.DAILY.push(G.yDaily);
// el balance se arma antes de que cumplan años y se reinicie el torneo
(function () { G.SEASON_END.unshift(G.ySeasonEnd); })();

/* ---------- interfaz (Cantera) ---------- */
U.ylBox = function () {
  var S = G.S, Y = G.ylState();
  return '<div class="box" style="margin-top:14px"><h3>Categorías juveniles · Torneo Juvenil ' + S.year + '</h3><p class="small mute" style="margin-top:0">Juegan los domingos de marzo a noviembre. Sub-15: 15 años; Sub-17: 16 y 17; Sub-20: los de 18 de inferiores y los del plantel de 20 o menos que casi no juegan en primera. En julio, la Copa Internacional Sub-20.</p><div class="grid2e">' +
    Object.keys(G.YCATS).map(function (k) {
      var cat = Y.cats[k], t = cat.tbl, ids = Object.keys(t).sort(function (a, b) { return t[b][1] - t[a][1] || (t[b][2] - t[b][3]) - (t[a][2] - t[a][3]); }), pos = ids.indexOf(String(S.user)) + 1, ps = G.yCatPlayers(k);
      var top = ps.filter(function (p) { return cat.st[p.id] && cat.st[p.id].pj; }).sort(function (a, b) { return cat.st[b.id].rt / cat.st[b.id].pj - cat.st[a.id].rt / cat.st[a.id].pj; }).slice(0, 3);
      return '<div class="box"><h3>' + G.YCATS[k].n + ' <span class="small mute">' + (pos ? pos + 'º · ' + (t[S.user] ? t[S.user][1] : 0) + ' pts' : '') + '</span></h3>' +
        '<p class="small" style="margin-top:0">' + ps.length + ' jugadores' + (ps.length < 11 ? ' (se completa con chicos del club)' : '') + ' · fuerza ' + Math.round(G.yStrength(S.user, k)) + '</p>' +
        (cat.last.length ? '<p class="small">Últimos: ' + cat.last.slice(0, 4).map(function (r) { return '<span class="' + (r[2] > r[3] ? 'tag g' : r[2] < r[3] ? 'tag r' : 'tag') + '">' + r[2] + '-' + r[3] + '</span>'; }).join(' ') + '</p>' : '') +
        (top.length ? '<p class="small mute" style="margin-bottom:0">Figuras: ' + top.map(function (p) { var s = cat.st[p.id]; return G.esc(G.pname(p)) + ' (' + (s.rt / s.pj).toFixed(1) + (s.g ? ', ' + s.g + ' g' : '') + ')'; }).join(', ') + '</p>' : '') + '</div>';
    }).join('') + '</div>' + (Y.cup ? '<p class="small">Copa Internacional Sub-20: ' + Y.cup.res.map(function (r) { return r[0] + ' ' + r[2] + '-' + r[3] + (r[4] ? ' (pen.)' : ''); }).join(' · ') + (Y.cup.alive ? '' : ' · eliminado') + '</p>' : '') + '</div>';
};
(function () {
  var base = U.vCantera;
  U.vCantera = function () { base.apply(this, arguments); var v = $('#view'); v.insertAdjacentHTML('beforeend', U.ylBox()); U.bindLinks(v); };
})();
