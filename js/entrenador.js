/* Creador de entrenador.
   Al empezar una partida (opcional) se arma el DT: apodo, edad, nacionalidad, de dónde viene, qué fútbol le
   gusta, cómo habla con la prensa y cómo se ve. No es solo decorado, pero tampoco define todo: es el punto de
   partida, y la carrera (especialidades, filosofía, prestigio) se sigue ganando con el trabajo.
   - Pasado: da experiencia inicial en una especialidad (un nivel; dos si es su oficio) y, el ex ídolo, prestigio
     y autoridad en el vestuario.
   - Edad: con 55 o más llega con algo más de prestigio; con menos de 40, más cercanía con el plantel (Motivación).
   - Fútbol preferido: le da un empujón inicial a esa filosofía (igual se reconoce recién con los partidos).
   - Con la prensa: calmo, frontal o polémico; suma un plus cuando la respuesta en la conferencia va con su estilo.
   - Apariencia: dibujo propio que aparece en Club, y se puede cambiar cuando quieras. */

G.MGR_PAST = {
  crack: { n: 'Ex jugador de Primera, ídolo', d: 'Llega con nombre: +10 de prestigio y más autoridad en el vestuario. Motivación y Táctica nivel 1.', spec: { mot: 12, tac: 12 }, prest: 10, auth: 8 },
  asc: { n: 'Ex jugador del Ascenso', d: 'Conoce el barro: Preparación física y Motivación nivel 1, +3 de prestigio.', spec: { fis: 12, mot: 12 }, prest: 3, auth: 3 },
  pf: { n: 'Profesor de educación física', d: 'Su oficio: Preparación física nivel 2.', spec: { fis: 32 }, prest: 0, auth: 0 },
  ana: { n: 'Analista, nunca jugó', d: 'Estudió todo: Táctica nivel 2, pero el vestuario lo mira con cierta desconfianza al principio.', spec: { tac: 32 }, prest: 0, auth: -4 },
  inf: { n: 'Formador de inferiores', d: 'Años en las inferiores: Desarrollo nivel 2.', spec: { dev: 32 }, prest: 0, auth: 0 },
  ges: { n: 'Gerente deportivo', d: 'Sabe negociar: Gestión nivel 2.', spec: { ges: 32 }, prest: 0, auth: -2 }
};
G.MGR_NAT = ['Argentina', 'Uruguay', 'Paraguay', 'Chile', 'Colombia', 'Perú', 'Venezuela', 'España', 'Italia', 'Portugal'];
G.MGR_PRESS = {
  calmo: { n: 'Calmo', d: 'Habla poco y no se calienta: cuando reparte el mérito o se hace cargo, el plantel lo valora más.' },
  frontal: { n: 'Frontal', d: 'Dice lo que piensa: cuando exige al equipo, la directiva lo valora más.' },
  polemico: { n: 'Polémico', d: 'Le gusta el ruido: cuando se planta, la hinchada lo banca más (y la liga lo mira).' }
};
G.MGR_LOOK = {
  skin: ['#f3d2b3', '#e2b48c', '#c98e63', '#a46a44', '#6e4529'],
  hair: [['corto', 'Corto'], ['largo', 'Largo'], ['peinado', 'Peinado para atrás'], ['rapado', 'Rapado'], ['pelado', 'Pelado']],
  hc: ['#1d1a17', '#4a3121', '#8a6136', '#c9a06a', '#9a9a9a', '#e8e8e8'],
  beard: [['no', 'Sin barba'], ['barba', 'Barba'], ['candado', 'Candado'], ['bigote', 'Bigote'], ['corta', 'Barba de días']],
  glasses: [['no', 'Sin anteojos'], ['si', 'Anteojos']],
  outfit: [['buzo', 'Buzo del club'], ['traje', 'Traje'], ['campera', 'Campera'], ['chomba', 'Chomba']]
};
G.mgrProf = function () { var m = G.S && G.S.manager; return m ? m.prof || null : null; };

