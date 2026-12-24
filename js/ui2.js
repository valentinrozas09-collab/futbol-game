/* Interfaz (2): táctica, entrenamiento, calendario, torneos, fichajes, finanzas, club, inicio y despido */

/* ---------- TÁCTICA ---------- */
G.refit = function (c, ids) {
  var form = G.formOf(c), pairs = [];
  var ps = ids.map(function (id) { return G.S.players[id]; }).filter(Boolean);
  form.forEach(function (sl, si) { ps.forEach(function (p) { var o = G.ovrAt(p, sl[0]); if ((sl[0] === 'POR') !== (p.pos === 'POR')) o *= 0.2; pairs.push([o, si, p.id]); }); });
  pairs.sort(function (a, b) { return b[0] - a[0]; });
  var uS = {}, uP = {}, xi = [];
  pairs.forEach(function (pr) { if (uS[pr[1]] || uP[pr[2]]) return; uS[pr[1]] = uP[pr[2]] = 1; var sl = form[pr[1]]; xi[pr[1]] = { id: pr[2], pos: sl[0], x: sl[1], y: sl[2] }; });
  for (var i = 0; i < form.length; i++) if (!xi[i]) { var sq = G.squadOf(c).filter(function (p) { return G.available(p) && !uP[p.id]; }).sort(function (a, b) { return G.ovrAt(b, form[i][0]) - G.ovrAt(a, form[i][0]); })[0]; if (sq) { uP[sq.id] = 1; xi[i] = { id: sq.id, pos: form[i][0], x: form[i][1], y: form[i][2] }; } }
  c.xi = xi.filter(Boolean); c.bench = (c.bench || []).filter(function (id) { return !uP[id]; });
};
U.capNote = function (c) {
  var p = G.clubCaptain(c); if (!p) return '';
  var l = p.a.ldr, on = (G.leadF(l, false) - 1) * 100, lose = (G.leadF(l, true) - 1) * 100, mood = (l - 10) * 0.8;
  var f = function (x) { return (x >= 0 ? '+' : '') + x.toFixed(1).replace('.', ','); };
  return '<p class="small mute" style="margin:8px 0 0">Capitán del club: <b>' + G.esc(G.pname(p)) + '</b> (liderazgo ' + Math.round(l) + '). En cancha: ' + f(on) + '% al rendimiento del equipo (' + f(lose) + '% cuando vamos perdiendo). Vestuario: ánimo de base ' + f(mood) + ' puntos' + (l >= 14 ? ' y media una vez por temporada con los descontentos' : '') + '. Si no juega, la cinta la lleva el de más liderazgo en cancha. Sacarle la cinta a un referente lo molesta.</p>';
};
U.vTactica = function () {
  var c = U.uc(), S = G.S;
  if (!c.xi || !c.xi.length) G.autoLineup(c);
  var t = c.tactic, fam = Math.round(c.fam[t.form] || 0);
  var sel = U.tSel, selPos = sel != null && c.xi[sel] ? c.xi[sel].pos : null;
  var dpl = G.dualPlan(c), dmap = {}; (dpl || []).forEach(function (r) { dmap[r.id] = r; });
  var slots = c.xi.map(function (s, i) {
    var p = S.players[s.id], dr = dmap[s.id], o = G.ovrAt(p, s.pos), bad = !G.available(p) || (p.fam[s.pos] || 1) < 10;
    return '<div class="slot ' + (sel === i ? 'sel ' : '') + (bad ? 'bad' : '') + '" data-i="' + i + '" style="left:' + s.x + '%;top:' + (100 - s.y) + '%"><div class="dot ' + G.ovrColor(o) + '" style="background:' + c.c1 + ';color:' + (U.light(c.c1) ? '#111' : '#fff') + '">' + o + '</div><div class="lb">' + G.esc(p.ln) + '</div><div class="ps">' + s.pos + (dr && dr.posA !== s.pos ? '→' + dr.posA + (dr.pen >= 0.05 ? ' ⚠' : '') : '') + (c.captain === p.id ? ' · C' : '') + '</div></div>';
  }).join('');
  var xiIds = c.xi.map(function (s) { return s.id; });
  var ps = G.squadOf(c).sort(function (a, b) { return selPos ? G.ovrAt(b, selPos) - G.ovrAt(a, selPos) : (xiIds.indexOf(b.id) >= 0) - (xiIds.indexOf(a.id) >= 0) || ((c.bench.indexOf(b.id) >= 0) - (c.bench.indexOf(a.id) >= 0)) || G.POS.indexOf(a.pos) - G.POS.indexOf(b.pos); });
  var list = '<table class="plist"><thead><tr><th>Estado</th><th>Pos</th><th>Jugador</th><th class="num">' + (selPos ? 'En ' + selPos : 'MED') + '</th><th>Físico</th></tr></thead><tbody>' + ps.map(function (p) {
    var st = xiIds.indexOf(p.id) >= 0 ? '<span class="tag g">Titular</span>' : c.bench.indexOf(p.id) >= 0 ? '<span class="tag">Suplente</span>' : '<span class="small mute">—</span>';
    return '<tr class="cl" data-pid="' + p.id + '"><td>' + st + '</td><td>' + U.pos(p.pos) + '</td><td class="nm">' + G.esc(G.pname(p)) + ' ' + U.status(p) + '</td><td class="num">' + (selPos ? U.ovr(p, selPos) : U.ovr(p)) + '</td><td>' + U.bar(p.cond) + '</td></tr>';
  }).join('') + '</tbody></table>';
  var sel2 = function (k) { var o = G.TACT_OPTS[k]; return '<label class="small">' + o.n + '<br><select data-t="' + k + '">' + o.o.map(function (x, i) { return '<option value="' + i + '" ' + (t[k] === i ? 'selected' : '') + '>' + x + '</option>'; }).join('') + '</select></label>'; };
  var xiP = c.xi.map(function (s) { return S.players[s.id]; });
  var who = function (k, lab) { return '<label class="small">' + lab + '<br><select data-r="' + k + '">' + (k === 'vice' ? '<option value="">Sin segundo capitán</option>' : '') + xiP.map(function (p) { return '<option value="' + p.id + '" ' + (c[k] === p.id ? 'selected' : '') + '>' + G.esc(G.pname(p)) + '</option>'; }).join('') + '</select></label>'; };
  $('#view').innerHTML = '<div class="row"><h2>Táctica</h2><span class="sp"></span><label class="small">Formación <select id="form">' + U.formOptions(t.form) + '</select></label><label class="small">Con pelota <select id="formo">' + U.offOptions(t.formOff) + '</select></label><button id="fnew" title="Armá tu propia formación ubicando a cada jugador en la cancha">Crear formación</button>' + (G.isCustomForm(t.form) ? '<button id="fedit">Editar formación</button>' : '') + '<button id="auto">Elegir equipo automáticamente</button><button id="subs" title="Arma un once con los que no son titulares, para darles descanso">Poner suplentes</button><label class="small advc" style="margin:0"><input type="checkbox" id="autoXI"' + (S.autoXI ? ' checked' : '') + '> El asistente arma la alineación en cada partido</label></div>' + (S.autoXI ? '<p class="small" style="margin:6px 0 0"><b>Alineación del asistente activada:</b> antes de cada partido elige el mejor once según el estado de cada jugador. Si querés retocarlo, hacelo el día del partido (desde la previa, con el botón de táctica): ese cambio se respeta.</p>' : '') +
    '<p class="small mute">Tocá una posición en la cancha y después un jugador de la lista para ubicarlo. Tocando dos posiciones se intercambian. Tocá un jugador sin posición elegida para sumarlo o sacarlo del banco (máx. 9).</p>' +
    '<div class="grid2e"><div><div class="pitch" id="pitch">' + U.pitchLines + slots + '</div><div class="row" style="margin-top:8px;justify-content:center"><span class="small">Familiaridad con el ' + G.esc(t.form) + '</span><span style="width:140px">' + U.bar(fam) + '</span><b>' + fam + '%</b></div>' + U.dualNote(c) + '</div>' +
    '<div><div class="box"><h3>Instrucciones de equipo</h3><div class="row" style="margin-bottom:8px">' + Object.keys(G.PRESETS).map(function (k) { return '<button class="small" data-pre="' + k + '" style="min-height:34px;padding:5px 10px">' + k + '</button>'; }).join('') + '</div><div class="row" style="align-items:flex-end">' + Object.keys(G.TACT_OPTS).map(sel2).join('') + '</div><p class="small mute" style="margin-bottom:0">Más presión y ritmo desgastan más. La línea alta sufre contra delanteros rápidos. Las bandas premian buenos centros y cabeceadores; el pase corto necesita técnica.</p></div>' +
    '<div class="box" style="margin-top:12px"><h3>Roles</h3><div class="row">' + who('captain', 'Capitán') + who('vice', 'Segundo capitán') + who('pk', 'Penales') + who('fkt', 'Tiros libres') + '</div>' + U.capNote(c) + '</div>' + (U.studyBox ? U.studyBox(c) : '') +
    '<div class="box scroll" style="margin-top:12px;max-height:520px;overflow:auto">' + list + '</div></div></div>';
  $('#form').onchange = function () { t.form = this.value; if (c.fam[t.form] == null) c.fam[t.form] = 20; G.refit(c, c.xi.map(function (s) { return s.id; })); U.tSel = null; U.vTactica(); };
  $('#auto').onclick = function () { G.autoLineup(c); U.tSel = null; U.vTactica(); };
  $('#formo').onchange = function () { t.formOff = this.value && this.value !== t.form ? this.value : null; if (t.formOff && c.fam[t.formOff] == null) c.fam[t.formOff] = 20; U.vTactica(); };
  $('#fnew').onclick = function () { U.formEditor(); };
  if ($('#fedit')) $('#fedit').onclick = function () { U.formEditor(t.form); };
  $('#subs').onclick = function () {
    G.altLineup(c); U.tSel = null;
    if (G.userMatchToday()) c.xiDay = S.day; // el día del partido el asistente respeta este once
    U.vTactica();
    U.toast(S.autoXI && !G.userMatchToday() ? 'Once alternativo armado. Ojo: con la alineación del asistente activada, antes del partido se vuelve a elegir el mejor once. Hacelo el día del partido o desactivala.' : 'Once alternativo armado: los titulares quedan en el banco.');
  };
  $('#autoXI').onchange = function () { S.autoXI = this.checked; if (S.autoXI) G.autoLineup(c); U.tSel = null; U.vTactica(); U.toast(S.autoXI ? 'El asistente va a elegir el mejor once antes de cada partido.' : 'Vuelve a jugar el once que armes vos.'); };
  var manual = function () { c.xi.forEach(function (s) { delete s.orig; }); }; // un cambio a mano manda sobre los titulares pendientes de volver
  document.querySelectorAll('[data-t]').forEach(function (s) { s.onchange = function () { t[s.dataset.t] = +s.value; }; });
  document.querySelectorAll('[data-r]').forEach(function (s) { s.onchange = function () { if (s.dataset.r === 'captain') G.setCaptain(c, +s.value); else c[s.dataset.r] = s.value === '' ? null : +s.value; U.vTactica(); }; });
  document.querySelectorAll('[data-pre]').forEach(function (b) { b.onclick = function () { Object.assign(t, G.PRESETS[b.dataset.pre]); U.vTactica(); }; });
  $('#pitch').onclick = function (e) {
    var sl = e.target.closest('.slot'); if (!sl) return;
    var i = +sl.dataset.i;
    if (U.tSel == null) U.tSel = i;
    else if (U.tSel === i) U.tSel = null;
    else { var a = c.xi[U.tSel], b = c.xi[i], tmp = a.id; a.id = b.id; b.id = tmp; U.tSel = null; manual(); }
    U.vTactica();
  };
  document.querySelectorAll('tr[data-pid]').forEach(function (tr) {
    tr.onclick = function () {
      var id = +tr.dataset.pid;
      if (U.tSel != null) {
        var slot = c.xi[U.tSel], old = slot.id, other = c.xi.filter(function (s) { return s.id === id; })[0];
        if (other) { other.id = old; } else { var bi = c.bench.indexOf(id); if (bi >= 0) c.bench[bi] = old; }
        slot.id = id; U.tSel = null; manual();
      } else if (xiIds.indexOf(id) < 0) {
        var k = c.bench.indexOf(id);
        if (k >= 0) c.bench.splice(k, 1); else if (c.bench.length < 9) c.bench.push(id); else U.toast('El banco ya tiene 9 suplentes.');
      } else return U.player(id);
      G.autoRoles(c); U.vTactica();
    };
  });
};

