/* Formaciones personalizadas: el usuario ubica a los diez jugadores de campo donde quiera en la cancha y el
   puesto de cada uno sale de la zona en la que lo pone (o lo elige a mano). Se guardan en la partida
   (S.customForms) y se registran en G.FORMS al cargarla. Una formación nueva arranca con poca familiaridad:
   hay que entrenarla, como cualquier cambio de esquema. */
G.BASE_FORMS = Object.keys(G.FORMS);
G.CF_MAX = 6;
G.syncForms = function () {
  Object.keys(G.FORMS).forEach(function (k) { if (G.BASE_FORMS.indexOf(k) < 0) delete G.FORMS[k]; });
  var cf = (G.S && G.S.customForms) || {};
  Object.keys(cf).forEach(function (k) { if (G.BASE_FORMS.indexOf(k) < 0) G.FORMS[k] = cf[k]; });
};
G.isCustomForm = function (k) { return G.BASE_FORMS.indexOf(k) < 0; };
// formación del club; si una partida trae un esquema que no existe, vuelve al 4-4-2
G.formOf = function (c) {
  if (!G.FORMS[c.tactic.form]) G.syncForms();
  if (!G.FORMS[c.tactic.form]) c.tactic.form = '4-4-2';
  return G.FORMS[c.tactic.form];
};
// puesto según la zona de la cancha (x: 0 izquierda - 100 derecha; y: 0 arco propio - 100 arco rival)
G.roleAt = function (x, y) {
  var R = x >= 76, L = x <= 24;
  if (y < 34) return R ? 'LD' : L ? 'LI' : 'DFC';
  if (y < 44) return x >= 80 ? 'MD' : x <= 20 ? 'MI' : 'MCD';
  if (y < 60) return x >= 78 ? 'MD' : x <= 22 ? 'MI' : 'MC';
  if (y < 72) return R ? 'ED' : L ? 'EI' : 'MCO';
  return x >= 80 ? 'ED' : x <= 20 ? 'EI' : 'DC';
};
G.formShape = function (slots) {
  var n = { D: 0, M: 0, A: 0 };
  slots.forEach(function (s) { if (s[0] !== 'POR') n[G.LINE[s[0]]]++; });
  return n.D + '-' + n.M + '-' + n.A;
};
G.formCheck = function (slots) {
  var out = slots.filter(function (s) { return s[0] !== 'POR'; }), n = { D: 0, M: 0, A: 0 };
  out.forEach(function (s) { n[G.LINE[s[0]]]++; });
  if (out.length !== 10) return 'Tiene que haber diez jugadores de campo.';
  if (n.D < 3) return 'Necesitás al menos tres defensores.';
  if (n.D > 6) return 'Más de seis defensores no es una formación.';
  if (n.A < 1) return 'Necesitás al menos un jugador de ataque (delantero, extremo o enganche).';
  if (n.M < 2) return 'Necesitás al menos dos mediocampistas.';
  for (var i = 0; i < out.length; i++) for (var j = i + 1; j < out.length; j++) if (Math.hypot(out[i][1] - out[j][1], out[i][2] - out[j][2]) < 9) return 'Hay dos jugadores demasiado juntos.';
  return null;
};
G.cleanFormName = function (s) { return String(s || '').replace(/[^A-Za-z0-9ÁÉÍÓÚáéíóúÑñÜü .\-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24); };
G.saveCustomForm = function (name, slots, oldName) {
  var S = G.S, c = S.clubs[S.user];
  name = G.cleanFormName(name);
  if (!name) return 'Ponele un nombre.';
  if (G.BASE_FORMS.indexOf(name) >= 0) return 'Ese nombre ya lo usa una formación del juego.';
  S.customForms = S.customForms || {};
  if (name !== oldName && S.customForms[name]) return 'Ya tenés una formación con ese nombre.';
  if (!oldName && Object.keys(S.customForms).length >= G.CF_MAX) return 'Podés guardar hasta ' + G.CF_MAX + ' formaciones propias. Borrá alguna.';
  var err = G.formCheck(slots); if (err) return err;
  var prev = oldName ? S.customForms[oldName] : null, fam = oldName ? c.fam[oldName] : null;
  if (oldName && oldName !== name) { delete S.customForms[oldName]; delete c.fam[oldName]; }
  S.customForms[name] = slots.map(function (s) { return [s[0], Math.round(s[1]), Math.round(s[2])]; });
  // familiaridad: una nueva arranca baja; al retocar una existente se conserva, salvo que cambien los puestos
  var same = prev && prev.map(function (s) { return s[0]; }).sort().join() === slots.map(function (s) { return s[0]; }).sort().join();
  c.fam[name] = fam == null ? 20 : same ? fam : Math.min(fam, 50);
  G.syncForms();
  c.tactic.form = name;
  G.refit(c, c.xi.map(function (s) { return s.id; }));
  return null;
};
G.deleteCustomForm = function (name) {
  var S = G.S, c = S.clubs[S.user];
  if (!S.customForms || !S.customForms[name]) return;
  delete S.customForms[name]; delete c.fam[name];
  G.syncForms();
  if (c.tactic.formOff === name) c.tactic.formOff = null;
  if (c.tactic.form === name) { c.tactic.form = '4-4-2'; if (c.fam['4-4-2'] == null) c.fam['4-4-2'] = 20; G.refit(c, c.xi.map(function (s) { return s.id; })); }
};

/* ---------- Editor ---------- */
G.ROLES_OUT = ['DFC', 'LD', 'LI', 'MCD', 'MC', 'MD', 'MI', 'MCO', 'ED', 'EI', 'DC'];
U.formEditor = function (editName) {
  var S = G.S, c = U.uc(), base = editName || c.tactic.form;
  var slots = (G.FORMS[base] || G.FORMS['4-4-2']).map(function (s) { return s.slice(); }), sel = null;
  var name = editName || '';
  var draw = function () {
    var dots = slots.map(function (s, i) {
      return '<div class="slot ' + (sel === i ? 'sel' : '') + '" data-fi="' + i + '" style="left:' + s[1] + '%;top:' + (100 - s[2]) + '%"><div class="dot" style="background:' + c.c1 + ';color:' + (U.light(c.c1) ? '#111' : '#fff') + '">' + s[0] + '</div></div>';
    }).join('');
    var err = G.formCheck(slots);
    $('#fe').innerHTML = '<div class="pitch" id="fep" style="max-width:360px;cursor:crosshair">' + U.pitchLines + dots + '</div>' +
      '<p class="small" style="text-align:center;margin:6px 0 0">Dibujo: <b>' + G.formShape(slots) + '</b>' + (err ? ' · <span style="color:var(--red)">' + err + '</span>' : ' · <span style="color:var(--good)">Lista para guardar</span>') + '</p>' +
      (sel != null && slots[sel][0] !== 'POR' ? '<div class="row" style="justify-content:center;margin-top:6px"><label class="small">Puesto del jugador elegido <select id="ferole">' + G.ROLES_OUT.map(function (r) { return '<option value="' + r + '"' + (r === slots[sel][0] ? ' selected' : '') + '>' + r + ' · ' + G.POS_NAME[r] + '</option>'; }).join('') + '</select></label></div>' : '');
    $('#fep').onclick = function (e) {
      var d = e.target.closest('[data-fi]');
      if (d) { var i = +d.dataset.fi; if (slots[i][0] === 'POR') return U.toast('El arquero no se mueve.'); sel = sel === i ? null : i; return draw(); }
      if (sel == null) return U.toast('Primero tocá un jugador.');
      var r = this.getBoundingClientRect(), x = G.clamp((e.clientX - r.left) / r.width * 100, 8, 92), y = G.clamp(100 - (e.clientY - r.top) / r.height * 100, 14, 90);
      x = Math.round(x / 2) * 2; y = Math.round(y / 2) * 2;
      slots[sel] = [G.roleAt(x, y), x, y];
      draw();
    };
    var rs = $('#ferole'); if (rs) rs.onchange = function () { slots[sel][0] = this.value; draw(); };
  };
  var mine = Object.keys(S.customForms || {});
  U.modal('<div class="mdh"><h2 style="margin:0;flex:1">' + (editName ? 'Editar formación' : 'Nueva formación') + '</h2><button class="x" aria-label="Cerrar">✕</button></div><div class="mdb">' +
    '<p class="small mute" style="margin-top:0">Tocá un jugador y después el lugar de la cancha donde lo querés. El puesto sale de la zona (lo podés cambiar a mano). Una formación nueva arranca con poca familiaridad: hay que entrenarla.</p>' +
    '<div class="row" style="align-items:flex-end;margin-bottom:8px"><label class="small" style="flex:1;min-width:160px">Nombre<br><input id="fen" maxlength="24" style="width:100%" value="' + G.esc(name) + '" placeholder="Ej.: 3-4-3 rombo"></label>' +
    (editName ? '' : '<label class="small">Partir de<br><select id="febase">' + Object.keys(G.FORMS).map(function (f) { return '<option' + (f === base ? ' selected' : '') + '>' + G.esc(f) + '</option>'; }).join('') + '</select></label>') + '</div>' +
    '<div id="fe"></div><div class="row" style="justify-content:flex-end;margin-top:12px">' + (editName ? '<button class="dng" id="fedel">Borrar</button><span class="sp"></span>' : '') + '<button id="fecan">Cancelar</button><button class="pri" id="fesave">Guardar y usar</button></div>' +
    (mine.length && !editName ? '<p class="small mute" style="margin-bottom:0">Tus formaciones: ' + mine.map(G.esc).join(', ') + ' (' + mine.length + ' de ' + G.CF_MAX + ').</p>' : '') + '</div>');
  draw();
  var fb = $('#febase'); if (fb) fb.onchange = function () { slots = G.FORMS[this.value].map(function (s) { return s.slice(); }); sel = null; draw(); };
  $('#fecan').onclick = function () { U.close(); };
  $('#fesave').onclick = function () {
    var e = G.saveCustomForm($('#fen').value, slots, editName || null);
    if (e) return U.toast(e);
    U.close(); U.tSel = null; U.vTactica(); U.toast('Formación guardada: ahora jugás con ' + c.tactic.form + '.');
  };
  var dl = $('#fedel'); if (dl) dl.onclick = function () { if (!confirm('¿Borrar la formación ' + editName + '?')) return; G.deleteCustomForm(editName); U.close(); U.tSel = null; U.vTactica(); U.toast('Formación borrada.'); };
};
// opciones del dibujo con pelota: '' = el mismo que sin pelota
U.offOptions = function (cur) { return '<option value="">Igual que sin pelota</option>' + U.formOptions(cur || ''); };
/* dibujo con pelota: qué puesto ocupa cada titular al atacar y cuánto le exige el cambio de función */
G.dualPlan = function (c) {
  var t = c.tactic; if (!G.hasDual(t) || !c.xi) return null;
  var side = { tac: t, on: c.xi.map(function (s) { return { id: s.id, pos: s.pos, x: s.x, y: s.y }; }) };
  G.dualSync(side);
  return side.on.map(function (s) { var p = G.S.players[s.id]; return { id: s.id, pos: s.pos, posA: s.posA, dA: s.dA, pen: G.dualPen(p, s.dA), ovrA: G.ovrAt(p, s.posA) }; });
};
U.dualNote = function (c) {
  var dp = G.dualPlan(c), t = c.tactic;
  if (!dp) return '<p class="small mute" style="margin:6px 0 0">Podés elegir otro dibujo para cuando tenés la pelota (por ejemplo, defender 4-4-2 y atacar 4-3-3). Cada jugador ocupa en ataque el puesto más cercano al suyo.</p>';
  var mv = dp.filter(function (r) { return r.posA !== r.pos; }).sort(function (a, b) { return b.pen - a.pen; });
  var lvl = function (r) { return r.pen >= 0.05 ? '<span style="color:var(--red)">no le da el físico</span>' : r.pen >= 0.02 ? '<span style="color:var(--warn,#c80)">le cuesta</span>' : r.dA >= 12 ? 'lo cumple' : 'cambio corto'; };
  return '<p class="small" style="margin:6px 0 0">Con pelota: <b>' + G.esc(t.formOff) + '</b> · familiaridad ' + Math.round(c.fam[t.formOff] || 20) + '% (con dos dibujos el trabajo táctico se reparte y cada uno avanza más lento).</p>' +
    (mv.length ? '<ul class="small" style="margin:4px 0 0;padding-left:18px">' + mv.map(function (r) { var p = G.S.players[r.id]; return '<li>' + G.esc(G.pname(p)) + ': ' + r.pos + ' → ' + r.posA + ' (rinde ' + r.ovrA + ' con pelota; resistencia ' + Math.round(p.a.sta) + ', sacrificio ' + Math.round(p.a.wor) + ') · ' + lvl(r) + '</li>'; }).join('') + '</ul>' : '') +
    '<p class="small mute" style="margin:4px 0 0">Los que se desplazan mucho entre fases se cansan antes; sin resistencia ni sacrificio llegan tarde a una de las dos funciones.</p>';
};
// opciones del selector de formación (las del juego y, aparte, las propias)
U.formOptions = function (cur) {
  var opt = function (f) { return '<option value="' + G.esc(f) + '"' + (f === cur ? ' selected' : '') + '>' + G.esc(f) + '</option>'; };
  var mine = Object.keys(G.FORMS).filter(G.isCustomForm);
  return G.BASE_FORMS.map(opt).join('') + (mine.length ? '<optgroup label="Tus formaciones">' + mine.map(opt).join('') + '</optgroup>' : '');
};
