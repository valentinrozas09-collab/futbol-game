/* Interfaz del día de partido: previa, charla, partido en vivo, entretiempo y final */
G.TALKS = {
  pre: [['Confío en ustedes', 'trust'], ['Salgan a ganar', 'win'], ['Sin presión, disfruten', 'relax'], ['Les exijo el máximo', 'demand']],
  half: [['Sigan así', 'keep'], ['No se relajen', 'focus'], ['Pueden dar más', 'more'], ['Esto es inaceptable', 'rage']]
};
/* Estado del plantel antes de hablar: racha (últimos 3 partidos), ánimo medio e importancia del partido */
G.talkState = function (fx, ids) {
  var S = G.S, rec = G.userRecent ? G.userRecent(3) : [], streak = 0;
  rec.forEach(function (r) { streak += r === 'G' ? 1 : r === 'P' ? -1 : 0; });
  var mor = ids.length ? ids.reduce(function (s, id) { return s + S.players[id].morale; }, 0) / ids.length : 65;
  var big = !!(fx && (fx.ko || fx.clasico || fx.stage === 'f' || fx.neutral));
  return { streak: streak, mor: mor, big: big, rec: rec };
};
G.talkStateTxt = function (st) {
  var a = [];
  a.push(st.streak >= 2 ? 'El equipo viene en racha (' + st.rec.join('') + '): ojo con relajarse' : st.streak <= -2 ? 'El equipo viene golpeado (' + st.rec.join('') + ')' : st.rec.length ? 'Últimos resultados: ' + st.rec.join('') : 'Primer partido');
  a.push(st.mor >= 72 ? 'ánimo alto' : st.mor < 50 ? 'ánimo bajo' : 'ánimo normal');
  if (st.big) a.push('partido importante: pesa la presión');
  return a.join(' · ') + '. Cada jugador reacciona distinto según su carácter.';
};
// cómo le cae una charla a un jugador: depende del contexto (ctx: 0 favorito/ganando, 1 parejo/empatando, 2 inferior/perdiendo),
// de la racha, de la importancia del partido y de su carácter (determinación, presión, profesionalismo, edad, ánimo)
G.talkReact = function (p, k, ctx, st, rt) {
  var det = (p.a.det - 11), pres = (p.hid.pres - 10), prof = (p.hid.prof - 11), young = p.age <= 22, low = p.morale < 45;
  switch (k) {
    case 'trust': return 1 + (ctx === 1 ? 1 : ctx === 2 ? 0.5 : 0) + (st.streak <= -2 ? 2 : 0) - (st.streak >= 2 && ctx === 0 ? 3 : 0) + (60 - p.morale) / 12 - pres / 8;
    case 'win': return 0.3 + (ctx === 0 ? 1.2 : ctx === 1 ? 0.6 : -1.5) + (st.streak >= 1 ? 0.8 : st.streak <= -2 ? -1 : 0) + det / 3 - (ctx === 2 && pres < -1 ? 2 : 0) + (st.big ? (pres >= 0 ? 1 : -1) : 0);
    case 'relax': return (ctx === 2 ? 2.5 : ctx === 1 ? 0.5 : -2.5) + (young ? 1.5 : 0) - pres / 4 - det / 4 - (st.big ? 1.5 : 0) - (st.streak >= 2 ? 1.5 : 0);
    case 'demand': return -1.2 + (st.streak <= -1 ? 3 : 0) + (ctx === 0 ? 1.5 : 0) + det / 2.5 + prof / 4 - (low ? 3 : 0) - (young ? 1.5 : 0) - (st.streak >= 2 ? 2 : 0);
    case 'keep': return (ctx === 0 ? 3.5 : ctx === 1 ? 0.5 : -3) + (rt >= 7 ? 1.5 : rt < 6 ? -1 : 0) - (ctx === 0 && st.lead === 1 ? 1.5 : 0);
    case 'focus': return (ctx === 0 ? 2 + (st.lead >= 2 ? 1 : 0) : ctx === 1 ? 2 : 0.5) + prof / 5 - (rt >= 7.5 ? 0.5 : 0);
    case 'more': return (ctx === 0 ? -1 : ctx === 1 ? 2.5 : 2.5) + det / 4 + (rt < 6 ? 1.5 : rt >= 7 ? -2 : 0);
    case 'rage': return (ctx === 2 ? 3 + (st.lead <= -2 ? 1 : 0) : ctx === 1 ? -0.5 : -5) + det / 2.5 - (pres < -2 ? 2 : 0) - (low ? 2 : 0) + (rt < 6 ? 1 : rt >= 7 ? -2.5 : 0);
  }
  return 0;
};
U.applyTalk = function (ids, opt, ctx, out, info) {
  var S = G.S, mot = G.sv(S.clubs[S.user], 'AT', 'mot'), good = 0, bad = 0, sum = 0, k = opt[1];
  var st = info && info.st || G.talkState(info && info.fx, ids);
  if (info && info.lead != null) st.lead = info.lead;
  // repetir siempre la misma charla le quita fuerza: el plantel ya se la sabe
  var hist = S.talkHist = S.talkHist || [], rep = hist.slice(-3).filter(function (x) { return x === k; }).length;
  hist.push(k); if (hist.length > 6) hist.shift();
  ids.forEach(function (id) {
    var p = S.players[id], rt = info && info.rt ? info.rt[id] : null;
    var base = G.talkReact(p, k, ctx, st, rt == null ? 6.5 : rt);
    if (base > 0) base *= Math.pow(0.6, rep);
    var eff = base * (base > 0 ? 0.6 + mot / 25 : 1.4 - mot / 25); // un asistente motivador amplifica lo bueno y amortigua lo malo
    var d = eff + G.gauss() * 1.5;
    p.morale = G.clamp(p.morale + d * 1.6, 5, 100);
    if (out) out[id] = d;
    sum += G.clamp(d, -9, 9);
    if (d > 1.5) good++; else if (d < -1.5) bad++;
  });
  var pct = ids.length ? sum / ids.length * 0.65 : 0;
  var txt = good > bad * 2 ? 'El vestuario reaccionó muy bien: se los ve enchufados.' : bad > good ? 'La charla no cayó bien: varios se muestran nerviosos.' : 'Reacción dividida: a algunos les llegó y a otros no.';
  if (rep) txt += ' Ya la habían escuchado hace poco, y se nota.';
  return txt + ' <span class="mute">(' + good + ' reaccionaron bien, ' + bad + ' mal · rendimiento en este partido: ' + (pct >= 0 ? '+' : '') + pct.toFixed(1).replace('.', ',') + '%.)</span>';
};
/* Qué planteo conviene ante el estilo que se espera del rival */
G.styleAdvice = function (ot, ctx) {
  var a = [];
  if (ot.pass === 0) a.push('salen jugando corto: una <b>presión alta</b> les puede robar cerca del arco');
  if (ot.press === 2) a.push('presionan arriba: con <b>pase directo</b> la salteamos y quedan espacios a su espalda');
  else if (ot.line === 2) a.push('juegan con la línea alta: delanteros rápidos y <b>pase directo</b> los pueden lastimar');
  if (ot.counter) a.push('esperan para contragolpear: no te abras, <b>pase corto</b> paciente y línea media');
  else if (G.openness(ot) > 0.6) a.push('se van a abrir: un <b>contragolpe</b> les puede hacer mucho daño');
  if (ot.line === 0) a.push('se meten atrás: <b>amplitud</b> y centros, o tenencia con pase corto; el pelotazo no les hace nada');
  if (ot.width === 0) a.push('defienden cerrados por el medio: atacá por los <b>costados</b>');
  var txt = a.length ? 'Contra su planteo: ' + a.slice(0, 2).join('; ') + '.' : 'No tienen un punto flojo claro en el planteo: pesa más la calidad.';
  if (ctx === 2) txt += ' Como somos inferiores, una mentalidad más defensiva baja la cantidad de llegadas de los dos y nos acerca al empate.';
  else if (ctx === 0) txt += ' Como somos favoritos, una mentalidad más ofensiva genera más llegadas: la diferencia de calidad pesa más cuantas más jugadas haya.';
  return txt;
};
U.preMatch = function (fx) {
  var S = G.S, c = U.uc(), home = fx.h === S.user, opp = S.clubs[home ? fx.a : fx.h];
  var issues = G.validateLineup(c);
  G.autoLineup(opp);
  var ms = G.clubStrength(c), os = G.clubStrength(opp), diff = ms - os + (home ? 1.5 : -1.5);
  var ctx = diff > 2.5 ? 0 : diff < -2.5 ? 2 : 1;
  var keys = opp.xi.map(function (s) { return S.players[s.id]; }).sort(function (a, b) { return G.ovr(b) - G.ovr(a); }).slice(0, 3);
  var oppPos = opp.div === c.div && G.isLeague(fx.comp) ? G.posLabel(opp.id) : G.leagueShort(opp);
  var tired = c.xi.map(function (s) { return S.players[s.id]; }).filter(function (p) { return p.cond < 78; });
  var ot = G.aiTactic(opp, c, !home);
  var advice = ctx === 0 ? 'Somos favoritos.' : ctx === 2 ? 'Son superiores en el papel.' : 'Partido parejo.';
  var jud = G.sv(c, 'AT', 'jud') + (G.anaQ ? G.anaQ(c) : 0), studied = G.agendaDone && G.agendaDone('rival', fx); // el analista suma a la lectura del asistente
  if (studied) jud = Math.max(jud, 16); // el DT analizó al rival en la agenda
  if (jud >= 12) {
    advice += ' Esperamos que jueguen con presión ' + G.TACT_OPTS.press.o[ot.press].toLowerCase() + ', línea ' + G.TACT_OPTS.line.o[ot.line].toLowerCase() + ' y pase ' + G.TACT_OPTS.pass.o[ot.pass].toLowerCase() + '.';
    var wk = opp.xi.map(function (s) { return S.players[s.id]; }).filter(function (p) { return G.LINE[p.pos] === 'D'; }).sort(function (a, b) { return a.a.pac - b.a.pac; })[0];
    advice += ' ' + G.styleAdvice(ot, ctx);
    if (wk && jud >= 15) advice += ' Su punto débil: ' + G.esc(G.pname(wk)) + ' es lento (velocidad ' + Math.round(wk.a.pac) + '/20).';
  } else {
    advice += ctx === 2 ? ' Cerrarse atrás suele achicar la diferencia.' : ctx === 0 ? ' Salir a buscarlo suele hacer valer la diferencia.' : ' Los detalles van a pesar.';
    if (jud < 8) advice += ' (Informe superficial: un asistente con mejor lectura de juego, o analizar al rival desde la Agenda, daría más detalles de su planteo.)';
  }
  advice += studied ? ' (Analizaste al rival en la agenda: informe completo y una pequeña ventaja.)' : ' Podés estudiarlo a fondo desde la Agenda del DT.';
  if (keys[0] && keys[0].a.pac >= 15) advice += ' Ojo con la velocidad de ' + G.esc(G.pname(keys[0])) + ': una línea alta puede sufrir.';
  if (G.studyPreNote) advice += G.studyPreNote(opp, ot, c);
  var html = '<div class="mdh">' + U.crest(S.clubs[fx.h], 46) + '<div style="flex:1;text-align:center"><div class="small">' + G.compName(fx.comp) + ' · ' + G.roundName(fx) + '</div><h2 style="margin:0">' + G.esc(S.clubs[fx.h].n) + ' vs ' + G.esc(S.clubs[fx.a].n) + '</h2></div>' + U.crest(S.clubs[fx.a], 46) + '<button class="x">✕</button></div><div class="mdb">';
  html += '<div class="grid2e"><div class="box"><h3>Informe del asistente</h3>' + (G.fansOf && !fx.neutral ? '<p class="small" style="margin-top:0">' + (fx.h === S.user ? 'Tu hinchada' : 'Jugamos de visitante; tu hinchada') + ': <b>' + G.fansMood(G.fansOf(S.clubs[S.user])) + '</b>' + (fx.h === S.user ? (G.fansOf(S.clubs[S.user]) >= 70 ? ' (empuja: suma de local)' : G.fansOf(S.clubs[S.user]) < 30 ? ' (impaciente: resta de local)' : '') : '') + (G.isDerby(fx) ? ' · <b>Es clásico</b>' : '') + '</p>' : '') + (G.ascNote ? G.ascNote(fx) : '') + '<p class="small">Rival: <b>' + G.esc(opp.n) + '</b> (' + (U.hasForm(opp.id) ? (oppPos === '–' ? '' : oppPos + ', ') + 'forma ' + U.formHtml(opp.id) : (oppPos === '–' ? '' : oppPos + ', ') + 'sin partidos') + ') juega con <b>' + opp.tactic.form + '</b>' + (jud >= 12 ? ', estilo <b>' + G.esc(G.clubStyle(opp).toLowerCase()) + '</b>, mentalidad ' + G.TACT_OPTS.ment.o[ot.ment].toLowerCase() : '') + '.</p><p class="small">Fuerza estimada: nosotros <b>' + ms.toFixed(1) + '</b> · ellos <b>' + os.toFixed(1) + '</b>.</p><p class="small">Jugadores a vigilar: ' + keys.map(function (p) { return '<a data-p="' + p.id + '">' + G.esc(G.pname(p)) + '</a> (' + p.pos + ')'; }).join(', ') + '.</p><p class="small"><b>Consejo:</b> ' + advice + '</p>' + (tired.length ? '<p class="small" style="color:var(--red)">Llegan cansados: ' + tired.map(function (p) { return G.esc(G.pname(p)) + ' ' + Math.round(p.cond) + '%'; }).join(', ') + '.</p>' : '') + (issues.length ? '<div class="note err small">' + issues.map(G.esc).join('<br>') + '</div>' : '') + '</div>';
  var tst = G.talkState(fx, c.xi.map(function (s) { return s.id; }));
  html += '<div class="box"><h3>Charla previa</h3><p class="small mute" style="margin-top:0">' + G.talkStateTxt(tst) + '</p><div class="row">' + G.TALKS.pre.map(function (t, i) { return '<button data-tk="' + i + '">' + t[0] + '</button>'; }).join('') + '</div><div id="tkr"></div><h3 style="margin-top:14px">Tu once (' + c.tactic.form + ')</h3><p class="small">' + c.xi.map(function (s) { return G.esc(G.S.players[s.id].ln); }).join(', ') + '</p><button id="tt">Ir a Táctica</button></div></div>';
  if (U.atRecHtml) html += U.atRecHtml(c);
  if (U.reportHtml) html += U.reportHtml(fx, c, opp, ot);
  html += U.planHtml(fx, c, opp, jud);
  html += '<div class="row mact" style="margin-top:14px;justify-content:flex-end"><button id="quick">Resultado rápido</button><button class="pri" id="live">Jugar en vivo</button></div></div>';
  U.modal(html);
  U.planBind(fx, c);
  if (U.reportBind) U.reportBind(fx);
  if (U.atRecBind) U.atRecBind(c, function () { U.close(); U.preMatch(fx); });
  var talked = false;
  document.querySelectorAll('[data-tk]').forEach(function (b) { b.onclick = function () { if (talked) return; talked = true; $('#tkr').innerHTML = '<div class="note">' + U.applyTalk(c.xi.map(function (s) { return s.id; }).concat(c.bench || []), G.TALKS.pre[+b.dataset.tk], ctx, (S.talk = { k: G.fxKey(fx), d: {} }).d, { fx: fx, st: tst }) + '</div>'; document.querySelectorAll('[data-tk]').forEach(function (x) { x.disabled = true; }); }; });
  $('#tt').onclick = function () { U.close(); U.go('tactica'); };
  $('#quick').onclick = function () { U.close(); var m = G.makeMatch(fx, false).runAll(); G.applyResult(fx, m); U.afterMatch(fx, m); };
  $('#live').onclick = function () { U.close(); U.live(fx); };
};

