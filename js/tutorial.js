/* Tutorial «Tu primera semana»: una caja en Inicio con los pasos de una semana normal.
   Reglas:
   - Solo en partidas nuevas: S.tuto se crea al apretar el botón de empezar y en ningún otro lado. Las partidas viejas
     o importadas no lo tienen y no ven nada (no hace falta migración).
   - S.tuto = { ok: { pla: 1, tac: 1, ent: 1 }, hide: 0 | 1, fin: 0 | día del primer partido jugado }. Solo datos.
   - No bloquea nada, el orden es libre, no da premios ni toca el partido.
   - La pretemporada no se guarda como paso: se mira S.preseason.
   - Táctica y entrenamiento cuentan cuando un toque o cambio del DT en la pantalla modifica algo, o si toca
     «Está bien así». Lo que cambia solo (al pasar los días o al preparar el partido) no cuenta.
   - Con un partido propio jugado, la caja se despide; «Entendido» la borra y a los 7 días se borra sola.
     Si estaba oculta, se borra sin decir nada. */

G.TUTO_DIAS = 7;
G.TUTO_PASOS = [
  { k: 'pre', n: 'Pretemporada', t: '¿Llegamos con piernas o con el equipo aceitado?', b: 'Elegir plan' },
  { k: 'pla', n: 'Plantel', t: 'Mire quiénes son los mejores. Toque a uno para ver su ficha.', b: 'Ver plantel' },
  { k: 'tac', n: 'Táctica', t: 'Elija cómo jugamos. Si duda, el equipo lo armo yo.', b: 'Ir a Táctica' },
  { k: 'ent', n: 'Entrenamiento', t: 'Con elegir el ejercicio de la semana alcanza.', b: 'Ir a Entrenamiento' },
  { k: 'par', n: 'A la cancha', t: 'El amistoso es para probar: no cuenta para nada oficial.', b: 'Continuar' }
];
G.TUTO_TIPS = {
  pla: 'Míster, MED es el nivel de cada uno en su puesto. Toque un nombre para ver su ficha.',
  tac: 'Míster, empiece por la formación. Con «Elegir equipo automáticamente» le armo el once.',
  ent: 'Míster, elija el ejercicio de la semana. El resto ya viene armado.'
};

/* ---------- estado ---------- */
// día del primer partido propio jugado, o null
G.tutoJugado = function () {
  var S = G.S, d = null;
  (S.fixtures || []).forEach(function (f) { if (f.done && !f.cancel && (f.h === S.user || f.a === S.user) && (d === null || f.day < d)) d = f.day; });
  return d;
};
// pone al día el cierre y devuelve el tutorial vigente (o null)
G.tutoSync = function () {
  var S = G.S; if (!S || !S.tuto) return null;
  var t = S.tuto;
  if (!t.fin && S.user >= 0) {
    var d = G.tutoJugado();
    if (d !== null) {
      if (t.hide) { delete S.tuto; return null; }
      t.fin = d;
    }
  }
  if (t.fin && S.day >= t.fin + G.TUTO_DIAS) { delete S.tuto; return null; }
  return t;
};
G.tutoHecho = function (k) {
  var S = G.S;
  if (k === 'pre') return !S.preseason || !!S.preseason.done;
  return !!(S.tuto && S.tuto.ok[k]);
};
// guarda, salvo en medio de un partido en vivo (ahí guarda el juego al terminar)
U.tutoSave = function () { if (!U.curMatch) U.save(true); };
// marca un paso; devuelve true solo si recién ahora quedó hecho
G.tutoMark = function (k) {
  var t = G.tutoSync(); if (!t || t.fin || t.ok[k]) return false;
  t.ok[k] = 1; U.tutoSave(); return true;
};
G.DAILY = G.DAILY || []; G.DAILY.push(function () { G.tutoSync(); });

