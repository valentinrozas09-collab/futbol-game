/* La semana del DT: convocatoria (titulares, suplentes y los que van a la reserva), equipo de reserva que juega
   todas las semanas, competencia por el puesto y amistosos entre semana durante la temporada. */

/* ---------- Convocatoria ---------- */
G.callupOf = function (c, p) {
  if (p.inj) return 'les';
  if (p.sus > 0) return 'sus';
  if ((c.xi || []).some(function (s) { return s.id === p.id; })) return 'xi';
  if ((c.bench || []).indexOf(p.id) >= 0) return 'banco';
  return 'res';
};
G.CALLUP = { xi: 'En el once', banco: 'En el banco', res: 'A la reserva', les: 'Lesionado', sus: 'Suspendido' };

/* ---------- Reserva: juegan los que no sumaron minutos en la semana (no convocados y suplentes que no entraron);
   el equipo se completa con juveniles de las inferiores ---------- */
G.reserveWeek = function (c) {
  var S = G.S, played = {};
  S.fixtures.forEach(function (f) { if (f.done && f.rat && f.day > S.day - 7 && (f.h === c.id || f.a === c.id)) f.rat[f.h === c.id ? 0 : 1].forEach(function (r) { played[r[0]] = 1; }); });
  var ps = G.squadOf(c).filter(function (p) { return p.club === c.id && !played[p.id] && !p.inj && !(p.sus > 0); });
  if (ps.length < 3) { c.res = null; return; }
  var all = G.squadOf(c), avg = all.reduce(function (s, p) { return s + G.ovr(p); }, 0) / all.length;
  var opp = G.pick(S.clubs.filter(function (x) { return x.div === c.div && x.id !== c.id; })) || c;
  var q = ps.reduce(function (s, p) { return s + G.ovr(p); }, 0) / ps.length, oq = avg - 4 + G.gauss() * 3;
  var gf = Math.max(0, Math.round(1.2 + (q - oq) / 6 + G.gauss() * 1.1)), ga = Math.max(0, Math.round(1.2 + (oq - q) / 6 + G.gauss() * 1.1));
  var rows = ps.map(function (p) {
    var rt = G.clamp(6.3 + (G.ovr(p) - avg) / 9 + (p.sharp - 60) / 90 + (gf - ga) * 0.15 + G.gauss() * 0.65, 4.5, 9.5);
    rt = Math.round(rt * 10) / 10;
    p.sharp = Math.min(85, p.sharp + 7); p.minsW += 90; p.morale = G.clamp(p.morale + 0.5, 5, 100);
    p.resF = (p.resF || []).concat([rt]).slice(-4);
    return { id: p.id, rt: rt };
  }).sort(function (a, b) { return b.rt - a.rt; });
  c.res = { day: S.day, opp: opp.n, gf: gf, ga: ga, ps: rows, juv: Math.max(0, 11 - rows.length) };
  // el que se destaca semana tras semana pide pista
  rows.slice(0, 2).forEach(function (r) {
    var p = S.players[r.id], f = p.resF;
    if (f.length >= 3 && G.avgArr(f.slice(-3)) >= 7.4 && !(p.pista > S.day - 42)) {
      p.pista = S.day;
      var cmp = G.rivalFor(c, p);
      G.msg('Entrenador de reserva', G.fullname(p) + ' la rompe en la reserva', G.esc(G.fullname(p)) + ' viene de ' + f.slice(-3).join(', ') + ' de puntaje en sus últimos partidos de reserva. Está pidiendo pista' + (cmp ? ': hoy el titular en su puesto es ' + G.esc(G.fullname(cmp)) + ' (' + G.ovr(cmp) + ' de media contra ' + G.ovrAt(p, p.pos) + ').' : '.'), false, { pid: p.id });
    }
  });
};
G.avgArr = function (a) { return a.length ? a.reduce(function (s, x) { return s + x; }, 0) / a.length : 0; };
// titular que ocupa el puesto natural de un jugador (o la misma línea)
G.rivalFor = function (c, p) {
  var S = G.S, xi = c.xi || [], s = xi.filter(function (x) { return x.pos === p.pos; })[0] || xi.filter(function (x) { return G.LINE[x.pos] === G.LINE[p.pos]; })[0];
  return s ? S.players[s.id] : null;
};

/* ---------- Competencia por el puesto ----------
   Por cada titular, el mejor reemplazo del plantel en ese puesto. Si el suplente está cerca, el titular se
   cuida (más ritmo en los entrenamientos); si no hay competencia, se relaja un poco. */