/* ---------- dibujo ---------- */
U.avatar = function (L, size, col) {
  L = L || {}; size = size || 96; col = col || ['#1f6f43', '#ffffff'];
  var sk = L.skin || G.MGR_LOOK.skin[1], hc = L.hc || G.MGR_LOOK.hc[0], h = L.hair || 'corto', b = L.beard || 'no', o = L.outfit || 'buzo';
  var s = '<svg viewBox="0 0 100 100" width="' + size + '" height="' + size + '" role="img" aria-label="Tu entrenador" style="border-radius:50%;background:#dfe9e2;flex:none">';
  // ropa
  var body = o === 'traje' ? '#25303a' : o === 'campera' ? '#2b2b2b' : o === 'chomba' ? col[1] === '#ffffff' ? col[0] : col[1] : col[0];
  s += '<path d="M14 100 Q16 74 50 70 Q84 74 86 100 Z" fill="' + body + '"/>';
  if (o === 'traje') s += '<path d="M42 72 L50 92 L58 72 Z" fill="#fff"/><path d="M48 76 L50 90 L52 76 Z" fill="' + col[0] + '"/>';
  if (o === 'buzo') s += '<path d="M40 72 Q50 82 60 72" stroke="' + col[1] + '" stroke-width="4" fill="none"/>';
  if (o === 'campera') s += '<line x1="50" y1="74" x2="50" y2="100" stroke="#777" stroke-width="2"/>';
  if (o === 'chomba') s += '<path d="M43 71 L50 80 L57 71" fill="#fff"/>';
  // cuello y cara
  s += '<rect x="43" y="58" width="14" height="14" fill="' + sk + '"/>';
  if (h === 'largo') s += '<path d="M27 40 Q26 68 34 70 L66 70 Q74 68 73 40 Z" fill="' + hc + '"/>';
  s += '<ellipse cx="50" cy="44" rx="20" ry="23" fill="' + sk + '"/>';
  s += '<ellipse cx="30" cy="46" rx="3" ry="5" fill="' + sk + '"/><ellipse cx="70" cy="46" rx="3" ry="5" fill="' + sk + '"/>';
  // pelo
  if (h === 'corto') s += '<path d="M30 40 Q30 18 50 18 Q70 18 70 40 Q66 28 50 27 Q34 28 30 40 Z" fill="' + hc + '"/>';
  else if (h === 'largo') s += '<path d="M29 44 Q28 17 50 17 Q72 17 71 44 Q66 26 50 26 Q34 26 29 44 Z" fill="' + hc + '"/>';
  else if (h === 'peinado') s += '<path d="M30 38 Q29 16 52 16 Q71 17 70 38 Q68 24 52 23 Q36 23 30 38 Z" fill="' + hc + '"/><path d="M36 24 Q50 19 66 25" stroke="rgba(255,255,255,.25)" stroke-width="1.5" fill="none"/>';
  else if (h === 'rapado') s += '<path d="M31 38 Q31 20 50 20 Q69 20 69 38 Q64 27 50 26 Q36 27 31 38 Z" fill="' + hc + '" opacity=".55"/>';
  else s += '<path d="M30 42 Q29 34 32 31 L33 40 Z M70 42 Q71 34 68 31 L67 40 Z" fill="' + hc + '"/>';
  // cara
  s += '<path d="M40 38 Q44 36 47 38 M53 38 Q56 36 60 38" stroke="' + hc + '" stroke-width="1.8" fill="none"/>';
  s += '<circle cx="43" cy="44" r="1.9" fill="#222"/><circle cx="57" cy="44" r="1.9" fill="#222"/>';
  s += '<path d="M50 46 L48 53 L51 53" stroke="rgba(0,0,0,.25)" stroke-width="1.2" fill="none"/>';
  if (b === 'barba') s += '<path d="M31 46 Q32 68 50 69 Q68 68 69 46 Q66 60 50 61 Q34 60 31 46 Z" fill="' + hc + '"/>';
  if (b === 'corta') s += '<path d="M31 46 Q32 68 50 69 Q68 68 69 46 Q66 60 50 61 Q34 60 31 46 Z" fill="' + hc + '" opacity=".35"/>';
  if (b === 'candado') s += '<path d="M43 56 Q50 53 57 56 L57 58 Q50 56 43 58 Z M46 60 Q50 67 54 60 L55 62 Q50 70 45 62 Z" fill="' + hc + '"/>';
  if (b === 'bigote' || b === 'candado') s += '<path d="M42 56 Q50 51 58 56 Q50 54 42 56 Z" fill="' + hc + '"/>';
  s += '<path d="M45 58 Q50 61 55 58" stroke="#7a3b2a" stroke-width="1.6" fill="none"/>';
  if (L.glasses === 'si') s += '<g stroke="#222" stroke-width="1.6" fill="rgba(255,255,255,.15)"><rect x="36.5" y="40" width="12" height="8" rx="3"/><rect x="51.5" y="40" width="12" height="8" rx="3"/><line x1="48.5" y1="43" x2="51.5" y2="43"/></g>';
  return s + '</svg>';
};

