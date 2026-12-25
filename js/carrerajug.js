/* Carrera de jugador en minutos.
   Modo rápido, aparte de la partida de DT: creás un pibe de 17 años en las inferiores de un club del mundo del
   juego y su carrera pasa temporada por temporada. En cada una llegan dos situaciones con opciones (entrenar de
   más, el representante, la fiesta antes del clásico, el DT que no te pone, la lesión antes de la final…) y
   después se juega la temporada: según tu nivel contra el del plantel sos titular, rotación o suplente, y de ahí
   salen los partidos, los goles, el promedio y los títulos. Al final de cada año llegan ofertas (otros clubes,
   préstamos, Europa, la vuelta a casa) y, si te va muy bien, la Selección. Se retira entre los 33 y los 40 (o
   cuando quieras) y queda el resumen de la carrera. Desde ahí se puede empezar una partida de DT con ese mismo
   personaje. La carrera no se guarda: está pensada para jugarse de una vez. */

G.CJ = null;
G.CJ_GOALS = { POR: 0, DFC: 0.05, LD: 0.05, LI: 0.05, MCD: 0.06, MC: 0.12, MD: 0.18, MI: 0.18, MCO: 0.26, ED: 0.28, EI: 0.28, DC: 0.42 };
G.CJ_AST = { POR: 0.01, DFC: 0.03, LD: 0.1, LI: 0.1, MCD: 0.06, MC: 0.14, MD: 0.18, MI: 0.18, MCO: 0.28, ED: 0.22, EI: 0.22, DC: 0.14 };
G.CJ_EU = [
  { t: 1, n: 'un club chico', str: 70 }, { t: 2, n: 'un club de mitad de tabla', str: 76 }, { t: 3, n: 'un grande', str: 83 }
];
G.cjClubName = function (k) { var C = G.CJ; return k.eu ? (k.eu.n + ' de ' + k.country) : G.S.clubs[k.id].n; };
G.cjStr = function (k) { return k.eu ? k.eu.str : G.clubStrength(G.S.clubs[k.id]); };
G.cjLeague = function (k) { return k.eu ? 'Liga de ' + k.country : G.LEAGUES[G.S.clubs[k.id].div].n; };