/* ---------- caja de Inicio ---------- */
U.tutoBox = function () {
  var t = G.tutoSync(); if (!t || t.hide) return '';
  var open = '<div class="box" id="tutoBox" style="margin-top:14px">';
  if (t.fin) return open + '<h3>Tu primera semana</h3><p style="margin-top:0">Listo, míster. Así es cada semana: preparar, jugar y corregir.</p><button class="pri" data-tuto="fin">Entendido</button></div>';
  var hechos = G.TUTO_PASOS.filter(function (p) { return G.tutoHecho(p.k); }).length, primero = true, nx = U.nextFx();
  var pasos = G.TUTO_PASOS.map(function (p) {
    if (G.tutoHecho(p.k)) return '<div class="small" style="padding:6px 0;border-top:1px solid var(--line);opacity:.6"><b style="color:var(--good)">✓</b> ' + p.n + '</div>';
    var txt = p.k === 'par' && !(nx && nx.comp === 'AMI') ? 'Llegó la hora: preparar, jugar y corregir.' : p.t;
    var cls = primero ? 'pri' : ''; primero = false;
    return '<div class="row" style="padding:8px 0;border-top:1px solid var(--line);flex-wrap:nowrap"><div style="flex:1;min-width:0"><b>' + p.n + '</b><div class="small">' + txt + '</div></div><button class="' + cls + '" data-tuto="' + p.k + '" style="flex:none;max-width:45%">' + (p.k === 'par' && G.userMatchToday() ? 'Ir al partido' : p.b) + '</button></div>';
  }).join('');
  return open + '<div class="row"><h3 style="margin:0">Tu primera semana</h3><span class="sp"></span><span class="tag">' + hechos + ' de ' + G.TUTO_PASOS.length + '</span></div>' +
    '<p class="small" style="margin:8px 0"><span class="mute">Asistente:</span> «Míster, le ordené lo urgente. Lo demás puede esperar.»</p>' + pasos +
    '<div style="text-align:right;border-top:1px solid var(--line);padding-top:6px"><button class="small mute" data-tuto="hide" style="background:none;border:0;text-decoration:underline">Ya sé jugar, ocultar</button></div></div>';
};
// abre en la bandeja el aviso de la pretemporada
U.tutoPretemp = function () {
  var ms = G.S.inbox.filter(function (m) { return m.act === 'pretemp'; });
  var m = ms.filter(function (x) { return !x.done; })[0] || ms[0];
  if (!m) return U.toast('No encuentro el aviso de la pretemporada en la bandeja.');
  U.msgSel = m.id; U.showMsg();
  var r = document.getElementById('mr'); if (r) r.scrollIntoView({ block: 'start' });
};
U.tutoAct = function (k) {
  var t = G.tutoSync(), S = G.S;
  if (!t) return U.render();
  if (k === 'pre') return U.tutoPretemp();
  if (k === 'pla') return U.go('plantel');
  if (k === 'tac') return U.go('tactica');
  if (k === 'ent') return U.go('entreno');
  if (k === 'par') return U.cont();
  if (k === 'fin') delete S.tuto;
  else if (k === 'hide') t.hide = 1;
  U.tutoSave(); U.render();
};
U.tutoBind = function (el) {
  el.querySelectorAll('[data-tuto]').forEach(function (b) { b.onclick = function () { U.tutoAct(b.getAttribute('data-tuto')); }; });
};
// redibuja solo la caja, si está en pantalla
U.tutoRefresh = function () {
  var el = document.getElementById('tutoBox'); if (!el) return;
  el.insertAdjacentHTML('afterend', U.tutoBox()); el.parentNode.removeChild(el);
  var n = document.getElementById('tutoBox'); if (n) U.tutoBind(n);
};
(function () {
  var base = U.vInicio;
  U.vInicio = function () {
    var r = base.apply(this, arguments), html = U.tutoBox(); if (!html) return r;
    var h = document.getElementById('ml'); h = h && h.closest('.inbox');
    if (h && h.previousElementSibling) { h.previousElementSibling.insertAdjacentHTML('beforebegin', html); U.tutoBind(document.getElementById('tutoBox')); }
    return r;
  };
})();