/* ---------- formulario ---------- */
G.mgrDefaultProf = function () {
  return { nick: '', age: 45, nat: 'Argentina', past: 'asc', pref: '', press: 'calmo',
    look: { skin: G.MGR_LOOK.skin[1], hair: 'corto', hc: G.MGR_LOOK.hc[0], beard: 'no', glasses: 'no', outfit: 'buzo' } };
};
U.mgrFormHtml = function (P, lookOnly) {
  var sel = function (id, opts, v) { return '<select id="' + id + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === v ? ' selected' : '') + '>' + G.esc(o[1]) + '</option>'; }).join('') + '</select>'; };
  var sw = function (id, cols, v) { return '<span class="row" style="gap:6px;flex-wrap:wrap" data-sw="' + id + '">' + cols.map(function (c) { return '<button type="button" aria-label="Color" data-c="' + c + '" style="width:30px;height:30px;min-height:0;padding:0;border-radius:50%;background:' + c + ';border:3px solid ' + (c === v ? '#fcc917' : 'rgba(0,0,0,.15)') + '"></button>'; }).join('') + '</span>'; };
  var L = P.look, h = '<div class="row" style="align-items:flex-start;gap:14px;flex-wrap:wrap"><div id="mgav">' + U.avatar(L, 110) + '</div><div style="flex:1;min-width:230px">';
  if (!lookOnly) {
    h += '<div class="row" style="flex-wrap:wrap;gap:8px"><label>Apodo <input type="text" id="mg_nick" maxlength="20" placeholder="el Profe, el Turco…" value="' + G.esc(P.nick) + '"></label>' +
      '<label>Edad <input type="number" id="mg_age" min="30" max="72" value="' + P.age + '" style="width:70px"></label>' +
      '<label>Nacionalidad ' + sel('mg_nat', G.MGR_NAT.map(function (n) { return [n, n]; }), P.nat) + '</label></div>' +
      '<label style="display:block;margin-top:8px">De dónde viene ' + sel('mg_past', Object.keys(G.MGR_PAST).map(function (k) { return [k, G.MGR_PAST[k].n]; }), P.past) + '</label><p class="small mute" id="mg_pastd" style="margin:2px 0 6px">' + G.MGR_PAST[P.past].d + '</p>' +
      '<label style="display:block">Fútbol que le gusta ' + sel('mg_pref', [['', 'Todavía no lo sé']].concat(Object.keys(G.PHIL).map(function (k) { return [k, G.PHIL[k].n]; })), P.pref) + '</label>' +
      '<label style="display:block;margin-top:8px">Con la prensa ' + sel('mg_press', Object.keys(G.MGR_PRESS).map(function (k) { return [k, G.MGR_PRESS[k].n]; }), P.press) + '</label><p class="small mute" id="mg_pressd" style="margin:2px 0 6px">' + G.MGR_PRESS[P.press].d + '</p>';
  }
  h += '<div class="small" style="margin-top:6px"><b>Apariencia</b></div><div class="small" style="margin:4px 0">Piel</div>' + sw('skin', G.MGR_LOOK.skin, L.skin) +
    '<div class="row" style="flex-wrap:wrap;gap:8px;margin-top:8px"><label>Pelo ' + sel('mg_hair', G.MGR_LOOK.hair, L.hair) + '</label><label>Barba ' + sel('mg_beard', G.MGR_LOOK.beard, L.beard) + '</label><label>Anteojos ' + sel('mg_gl', G.MGR_LOOK.glasses, L.glasses) + '</label><label>Ropa ' + sel('mg_out', G.MGR_LOOK.outfit, L.outfit) + '</label></div>' +
    '<div class="small" style="margin:6px 0 4px">Color de pelo</div>' + sw('hc', G.MGR_LOOK.hc, L.hc) + '</div></div>';
  return h;
};
U.mgrFormBind = function (P, col) {
  var $$ = function (id) { return document.getElementById(id); };
  var redraw = function () { var a = $$('mgav'); if (a) a.innerHTML = U.avatar(P.look, 110, col && col()); };
  var on = function (id, f) { var e = $$(id); if (e) e.onchange = e.oninput = function () { f(e.value); redraw(); }; };
  on('mg_nick', function (v) { P.nick = v.trim(); });
  on('mg_age', function (v) { P.age = G.clamp(+v || 45, 30, 72); });
  on('mg_nat', function (v) { P.nat = v; });
  on('mg_past', function (v) { P.past = v; $$('mg_pastd').textContent = G.MGR_PAST[v].d; });
  on('mg_pref', function (v) { P.pref = v; });
  on('mg_press', function (v) { P.press = v; $$('mg_pressd').textContent = G.MGR_PRESS[v].d; });
  on('mg_hair', function (v) { P.look.hair = v; });
  on('mg_beard', function (v) { P.look.beard = v; });
  on('mg_gl', function (v) { P.look.glasses = v; });
  on('mg_out', function (v) { P.look.outfit = v; });
  document.querySelectorAll('[data-sw]').forEach(function (g) {
    g.querySelectorAll('button').forEach(function (b) { b.onclick = function () {
      P.look[g.dataset.sw] = b.dataset.c;
      g.querySelectorAll('button').forEach(function (x) { x.style.borderColor = x === b ? '#fcc917' : 'rgba(0,0,0,.15)'; });
      redraw();
    }; });
  });
  redraw();
};

