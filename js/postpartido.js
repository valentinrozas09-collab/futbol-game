/* Post-partido: análisis de por qué se ganó o se perdió (con los números del partido), qué conviene entrenar
   (con un botón que lo agrega al plan de la semana) y la conferencia de prensa después del partido. */
G.TY_NAME = { through: 'pases entre líneas', cross: 'centros', long: 'remates de afuera', dribble: 'jugadas individuales', press: 'presión alta (robos en salida)', counter: 'contragolpes', corner: 'córners', fk: 'tiros libres', pen: 'penales' };
G.matchAnalysis = function (fx, m) {
  var S = G.S, ui = fx.h === S.user ? 0 : 1, oi = 1 - ui, st = m.st, us = m.sides[ui], op = m.sides[oi];
  var gf = m.score[ui], ga = m.score[oi], xf = st[ui].xg, xa = st[oi].xg, ty = m.ty || [{}, {}];
  var why = [], fix = [], add = function (a, t) { a.push(t); }, late = [];
  var res = gf > ga ? 'G' : gf < ga ? 'P' : 'E';
  var ucl = S.clubs[S.user];
  if (G.staffOf && G.staffOf(ucl, 'AN') && G.sv(ucl, 'AN', 'dat') >= 10) { // datos del analista
    var rr = us.on.concat(us.gone).filter(function (s) { return s.off - s.on >= 30; }).sort(function (a, b) { return b.rt - a.rt; });
    if (rr.length >= 2) add(late, 'Datos del analista: el más sólido fue ' + G.esc(G.pname(S.players[rr[0].id])) + ' (' + rr[0].rt.toFixed(1) + ') y el que más sufrió, ' + G.esc(G.pname(S.players[rr[rr.length - 1].id])) + ' (' + rr[rr.length - 1].rt.toFixed(1) + ', ' + rr[rr.length - 1].pos + ').' + (st[oi].sh > st[ui].sh + 5 ? ' Nos remataron ' + st[oi].sh + ' veces: el bloque quedó largo.' : ''));
  }
  var xpl = S.plan && S.plan.fx === fx.id && S.plan.exploit;
  if (xpl && xpl.length && G.SCOUT_TRAITS) { var okX = xpl.filter(function (e) { return e.real; }), badX = xpl.filter(function (e) { return !e.real; }); add(late, (okX.length ? 'Plan contra sus debilidades: ' + okX.map(function (e) { return G.SCOUT_TRAITS[e.k].ex.toLowerCase(); }).join(' y ') + '.' : '') + (badX.length ? ' El informe se equivocó: ' + badX.map(function (e) { return G.SCOUT_TRAITS[e.k].ex.toLowerCase(); }).join(' y ') + ' no tenía sentido contra este rival (un mejor analista evita esos errores).' : '')); }
  if (op.tac.studied && G.STUDY_TRAITS) { var stT = op.tac.studied.map(function (k) { return G.STUDY_TRAITS[k].n.toLowerCase(); }).join(' y '); add(late, res === 'P' ? 'El rival te tenía estudiado: preparó el partido contra tu ' + stT + ' y le salió. Conviene variar el planteo unas fechas.' : 'El rival te tenía estudiado (preparó el partido contra tu ' + stT + '), y aun así ' + (res === 'G' ? 'lo ganaste.' : 'sacaste un punto.')); }
  // 1) merecimiento: goles contra xG (siempre "tuyo" primero, y el texto según quién generó más)
  var xs = '(xG: vos ' + xf.toFixed(2) + ', rival ' + xa.toFixed(2) + ')', dx = xf - xa, close = Math.abs(dx) < 0.3;
  if (res === 'G') add(why, dx >= 0.3 ? 'Victoria merecida: generaste más y mejores situaciones ' + xs + '.' : close ? 'Partido parejo en situaciones ' + xs + ': lo ganaste por aprovechar mejor las que tuviste.' : 'Ganaste con eficacia más que con juego: el rival generó más ' + xs + '. Tu arquero y tu puntería hicieron la diferencia.');
  else if (res === 'P') add(why, dx <= -0.3 ? 'El rival fue superior: generó más y mejores situaciones ' + xs + '.' : close ? 'Partido parejo en situaciones ' + xs + ': el rival aprovechó mejor las suyas.' : 'Mereciste más: generaste más que el rival ' + xs + ' pero no la metiste. Fue falta de definición, no de juego.');
  else add(why, close ? 'Partido parejo, el empate refleja lo que pasó ' + xs + '.' : dx > 0 ? 'Dejaste pasar la chance: generaste más ' + xs + ' y no lo pudiste ganar.' : 'El empate te sirve: el rival generó más ' + xs + '.');
  // 2) de dónde salieron los goles
  var srcF = Object.keys(ty[ui]).filter(function (k) { return ty[ui][k].g; }), srcA = Object.keys(ty[oi]).filter(function (k) { return ty[oi][k].g; });
  if (srcF.length) add(why, 'Tus goles llegaron por ' + srcF.map(function (k) { return G.TY_NAME[k] + (ty[ui][k].g > 1 ? ' (' + ty[ui][k].g + ')' : ''); }).join(', ') + '.');
  if (srcA.length) add(why, 'Te hicieron goles por ' + srcA.map(function (k) { return G.TY_NAME[k] + (ty[oi][k].g > 1 ? ' (' + ty[oi][k].g + ')' : ''); }).join(', ') + '.');
  // 3) definición
  if (st[ui].sh >= 8 && st[ui].sot / st[ui].sh < 0.3) { add(why, 'Mala puntería: ' + st[ui].sot + ' remates al arco de ' + st[ui].sh + '.'); add(fix, ['ATA', 'Ataque y definición', 'Tus delanteros erraron demasiado: ' + st[ui].sot + ' al arco de ' + st[ui].sh + ' remates.']); }
  else if (res !== 'G' && xf - gf > 0.9) add(fix, ['ATA', 'Ataque y definición', 'Generaste ' + xf.toFixed(2) + ' de xG y convertiste ' + gf + '.']);
  // 4) pelota parada y transiciones en contra
  var spA = ['corner', 'fk'].reduce(function (s, k) { return s + (ty[oi][k] ? ty[oi][k].g : 0); }, 0);
  if (spA) add(fix, ['DEF', 'Defensa y pelota parada', 'Te convirtieron ' + spA + ' de pelota parada.']);
  var trA = ['counter', 'press'].reduce(function (s, k) { return s + (ty[oi][k] ? ty[oi][k].sh : 0); }, 0);
  if (trA >= 3) {
    var tac = us.tac;
    add(why, 'El rival te lastimó en transición: ' + trA + ' remates de contra o robando en tu salida.' + (G.openness(tac) > 0.5 ? ' Tu equipo jugó muy abierto (línea alta y mentalidad ofensiva).' : tac.pass === 0 && op.tac.press === 2 ? ' Tu salida corta contra su presión alta fue un riesgo.' : ''));
    add(fix, ['TAC', 'Trabajo táctico', 'Ordenar las transiciones defensivas: te llegaron ' + trA + ' veces de contra o robando en salida.']);
  }
  // 5) dominio y estilo
  var poss = m.poss ? Math.round(m.poss[ui]) : null;
  if (poss != null) {
    if (poss <= 40 && us.tac.pass === 0) add(why, 'Planteaste un juego de pase corto pero tuviste solo el ' + poss + '% de la pelota: el rival te la quitó.');
    else if (poss >= 60 && xf < 1) add(why, 'Tuviste la pelota (' + poss + '%) pero no lastimaste: mucha posesión sin profundidad.');
  }
  var mine = G.styleRate(us.tac, op.tac), theirs = G.styleRate(op.tac, us.tac);
  if (theirs > mine * 1.15) add(why, 'El planteo del rival le sacó ventaja al tuyo: su estilo genera más contra el tuyo que al revés. Revisá el consejo del asistente en la previa.');
  else if (mine > theirs * 1.15) add(why, 'Tu planteo le ganó la pulseada táctica al del rival.');
  // 6) físico
  var cond = us.on.reduce(function (s, x) { return s + x.cond; }, 0) / us.on.length;
  if (cond < 55) { add(why, 'El equipo terminó fundido (estado físico medio ' + Math.round(cond) + '%).'); add(fix, [cond < 45 ? 'REC' : 'FIS', cond < 45 ? 'Recuperación física' : 'Resistencia y fuerza', 'El equipo terminó con ' + Math.round(cond) + '% de físico: ' + (cond < 45 ? 'conviene recuperar antes de cargar' : 'falta resistencia') + '.']); }
  // 7) tarjetas
  var rc = m.ev.filter(function (e) { return e.t === 'rc' && e.s === ui; }).length;
  if (rc) add(why, 'Jugaste con uno menos ' + (rc > 1 ? '(dos expulsados)' : 'por una expulsión') + ', y eso pesó.');
  if (!fix.length) add(fix, res === 'G' ? ['PRE', 'Preparación del partido', 'El equipo funciona: mantené la base y prepará bien el próximo rival.'] : ['TAC', 'Trabajo táctico', 'Afinar el sistema: más familiaridad con la formación.']);
  return { res: res, why: why.concat(late), fix: fix.slice(0, 2) };
};
// agrega una sesión al primer día libre de entrenamiento de la semana
G.planSession = function (code) {
  var S = G.S, c = S.clubs[S.user];
  for (var d = S.day + 1; d <= S.day + 7; d++) {
    var a = G.sessionOf(c, d);
    if (a === 'PAR' || a === 'PRE' || a === 'DES' || a === code) continue;
    if (G.sessionOf(c, d - 1) === 'PAR') continue; // el día después del partido es de recuperación
    c.planOv = c.planOv || {}; c.planOv[d] = code;
    return d;
  }
  return null;
};