/* ---------- ENTRENAMIENTO ---------- */
G.FOCUS_TXT = {
  'Equilibrado': 'Reparte el trabajo entre todas las áreas.', 'Físico': 'Mejora velocidad, resistencia y fuerza. Más carga.', 'Técnico': 'Pase, control, regate y pegada.',
  'Táctico': 'Duplica la familiaridad con la formación y trabaja lo mental.', 'Ataque': 'Definición, desmarques y centros.', 'Defensa': 'Marca, quite, colocación y juego aéreo.', 'Descanso': 'Sin progreso, pero recupera moral y frescura.'
};
U.vEntreno = function () {
  var S = G.S, c = U.uc(), tr = c.train, ps = G.squadOf(c).sort(function (a, b) { return G.POS.indexOf(a.pos) - G.POS.indexOf(b.pos); });
  var indOpts = function (p) {
    var o = Object.keys(G.INDIV).filter(function (k) { return k !== 'P' || p.pos === 'POR'; }).map(function (k) { return '<option value="' + k + '" ' + (p.train === k ? 'selected' : '') + '>' + G.INDIV[k] + '</option>'; }).join('');
    if (p.pos !== 'POR') o += '<optgroup label="Reconvertir a">' + G.POS.filter(function (q) { return q !== 'POR' && (p.fam[q] || 0) < 20; }).map(function (q) { return '<option value="pos:' + q + '" ' + (p.train === 'pos:' + q ? 'selected' : '') + '>' + G.POS_NAME[q] + '</option>'; }).join('') + '</optgroup>';
    return o;
  };
  // dos semanas desde el lunes actual
  var wd = G.dateOf(S.day).wd, mon = S.day - ((wd + 6) % 7), days = [];
  for (var i = 0; i < 14; i++) days.push(mon + i);
  var oppOf = function (d) { var f = S.fixtures.filter(function (x) { return x.day === d && (x.h === c.id || x.a === c.id); })[0]; return f ? (f.h === c.id ? 'vs ' : 'en cancha de ') + G.esc(S.clubs[f.h === c.id ? f.a : f.h].n) : ''; };
  var week = function (from) {
    var nm = 0; for (var k = from; k < from + 7; k++) if (G.autoSession(c, days[k]) === 'PAR') nm++;
    return '<div class="small mute" style="margin:8px 0 4px">' + (from ? 'Semana próxima' : 'Esta semana') + ' · ' + (nm ? nm + (nm > 1 ? ' partidos' : ' partido') : 'sin partidos') + '</div><table class="plan"><tbody>' + days.slice(from, from + 7).map(function (d) {
      var auto = G.autoSession(c, d), cur = G.sessionOf(c, d), past = d < S.day, ov = c.planOv[d] && auto !== 'PAR';
      var cell = auto === 'PAR' ? '<b>Partido</b> <span class="small">' + oppOf(d) + '</span>' : past ? G.SESS[cur].n : '<select data-sday="' + d + '">' + G.SESS_ORDER.map(function (k) { return '<option value="' + k + '" ' + (cur === k ? 'selected' : '') + '>' + G.SESS[k].n + (k === auto ? ' (sugerida)' : '') + '</option>'; }).join('') + '</select>';
      return '<tr class="' + (d === S.day ? 'me' : '') + '" style="' + (past ? 'opacity:.55' : '') + '"><td style="white-space:nowrap">' + G.fmtDate(d, true).replace(/ \d{4}$/, '') + (ov ? '<br><span class="tag y">cambiada</span>' : '') + '</td><td>' + cell + '</td></tr>';
    }).join('') + '</tbody></table>';
  };
  var wk = c.wk || {}, rd = c.ready || {}, cnt = {};
  days.slice(0, 7).forEach(function (d) { var k = G.sessionOf(c, d); cnt[k] = (cnt[k] || 0) + 1; });
  var avail = ps.filter(function (p) { return !p.inj; }), avgLoad = avail.reduce(function (t, p) { return t + (p.load || 0); }, 0) / Math.max(1, avail.length);
  var over = avail.filter(function (p) { return (p.load || 0) > 7; });
  var loadCell = function (p) { var l = p.load || 0, col = l > 7 ? 'var(--red)' : l > 5 ? '#c98a00' : 'var(--good)'; return '<span style="color:' + col + ';font-weight:700">' + l.toFixed(1) + '</span>'; };
  $('#view').innerHTML = '<h2>Entrenamiento</h2><div class="grid2e"><div class="box"><h3>Planificación semanal</h3><p class="small" style="margin-top:0">El cuerpo técnico arma cada día según los partidos de la semana. Podés cambiar cualquier sesión; si querés volver al plan sugerido, usá el botón.</p>' + week(0) + week(7) +
    '<div class="row" style="margin-top:10px"><label class="small">Intensidad<br><select id="ti">' + G.INTS.map(function (k, i) { return '<option value="' + i + '" ' + (tr.int === i ? 'selected' : '') + '>' + k + '</option>'; }).join('') + '</select></label><span class="sp"></span><button id="preset">Volver al plan sugerido</button></div></div>' +
    '<div><div class="box"><h3>Efecto de esta semana</h3><ul class="small" style="margin:0;padding-left:18px">' +
    '<li>Sesiones: ' + G.SESS_ORDER.concat(['PAR']).filter(function (k) { return cnt[k]; }).map(function (k) { return G.SESS[k].s + ' ×' + cnt[k]; }).join(', ') + '.</li>' +
    '<li>Familiaridad con el ' + c.tactic.form + ': <b>' + Math.round(c.fam[c.tactic.form] || 0) + '%</b> (sube más con trabajo táctico, cada vez más despacio a medida que se acerca al máximo, y se pierde de a poco si no se trabaja o si cambiás mucho el once).</li>' +
    '<li>Preparación para el próximo partido: ataque ' + '★'.repeat(rd.A || 0) + '☆'.repeat(2 - (rd.A || 0)) + ' · defensa ' + '★'.repeat(rd.D || 0) + '☆'.repeat(2 - (rd.D || 0)) + ' · previa ' + '★'.repeat(rd.P || 0) + '☆'.repeat(2 - (rd.P || 0)) + '.</li>' +
    '<li>Carga promedio del plantel: <b>' + avgLoad.toFixed(1) + '</b>' + (over.length ? ' · <b style="color:var(--red)">Sobrecargados: ' + over.map(function (p) { return G.esc(G.pname(p)); }).join(', ') + '</b> (riesgo de lesión alto: metele recuperación)' : ' · sin sobrecargas') + '.</li></ul></div>' +
    '<div class="box" style="margin-top:12px"><h3>Trabajo grupal</h3><div class="row">' + Object.keys(G.GRP_LINES).map(function (l) { return '<label class="small">' + G.GRP_LINES[l] + '<br><select data-grp="' + l + '">' + Object.keys(G.GRP_OPTS).map(function (k) { return '<option value="' + k + '" ' + ((c.grp || {})[l] === k ? 'selected' : '') + '>' + G.GRP_OPTS[k] + '</option>'; }).join('') + '</select></label>'; }).join('') + '</div><p class="small mute">Cada línea puede reforzar un aspecto además del plan del día. El individual (abajo) se suma a ambos.</p></div>' +
    '<div class="box" style="margin-top:12px"><h3>Las sesiones</h3><ul class="small" style="margin:0;padding-left:18px">' + G.SESS_ORDER.map(function (k) { return '<li><b>' + G.SESS[k].n + ':</b> ' + G.SESS[k].txt + '</li>'; }).join('') + '<li>Con carga acumulada mayor a 7 el riesgo de lesión se dispara. La intensidad alta acelera el desarrollo pero suma carga.</li></ul></div></div></div>' +
    '<div class="scroll" style="margin-top:14px"><table><thead><tr><th>Pos</th><th>Jugador</th><th class="num">Edad</th><th class="num">MED</th><th class="num">Evolución</th><th class="num">Físico</th><th class="num">Carga</th><th>Entrenamiento individual</th></tr></thead><tbody>' + ps.map(function (p) {
      var d = G.ovr(p) - (p.o0 || G.ovr(p));
      return '<tr><td>' + U.pos(p.pos) + '</td><td class="nm"><a data-p="' + p.id + '">' + G.esc(G.fullname(p)) + '</a> ' + U.status(p) + '</td><td class="num">' + p.age + '</td><td class="num">' + U.ovr(p) + '</td><td class="num" style="color:' + (d > 0 ? 'var(--good)' : d < 0 ? 'var(--red)' : 'inherit') + '">' + (d > 0 ? '+' : '') + d + '</td><td class="num">' + Math.round(p.cond) + '%</td><td class="num">' + loadCell(p) + '</td><td><select data-ind="' + p.id + '">' + indOpts(p) + '</select></td></tr>';
    }).join('') + '</tbody></table></div>';
  $('#ti').onchange = function () { tr.int = +this.value; };
  $('#preset').onclick = function () { Object.keys(c.planOv).forEach(function (d) { if (+d >= S.day) delete c.planOv[d]; }); U.vEntreno(); U.bindLinks($('#view')); };
  document.querySelectorAll('[data-sday]').forEach(function (s) { s.onchange = function () { var d = +s.dataset.sday; if (s.value === G.autoSession(c, d)) delete c.planOv[d]; else c.planOv[d] = s.value; U.vEntreno(); U.bindLinks($('#view')); }; });
  document.querySelectorAll('[data-grp]').forEach(function (s) { s.onchange = function () { c.grp[s.dataset.grp] = s.value; }; });
  document.querySelectorAll('[data-ind]').forEach(function (s) { s.onchange = function () { G.S.players[+s.dataset.ind].train = s.value; }; });
};

