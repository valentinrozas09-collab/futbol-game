/* Entrenamiento: ejercicio de la semana y objetivos individuales.
   - Ejercicio de la semana: además de las sesiones, el DT elige un ejercicio concreto (rondos, presión tras pérdida,
     salida desde el fondo, finalización, centros, pelota parada, transiciones, bloque bajo, juego reducido). Desarrolla
     sus atributos en todo el plantel y tiene un efecto puntual en el partido. Cuantas más semanas seguidas se trabaja,
     mejor sale (hasta tres); si se cambia, se pierde de a poco. Rinde según los días de entrenamiento de la semana.
   - Objetivos individuales: a cada jugador se le puede fijar una meta concreta (subir un atributo en 8 semanas).
     Se enfoca su entrenamiento individual en eso; los profesionales rinden más con una meta. Al cumplirla o vencer el
     plazo, el asistente informa y el jugador reacciona. */

G.EXER = {
  ninguno: { n: 'Sin ejercicio especial', a: [], d: 'Solo las sesiones de la planificación.' },
  rondos: { n: 'Rondos y posesión', a: ['pas', 'fir', 'dec'], d: 'Más precisión en la circulación: el mediocampo rinde algo más.' },
  presion: { n: 'Presión tras pérdida', a: ['wor', 'sta', 'agg', 'ant'], d: 'Recupera más pelotas arriba apenas la pierde.' },
  salida: { n: 'Salida desde el fondo', a: ['pas', 'cmp', 'fir'], d: 'Sufre menos la presión alta del rival.' },
  final: { n: 'Finalización', a: ['fin', 'cmp', 'otb'], d: 'Define mejor las situaciones de gol.' },
  centros: { n: 'Centros y cabezazos', a: ['cro', 'hea', 'jmp'], d: 'Sus centros terminan más veces en peligro.' },
  abpo: { n: 'Pelota parada ofensiva', a: ['fk', 'hea'], d: 'Corners y tiros libres más peligrosos.' },
  abpd: { n: 'Pelota parada defensiva', a: ['hea', 'mar', 'pos'], d: 'Defiende mejor los corners y tiros libres en contra.' },
  trans: { n: 'Transiciones rápidas', a: ['acc', 'pac', 'dec', 'otb'], d: 'Contraataca más y mejor cuando recupera.' },
  bloque: { n: 'Bloque bajo y coberturas', a: ['pos', 'cnt', 'mar', 'tck'], d: 'Le filtran menos pelotas a la espalda.' },
  reducido: { n: 'Juego reducido', a: ['tec', 'dri', 'agi', 'dec'], d: 'Gana más duelos mano a mano en ataque.' }
};
G.EXER_AI = { 'Posesión': 'rondos', 'Presión alta': 'presion', 'Contragolpe': 'trans', 'Bloque bajo': 'bloque', 'Juego directo': 'centros', 'Por las bandas': 'centros', 'Equilibrado': 'final' };
G.exOf = function (c) {
  if (c.id !== G.S.user) return { k: G.EXER_AI[G.clubStyle(c)] || 'ninguno', s: 0.6 };
  var k = c.exw || 'ninguno'; if (k === 'ninguno') return { k: k, s: 0 };
  var fam = (c.exFam && c.exFam[k]) || 0;
  return { k: k, s: (0.5 + 0.25 * Math.min(2, fam)) * (G.trainDaysF ? 0.5 + 0.5 * G.trainDaysF(c) : 1) };
};
G.exWeek = function (c) {
  var S = G.S; if (c.id !== S.user) return;
  c.exFam = c.exFam || {};
  Object.keys(c.exFam).forEach(function (k) { if (k !== c.exw) c.exFam[k] = Math.max(0, c.exFam[k] - 0.5); });
  if (c.exw && c.exw !== 'ninguno') c.exFam[c.exw] = Math.min(3, (c.exFam[c.exw] || 0) + 1);
};
// desarrollo: los atributos del ejercicio crecen algo más en todo el plantel
(function () {
  var tm = G.trainMult;
  G.trainMult = function (c, p, k) {
    var m = tm.apply(this, arguments);
    if (c && c.id === G.S.user) { var e = G.exOf(c); if (e.s && G.EXER[e.k].a.indexOf(k) >= 0) m *= 1 + 0.3 * e.s; }
    if (p.iobj && p.iobj.k === k && p.hid.prof >= 13) m *= 1.15; // con una meta concreta, el profesional rinde más
    return m;
  };
  var units = G.Match.prototype.units;
  G.Match.prototype.units = function (side) { var u = units.apply(this, arguments), e = G.exOf(side.club); if (e.k === 'rondos') u.M *= 1 + 0.02 * e.s; return u; };
})();
G.TR_MODS.push(function (mt, aS, dS, tr) {
  var ea = G.exOf(aS.club), ed = G.exOf(dS.club);
  if (ed.k === 'presion') tr.press += 0.008 * ed.s;
  if (ea.k === 'salida') tr.press *= 1 - 0.22 * ea.s;
  if (ed.k === 'trans') tr.counter *= 1 + 0.1 * ed.s;
  if (ed.k === 'bloque') tr.behind *= 1 - 0.18 * ed.s;
});
G.XG_MODS.push(function (mt, aS, dS, type, xg) {
  var ea = G.exOf(aS.club), ed = G.exOf(dS.club);
  if (ea.k === 'final' && type !== 'corner' && type !== 'fk' && type !== 'pen') xg *= 1 + 0.05 * ea.s;
  if (ea.k === 'centros' && type === 'cross') xg *= 1 + 0.08 * ea.s;
  if (ea.k === 'abpo' && (type === 'corner' || type === 'fk')) xg *= 1 + 0.14 * ea.s;
  if (ed.k === 'abpd' && (type === 'corner' || type === 'fk')) xg *= 1 - 0.12 * ed.s;
  if (ed.k === 'bloque' && type === 'through') xg *= 1 - 0.06 * ed.s;
  if (ea.k === 'reducido' && type === 'dribble') xg *= 1 + 0.08 * ea.s;
  return xg;
});