/* ---------- situaciones ---------- */
// cada una: cuándo puede aparecer, texto y opciones [texto, efecto(C) -> frase]
G.CJ_EV = [
  { k: 'extra', when: function (C) { return C.age <= 22; }, t: 'El preparador físico te ofrece quedarte después de cada entrenamiento a hacer doble turno.',
    o: [['Doble turno todo el año', function (C) { C.train = 1.35; C.injR += 0.08; return 'Te rompiste el lomo entrenando. El cuerpo lo va a sentir.'; }],
        ['Lo normal, sin pasarme', function (C) { C.train = 1; return 'Seguiste con la rutina del plantel.'; }]] },
  { k: 'rep', when: function (C) { return !C.agent && C.ovr >= 55; }, t: 'Dos representantes te quieren: uno grande, con muchos jugadores en Europa, y otro del barrio, que te conoce desde el baby.',
    o: [['Firmar con el grande', function (C) { C.agent = 'big'; return 'Ahora tenés un representante con contactos: van a llegar más ofertas, también de afuera.'; }],
        ['Firmar con el del barrio', function (C) { C.agent = 'barrio'; C.loyal += 6; return 'Te quedaste con el de siempre. En el club lo valoran.'; }],
        ['Seguir sin representante', function (C) { return 'Por ahora te arreglás solo.'; }]] },
  { k: 'fiesta', when: function (C) { return C.age >= 18 && C.age <= 28; }, t: 'La noche antes del clásico te invitan a un cumpleaños en un boliche. Van varios compañeros.',
    o: [['Ir un rato', function (C) { if (G.rand() < 0.45) { C.trust -= 12; C.fame += 2; return 'Salieron fotos en las redes. El DT te sacó del equipo para el clásico.'; } C.fame += 1; return 'Nadie se enteró. Por esta vez.'; }],
        ['Quedarme en casa', function (C) { C.trust += 4; return 'Llegaste descansado. El DT lo nota.'; }]] },
  { k: 'pos', when: function (C) { return C.role === 'sup' && C.age <= 25 && C.pos !== 'POR'; }, t: 'El DT te dice que en tu puesto no vas a jugar, pero que te ve en otro lugar de la cancha.',
    o: [['Aceptar el cambio de puesto', function (C) { C.trust += 14; C.posOff = 1; return 'Vas a tener minutos, aunque no en tu puesto: rendís un poco menos.'; }],
        ['Pelear por mi lugar', function (C) { C.trust -= 3; C.train += 0.1; return 'Te quedaste peleando el puesto. Entrenás con bronca.'; }]] },
  { k: 'prensa', when: function (C) { return C.role !== 'tit' && C.age >= 19; }, t: 'Un periodista te pregunta en la zona mixta por qué no jugás.',
    o: [['"Pregúntenle al DT"', function (C) { C.trust -= 15; C.fame += 2; C.wantOut = 1; return 'El DT leyó tus declaraciones. Se cortó la relación: el club te va a escuchar ofertas.'; }],
        ['"Estoy para lo que me necesite"', function (C) { C.trust += 6; return 'Respuesta de profesional. Sumás con el cuerpo técnico.'; }]] },
  { k: 'clasico', when: function (C) { return C.role === 'tit' && !C.cur.eu && G.CJ_GOALS[C.pos] >= 0.12; }, t: 'Le hacés un gol al rival de toda la vida. ¿Cómo lo gritás?',
    o: [['Corriendo hacia la tribuna rival', function (C) { C.fame += 5; C.loyal += 6; if (G.rand() < 0.4) { C.susp = 2; return 'La hinchada te ama, pero te sancionaron dos fechas.'; } return 'La hinchada te ama. Ya sos uno de ellos.'; }],
        ['Abrazado con tus compañeros', function (C) { C.trust += 3; C.fame += 2; return 'Festejo con el grupo. Golazo y nada más.'; }]] },
  { k: 'lesion', when: function (C) { return C.role === 'tit' && C.age >= 20; }, t: 'Una semana antes de la final tenés una molestia muscular. El médico dice que es riesgoso.',
    o: [['Infiltrarme y jugar', function (C) { C.finalBoost = 0.12; C.injR += 0.25; return 'Vas a jugar la final como sea. El cuerpo pasa factura después.'; }],
        ['Parar y recuperarme', function (C) { C.finalBoost = -0.05; return 'Te perdés la final, pero cuidás la carrera.'; }]] },
  { k: 'renov', when: function (C) { return C.yrsHere >= 2 && C.role === 'tit'; }, t: 'Tu club te ofrece renovar por cuatro años con aumento.',
    o: [['Renovar', function (C) { C.loyal += 8; C.lockYrs = 2; return 'Renovaste. Las ofertas van a tener que esperar dos años.'; }],
        ['Esperar ofertas', function (C) { C.loyal -= 4; return 'Le dijiste al club que preferís esperar. A la hinchada no le gustó.'; }]] },
  { k: 'cap', when: function (C) { return C.age >= 26 && C.yrsHere >= 3 && C.role === 'tit' && !C.capt; }, t: 'El DT te quiere dar la cinta de capitán.',
    o: [['Aceptar', function (C) { C.capt = 1; C.trust += 8; C.loyal += 5; return 'Sos el capitán. Más responsabilidad, más respeto.'; }],
        ['Prefiero que la tenga otro', function (C) { return 'Seguís siendo uno más del grupo.'; }]] },
  { k: 'veterano', when: function (C) { return C.age >= 31; }, t: 'Pasaste los 30. El preparador físico te propone un plan para cuidarte.',
    o: [['Cuidarme al máximo (dieta, descanso, menos boliche)', function (C) { C.care = 1; return 'Te cuidás como nunca. Las piernas lo agradecen.'; }],
        ['Seguir como siempre', function (C) { C.care = 0; return 'Seguís a tu ritmo.'; }]] },
  { k: 'frio', when: function (C) { return C.cur.eu && C.yrsHere === 0; }, t: 'Primer invierno en Europa. No entendés el idioma, hace frío y extrañás.',
    o: [['Clases de idioma y salir con los compañeros', function (C) { C.trust += 8; return 'Te adaptaste. Ya te ríen los chistes en el vestuario.'; }],
        ['Encerrarme y pensar en volver', function (C) { C.trust -= 8; C.train -= 0.15; C.homeSick = 1; return 'Te cuesta mucho. En el club lo notan.'; }]] },
  { k: 'barrio', when: function (C) { return C.fame >= 30 && C.age >= 23; }, t: 'En tu barrio te piden que pongas tu nombre a una escuelita de fútbol.',
    o: [['Ponerla y ir cuando puedo', function (C) { C.fame += 3; C.loyal += 3; return 'La escuelita lleva tu nombre. Los pibes te esperan los lunes.'; }],
        ['Ahora no, estoy enfocado', function (C) { C.train += 0.05; return 'Foco total en el fútbol.'; }]] }
];

