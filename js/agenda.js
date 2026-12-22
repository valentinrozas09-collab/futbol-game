/* Agenda del DT: cada semana (de lunes a domingo) el entrenador tiene horas de trabajo limitadas y tiene que
   priorizar entre supervisar el entrenamiento, analizar al próximo rival, reunirse con jugadores y dirigentes,
   dar la conferencia de prensa, evaluar el plantel y preparar el partido. Ninguna actividad está disponible
   sin límite: cuestan horas y algunas se pueden hacer una vez por semana o una vez por partido. */
G.AGENDA_H = 9; // no alcanza para todo: las cinco tareas principales suman 12 h
G.AGENDA = {
  ent: { n: 'Supervisar el entrenamiento', h: 3, max: 1, per: 'sem', txt: 'Estás encima de cada sesión de la semana: el desarrollo de los jugadores rinde un 15% más.' },
  rival: { n: 'Análisis táctico del rival', h: 3, max: 1, per: 'fx', txt: 'Estudiás videos del próximo rival: informe completo en la previa (presión, línea, punto débil y zona más floja) y una pequeña ventaja en el partido.' },
  prep: { n: 'Preparación del partido', h: 2, max: 1, per: 'fx', txt: 'Ensayás el once, la estrategia y la pelota parada: más familiaridad con la formación y una pequeña ventaja en el partido.' },
  prensa: { n: 'Conferencia de prensa', h: 2, max: 1, per: 'fx', txt: 'Se da en la previa del partido. Sin horas libres no hay conferencia.' },
  plantel: { n: 'Gestión del plantel', h: 2, max: 1, per: 'sem', txt: 'Evaluás estado físico, carga y rendimiento de cada jugador: te muestra quién está en riesgo y baja un 25% las lesiones en los entrenamientos de la semana.' },
  jug: { n: 'Reunión con un jugador', h: 1, max: 3, per: 'sem', txt: 'Charla mano a mano: sube la moral y calma a los que están disconformes por los minutos.' },
  dir: { n: 'Reunión con la directiva', h: 2, max: 1, per: 'sem', txt: 'Rendís cuentas: si el equipo va bien, la confianza sube; si va mal, al menos ganás algo de tiempo.' }
};
G.AGENDA_ORDER = ['rival', 'prep', 'prensa', 'ent', 'plantel', 'jug', 'dir'];
G.agendaState = function () {
  var S = G.S, wd = G.dateOf(S.day).wd, mon = S.day - ((wd + 6) % 7);
  if (!S.agenda || S.agenda.wk !== mon) S.agenda = { wk: mon, used: 0, done: {}, fx: (S.agenda && S.agenda.fx) || {} };
  return S.agenda;
};
G.nextUserFx = function () {
  var S = G.S; return S.fixtures.filter(function (f) { return !f.done && f.day >= S.day && f.comp !== 'AMI' && (f.h === S.user || f.a === S.user); }).sort(function (a, b) { return a.day - b.day; })[0] || null;
};
G.agendaLeft = function () { var a = G.agendaState(); return G.AGENDA_H - a.used; };
// hecha esta semana (o para el próximo partido, si es una actividad por partido)
G.agendaDone = function (k, fx) {
  var a = G.agendaState(), d = G.AGENDA[k];
  if (d.per === 'fx') { var f = fx || G.nextUserFx(); return !!f && a.fx[k] === f.id; }
  return (a.done[k] || 0) >= d.max;
};
G.agendaCan = function (k, fx) {
  var d = G.AGENDA[k];
  if (G.agendaDone(k, fx)) return 'Ya está hecho';
  if (d.per === 'fx' && !(fx || G.nextUserFx())) return 'No hay partido próximo';
  if (G.agendaLeft() < d.h) return 'No te quedan horas esta semana';
  return '';
};
G.agendaUse = function (k, fx) {
  var a = G.agendaState(), d = G.AGENDA[k], c = G.S.clubs[G.S.user];
  if (G.agendaCan(k, fx)) return false;
  a.used += d.h; a.done[k] = (a.done[k] || 0) + 1;
  if (d.per === 'fx') a.fx[k] = (fx || G.nextUserFx()).id;
  if (k === 'ent') { c.wk = c.wk || {}; c.wk._sup = true; }
  if (k === 'rival') c.prepBonus = (c.prepBonus || 0) + 0.012;
  if (k === 'prep') { c.prepBonus = (c.prepBonus || 0) + 0.01; c.fam[c.tactic.form] = Math.min(100, (c.fam[c.tactic.form] || 20) + 3); if (G.hasDual(c.tactic)) c.fam[c.tactic.formOff] = Math.min(100, (c.fam[c.tactic.formOff] || 20) + 2); }
  return true;
};
// reunión con un jugador
G.meetPlayer = function (p) {
  if (!G.agendaUse('jug')) return null;
  var d = 6 + G.gauss() * 3 + (p.hid.prof - 10) / 4, txt;
  p.morale = G.clamp(p.morale + d, 5, 100);
  if (p.unhappy) { p.unhappy = Math.max(0, p.unhappy - 3); }
  if (p.listed && !p.unhappy && G.rand() < 0.4) { p.listed = false; txt = G.fullname(p) + ' aceptó tus explicaciones y ya no pide irse.'; }
  else txt = d > 6 ? G.fullname(p) + ' salió muy motivado de la charla.' : d > 2 ? 'Buena charla con ' + G.fullname(p) + '.' : G.fullname(p) + ' te escuchó, pero no quedó del todo convencido.';
  return txt;
};
G.meetBoard = function () {
  if (!G.agendaUse('dir')) return null;
  var c = G.S.clubs[G.S.user], pos = G.objPosOf(c.id), ok = G.leagueGames(c.id) < 3 || pos <= c.objPos;
  var d = ok ? 2 + G.rand() * 2 : 0.5 + G.rand() * 1.5;
  c.conf = G.clamp(c.conf + d, 0, 100);
  return ok ? 'La directiva está conforme con el rumbo del equipo. La confianza en vos subió.' : 'La directiva te pidió mejorar los resultados (vamos ' + pos + 'º y el objetivo es ' + c.objPos + 'º), pero valoró que des la cara.';
};