/* ---------- objetivos individuales ---------- */
G.setIobj = function (p, k) {
  var S = G.S, step = p.age <= 21 ? 2 : 1;
  p.iobj = { k: k, from: Math.floor(p.a[k]), tgt: Math.min(20, Math.floor(p.a[k]) + step), until: S.day + 56, start: S.day };
  p.train = k;
};
G.iobjWeek = function (c) {
  var S = G.S; if (c.id !== S.user) return;
  G.squadOf(c).forEach(function (p) {
    var o = p.iobj; if (!o) return;
    var an = (G.ATTR_NAME[o.k] || o.k).toLowerCase();
    if (p.a[o.k] >= o.tgt) {
      p.morale = Math.min(100, p.morale + 6); p.iobjDone = (p.iobjDone || 0) + 1; p.iobj = null;
      G.msg('Asistente', 'Objetivo cumplido: ' + G.pname(p), G.esc(G.fullname(p)) + ' llegó a ' + o.tgt + ' en ' + an + ' (arrancó en ' + o.from + '). Está contento con su progreso. Podés fijarle una nueva meta desde su ficha.', false, { pid: p.id });
    } else if (S.day >= o.until) {
      p.morale = Math.max(5, p.morale - (p.hid.prof >= 13 ? 1 : 3)); p.iobj = null;
      G.msg('Asistente', 'Objetivo no cumplido: ' + G.pname(p), G.esc(G.fullname(p)) + ' no llegó a ' + o.tgt + ' en ' + an + ' (está en ' + Math.floor(p.a[o.k]) + '). ' + (p.age >= 29 ? 'A su edad cuesta más progresar.' : 'Quizás le faltaron minutos o días de entrenamiento.'), false, { pid: p.id });
    }
  });
};
G.WEEKLY = G.WEEKLY || []; G.WEEKLY.push(G.exWeek); G.WEEKLY.push(G.iobjWeek);