/* ---------- temporada ---------- */
G.cjRole = function (C) {
  var d = C.ovr - (C.posOff ? 2 : 0) - G.cjStr(C.cur) + C.trust / 10;
  return d >= -1 ? 'tit' : d >= -6 ? 'rot' : 'sup';
};
G.CJ_ROLE = { tit: 'Titular', rot: 'Rotación', sup: 'Suplente' };
G.cjSeason = function () {
  var C = G.CJ, k = C.cur, str = G.cjStr(k), role = G.cjRole(C), y = C.year;
  C.role = role;
  var games = k.eu ? 38 : G.S.clubs[k.id].div === 4 ? 30 : 38, share = { tit: 0.86, rot: 0.48, sup: 0.14 }[role];
  var inj = G.rand() < 0.12 + C.injR + (C.age >= 31 && !C.care ? 0.1 : 0) ? G.rf(0.1, 0.45) : 0;
  if (C.susp) { share *= 0.95; C.susp = 0; }
  var pj = Math.max(0, Math.round(games * share * (1 - inj))), min = pj * (role === 'tit' ? 84 : role === 'rot' ? 60 : 30);
  var lvl = G.clamp((C.ovr - (C.posOff ? 2 : 0) - str + 10) / 10, 0.4, 1.5);
  var gl = Math.round(min / 90 * (C.posOff ? 0.06 : G.CJ_GOALS[C.pos]) * lvl * G.rf(0.7, 1.3));
  var as = Math.round(min / 90 * G.CJ_AST[C.pos] * lvl * G.rf(0.7, 1.3));
  var rt = pj ? G.clamp(6.45 + (C.ovr - str) * 0.055 + (gl / Math.max(1, pj)) * 1.2 + G.rf(-0.25, 0.25), 5.6, 8.6) : 0;
  // cómo le fue al equipo
  var tit = [], pos;
  if (k.eu) {
    var pc = { 1: 0.004, 2: 0.03, 3: 0.32 }[k.eu.t] + (role === 'tit' ? 0.03 : 0);
    pos = G.rand() < pc ? 1 : k.eu.t === 3 ? G.ri(2, 4) : k.eu.t === 2 ? G.ri(6, 13) : G.ri(10, 18);
    if (pos === 1) tit.push('Liga de ' + k.country);
    if (k.eu.t === 3 && G.rand() < 0.1 + (C.finalBoost || 0)) tit.push('Copa de Europa');
  } else {
    var c = G.S.clubs[k.id], rivals = G.S.clubs.filter(function (x) { return x.div === c.div; });
    var me = str + (role === 'tit' ? (C.ovr - str) * 0.12 : 0) + G.rf(-3, 3);
    pos = 1 + rivals.filter(function (x) { return x.id !== c.id && G.clubStrength(x) + G.rf(-3, 3) > me; }).length;
    if (pos === 1) tit.push(c.div === 0 ? 'Campeonato de Primera' : c.div === 1 ? 'Primera Nacional (ascenso)' : 'Campeonato de la ' + G.LEAGUES[c.div].n);
    if (c.div === 0 && G.rand() < 0.02 + (str - 62) * 0.008 + (C.finalBoost || 0)) tit.push('Copa Libertadores');
    if (G.rand() < 0.05 + (C.finalBoost || 0) * 0.5) tit.push(G.CUP_NAME);
  }
  if (role === 'sup' && pj < 6) tit = tit.map(function (t) { return t + ' (casi sin jugar)'; });
  // Selección
  var sel = null;
  if (C.ovr >= 75 && rt >= 6.8 && pj >= 15 && G.rand() < 0.35 + (C.ovr - 75) * 0.07) {
    sel = { pj: G.ri(3, 8), g: 0 }; sel.g = Math.round(sel.pj * G.CJ_GOALS[C.pos] * 0.8 * G.rf(0.5, 1.4));
    if ((y - 2026) % 4 === 0) { var r = G.rand() + (C.ovr - 80) * 0.03 + (C.finalBoost || 0); sel.wc = r > 0.86 ? 'Campeón del mundo' : r > 0.68 ? 'Finalista del Mundial' : r > 0.4 ? 'Cuartos de final del Mundial' : 'Eliminado en el Mundial'; if (r > 0.86) tit.push('Mundial con la Selección'); }
    C.caps += sel.pj; C.selG += sel.g;
  }
  // crecimiento
  var o0 = C.ovr, minF = 0.55 + 0.45 * Math.min(1, min / 2600);
  if (C.age <= 23) C.ovr += Math.max(0, (C.pa - C.ovr) * 0.17 * minF * C.train * G.rf(0.7, 1.25));
  else if (C.age <= 28) C.ovr += Math.max(0, (C.pa - C.ovr) * 0.09 * minF * C.train) + G.rf(-0.5, 0.8);
  else if (C.age <= 30) C.ovr += G.rf(-1, 0.5);
  else C.ovr -= G.rf(1.2, 3.2) * (C.care ? 0.55 : 1);
  if (inj > 0.3 && G.rand() < 0.3) C.ovr -= G.rf(1, 3);
  C.ovr = Math.round(G.clamp(C.ovr, 35, 95) * 10) / 10;
  C.fame = G.clamp(C.fame + gl * 0.3 + tit.length * 6 + (sel ? 5 : 0) + (rt >= 7.2 ? 3 : 0) - 2, 0, 100);
  var row = { y: y, age: C.age, club: G.cjClubName(k), lg: G.cjLeague(k), role: role, pj: pj, g: gl, a: as, rt: rt, pos: pos, tit: tit, sel: sel, inj: inj, d: Math.round(C.ovr - o0) };
  C.hist.push(row); C.titles = C.titles.concat(tit.filter(function (t) { return !/casi sin/.test(t); }));
  C.peak = Math.max(C.peak, C.ovr); C.goals += gl; C.pjT += pj;
  C.yrsHere++; C.injR = Math.max(0, C.injR * 0.5); C.train = 1; C.finalBoost = 0; C.trust = G.clamp(C.trust * 0.6, -20, 20);
  if (C.lockYrs) C.lockYrs--;
  return row;
};