/* ---------- CALENDARIO ---------- */
U.MESES_L = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
// color de la tapa del calendario: el color del club, o el segundo si el primero es muy claro
U.calColor = function (c) {
  var lum = function (h) { var n = parseInt(String(h).replace('#', ''), 16); if (isNaN(n)) return 1; return (0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255; };
  return lum(c.c1) < 0.62 ? c.c1 : lum(c.c2) < 0.62 ? c.c2 : 'var(--grass)';
};
U.compCls = function (f) { return G.isNat(f.comp) ? 'nat' : f.comp === 'CUP' ? 'cup' : G.isConm(f.comp) || f.comp === 'INT' ? 'int' : 'lg'; };
// resultado de un partido del usuario: G (ganó), E o P; en llaves cuenta quién avanzó
U.resOf = function (f) {
  var S = G.S, home = f.h === S.user, gf = home ? f.hg : f.ag, ga = home ? f.ag : f.hg;
  var w = f.winner != null && (f.pen || f.leg === 2 || (f.ko && gf === ga) || (f.adv != null && gf === ga)) ? (f.winner === S.user ? 'G' : 'P') : gf > ga ? 'G' : gf < ga ? 'P' : 'E';
  return { gf: gf, ga: ga, r: w };
};
U.vCal = function () {
  var S = G.S, c = U.uc(), Y = S.year, today = G.dateOf(S.day);
  if (U.calM == null || U.calY !== Y) { U.calY = Y; U.calM = today.y === Y ? today.m - 1 : 0; }
  var M = U.calM, mine = S.fixtures.filter(function (f) { return !f.cancel && (f.h === S.user || f.a === S.user); }).sort(function (a, b) { return a.day - b.day; });
  var byDay = {}; mine.forEach(function (f) { (byDay[f.day] = byDay[f.day] || []).push(f); });
  var first = G.dayNum(Y, M + 1, 1), last = G.dayNum(M === 11 ? Y + 1 : Y, M === 11 ? 1 : M + 2, 1) - 1;
  var lead = (G.dateOf(first).wd + 6) % 7, cells = '';
  for (var k = 0; k < lead; k++) cells += '<div class="cd out" aria-hidden="true"></div>';
  for (var d = first; d <= last; d++) {
    var o = G.dateOf(d), fx = byDay[d] || [], cls = 'cd' + (d < S.day ? ' past' : '') + (d === S.day ? ' today' : '') + (o.wd === 0 ? ' sun' : '');
    var badges = fx.map(function (f) {
      var home = f.h === S.user, opp = S.clubs[home ? f.a : f.h], tag = f.neutral ? 'NEUTRAL' : home ? 'LOCAL' : 'VISIT.', title = G.compName(f.comp) + ' · ' + G.roundName(f) + ' · ' + (home ? 'vs ' : 'en ') + opp.n;
      if (f.done) { var r = U.resOf(f); return '<button class="cb ' + U.compCls(f) + ' r' + r.r + '" data-fx="' + f.id + '" title="' + G.esc(title) + '">' + U.crest(opp, 24) + '<b>' + r.gf + '-' + r.ga + '</b></button>'; }
      return '<span class="cb ' + U.compCls(f) + '" title="' + G.esc(title) + '">' + U.crest(opp, 24) + '<small>' + tag + '</small></span>';
    }).join('');
    cells += '<div class="' + cls + '"><span class="dn">' + o.d + '</span>' + badges + (G.windowOpenOn(d) ? '<i class="mk" title="Mercado de pases abierto"></i>' : '') + '</div>';
  }
  var cal = '<div class="cal" style="--cc:' + U.calColor(c) + '"><div class="rings" aria-hidden="true">' + '<i></i>'.repeat(12) + '</div><div class="calh"><button class="calnav" data-cm="-1" ' + (M === 0 ? 'disabled' : '') + ' aria-label="Mes anterior">‹</button><div><div class="calm">' + U.MESES_L[M] + '</div><div class="caly">' + Y + '</div></div><button class="calnav" data-cm="1" ' + (M === 11 ? 'disabled' : '') + ' aria-label="Mes siguiente">›</button></div>' +
    '<div class="calw">' + ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'].map(function (w, i) { return '<span' + (i === 6 ? ' class="sun"' : '') + '>' + w + '</span>'; }).join('') + '</div><div class="calg">' + cells + '</div>' +
    '<div class="calleg"><span><i class="lg"></i>Liga</span><span><i class="cup"></i>Copa</span><span><i class="nat"></i>Supercopas y trofeos</span><span><i class="int"></i>Internacional</span><span><i class="mkl"></i>Mercado abierto</span>' + (today.y === Y && today.m - 1 !== M ? '<a data-cm="hoy">Volver a hoy</a>' : '') + '</div></div>';
  // próximos partidos y últimos resultados
  var next = mine.filter(function (f) { return !f.done; }).slice(0, 5), prev = mine.filter(function (f) { return f.done; }).slice(-5).reverse();
  var side = '<div class="box calside"><h3>Próximos partidos</h3>' + (next.length ? next.map(function (f) {
    var home = f.h === S.user, opp = S.clubs[home ? f.a : f.h], o = G.dateOf(f.day);
    return '<div class="nx ' + U.compCls(f) + '"><div class="nxd"><small>' + G.DIAS[o.wd].toUpperCase() + '</small><b>' + o.d + '</b><small>' + G.MESES[o.m - 1].toUpperCase() + '</small></div>' + U.crest(opp, 30) + '<div class="nxt"><b>' + (home || f.neutral ? 'vs ' : 'en ') + G.esc(opp.n) + '</b><small>' + G.esc(G.compName(f.comp)) + ' · ' + G.esc(G.roundName(f)) + '</small></div><span class="lv">' + (f.neutral ? 'N' : home ? 'L' : 'V') + '</span></div>';
  }).join('') : '<p class="small mute">No quedan partidos esta temporada.</p>') + '<h3 style="margin-top:16px">Últimos resultados</h3>' + (prev.length ? '<div class="lres">' + prev.map(function (f) {
    var home = f.h === S.user, opp = S.clubs[home ? f.a : f.h], r = U.resOf(f);
    return '<button class="lr r' + r.r + '" data-fx="' + f.id + '" title="' + G.esc((home ? 'vs ' : 'en ') + opp.n + ' · ' + G.compName(f.comp)) + '">' + U.crest(opp, 26) + '<b>' + r.gf + '-' + r.ga + '</b><small>' + { G: 'GANÓ', E: 'EMPATÓ', P: 'PERDIÓ' }[r.r] + '</small></button>';
  }).join('') + '</div>' : '<p class="small mute">Todavía no jugaste partidos.</p>') + '</div>';
  var list = U.calList ? '<div class="scroll" style="margin-top:12px"><table><thead><tr><th>Fecha</th><th>Competición</th><th></th><th>Rival</th><th class="num">Resultado</th></tr></thead><tbody>' + mine.map(function (f) {
    var home = f.h === S.user, opp = S.clubs[home ? f.a : f.h], res = '';
    if (f.done) { var r = U.resOf(f); res = '<span class="frm"><i class="f' + r.r + '">' + r.r + '</i></span> <b>' + r.gf + '-' + r.ga + '</b>' + (f.pen ? ' <span class="small">(pen)</span>' : ''); }
    return '<tr class="' + (f.done ? 'cl' : '') + '" data-fx="' + f.id + '"><td>' + G.fmtDate(f.day, true) + '</td><td class="small">' + G.compName(f.comp) + ' · ' + G.roundName(f) + '</td><td>' + (f.neutral ? 'N' : home ? 'L' : 'V') + '</td><td class="nm">' + U.crest(opp, 20) + ' ' + G.esc(opp.n) + '</td><td class="num">' + (res || '<span class="mute">' + G.fmtDate(f.day) + '</span>') + '</td></tr>';
  }).join('') + '</tbody></table></div>' : '';
  $('#view').innerHTML = '<div class="row"><h2>Calendario ' + G.seasonLabel(Y) + '</h2><span class="sp"></span><button data-cl="1">' + (U.calList ? 'Ocultar lista' : 'Ver lista completa') + '</button></div><div class="calwrap">' + cal + side + '</div>' + list;
  document.querySelectorAll('[data-cm]').forEach(function (b) { b.onclick = function () { U.calM = b.dataset.cm === 'hoy' ? today.m - 1 : G.clamp(U.calM + +b.dataset.cm, 0, 11); U.vCal(); }; });
  $('[data-cl]').onclick = function () { U.calList = !U.calList; U.vCal(); };
  document.querySelectorAll('[data-fx]').forEach(function (b) { b.onclick = function () { var f = S.fixtures[+b.dataset.fx]; if (f && f.done) U.report(f); }; });
};
// etiqueta de la nota (1 a 10): la mejor del partido es la figura
U.rateLbl = function (r, f) {
  var best = 0; [0, 1].forEach(function (i) { f.rat[i].forEach(function (x) { if (x[1] > best) best = x[1]; }); });
  var v = r[1];
  return v >= best && v >= 7 ? '<b style="color:var(--good)">Figura</b>' : v >= 8 ? 'Muy bueno' : v >= 7 ? 'Bueno' : v >= 6 ? 'Correcto' : v >= 5 ? 'Flojo' : 'Muy flojo';
};
U.report = function (f) {
  var S = G.S, h = S.clubs[f.h], a = S.clubs[f.a], st = f.stats || {};
  var gl = function (side) { return (f.goals || []).filter(function (g) { return g[1] === side; }).map(function (g) { var p = S.players[g[2]]; return (p ? G.esc(G.pname(p)) : 'Gol') + ' ' + g[0] + '\''; }).join(', '); };
  var row = function (n, k, pct) { if (!st[k]) return ''; return '<tr><td class="num">' + st[k][0] + (pct ? '%' : '') + '</td><td style="text-align:center" class="small mute">' + n + '</td><td>' + st[k][1] + (pct ? '%' : '') + '</td></tr>'; };
  var rat = function (i) { return f.rat ? '<table class="small"><tbody>' + f.rat[i].map(function (r) { var p = S.players[r[0]]; return '<tr><td>' + U.pos(r[2]) + '</td><td class="nm">' + (p ? G.esc(G.pname(p)) : '—') + (r[3] > 0 ? ' <span class="mute">(' + r[3] + '\')</span>' : '') + '</td><td class="num"><b>' + r[1].toFixed(1) + '</b></td><td class="mute">' + U.rateLbl(r, f) + '</td></tr>'; }).join('') + '</tbody></table>' : ''; };
  var mom = S.players[f.mom];
  U.modal('<div class="mdh">' + U.crest(h, 44) + '<div style="flex:1;text-align:center"><div class="small">' + G.compName(f.comp) + ' · ' + G.roundName(f) + (f.leg === 2 && G.aggFor(f) ? ' · Global ' + (f.hg + G.aggFor(f)[0]) + '-' + (f.ag + G.aggFor(f)[1]) : '') + (f.att ? ' · ' + f.att.toLocaleString('es-AR') + ' espectadores' : '') + '</div><h2 style="margin:0;font-size:40px">' + f.hg + ' - ' + f.ag + (f.pen ? ' <span style="font-size:20px">(' + f.pen[0] + '-' + f.pen[1] + ' pen)</span>' : '') + '</h2><div class="small">' + G.esc(h.n) + ' vs ' + G.esc(a.n) + '</div></div>' + U.crest(a, 44) + '<button class="x">✕</button></div><div class="mdb"><div class="rgoals"><p class="small">' + gl(0) + '</p><p class="small" style="text-align:right">' + gl(1) + '</p></div>' + (mom ? '<p class="small">Figura: <b>' + G.esc(G.fullname(mom)) + '</b></p>' : '') + '<table class="mst" style="max-width:420px;margin:0 auto">' + row('Posesión', 'poss', 1) + row('Remates', 'sh') + row('Al arco', 'sot') + row('Goles esperados (xG)', 'xg') + row('Córners', 'cor') + row('Faltas', 'fl') + '</table><div class="grid2e" style="margin-top:12px"><div>' + (f.rat ? '<h3 class="rteam">' + U.crest(h, 20) + ' ' + G.esc(h.n) + '</h3>' : '') + rat(0) + '</div><div>' + (f.rat ? '<h3 class="rteam">' + U.crest(a, 20) + ' ' + G.esc(a.n) + '</h3>' : '') + rat(1) + '</div></div></div>');
};

/* ---------- TÍTULOS (formato AFA 2027: ocho títulos por año y cómo se clasifica de uno a otro) ---------- */
U.trophyIco = '<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path fill="currentColor" d="M7 3h10v2h3v3a4 4 0 0 1-4 4h-.3A5 5 0 0 1 13 14.9V17h3v2H8v-2h3v-2.1A5 5 0 0 1 8.3 12H8a4 4 0 0 1-4-4V5h3zm0 4H6v1a2 2 0 0 0 1.2 1.8A5 5 0 0 1 7 8zm10 0v1q0 .9-.2 1.8A2 2 0 0 0 18 8V7zM7 20h10v1H7z"/></svg>';
U.titulosView = function () {
  var S = G.S, hist = S.natHist || [], years = [S.year].concat(hist.map(function (h) { return h.y; }));
  var Y = years.indexOf(U.titY) >= 0 ? U.titY : S.year, cur = Y === S.year, h = cur ? null : hist.filter(function (x) { return x.y === Y; })[0];
  var N = cur ? (S.nat || {}) : h, prevOK = cur ? !!(S.nat && S.nat.prev && S.nat.prev.TC != null) : true;
  var club = function (id) { return id != null && S.clubs[id] ? '<a data-c="' + id + '">' + U.crest(S.clubs[id], 22) + '</a> <b>' + G.esc(S.clubs[id].n) + '</b>' : ''; };
  var fxOf = function (comp) { return cur ? S.fixtures.filter(function (f) { return f.comp === comp; }) : []; };
  var vs = function (f) { return G.esc(S.clubs[f.h].n) + (f.done ? ' <b>' + f.hg + '-' + f.ag + '</b>' + (f.pen ? ' (' + f.pen[0] + '-' + f.pen[1] + ' pen)' : '') + ' ' : ' vs ') + G.esc(S.clubs[f.a].n); };
  var finalTxt = function (comp, idle) { var f = fxOf(comp)[0]; return f ? (f.done ? 'Final: ' + vs(f) : 'Final el ' + G.fmtDate(f.day, true) + ': ' + vs(f)) : idle; };
  var leader = cur && G.leagueStarted('AN') ? G.sortedTable('AN')[0] : null;
  var champ = { AP: cur ? S.champs.AP : h.AP, CL: cur ? S.champs.CL : h.CL, CUP: cur ? S.cup.champion : h.CUP, LIGA: N.LIGA, TC: N.TC, SCA: N.SCA, SCI: N.SCI, REC: N.REC };
  var recDet = function () {
    var t = cur ? G.natRecTable() : [];
    if (t.length) return t.map(function (r) { return G.esc(S.clubs[r.id].n) + ' ' + r.pts + ' pts'; }).join(' · ');
    return prevOK ? 'Triangular de junio y julio entre los campeones de la ' + G.CUP_NAME + ', la ' + G.NAT.SCA + ' y la ' + G.NAT.SCI + '.' : 'Primera edición en ' + (Y + 1) + '.';
  };
  var det = {
    AP: cur && champ.AP == null ? 'Se está jugando.' : '',
    CL: cur && champ.CL == null ? (S.phase === 'CL' ? 'Se está jugando.' : 'Arranca en julio.') : '',
    LIGA: cur && champ.LIGA == null ? (leader ? 'Líder hoy: ' + G.esc(S.clubs[leader.id].n) + ' (' + leader.pts + ' pts).' : '1º de la tabla anual.') : '',
    CUP: cur && champ.CUP == null ? (S.cup && S.cup.alive ? 'En juego: ' + G.CUP_ROUNDS[Math.min(S.cup.round, G.CUP_ROUNDS.length - 1)].toLowerCase() + '.' : '') : '',
    TC: cur && champ.TC == null ? finalTxt('TC', 'Campeón del Apertura vs campeón del Clausura, a mediados de diciembre.') : cur ? finalTxt('TC', '') : '',
    SCA: cur && champ.SCA == null ? finalTxt('SCA', prevOK ? '' : 'Primera edición en ' + (Y + 1) + ', con los títulos de ' + Y + '.') : cur ? finalTxt('SCA', '') : '',
    SCI: cur && champ.SCI == null ? finalTxt('SCI', prevOK ? '' : 'Primera edición en ' + (Y + 1) + ', con los títulos de ' + Y + '.') : cur ? finalTxt('SCI', '') : '',
    REC: cur ? recDet() : ''
  };
  var nx = ' ' + (Y + 1);
  var to = { AP: G.NAT.TC, CL: G.NAT.TC, LIGA: G.NAT.SCI + nx, CUP: G.NAT.SCA + ' y ' + G.NAT.REC + nx, TC: G.NAT.SCA + ' y ' + G.NAT.SCI + nx, SCA: G.NAT.REC, SCI: G.NAT.REC, REC: '' };
  var name = { AP: G.COMP_NAMES.AP, CL: G.COMP_NAMES.CL, LIGA: G.NAT.LIGA, CUP: G.CUP_NAME, TC: G.NAT.TC, SCA: G.NAT.SCA, SCI: G.NAT.SCI, REC: G.NAT.REC };
  var card = function (k) {
    var w = champ[k], mine = w != null && w === S.user;
    return '<div class="tcard t-' + k + (mine ? ' mine' : '') + (w != null ? ' won' : '') + '"><div class="tico">' + U.trophyIco + '</div><div class="tbody"><h3>' + G.esc(name[k]) + '</h3>' +
      '<div class="tw">' + (w != null ? club(w) : '<span class="mute">' + (cur ? 'A definir' : 'No se jugó') + '</span>') + '</div>' +
      (det[k] ? '<div class="small tdet">' + det[k] + '</div>' : '') + (to[k] ? '<div class="small tto">Clasifica a: ' + G.esc(to[k]) + '</div>' : '') + '</div></div>';
  };
  return (years.length > 1 ? '<div class="row segs" style="margin-bottom:10px">' + years.map(function (y) { return '<button data-ty="' + y + '" class="' + (y === Y ? 'grn' : '') + '">' + G.seasonLabel(y) + '</button>'; }).join('') + '</div>' : '') +
    '<div class="tgrid">' + ['AP', 'CUP', 'SCA', 'CL', 'TC', 'LIGA', 'REC', 'SCI'].map(card).join('') + '<div class="tyear" aria-hidden="true">' + Y + '</div></div>' +
    '<p class="small mute" style="margin-top:12px">Ocho títulos por año en la ' + G.LEAGUES[0].n + '. Los campeones del Apertura y del Clausura juegan el ' + G.NAT.TC + '. El líder de la tabla anual gana el ' + G.NAT.LIGA + '. El ganador del ' + G.NAT.TC + ' juega al año siguiente la ' + G.NAT.SCA + ' (contra el campeón de la ' + G.CUP_NAME + ') y la ' + G.NAT.SCI + ' (contra el del ' + G.NAT.LIGA + '). Los ganadores de las dos Supercopas y el campeón de la ' + G.CUP_NAME + ' juegan el triangular de la ' + G.NAT.REC + '. Las finales son a partido único en cancha neutral; si hay empate, penales.</p>';
};

/* ---------- TORNEOS ---------- */
// llaves de playoffs: una columna por instancia; las series de ida y vuelta muestran los dos partidos
U.koCols = function (comp, stages) {
  var S = G.S;
  return '<div class="bracket">' + stages.map(function (st) {
    var fx = S.fixtures.filter(function (f) { return f.comp === comp && f.stage === st; }).sort(function (a, b) { return (a.slot || 0) - (b.slot || 0) || (a.leg || 0) - (b.leg || 0); });
    return '<div><h3>' + G.STAGE_NAMES[st].replace('Reducido · ', '') + '</h3>' + (fx.length ? fx.map(function (f) {
      var line = function (id, g, w) { return '<div class="' + (w ? 'w' : '') + '"><span>' + U.crest(S.clubs[id], 16) + ' ' + G.esc(S.clubs[id].ab) + ' <span class="small mute">' + G.esc(S.clubs[id].n.slice(0, 18)) + '</span></span><b>' + (f.done ? g : '') + '</b></div>'; };
      var wn = f.leg === 1 ? null : f.winner;
      return '<div class="fx cl" data-fx="' + f.id + '">' + (f.leg ? '<div class="small mute">' + (f.leg === 1 ? 'Ida' : 'Vuelta') + '</div>' : '') + line(f.h, f.hg, wn === f.h) + line(f.a, f.ag, wn === f.a) + (f.pen ? '<div class="small mute">Penales ' + f.pen[0] + '-' + f.pen[1] + '</div>' : f.done ? (f.adv != null && f.winner === f.adv && (f.leg ? f.tw != null && G.aggFor(f) && f.hg + G.aggFor(f)[0] === f.ag + G.aggFor(f)[1] : f.hg === f.ag) ? '<div class="small mute">Avanza por ventaja deportiva</div>' : '') : '<div class="small mute">' + G.fmtDate(f.day) + (f.neutral ? ' · neutral' : '') + '</div>') + '</div>';
    }).join('') : '<p class="small mute">A definir</p>') + '</div>';
  }).join('') + '</div>';
};
U.zoneBox = function (key, title, note) { return '<div class="box"><h3>' + title + '</h3>' + U.tableHtml(G.sortedTable(key), 0, key) + (note ? '<p class="small mute">' + note + '</p>' : '') + '</div>'; };
U.roundBox = function (comp, dates) { U.rdComp = comp; return '<div class="box"><h3>Resultados</h3><select id="rd">' + dates.map(function (d, i) { return '<option value="' + (i + 1) + '">Fecha ' + (i + 1) + ' · ' + G.fmtDate(d) + '</option>'; }).join('') + '</select><div id="rdl" style="margin-top:8px"></div></div>'; };
U.vTorneos = function () {
  var S = G.S, uc = S.clubs[S.user];
  if (U.compTab === 'L0' || U.compTab === 'L1') U.compTab = uc.div === 1 ? 'PN' : uc.div === 3 ? 'BM' : uc.div === 4 ? 'FA' : 'LPF';
  if (U.compTab === 'TIT') { U.compTab = 'LPF'; U.lpfTab = 'TIT'; } // los títulos ahora están dentro de Primera
  var tab = U.compTab, html = '<div class="row"><h2>Torneos</h2><span class="sp"></span><div class="segs">' + [['LPF', G.LEAGUES[0].short], ['PN', G.LEAGUES[1].short], ['BM', G.LEAGUES[3].short], ['FA', G.LEAGUES[4].short], ['CUP', G.CUP_SHORT], ['LIB', G.INTL_SHORT], ['SUD', G.SUD_SHORT], ['ST', 'Estadísticas'], ['HIS', 'Historial']].map(function (t) { return '<button class="' + (tab === t[0] ? 'grn' : '') + '" data-ct="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div></div>';
  U.rdComp = null;
  if (tab === 'LPF') {
    var lt = U.lpfTab || S.phase || 'AP';
    html += '<div class="row segs" style="margin-bottom:10px">' + [['AP', 'Apertura'], ['CL', 'Clausura'], ['AN', 'Tabla anual'], ['PROM', 'Promedios'], ['TIT', 'Títulos']].map(function (t) { return '<button class="' + (lt === t[0] ? 'grn' : '') + '" data-lt="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
    if (lt === 'AP' || lt === 'CL') {
      var champ = S.champs[lt];
      html += (champ != null ? '<p><b>Campeón del ' + G.COMP_NAMES[lt] + ': ' + G.esc(S.clubs[champ].n) + '</b></p>' : '') + '<div class="grid2e">' + U.zoneBox(lt + '_A', 'Zona A') + U.zoneBox(lt + '_B', 'Zona B') + '</div><p class="small mute">Verde: los ocho primeros de cada zona juegan los playoffs (octavos cruzados entre zonas, a partido único en cancha del mejor ubicado; si empatan, penales). La final es en cancha neutral, con alargue.</p>';
      html += '<h3 style="margin-top:14px">Playoffs</h3>' + U.koCols(lt, ['o', 'q', 's', 'f']) + '<div style="margin-top:14px">' + U.roundBox(lt, S.dates[lt]) + '</div>';
    } else if (lt === 'AN') {
      html += '<div class="grid2"><div class="box"><h3>Tabla anual ' + G.seasonLabel(S.year) + '</h3>' + U.tableHtml(G.sortedTable('AN'), 0, 'AN') + '<p class="small mute">Suma los partidos de la fase regular del Apertura y del Clausura. Rojo: el último desciende. También desciende el peor promedio.</p>' + U.cupoNote() + '</div><div class="box"><h3>Cómo se juega la ' + G.LEAGUES[0].n + '</h3><ul class="small" style="margin:0;padding-left:18px"><li>30 clubes en dos zonas de 15.</li><li>Dos torneos por año: Apertura (enero–mayo) y Clausura (julio–noviembre, con las localías invertidas).</li><li>16 fechas por torneo: 14 contra la propia zona, un interzonal y la fecha de clásicos.</li><li>Los 8 primeros de cada zona juegan los playoffs.</li><li>Descienden dos: el último de la tabla anual y el peor promedio de las últimas tres temporadas.</li><li>Copas: a la fase de grupos de la ' + G.INTL_NAME + ' van seis: los campeones del Apertura, del Clausura y de la ' + G.CUP_NAME + ' (si el campeón ya estaba clasificado, va el subcampeón) y del 1º al 3º de la tabla anual; a la ' + G.SUD_NAME + ', los seis siguientes de la tabla anual (normalmente del 4º al 9º). Si un campeón ya estaba entre los tres primeros, su cupo pasa al siguiente de la tabla. Los que descienden no juegan copas.</li></ul></div></div>';
    } else if (lt === 'TIT') {
      html += U.titulosView();
    } else {
      var pt = G.promTable(), rel = G.leagueStarted('AN') ? G.relegationLPF() : null;
      html += '<div class="box"><h3>Promedios ' + G.promCycleLabel().from + '-' + G.promCycleLabel().to + '</h3><div class="scroll"><table><thead><tr><th>#</th><th>Equipo</th><th class="num">Temp.</th><th class="num">Pts</th><th class="num">PJ</th><th class="num">Promedio</th></tr></thead><tbody>' + pt.map(function (r, i) { var c = S.clubs[r.id], red = rel && rel.prom === r.id; return '<tr class="cl ' + (r.id === S.user ? 'me' : '') + '" data-c="' + r.id + '"><td style="box-shadow:inset 3px 0 ' + (red ? 'var(--red)' : 'transparent') + '">' + (i + 1) + '</td><td class="nm">' + U.crest(c, 20) + ' ' + G.esc(c.n) + '</td><td class="num">' + r.seasons + '</td><td class="num">' + r.pts + '</td><td class="num">' + r.p + '</td><td class="num"><b>' + r.avg.toFixed(3) + '</b></td></tr>'; }).join('') + '</tbody></table></div><p class="small mute">Puntos por partido en Primera dentro del ciclo ' + G.promCycleLabel().from + '-' + G.promCycleLabel().to + ' (temporada ' + G.promCycleLabel().n + ' de 3). Cada tres temporadas los promedios se reinician y todos arrancan de cero. Rojo: el peor promedio, sin contar al último de la tabla anual (que ya desciende por esa vía).</p></div>';
    }
  } else if (tab === 'PN') {
    html += (S.champs.PN != null ? '<p><b>Campeón y ascendido: ' + G.esc(S.clubs[S.champs.PN].n) + '</b>' + (S.champs.RED != null ? ' · <b>Ganador del Reducido: ' + G.esc(S.clubs[S.champs.RED].n) + '</b>' : '') + '</p>' : '') + '<div class="grid2e">' + U.zoneBox('PN_A', 'Zona A') + U.zoneBox('PN_B', 'Zona B') + '</div><p class="small mute">Dorado: el ganador de cada zona juega la final por el primer ascenso. Verde: del 2º al 8º juegan el Reducido por el segundo ascenso. Rojo: los dos últimos de cada zona descienden.</p>';
    html += '<h3 style="margin-top:14px">Final y Reducido</h3>' + U.koCols('PN', ['fin', 'r1', 'r2', 'r3', 'r4']) + '<p class="small mute">Reducido: 1ª fase y cuartos a partido único (si empatan, avanza el mejor ubicado; el perdedor de la final entra en cuartos). Semifinales a ida y vuelta con ventaja deportiva. Final a ida y vuelta: si el global queda igualado, penales.</p><div style="margin-top:14px">' + U.roundBox('PN', S.dates.PN) + '</div>';
  } else if (tab === 'BM' || tab === 'FA') {
    html += U.ascView(tab);
  } else if (tab === 'LIB' || tab === 'SUD') {
    html += U.conmView(tab);
  } else if (tab === 'CUP') {
    html += '<div class="bracket">' + G.CUP_ROUNDS.map(function (rn, i) {
      var fx = S.fixtures.filter(function (f) { return f.comp === 'CUP' && f.r === i + 1; });
      return '<div><h3>' + rn + '</h3>' + (fx.length ? fx.map(function (f) {
        var line = function (id, g, w) { return '<div class="' + (w ? 'w' : '') + '"><span>' + U.crest(S.clubs[id], 16) + ' ' + G.esc(S.clubs[id].ab) + ' <span class="small mute">' + G.esc(S.clubs[id].n.slice(0, 18)) + '</span></span><b>' + (f.done ? g : '') + '</b></div>'; };
        return '<div class="fx cl" data-fx="' + f.id + '">' + line(f.h, f.hg, f.winner === f.h) + line(f.a, f.ag, f.winner === f.a) + (f.pen ? '<div class="small mute">Penales ' + f.pen[0] + '-' + f.pen[1] + '</div>' : f.done ? '' : '<div class="small mute">' + G.fmtDate(f.day) + '</div>') + '</div>';
      }).join('') : '<p class="small mute">Sorteo pendiente</p>') + '</div>';
    }).join('') + '</div>' + (S.cup.champion != null ? '<p><b>Campeón: ' + G.esc(S.clubs[S.cup.champion].n) + '</b></p>' : '');
  } else if (tab === 'ST') {
    var div2 = U.stDiv || 0, all = Object.keys(S.players).map(function (k) { return S.players[k]; }).filter(function (p) { return p.club >= 0 && S.clubs[p.club].div === div2; });
    var list = function (title, f, fmt, filt) {
      var l = all.filter(filt || function () { return true; }).sort(function (a, b) { return f(b) - f(a); }).slice(0, 10);
      return '<div class="box"><h3>' + title + '</h3><table><tbody>' + l.map(function (p, i) { return '<tr class="cl ' + (p.club === S.user ? 'me' : '') + '" data-p="' + p.id + '"><td>' + (i + 1) + '</td><td class="nm">' + G.esc(G.pname(p)) + ' <span class="small mute">' + G.esc(S.clubs[p.club].ab) + '</span></td><td class="num"><b>' + fmt(p) + '</b></td></tr>'; }).join('') + '</tbody></table></div>';
    };
    html += '<div class="row" style="margin-bottom:10px"><button data-sd="0" class="' + (div2 === 0 ? 'grn' : '') + '">Primera</button><button data-sd="1" class="' + (div2 === 1 ? 'grn' : '') + '">Nacional</button><button data-sd="3" class="' + (div2 === 3 ? 'grn' : '') + '">B Metro</button><button data-sd="4" class="' + (div2 === 4 ? 'grn' : '') + '">Federal A</button></div><div class="grid2e">' + list('Goleadores', function (p) { return p.st.g; }, function (p) { return p.st.g; }) + list('Asistidores', function (p) { return p.st.as; }, function (p) { return p.st.as; }) + list('Mejor promedio (mín. 5 PJ)', function (p) { return p.st.rt / Math.max(1, p.st.apps + p.st.sub); }, function (p) { return (p.st.rt / Math.max(1, p.st.apps + p.st.sub)).toFixed(2); }, function (p) { return p.st.apps + p.st.sub >= 5; }) + list('Vallas invictas', function (p) { return p.pos === 'POR' ? p.st.cs : -1; }, function (p) { return p.st.cs; }, function (p) { return p.pos === 'POR'; }) + '</div>';
  } else {
    var nm = function (id) { return id != null && S.clubs[id] ? G.esc(S.clubs[id].n) : '-'; };
    html += S.history.length ? '<div class="scroll"><table><thead><tr><th>Año</th><th>' + G.COMP_NAMES.AP + '</th><th>' + G.COMP_NAMES.CL + '</th><th>Campeón ' + G.esc(G.LEAGUES[1].short) + '</th><th>Reducido</th><th>' + G.CUP_NAME + '</th><th>' + G.esc(G.INTL_SHORT) + '</th><th>' + G.esc(G.SUD_SHORT) + '</th><th class="hide-s">Descendidos</th><th>Goleador</th></tr></thead><tbody>' + S.history.map(function (h) { return '<tr><td>' + G.seasonLabel(h.y) + '</td><td>' + nm(h.champs[0]) + '</td><td>' + nm(h.champs[1]) + '</td><td>' + nm(h.champs[2]) + '</td><td>' + nm(h.champs[3]) + '</td><td>' + nm(h.cup) + '</td><td>' + nm(h.lib) + '</td><td>' + nm(h.sud) + '</td><td class="hide-s small">' + (h.down || []).map(nm).join(', ') + '</td><td>' + (h.top.length ? G.esc(h.top[0]) + ' (' + h.top[2] + ')' : '-') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="mute">El historial se completa al terminar la primera temporada.</p>';
  }
  $('#view').innerHTML = html;
  document.querySelectorAll('[data-ct]').forEach(function (b) { b.onclick = function () { U.compTab = b.dataset.ct; U.vTorneos(); U.bindLinks($('#view')); }; });
  document.querySelectorAll('[data-sd]').forEach(function (b) { b.onclick = function () { U.stDiv = +b.dataset.sd; U.vTorneos(); U.bindLinks($('#view')); }; });
  document.querySelectorAll('[data-ty]').forEach(function (b) { b.onclick = function () { U.titY = +b.dataset.ty; U.vTorneos(); U.bindLinks($('#view')); }; });
  document.querySelectorAll('[data-ft]').forEach(function (b) { b.onclick = function () { U.faTab = b.dataset.ft; U.vTorneos(); U.bindLinks($('#view')); }; });
  document.querySelectorAll('[data-lt]').forEach(function (b) { b.onclick = function () { U.lpfTab = b.dataset.lt; U.vTorneos(); U.bindLinks($('#view')); }; });
  if (U.phone()) document.querySelectorAll('.segs .grn').forEach(function (b) { b.scrollIntoView({ block: 'nearest', inline: 'center' }); });
  document.querySelectorAll('[data-fx]').forEach(function (b) { b.onclick = function () { var f = S.fixtures[+b.dataset.fx]; if (f.done) U.report(f); }; });
  var rd = $('#rd');
  if (rd) {
    var rc = U.rdComp, isReg = function (f) { return f.comp === rc && !f.stage; };
    var showR = function () { var r = +rd.value; $('#rdl').innerHTML = '<table><tbody>' + S.fixtures.filter(function (f) { return isReg(f) && f.r === r; }).map(function (f) { return '<tr class="' + (f.done ? 'cl' : '') + ' ' + (f.h === S.user || f.a === S.user ? 'me' : '') + '" data-fx="' + f.id + '"><td class="nm" style="text-align:right">' + G.esc(S.clubs[f.h].n) + '</td><td class="num" style="text-align:center"><b>' + (f.done ? f.hg + ' - ' + f.ag : 'vs') + '</b></td><td class="nm">' + G.esc(S.clubs[f.a].n) + '</td></tr>'; }).join('') + '</tbody></table>'; $('#rdl').querySelectorAll('[data-fx]').forEach(function (b) { b.onclick = function () { var f = S.fixtures[+b.dataset.fx]; if (f.done) U.report(f); }; }); };
    rd.value = Math.max(1, S.fixtures.filter(function (f) { return isReg(f) && f.done; }).reduce(function (m, f) { return Math.max(m, f.r); }, 0) || 1);
    rd.onchange = showR; showR();
  }
};

/* ---------- ASCENSO: Primera B Metropolitana y Federal A ---------- */
U.ascView = function (tab) {
  var S = G.S, A = S.asc, nm = function (id) { return id != null ? '<b>' + G.esc(S.clubs[id].n) + '</b>' : 'a definir'; }, h = '';
  if (!A || (tab === 'BM' ? !S.tables.BM : !S.tables.FA_A)) return '<p>Esta categoría se empieza a jugar la próxima temporada (la partida se guardó antes de que se agregara).</p>';
  if (tab === 'BM') {
    h += '<p>Ascienden a la ' + G.esc(G.LEAGUES[1].n) + ': campeón ' + nm(A.bmChamp) + ' · ganador del Reducido ' + nm(A.bmRed) + '</p>';
    h += '<div class="grid2e"><div>' + U.zoneBox('BM', 'Tabla de posiciones', 'Amarillo: el campeón asciende. Verde: del 2º al 9º juegan el Reducido por el segundo ascenso. Rojo: los dos últimos descienden a la Primera C. Liga de 22 equipos a dos ruedas (42 fechas).') + '</div><div>' + U.roundBox('BM', A.d.BM) + '</div></div>';
    h += '<h3 style="margin-top:14px">Reducido</h3>' + U.koCols('BM', ['bq', 'bs', 'bf']) + '<p class="small mute">Cuartos (2º-9º, 3º-8º, 4º-7º, 5º-6º) y semifinales a ida y vuelta: si empatan en el global, pasa el mejor ubicado. Final a ida y vuelta con penales. El formato de los cruces es aproximado.</p>';
    return h;
  }
  var ft = U.faTab || (S.tables.FA2_A && Object.keys(S.tables.FA2_A).length ? (S.tables.FA2_A[S.user] ? '2' : S.tables.FR_A && (S.tables.FR_A[S.user] || S.tables.FR_B[S.user]) ? 'R' : '2') : '1');
  h += '<p>Ascienden a la ' + G.esc(G.LEAGUES[1].n) + ': campeón ' + nm(A.faChamp) + ' · ganador de la Reválida ' + nm(A.faRev) + '</p>';
  h += '<div class="row segs" style="margin-bottom:10px">' + [['1', '1ª etapa'], ['2', 'Etapa campeonato'], ['R', 'Reválida'], ['D', 'Descenso']].map(function (t) { return '<button class="' + (ft === t[0] ? 'grn' : '') + '" data-ft="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
  if (ft === '1') {
    h += '<div class="grid2e">' + ['A', 'B', 'C', 'D'].map(function (z) { return U.zoneBox('FA_' + z, 'Zona ' + z); }).join('') + '</div><p class="small mute">Todos contra todos a dos ruedas. Verde: clasifican a la etapa campeonato (5 de la zona de 10, 4 de las de 9 y el mejor quinto de esas zonas). El resto juega la Reválida.</p><div style="margin-top:12px">' + U.roundBox('FA', A.d.FA.slice(0, 18)) + '</div>';
  } else if (ft === '2') {
    h += S.tables.FA2_A ? '<div class="grid2e">' + U.zoneBox('FA2_A', '2ª etapa · Zona A') + U.zoneBox('FA2_B', '2ª etapa · Zona B') + '</div><div style="margin-top:12px">' + U.roundBox('FA2', A.d.FA.slice(18, 27)) + '</div>' : '<p class="small mute">La 2ª etapa empieza cuando termina la 1ª.</p>';
    h += '<h3 style="margin-top:14px">Cruces</h3>' + U.koCols('FA', ['c3', 'c4', 'c5']) + '<p class="small mute">2ª etapa a una rueda; los 4 primeros de cada zona juegan cruces de ida y vuelta (si empatan en el global, pasa el mejor ubicado: aproximado) y una final en cancha neutral. El campeón asciende.</p>';
  } else if (ft === 'R') {
    h += S.tables.FR_A ? '<div class="grid2e">' + U.zoneBox('FR_A', 'Reválida · Zona A') + U.zoneBox('FR_B', 'Reválida · Zona B') + '</div><div style="margin-top:12px">' + U.roundBox('FR', A.d.FA.slice(18, 27)) + '</div>' : '<p class="small mute">La Reválida empieza cuando termina la 1ª etapa.</p>';
    h += '<h3 style="margin-top:14px">Fases eliminatorias</h3>' + U.koCols('FA', ['v2', 'v3', 'v4', 'v5', 'v6']) + '<p class="small mute">1ª fase a una rueda: pasan los 6 primeros de cada zona. 2ª fase con los eliminados de la 2ª y 3ª etapa; desde la 3ª fase entran los perdedores de las semifinales y de la final. Todo a ida y vuelta; el ganador de la final asciende.</p>';
  } else {
    h += S.tables.FR_A ? '<div class="grid2e">' + ['A', 'B'].map(function (z) {
      var t = G.faRelTable(z);
      return '<div class="box"><h3>Descenso · Zona ' + z + ' de la Reválida</h3><div class="scroll"><table><thead><tr><th>#</th><th>Equipo</th><th class="num">Pts</th><th class="num">PJ</th><th class="num">Promedio</th></tr></thead><tbody>' + t.map(function (r, i) { var c = S.clubs[r.id]; return '<tr class="cl ' + (r.id === S.user ? 'me' : '') + '" data-c="' + r.id + '"><td style="box-shadow:inset 3px 0 ' + (i >= t.length - 2 ? 'var(--red)' : 'transparent') + '">' + (i + 1) + '</td><td class="nm">' + U.crest(c, 20) + ' ' + G.esc(c.n) + '</td><td class="num">' + r.pts + '</td><td class="num">' + r.p + '</td><td class="num"><b>' + r.avg.toFixed(3) + '</b></td></tr>'; }).join('') + '</tbody></table></div></div>';
    }).join('') + '</div><p class="small mute">Suma los puntos de la 1ª etapa y de la 1ª fase de la Reválida, dividido por los partidos jugados. Descienden los dos peores de cada zona al Regional Federal Amateur.</p>' : '<p class="small mute">La tabla del descenso se arma con los equipos que juegan la Reválida (desde que termina la 1ª etapa).</p>';
  }
  return h;
};

/* ---------- FICHAJES ---------- */
U.vFichajes = function () {
  var S = G.S, c = U.uc(), f = U.search, open = G.windowOpen();
  var res = G.search({ pos: f.pos, maxAge: +f.maxAge || 0, minOvr: +f.minOvr || 0, maxVal: +f.maxVal || 0, div: f.div, free: f.free, listed: f.listed, loanable: f.loanable, q: f.q });
  // En el teléfono la lista se muestra de a 30 para no obligar a deslizar cientos de filas.
  var lim = U.phone() ? (U.fLim || 30) : res.length;
  var html = '<div class="row"><h2>Fichajes</h2><span class="sp"></span><span class="tag ' + (open ? 'g' : 'r') + '">Mercado ' + (open ? 'abierto' : 'cerrado') + '</span><span class="small">Presupuesto <b>' + G.money(c.tBud) + '</b> · Sueldos <b>' + G.money(G.wageBill(c)) + '</b> de ' + G.money(c.wBud) + '/sem</span></div>';
  html += '<div class="grid2"><div><div class="box"><div class="row" style="align-items:flex-end">' +
    '<label class="small">Nombre<br><input type="text" id="fq" value="' + G.esc(f.q) + '" style="width:140px"></label>' +
    '<label class="small">Posición<br><select id="fpos"><option value="">Todas</option>' + G.POS.map(function (p) { return '<option ' + (f.pos === p ? 'selected' : '') + '>' + p + '</option>'; }).join('') + '</select></label>' +
    '<label class="small">Edad máx.<br><input type="number" id="fage" value="' + G.esc(f.maxAge) + '" style="width:80px"></label>' +
    '<label class="small">MED mín.<br><input type="number" id="fovr" value="' + G.esc(f.minOvr) + '" style="width:80px"></label>' +
    '<label class="small">Valor máx.<br><input type="number" id="fval" step="100000" value="' + G.esc(f.maxVal) + '" style="width:120px"></label>' +
    '<label class="small">Liga<br><select id="fdiv"><option value="">Todas</option><option value="0" ' + (f.div === '0' ? 'selected' : '') + '>Primera</option><option value="1" ' + (f.div === '1' ? 'selected' : '') + '>Nacional</option><option value="2" ' + (f.div === '2' ? 'selected' : '') + '>Exterior</option></select></label>' +
    '<label class="small"><input type="checkbox" id="ffree" ' + (f.free ? 'checked' : '') + '> Libres</label><label class="small"><input type="checkbox" id="flist" ' + (f.listed ? 'checked' : '') + '> Transferibles</label><label class="small"><input type="checkbox" id="floan" ' + (f.loanable ? 'checked' : '') + '> Cedibles</label><button class="grn" id="fgo">Buscar</button></div></div>';
  html += '<div class="scroll" style="margin-top:10px"><table><thead><tr><th>Pos</th><th>Jugador</th><th class="num">Edad</th><th class="hide-s">Club</th><th class="num">MED</th><th class="num">Valor</th></tr></thead><tbody>' + res.slice(0, lim).map(function (p) {
    return '<tr class="cl" data-p="' + p.id + '"><td>' + U.pos(p.pos) + '</td><td class="nm">' + G.esc(G.fullname(p)) + ' ' + (p.listed ? '<span class="tag y">Transferible</span>' : '') + (S.know[p.id] >= 100 ? '<span class="tag g">Ojeado</span>' : '') + '</td><td class="num">' + p.age + '</td><td class="hide-s small">' + (p.club >= 0 ? G.esc(S.clubs[p.club].n) : '<b>Libre</b>') + '</td><td class="num">' + U.ovr(p) + '</td><td class="num">' + G.money(p.value) + '</td></tr>';
  }).join('') + '</tbody></table>' + (res.length ? '' : '<p class="mute">Sin resultados con esos filtros.</p>') + '</div>' + (res.length > lim ? '<button id="fmore" style="width:100%;margin-top:8px">Ver ' + Math.min(30, res.length - lim) + ' más (quedan ' + (res.length - lim) + ')</button>' : '') + '</div><div>';
  var yms = S.acad ? S.acad.ms : [];
  html += '<div class="box"><h3>Ojeadores (' + G.scoutsBusy() + '/' + G.maxScouts() + ')</h3>' + (S.scouts.length || yms.length ? S.scouts.map(function (s) { var p = S.players[s.pid]; return '<div class="row small"><a data-p="' + s.pid + '">' + G.esc(G.fullname(p)) + '</a><span class="sp"></span>' + s.d + ' días</div>'; }).join('') + yms.map(function (m) { return '<div class="row small"><a data-go="cantera">Juveniles: ' + G.esc(G.YREG[m.reg].n) + '</a><span class="sp"></span>' + m.d + ' días</div>'; }).join('') : '<p class="small mute">Sin seguimientos. Abrí la ficha de un jugador para enviar un ojeador y conocer sus atributos y potencial reales.</p>') + '</div>';
  html += '<div class="box" style="margin-top:12px"><h3>Negociaciones</h3>' + (S.neg.length || S.pending.length ? S.neg.map(function (n) { var p = S.players[n.pid]; return '<div class="small row"><a data-p="' + n.pid + '">' + G.esc(G.fullname(p)) + '</a><span class="sp"></span>' + (n.t === 'loan' ? 'Pedido de préstamo (' + n.pct + '% del sueldo)' : 'Oferta ' + G.money(n.fee)) + ' · esperando respuesta</div>'; }).join('') + S.pending.map(function (n) { var p = S.players[n.pid]; return '<div class="small row"><a data-p="' + n.pid + '">' + G.esc(G.fullname(p)) + '</a><span class="sp"></span><button class="pri" data-neg="' + n.pid + '" style="min-height:32px;padding:4px 10px">Negociar contrato</button></div>'; }).join('') : '<p class="small mute">No hay negociaciones abiertas.</p>') + '</div>';
  var listed = G.squadOf(c).filter(function (p) { return p.listed; });
  html += '<div class="box" style="margin-top:12px"><h3>Tus transferibles</h3>' + (listed.length ? listed.map(function (p) { return '<div class="small row"><a data-p="' + p.id + '">' + G.esc(G.fullname(p)) + '</a><span class="sp"></span>' + G.money(p.value) + '</div>'; }).join('') : '<p class="small mute">Declarar transferible a un jugador atrae ofertas de otros clubes.</p>') + '</div>';
  html += '<div class="box" style="margin-top:12px"><h3>Últimos movimientos</h3>' + S.news.filter(function (n) { return /ficha|compra|incorpora/.test(n.t); }).slice(0, 8).map(function (n) { return '<p class="small" style="margin:0 0 5px">' + G.esc(n.t) + '</p>'; }).join('') + '</div></div></div>';
  $('#view').innerHTML = html;
  if ($('#fmore')) $('#fmore').onclick = function () { U.fLim = lim + 30; U.vFichajes(); U.bindLinks($('#view')); };
  var go = function () { U.fLim = 0; U.search = { q: $('#fq').value, pos: $('#fpos').value, maxAge: $('#fage').value, minOvr: $('#fovr').value, maxVal: $('#fval').value, div: $('#fdiv').value, free: $('#ffree').checked, listed: $('#flist').checked, loanable: $('#floan').checked }; U.vFichajes(); U.bindLinks($('#view')); };
  $('#fgo').onclick = go;
  $('#fq').onkeydown = function (e) { if (e.key === 'Enter') go(); };
  document.querySelectorAll('[data-neg]').forEach(function (b) { b.onclick = function () { var pd = S.pending.filter(function (x) { return x.pid === +b.dataset.neg; })[0]; U.negotiate(pd.pid, pd.fee); }; });
};

/* ---------- FINANZAS ---------- */
U.vFin = function () {
  var c = U.uc(), inc = c.fin.inc, exp = c.fin.exp;
  var mx = Math.max.apply(null, [1].concat(Object.values(inc), Object.values(exp)));
  var rows = function (o, e) { return Object.keys(o).sort(function (a, b) { return o[b] - o[a]; }).map(function (k) { return '<tr><td>' + k + '</td><td class="v"><div class="hbar ' + (e ? 'e' : '') + '" style="width:' + (o[k] / mx * 100) + '%"></div></td><td class="num">' + G.money(o[k]) + '</td></tr>'; }).join('') || '<tr><td class="mute">Sin movimientos todavía</td></tr>'; };
  var ti = Object.values(inc).reduce(function (a, b) { return a + b; }, 0), te = Object.values(exp).reduce(function (a, b) { return a + b; }, 0);
  $('#view').innerHTML = '<h2>Finanzas</h2><div class="kv"><div><small>Saldo en caja</small><b style="color:' + (c.bal < 0 ? 'var(--red)' : 'inherit') + '">' + G.money(c.bal) + '</b></div><div><small>Presupuesto de fichajes</small><b>' + G.money(c.tBud) + '</b></div><div><small>Masa salarial usada</small><b>' + G.money(G.wageBill(c)) + ' / ' + G.money(c.wBud) + '</b></div><div><small>Resultado de la temporada</small><b style="color:' + (ti - te < 0 ? 'var(--red)' : 'var(--good)') + '">' + G.money(ti - te) + '</b></div></div>' +
    '<div class="grid2e"><div class="box fin"><h3>Ingresos de la temporada</h3><table><tbody>' + rows(inc) + '</tbody></table></div><div class="box fin"><h3>Gastos de la temporada</h3><table><tbody>' + rows(exp, 1) + '</tbody></table></div></div>' +
    '<div class="grid2e" style="margin-top:14px"><div class="box"><h3>Reparto del presupuesto</h3><p class="small mute">Pasá dinero de fichajes a sueldos o al revés. Cada $1 semanal de sueldo equivale a $40 de fichajes.</p><input type="range" id="bud" min="-50" max="50" value="0" aria-label="Reparto del presupuesto"><div class="row small"><span>Más para sueldos</span><span class="sp"></span><span>Más para fichajes</span></div><p id="budtxt" class="small"></p><button class="grn" id="budok">Aplicar</button></div>' +
    '<div class="box"><h3>Estadio</h3><p class="small">' + G.esc(c.stadium) + ' · capacidad ' + c.cap.toLocaleString('es-AR') + '</p><label class="small">Precio de la entrada<br><input type="number" id="tk" min="2" max="80" value="' + c.ticket + '" style="width:110px"></label><p class="small mute">Un precio más alto aumenta la recaudación por entrada pero reduce la asistencia y la moral de la hinchada.</p></div></div>';
  var step = 0, calc = function () { var v = +$('#bud').value; step = v; var w = Math.round(Math.abs(v) / 50 * Math.max(c.wBud * 0.25, 2000) / 100) * 100; var t = w * 40; $('#budtxt').innerHTML = v === 0 ? 'Sin cambios.' : v < 0 ? 'Sueldos <b>+' + G.money(w) + '/sem</b>, fichajes <b>-' + G.money(t) + '</b>' : 'Fichajes <b>+' + G.money(t) + '</b>, sueldos <b>-' + G.money(w) + '/sem</b>'; return [w, t]; };
  $('#bud').oninput = calc; calc();
  $('#budok').onclick = function () { var r = calc(); if (step < 0) { if (c.tBud < r[1]) return U.toast('No alcanza el presupuesto de fichajes.'); c.tBud -= r[1]; c.wBud += r[0]; } else if (step > 0) { if (c.wBud - r[0] < G.wageBill(c)) return U.toast('No podés bajar la masa salarial por debajo de los sueldos actuales.'); c.wBud -= r[0]; c.tBud += r[1]; } U.toast('Presupuesto actualizado.'); U.render(); };
  $('#tk').onchange = function () { var v = G.clamp(Math.round(+this.value), 2, 80); var base = Math.round(3 + c.rep * 0.12); c.ticket = v; c.repPenalty = v > base * 1.5; U.toast('Precio actualizado a $' + v + '.'); };
};

/* ---------- CLUB ---------- */
U.vClub = function () {
  var S = G.S, c = U.uc(), m = S.manager;
  var slots = U.slots();
  $('#view').innerHTML = '<h2>' + G.esc(m.name) + ' · ' + G.esc(c.n) + '</h2><div class="grid2"><div><div class="box"><h3>Directiva</h3><div class="kv"><div><small>Objetivo</small><b style="font-size:16px">' + G.esc(c.obj) + '</b></div><div><small>Predicción de la prensa</small><b>' + c.pred + 'º</b></div><div><small>Posición actual</small><b>' + G.posLabel(c.id) + '</b></div><div><small>Confianza</small><b>' + Math.round(c.conf) + '%</b></div></div>' + U.bar(c.conf) + '</div>' +
    U.boardHtml(c) + (U.idtHtml ? U.idtHtml(c, true) : '') +
    '<div class="box" style="margin-top:12px"><h3>Carrera del entrenador</h3>' + (U.careerHtml ? U.careerHtml() : '') + (m.hist.length ? '<table><thead><tr><th>Temporada</th><th>Club</th><th>Liga</th><th class="num">Pos.</th><th>Objetivo</th></tr></thead><tbody>' + m.hist.map(function (h) { return '<tr><td>' + h.y + '</td><td>' + G.esc(h.club) + '</td><td>' + h.div + '</td><td class="num">' + h.pos + 'º' + (h.where ? ' <span class="small mute">' + G.esc(h.where) + '</span>' : '') + '</td><td class="small">' + G.esc(h.obj) + (h.cup ? ' · Copa' : '') + '</td></tr>'; }).join('') + '</tbody></table>' : '<p class="small mute">Tu primera temporada está en curso.</p>') + '<p class="small"><b>Títulos:</b> ' + (m.trophies.length ? m.trophies.map(G.esc).join(', ') : 'ninguno todavía') + '</p></div>' +
    '<div class="box" style="margin-top:12px"><h3>Cómo se juega</h3><ul class="small" style="margin:0;padding-left:18px"><li><b>Continuar</b> avanza los días hasta el próximo partido o hasta que llegue un mensaje importante.</li><li>Armá el equipo en <b>Táctica</b>: formación, instrucciones y once. La familiaridad con la formación sube semana a semana.</li><li>El <b>estado físico</b> baja en cada partido y se recupera con los días. Rotá para evitar lesiones.</li><li>Los jugadores fuera de tu liga se ven con rangos: enviá <b>ojeadores</b> para conocer su nivel real y su potencial.</li><li>Ofertá en <b>Fichajes</b> durante los mercados (enero–febrero y julio). Los agentes libres se pueden fichar siempre.</li><li>Si prometés un rol y no lo cumplís, el jugador se enoja y pide irse.</li><li>El <b>cuerpo técnico</b> potencia el desarrollo, la recuperación, la prevención de lesiones, el ojeo, la cantera y las charlas.</li><li>Cedé juveniles a <b>préstamo</b> para que sumen minutos, o pedí prestados jugadores que no juegan en sus clubes (con opción de compra).</li><li>Antes de cada partido armá el <b>plan</b>: marca personal a su figura, por dónde atacar, cambios planificados según el parte médico y la conferencia de prensa (lo que prometés se cobra).</li><li>Al empezar cada temporada elegís la <b>pretemporada</b> desde la bandeja, y una vez por temporada podés hacerle pedidos a la directiva (abajo en esta pantalla).</li><li>Cumplí el objetivo de la directiva: si la confianza se derrumba, te despiden.</li></ul></div></div>' +
    '<div><div class="box"><h3>Partida</h3><div class="row"><button class="grn" id="sv">Guardar</button><button id="ex">Exportar partida</button><button id="excp">Copiar como texto</button><button id="nw">Nueva partida</button></div><p class="small mute">El guardado queda en este navegador. Para no perderla (o para pasarla a otra computadora), exportala: se descarga un archivo .json que después podés importar desde la pantalla de inicio.</p><div id="exo"></div></div>' +
    '<div class="box" style="margin-top:12px"><h3>Partidas guardadas</h3>' + (Object.keys(slots).length ? Object.keys(slots).map(function (k) { return '<div class="row small" style="margin-bottom:6px"><span>' + G.esc(slots[k].name) + '<br><span class="mute">' + G.esc(slots[k].date) + '</span></span><span class="sp"></span><button data-ld="' + k + '">Cargar</button></div>'; }).join('') : '<p class="small mute">Sin partidas guardadas.</p>') + '</div>' +
    '<div class="box" style="margin-top:12px"><h3>Club</h3><p class="small">' + G.esc(c.stadium) + ' · ' + c.cap.toLocaleString('es-AR') + ' lugares<br>Reputación ' + U.stars(c.rep / 20) + '<br>Instalaciones de entrenamiento ' + c.facil + '/20 · Cantera ' + c.youth + '/20</p></div>' +
    '<div class="box" style="margin-top:12px"><h3>Renunciar al cargo</h3><p class="small mute" style="margin-top:0">Podés dejar ' + G.esc(c.n) + ' cuando quieras. Antes de confirmar vas a ver qué clubes te ofrecen el cargo, y ahí todavía podés arrepentirte.</p><button id="quit">Renunciar</button></div></div></div>';
  document.querySelectorAll('[data-br]').forEach(function (b) { b.onclick = function () { var r = G.boardRequest(b.dataset.br); U.toast(r); U.render(); }; });
  $('#sv').onclick = function () { U.save(); };
  $('#ex').onclick = U.exportGame;
  $('#excp').onclick = function () { var t = G.pack(G.S); $('#exo').innerHTML = '<textarea id="ext" readonly style="width:100%;height:110px;font-size:12px"></textarea><button id="cp">Copiar</button>'; $('#ext').value = t; $('#cp').onclick = function () { navigator.clipboard.writeText(t).then(function () { U.toast('Copiado al portapapeles.'); }, function () { $('#ext').select(); U.toast('Seleccioná el texto y copialo.'); }); }; };
  $('#nw').onclick = function () { U.startScreen(); };
  $('#quit').onclick = function () { U.sackedView(true); };
  document.querySelectorAll('[data-ld]').forEach(function (b) { b.onclick = function () { U.loadSlot(b.dataset.ld); }; });
};

U.boardHtml = function (c) {
  return '<div class="box" style="margin-top:12px"><h3>Reuniones con la directiva</h3><p class="small mute" style="margin-top:0">Cada pedido se puede hacer una vez por temporada. La respuesta depende de la confianza (' + Math.round(c.conf) + '%), la caja y cómo va el equipo.</p>' + Object.keys(G.BOARD_REQ).map(function (k) {
    var o = G.BOARD_REQ[k], why = G.boardAvail(k), cost = k === 'instalaciones' || k === 'cantera' ? ' Costo: <b>' + G.money(G.boardCost(c, k)) + '</b>.' : '';
    return '<div class="row small" style="margin-bottom:8px;align-items:flex-start"><div style="flex:1"><b>' + o.n + '</b><br><span class="mute">' + o.d + cost + (why ? ' <i>' + why + '</i>' : '') + '</span></div><button data-br="' + k + '"' + (why ? ' disabled' : '') + '>Pedir</button></div>';
  }).join('') + '</div>';
};

/* ---------- PANTALLA DE INICIO ---------- */
U.startScreen = function () {
  var slots = U.slots();
  var pre = G.S && !G.S.user ? null : null;
  G.newWorld('Entrenador');
  var S = G.S, chosen = null;
  var cards = function () {
    return [[0, 'A'], [0, 'B'], [1, 'A'], [1, 'B'], [3, ''], [4, 'A'], [4, 'B'], [4, 'C'], [4, 'D']].map(function (g) {
      var div = g[0];
      return '<h2 style="margin-top:22px">' + G.LEAGUES[div].n + (g[1] ? ' · Zona ' + g[1] : '') + '</h2><div class="clubs">' + S.clubs.filter(function (c) { return c.div === div && (c.zone || '') === g[1]; }).sort(function (a, b) { return b.rep - a.rep; }).map(function (c) {
        return '<button class="cc ' + (chosen === c.id ? 'on' : '') + '" data-pick="' + c.id + '">' + U.crest(c, 40) + '<span><b>' + G.esc(c.n) + '</b><small>' + U.stars(c.rep / 20) + ' · ' + G.money(c.tBud) + ' para fichar<br>' + G.esc(c.obj) + '</small></span></button>';
      }).join('') + '</div>';
    }).join('');
  };
  document.body.innerHTML = '<div class="start"><h1>Fubol Manager</h1><p class="lead">Elegí un club del fútbol argentino y llevalo a la gloria: armá el plantel, entrená, definí la táctica, viví cada partido minuto a minuto y manejá las finanzas y el mercado de pases temporada tras temporada.</p>' +
    (Object.keys(slots).length ? '<div class="startbox"><h3>Continuar una partida</h3>' + Object.keys(slots).map(function (k) { return '<div class="row" style="margin-bottom:6px"><span>' + G.esc(slots[k].name) + ' <span class="small" style="opacity:.8">' + G.esc(slots[k].date) + '</span></span><span class="sp"></span><button class="pri" data-ld="' + k + '">Cargar</button><button data-exs="' + k + '">Exportar</button><button data-del="' + k + '">Borrar</button></div>'; }).join('') + '</div>' : '') +
    '<div class="startbox"><h3>Nueva partida</h3><div class="row"><label>Tu nombre <input type="text" id="mn" value="Entrenador" maxlength="30"></label><button class="pri" id="st" disabled>Elegí un club de la lista ↓</button></div><div id="cl">' + cards() + '</div></div>' +
    '<div class="startbox"><h3>Importar partida</h3><p class="small" style="margin-top:0">Elegí el archivo .json exportado o pegá el texto.</p><div class="row" style="margin-bottom:8px"><label class="filebtn">Elegir archivo… <input type="file" id="impf" accept=".json,application/json,text/plain" hidden></label></div><textarea id="imp" placeholder="…o pegá acá el texto exportado" style="width:100%;height:70px"></textarea><button id="impb">Importar texto</button></div></div>';
  var bind = function () {
    document.querySelectorAll('[data-pick]').forEach(function (b) { b.onclick = function () { chosen = +b.dataset.pick; $('#cl').innerHTML = cards(); bind(); var c = S.clubs[chosen]; $('#st').disabled = false; $('#st').textContent = 'Dirigir a ' + c.n; }; });
  };
  bind();
  $('#st').onclick = function () {
    S.user = chosen; S.manager.name = $('#mn').value.trim() || 'Entrenador';
    var c = S.clubs[chosen];
    G.msg('Directiva', 'Bienvenido a ' + c.n, '<p>Hola, ' + G.esc(S.manager.name) + '. Te damos la bienvenida como nuevo entrenador de <b>' + G.esc(c.n) + '</b>.</p><p>Para esta temporada esperamos: <b>' + G.esc(c.obj) + '</b>.</p><p>Presupuesto de fichajes: <b>' + G.money(c.tBud) + '</b>. Masa salarial: <b>' + G.money(c.wBud) + '/sem</b>.</p><p>El mercado de pases está abierto hasta fin de febrero. ' + (c.div === 0 ? 'El ' + G.COMP_NAMES.AP + ' empieza el ' + G.fmtDate(S.dates.AP[0], true) : 'La ' + G.LEAGUES[1].n + ' empieza el ' + G.fmtDate(S.dates.PN[0], true)) + '.</p>', false);
    G.msg('Asistente', 'Informe del plantel', '<p>Repasé el plantel. Nuestros mejores jugadores:</p><ul>' + G.squadOf(c).sort(function (a, b) { return G.ovr(b) - G.ovr(a); }).slice(0, 5).map(function (p) { return '<li><a data-p="' + p.id + '">' + G.esc(G.fullname(p)) + '</a> (' + G.POS_NAME[p.pos].toLowerCase() + ', MED ' + G.ovr(p) + ')</li>'; }).join('') + '</ul><p>Te recomiendo revisar la táctica y definir el plan de entrenamiento antes del primer partido.</p>', false);
    G.squadOf(c).forEach(function (p) { S.know[p.id] = 100; });
    G.conmStartMsg();
    G.preseasonMsg();
    U.view = 'inicio'; U.boot(); U.save(true);
  };
  document.querySelectorAll('[data-ld]').forEach(function (b) { b.onclick = function () { U.loadSlot(b.dataset.ld); }; });
  document.querySelectorAll('[data-del]').forEach(function (b) { b.onclick = function () { if (b.dataset.sure) { U.deleteSlot(b.dataset.del); U.startScreen(); } else { b.dataset.sure = 1; b.textContent = '¿Seguro?'; } }; });
  $('#impb').onclick = function () { try { U.load($('#imp').value.trim()); } catch (e) { U.toast('El texto no es una partida válida.'); } };
  $('#impf').onchange = function () {
    var f = this.files && this.files[0]; if (!f) return;
    f.text().then(function (t) { try { U.load(t.trim()); } catch (e) { U.toast('El archivo no es una partida válida.'); } });
  };
  document.querySelectorAll('[data-exs]').forEach(function (b) { b.onclick = function () { U.exportSlot(b.dataset.exs); }; });
};

/* ---------- DESPIDO ---------- */
U.sackedView = function (resign) {
  var S = G.S, old = U.uc();
  var title = resign ? '¿Renunciar a ' + G.esc(old.n) + '?' : S.sackAsc ? 'Tu club descendió al Ascenso' : S.ctEnd ? 'Terminó tu contrato' : 'Fuiste despedido';
  var lead = resign ? 'Si renunciás dejás el club en el acto y no hay vuelta atrás. Estos clubes te ofrecen el cargo; elegí uno para confirmar la renuncia, o volvé a ' + G.esc(old.n) + '.'
    : S.sackAsc ? G.esc(old.n) + ' va a jugar en la ' + G.esc(G.LEAGUES[old.div] ? G.LEAGUES[old.div].n : 'Primera C') + ', una categoría que el juego no simula. Para seguir dirigiendo tenés que elegir un nuevo club. Algunos se interesan en vos:'
    : S.ctEnd ? 'Tu contrato con ' + G.esc(old.n) + ' terminó y la directiva decidió no renovarlo. Algunos clubes se interesan en vos:'
    : 'La directiva de ' + G.esc(old.n) + ' decidió prescindir de tus servicios. Algunos clubes se interesan en vos:';
  // al despedido lo buscan clubes en crisis; al que renuncia, clubes de un nivel parecido al suyo
  var offers = G.jobOffers(old, resign);
  document.body.innerHTML = '<div class="start"><h1>' + title + '</h1><p class="lead">' + lead + '</p><div class="clubs">' + offers.map(function (c) { return '<button class="cc" data-job="' + c.id + '">' + U.crest(c, 40) + '<span><b>' + G.esc(c.n) + '</b><small>' + G.esc(G.divLabel(c)) + ' · ' + G.posLabel(c.id) + ' · ' + G.esc(c.obj) + '</small></span></button>'; }).join('') + '</div><div class="startbox">' + (resign ? '<button class="grn" id="stay">Seguir en ' + G.esc(old.n) + '</button>' : '<button id="nw">Empezar una partida nueva</button>') + '</div></div>';
  document.querySelectorAll('[data-job]').forEach(function (b) {
    b.onclick = function () {
      var c = S.clubs[+b.dataset.job];
      var tag = resign ? ' (renunció)' : S.ctEnd ? ' (fin de contrato)' : ' (despedido)';
      G.takeJob(old, c, tag);
      U.view = 'inicio'; U.boot(); U.save(true);
    };
  });
  if (resign) $('#stay').onclick = function () { U.view = 'club'; U.boot(); };
  else $('#nw').onclick = U.startScreen;
};

/* ---------- CUERPO TÉCNICO ---------- */
U.staffImpact = function (c) {
  var sv = function (r, k) { return G.sv(c, r, k); }, pct = function (x) { var v = Math.round((x - 1) * 100); return (v > 0 ? '+' : '') + v + '%'; };
  return {
    AT: 'Familiaridad táctica por semana: +' + (4 * (0.6 + sv('AT', 'tac') / 25)).toFixed(1) + ' puntos. Efecto de las charlas: ' + pct(0.6 + sv('AT', 'mot') / 25) + '.',
    ET: 'Desarrollo general: ' + pct(0.8 + (sv('ET', 'tec') + sv('ET', 'men')) / 100) + '. Juveniles (hasta 21): ' + pct((0.8 + (sv('ET', 'tec') + sv('ET', 'men')) / 100) * (0.88 + sv('ET', 'yth') / 80)) + '.',
    PF: 'Recuperación diaria: ' + pct(0.86 + sv('PF', 'rec') / 70) + '. Lesiones en entrenamiento: ' + pct(1.35 - sv('PF', 'prev') / 30) + '. Crecimiento físico: ' + pct(0.75 + sv('PF', 'fis') / 40) + '.',
    MD: 'Lesiones en partidos: ' + pct(1.3 - (sv('MD', 'prev') + sv('MD', 'fis')) / 70) + '. Tiempo de baja: ' + pct(1.25 - sv('MD', 'reh') / 40) + '.',
    OJ: 'Ojeadores simultáneos: ' + G.maxScouts() + '. Duración de los informes: ' + pct(1.3 - sv('OJ', 'red') / 35) + '. Conocimiento inicial fuera de tu liga: ' + Math.min(60, 14 + sv('OJ', 'jca')) + '%.',
    CI: 'Juveniles por año: ' + (2 + (sv('CI', 'cap') >= 12 ? 1 : 0) + (sv('CI', 'cap') >= 16 ? 1 : 0)) + ' a ' + (4 + (sv('CI', 'cap') >= 12 ? 1 : 0) + (sv('CI', 'cap') >= 16 ? 1 : 0)) + '. Calidad: ' + (sv('CI', 'yth') >= 10 ? '+' : '') + Math.round((sv('CI', 'yth') - 10) * 0.6) + ' MED y ' + (sv('CI', 'yth') >= 10 ? '+' : '') + Math.round((sv('CI', 'yth') - 10) * 0.7) + ' de potencial.'
  };
};
U.attrVal = function (v) { var cl = v >= 16 ? 'a4' : v >= 11 ? 'a3' : v >= 6 ? 'a2' : 'a1'; return '<b class="' + cl + '">' + v + '</b>'; };
U.vStaff = function () {
  var S = G.S, c = U.uc(), imp = U.staffImpact(c);
  var html = '<div class="row"><h2>Cuerpo técnico</h2><span class="sp"></span><span class="small">Sueldos del cuerpo técnico <b>' + G.money(G.staffBill(c)) + '/sem</b> · Masa salarial total ' + G.money(G.wageBill(c)) + ' de ' + G.money(c.wBud) + '</span></div><p class="small mute">Cada puesto influye en una parte del juego. Un puesto vacante funciona como un profesional muy flojo (5/20). Despedir a alguien cuesta la mitad de lo que le queda de contrato.</p><div class="grid2e">';
  html += G.ROLE_KEYS.map(function (r) {
    var R = G.STAFF_ROLES[r], s = G.staffOf(c, r);
    var body = s ? '<div class="row"><b style="font-size:17px">' + G.esc(s.fn + ' ' + s.ln) + '</b><span class="small mute">' + s.age + ' años</span><span class="sp"></span><span class="small">' + G.money(s.wage) + '/sem · hasta dic ' + (S.year + s.years - 1) + '</span></div>' + Object.keys(R.a).map(function (k) { return '<div class="at"><span>' + R.a[k] + '</span>' + U.attrVal(s.a[k]) + '</div>'; }).join('')
      : '<div class="note err small">Puesto vacante.</div>';
    return '<div class="box"><h3>' + R.n + '</h3><p class="small mute" style="margin-top:0">' + R.fx + '</p>' + body + '<p class="small" style="margin:8px 0">' + imp[r] + '</p><div class="row"><button class="' + (s ? '' : 'pri') + '" data-find="' + r + '">' + (s ? 'Buscar reemplazo' : 'Contratar') + '</button>' + (s && s.years <= 1 ? '<button class="grn" data-ren="' + s.id + '">Renovar 2 años (+10%)</button>' : '') + (s ? '<button class="dng" data-fire="' + s.id + '">Despedir</button>' : '') + '</div><div id="sm' + r + '"></div></div>';
  }).join('');
  $('#view').innerHTML = html + '</div>';
  document.querySelectorAll('[data-find]').forEach(function (b) { b.onclick = function () { U.staffMarket(b.dataset.find); }; });
  document.querySelectorAll('[data-ren]').forEach(function (b) {
    b.onclick = function () { var s = S.staff[+b.dataset.ren], nw = Math.round(s.wage * 1.1 / 100) * 100; if (G.wageBill(c) - s.wage + nw > c.wBud) return U.toast('Superaría la masa salarial.'); s.wage = nw; s.years += 2; U.toast('Renovado hasta diciembre ' + (S.year + s.years - 1) + '.'); U.vStaff(); };
  });
  document.querySelectorAll('[data-fire]').forEach(function (b) {
    b.onclick = function () {
      var s = S.staff[+b.dataset.fire], cost = Math.round(s.wage * 52 * Math.max(0, s.years) * 0.5);
      if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Confirmar (' + G.money(cost) + ')'; return; }
      G.fireStaff(s); U.toast(G.esc(s.fn + ' ' + s.ln) + ' dejó el club.'); U.vStaff();
    };
  });
};
U.staffMarket = function (role) {
  var S = G.S, c = U.uc(), R = G.STAFF_ROLES[role], cur = G.staffOf(c, role);
  var list = Object.values(S.staff).filter(function (s) { return s.club < 0 && s.role === role; }).sort(function (a, b) { return G.staffQ(b) - G.staffQ(a); });
  var keys = Object.keys(R.a);
  var html = '<div class="mdh"><div><h2 style="margin:0">' + R.n + ': candidatos</h2><div class="small">' + R.fx + '</div></div><button class="x">✕</button></div><div class="mdb">' + (cur ? '<p class="small mute">Actual: ' + G.esc(cur.fn + ' ' + cur.ln) + ' (' + keys.map(function (k) { return R.a[k] + ' ' + cur.a[k]; }).join(', ') + '). Si contratás a otro, se le paga la mitad de su contrato restante.</p>' : '') +
    '<div class="scroll"><table><thead><tr><th>Nombre</th><th class="num">Edad</th>' + keys.map(function (k) { return '<th class="num">' + R.a[k] + '</th>'; }).join('') + '<th class="num">Pretensión</th><th></th></tr></thead><tbody>' + list.map(function (s) {
      return '<tr><td class="nm">' + G.esc(s.fn + ' ' + s.ln) + '</td><td class="num">' + s.age + '</td>' + keys.map(function (k) { return '<td class="num">' + U.attrVal(s.a[k]) + '</td>'; }).join('') + '<td class="num">' + G.money(G.staffDemand(s, c)) + '/sem</td><td><button class="small" data-hire="' + s.id + '" style="min-height:34px;padding:4px 10px">Negociar</button></td></tr>';
    }).join('') + '</tbody></table></div><div id="hmsg"></div></div>';
  U.modal(html);
  document.querySelectorAll('[data-hire]').forEach(function (b) {
    b.onclick = function () {
      var s = S.staff[+b.dataset.hire], d = G.staffDemand(s, c);
      $('#hmsg').innerHTML = '<div class="box" style="margin-top:12px"><h3>Contrato para ' + G.esc(s.fn + ' ' + s.ln) + '</h3><div class="row" style="align-items:flex-end"><label class="small">Sueldo semanal<br><input type="number" id="hw" step="100" value="' + d + '" style="width:130px"></label><label class="small">Años<br><select id="hy"><option>1</option><option selected>2</option><option>3</option></select></label><button class="pri" id="hok">Proponer</button></div><div id="hr"></div></div>';
      $('#hok').onclick = function () {
        var r = G.offerStaff(s.id, Math.round(+$('#hw').value), +$('#hy').value);
        $('#hr').innerHTML = '<div class="note ' + (r.ok ? 'ok' : 'err') + '">' + G.esc(r.msg) + '</div>';
        if (r.ask) $('#hw').value = r.ask;
        if (r.ok) { $('#hok').disabled = true; U.render(); }
      };
    };
  });
};

/* ---------- COPA LIBERTADORES Y COPA SUDAMERICANA ---------- */
// leyenda de la columna Copa de la tabla anual
U.cupoNote = function () {
  var S = G.S, pj = G.conmProjection(); if (!pj) return '<p class="small mute">Cuando arranque la temporada se marca qué puestos van a la ' + G.INTL_NAME + ' y a la ' + G.SUD_NAME + '.</p>';
  var inT = G.sortedTable('AN').map(function (r) { return r.id; });
  var champ = pj.LIB.filter(function (id) { return inT.indexOf(id) >= 0 && /^campe/.test(pj.why[id] || ''); }).map(function (id) { return G.esc(S.clubs[id].n) + ' (' + G.esc(pj.why[id]) + ')'; });
  var out = pj.LIB.concat(pj.LIBP, pj.SUD).filter(function (id) { return inT.indexOf(id) < 0; }).map(function (id) { return G.esc(S.clubs[id].n) + ' (' + G.esc(pj.why[id]) + ')'; });
  return '<p class="small"><b>Copa: si la temporada terminara hoy.</b> <span class="tag cup lib">' + G.esc(G.INTL_SHORT) + '</span> fase de grupos · <span class="tag cup sud">' + G.esc(G.SUD_SHORT) + '</span> fase de grupos.</p>' +
    '<p class="small mute">Los campeones del Apertura, del Clausura y de la ' + G.CUP_NAME + ' tienen cupo asegurado en la ' + G.INTL_NAME + ' (si el de la Copa ya estaba clasificado, va el subcampeón) y el resto se completa con la tabla anual, sin contar a los que hoy descenderían' + (pj.pending.length ? '. Falta definir: ' + pj.pending.join(', ') + ' (cuando haya campeón, los cupos de la tabla se corren)' : '') + '.' + (champ.length ? ' Por título: ' + champ.join(', ') + '.' : '') + (out.length ? ' Fuera de esta tabla también clasifica: ' + out.join(', ') + '.' : '') + '</p>';
};
U.conmOf = function (cid) {
  var S = G.S, C = S.conm; if (!C) return 'No clasificó';
  var inG = function (comp) { return C[comp].groups.some(function (g) { return g.indexOf(cid) >= 0; }) || C[comp].direct && C[comp].direct.indexOf(cid) >= 0; };
  return inG('LIB') ? G.INTL_SHORT : inG('SUD') ? G.SUD_SHORT : S.fixtures.some(function (f) { return f.comp === 'LIB' && f.stage === 'p' && (f.h === cid || f.a === cid); }) ? G.INTL_SHORT + ' (Fase 3)' : 'No clasificó';
};
U.conmView = function (comp) {
  var S = G.S, C = S.conm && S.conm[comp], name = G.conmName(comp);
  var info = comp === 'LIB' ? '32 clubes en 8 grupos de 4, todos contra todos ida y vuelta. Los dos primeros de cada grupo van a octavos de final; los terceros pasan a los playoffs de la ' + G.SUD_NAME + '. Antes se juega la Fase 3: los ganadores entran a los grupos y los perdedores van a la ' + G.SUD_NAME + '. Llaves a ida y vuelta (si el global queda igualado, penales); final única en cancha neutral.<br>Cupos argentinos, todos directo a la fase de grupos: campeones del ' + G.COMP_NAMES.AP + ', del ' + G.COMP_NAMES.CL + ' y de la ' + G.CUP_NAME + ' (si ya estaba clasificado, el subcampeón) y del 1º al 3º de la tabla anual, corriéndose si un campeón ya estaba entre ellos, más el campeón argentino de la ' + G.INTL_NAME + ' o la ' + G.SUD_NAME + '.'
    : '32 clubes en 8 grupos de 4, todos contra todos ida y vuelta. Los primeros de cada grupo van a octavos de final; los segundos juegan un playoff contra los terceros de la ' + G.INTL_NAME + '. Llaves a ida y vuelta (si el global queda igualado, penales); final única en cancha neutral.<br>Cupos argentinos: los seis siguientes de la tabla anual que no van a la ' + G.INTL_NAME + ' (normalmente del 4º al 9º).';
  if (!C || C.skip) return '<p class="mute">La ' + name + ' arranca la próxima temporada.</p><p class="small mute">' + info + '</p>';
  var cl = function (id, bold) { var c = S.clubs[id]; return U.crest(c, 18) + ' ' + (bold ? '<b>' : '') + G.esc(c.n) + (bold ? '</b>' : '') + ' <span class="small mute">' + G.esc(G.leagueShort(c)) + '</span>'; };
  var html = '<p class="small mute">' + info + '</p>' + (C.champion != null ? '<p><b>Campeón: ' + G.esc(S.clubs[C.champion].n) + '</b></p>' : '');
  var ar = (C.ar || []).filter(function (id) { return S.clubs[id]; });
  if (ar.length) html += '<p class="small">Clubes argentinos: ' + ar.map(function (id) { return '<a data-c="' + id + '">' + G.esc(S.clubs[id].n) + '</a>' + (S.conm.why && S.conm.why[id] ? ' <span class="mute">(' + G.esc(S.conm.why[id]) + ')</span>' : ''); }).join(', ') + '</p>';
  var tieBox = function (stage, tie) {
    var l = S.fixtures.filter(function (f) { return f.comp === comp && f.stage === stage && f.tie === tie; }).sort(function (a, b) { return a.leg - b.leg; });
    if (!l.length) return '';
    var A = l[0].h, B = l[0].a, ga = 0, gb = 0, fin = l[1] && l[1].done;
    l.forEach(function (f) { if (f.done) { ga += f.h === A ? f.hg : f.ag; gb += f.h === B ? f.hg : f.ag; } });
    var w = fin ? l[1].tw : null;
    return '<div class="fx">' + [A, B].map(function (id, i) { return '<div class="' + (w === id ? 'w' : '') + '"><span>' + cl(id) + '</span><b>' + (l[0].done ? (i ? gb : ga) : '') + '</b></div>'; }).join('') + '<div class="small mute"><span>' + l.map(function (f) { return f.done ? '<a data-fx="' + f.id + '">' + (f.leg === 1 ? 'Ida' : 'Vuelta') + ' ' + f.hg + '-' + f.ag + (f.pen ? ' (pen ' + f.pen[0] + '-' + f.pen[1] + ')' : '') + '</a>' : (f.leg === 1 ? 'Ida' : 'Vuelta') + ' ' + G.fmtDate(f.day); }).join(' · ') + '</span></div></div>';
  };
  var col = function (stage, n, empty) { var b = ''; for (var t = 0; t < n; t++) b += tieBox(stage, t); return '<div><h3>' + G.CONM_STAGES[stage] + '</h3>' + (b || '<p class="small mute">' + empty + '</p>') + '</div>'; };
  if (comp === 'LIB' && S.fixtures.some(function (f) { return f.comp === 'LIB' && f.stage === 'p'; })) html += '<h3>Fase 3</h3><div class="bracket"><div>' + tieBox('p', 0) + '</div><div>' + tieBox('p', 1) + '</div></div>';
  if (C.groups.length) {
    html += '<div class="cgroups">' + C.groups.map(function (g, gi) {
      var t = G.conmGroupTable(comp, gi), fx = S.fixtures.filter(function (f) { return f.comp === comp && f.g === gi; }).sort(function (a, b) { return a.day - b.day; });
      return '<div class="box"><h3>Grupo ' + 'ABCDEFGH'.charAt(gi) + '</h3><table><thead><tr><th>#</th><th>Equipo</th><th class="num">PJ</th><th class="num">DG</th><th class="num">Pts</th></tr></thead><tbody>' + t.map(function (r, i) { var mk = i === 0 ? 'var(--good)' : i === 1 ? (comp === 'LIB' ? 'var(--good)' : 'var(--gold)') : i === 2 && comp === 'LIB' ? 'var(--gold)' : 'transparent'; return '<tr class="cl ' + (r.id === S.user ? 'me' : '') + '" data-c="' + r.id + '"><td style="box-shadow:inset 3px 0 ' + mk + '">' + (i + 1) + '</td><td class="nm">' + cl(r.id) + '</td><td class="num">' + r.p + '</td><td class="num">' + (r.gf - r.ga) + '</td><td class="num"><b>' + r.pts + '</b></td></tr>'; }).join('') + '</tbody></table>' +
        '<details style="margin-top:6px"><summary class="small">Partidos del grupo</summary><table class="small"><tbody>' + fx.map(function (f) { return '<tr class="' + (f.done ? 'cl' : '') + '" data-fx="' + f.id + '"><td class="mute">' + G.fmtDate(f.day) + '</td><td class="nm" style="text-align:right">' + G.esc(S.clubs[f.h].ab) + '</td><td class="num">' + (f.done ? f.hg + '-' + f.ag : 'vs') + '</td><td class="nm">' + G.esc(S.clubs[f.a].ab) + '</td></tr>'; }).join('') + '</tbody></table></details></div>';
    }).join('') + '</div><p class="small mute">Verde: avanzan a octavos. ' + (comp === 'LIB' ? 'Amarillo: el tercero pasa a los playoffs de la ' + G.SUD_NAME + '.' : 'Amarillo: el segundo juega los playoffs contra un tercero de la ' + G.INTL_NAME + '.') + '</p>';
  } else html += '<p class="small mute">El sorteo de los grupos se hace cuando termina la Fase 3 (' + G.fmtDate(S.conm.LIB.dates.p[1], true) + ').</p>';
  var fin = S.fixtures.filter(function (f) { return f.comp === comp && f.stage === 'f'; })[0];
  html += '<h3 style="margin-top:18px">Fase final</h3><div class="bracket">' + (comp === 'SUD' ? col('po', 8, 'Después de los grupos.') : '') + col('o', 8, 'Al terminar los grupos.') + col('q', 4, 'A definir.') + col('s', 2, 'A definir.') +
    '<div><h3>Final</h3>' + (fin ? '<div class="fx cl" data-fx="' + fin.id + '">' + [fin.h, fin.a].map(function (id, i) { return '<div class="' + (fin.winner === id ? 'w' : '') + '"><span>' + cl(id) + '</span><b>' + (fin.done ? (i ? fin.ag : fin.hg) : '') + '</b></div>'; }).join('') + '<div class="small mute">' + (fin.pen ? 'Penales ' + fin.pen[0] + '-' + fin.pen[1] : G.fmtDate(fin.day, true) + ' · cancha neutral') + '</div></div>' : '<p class="small mute">' + G.fmtDate(C.dates.f, true) + ', en cancha neutral.</p>') + '</div></div>';
  return html;
};

/* ---------- CANTERA: búsqueda de juveniles e inferiores ---------- */
U.yReg = 'AMBA'; U.yPos = '';
U.vCantera = function () {
  var S = G.S, c = U.uc(), A = G.acad();
  var ovrN = function (o) { return '<span class="ovr ' + G.ovrColor(o) + '">' + o + '</span>'; };
  var pot = function (p) { var t = G.yPotLabel(p.est); return '<span class="ypot t' + t + '" title="Potencial estimado: ' + G.YTIER_NAME[t].toLowerCase() + '">' + p.est[0] + '–' + p.est[1] + '</span>'; };
  var who = function (p) { return '<b>' + G.esc(G.fullname(p)) + '</b>' + (p.nat !== 'ARG' ? ' <span class="small mute">' + G.esc(G.NATS[p.nat].n) + '</span>' : '') + '<br><span class="small mute">' + (p.foot === 'I' ? 'Zurdo' : p.foot === 'A' ? 'Ambidiestro' : 'Diestro') + ' · ' + (p.h / 100).toFixed(2).replace('.', ',') + ' m · Fuerte en ' + G.strengths(p).join(', ') + '</span>'; };
  var R = G.YREG[U.yReg], busy = G.scoutsBusy(), free = G.maxScouts() - busy;
  var html = '<div class="row"><h2>Cantera</h2><span class="sp"></span><span class="small">Ojeadores ocupados <b>' + busy + '/' + G.maxScouts() + '</b> · Inferiores <b>' + A.pl.length + '/' + G.ACAD_MAX + '</b> · Caja ' + G.money(c.bal) + '</span></div>';
  html += '<p class="small mute" style="margin-top:0">Mandá ojeadores a buscar chicos de 15 a 18 años. Vuelven con candidatos y una estimación de su potencial: puede haber joyas y también chicos que no van a llegar. Los que fichás entrenan en inferiores hasta que los subís al plantel.</p>';
  html += '<div class="grid2"><div>';
  // candidatos
  html += '<div class="box"><h3>Candidatos (' + A.cands.length + ')</h3>' + (A.cands.length ? '<div class="scroll"><table class="ytab"><thead><tr><th>Pos</th><th>Juvenil</th><th class="num">Edad</th><th class="num">Nivel</th><th class="num">Potencial</th><th class="num hide-s">Vence</th><th class="yact"></th></tr></thead><tbody>' + A.cands.map(function (p) {
    var acts = '<button class="pri" data-ysign="' + p.id + '">Fichar ' + G.money(p.fee) + '</button><button data-ydrop="' + p.id + '" title="Descartar" aria-label="Descartar">✕</button>';
    return '<tr><td>' + U.pos(p.pos) + '</td><td class="nm">' + who(p) + '<div class="yacts">' + acts + '<span class="small mute">vence en ' + Math.max(0, p.exp - S.day) + ' d</span></div></td><td class="num">' + p.age + '</td><td class="num">~' + p.estNow + '</td><td class="num">' + pot(p) + '</td><td class="num hide-s small">' + Math.max(0, p.exp - S.day) + ' d</td><td class="yact">' + acts + '</td></tr>';
  }).join('') + '</tbody></table></div>' : '<p class="small mute">Todavía no hay candidatos. Mandá un ojeador a alguna región.</p>') + '</div>';
  // inferiores
  html += '<div class="box" style="margin-top:12px"><h3>Inferiores (' + A.pl.length + '/' + G.ACAD_MAX + ')</h3>' + (A.pl.length ? '<div class="scroll"><table class="ytab"><thead><tr><th>Pos</th><th>Juvenil</th><th class="num">Edad</th><th class="num">Nivel</th><th class="num">Potencial</th><th class="num hide-s">Progreso</th><th class="yact"></th></tr></thead><tbody>' + A.pl.slice().sort(function (a, b) { return b.est[1] - a.est[1]; }).map(function (p) {
    var o = G.ovr(p), d = o - (p.ovr0 || o);
    var acts = '<button class="pri" data-yup="' + p.id + '"' + (p.age < 16 ? ' disabled title="Puede subir desde los 16 años"' : '') + '>' + (p.age < 16 ? 'Sube desde los 16' : 'Subir al plantel') + '</button><button data-yrel="' + p.id + '" title="Dejar ir" aria-label="Dejar ir">✕</button>';
    return '<tr><td>' + U.pos(p.pos) + '</td><td class="nm">' + who(p) + '<div class="yacts">' + acts + (d > 0 ? '<span class="small" style="color:var(--good)">+' + d + ' desde que llegó</span>' : '') + '</div></td><td class="num">' + p.age + '</td><td class="num">' + ovrN(o) + '</td><td class="num">' + pot(p) + '</td><td class="num hide-s small">' + (d > 0 ? '<b style="color:var(--good)">+' + d + '</b>' : '=') + '</td><td class="yact">' + acts + '</td></tr>';
  }).join('') + '</tbody></table></div>' : '<p class="small mute">No hay juveniles en inferiores. Fichá a alguno de los candidatos.</p>') +
    '<p class="small mute" style="margin-bottom:0">Entrenan toda la semana y mejoran más con buenas instalaciones, un buen entrenador de campo, el coordinador de inferiores y el nivel de la cantera del club (se sube en las reuniones con la directiva). Desde los 16 años pueden subir al plantel; al cumplir 19 suben solos.</p></div>';
  html += '</div><div>';
  // enviar ojeador
  html += '<div class="box"><h3>Enviar un ojeador</h3><label class="small">Región<br><select id="yreg" style="width:100%">' + G.YREG_KEYS.map(function (k) { return '<option value="' + k + '"' + (U.yReg === k ? ' selected' : '') + '>' + G.esc(G.YREG[k].n) + '</option>'; }).join('') + '</select></label>' +
    '<p class="small mute" style="margin:6px 0 10px">' + G.esc(R.info) + ' Viaje: ' + G.money(R.cost) + ' · unos ' + G.yMissionDays(U.yReg) + ' días.</p>' +
    '<label class="small">Posición<br><select id="ypos" style="width:100%"><option value="">Cualquiera</option>' + G.POS.map(function (k) { return '<option value="' + k + '"' + (U.yPos === k ? ' selected' : '') + '>' + G.esc(G.POS_NAME[k]) + '</option>'; }).join('') + '</select></label>' +
    '<button class="pri" id="ygo" style="width:100%;margin-top:12px"' + (free <= 0 ? ' disabled' : '') + '>' + (free <= 0 ? 'Todos los ojeadores están ocupados' : 'Enviar ojeador (' + G.money(R.cost) + ')') + '</button></div>';
  // misiones en curso
  html += '<div class="box" style="margin-top:12px"><h3>Búsquedas en curso</h3>' + (A.ms.length ? A.ms.map(function (m) { return '<div class="row small" style="margin-bottom:6px"><span>' + G.esc(G.YREG[m.reg].n) + ' · ' + (m.pos ? G.esc(G.POS_NAME[m.pos]) : 'cualquier posición') + '</span><span class="sp"></span><span>' + m.d + ' días</span></div>'; }).join('') : '<p class="small mute">Ningún ojeador está buscando juveniles.</p>') +
    (S.scouts.length ? '<p class="small mute" style="margin-bottom:0">Otros ' + S.scouts.length + ' ojeadores siguen jugadores del mercado (Fichajes).</p>' : '') + '</div>';
  html += '<div class="box" style="margin-top:12px"><h3>Cómo leer el informe</h3><ul class="small" style="margin:0;padding-left:18px"><li><b>Nivel</b>: valoración actual aproximada del chico.</li><li><b>Potencial</b>: rango donde el ojeador cree que puede llegar. ' + G.YTIER_NAME.map(function (n, i) { return '<span class="ypot t' + i + '">' + n + '</span>'; }).join(' ') + '</li><li>El rango es más preciso con un jefe de ojeadores con buen juicio de potencial, y con más contactos vuelve antes y con más chicos.</li><li>Es una estimación: algunos superan lo esperado y otros se quedan cortos.</li></ul></div>';
  html += '</div></div>';
  $('#view').innerHTML = html;
  $('#yreg').onchange = function () { U.yReg = this.value; U.vCantera(); };
  $('#ypos').onchange = function () { U.yPos = this.value; };
  $('#ygo').onclick = function () { var e = G.startYouthScout(U.yReg, U.yPos); U.toast(e || 'El ojeador salió hacia ' + G.esc(G.YREG[U.yReg].n) + '.'); if (!e) U.render(); };
  var act = function (sel, fn, ok) { document.querySelectorAll(sel).forEach(function (b) { b.onclick = function () { var id = +b.getAttribute(sel.slice(1, -1)); var e = fn(id); if (e) return U.toast(e); if (ok) U.toast(ok); U.render(); }; }); };
  act('[data-ysign]', G.signYouth, 'Juvenil fichado: ya entrena en inferiores.');
  act('[data-ydrop]', function (id) { G.dropYouthCand(id); return null; });
  act('[data-yup]', G.promoteYouth, 'Subió al plantel con contrato de juvenil.');
  act('[data-yrel]', function (id) { G.releaseYouth(id); return null; }, 'El juvenil dejó el club.');
};