/* ---------- interfaz ---------- */
U.exBox = function (c) {
  var cur = c.exw || 'ninguno', fam = (c.exFam && c.exFam[cur]) || 0, act = G.squadOf(c).filter(function (p) { return p.iobj; });
  return '<div class="grid2e" style="margin-top:14px"><div class="box"><h3>Ejercicio de la semana</h3><select id="exw">' + Object.keys(G.EXER).map(function (k) { return '<option value="' + k + '" ' + (cur === k ? 'selected' : '') + '>' + G.EXER[k].n + '</option>'; }).join('') + '</select>' +
    '<p class="small" style="margin-bottom:0">' + G.EXER[cur].d + (G.EXER[cur].a.length ? ' Desarrolla: ' + G.EXER[cur].a.map(function (a) { return (G.ATTR_NAME[a] || a).toLowerCase(); }).join(', ') + '.' : '') + '</p>' +
    (cur !== 'ninguno' ? '<p class="small mute" style="margin-bottom:0">Asimilación: ' + '★'.repeat(Math.min(3, Math.round(fam))) + '☆'.repeat(3 - Math.min(3, Math.round(fam))) + ' (sube con cada semana seguida que se trabaja).</p>' : '') + '</div>' +
    '<div class="box"><h3>Objetivos individuales</h3>' + (act.length ? '<table class="small"><tbody>' + act.map(function (p) {
      var o = p.iobj, pr = G.clamp((p.a[o.k] - o.from) / Math.max(0.01, o.tgt - o.from), 0, 1);
      return '<tr><td><a data-p="' + p.id + '">' + G.esc(G.pname(p)) + '</a></td><td>' + (G.ATTR_NAME[o.k] || o.k) + ' ' + o.from + ' → ' + o.tgt + '</td><td style="width:90px">' + U.bar(Math.round(pr * 100)) + '</td><td class="mute">hasta ' + G.fmtDate(o.until) + '</td></tr>';
    }).join('') + '</tbody></table>' : '<p class="small mute">No hay objetivos activos. Se fijan desde la ficha de cada jugador.</p>') + '</div></div>';
};
(function () {
  var base = U.vEntreno;
  U.vEntreno = function () {
    base.apply(this, arguments);
    var c = U.uc(), v = $('#view'), h2 = v.querySelector('h2');
    h2.insertAdjacentHTML('afterend', U.exBox(c)); U.bindLinks(v);
    $('#exw').onchange = function () { c.exw = this.value; U.vEntreno(); };
  };
})();
G.PLAYER_EXTRA = G.PLAYER_EXTRA || [];
G.PLAYER_EXTRA.push(function (p, mine) {
  if (!mine) return '';
  var o = p.iobj;
  if (o) return '<p class="small">Objetivo individual: <b>' + (G.ATTR_NAME[o.k] || o.k) + ' ' + o.from + ' → ' + o.tgt + '</b> hasta el ' + G.fmtDate(o.until) + ' (hoy ' + Math.floor(p.a[o.k]) + ').</p>';
  var keys = Object.keys(G.PW[p.pos]).sort(function (a, b) { return G.PW[p.pos][b] - G.PW[p.pos][a]; }).filter(function (k) { return p.a[k] < 20; }).slice(0, 8);
  return '<p class="small">Objetivo individual (8 semanas): <select id="iobjk">' + keys.map(function (k) { return '<option value="' + k + '">' + G.ATTR_NAME[k] + ' (' + Math.floor(p.a[k]) + ' → ' + Math.min(20, Math.floor(p.a[k]) + (p.age <= 21 ? 2 : 1)) + ')</option>'; }).join('') + '</select> <button data-iobj="' + p.id + '">Fijar objetivo</button>' + (p.iobjDone ? ' · cumplió ' + p.iobjDone : '') + (p.age >= 27 ? ' <span class="mute">(a su edad cuesta progresar: la meta es exigente)</span>' : '') + '</p>';
});
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('[data-iobj]'); if (!b) return;
  var p = G.S.players[+b.dataset.iobj], s = document.getElementById('iobjk'); if (!p || !s) return;
  G.setIobj(p, s.value); U.toast('Objetivo fijado: su entrenamiento individual se enfoca en ' + (G.ATTR_NAME[s.value] || s.value).toLowerCase() + '.'); U.player(p.id);
});