U.live = function (fx) {
  var S = G.S, m = G.makeMatch(fx, true), ui = m.sides[0].user ? 0 : 1, speed = 450, timer = null, shown = 0, paused = false, selOut = null, htDone = false;
  U.curMatch = m;
  var H = S.clubs[fx.h], A = S.clubs[fx.a], amb = new G.Amb(H, A, ui);
  $('#tabsw').style.display = 'none'; $('#top').style.display = 'none'; document.body.classList.add('inlive');
  $('#view').innerHTML = '<div class="mhead"><div class="t">' + U.crest(H, 40) + '<span>' + G.esc(H.n) + '</span></div><div><div class="sc" id="sc">0 - 0</div><div class="mn" id="mn">0\'</div><div class="small" id="agg"></div></div><div class="t r"><span>' + G.esc(A.n) + '</span>' + U.crest(A, 40) + '</div></div>' +
    '<div class="row" style="margin-top:10px"><button id="pp">Pausa</button><button data-sp="900" title="Velocidad 1x">1x</button><button data-sp="450" class="grn" title="Velocidad 2x">2x</button><button data-sp="200" title="Velocidad 4x">4x</button><button data-sp="90" title="Velocidad 8x">8x</button><button data-sp="0">Ir al final</button><button id="cam" aria-pressed="false" title="Cámara cercana: sigue la pelota">Cámara</button><button id="nms" aria-pressed="false">Nombres</button><button id="shp" class="grn" aria-pressed="true" title="Líneas defensivas y presión">Líneas</button><button id="amb" aria-pressed="' + amb.on + '"' + (amb.on ? ' class="grn"' : '') + ' title="Sonido de la hinchada">Hinchada</button><span class="sp"></span><span class="small mute hide-s">' + G.compName(fx.comp) + ' · ' + G.roundName(fx) + '</span></div>' +
    '<div class="mgrid" id="mgrid" data-pt="feed"><div class="box"><h3>Relato</h3><div class="feed" id="feed"></div></div><div><div class="pitch pcanvas" id="mp"></div><div class="mcap" id="cap" aria-live="off"></div><div id="dec"></div><div class="row small" style="margin-top:6px"><b id="domt">Partido parejo</b><span class="sp"></span><span class="mute">' + G.esc(H.ab) + ' ◂ dominio ▸ ' + G.esc(A.ab) + '</span></div><div class="momentum" title="Dominio"><i id="momb"></i></div><div class="ltabs" role="tablist"><button data-pt="feed" class="on">Relato</button><button data-pt="mst">Estadísticas</button><button data-pt="team">Tu equipo</button></div><table class="mst" id="mst"></table></div>' +
    '<div class="box"><h3>Tu equipo</h3><div class="row small" style="margin-bottom:6px">Mentalidad</div><div class="row" id="ment"></div><div class="row" style="margin-top:8px"><label class="small">Presión <select id="lpress">' + G.TACT_OPTS.press.o.map(function (x, i) { return '<option value="' + i + '">' + x + '</option>'; }).join('') + '</select></label><label class="small">Ritmo <select id="ltempo">' + G.TACT_OPTS.tempo.o.map(function (x, i) { return '<option value="' + i + '">' + x + '</option>'; }).join('') + '</select></label></div><div class="row" style="margin-top:6px"><label class="small">Sin pelota <select id="lform">' + U.formOptions(m.sides[ui].tac.form) + '</select></label><label class="small">Con pelota <select id="lformo">' + U.offOptions(m.sides[ui].tac.formOff) + '</select></label><label class="small">Pase <select id="lpass">' + G.TACT_OPTS.pass.o.map(function (x, i) { return '<option value="' + i + '">' + x + '</option>'; }).join('') + '</select></label><label class="small">Línea <select id="lline">' + G.TACT_OPTS.line.o.map(function (x, i) { return '<option value="' + i + '">' + x + '</option>'; }).join('') + '</select></label><label class="small">Amplitud <select id="lwidth">' + G.TACT_OPTS.width.o.map(function (x, i) { return '<option value="' + i + '">' + x + '</option>'; }).join('') + '</select></label><label class="small">Contra <select id="lcounter">' + G.TACT_OPTS.counter.o.map(function (x, i) { return '<option value="' + i + '">' + x + '</option>'; }).join('') + '</select></label></div><label class="small" style="display:block;margin-top:6px">Atacar a <select id="ltgt"></select></label><p class="small mute" id="tgtx" style="margin:2px 0 0"></p><h3 style="margin-top:12px">Cambios <span class="small mute" id="subc"></span></h3><label class="small" style="display:block;margin-bottom:6px">Los cambios los hace <select id="autos"><option value="0">vos</option><option value="1">tu asistente</option></select></label><p class="small mute" style="margin-top:0">Tocá un jugador en cancha y después un suplente para cambiarlo, u otro jugador en cancha para intercambiar sus posiciones. El botón de cada jugador cambia su indicación: <b>Atrás</b> (no subas), <b>Arriba</b> (sumate al ataque) o <b>Encará</b>.</p><div id="subs"></div></div></div>';
  var side = m.sides[ui], pv = new G.PitchView($('#mp'), m, H, A), decN = 0, dec = null;
  if (S.deleg && S.deleg.cambios) { side.autoSubs = true; $('#autos').value = '1'; } // cambios delegados al asistente
  U.curPitch = pv;
  $('#autos').onchange = function () { side.autoSubs = this.value === '1'; };
  $('#cam').onclick = function () { var on = pv.cam.mode !== 'close'; pv.cam.mode = on ? 'close' : 'full'; this.setAttribute('aria-pressed', on); this.classList.toggle('grn', on); };
  // decisiones durante el partido: a lo sumo dos, según cómo viene el partido
  var DEC = [
    { k: 'abajo', when: function () { return m.min >= 62 && m.score[ui] < m.score[1 - ui]; }, q: 'Vamos abajo en el marcador. ¿Qué le pedís al equipo?', o: [['Todos arriba', function () { side.tac.ment = Math.max(side.tac.ment, 3); side.tac.tempo = 2; }, 'Mentalidad ofensiva y ritmo alto.'], ['Paciencia, sin desesperarse', function () { side.on.forEach(function (s) { var p = G.S.players[s.id]; p.morale = Math.min(100, p.morale + 1); }); }, 'Mantienen el plan; los jugadores se calman.']] },
    { k: 'arriba', when: function () { return m.min >= 74 && m.score[ui] - m.score[1 - ui] === 1; }, q: 'Ganamos por uno y queda poco. ¿Cómo lo cerramos?', o: [['Cuidar el resultado', function () { side.tac.ment = Math.min(side.tac.ment, 1); side.tac.tempo = 0; }, 'Mentalidad defensiva y ritmo lento.'], ['Ir por el segundo', function () { side.tac.ment = Math.max(side.tac.ment, 3); }, 'Mentalidad ofensiva.']] },
    { k: 'domina', when: function () { var fl = (m.flow || 0) * (ui === 0 ? 1 : -1); return m.min >= 15 && m.min <= 80 && fl < -0.5; }, q: 'El rival nos tiene dominados. ¿Qué ajustás?', o: [['Presionar más arriba', function () { side.tac.press = Math.min(2, side.tac.press + 1); }, 'Más presión (más desgaste).'], ['Bajar las líneas', function () { side.tac.ment = Math.max(0, side.tac.ment - 1); }, 'Un escalón menos de mentalidad.']] }
  ];
  var checkDec = function () {
    if (dec) { if (m.min >= dec.until) { dec = null; $('#dec').innerHTML = ''; } return; }
    if (decN >= 2 || m.done) return;
    for (var i = 0; i < DEC.length; i++) {
      var d = DEC[i]; if (d.used || !d.when()) continue;
      d.used = true; decN++; dec = { d: d, until: m.min + 6 };
      $('#dec').innerHTML = '<div class="mdec"><b>' + d.q + '</b><div class="row" style="margin-top:6px">' + d.o.map(function (o, j) { return '<button class="small" data-dec="' + j + '">' + o[0] + '</button>'; }).join('') + '</div></div>';
      document.querySelectorAll('[data-dec]').forEach(function (b) { b.onclick = function () { var o = d.o[+b.dataset.dec]; o[1](); dec = null; $('#dec').innerHTML = ''; drawCtl(); U.toast(o[0] + ': ' + o[2]); }; });
      return;
    }
  };
  // Teléfono: relato, estadísticas y tu equipo se muestran de a uno, con pestañas bajo la cancha.
  var ptab = function (k) { $('#mgrid').dataset.pt = k; document.querySelectorAll('.ltabs [data-pt]').forEach(function (b) { b.classList.toggle('on', b.dataset.pt === k); b.setAttribute('aria-selected', b.dataset.pt === k); }); };
  document.querySelectorAll('.ltabs [data-pt]').forEach(function (b) { b.onclick = function () { ptab(b.dataset.pt); }; });
  var drawCtl = function () {
    $('#ment').innerHTML = G.TACT_OPTS.ment.o.map(function (x, i) { return '<button class="small ' + (side.tac.ment === i ? 'grn' : '') + '" data-m="' + i + '" style="min-height:34px;padding:4px 8px">' + x.replace('Muy ', '+ ') + '</button>'; }).join('');
    $('#lpress').value = side.tac.press; $('#ltempo').value = side.tac.tempo;
    ['pass', 'line', 'width', 'counter'].forEach(function (k) { var el = $('#l' + k); if (document.activeElement !== el) el.value = side.tac[k]; });
    if (document.activeElement !== $('#lform')) $('#lform').value = side.tac.form;
    if (document.activeElement !== $('#lformo')) $('#lformo').value = G.hasDual(side.tac) ? side.tac.formOff : '';
    // atacar a: defensores rivales en cancha (se rehace solo si cambian)
    var op = m.sides[1 - ui], defs = op.on.filter(function (s) { return G.LINE[s.pos] === 'D'; }), sig = defs.map(function (s) { return s.id; }).join(',');
    if ($('#ltgt').dataset.sig !== sig) {
      $('#ltgt').dataset.sig = sig;
      $('#ltgt').innerHTML = '<option value="">Nadie en especial</option>' + defs.map(function (s) { var p = S.players[s.id]; return '<option value="' + s.id + '">' + s.pos + ' ' + G.esc(G.pname(p)) + ' · marca ' + Math.round(G.defQ(p)) + '</option>'; }).join('');
      if (side.tgt != null && !defs.some(function (s) { return s.id === side.tgt; })) side.tgt = null;
      $('#ltgt').value = side.tgt == null ? '' : side.tgt;
    }
    var tf = m.tgtF(side);
    $('#tgtx').textContent = side.tgt == null ? '' : tf > 1.03 ? 'Es el más flojo de su defensa: atacarlo da resultado.' : tf < 0.97 ? 'Es de los mejores de su defensa: por ahí cuesta más.' : 'Está en el promedio de su defensa.';
    $('#subc').textContent = '(' + side.subs + '/5)';
    $('#subs').innerHTML = '<table class="small"><tbody>' + side.on.map(function (s) { var p = S.players[s.id]; return '<tr class="cl ' + (selOut === s ? 'me' : '') + '" data-out="' + side.on.indexOf(s) + '"><td>' + U.pos(s.pos) + '</td><td class="nm">' + G.esc(G.pname(p)) + (s.yc ? ' <span class="tag y">A</span>' : '') + (s.inj ? ' <span class="tag r">Lesionado</span>' : '') + '</td><td>' + (s.pos === 'POR' ? '' : '<button class="small ins' + (s.ins ? ' grn' : '') + '" data-ins="' + side.on.indexOf(s) + '" title="Indicación: ' + G.INS[s.ins || ''] + '" aria-label="Indicación de ' + G.esc(G.pname(p)) + ': ' + G.INS[s.ins || ''] + '">' + G.INS_S[s.ins || ''] + '</button>') + '</td><td style="width:60px">' + U.bar(s.cond) + '</td><td class="num"><b>' + s.rt.toFixed(1) + '</b></td></tr>'; }).join('') + '<tr><td colspan="5" class="mute">Suplentes</td></tr>' + side.bench.map(function (id) { var p = S.players[id]; return '<tr class="cl" data-in="' + id + '"><td>' + U.pos(p.pos) + '</td><td class="nm">' + G.esc(G.pname(p)) + '</td><td colspan="3" class="num">' + (selOut ? U.ovr(p, selOut.pos) : U.ovr(p)) + '</td></tr>'; }).join('') + '</tbody></table>';
    document.querySelectorAll('[data-m]').forEach(function (b) { b.onclick = function () { side.tac.ment = +b.dataset.m; drawCtl(); }; });
    document.querySelectorAll('[data-out]').forEach(function (r) { r.onclick = function () {
      var s = side.on[+r.dataset.out];
      if (selOut && selOut !== s && side.on.indexOf(selOut) >= 0 && selOut.pos !== 'POR' && s.pos !== 'POR' && !m.done) { m.swapPos(side, selOut, s); selOut = null; drawCtl(); drawFeed(); return; }
      selOut = selOut === s ? null : s; drawCtl();
    }; });
    document.querySelectorAll('[data-ins]').forEach(function (b) { b.onclick = function (e) {
      e.stopPropagation(); var s = side.on[+b.dataset.ins], ks = Object.keys(G.INS);
      s.ins = ks[(ks.indexOf(s.ins || '') + 1) % ks.length] || undefined; if (!s.ins) delete s.ins;
      drawCtl();
    }; });
    document.querySelectorAll('[data-in]').forEach(function (r) {
      r.onclick = function () {
        if (!selOut) return U.toast('Primero elegí a quién sacar.');
        if (side.subs >= 5) return U.toast('Ya hiciste los cinco cambios.');
        if (m.done) return;
        m.sub(side, selOut, +r.dataset.in, selOut.pos); selOut = null; drawCtl(); drawFeed(); drawPitch();
        if (paused && !m.needSub && m.resumeAfterSub) { m.resumeAfterSub = false; setPause(false); }
      };
    });
  };
  $('#lpress').onchange = function () { side.tac.press = +this.value; };
  $('#ltempo').onchange = function () { side.tac.tempo = +this.value; };
  ['pass', 'line', 'width', 'counter'].forEach(function (k) { $('#l' + k).onchange = function () { side.tac[k] = +this.value; this.blur(); }; });
  $('#lform').onchange = function () { m.changeForm(side, this.value); this.blur(); drawCtl(); drawFeed(); };
  $('#lformo').onchange = function () { m.changeOff(side, this.value); this.blur(); drawCtl(); drawFeed(); };
  $('#ltgt').onchange = function () { side.tgt = this.value === '' ? null : +this.value; if (side.tgt != null) m.log(m.min, ui, 'info', 'Indicación: atacar por el sector de ' + G.esc(G.pname(S.players[side.tgt])) + '.'); this.blur(); drawCtl(); drawFeed(); };
  var drawFeed = function () {
    var f = $('#feed'), out = '';
    for (var i = m.ev.length - 1; i >= 0; i--) { var e = m.ev[i]; out += '<p class="' + e.t + '"><span class="m">' + (e.m ? e.m + '\'' : '') + '</span>' + e.x + '</p>'; }
    f.innerHTML = out;
    $('#sc').textContent = m.score[0] + ' - ' + m.score[1];
    if (m.opt.agg) $('#agg').textContent = 'Global ' + m.tot()[0] + '-' + m.tot()[1];
    $('#mn').textContent = m.done ? 'Final' : m.min + '\'';
    var st = m.st, tot = st[0].pos + st[1].pos, pc = tot ? Math.round(st[0].pos / tot * 100) : 50;
    var row = function (n, a, b) { return '<tr><td class="num">' + a + '</td><td style="text-align:center" class="small mute">' + n + '</td><td>' + b + '</td></tr>'; };
    $('#mst').innerHTML = '<tr class="mst-h"><td class="num">' + G.esc(H.ab) + ' ' + U.crest(H, 18) + '</td><td></td><td>' + U.crest(A, 18) + ' ' + G.esc(A.ab) + '</td></tr>' + row('Posesión', pc + '%', (100 - pc) + '%') + row('Remates', st[0].sh, st[1].sh) + row('Al arco', st[0].sot, st[1].sot) + row('xG', st[0].xg.toFixed(2), st[1].xg.toFixed(2)) + row('Córners', st[0].cor, st[1].cor) + row('Faltas', st[0].fl, st[1].fl) + row('Amarillas', st[0].yc, st[1].yc);
    var fl = m.flow || 0; var mb = $('#momb'); mb.style.left = fl >= 0 ? '50%' : (50 + fl * 50) + '%'; mb.style.width = Math.abs(fl) * 50 + '%';
  };
  var drawPitch = function () {
    $('#cap').textContent = pv.cap || '';
    var fl = m.flow || 0;
    $('#domt').textContent = fl > 0.25 ? 'Domina ' + H.n : fl < -0.25 ? 'Domina ' + A.n : 'Partido parejo';
    var diff = Math.abs(m.score[0] - m.score[1]);
    $('#sc').classList.toggle('tense', !m.done && m.min >= 80 && diff <= 1);
  };
  var bindNames = function () { var nb = $('#nms'); if (nb) nb.onclick = function () { var on = $('#mp').classList.toggle('names'); pv.names = on; nb.setAttribute('aria-pressed', on); nb.classList.toggle('grn', on); };
    var sb = $('#shp'); if (sb) { if (pv.shape === false) { sb.classList.remove('grn'); sb.setAttribute('aria-pressed', false); } sb.onclick = function () { pv.shape = pv.shape === false; sb.setAttribute('aria-pressed', pv.shape); sb.classList.toggle('grn', pv.shape); }; } };
  var setPause = function (v) { paused = v; $('#pp').textContent = v ? 'Reanudar' : 'Pausa'; amb.pause(v); if (!v) tick(); else clearTimeout(timer); };
  var tick = function () {
    clearTimeout(timer);
    if (paused || m.done) return;
    if (pv.busy()) { timer = setTimeout(tick, 120); return; } // gol: cartel y repetición
    m.step();
    if (side.autoSubs && m.needSub) { m.autoReplace(side, m.needSub.slot); m.needSub = null; }
    pv.onStep(speed);
    amb.step(m);
    drawFeed(); drawPitch(); drawCtl(); checkDec();
    if (m.needSub) { setPause(true); m.resumeAfterSub = true; selOut = m.needSub.slot; drawCtl(); ptab('team'); U.toast('Tenés un jugador lesionado: hacé un cambio.'); return; }
    if (m.min === 45 && !htDone) { htDone = true; setPause(true); return U.halfTime(m, ui, function () { setPause(false); }); }
    if (m.done) return finish();
    timer = setTimeout(tick, speed);
  };
  var finish = function () {
    clearTimeout(timer);
    amb.stop(m.opt.live ? 4 : 0);
    G.applyResult(fx, m);
    $('#pp').outerHTML = '<button class="pri" id="fin">Ver resumen y salir</button>';
    $('#fin').onclick = function () { $('#tabsw').style.display = ''; $('#top').style.display = ''; document.body.classList.remove('inlive'); U.curMatch = null; pv.destroy(); U.curPitch = null; U.afterMatch(fx, m); };
  };
  $('#pp').onclick = function () { setPause(!paused); };
  $('#amb').onclick = function () { var on = amb.toggle(); this.setAttribute('aria-pressed', on); this.classList.toggle('grn', on); if (on && paused) amb.pause(true); };
  bindNames();
  document.querySelectorAll('[data-sp]').forEach(function (b) {
    b.onclick = function () {
      document.querySelectorAll('[data-sp]').forEach(function (x) { x.classList.remove('grn'); }); b.classList.add('grn');
      speed = +b.dataset.sp;
      if (speed === 0) {
        m.opt.live = false;
        while (!m.done) { m.step(); if (m.needSub) { m.autoReplace(side, m.needSub.slot); m.needSub = null; } if (m.min === 45 && !htDone) htDone = true; }
        pv.path = null; $('#dec').innerHTML = '';
        drawFeed(); drawPitch(); drawCtl(); finish();
      } else if (!paused) tick();
    };
  });
  drawCtl(); drawFeed(); drawPitch();
  timer = setTimeout(tick, 700);
};
U.halfTime = function (m, ui, done) {
  var diff = m.score[ui] - m.score[1 - ui], ctx = diff > 0 ? 0 : diff < 0 ? 2 : 1, side = m.sides[ui];
  var rts = {}, hi = 0, lo = 0; side.on.forEach(function (s) { rts[s.id] = s.rt; if (s.rt >= 7) hi++; else if (s.rt < 6) lo++; });
  var hint = (hi ? hi + ' jugando muy bien' : 'nadie destacado') + ' · ' + (lo ? lo + ' por debajo de lo esperado' : 'nadie flojo') + '. Retar a los que juegan bien o felicitar a los flojos cae mal.';
  U.modal('<div class="mdh"><div><h2 style="margin:0">Entretiempo: ' + m.score[0] + ' - ' + m.score[1] + '</h2><div class="small">Hablale al vestuario antes del segundo tiempo.</div></div></div><div class="mdb"><p class="small mute" style="margin-top:0">' + hint + '</p><div class="row">' + G.TALKS.half.map(function (t, i) { return '<button data-h="' + i + '">' + t[0] + '</button>'; }).join('') + '</div><div id="htr"></div><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="pri" id="h2">Empezar el segundo tiempo</button></div></div>', 'sm');
  var t = false, hd;
  document.querySelectorAll('[data-h]').forEach(function (b) { b.onclick = function () { if (t) return; t = true; $('#htr').innerHTML = '<div class="note">' + U.applyTalk(side.on.map(function (s) { return s.id; }).concat(side.bench), G.TALKS.half[+b.dataset.h], ctx, (hd = {}), { rt: rts, lead: diff }) + '</div>'; m.setTalk(ui, hd); document.querySelectorAll('[data-h]').forEach(function (x) { x.disabled = true; }); }; });
  $('#h2').onclick = function () { U.close(); done(); };
};
U.afterMatch = function (fx, m) {
  var S = G.S, ui = fx.h === S.user ? 0 : 1, gf = m.score[ui], ga = m.score[1 - ui];
  var res = m.winner === ui ? '¡Victoria!' : m.winner === -1 ? 'Empate' : 'Derrota';
  G.validateLineup(U.uc());
  U.save(true);
  U.render();
  U.report(fx);
  var h = document.querySelector('.mdh h2'); if (h) h.insertAdjacentHTML('beforebegin', '<div class="cond" style="font-size:22px">' + res + '</div>');
  // post-partido: análisis, qué entrenar y conferencia (no en amistosos)
  var mdb = document.querySelector('.mdb');
  if (mdb && U.postMatchHtml && fx.comp !== 'AMI') { var pm = U.postMatchHtml(fx, m); mdb.insertAdjacentHTML('afterbegin', pm.html); U.bindPostMatch(fx, pm.an); }
};