/* ---------- vista ---------- */
U.vAgenda = function () {
  var S = G.S, c = U.uc(), a = G.agendaState(), left = G.agendaLeft(), fx = G.nextUserFx();
  var fxTxt = fx ? G.fmtDate(fx.day, true) + ' · ' + (fx.h === c.id ? 'vs ' : 'en cancha de ') + G.esc(S.clubs[fx.h === c.id ? fx.a : fx.h].n) + ' (' + G.compName(fx.comp) + ')' : 'sin partidos programados';
  var card = function (k) {
    var d = G.AGENDA[k], why = G.agendaCan(k), done = G.agendaDone(k), cnt = a.done[k] || 0;
    var st = done ? '<span class="tag g">Hecho</span>' : d.max > 1 ? '<span class="small mute">' + cnt + '/' + d.max + ' esta semana</span>' : '';
    var btn = '';
    if (k === 'prensa') btn = '<p class="small mute" style="margin:6px 0 0">' + (done ? 'Ya diste la conferencia para este partido.' : why && why !== 'Ya está hecho' ? why + '.' : 'La das desde la previa del partido.') + '</p>';
    else if (k === 'jug') btn = '<div class="row" style="margin-top:6px"><select id="agp" style="flex:1;min-width:0">' + G.squadOf(c).sort(function (x, y) { return (y.unhappy || 0) - (x.unhappy || 0) || x.morale - y.morale; }).map(function (p) { return '<option value="' + p.id + '">' + G.esc(G.pname(p)) + ' · moral ' + Math.round(p.morale) + (p.unhappy ? ' · disconforme' : '') + '</option>'; }).join('') + '</select><button data-ag="jug"' + (why ? ' disabled' : '') + '>Reunirse (' + d.h + ' h)</button></div>';
    else btn = '<div class="row" style="margin-top:6px"><button data-ag="' + k + '"' + (why ? ' disabled' : '') + '>' + (done ? 'Hecho' : 'Hacerlo (' + d.h + ' h)') + '</button>' + (why && !done ? '<span class="small mute">' + why + '</span>' : '') + '</div>';
    return '<div class="box"><div class="row" style="align-items:baseline"><h3 style="margin:0">' + d.n + '</h3><span class="sp"></span><b class="small">' + d.h + ' h</b> ' + st + '</div><p class="small" style="margin:6px 0 0">' + d.txt + (d.per === 'fx' ? ' <span class="mute">(una vez por partido)</span>' : '') + '</p>' + btn + '</div>';
  };
  var rep = '';
  if (G.agendaDone('plantel')) {
    var rows = G.squadOf(c).filter(function (p) { return !p.inj; }).map(function (p) { return { p: p, r: G.injRisk ? G.injRisk(p, c) : 0 }; }).sort(function (x, y) { return (y.p.load || 0) - (x.p.load || 0); });
    rep = '<div class="box" style="margin-top:12px"><h3>Informe del plantel</h3><div class="scroll"><table class="small"><thead><tr><th>Jugador</th><th class="num">Físico</th><th class="num">Carga</th><th class="num">Moral</th><th class="num">Forma</th><th class="num">Riesgo 90\'</th></tr></thead><tbody>' + rows.map(function (o) {
      var p = o.p, l = p.load || 0, f = U.avgForm(p);
      return '<tr><td class="nm">' + U.pos(p.pos) + ' <a data-p="' + p.id + '">' + G.esc(G.pname(p)) + '</a></td><td class="num">' + Math.round(p.cond) + '%</td><td class="num" style="color:' + (l > 7 ? 'var(--red)' : l > 5 ? '#c98a00' : 'inherit') + '">' + l.toFixed(1) + '</td><td class="num">' + Math.round(p.morale) + '</td><td class="num">' + (f ? f.toFixed(1) : '–') + '</td><td class="num">' + (o.r * 100).toFixed(1) + '%</td></tr>';
    }).join('') + '</tbody></table></div><p class="small mute">Carga mayor a 7: sobrecarga, conviene darle recuperación o descanso.</p></div>';
  }
  $('#view').innerHTML = '<h2>Agenda del DT</h2><div class="box"><div class="row" style="align-items:baseline"><b>Horas libres esta semana: ' + left + ' de ' + G.AGENDA_H + '</b><span class="sp"></span><span class="small mute">Se renuevan cada lunes</span></div><div class="bar" style="height:10px;border-radius:6px;background:var(--line,#dfe8e1);overflow:hidden;margin-top:8px"><i style="display:block;height:100%;width:' + (left / G.AGENDA_H * 100) + '%;background:var(--grass,#1b7a43)"></i></div><p class="small" style="margin:8px 0 0">Próximo partido: <b>' + fxTxt + '</b>. No alcanza el tiempo para todo: elegí qué es lo más importante esta semana. Si hay dos partidos en la semana, el análisis, la preparación y la prensa se piden para cada uno.</p><div id="agmsg"></div></div>' +
    '<div class="grid2e" style="margin-top:12px">' + G.AGENDA_ORDER.map(card).join('') + '</div>' + rep + (U.friendlyBox ? U.friendlyBox() : '');
  if (U.bindFriendly) U.bindFriendly();
  document.querySelectorAll('[data-ag]').forEach(function (b) {
    b.onclick = function () {
      var k = b.dataset.ag, msg = '';
      if (k === 'jug') msg = G.meetPlayer(S.players[+$('#agp').value]);
      else if (k === 'dir') msg = G.meetBoard();
      else if (G.agendaUse(k)) msg = G.AGENDA[k].n + ': hecho.';
      U.vAgenda(); U.bindLinks($('#view'));
      if (msg) $('#agmsg').innerHTML = '<div class="note" style="margin-top:8px">' + G.esc(msg) + '</div>';
    };
  });
};