G.competition = function (c) {
  var S = G.S, xi = c.xi || [], inXI = {};
  xi.forEach(function (s) { inXI[s.id] = 1; });
  var pool = G.squadOf(c).filter(function (p) { return p.club === c.id && !inXI[p.id] && !p.inj; });
  return xi.map(function (s) {
    var st = S.players[s.id], best = null, bo = -1;
    pool.forEach(function (p) { var o = G.ovrAt(p, s.pos); if (o > bo) { bo = o; best = p; } });
    var so = G.ovrAt(st, s.pos), gap = best ? so - bo : 99;
    return { pos: s.pos, st: st, so: so, alt: best, ao: bo, gap: gap, lvl: gap <= 2 ? 'Peleado' : gap <= 6 ? 'Con competencia' : 'Sin competencia' };
  });
};
G.competitionWeek = function (c) {
  G.competition(c).forEach(function (r) {
    if (r.gap <= 2) r.st.sharp = Math.min(100, r.st.sharp + 2); // con el puesto en juego, el titular entrena a full
    else if (r.gap > 8) r.st.sharp = Math.max(30, r.st.sharp - 1); // sin nadie que lo apure, se relaja
  });
};

/* ---------- Amistosos durante la temporada ---------- */
G.friendlyDays = function () {
  var S = G.S, u = S.user, out = [];
  var busy = function (cid, d) { return S.fixtures.some(function (f) { return !f.cancel && (f.h === cid || f.a === cid) && Math.abs(f.day - d) <= (cid === u ? 2 : 1); }); };
  for (var d = S.day + 2; d <= S.day + 14 && out.length < 4; d++) if (!busy(u, d)) out.push(d);
  return out;
};
G.friendlyThisWeek = function () {
  var S = G.S, wd = G.dateOf(S.day).wd, mon = S.day - ((wd + 6) % 7);
  return S.fixtures.some(function (f) { return f.comp === 'AMI' && f.inSeason && (f.h === S.user || f.a === S.user) && f.day >= mon && f.day < mon + 14 && !f.done; });
};
G.orgFriendly = function (day, lvl, alt) {
  var S = G.S, u = S.user, uc = S.clubs[u];
  if (S.preseason && !S.preseason.done) return 'En pretemporada los amistosos ya están programados.';
  if (G.friendlyThisWeek()) return 'Ya tenés un amistoso programado en estos días.';
  if (G.friendlyDays().indexOf(day) < 0) return 'Ese día no se puede: tiene que haber dos días libres antes y después de cada partido.';
  if (G.agendaLeft() < 1) return 'No te queda una hora libre en la agenda para organizarlo.';
  var us = G.clubStrength(uc), want = lvl === 'fuerte' ? 4 : lvl === 'debil' ? -4 : 0;
  var cand = S.clubs.filter(function (c) { return c.id !== u && (c.div === 0 || c.div === 1 || c.div === 3 || c.div === 4) && !S.fixtures.some(function (f) { return !f.cancel && (f.h === c.id || f.a === c.id) && Math.abs(f.day - day) <= 1; }); });
  if (!cand.length) return 'No hay rivales libres ese día.';
  cand.sort(function (a, b) { return Math.abs(G.clubStrength(a) - us - want) - Math.abs(G.clubStrength(b) - us - want); });
  var o = cand[G.ri(0, Math.min(2, cand.length - 1))], home = G.rand() < 0.5;
  G.agendaState().used += 1;
  G.addFx({ comp: 'AMI', r: 0, day: day, h: home ? u : o.id, a: home ? o.id : u, inSeason: true, alt: !!alt });
  return null;
};
// once alternativo para el amistoso: los que no son titulares
G.altLineup = function (c) {
  var keep = { xi: c.xi, bench: c.bench, captain: c.captain, pk: c.pk, fkt: c.fkt }, xiIds = {};
  (c.xi || []).forEach(function (s) { xiIds[s.id] = 1; });
  var saved = {};
  var gks = G.squadOf(c).filter(function (p) { return p.pos === 'POR' && G.available(p); }).length;
  G.squadOf(c).forEach(function (p) { if (xiIds[p.id] && (p.pos !== 'POR' || gks >= 2)) { saved[p.id] = p.sus; p.sus = 99; } }); // los titulares descansan
  G.autoLineup(c);
  Object.keys(saved).forEach(function (id) { G.S.players[id].sus = saved[id]; });
  return keep;
};