/* ---------- PLAN DE PARTIDO, PARTE MÉDICO Y PRENSA (previa) ---------- */
U.planHtml = function (fx, c, opp, jud) {
  var S = G.S, pl = G.planGet(fx);
  var keys = opp.xi.map(function (s) { return S.players[s.id]; }).filter(function (p) { return G.LINE[p.pos] === 'M' || G.LINE[p.pos] === 'A'; }).sort(function (a, b) { return G.ovr(b) - G.ovr(a); }).slice(0, 3);
  var zr = G.zoneRatio(opp.xi);
  var zHint = jud < 10 ? 'Tu asistente no tiene claro dónde son más débiles (lectura de juego ' + Math.round(jud) + '/20).' : Math.abs(zr - 1) < 0.05 ? 'Su defensa es pareja: no hay una zona claramente más débil.' : zr < 1 ? 'Sus laterales son más flojos que sus centrales: <b>atacar por las bandas</b> debería rendir.' : 'Sus centrales son más flojos que sus laterales: <b>atacar por el centro</b> debería rendir.';
  var h = '<h3 style="margin-top:18px">Plan de partido</h3><div class="grid2e"><div class="box">';
  h += '<label class="small"><b>Marca personal</b><br><select id="pmark" style="width:100%"><option value="">Sin marca personal</option>' + keys.map(function (p) { return '<option value="' + p.id + '"' + (pl.mark === p.id ? ' selected' : '') + '>' + G.esc(G.pname(p)) + ' (' + p.pos + ', MED ' + G.ovr(p) + ')</option>'; }).join('') + '</select></label>';
  h += '<p class="small mute" style="margin:4px 0 10px">Un mediocampista lo sigue a todos lados: el marcado rinde 15% menos, pero tu mediocampo pierde un 3% de juego.</p>';
  h += '<label class="small"><b>Atacar por</b><br><select id="pzone" style="width:100%"><option value="auto">Lo que salga (sin indicación)</option><option value="bandas"' + (pl.zone === 'bandas' ? ' selected' : '') + '>Las bandas (centros y desbordes)</option><option value="centro"' + (pl.zone === 'centro' ? ' selected' : '') + '>El centro (pases filtrados)</option></select></label>';
  h += '<p class="small" style="margin:4px 0 0">' + zHint + '</p><p class="small mute" style="margin:2px 0 0">Atacar por donde son fuertes también se paga: más cortes y menos llegadas.</p></div>';
  // prensa
  h += '<div class="box"><h3>Conferencia de prensa</h3><div id="press">';
  if (fx.comp === 'AMI') h += '<p class="small">En los amistosos no hay conferencia de prensa.</p>';
  else if (pl.press) h += '<p class="small"><i>' + G.esc(pl.press.q) + '</i></p><p class="small">Respondiste: ' + G.esc(pl.press.a) + '</p>';
  else if (G.agendaCan && G.agendaCan('prensa', fx)) h += '<p class="small">No te quedan horas en la agenda de esta semana para dar la conferencia (cuesta ' + G.AGENDA.prensa.h + ' h).</p>';
  else {
    var q = U.pressQ && U.pressQ.fx === fx.id ? U.pressQ.q : G.pressQuestion(fx); U.pressQ = { fx: fx.id, q: q };
    h += '<p class="small"><i>' + G.esc(q.text) + '</i></p>' + q.a.map(function (a, i) { return '<button class="small" data-pr="' + i + '" style="display:block;width:100%;text-align:left;margin:0 0 6px;min-height:0">' + G.esc(a[0]) + '</button>'; }).join('') + '<button class="small" data-pr="skip" style="min-height:0">No dar conferencia</button><p class="small mute" style="margin:6px 0 0">Responder usa ' + G.AGENDA.prensa.h + ' h de tu agenda (te quedan ' + G.agendaLeft() + ').</p>';
  }
  h += '</div></div></div>';
  // parte médico
  var xi = c.xi.map(function (s) { return S.players[s.id]; });
  var rows = xi.map(function (p) { return { p: p, r: G.injRisk(p, c), m60: G.condMinute(p, c), rel: G.relapseF(p) > 1 }; }).sort(function (a, b) { return b.r - a.r; });
  var md = G.sv(c, 'MD', 'fis');
  h += '<div class="box" style="margin-top:12px"><h3>Parte médico</h3><p class="small mute" style="margin-top:0">Riesgo estimado de lesión en 90 minutos con tu táctica actual' + (md < 9 ? ' (tu médico es de nivel bajo: la estimación es aproximada)' : '') + '. Podés programar que salga a un minuto fijo.</p><div class="scroll"><table class="small"><thead><tr><th>Jugador</th><th class="num">Físico</th><th class="num">Riesgo</th><th>Observación</th><th>Cambio planificado</th></tr></thead><tbody>' + rows.map(function (o) {
    var p = o.p, lv = o.r >= 0.03 ? 'var(--red)' : o.r >= 0.018 ? 'var(--card)' : 'var(--good)', lim = pl.limits[p.id] || '';
    var obs = [o.rel ? 'Volvió de una lesión hace ' + (S.day - p.retDay) + ' días' : '', o.m60 < 90 ? 'Se fatiga cerca del ' + o.m60 + '\'' : ''].filter(Boolean).join(' · ');
    return '<tr><td class="nm">' + U.pos(p.pos) + ' ' + G.esc(G.pname(p)) + '</td><td class="num">' + Math.round(p.cond) + '%</td><td class="num"><b style="color:' + lv + '">' + (o.r * 100).toFixed(1) + '%</b></td><td class="mute">' + (obs || '—') + '</td><td><select data-lim="' + p.id + '"><option value="">Juega lo que haga falta</option>' + [45, 60, 70, 80].map(function (mm) { return '<option value="' + mm + '"' + (+lim === mm ? ' selected' : '') + '>Sale al ' + mm + '\'</option>'; }).join('') + '</select></td></tr>';
  }).join('') + '</tbody></table></div></div>';
  return h;
};
U.planBind = function (fx, c) {
  var pl = G.planGet(fx);
  $('#pmark').onchange = function () { pl.mark = this.value ? +this.value : null; };
  $('#pzone').onchange = function () { pl.zone = this.value; };
  document.querySelectorAll('[data-lim]').forEach(function (s) { s.onchange = function () { if (s.value) pl.limits[s.dataset.lim] = +s.value; else delete pl.limits[s.dataset.lim]; }; });
  document.querySelectorAll('[data-pr]').forEach(function (b) {
    b.onclick = function () {
      var q = U.pressQ.q;
      if (b.dataset.pr === 'skip') { pl.press = { q: q.text, a: 'No diste conferencia.' }; $('#press').innerHTML = '<p class="small">No diste conferencia. Los periodistas se quejaron, pero no pasó a mayores.</p>'; return; }
      if (G.agendaUse) G.agendaUse('prensa', fx);
      var r = G.applyPress(fx, q, +b.dataset.pr);
      $('#press').innerHTML = '<p class="small"><i>' + G.esc(q.text) + '</i></p><p class="small">Respondiste: ' + G.esc(q.a[+b.dataset.pr][0]) + '</p><div class="note">' + G.esc(r) + '</div>';
    };
  });
};