/* ---------- efectos al empezar ---------- */
G.mgrApplyProf = function (P, late) {
  var S = G.S, m = S.manager; if (!m || !P) return;
  m.prof = P;
  if (late) { P.late = true; return; } // perfil armado a mitad de carrera: solo identidad y apariencia
  var past = G.MGR_PAST[P.past] || G.MGR_PAST.asc, s = G.spec();
  Object.keys(past.spec).forEach(function (k) { s[k] = Math.max(s[k] || 0, past.spec[k]); });
  if (P.age < 40) s.mot = (s.mot || 0) + 6;
  if (P.pref && G.PHIL[P.pref]) { var ph = G.phil(); ph.tot[P.pref] += 8; ph.totN += 8; }
  if (G.vestState) { var v = G.vestState(); v.auth = G.clamp(v.auth + past.auth, 0, 100); }
  var c = S.clubs[S.user];
  if (c) G.news('Llega ' + G.mgrDisplayName() + ' a ' + c.n + ': ' + past.n.charAt(0).toLowerCase() + past.n.slice(1) + ', ' + P.age + ' años' + (P.nat !== 'Argentina' ? ', de ' + P.nat : '') + (P.pref ? '. Le gusta un fútbol ' + G.PHIL_ADJ[P.pref] : '') + '.');
};
G.mgrDisplayName = function () {
  var m = G.S.manager, P = m && m.prof, n = m ? m.name : 'Entrenador';
  if (P && P.nick) { var parts = n.split(' '); return parts.length > 1 ? parts[0] + ' "' + P.nick + '" ' + parts.slice(1).join(' ') : n + ' "' + P.nick + '"'; }
  return n;
};
// prestigio de arranque según el pasado y la edad
(function () {
  var base = G.mgrPrest;
  G.mgrPrest = function () {
    var p = base.apply(this, arguments), P = G.mgrProf(); if (!P) return p;
    var past = G.MGR_PAST[P.past]; if (P.late) return p;
    return Math.round(G.clamp(p + (past ? past.prest : 0) + (P.age >= 55 ? 3 : 0), 0, 100));
  };
})();
// conferencia de prensa: plus cuando la respuesta va con su estilo
(function () {
  var base = G.applyPostPress;
  G.applyPostPress = function (fx, res, i) {
    var already = !!fx.post, t = base.apply(this, arguments), P = G.mgrProf(); if (already || !P) return t;
    var S = G.S, c = S.clubs[S.user], a = G.POSTPRESS[res].a[i], extra = '';
    if (P.press === 'calmo' && a[1] >= 3) { G.squadOf(c).forEach(function (p) { p.morale = G.clamp(p.morale + 1.5, 5, 100); }); extra = 'Te sale natural: el plantel lo sintió todavía más.'; }
    else if (P.press === 'frontal' && a[2] >= 1) { c.conf = G.clamp(c.conf + 1.5, 0, 100); extra = 'Tu estilo frontal convence arriba.'; }
    else if (P.press === 'polemico' && a[3]) { if (G.fansAdd) G.fansAdd(c, 'res', 1); extra = 'A la hinchada le gusta que te plantes.'; }
    return extra ? t + ' ' + extra : t;
  };
})();