/* ---------- Vistas ---------- */
U.semanaBox = function (c) {
  var S = G.S, comp = G.competition(c), r = c.res;
  var lvlC = { 'Peleado': 'var(--red)', 'Con competencia': 'var(--gold)', 'Sin competencia': 'var(--good)' };
  var html = '<div class="grid2e" style="margin-top:16px"><div class="box"><h3>Competencia por el puesto</h3><div class="scroll"><table class="small"><thead><tr><th>Pos</th><th>Titular</th><th>Lo pelea</th><th class="num">Dif.</th></tr></thead><tbody>' + comp.map(function (x) {
    return '<tr><td>' + U.pos(x.pos) + '</td><td class="nm"><a data-p="' + x.st.id + '">' + G.esc(G.pname(x.st)) + '</a> <span class="mute">' + x.so + '</span></td><td class="nm">' + (x.alt ? '<a data-p="' + x.alt.id + '">' + G.esc(G.pname(x.alt)) + '</a> <span class="mute">' + x.ao + '</span>' : '<span class="mute">Nadie</span>') + '</td><td class="num" style="color:' + lvlC[x.lvl] + '" title="' + x.lvl + '">' + (x.alt ? (x.gap > 0 ? '+' : '') + x.gap : '–') + '</td></tr>';
  }).join('') + '</tbody></table></div><p class="small mute">Diferencia de media en el puesto entre el titular y su mejor reemplazo. Con el puesto peleado (2 o menos) el titular entrena a full y gana ritmo; sin competencia se relaja.</p></div>';
  html += '<div class="box"><h3>Reserva</h3>' + (r ? '<p><b>' + G.esc(c.n) + ' ' + r.gf + ' - ' + r.ga + ' ' + G.esc(r.opp) + '</b> <span class="small mute">· ' + G.fmtDate(r.day) + '</span>' + (r.juv ? ' <span class="small mute">· se completó con ' + r.juv + ' juveniles</span>' : '') + '</p><table class="small"><tbody>' + r.ps.slice(0, 8).map(function (x) {
    var p = S.players[x.id]; if (!p) return '';
    return '<tr><td>' + U.pos(p.pos) + '</td><td class="nm"><a data-p="' + p.id + '">' + G.esc(G.pname(p)) + '</a></td><td class="num"><b>' + x.rt.toFixed(1) + '</b></td><td class="num mute">prom. ' + G.avgArr(p.resF || []).toFixed(1) + '</td></tr>';
  }).join('') + '</tbody></table>' : '<p class="mute small">Todavía no jugó: cada semana juegan los que no sumaron minutos (no convocados y suplentes que no entraron).</p>') + '<p class="small mute">La reserva da ritmo y minutos a los que no juegan. El que se destaca varias semanas seguidas pide pista.</p></div></div>';
  return html;
};
U.friendlyBox = function () {
  var S = G.S, days = G.friendlyDays(), pre = S.preseason && !S.preseason.done, has = G.friendlyThisWeek();
  var up = S.fixtures.filter(function (f) { return f.comp === 'AMI' && f.inSeason && !f.done && (f.h === S.user || f.a === S.user); })[0];
  var body = pre ? '<p class="small mute">En pretemporada los amistosos ya están programados.</p>'
    : up ? '<p>Programado: <b>' + G.fmtDate(up.day, true) + '</b> vs ' + G.esc(S.clubs[up.h === S.user ? up.a : up.h].n) + (up.alt ? ' (juegan los suplentes)' : '') + '.</p>'
    : !days.length ? '<p class="small mute">No hay días libres en las próximas dos semanas: tiene que haber dos días sin partido antes y después.</p>'
    : '<div class="row" style="margin-top:6px"><select id="fd">' + days.map(function (d) { return '<option value="' + d + '">' + G.fmtDate(d, true) + '</option>'; }).join('') + '</select><select id="fl"><option value="debil">Rival más débil</option><option value="par" selected>Rival parejo</option><option value="fuerte">Rival más fuerte</option></select><select id="fa"><option value="1">Juegan los suplentes</option><option value="0">Juega el equipo titular</option></select><button id="forg"' + (G.agendaLeft() < 1 ? ' disabled' : '') + '>Organizar (1 h)</button></div>';
  return '<div class="box" style="margin-top:12px"><h3>Amistoso entre semana</h3><p class="small mute" style="margin-top:0">Sirve para darles ritmo y minutos a los que no juegan, o para probar un esquema. No cuenta para estadísticas ni para la directiva, pero cansa y hay riesgo de lesión.</p>' + body + (has && !up ? '' : '') + '<div id="fmsg"></div></div>';
};
U.bindFriendly = function () {
  var b = $('#forg'); if (!b) return;
  b.onclick = function () {
    var e = G.orgFriendly(+$('#fd').value, $('#fl').value, $('#fa').value === '1');
    if (e) { $('#fmsg').innerHTML = '<div class="note">' + G.esc(e) + '</div>'; return; }
    U.toast('Amistoso organizado.'); U.vAgenda(); U.bindLinks($('#view'));
  };
};
