/* Vestuario: grupos internos con sus líderes, autoridad del DT, conflictos entre jugadores, indisciplina,
   promesas (de minutos) que hay que cumplir y reclamos de jugadores de todos los roles, no solo de las figuras.
   Todo corre una vez por semana sobre el plantel del usuario (G.vestWeek, llamado desde G.weeklyClub). */
G.VEST_GROUPS = [
  ['ref', 'Referentes', 'Los más grandes del plantel (29 años o más).'],
  ['ext', 'Extranjeros', 'Los que vinieron de otros países.'],
  ['juv', 'Juveniles', 'Los más chicos (22 años o menos).'],
  ['med', 'Plantel medio', 'El resto del grupo.']
];
G.vestState = function () {
  var S = G.S;
  if (!S.vest) S.vest = { auth: 50, log: [] };
  return S.vest;
};
G.vestLog = function (t) { var v = G.vestState(); v.log.unshift({ day: G.S.day, t: t }); if (v.log.length > 12) v.log.length = 12; };
G.vestGroupOf = function (p) { return p.age >= 29 ? 'ref' : p.nat !== 'ARG' ? 'ext' : p.age <= 22 ? 'juv' : 'med'; };
// grupos del plantel con su líder (el de más liderazgo, si tiene al menos 12) y su ánimo promedio
G.vestGroups = function (c) {
  var gs = {};
  G.VEST_GROUPS.forEach(function (g) { gs[g[0]] = { k: g[0], n: g[1], d: g[2], ps: [], leader: null, mood: 0 }; });
  G.squadOf(c).forEach(function (p) { if (!p.loan || p.club === c.id) gs[G.vestGroupOf(p)].ps.push(p); });
  Object.keys(gs).forEach(function (k) {
    var g = gs[k];
    if (!g.ps.length) return;
    g.mood = g.ps.reduce(function (s, p) { return s + p.morale; }, 0) / g.ps.length;
    var l = g.ps.slice().sort(function (a, b) { return b.a.ldr - a.a.ldr || b.age - a.age; })[0];
    if (l && l.a.ldr >= 12) g.leader = l;
  });
  return gs;
};
G.vestLeaderMood = function (l) { return l.unhappy >= 4 || l.morale < 40 ? -1 : l.morale >= 75 ? 1 : 0; };
G.userRecent = function (n) {
  var S = G.S;
  return S.fixtures.filter(function (f) { return f.done && !f.cancel && f.comp !== 'AMI' && f.hg != null && (f.h === S.user || f.a === S.user); })
    .sort(function (a, b) { return b.day - a.day; }).slice(0, n)
    .map(function (f) { var gf = f.h === S.user ? f.hg : f.ag, ga = f.h === S.user ? f.ag : f.hg; if (f.winner != null) return f.winner === S.user ? 'G' : 'P'; return gf > ga ? 'G' : gf === ga ? 'E' : 'P'; });
};
G.vestWeek = function (c) {
  var S = G.S, v = G.vestState(), gs = G.vestGroups(c);
  if (S.preseason && !S.preseason.done && (S.preseason.wk || 0) < 1) return; // el plantel recién se junta
  // 1) los líderes contagian: un líder enojado tira abajo a su grupo, uno contento lo levanta
  Object.keys(gs).forEach(function (k) {
    var g = gs[k], l = g.leader; if (!l) return;
    var lm = G.vestLeaderMood(l);
    g.ps.forEach(function (p) { if (p !== l) p.morale = G.clamp(p.morale + (lm < 0 ? -1.8 : lm > 0 ? 0.8 : 0), 5, 100); });
    if (lm < 0 && !l.vestWarn) { l.vestWarn = 1; G.msg('Asistente', 'Malestar en el grupo de ' + g.n.toLowerCase(), G.esc(G.fullname(l)) + ' es el líder de ' + g.n.toLowerCase() + ' y está disconforme: su malestar se contagia al resto del grupo. Una charla con él (Agenda) o darle lo que pide puede cortar el problema.', true, { pid: l.id }); }
    if (lm >= 0) l.vestWarn = 0;
  });
  // 2) promesas vencidas
  G.squadOf(c).forEach(function (p) {
    if (!p.prom || S.day < p.prom.until) return;
    var share = (p.minsSeason - p.prom.m0) / Math.max(90, S.userMins - p.prom.u0), gk = gs[G.vestGroupOf(p)];
    if (share >= 0.5 || p.inj) {
      p.morale = G.clamp(p.morale + 10, 5, 100); p.unhappy = 0; v.auth = Math.min(100, v.auth + 2);
      G.vestLog('Cumpliste la promesa de minutos a ' + G.fullname(p) + '.');
      G.msg(G.fullname(p), 'Gracias, míster', 'Me prometió minutos y cumplió. Eso no me lo olvido.', false, { pid: p.id });
    } else {
      p.morale = G.clamp(p.morale - 15, 5, 100); p.unhappy = Math.max(p.unhappy, 6); v.auth = Math.max(0, v.auth - 6);
      gk.ps.forEach(function (q) { if (q !== p) q.morale = G.clamp(q.morale - 3, 5, 100); });
      G.vestLog('No cumpliste la promesa de minutos a ' + G.fullname(p) + ' (jugó el ' + Math.round(share * 100) + '% de los minutos).');
      G.msg(G.fullname(p), 'Me mintió', 'Me prometió minutos y no jugué. El grupo (' + gk.n.toLowerCase() + ') lo sabe. Ya no le creo.', true, { pid: p.id });
    }
    delete p.prom;
  });
  // 3) indisciplina: los de poco profesionalismo, más si la autoridad del DT es baja
  var authF = 1.6 - v.auth / 62;
  G.squadOf(c).forEach(function (p) {
    if (p.inj || p.loan && p.club !== c.id || p.hid.prof > 8 || p.vestInd === S.day) return;
    var pr = 0.007 * (9 - p.hid.prof) * authF * (p.indis ? 1.4 : 1);
    if (G.rand() >= pr) return;
    p.vestInd = S.day;
    var why = G.pick(['llegó tarde al entrenamiento por segunda vez en la semana', 'lo vieron de fiesta a dos noches del partido', 'se fue del entrenamiento antes de tiempo, enojado con el preparador físico', 'faltó al trabajo de recuperación sin avisar']);
    G.msg('Asistente', 'Indisciplina: ' + G.fullname(p), G.esc(G.fullname(p)) + ' ' + why + '. El plantel está mirando cómo reaccionás.', true,
      { pid: p.id, act: 'vest', vk: 'ind', opts: [['Multarlo', 'fine'], ['Separarlo del próximo partido', 'drop'], ['Perdonarlo', 'pardon']] });
  });
  // 4) conflicto entre dos jugadores: más probable con malos resultados o grupos con el ánimo bajo
  var rec = G.userRecent(3), losses = rec.filter(function (x) { return x === 'P'; }).length;
  var low = Object.keys(gs).some(function (k) { return gs[k].ps.length >= 3 && gs[k].mood < 45; });
  var pc = 0.04 + (losses >= 2 ? 0.05 : 0) + (low ? 0.04 : 0) + (v.auth < 35 ? 0.03 : 0);
  if (!v.open && G.rand() < pc) {
    var cand = G.squadOf(c).filter(function (p) { return !p.inj && !(p.loan && p.club !== c.id); });
    var a = G.wpick(cand, function (p) { return 21 - p.hid.prof; });
    var rivals = cand.filter(function (p) { return p !== a && (G.LINE[p.pos] === G.LINE[a.pos] || G.vestGroupOf(p) !== G.vestGroupOf(a)); });
    var b = rivals.length ? G.wpick(rivals, function (p) { return (21 - p.hid.prof) * (G.LINE[p.pos] === G.LINE[a.pos] ? 2 : 1); }) : null;
    if (a && b) {
      v.open = { a: a.id, b: b.id, day: S.day };
      var why2 = G.LINE[a.pos] === G.LINE[b.pos] ? 'pelean por el mismo puesto y en el entrenamiento se fueron a las manos' : 'tuvieron una discusión fuerte en el vestuario que dividió al grupo (' + gs[G.vestGroupOf(a)].n.toLowerCase() + ' contra ' + gs[G.vestGroupOf(b)].n.toLowerCase() + ')';
      G.msg('Asistente', 'Conflicto: ' + G.fullname(a) + ' y ' + G.fullname(b), G.esc(G.fullname(a)) + ' y ' + G.esc(G.fullname(b)) + ' ' + why2 + '. ¿Cómo lo manejás?', true,
        { pid: a.id, act: 'vest', vk: 'conf', a: a.id, b: b.id, opts: [['Sancionar a los dos', 'both'], ['Mediar entre ellos (1 h de agenda)', 'mediate'], ['Dejarlo pasar', 'ignore']] });
    }
  }
  if (v.open && S.day - v.open.day > 10) { // nadie lo resolvió: se enquista
    var pa = S.players[v.open.a], pb = S.players[v.open.b];
    [pa, pb].forEach(function (p) { if (p) gs[G.vestGroupOf(p)].ps.forEach(function (q) { q.morale = G.clamp(q.morale - 2, 5, 100); }); });
    G.vestLog('El conflicto entre ' + (pa ? G.fullname(pa) : '?') + ' y ' + (pb ? G.fullname(pb) : '?') + ' quedó sin resolver y afectó a sus grupos.');
    v.open = null;
  }
  // la autoridad vuelve de a poco a su punto medio
  v.auth += (50 - v.auth) * 0.02;
};
// respuesta a un mensaje del vestuario
G.vestAct = function (m, k) {
  var S = G.S, v = G.vestState(), p = S.players[m.pid], txt = '';
  if (m.done) return 'Ya lo resolviste.';
  if (m.vk === 'ind') {
    if (!p) return 'El jugador ya no está en el club.';
    if (k === 'fine') { p.morale = G.clamp(p.morale - 5, 5, 100); v.auth = Math.min(100, v.auth + 3); txt = 'Le aplicaste una multa a ' + G.fullname(p) + '. El grupo tomó nota.'; }
    else if (k === 'drop') {
      p.sus = (p.sus || 0) + 1; p.morale = G.clamp(p.morale - 10, 5, 100); v.auth = Math.min(100, v.auth + 5);
      var gl = G.vestGroups(S.clubs[S.user])[G.vestGroupOf(p)];
      if (gl.leader === p) gl.ps.forEach(function (q) { if (q !== p) q.morale = G.clamp(q.morale - 3, 5, 100); });
      txt = G.fullname(p) + ' queda afuera del próximo partido.' + (gl.leader === p ? ' Como es líder de ' + gl.n.toLowerCase() + ', a su grupo no le cayó bien.' : '');
    } else { p.morale = G.clamp(p.morale + 2, 5, 100); p.indis = 1; v.auth = Math.max(0, v.auth - 5); txt = 'Lo perdonaste. ' + G.fullname(p) + ' lo agradece, pero otros pueden pensar que acá no pasa nada.'; }
  } else if (m.vk === 'conf') {
    var a = S.players[m.a], b = S.players[m.b], both = [a, b].filter(Boolean);
    if (k === 'mediate') {
      if (G.agendaLeft() < 1) return 'No te quedan horas en la agenda esta semana. Elegí otra opción.';
      G.agendaState().used += 1;
      both.forEach(function (q) { q.morale = G.clamp(q.morale + 3, 5, 100); q.unhappy = Math.max(0, (q.unhappy || 0) - 1); });
      v.auth = Math.min(100, v.auth + 1); txt = 'Los juntaste a hablar y se dieron la mano. Asunto cerrado.';
    } else if (k === 'both') { both.forEach(function (q) { q.morale = G.clamp(q.morale - 5, 5, 100); }); v.auth = Math.min(100, v.auth + 4); txt = 'Sanción para los dos: el mensaje al plantel es claro.'; }
    else if (G.rand() < 0.5) txt = 'Lo dejaste pasar y por suerte se calmó solo.';
    else {
      var gs = G.vestGroups(S.clubs[S.user]);
      both.forEach(function (q) { gs[G.vestGroupOf(q)].ps.forEach(function (r) { r.morale = G.clamp(r.morale - 4, 5, 100); }); });
      v.auth = Math.max(0, v.auth - 4); txt = 'Lo dejaste pasar y el problema creció: los dos grupos están enfrentados.';
    }
    v.open = null;
  } else if (m.vk === 'min' || m.vk === 'loan') {
    if (!p || p.club !== S.user) return 'El jugador ya no está en el club.';
    if (k === 'promise') { p.prom = { until: S.day + 28, m0: p.minsSeason, u0: S.userMins }; p.unhappy = Math.min(p.unhappy, 1); p.morale = G.clamp(p.morale + 8, 5, 100); txt = 'Le prometiste minutos a ' + G.fullname(p) + ': en las próximas cuatro semanas tiene que jugar al menos la mitad de los minutos del equipo.'; }
    else if (k === 'earn') {
      if (p.hid.prof >= 13) { p.unhappy = Math.max(0, p.unhappy - 1); txt = G.fullname(p) + ' lo entendió: va a dejar todo en los entrenamientos.'; }
      else { p.morale = G.clamp(p.morale - 5, 5, 100); p.unhappy += 1; txt = G.fullname(p) + ' no se lo tomó bien.'; }
    } else if (k === 'loan') { p.loanListed = true; p.unhappy = 0; txt = G.fullname(p) + ' quedó disponible para préstamo. Si llega una oferta te avisan.'; }
  }
  m.done = true; m.result = txt; G.vestLog(txt);
  return null;
};
// reclamos por minutos, para todos los roles (llamado desde G.weeklyClub)
G.vestMinutes = function (c, p, ri, share) {
  var S = G.S;
  if (p.prom || p.loanListed) return; // con una promesa en curso, o esperando un préstamo, espera
  var exp = G.ROLE_SHARE[ri], amb = p.hid.amb;
  if (ri === 2 && amb >= 13 && share < exp * 0.45) { p.unhappy++; p.morale = Math.max(5, p.morale - 2); if (p.unhappy === 4 && !(p.compDay > S.day - 35) && (p.compDay = S.day)) G.msg(G.fullname(p), 'Quiero más minutos', 'Míster, estoy para jugar más seguido. Soy de rotación y casi no entro.', true, { pid: p.id, act: 'vest', vk: 'min', opts: [['Prometerle minutos', 'promise'], ['Que se gane el lugar', 'earn'], ['Ofrecerle un préstamo', 'loan']] }); return true; }
  if (ri >= 3 && p.age <= 23 && amb >= 15 && S.userMins > 900 && share < 0.06 && p.loanAsk !== S.year && !p.loanListed) {
    p.loanAsk = S.year;
    G.msg(G.fullname(p), 'Quiero ir a préstamo', 'Míster, necesito sumar minutos. Si acá no voy a jugar, prefiero que me presten a otro club.', true, { pid: p.id, act: 'vest', vk: 'loan', opts: [['Buscarle un préstamo', 'loan'], ['Prometerle minutos', 'promise'], ['Que espere su oportunidad', 'earn']] });
    return true;
  }
};
/* ---------- Vista ---------- */
U.vVestuario = function () {
  var S = G.S, c = U.uc(), v = G.vestState(), gs = G.vestGroups(c), cap = G.clubCaptain(c);
  var authT = v.auth >= 65 ? 'Alta: el plantel respeta tus decisiones.' : v.auth >= 40 ? 'Normal.' : 'Baja: hay más indisciplina y los conflictos escalan.';
  var moodC = function (x) { return x >= 70 ? 'var(--good)' : x >= 50 ? 'var(--gold)' : 'var(--red)'; };
  var groups = G.VEST_GROUPS.map(function (g) {
    var o = gs[g[0]]; if (!o.ps.length) return '';
    var l = o.leader, lm = l ? G.vestLeaderMood(l) : 0;
    return '<tr><td><b>' + o.n + '</b><div class="small mute">' + o.d + '</div></td><td class="num">' + o.ps.length + '</td><td>' + (l ? '<a data-p="' + l.id + '">' + G.esc(G.pname(l)) + '</a>' + (cap && cap.id === l.id ? ' <span class="tag">C</span>' : '') + ' <span class="small" style="color:' + (lm < 0 ? 'var(--red)' : lm > 0 ? 'var(--good)' : 'inherit') + '">' + (lm < 0 ? 'molesto' : lm > 0 ? 'contento' : 'tranquilo') + '</span>' : '<span class="mute">Sin líder</span>') + '</td><td class="num"><b style="color:' + moodC(o.mood) + '">' + Math.round(o.mood) + '</b></td></tr>';
  }).join('');
  var unhappy = G.squadOf(c).filter(function (p) { return p.unhappy >= 3 || p.listed && p.club === c.id; }).sort(function (a, b) { return b.unhappy - a.unhappy; });
  var proms = G.squadOf(c).filter(function (p) { return p.prom; });
  var html = '<h2>Vestuario</h2><div class="grid2e"><div class="box"><h3>Autoridad del DT</h3><div class="row" style="align-items:center"><div style="flex:1">' + U.bar(v.auth) + '</div><b>' + Math.round(v.auth) + '</b></div><p class="small mute">' + authT + ' Sube cuando sancionás la indisciplina y cumplís lo que prometés; baja cuando dejás pasar las cosas o no cumplís.</p>' +
    '<h3 style="margin-top:12px">Capitán</h3><p>' + (cap ? '<a data-p="' + cap.id + '">' + G.esc(G.fullname(cap)) + '</a> · liderazgo ' + Math.round(cap.a.ldr) : 'Sin capitán') + '</p>' + (cap && U.capInfHtml ? U.capInfHtml(c) : '') + '</div>' +
    '<div class="box"><h3>Promesas en curso</h3>' + (proms.length ? '<table class="small"><tbody>' + proms.map(function (p) { var sh = (p.minsSeason - p.prom.m0) / Math.max(90, S.userMins - p.prom.u0); return '<tr><td class="nm"><a data-p="' + p.id + '">' + G.esc(G.pname(p)) + '</a></td><td>Minutos hasta el ' + G.fmtDate(p.prom.until) + '</td><td class="num" style="color:' + (sh >= 0.5 ? 'var(--good)' : 'var(--red)') + '">' + Math.round(sh * 100) + '% (pide 50%)</td></tr>'; }).join('') + '</tbody></table>' : '<p class="mute small">No hay promesas pendientes.</p>') +
    '<h3 style="margin-top:12px">Disconformes</h3>' + (unhappy.length ? '<table class="small"><tbody>' + unhappy.map(function (p) { return '<tr><td>' + U.pos(p.pos) + '</td><td class="nm"><a data-p="' + p.id + '">' + G.esc(G.pname(p)) + '</a></td><td>' + G.roleOf(p) + '</td><td>' + (p.listed ? '<span class="tag r">Pide salir</span>' : 'Molesto por los minutos') + '</td></tr>'; }).join('') + '</tbody></table>' : '<p class="mute small">Nadie está disconforme.</p>') + '</div></div>' +
    (U.hierBox ? U.hierBox(c) : '') + '<div class="box"><h3>Grupos del plantel</h3><div class="scroll"><table><thead><tr><th>Grupo</th><th class="num">Jug.</th><th>Líder</th><th class="num">Ánimo</th></tr></thead><tbody>' + groups + '</tbody></table></div><p class="small mute">Cada grupo sigue a su líder (el de más liderazgo, si tiene 12 o más): si el líder está molesto, el ánimo de su grupo baja semana a semana; si está contento, lo levanta. Los conflictos entre grupos y entre jugadores que pelean el mismo puesto aparecen en tu bandeja para que decidas.</p></div>' +
    '<div class="box"><h3>Últimos sucesos</h3>' + (v.log.length ? '<ul class="small">' + v.log.map(function (x) { return '<li><span class="mute">' + G.fmtDate(x.day) + '</span> · ' + G.esc(x.t) + '</li>'; }).join('') + '</ul>' : '<p class="mute small">Todavía no pasó nada.</p>') + '</div>';
  $('#view').innerHTML = html;
};