/* ---------- ofertas ---------- */
G.cjOffers = function () {
  var C = G.CJ, S = G.S, k = C.cur, str = G.cjStr(k), out = [], last = C.hist[C.hist.length - 1];
  if (C.lockYrs && !C.wantOut) return out;
  var good = last.rt >= 6.7 && last.pj >= 12;
  // clubes argentinos más fuertes (o parecidos, si querés salir)
  if (!k.eu && (good || C.wantOut)) {
    var pool = S.clubs.filter(function (c) { var s = G.clubStrength(c); return c.id !== k.id && [0, 1, 3, 4].indexOf(c.div) >= 0 && s <= C.ovr + 3 && s >= (C.wantOut ? str - 4 : str + 1); });
    G.shuffle(pool).slice(0, C.agent === 'big' ? 3 : 2).forEach(function (c) { out.push({ id: c.id, txt: c.n + ' (' + G.LEAGUES[c.div].short + ')' }); });
  }
  // Europa
  var euP = (C.agent === 'big' ? 0.75 : 0.45) * (good ? 1 : 0.3);
  if (C.ovr >= 71 && C.age <= 29 && G.rand() < euP && (!k.eu || k.eu.t < 3)) {
    var t = C.ovr >= 81 ? 3 : C.ovr >= 76 ? 2 : 1;
    if (!k.eu || t > k.eu.t) { var cty = G.pick(G.EURO_COUNTRIES); out.push({ eu: G.CJ_EU[t - 1], country: cty, txt: 'Europa: ' + G.CJ_EU[t - 1].n + ' de ' + cty }); }
  }
  // préstamo si no jugás
  if (!k.eu && last.role === 'sup' && C.age <= 22) {
    var lo = S.clubs.filter(function (c) { var s = G.clubStrength(c); return c.id !== k.id && s < C.ovr + 1 && s > C.ovr - 6; });
    if (lo.length) { var c = G.pick(lo); out.push({ id: c.id, loan: 1, txt: 'A préstamo a ' + c.n + ' (' + G.LEAGUES[c.div].short + ') por un año' }); }
  }
  // volver a casa
  if (k.eu && (C.age >= 30 || C.homeSick)) out.push({ id: C.home, home: 1, txt: 'Volver a ' + S.clubs[C.home].n + ', el club de tus amores' });
  return out;
};