/* ---------- pantalla de inicio ---------- */
(function () {
  var base = U.startScreen;
  U.startScreen = function () {
    base.apply(this, arguments);
    var P = G.mgrDefaultProf(), row = document.getElementById('mn'); if (!row) return;
    var box = row.closest('.row');
    box.insertAdjacentHTML('afterend', '<style>#mgc select,#mgc input{color:#0d1a12;background:#fff}#mgc .mute{color:rgba(255,255,255,.78)}</style><details id="mgc" style="margin:10px 0"><summary style="cursor:pointer;font-weight:700">Creá tu entrenador (opcional)</summary><div style="margin-top:10px">' + U.mgrFormHtml(P) + '</div></details>');
    var chosen = function () { var b = document.querySelector('.cc.on'); var c = b && G.S.clubs[+b.dataset.pick]; return c ? [c.c1, c.c2] : null; };
    var F = U.fromPlayer; U.fromPlayer = null;
    if (F) { Object.keys(F.prof).forEach(function (k) { P[k] = F.prof[k]; }); row.value = F.name; var d0 = document.getElementById('mgc'); d0.open = true; d0.querySelector('div').innerHTML = U.mgrFormHtml(P); d0.querySelector('summary').insertAdjacentHTML('afterend', '<p class="small" style="margin:6px 0">Venís de tu carrera de jugador: el apodo, la edad y el pasado ya están cargados.</p>'); }
    U.mgrFormBind(P, chosen);
    document.getElementById('cl').addEventListener('click', function () { setTimeout(function () { var a = document.getElementById('mgav'); if (a) a.innerHTML = U.avatar(P.look, 110, chosen()); }, 0); });
    var st = document.getElementById('st'), go = st.onclick;
    st.onclick = function () { go.apply(this, arguments); G.mgrApplyProf(P); U.render(); U.save(true); };
  };
})();

/* ---------- en Club: ficha del entrenador ---------- */
U.mgrBox = function () {
  var S = G.S, m = S.manager, c = S.clubs[S.user], P = m.prof;
  if (!P) return '<div class="box" style="margin-top:14px"><h3>Tu entrenador</h3><p class="small mute" style="margin-top:0">Esta partida empezó sin perfil de entrenador. Podés armarlo ahora (nombre, apodo, estilo con la prensa y apariencia). Como la carrera ya empezó, el pasado y el fútbol preferido quedan como dato: la experiencia ya la ganaste con lo que hiciste.</p><button id="mgnew">Crear perfil</button></div>';
  var past = G.MGR_PAST[P.past];
  return '<div class="box" style="margin-top:14px"><h3>Tu entrenador</h3><div class="row" style="gap:14px;align-items:center">' + U.avatar(P.look, 84, [c.c1, c.c2]) +
    '<div style="flex:1"><b style="font-size:17px">' + G.esc(G.mgrDisplayName()) + '</b><div class="small">' + P.age + ' años al empezar · ' + G.esc(P.nat) + '</div><div class="small">' + G.esc(past ? past.n : '') + '</div><div class="small mute">Con la prensa: ' + G.MGR_PRESS[P.press].n.toLowerCase() + (P.pref ? ' · le gusta un fútbol ' + G.PHIL_ADJ[P.pref] : '') + '</div></div></div>' +
    '<button id="mged" style="margin-top:8px">Cambiar apariencia</button><div id="mgedf"></div></div>';
};
(function () {
  var base = U.vClub;
  U.vClub = function () {
    base.apply(this, arguments);
    var S = G.S, v = document.getElementById('view'); if (!v || !S.manager) return;
    var h = v.querySelector('h2'); if (h) h.insertAdjacentHTML('afterend', U.mgrBox()); else v.insertAdjacentHTML('afterbegin', U.mgrBox());
    var c = S.clubs[S.user], col = function () { return [c.c1, c.c2]; };
    var ed = document.getElementById('mged');
    if (ed) ed.onclick = function () {
      var P = S.manager.prof; ed.style.display = 'none';
      document.getElementById('mgedf').innerHTML = '<div style="margin-top:10px">' + U.mgrFormHtml(P, true) + '</div><button class="grn" id="mgok" style="margin-top:8px">Listo</button>';
      U.mgrFormBind(P, col);
      document.getElementById('mgok').onclick = function () { U.save(true); U.render(); };
    };
    var nw = document.getElementById('mgnew');
    if (nw) nw.onclick = function () {
      var P = G.mgrDefaultProf(); nw.style.display = 'none';
      nw.insertAdjacentHTML('afterend', '<div style="margin-top:10px">' + U.mgrFormHtml(P) + '</div><button class="grn" id="mgok">Guardar perfil</button>');
      U.mgrFormBind(P, col);
      document.getElementById('mgok').onclick = function () { G.mgrApplyProf(P, true); U.save(true); U.render(); };
    };
  };
})();