/* ---------- conferencia de prensa post-partido ---------- */
G.POSTPRESS = {
  G: { q: '¿Qué te dejó la victoria?', a: [['El mérito es de los jugadores, dejaron todo.', 4, 0, ''], ['Ganamos, pero hay mucho para corregir.', 1, 1, ''], ['Era lo que esperábamos: somos superiores.', 2, -1, 'soberbia']] },
  E: { q: 'Un empate con sabor a poco. ¿Cómo lo ves?', a: [['El equipo hizo un buen partido, faltó la última puntada.', 2, 0, ''], ['No me gustó, tenemos que ser más agresivos.', -1, 1, ''], ['El árbitro nos perjudicó en jugadas clave.', 1, -1, 'multa']] },
  P: { q: 'Duro golpe. ¿Qué falló?', a: [['La responsabilidad es mía, me equivoqué en el planteo.', 3, -1, ''], ['Algunos no estuvieron a la altura, voy a tomar decisiones.', -4, 1, 'aviso'], ['Fue un accidente, el equipo está bien.', 1, -0.5, '']] }
};
G.applyPostPress = function (fx, res, i) {
  var S = G.S, c = S.clubs[S.user], Q = G.POSTPRESS[res], a = Q.a[i], out = [];
  if (fx.post) return '';
  fx.post = a[0];
  G.squadOf(c).forEach(function (p) { p.morale = G.clamp(p.morale + a[1] * (0.7 + G.rand() * 0.6), 5, 100); });
  c.conf = G.clamp(c.conf + a[2], 0, 100);
  if (a[1] >= 3) out.push('El plantel valoró tus palabras.'); else if (a[1] < 0) out.push('En el vestuario no cayó bien que los señales.');
  if (a[2] > 0) out.push('La directiva comparte tu exigencia.'); else if (a[2] < 0) out.push('La directiva esperaba otra postura.');
  if (a[3] === 'multa') { var fine = Math.round((15000 + c.rep * 500) / 1000) * 1000; G.expense(c, 'Multas', fine); out.push('La liga te multó con ' + G.money(fine) + ' por criticar al árbitro.'); }
  if (a[3] === 'soberbia') { c.nextOppMot = 1; out.push('El próximo rival va a usar tus palabras como motivación.'); }
  if (a[3] === 'aviso') { var g = G.vestState ? G.vestState() : null; if (g) g.auth = Math.min(100, g.auth + 3); out.push('El mensaje es claro: los que no rinden saben que pueden salir del equipo.'); }
  if (S.manager) S.manager.press = (S.manager.press || 0) + 1;
  return out.join(' ') || 'Declaraciones sin mayores repercusiones.';
};
U.postMatchHtml = function (fx, m) {
  var an = G.matchAnalysis(fx, m), Q = G.POSTPRESS[an.res];
  var h = '<div class="box" style="margin-top:12px"><h3>Análisis del partido</h3><ul class="small" style="margin:0;padding-left:18px">' + an.why.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>' +
    '<h3 style="margin-top:10px">Qué entrenar</h3>' + an.fix.map(function (f, i) { return '<div class="row small" style="align-items:center;margin-bottom:4px"><span style="flex:1"><b>' + f[1] + ':</b> ' + f[2] + '</span><button class="small" data-pf="' + f[0] + '">Agregar al plan</button></div>'; }).join('') + '</div>';
  h += '<div class="box" style="margin-top:12px"><h3>Conferencia de prensa</h3><div id="ppress"><p class="small"><i>' + Q.q + '</i></p>' + Q.a.map(function (a, i) { return '<button class="small" data-pp="' + i + '" style="display:block;width:100%;text-align:left;margin:0 0 6px;min-height:0">' + G.esc(a[0]) + '</button>'; }).join('') + '<button class="small" data-pp="skip" style="min-height:0">No hablar</button></div></div>';
  return { html: h, an: an };
};
U.bindPostMatch = function (fx, an) {
  document.querySelectorAll('[data-pf]').forEach(function (b) { b.onclick = function () { var d = G.planSession(b.dataset.pf); b.disabled = true; b.textContent = d ? 'Agregado: ' + G.fmtDate(d) : 'Sin días libres'; }; });
  document.querySelectorAll('[data-pp]').forEach(function (b) { b.onclick = function () {
    var r = b.dataset.pp === 'skip' ? (fx.post = '-', G.S.clubs[G.S.user].conf = Math.max(0, G.S.clubs[G.S.user].conf - 0.5), 'No hablaste con la prensa. A la directiva no le gustó del todo.') : G.applyPostPress(fx, an.res, +b.dataset.pp);
    $('#ppress').innerHTML = '<div class="note">' + G.esc(r) + '</div>';
  }; });
};