/* ---------- pantallas ---------- */
U.cjWrap = function (h) { document.body.innerHTML = '<style>.start .kv div,.start .note,.start .startbox button:not(.pri){background:rgba(0,0,0,.28);color:#fff;border:1px solid rgba(255,255,255,.4)}.start .kv b,.start .kv small,.start .note,.start .note *{color:#fff}.start .kv small{opacity:.8}.start th,.start td{color:#fff}.start th{opacity:.85}.start select{max-width:100%}</style><div class="start" style="max-width:640px;margin:0 auto">' + h + '</div>'; window.scrollTo(0, 0); };
U.cjHead = function () {
  var C = G.CJ;
  return '<div class="startbox" style="display:flex;gap:12px;align-items:center"><div style="flex:1"><b style="font-size:19px">' + G.esc(C.name) + (C.nick ? ' "' + G.esc(C.nick) + '"' : '') + '</b><div class="small">' + C.age + ' años · ' + G.POS_NAME[C.pos] + ' · ' + G.esc(G.cjClubName(C.cur)) + (C.cur.loan ? ' (a préstamo)' : '') + '</div><div class="small" style="opacity:.85">Nivel ' + Math.round(C.ovr) + ' · ' + C.pjT + ' partido' + (C.pjT === 1 ? '' : 's') + ' · ' + C.goals + ' gol' + (C.goals === 1 ? '' : 'es') + (C.caps ? ' · ' + C.caps + ' con la Selección' : '') + (C.titles.length ? ' · ' + C.titles.length + ' título' + (C.titles.length > 1 ? 's' : '') : '') + '</div></div></div>';
};
U.cjStart = function () {
  var S = G.S, pos = Object.keys(G.POS_NAME), clubs = S.clubs.filter(function (c) { return [0, 1, 3, 4].indexOf(c.div) >= 0; }).sort(function (a, b) { return a.div - b.div || a.n.localeCompare(b.n); });
  U.cjWrap('<h1>Carrera de jugador</h1><p class="lead">Una carrera entera en unos minutos: del debut en las inferiores al retiro. En cada temporada tomás dos decisiones y el resto lo deciden tu nivel, los minutos y la suerte.</p>' +
    '<div class="startbox"><style>.start select,.start input{color:#0d1a12;background:#fff}</style><div class="row" style="flex-wrap:wrap;gap:8px"><label>Nombre <input id="cj_n" maxlength="26" value="' + G.esc(G.pick(G.NAMES.es.f) + ' ' + G.pick(G.NAMES.es.l)) + '"></label><label>Apodo <input id="cj_k" maxlength="16" placeholder="el Pibe, Chiquito…"></label></div>' +
    '<label style="display:block;margin-top:8px">Puesto <select id="cj_p">' + pos.map(function (p) { return '<option value="' + p + '"' + (p === 'DC' ? ' selected' : '') + '>' + G.POS_NAME[p] + '</option>'; }).join('') + '</select></label>' +
    '<label style="display:block;margin-top:8px">Inferiores de <select id="cj_c">' + [0, 1, 3, 4].map(function (d) { return '<optgroup label="' + G.LEAGUES[d].n + '">' + clubs.filter(function (c) { return c.div === d; }).map(function (c) { return '<option value="' + c.id + '">' + G.esc(c.n) + '</option>'; }).join('') + '</optgroup>'; }).join('') + '</select></label>' +
    '<p class="small" style="opacity:.85">Arrancar en un grande es más difícil (cuesta tener minutos) pero da más vidriera; en el Ascenso jugás antes, pero te ven menos.</p>' +
    '<div class="row" style="margin-top:8px"><button class="pri" id="cj_go">Empezar la carrera</button><button id="cj_back">Volver</button></div></div>');
  $('#cj_back').onclick = function () { U.startScreen(); };
  $('#cj_go').onclick = function () {
    var id = +$('#cj_c').value, c = S.clubs[id], str = G.clubStrength(c);
    G.CJ = { name: $('#cj_n').value.trim() || 'Juan Pérez', nick: $('#cj_k').value.trim(), pos: $('#cj_p').value, home: id, cur: { id: id }, age: 17, year: S.year,
      ovr: Math.round(G.clamp(str - 14 + G.rf(-3, 3), 42, 58)), pa: Math.round(64 + 30 * Math.pow(G.rand(), 1.2)), trust: 0, loyal: 0, fame: 0, injR: 0, train: 1, caps: 0, selG: 0,
      hist: [], titles: [], clubs: [], peak: 0, goals: 0, pjT: 0, yrsHere: 0, role: 'sup' };
    G.CJ.peak = G.CJ.ovr;
    U.cjYear();
  };
};
U.cjYear = function () {
  var C = G.CJ, evs = G.shuffle(G.CJ_EV.filter(function (e) { return e.when(C); })).slice(0, 2), done = [];
  C.role = C.hist.length ? C.role : G.cjRole(C);
  var draw = function () {
    var h = U.cjHead() + '<h2 style="margin-top:14px">Temporada ' + C.year + '</h2>';
    evs.forEach(function (e, i) {
      h += '<div class="startbox"><p style="margin-top:0">' + e.t + '</p>' + (done[i] != null ? '<div class="note">' + G.esc(done[i]) + '</div>' : e.o.map(function (o, j) { return '<button class="small" data-cj="' + i + ':' + j + '" style="display:block;width:100%;text-align:left;margin:0 0 6px">' + G.esc(o[0]) + '</button>'; }).join('')) + '</div>';
    });
    var ready = done.filter(function (x) { return x != null; }).length === evs.length;
    h += '<div class="startbox"><button class="pri" id="cj_play"' + (ready ? '' : ' disabled') + '>' + (ready ? 'Jugar la temporada' : 'Decidí primero') + '</button>' + (C.age >= 30 ? ' <button id="cj_ret">Retirarme</button>' : '') + '</div>';
    U.cjWrap(h);
    document.querySelectorAll('[data-cj]').forEach(function (b) { b.onclick = function () { var x = b.dataset.cj.split(':'); done[+x[0]] = evs[+x[0]].o[+x[1]][1](C); draw(); }; });
    $('#cj_play').onclick = function () { U.cjResult(G.cjSeason()); };
    if ($('#cj_ret')) $('#cj_ret').onclick = function () { U.cjEnd('Decidiste colgar los botines.'); };
  };
  draw();
};
U.cjResult = function (r) {
  var C = G.CJ, offers = G.cjOffers();
  var h = U.cjHead() + '<h2 style="margin-top:14px">Así fue tu ' + r.y + '</h2><div class="startbox"><div class="kv"><div><small>Rol</small><b>' + G.CJ_ROLE[r.role] + '</b></div><div><small>Partidos</small><b>' + r.pj + '</b></div><div><small>Goles</small><b>' + r.g + '</b></div><div><small>Asistencias</small><b>' + r.a + '</b></div><div><small>Promedio</small><b>' + (r.pj ? r.rt.toFixed(2) : '–') + '</b></div><div><small>Nivel</small><b>' + Math.round(C.ovr) + ' <span class="small">(' + (r.d >= 0 ? '+' : '') + r.d + ')</span></b></div></div>' +
    '<p class="small">' + G.esc(r.club) + ' terminó ' + r.pos + 'º en la ' + G.esc(r.lg) + '.' + (r.inj > 0.25 ? ' Una lesión te tuvo varias semanas afuera.' : '') + '</p>' +
    (r.tit.length ? '<p><b>🏆 ' + r.tit.map(G.esc).join(' · ') + '</b></p>' : '') +
    (r.sel ? '<p>Convocado a la Selección: ' + r.sel.pj + ' partidos y ' + r.sel.g + ' goles.' + (r.sel.wc ? ' <b>' + r.sel.wc + '.</b>' : '') + '</p>' : '') + '</div>';
  C.age++; C.year++;
  var retire = C.age >= 40 || (C.age >= 34 && G.rand() < (C.age - 33) * 0.16 + (C.ovr < 60 ? 0.25 : 0));
  if (retire) {
    h += '<div class="startbox"><p style="margin-top:0">El cuerpo dice basta. A los ' + C.age + ' años llegó el momento de retirarse.</p><button class="pri" id="cj_end">Ver el resumen de la carrera</button></div>';
    U.cjWrap(h); $('#cj_end').onclick = function () { U.cjEnd('El cuerpo dijo basta.'); }; return;
  }
  h += '<div class="startbox"><h3 style="margin-top:0">¿Y ahora?</h3>' + (offers.length ? '' : '<p class="small" style="margin-top:0">No llegaron ofertas. Seguís en ' + G.esc(G.cjClubName(C.cur)) + '.</p>') +
    offers.map(function (o, i) { return '<button data-of="' + i + '" style="display:block;width:100%;text-align:left;margin:0 0 6px">' + G.esc(o.txt) + '</button>'; }).join('') +
    (C.cur.loan ? '<button class="pri" data-of="back" style="display:block;width:100%;margin-top:6px">Terminar el préstamo y volver a ' + G.esc(G.S.clubs[C.loanFrom].n) + '</button>' : '<button class="pri" data-of="stay" style="display:block;width:100%;margin-top:6px">' + (offers.length ? 'Quedarme en ' + G.esc(G.cjClubName(C.cur)) : 'Seguir') + '</button>') + '</div>';
  U.cjWrap(h);
  document.querySelectorAll('[data-of]').forEach(function (b) { b.onclick = function () {
    var v = b.dataset.of;
    if (v === 'back') { C.cur = { id: C.loanFrom }; C.yrsHere = 0; C.trust = 0; }
    else if (v !== 'stay') {
      var o = offers[+v], from = C.cur;
      if (o.loan) C.loanFrom = from.id; else if (from.loan) C.loanFrom = null;
      C.cur = o.eu ? { eu: o.eu, country: o.country } : { id: o.id, loan: !!o.loan };
      C.yrsHere = 0; C.trust = 0; C.capt = 0; C.wantOut = 0; C.posOff = 0; C.homeSick = 0; C.lockYrs = 0;
      if (o.home) { C.fame += 4; C.loyal += 10; }
    } else if (C.cur.loan) { C.cur = { id: C.loanFrom }; C.yrsHere = 0; }
    U.cjYear();
  }; });
};
G.cjVerdict = function (C) {
  var sc = C.fame + C.titles.length * 4 + C.caps * 0.6 + (C.peak - 60) * 1.5;
  return sc >= 165 ? 'Leyenda' : sc >= 125 ? 'Ídolo' : sc >= 85 ? 'Gran carrera' : sc >= 35 ? 'Buen profesional' : 'Pudo ser';
};
U.cjEnd = function (why) {
  var C = G.CJ, v = G.cjVerdict(C), clubs = [];
  C.hist.forEach(function (r) { var last = clubs[clubs.length - 1]; if (last && last.club === r.club) { last.y1 = r.y; last.pj += r.pj; last.g += r.g; } else clubs.push({ club: r.club, y0: r.y, y1: r.y, pj: r.pj, g: r.g }); });
  var h = '<h1>' + G.esc(C.name) + (C.nick ? ' "' + G.esc(C.nick) + '"' : '') + '</h1><p class="lead">' + G.esc(why) + ' ' + G.POS_NAME[C.pos] + ', ' + C.age + ' años. Veredicto: <b>' + v + '</b>.</p>' +
    '<div class="startbox"><div class="kv"><div><small>Partidos</small><b>' + C.pjT + '</b></div><div><small>Goles</small><b>' + C.goals + '</b></div><div><small>Nivel máximo</small><b>' + Math.round(C.peak) + '</b></div><div><small>Selección</small><b>' + C.caps + ' PJ · ' + C.selG + ' G</b></div></div>' +
    '<h3>Clubes</h3><table><thead><tr><th>Años</th><th>Club</th><th class="num">PJ</th><th class="num">G</th></tr></thead><tbody>' + clubs.map(function (x) { return '<tr><td>' + x.y0 + (x.y1 > x.y0 ? '–' + x.y1 : '') + '</td><td>' + G.esc(x.club) + '</td><td class="num">' + x.pj + '</td><td class="num">' + x.g + '</td></tr>'; }).join('') + '</tbody></table>' +
    '<h3>Títulos</h3>' + (C.titles.length ? '<ul class="small" style="padding-left:18px">' + C.titles.map(function (t) { return '<li>' + G.esc(t) + '</li>'; }).join('') + '</ul>' : '<p class="small">Sin títulos. El fútbol a veces es injusto.</p>') + '</div>' +
    '<div class="startbox"><h3 style="margin-top:0">¿Y después?</h3><p class="small" style="margin-top:0">Podés empezar una partida de DT con este mismo personaje: llega con el pasado que construiste.</p><div class="row" style="flex-wrap:wrap"><button class="pri" id="cj_dt">Empezar como DT</button><button id="cj_again">Otra carrera</button><button id="cj_home">Inicio</button></div></div>';
  U.cjWrap(h);
  $('#cj_again').onclick = function () { G.newWorld('Entrenador'); U.cjStart(); };
  $('#cj_home').onclick = function () { U.startScreen(); };
  $('#cj_dt').onclick = function () {
    var maxDiv = C.hist.some(function (r) { return /Liga de|Primera División/.test(r.lg) && r.role !== 'sup'; });
    U.fromPlayer = { name: C.name, prof: { nick: C.nick, age: Math.max(30, C.age + 2), past: v === 'Leyenda' || v === 'Ídolo' || (maxDiv && C.fame >= 45) ? 'crack' : 'asc' } };
    U.startScreen();
  };
};
// botón en la pantalla de inicio
(function () {
  var base = U.startScreen;
  U.startScreen = function () {
    base.apply(this, arguments);
    var boxes = document.querySelectorAll('.startbox'), nb = [].filter.call(boxes, function (b) { var h = b.querySelector('h3'); return h && /Nueva partida/.test(h.textContent); })[0];
    var html = '<div class="startbox" id="cjbox"><h3>Carrera de jugador <span class="small" style="opacity:.8">(en minutos)</span></h3><p class="small" style="margin-top:0">Del debut en las inferiores al retiro en unos minutos: decisiones, ofertas, Europa y la Selección. Después podés seguir como DT con el mismo personaje.</p><button class="pri" id="cjgo">Jugar una carrera</button></div>';
    if (nb) nb.insertAdjacentHTML('beforebegin', html); else document.querySelector('.start').insertAdjacentHTML('beforeend', html);
    $('#cjgo').onclick = function () { U.cjStart(); };
  };
})();