/* ---------- ayudas en Plantel, Táctica y Entrenamiento ---------- */
// foto de lo que el DT puede cambiar en cada pantalla
U.tutoFirma = {
  tac: function () {
    var S = G.S, c = U.uc();
    return JSON.stringify([c.tactic, (c.xi || []).map(function (s) { return [s.id, s.pos, s.x, s.y]; }), c.bench, c.captain, c.vice, c.pk, c.fkt, c.proles || {}, !!S.autoXI]);
  },
  ent: function () {
    var c = U.uc();
    return JSON.stringify([c.train, c.exw || 'ninguno', c.planOv || {}, c.grp || {}, G.squadOf(c).map(function (p) { return [p.id, p.train || '', p.lplan || '', p.iobj ? p.iobj.k : '']; }).sort(function (a, b) { return a[0] - b[0]; })]);
  }
};
U.TUTO_VISTA = { tactica: 'tac', entreno: 'ent' };
U.TUTO_SENAL = { tac: 'pitch', ent: 'ti' }; // algo propio de cada pantalla: confirma que sigue dibujada
// si la franja quedó arriba de lo que se ve, devuelve cómo acomodar la pantalla después de sacarla (para que no salte)
U.tutoSinSalto = function () {
  var el = document.getElementById('tutoTip'), top = document.getElementById('top'); if (!el) return null;
  if (el.getBoundingClientRect().bottom > Math.max(0, top ? top.getBoundingClientRect().bottom : 0)) return null;
  // referencia: lo primero que viene después del título
  var ref = function () {
    var h = document.querySelector('#view h2'); if (!h) return null;
    var n = (h.parentNode.id === 'view' ? h : h.parentNode).nextElementSibling;
    return n && n.id === 'tutoTip' ? n.nextElementSibling : n;
  };
  var r = ref(); if (!r) return null;
  var y = r.getBoundingClientRect().top;
  return function () { var n = ref(); if (n && !document.getElementById('tutoTip')) window.scrollBy(0, n.getBoundingClientRect().top - y); };
};
U.tutoSinTip = function () {
  var el = document.getElementById('tutoTip'); if (!el) return;
  var fix = U.tutoSinSalto();
  el.parentNode.removeChild(el);
  if (fix) fix();
};
// Antes de cada toque o cambio se saca una foto y después se compara: así solo cuenta lo que provoca el DT.
U.tutoAntes = function (e) {
  var S = G.S, view = U.view, k = U.TUTO_VISTA[view], el = e.target;
  if (!k || !S || !S.tuto || S.tuto.ok[k] || !el.closest || !document.getElementById(U.TUTO_SENAL[k])) return;
  // valen la pantalla y sus ventanas (ficha, editor de formación); no la barra de arriba ni la previa del partido
  if (!el.closest('#view') && !(el.closest('#ov') && !document.getElementById('quick'))) return;
  var v = U.tutoFirma[k](), day = S.day, auto = e.type === 'click' && !!el.closest('#auto,[data-pre]'), n = G.squadOf(U.uc()).length; // pedir el equipo o elegir un estilo cuenta aunque ya estuviera puesto
  setTimeout(function () {
    if (G.S === S && S.day === day && U.view === view && G.squadOf(U.uc()).length === n && // que se vaya un jugador no es trabajar la táctica ni el entrenamiento
      (auto || U.tutoFirma[k]() !== v) && G.tutoMark(k)) U.tutoSinTip();
  }, 0);
};
// se llama después de dibujar cada una de las tres pantallas
U.tutoVista = function (k) {
  var t = G.tutoSync(); if (!t || t.fin || t.hide || t.ok[k]) return;
  var h = document.querySelector('#view h2'); if (!h) return;
  h.insertAdjacentHTML('afterend', '<div class="note" id="tutoTip" style="flex-basis:100%;width:100%;margin:0 0 10px;border-left:4px solid var(--good)"><span class="small">' + G.TUTO_TIPS[k] + '</span>' +
    (U.tutoFirma[k] ? '<div style="margin-top:8px"><button id="tutoOk">Está bien así</button></div>' : '') + '</div>');
  var b = document.getElementById('tutoOk');
  if (b) b.onclick = function () { G.tutoMark(k); U.go('inicio'); };
};
['vPlantel:pla', 'vTactica:tac', 'vEntreno:ent'].forEach(function (x) {
  var fn = x.split(':')[0], k = x.split(':')[1], base = U[fn];
  U[fn] = function () {
    var r = base.apply(this, arguments);
    U.tutoVista(k);
    return r;
  };
});
['click', 'change'].forEach(function (ev) { document.addEventListener(ev, U.tutoAntes, true); });
(function () {
  var base = U.player;
  U.player = function (pid) {
    var r = base.apply(this, arguments), p = G.S.players[pid];
    if (p && p.club === G.S.user && G.tutoMark('pla')) {
      if (U.view === 'plantel') U.tutoSinTip();
      U.tutoRefresh();
    }
    return r;
  };
})();

/* ---------- en Club: volver a mostrarlo ---------- */
(function () {
  var base = U.vClub;
  U.vClub = function () {
    var r = base.apply(this, arguments), t = G.tutoSync(), v = document.getElementById('view');
    if (!t || !t.hide || t.fin || !v) return r;
    var h = v.querySelector('h2'), html = '<div class="box" style="margin-bottom:12px"><div class="row"><span>Tu primera semana</span><span class="sp"></span><button id="tutoVer">Ver los primeros pasos</button></div></div>';
    if (h) h.insertAdjacentHTML('afterend', html); else v.insertAdjacentHTML('afterbegin', html);
    document.getElementById('tutoVer').onclick = function () { t.hide = 0; U.tutoSave(); U.go('inicio'); };
    return r;
  };
})();

/* ---------- partida nueva ---------- */
(function () {
  var base = U.startScreen;
  U.startScreen = function () {
    var r = base.apply(this, arguments), st = document.getElementById('st'); if (!st) return r;
    var go = st.onclick;
    st.onclick = function () { G.S.tuto = { ok: {}, hide: 0, fin: 0 }; return go.apply(this, arguments); };
    return r;
  };
})();
