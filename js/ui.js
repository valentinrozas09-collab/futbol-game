/* Interfaz: vistas, ventanas, guardado */
var U = G.U = { view: 'inicio', sel: null, sort: { k: 'pos', d: 1 }, msgSel: null, tSel: null, search: { pos: '', maxAge: '', minOvr: '', maxVal: '', div: '', free: false, listed: false, q: '' }, compTab: 'L0' };
var $ = function (s) { return document.querySelector(s); };
G.SAVE_KEY = 'futbol_manager_partidas_v1';

/* ---------- utilidades de dibujo ---------- */
U.crestN = 0;
U.crest = function (c, sz) {
  sz = sz || 34;
  if (c.kit) {
    var id = 'cr' + (++U.crestN), sh = 'M20 1 L38 7 V22 C38 34 29 41 20 45 C11 41 2 34 2 22 V7 Z', p = '', c2 = c.c2;
    if (c.kit === 'franjas') { var cols = c.c3 ? [c.c1, c2, c.c3] : [c.c1, c2]; for (var i = 0; i < 7; i++) p += '<rect x="' + (i * 6 - 1) + '" y="0" width="6" height="46" fill="' + cols[i % cols.length] + '"/>'; }
    else if (c.kit === 'banda') p = '<path d="M-4 40 L30 -4 L42 -4 L8 40 Z" fill="' + c2 + '"/>';
    else if (c.kit === 'faja') p = '<rect x="0" y="15" width="40" height="11" fill="' + c2 + '"/>';
    else if (c.kit === 'mitades') p = '<rect x="20" y="0" width="20" height="46" fill="' + c2 + '"/>';
    else if (c.kit === 'v') p = '<path d="M2 7 L20 30 L38 7 L38 13 L20 36 L2 13 Z" fill="' + c2 + '"/>';
    var ring = c.kit === 'liso' ? c2 : '#0b1f14', lt = c.kit === 'liso' && U.light(c.c1);
    return '<svg class="crest" width="' + sz + '" height="' + Math.round(sz * 1.15) + '" viewBox="0 0 40 46" aria-hidden="true"><defs><clipPath id="' + id + '"><path d="' + sh + '"/></clipPath></defs><g clip-path="url(#' + id + ')"><rect width="40" height="46" fill="' + c.c1 + '"/>' + p + '</g><path d="' + sh + '" fill="none" stroke="#0b1f14" stroke-width="2"/>' + (c.kit === 'liso' ? '<path d="M20 4 L35 9 V22 C35 32 27.5 38 20 41.5 C12.5 38 5 32 5 22 V9 Z" fill="none" stroke="' + ring + '" stroke-width="1.6"/>' : '') + '<text x="20" y="27" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="13" fill="' + (lt ? '#111' : '#fff') + '" stroke="' + (lt ? '#fff' : '#000') + '" stroke-width="' + (c.kit === 'liso' ? '.6' : '2.2') + '" paint-order="stroke">' + G.esc(c.ab) + '</text></svg>';
  }
  return '<svg class="crest" width="' + sz + '" height="' + Math.round(sz * 1.15) + '" viewBox="0 0 40 46" aria-hidden="true"><path d="M20 1 L38 7 V22 C38 34 29 41 20 45 C11 41 2 34 2 22 V7 Z" fill="' + c.c1 + '" stroke="#0b1f14" stroke-width="2"/><path d="M20 4 L35 9 V22 C35 32 27.5 38 20 41.5 Z" fill="' + c.c2 + '" opacity=".55"/><text x="20" y="27" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="13" fill="' + (U.light(c.c1) ? '#111' : '#fff') + '" stroke="' + (U.light(c.c1) ? '#fff' : '#000') + '" stroke-width=".6" paint-order="stroke">' + G.esc(c.ab) + '</text></svg>';
};
U.light = function (hex) { var n = parseInt(hex.slice(1), 16); return ((n >> 16) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114) > 160; };
U.pos = function (pos) { return '<span class="pos p' + G.LINE[pos] + '">' + pos + '</span>'; };
U.ovr = function (p, pos) { var o = pos ? G.ovrAt(p, pos) : G.ovr(p); var t = pos ? String(o) : G.ovrShown(p); return '<span class="ovr ' + G.ovrColor(o) + '">' + t + '</span>'; };
U.bar = function (v, inv) { var c = v >= 75 ? '' : v >= 55 ? 'w' : 'b'; return '<div class="bar" title="' + Math.round(v) + '%"><i class="' + c + '" style="width:' + G.clamp(v, 0, 100) + '%"></i></div>'; };
U.morTxt = function (m) { return m >= 85 ? 'Excelente' : m >= 70 ? 'Muy buena' : m >= 55 ? 'Buena' : m >= 40 ? 'Regular' : m >= 25 ? 'Baja' : 'Muy baja'; };
U.stars = function (s) { var f = Math.floor(s), h = s - f >= 0.5; return '<span class="stars">' + '★'.repeat(f) + (h ? '½' : '') + '</span>'; };
U.avgForm = function (p) { return p.form.length ? (p.form.reduce(function (a, b) { return a + b; }, 0) / p.form.length) : 0; };
U.status = function (p) {
  var s = '';
  if (p.inj) s += '<span class="tag r" title="' + G.esc(p.inj.n) + '">Lesión ' + p.inj.d + 'd</span>';
  if (p.sus > 0) s += '<span class="tag r">Susp. ' + p.sus + '</span>';
  if (p.leaveDay) s += '<span class="tag y" title="Vendido a Europa: se va el ' + G.fmtDate(p.leaveDay) + '">Vendido</span>';
  if (p.euroUpset) s += '<span class="tag r" title="Rechazaste su venta a Europa">Dolido</span>';
  if (p.job) s += '<span class="tag" title="También trabaja: ' + G.esc(p.job) + '. Entrena menos y se recupera peor.">Trabaja</span>';
  if (p.listed) s += '<span class="tag y">Transferible</span>';
  if (p.loanListed) s += '<span class="tag y">Cedible</span>';
  if (p.prom) s += '<span class="tag" title="Le prometiste minutos hasta el ' + G.fmtDate(p.prom.until) + '">Prometido</span>';
  if (p.loan) s += '<span class="tag">' + (p.loan.from === G.S.user ? 'Cedido a ' + G.esc(G.S.clubs[p.club].ab) : 'A préstamo') + '</span>';
  if (p.unhappy >= 4) s += '<span class="tag r">Descontento</span>';
  if (p.train && p.train.indexOf('pos:') === 0) s += '<span class="tag">→' + p.train.slice(4) + '</span>';
  return s;
};
U.toast = function (t, ms) { var d = document.createElement('div'); d.className = 'toast'; d.innerHTML = t; document.body.appendChild(d); setTimeout(function () { d.remove(); }, ms || 2600); };
U.uc = function () { return G.S.clubs[G.S.user]; };
U.pitchLines = '<svg class="lines" viewBox="0 0 68 100" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="rgba(255,255,255,.55)" stroke-width=".4"><rect x="1.5" y="1.5" width="65" height="97"/><line x1="1.5" y1="50" x2="66.5" y2="50"/><circle cx="34" cy="50" r="9"/><rect x="14" y="1.5" width="40" height="16"/><rect x="24" y="1.5" width="20" height="6"/><rect x="14" y="82.5" width="40" height="16"/><rect x="24" y="92.5" width="20" height="6"/></g></svg>';

/* ---------- guardado ----------
   Índice en G.SAVE_KEY: { pXXXX: { name, date, v: 2 } }.
   Cada partida va en su propia clave (G.SAVE_KEY + '_' + pXXXX):
   'gz1:' + base64(gzip(json compacto)) o, si el navegador no comprime, 'js1:' + json.
   Las partidas viejas (v1) tenían el json entero dentro del índice en "data". */
G.ATTR_KEYS = G.ATTRS.map(function (a) { return a[0]; });
G.pack = function (S) {
  return JSON.stringify(S, function (k, v) {
    if (k === 'a' && v && this && this.hid && !Array.isArray(v)) return G.ATTR_KEYS.map(function (x) { return Math.round((v[x] || 0) * 100); });
    return typeof v === 'number' && !Number.isInteger(v) ? Math.round(v * 100) / 100 : v;
  });
};
G.dump = G.pack;
G.unpack = function (S) {
  if (S && S.players) Object.keys(S.players).forEach(function (id) {
    var p = S.players[id];
    if (p && Array.isArray(p.a)) { var o = {}; G.ATTR_KEYS.forEach(function (x, i) { o[x] = (p.a[i] || 0) / 100; }); p.a = o; }
  });
  return S;
};
U.canZip = typeof CompressionStream !== 'undefined' && typeof DecompressionStream !== 'undefined';
U.zip = function (str) {
  var cs = new Blob([str]).stream().pipeThrough(new CompressionStream('gzip'));
  return new Response(cs).arrayBuffer().then(function (buf) {
    var b = new Uint8Array(buf), out = '', CH = 0x8000;
    for (var i = 0; i < b.length; i += CH) out += String.fromCharCode.apply(null, b.subarray(i, i + CH));
    return 'gz1:' + btoa(out);
  });
};
U.unzip = function (val) {
  if (val.slice(0, 4) === 'js1:') return Promise.resolve(val.slice(4));
  if (val.slice(0, 4) !== 'gz1:') return Promise.resolve(val);
  var bin = atob(val.slice(4)), b = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
  return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
};
U.slots = function () { try { return JSON.parse(localStorage.getItem(G.SAVE_KEY) || '{}'); } catch (e) { return {}; } };
U.slotKey = function (k) { return G.SAVE_KEY + '_' + k; };
// devuelve una promesa con el json de la partida
U.readSlot = function (k) {
  var meta = U.slots()[k];
  if (!meta) return Promise.reject(new Error('no existe'));
  if (meta.data) return Promise.resolve(meta.data);
  var v = localStorage.getItem(U.slotKey(k));
  return v ? U.unzip(v) : Promise.reject(new Error('sin datos'));
};
U.deleteSlot = function (k) {
  var all = U.slots(); delete all[k];
  try { localStorage.removeItem(U.slotKey(k)); localStorage.setItem(G.SAVE_KEY, JSON.stringify(all)); } catch (e) { }
};
U.isQuota = function (e) { return e && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED' || e.code === 22 || e.code === 1014); };
U.saveFail = function (e) {
  U.saveErr = U.isQuota(e) ? 'El navegador se quedó sin espacio y la partida NO se guardó. Borrá partidas viejas desde la pantalla de inicio o usá “Exportar partida” en Club para bajarla a un archivo.' : 'La partida NO se pudo guardar en este navegador (' + (e && e.message ? e.message : 'error desconocido') + '). Usá “Exportar partida” en Club para no perderla.';
  U.showSaveErr();
};
U.showSaveErr = function () {
  var el = document.getElementById('saveerr');
  if (!U.saveErr) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'saveerr'; el.className = 'saveerr'; document.body.appendChild(el); }
  el.innerHTML = '<b>⚠ Guardado fallido.</b> ' + G.esc(U.saveErr) + ' <button id="saveerrx">Entendido</button>';
  document.getElementById('saveerrx').onclick = function () { U.saveErr = null; U.showSaveErr(); };
};
// pasa las partidas viejas (json dentro del índice) a su propia clave comprimida
U.migrateSlots = function () {
  var all = U.slots(), ks = Object.keys(all).filter(function (k) { return all[k].data; });
  return ks.reduce(function (pr, k) {
    return pr.then(function () {
      var json = all[k].data;
      return (U.canZip ? U.zip(json) : Promise.resolve('js1:' + json)).then(function (val) {
        localStorage.setItem(U.slotKey(k), val);
        var a2 = U.slots(); if (a2[k]) { delete a2[k].data; a2[k].v = 2; localStorage.setItem(G.SAVE_KEY, JSON.stringify(a2)); }
      });
    });
  }, Promise.resolve()).catch(function () { });
};
U.saveQ = Promise.resolve();
U.save = function (quiet) {
  var S = G.S, key, json, meta;
  try {
    key = 'p' + (S.slot || (S.slot = Date.now()));
    json = G.pack(S);
    meta = { name: S.manager.name + ' · ' + U.uc().n, date: G.fmtDate(S.day, true), v: 2 };
  } catch (e) { U.saveFail(e); return Promise.resolve(false); }
  U.saveQ = U.saveQ.then(function () {
    return (U.canZip ? U.zip(json) : Promise.resolve('js1:' + json)).then(function (val) {
      localStorage.setItem(U.slotKey(key), val);
      var all = U.slots(); all[key] = meta;
      localStorage.setItem(G.SAVE_KEY, JSON.stringify(all));
      if (U.saveErr) { U.saveErr = null; U.showSaveErr(); }
      if (!quiet) U.toast('Partida guardada.');
      return true;
    });
  }).catch(function (e) { U.saveFail(e); return false; }).then(function (ok) { if (ok) U.migrateSlots(); return ok; });
  return U.saveQ;
};
// descarga un texto como archivo
U.download = function (name, text) {
  var a = document.createElement('a'), url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  a.href = url; a.download = name; document.body.appendChild(a); a.click();
  setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1000);
};
U.exportName = function (S) {
  var c = S.clubs[S.user], d = G.dateOf(S.day);
  var clean = function (t) { return String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase(); };
  return 'fubol-manager_' + clean(c ? c.n : 'partida') + '_' + d.y + '-' + ('0' + d.m).slice(-2) + '-' + ('0' + d.d).slice(-2) + '.json';
};
U.exportGame = function () { U.download(U.exportName(G.S), G.pack(G.S)); U.toast('Partida exportada a un archivo.'); };
U.exportSlot = function (k) {
  U.readSlot(k).then(function (json) { var S = JSON.parse(json); U.download(U.exportName(S), json); }, function () { U.toast('No se pudo leer esa partida.'); });
};
U.loadSlot = function (k) {
  U.readSlot(k).then(function (json) { U.load(json, k); }, function () { U.toast('No se pudo leer esa partida.'); }).catch(function (e) { console.error(e); U.toast('La partida guardada está dañada y no se pudo cargar.'); });
};
U.load = function (json, k) {
  try { G.migrate(G.unpack(JSON.parse(json))); } catch (e) { if (e.oldFmt) { U.toast(G.OLD_FMT_MSG, 9000); return; } throw e; }
  if (k && /^p\d+$/.test(k)) G.S.slot = +k.slice(1);
  U.view = 'inicio'; U.msgSel = null; U.boot();
};

/* ---------- arranque ---------- */
// degradé con flecha en el borde derecho de las pestañas mientras haya más para deslizar
U.tabsEdge = function () { var n = $('#tabs'), w = $('#tabsw'); if (!n || !w) return; w.classList.toggle('more', n.scrollLeft + n.clientWidth < n.scrollWidth - 4); };
window.addEventListener('resize', function () { U.tabsEdge(); });
U.boot = function () {
  if (G.syncForms) G.syncForms();
  document.body.innerHTML = '<header class="top" id="top"></header><div class="tabsw" id="tabsw"><nav class="tabs" id="tabs"></nav></div><main id="view"></main><nav class="bnav" id="bnav" aria-label="Secciones"></nav>';
  U.render(); U.showSaveErr();
};
U.render = function () {
  var S = G.S, c = U.uc();
  if (S.sacked) return U.sackedView();
  var um = G.userMatchToday();
  $('#top').innerHTML = '<div class="cl">' + U.crest(c, 38) + '<div><b>' + G.esc(c.n) + '</b><div class="meta"><span>' + G.fmtDate(S.day, true) + '</span><span>' + G.divLabel(c) + ' · ' + G.posLabel(c.id) + '</span><span>Caja ' + G.money(c.bal) + '</span></div></div></div><span class="sp"></span><div class="gob"><button class="pri" id="go">' + (um ? 'Ir al partido' : 'Continuar') + '</button>' + (um ? '' : '<button class="pri" id="goTo" title="¿Hasta cuándo avanzás?" aria-label="¿Hasta cuándo avanzás?">▾</button>') + '</div>';
  var unread = S.inbox.filter(function (m) { return !m.read; }).length;
  var tabs = [['inicio', 'Inicio'], ['plantel', 'Plantel'], ['tactica', 'Táctica'], ['entreno', 'Entrenamiento'], ['agenda', 'Agenda'], ['vestuario', 'Vestuario'], ['calendario', 'Calendario'], ['torneos', 'Torneos'], ['fichajes', 'Fichajes'], ['cantera', 'Cantera'], ['staff', 'Cuerpo técnico'], ['finanzas', 'Finanzas'], ['club', 'Club']];
  $('#tabs').innerHTML = tabs.map(function (t) { return '<a href="#' + t[0] + '" class="' + (U.view === t[0] ? 'on' : '') + '" data-v="' + t[0] + '">' + t[1] + (t[0] === 'inicio' && unread ? '<span class="bd">' + unread + '</span>' : '') + '</a>'; }).join('');
  $('#go').onclick = U.cont;
  if ($('#goTo')) $('#goTo').onclick = U.advPanel;
  U.tabsEdge();
  $('#tabs').onscroll = U.tabsEdge;
  $('#tabs').onclick = function (e) { var a = e.target.closest('a'); if (!a) return; e.preventDefault(); U.go(a.dataset.v); };
  U.bnav(tabs, unread);
  ({ inicio: U.vInicio, plantel: U.vPlantel, tactica: U.vTactica, entreno: U.vEntreno, agenda: U.vAgenda, vestuario: U.vVestuario, calendario: U.vCal, torneos: U.vTorneos, fichajes: U.vFichajes, cantera: U.vCantera, staff: U.vStaff, finanzas: U.vFin, club: U.vClub }[U.view] || U.vInicio)();
  U.bindLinks($('#view'));
};
/* Barra inferior para teléfono: 4 secciones principales y "Más" con el resto (en computadora queda oculta por CSS) */
U.BNAV_MAIN = ['inicio', 'plantel', 'tactica', 'calendario'];
U.ICONS = {
  inicio: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
  plantel: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.3c3 .1 5.5 2.4 5.5 5.7"/>',
  tactica: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 12h16"/><circle cx="12" cy="12" r="2.6"/><path d="M9 3v3h6V3M9 21v-3h6v3"/>',
  calendario: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  mas: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>'
};
U.ico = function (k) { return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + U.ICONS[k] + '</svg>'; };
U.bnav = function (tabs, unread) {
  var n = $('#bnav'); if (!n) return;
  var main = U.BNAV_MAIN, inMore = main.indexOf(U.view) < 0;
  var name = function (k) { return tabs.filter(function (t) { return t[0] === k; })[0][1]; };
  n.innerHTML = main.map(function (k) { return '<a href="#' + k + '" data-bv="' + k + '" class="' + (U.view === k ? 'on' : '') + '"' + (U.view === k ? ' aria-current="page"' : '') + '>' + U.ico(k) + '<span>' + name(k) + '</span>' + (k === 'inicio' && unread ? '<i class="bd">' + unread + '</i>' : '') + '</a>'; }).join('') +
    '<a href="#mas" data-bv="mas" class="' + (inMore ? 'on' : '') + '">' + U.ico('mas') + '<span>' + (inMore ? name(U.view) : 'Más') + '</span></a>';
  n.onclick = function (e) {
    var a = e.target.closest('a'); if (!a) return; e.preventDefault();
    if (a.dataset.bv !== 'mas') return U.go(a.dataset.bv);
    var rest = tabs.filter(function (t) { return main.indexOf(t[0]) < 0; });
    U.modal('<div class="mdh"><h2 style="margin:0;flex:1">Más secciones</h2><button class="x" aria-label="Cerrar">✕</button></div><div class="mdb"><div class="msheet">' + rest.map(function (t) { return '<button data-mv="' + t[0] + '" class="' + (U.view === t[0] ? 'grn' : '') + '">' + t[1] + '</button>'; }).join('') + '</div></div>', 'sm sheet');
    document.querySelectorAll('[data-mv]').forEach(function (b) { b.onclick = function () { U.close(); U.go(b.dataset.mv); }; });
  };
};
U.phone = function () { return window.matchMedia && window.matchMedia('(max-width:640px)').matches; };
U.go = function (v) { U.view = v; try { history.replaceState(null, '', '#' + v); } catch (e) { } U.render(); window.scrollTo(0, 0); };
U.bindLinks = function (root) {
  root.querySelectorAll('[data-p]').forEach(function (el) { el.onclick = function (e) { e.preventDefault(); e.stopPropagation(); U.player(+el.dataset.p); }; });
  root.querySelectorAll('[data-c]').forEach(function (el) { el.onclick = function (e) { e.preventDefault(); e.stopPropagation(); U.clubView(+el.dataset.c); }; });
  root.querySelectorAll('[data-go]').forEach(function (el) { el.onclick = function (e) { e.preventDefault(); e.stopPropagation(); if (U.close) U.close(); U.go(el.dataset.go); }; });
};

/* ---------- continuar ---------- */
U.cont = function () {
  var S = G.S;
  if (S.sacked) return U.render();
  var um = G.userMatchToday();
  if (um) return U.preMatch(um);
  U.runDays({ max: 40 });
};
/* Avanza días hasta: un partido propio (siempre frena: los partidos del usuario no se simulan solos),
   el despido, un mensaje importante (salvo que se pida no frenar) o el día pedido (o.until). */
U.runDays = function (o) {
  var S = G.S, max = o.max || 400;
  S.stop = false;
  G.ledgerStart();
  for (var i = 0; i < max; i++) {
    G.endDay();
    if (S.sacked || G.userMatchToday()) break;
    if (S.stop && !o.noMsgStop) break;
    S.stop = false;
    if (o.until != null && S.day >= o.until) break;
  }
  G.ledgerEnd(8);
  U.save(true);
  if (S.stop && U.view !== 'inicio') U.view = 'inicio';
  U.render();
};
U.advNoMsg = false; // preferencia de la sesión: frenar o no con mensajes importantes
U.advPanel = function () {
  var S = G.S, nx = U.nextFx(), d1 = S.day + 1, opts = [];
  var winDay = function (open) { for (var d = d1; d < d1 + 400; d++) if (G.windowOpenOn(d) === open && G.windowOpenOn(d - 1) !== open) return d; return null; };
  var isoOf = function (n) { var o = G.dateOf(n); return o.y + '-' + ('0' + o.m).slice(-2) + '-' + ('0' + o.d).slice(-2); };
  opts.push(['day', 'Un día', G.fmtDate(d1, true), d1]);
  opts.push(['week', 'Una semana', 'hasta el ' + G.fmtDate(S.day + 7, true), S.day + 7]);
  if (nx) opts.push(['match', 'Hasta el próximo partido', G.fmtDate(nx.day, true) + ' · ' + (nx.h === S.user ? 'vs ' : 'en ') + G.esc(S.clubs[nx.h === S.user ? nx.a : nx.h].n) + ' · ' + G.esc(G.compName(nx.comp)), null]);
  var wo = G.windowOpen(), wd = winDay(!wo);
  if (wd != null && wo) wd--; // con el mercado abierto: frena en su último día, todavía se puede negociar
  if (wd != null && wd > S.day) opts.push(['win', wo ? 'Hasta el último día del mercado de pases' : 'Hasta que abra el mercado de pases', G.fmtDate(wd, true), wd]);
  if (S.seasonEnd > d1) opts.push(['end', 'Hasta el fin de la temporada', G.fmtDate(S.seasonEnd, true), S.seasonEnd]);
  var html = '<div class="mdh"><h2 style="margin:0;flex:1">¿Hasta cuándo avanzás?</h2><button class="x" aria-label="Cerrar">✕</button></div><div class="mdb"><div class="advl">' +
    opts.map(function (o) { return '<button data-adv="' + o[0] + '"><b>' + o[1] + '</b><span class="small mute">' + o[2] + '</span></button>'; }).join('') +
    '<div class="advd"><label for="advDate"><b>Hasta una fecha</b></label><div class="row"><input type="date" id="advDate" min="' + isoOf(d1) + '" max="' + isoOf(S.seasonEnd + 365) + '" value="' + isoOf(Math.min(S.day + 14, S.seasonEnd + 365)) + '"><button class="grn" id="advGo">Avanzar</button></div></div></div>' +
    '<label class="small advc"><input type="checkbox" id="advMsg"' + (U.advNoMsg ? '' : ' checked') + '> Frenar si llega un mensaje importante (ofertas, lesiones, avisos de la directiva)</label>' +
    '<p class="small mute" style="margin:6px 0 0">El juego siempre frena en tus partidos: los dirigís vos.</p></div>';
  U.modal(html, 'sm');
  var go = function (until) { U.advNoMsg = !$('#advMsg').checked; U.close(); U.runDays({ until: until, noMsgStop: U.advNoMsg }); };
  document.querySelectorAll('[data-adv]').forEach(function (b) { b.onclick = function () { var o = opts.filter(function (x) { return x[0] === b.dataset.adv; })[0]; go(o[3]); }; });
  $('#advGo').onclick = function () {
    var v = $('#advDate').value.split('-').map(Number); if (v.length < 3 || !v[0]) return U.toast('Elegí una fecha.');
    var n = G.dayNum(v[0], v[1], v[2]); if (n <= S.day) return U.toast('Elegí una fecha posterior a hoy.');
    go(n);
  };
};

/* ---------- INICIO ---------- */
U.nextFx = function () { var S = G.S; return S.fixtures.filter(function (f) { return !f.done && (f.h === S.user || f.a === S.user); }).sort(function (a, b) { return a.day - b.day; })[0]; };
U.vInicio = function () {
  var S = G.S, c = U.uc(), fx = U.nextFx(), html = '';
  html += '<div class="grid2"><div>';
  if (fx) {
    var h = S.clubs[fx.h], a = S.clubs[fx.a];
    html += '<div class="next"><div class="tm"><a data-c="' + h.id + '">' + U.crest(h, 64) + '</a><b>' + G.esc(h.n) + '</b><span class="small">' + U.formHtml(h.id) + '</span></div><div class="vs">vs</div><div class="tm"><a data-c="' + a.id + '">' + U.crest(a, 64) + '</a><b>' + G.esc(a.n) + '</b><span class="small">' + U.formHtml(a.id) + '</span></div><div class="info">' + G.compName(fx.comp) + ' · ' + G.roundName(fx) + ' · ' + G.fmtDate(fx.day, true) + ' · ' + G.esc(fx.neutral ? 'Estadio Nacional' : h.stadium) + '</div></div>';
  } else html += '<div class="next"><div class="info">No hay partidos pendientes. Se viene el receso de fin de temporada.</div></div>';
  html += '<h2 style="margin-top:20px">Bandeja de entrada</h2><div class="inbox"><ul id="ml">' + S.inbox.map(function (m) {
    return '<li data-m="' + m.id + '" class="' + (m.read ? '' : 'u ') + (U.msgSel === m.id ? 'on' : '') + '"><b>' + G.esc(m.subj) + '</b><span class="small mute">' + G.esc(m.from) + ' · ' + G.fmtDate(m.day) + '</span></li>';
  }).join('') + '</ul><div class="rd" id="mr"></div></div></div><div>';
  // directiva
  html += '<div class="box"><h3>Directiva</h3><div class="small mute">Objetivo: <b style="color:var(--ink)">' + G.esc(c.obj) + '</b></div><div class="row" style="margin-top:8px"><span>Confianza</span><span class="sp">' + U.bar(c.conf) + '</span><b>' + Math.round(c.conf) + '%</b></div>' + (U.fansBox ? U.fansBox(c) : '') + (U.dirBox ? U.dirBox(c) : '') + '</div>';
  // tabla resumida
  var tk = G.tkeyOf(c.id);
  if (tk) {
    var t = G.sortedTable(tk), mi = t.findIndex(function (r) { return r.id === c.id; }), from = G.clamp(mi - 3, 0, t.length - 7);
    html += '<div class="box" style="margin-top:14px"><h3>' + (c.div === 0 ? G.COMP_NAMES[S.phase] + ' · Zona ' + c.zone : c.div === 1 ? G.LEAGUES[1].n + ' · Zona ' + c.zone : G.ascTableName(tk)) + '</h3>' + U.tableHtml(t.slice(from, from + 7), from, tk, true) + '<a data-go="torneos" class="small">Ver tabla completa</a></div>';
  }
  // noticias
  html += '<div class="box" style="margin-top:14px"><h3>Noticias</h3>' + (S.news.length ? S.news.slice(0, 8).map(function (n) { return '<p class="small" style="margin:0 0 6px"><span class="mute">' + G.fmtDate(n.day) + '</span> ' + G.esc(n.t) + '</p>'; }).join('') : '<p class="small mute">Todavía no hay noticias.</p>') + '</div>';
  html += '</div></div>';
  $('#view').innerHTML = html;
  $('#ml').onclick = function (e) { var li = e.target.closest('li'); if (li) { U.msgSel = +li.dataset.m; U.showMsg(); if (U.phone() && $('#mr')) $('#mr').scrollIntoView({ block: 'start' }); } };
  document.querySelectorAll('[data-go]').forEach(function (a) { a.onclick = function () { U.go(a.dataset.go); }; });
  if (!U.msgSel && S.inbox[0]) U.msgSel = S.inbox[0].id;
  U.showMsg();
};
U.hasForm = function (cid) { var r = G.rowOf(cid); return !!(r && r.f && r.f.length); };
U.formHtml = function (cid) { var r = G.rowOf(cid); return '<span class="frm">' + (r ? r.f : []).map(function (x) { return '<i class="f' + x + '">' + x + '</i>'; }).join('') + '</span>'; };
U.showMsg = function () {
  var S = G.S, m = S.inbox.filter(function (x) { return x.id === U.msgSel; })[0], el = $('#mr');
  if (!el) return;
  if (!m) { el.innerHTML = '<p class="mute">Sin mensajes.</p>'; return; }
  if (!m.read) { m.read = true; var li = document.querySelector('li[data-m="' + m.id + '"]'); if (li) li.classList.remove('u'); var bd = document.querySelector('nav .bd'); if (bd) { var n = S.inbox.filter(function (x) { return !x.read; }).length; if (n) bd.textContent = n; else bd.remove(); } }
  document.querySelectorAll('#ml li').forEach(function (li) { li.classList.toggle('on', +li.dataset.m === m.id); });
  var acts = '';
  if (m.act === 'aioffer' && !m.done) acts = '<div class="row"><button class="grn" data-a="accept">Aceptar</button><button data-a="counter">Pedir 25% más</button><button class="dng" data-a="reject">Rechazar</button></div>';
  if (m.act === 'loanoffer' && !m.done) acts = '<div class="row"><button class="grn" data-a="laccept">Aceptar préstamo</button><button class="dng" data-a="lreject">Rechazar</button></div>';
  if (m.act === 'negotiate' && G.S.pending.some(function (x) { return x.pid === m.pid; })) acts = '<button class="pri" data-a="neg">Negociar contrato</button>';
  if (m.act === 'pretemp' && !m.done) acts = '<div class="row">' + Object.keys(G.PRESEASON).map(function (k) { return '<button class="' + (k === 'equilibrada' ? '' : 'grn') + '" data-a="pre_' + k + '">' + G.PRESEASON[k].n + '</button>'; }).join('') + '</div>';
  if (m.act === 'career' && !m.done) acts = '<div class="row">' + m.opts.map(function (o) { return '<button class="grn" data-a="k_' + o[1] + '">' + G.esc(o[0]) + '</button>'; }).join('') + '</div>';
  if (m.act === 'vest' && !m.done) acts = '<div class="row">' + m.opts.map(function (o) { return '<button class="grn" data-a="v_' + o[1] + '">' + G.esc(o[0]) + '</button>'; }).join('') + '</div>';
  if (m.act === 'opt' && !m.done) acts = '<div class="row">' + m.opts.map(function (o) { return '<button class="grn" data-a="o_' + o[1] + '">' + G.esc(o[0]) + '</button>'; }).join('') + '</div>';
  if (m.act === 'rebid' && !m.done) acts = '<button class="pri" data-a="rebid">Ofertar ' + G.money(m.fee) + '</button>';
  if (m.pid && S.players[m.pid]) acts += ' <button data-a="pl">Ver jugador</button>';
  el.innerHTML = '<h3>' + G.esc(m.subj) + '</h3><p class="small mute">' + G.esc(m.from) + ' · ' + G.fmtDate(m.day, true) + '</p><div>' + m.body + '</div>' + (m.result ? '<div class="note">' + G.esc(m.result) + '</div>' : '') + '<div class="row" style="margin-top:12px">' + acts + '</div>';
  U.bindLinks(el);
  el.querySelectorAll('[data-a]').forEach(function (b) {
    b.onclick = function () {
      var a = b.dataset.a;
      if (a === 'pl') return U.player(m.pid);
      if (a.indexOf('k_') === 0) { var kr = G.careerAct(m, a.slice(2)); if (kr.err) return U.toast(kr.err); if (kr.boot) { U.view = 'inicio'; U.boot(); U.save(true); return; } return U.render(); }
      if (a.indexOf('o_') === 0) { var oe = G.optAct(m, a.slice(2)); if (oe) { U.toast(oe); return U.render(); } U.toast('Hecho.'); return U.render(); }
      if (a.indexOf('v_') === 0) { var ve = G.vestAct(m, a.slice(2)); if (ve) return U.toast(ve); U.toast('Hecho.'); return U.render(); }
      if (a.indexOf('pre_') === 0) { var pr = G.applyPreseason(a.slice(4)); m.done = true; m.result = pr; U.toast('Pretemporada definida.'); return U.render(); }
      if (a === 'laccept' || a === 'lreject') { var le = G.respondLoanOffer(m, a === 'laccept'); if (le) U.toast(le); return U.render(); }
      if (a === 'neg') { var pd = S.pending.filter(function (x) { return x.pid === m.pid; })[0]; return U.negotiate(m.pid, pd.fee); }
      if (a === 'rebid') { var err = G.makeBid(m.pid, m.fee); m.done = true; U.toast(err || 'Oferta enviada. Responderán en unos días.'); return U.render(); }
      var e = G.respondOffer(m.id, a); if (e) U.toast(e); U.render();
    };
  });
};
// marca de cada puesto según la tabla: playoffs, final, Reducido o descenso
U.zoneMark = function (key, n, total) {
  if (key === 'AN') return n === total ? 'var(--red)' : '';
  if (key.indexOf('PN_') === 0) return n === 1 ? 'var(--card)' : n <= 8 ? 'var(--good)' : n > total - 2 ? 'var(--red)' : '';
  if (key === 'BM') return n === 1 ? 'var(--card)' : n <= 9 ? 'var(--good)' : n > total - 2 ? 'var(--red)' : '';
  if (key.indexOf('FA_') === 0) return n <= (total >= 10 ? 5 : 4) ? 'var(--good)' : '';
  if (key.indexOf('FA2_') === 0) return n <= 4 ? 'var(--good)' : '';
  if (key.indexOf('FR_') === 0) return n <= 6 ? 'var(--good)' : '';
  return n <= 8 ? 'var(--good)' : '';
};
U.tableHtml = function (rows, off, key, mini) {
  var S = G.S, started = G.leagueStarted(key), total = Object.keys(S.tables[key] || {}).length;
  var pj = key === 'AN' && !mini && started ? G.conmProjection() : null; // cupos a las copas si terminara hoy
  var CUP = { LIB: ['lib', G.INTL_SHORT, 'LIB', 'var(--blue)'], LIBP: ['libp', G.INTL_SHORT + ' · Fase 3', 'F3', 'var(--blue)'], SUD: ['sud', G.SUD_SHORT, 'SUD', 'var(--gold)'] };
  var cupCell = function (id) { var t = pj && CUP[pj.tag[id]]; return t ? '<span class="tag cup ' + t[0] + '" title="' + G.esc(pj.why[id] || '') + '"><span class="hide-s">' + G.esc(t[1]) + '</span><span class="only-s">' + t[2] + '</span></span>' : ''; };
  return '<div class="scroll"><table><thead><tr><th>#</th><th>Equipo</th><th class="num">PJ</th>' + (mini ? '' : '<th class="num">G</th><th class="num">E</th><th class="num">P</th><th class="num hide-s">GF</th><th class="num hide-s">GC</th>') + '<th class="num">DG</th><th class="num">Pts</th>' + (pj ? '<th>Copa</th>' : '') + (mini ? '' : '<th class="hide-s">Racha</th>') + '</tr></thead><tbody>' + rows.map(function (r, i) {
    var n = off + i + 1, c = S.clubs[r.id], zone = !started ? '' : U.zoneMark(key, n, total);
    if (pj && !zone && CUP[pj.tag[r.id]]) zone = CUP[pj.tag[r.id]][3];
    return '<tr class="cl ' + (r.id === S.user ? 'me' : '') + '" data-c="' + r.id + '"><td style="box-shadow:inset 3px 0 ' + (zone || 'transparent') + '">' + (started ? n : '–') + '</td><td class="nm">' + U.crest(c, 20) + ' ' + G.esc(mini ? c.n.replace(/^(Club |Atlético |Club Atlético |Club Deportivo |Deportivo |Sportivo )/, '') : c.n) + '</td><td class="num">' + r.p + '</td>' + (mini ? '' : '<td class="num">' + r.w + '</td><td class="num">' + r.d + '</td><td class="num">' + r.l + '</td><td class="num hide-s">' + r.gf + '</td><td class="num hide-s">' + r.ga + '</td>') + '<td class="num">' + (r.gf - r.ga) + '</td><td class="num"><b>' + r.pts + '</b></td>' + (pj ? '<td>' + cupCell(r.id) + '</td>' : '') + (mini ? '' : '<td class="hide-s">' + '<span class="frm">' + r.f.map(function (x) { return '<i class="f' + x + '">' + x + '</i>'; }).join('') + '</span></td>') + '</tr>';
  }).join('') + '</tbody></table></div>';
};

/* ---------- PLANTEL ---------- */
U.SORTS = {
  pos: function (p) { return G.POS.indexOf(p.pos) * 100 - G.ovr(p); }, nm: function (p) { return p.ln; }, age: function (p) { return p.age; }, ovr: function (p) { return -G.ovr(p); },
  cond: function (p) { return -p.cond; }, mor: function (p) { return -p.morale; }, frm: function (p) { return -U.avgForm(p); }, apps: function (p) { return -(p.st.apps + p.st.sub); }, g: function (p) { return -p.st.g; },
  val: function (p) { return -p.value; }, wage: function (p) { return -p.contract.wage; }, ct: function (p) { return p.contract.years; }
};
U.vPlantel = function () {
  var c = U.uc(), ps = G.squadOf(c), s = U.sort, f = U.SORTS[s.k];
  ps.sort(function (a, b) { var x = f(a), y = f(b); return (x > y ? 1 : x < y ? -1 : 0) * s.d; });
  var xiIds = (c.xi || []).map(function (x) { return x.id; });
  var th = function (k, t, cl) { return '<th class="s ' + (cl || '') + '" data-s="' + k + '">' + t + (s.k === k ? (s.d > 0 ? ' ▲' : ' ▼') : '') + '</th>'; };
  $('#view').innerHTML = '<div class="row"><h2>Plantel</h2><span class="sp"></span><span class="mute small">' + ps.length + ' jugadores · Edad media ' + (ps.reduce(function (a, p) { return a + p.age; }, 0) / ps.length).toFixed(1) + ' · Sueldos ' + G.money(G.wageBill(c)) + '/sem</span></div><div class="scroll"><table><thead><tr>' + th('pos', 'Pos') + th('nm', 'Jugador') + th('age', 'Edad', 'num') + th('ovr', 'MED', 'num') + th('cond', 'Físico') + th('mor', 'Moral', 'hide-s') + th('frm', 'Forma', 'num') + th('apps', 'PJ', 'num') + th('g', 'Goles', 'num') + th('val', 'Valor', 'num hide-s') + th('wage', 'Sueldo', 'num hide-s') + th('ct', 'Contrato', 'num hide-s') + '</tr></thead><tbody>' + ps.map(function (p) {
    var fa = U.avgForm(p);
    return '<tr class="cl" data-p="' + p.id + '"><td>' + U.pos(p.pos) + '</td><td class="nm">' + (xiIds.indexOf(p.id) >= 0 ? '<b>' : '') + G.esc(G.fullname(p)) + (xiIds.indexOf(p.id) >= 0 ? '</b>' : '') + ' ' + U.status(p) + '<div class="small mute">' + G.esc(G.roleOf(p)) + (c.captain === p.id ? ' · Capitán' : '') + (G.callupOf && p.club === c.id ? ' · ' + G.CALLUP[G.callupOf(c, p)] : '') + '</div></td><td class="num">' + p.age + '</td><td class="num">' + U.ovr(p) + '</td><td>' + U.bar(p.cond) + '</td><td class="hide-s small">' + U.morTxt(p.morale) + '</td><td class="num">' + (fa ? fa.toFixed(2) : '-') + '</td><td class="num">' + (p.st.apps + p.st.sub) + '</td><td class="num">' + p.st.g + '</td><td class="num hide-s">' + G.money(p.value) + '</td><td class="num hide-s">' + G.money(p.contract.wage) + '</td><td class="num hide-s">' + (G.S.year + p.contract.years - 1) + '</td></tr>';
  }).join('') + '</tbody></table></div>';
  if (U.semanaBox) $('#view').insertAdjacentHTML('beforeend', U.semanaBox(c));
  var out = (c.loanOut || []).map(function (id) { return G.S.players[id]; }).filter(Boolean);
  if (out.length) $('#view').insertAdjacentHTML('beforeend', '<h3 style="margin-top:20px">Jugadores cedidos</h3><div class="scroll"><table><thead><tr><th>Pos</th><th>Jugador</th><th class="num">Edad</th><th class="num">MED</th><th>Club</th><th class="num">PJ</th><th class="num">Goles</th><th class="num">Prom.</th><th class="num">Sueldo que pagás</th></tr></thead><tbody>' + out.map(function (p) { var ls = p.loanSt || {}; return '<tr class="cl" data-p="' + p.id + '"><td>' + U.pos(p.pos) + '</td><td class="nm">' + G.esc(G.fullname(p)) + '</td><td class="num">' + p.age + '</td><td class="num">' + U.ovr(p) + '</td><td>' + U.crest(G.S.clubs[p.club], 18) + ' ' + G.esc(G.S.clubs[p.club].n) + '</td><td class="num">' + (ls.apps || 0) + '</td><td class="num">' + (ls.g || 0) + '</td><td class="num">' + (ls.apps ? (ls.rt / ls.apps).toFixed(2) : '-') + '</td><td class="num">' + G.money(Math.round(p.contract.wage * (1 - p.loan.pct / 100))) + '</td></tr>'; }).join('') + '</tbody></table></div>');
  document.querySelectorAll('th[data-s]').forEach(function (t) { t.onclick = function () { var k = t.dataset.s; if (U.sort.k === k) U.sort.d *= -1; else U.sort = { k: k, d: 1 }; U.vPlantel(); U.bindLinks($('#view')); }; });
};

/* ---------- FICHA DE JUGADOR ---------- */
U.modal = function (html, cls) {
  U.close();
  var ov = document.createElement('div'); ov.className = 'ov'; ov.id = 'ov';
  ov.innerHTML = '<div class="md ' + (cls || '') + '" role="dialog" aria-modal="true">' + html + '</div>';
  ov.onclick = function (e) { if (e.target === ov) U.close(); };
  document.body.appendChild(ov);
  ov.querySelectorAll('.x').forEach(function (b) { b.onclick = U.close; });
  U.bindLinks(ov);
  return ov;
};
U.close = function () { var o = $('#ov'); if (o) o.remove(); };
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') U.close(); });
U.player = function (pid) {
  var S = G.S, p = S.players[pid]; if (!p) return;
  var mine = p.club === S.user, club = p.club >= 0 ? S.clubs[p.club] : null, kn = G.knowOf(p), w = G.PW[p.pos];
  var groups = p.pos === 'POR' ? ['P', 'M', 'F'] : ['T', 'M', 'F'];
  var attrs = groups.map(function (g) {
    return '<div><h3>' + G.GROUPS[g] + '</h3>' + G.ATTRS.filter(function (a) { return a[2] === g; }).map(function (a) {
      var sh = G.attrShown(p, a[0]), v = sh.v, cl = v >= 16 ? 'a4' : v >= 11 ? 'a3' : v >= 6 ? 'a2' : 'a1';
      return '<div class="at ' + (w[a[0]] ? 'key' : '') + '"><span>' + a[1] + '</span><b class="' + cl + '">' + sh.t + '</b></div>';
    }).join('') + '</div>';
  }).join('');
  var pot = G.potShown(p);
  var posList = G.POS.filter(function (q) { return p.fam[q] >= 10; }).sort(function (a, b) { return p.fam[b] - p.fam[a]; });
  var famTxt = posList.map(function (q) { return U.pos(q) + ' <span class="small mute">' + (p.fam[q] >= 20 ? 'Natural' : p.fam[q] >= 15 ? 'Competente' : 'Aceptable') + '</span>'; }).join(' ');
  var avg = p.st.apps + p.st.sub ? (p.st.rt / (p.st.apps + p.st.sub)).toFixed(2) : '-';
  var html = '<div class="mdh"><div class="big">' + (kn >= 100 ? G.ovr(p) : G.ovrShown(p)) + '</div><div><h2 style="margin:0">' + G.esc(G.fullname(p)) + '</h2><div class="small">' + G.POS_NAME[p.pos] + ' · ' + p.age + ' años · ' + G.NATS[p.nat].n + ' · ' + p.h + ' cm · Pie ' + ({ D: 'derecho', I: 'izquierdo', A: 'ambidiestro' })[p.foot] + '</div><div class="small">' + (club ? U.crest(club, 18) + ' ' + G.esc(club.n) : 'Agente libre') + ' ' + U.status(p) + '</div></div><button class="x" aria-label="Cerrar">✕</button></div><div class="mdb">';
  html += '<div class="kv"><div><small>Valor</small><b>' + G.money(p.value) + '</b></div><div><small>Potencial</small><b>' + (pot ? U.stars(pot[0]) + (pot[1] !== pot[0] ? ' – ' + pot[1] : '') : '<span class="small mute">Requiere ojeo</span>') + '</b></div>' +
    (p.contract ? '<div><small>Sueldo</small><b>' + G.money(p.contract.wage) + '/sem</b></div><div><small>Contrato hasta</small><b>Dic ' + (S.year + p.contract.years - 1) + '</b></div><div><small>Rol</small><b>' + p.contract.role + '</b></div>' : '') +
    (mine ? '<div><small>Moral</small><b>' + U.morTxt(p.morale) + '</b></div><div><small>Estado físico</small><b>' + Math.round(p.cond) + '%</b></div>' : '<div><small>Conocimiento</small><b>' + kn + '%</b></div>') + '</div>';
  html += '<div class="attrs">' + attrs + '</div><p class="small" style="margin-top:12px">Posiciones: ' + famTxt + '</p>';
  (G.PLAYER_EXTRA || []).forEach(function (f) { html += f(p, mine) || ''; }); // datos de otros módulos (identidad, minutos, carga...)
  html += '<div class="grid2e" style="margin-top:12px"><div class="box"><h3>Temporada ' + G.seasonLabel(S.year) + '</h3><div class="kv" style="margin:0"><div><small>Partidos</small><b>' + p.st.apps + (p.st.sub ? ' (+' + p.st.sub + ')' : '') + '</b></div><div><small>Goles</small><b>' + p.st.g + '</b></div><div><small>Asist.</small><b>' + p.st.as + '</b></div><div><small>Prom.</small><b>' + avg + '</b></div><div><small>Figura</small><b>' + p.st.mom + '</b></div><div><small>Tarjetas</small><b>' + p.st.yc + ' / ' + p.st.rc + '</b></div></div><p class="small mute" style="margin:8px 0 0">Últimas notas: ' + (p.form.length ? p.form.map(function (x) { return x.toFixed(1); }).join(' · ') : 'sin partidos') + '</p></div>';
  html += '<div class="box"><h3>Trayectoria</h3>' + (p.hist.length ? '<table><thead><tr><th>Temp.</th><th>Club</th><th class="num">PJ</th><th class="num">G</th><th class="num">Prom.</th></tr></thead><tbody>' + p.hist.slice().reverse().map(function (h) { return '<tr><td>' + h.y + '</td><td>' + h.c + '</td><td class="num">' + h.apps + '</td><td class="num">' + h.g + '</td><td class="num">' + (h.rt || '-') + '</td></tr>'; }).join('') + '</tbody></table>' : '<p class="small mute">Primera temporada registrada.</p>') + '</div></div>';
  html += '<div class="row" style="margin-top:16px" id="pact"></div><div id="pmsg"></div></div>';
  U.modal(html);
  var acts = $('#pact'), add = function (t, fn, cl) { var b = document.createElement('button'); b.textContent = t; if (cl) b.className = cl; b.onclick = fn; acts.appendChild(b); };
  if (p.loan) {
    var lf = S.clubs[p.loan.from];
    $('#pmsg').innerHTML = '<div class="note">' + (p.loan.from === S.user ? 'Cedido a <b>' + G.esc(club.n) + '</b>' : 'A préstamo desde <b>' + G.esc(lf.n) + '</b>') + ' hasta fin de temporada. El club que lo recibe paga el ' + p.loan.pct + '% del sueldo' + (p.loan.opt ? '; opción de compra: ' + G.money(p.loan.opt) : '') + '. En el préstamo: ' + (p.loanSt ? p.loanSt.apps + ' PJ, ' + p.loanSt.g + ' goles, promedio ' + (p.loanSt.apps ? (p.loanSt.rt / p.loanSt.apps).toFixed(2) : '-') : '-') + '.</div>';
  }
  if (p.loan && p.loan.from === S.user) {
    /* solo seguimiento */
  } else if (mine && p.loan) {
    add('Elogiar', function () { U.talk(p, 'praise'); });
    add('Criticar', function () { U.talk(p, 'crit'); });
    if (p.loan.opt) add('Ejercer opción de compra (' + G.money(p.loan.opt) + ')', function () { var e = G.exerciseOption(p); U.toast(e || G.esc(G.fullname(p)) + ' ya es jugador del club.'); if (!e) { U.player(pid); U.render(); } }, 'pri');
  } else if (mine) {
    add('Elogiar', function () { U.talk(p, 'praise'); });
    add('Criticar', function () { U.talk(p, 'crit'); });
    add(p.loanListed ? 'Quitar de cedibles' : 'Ofrecer a préstamo', function () { p.loanListed = !p.loanListed; U.player(pid); U.render(); });
    add(p.listed ? 'Quitar de transferibles' : 'Declarar transferible', function () { p.listed = !p.listed; U.player(pid); U.render(); });
    if (p.contract.years <= 2) add('Renovar contrato', function () { U.negotiate(pid, 0, true); }, 'grn');
    add('Rescindir', function () { U.release(p); }, 'dng');
  } else {
    var pend = S.pending.filter(function (x) { return x.pid === pid; })[0];
    if (pend) add('Negociar contrato', function () { U.negotiate(pid, pend.fee); }, 'pri');
    else if (!club) add('Ofrecer contrato', function () { U.negotiate(pid, 0); }, 'pri');
    else if (!p.loan) { add('Hacer oferta', function () { U.bid(p); }, 'pri'); add('Pedir a préstamo', function () { U.loanForm(p); }); }
    if (kn < 100) add(S.scouts.some(function (s) { return s.pid === pid; }) ? 'Ojeador en camino…' : 'Enviar ojeador (' + G.money(G.SCOUT_COST) + ')', function () { var e = G.startScout(pid); U.toast(e || 'Un ojeador sigue a ' + G.esc(G.fullname(p)) + '. Recibirás su informe.'); if (!e) U.player(pid); });
  }
};
U.loanForm = function (p) {
  var c = U.uc(), rl = G.ROLES[Math.min(3, G.expectedRole(p, c))];
  $('#pmsg').innerHTML = '<div class="box" style="margin-top:12px"><h3>Pedido de préstamo a ' + G.esc(G.S.clubs[p.club].n) + '</h3><p class="small mute">Hasta fin de temporada. Su sueldo es ' + G.money(p.contract.wage) + '/sem. Los clubes ceden suplentes y juveniles con más facilidad, sobre todo si cubrís buena parte del sueldo y les prometés minutos.' + (G.windowOpen() ? '' : ' <b>Mercado cerrado.</b>') + '</p><div class="row" style="align-items:flex-end"><label class="small">Sueldo a tu cargo<br><select id="lpct">' + [25, 50, 75, 100].map(function (x) { return '<option value="' + x + '" ' + (x === 75 ? 'selected' : '') + '>' + x + '%</option>'; }).join('') + '</select></label><label class="small">Cargo por préstamo<br><input type="number" id="lfee" step="10000" min="0" value="0" style="width:130px"></label><label class="small">Opción de compra (0 = sin opción)<br><input type="number" id="lopt" step="10000" min="0" value="0" style="width:150px"></label><label class="small">Rol prometido<br><select id="lrole">' + G.ROLES.map(function (r) { return '<option ' + (r === rl ? 'selected' : '') + '>' + r + '</option>'; }).join('') + '</select></label><button class="pri" id="lok">Enviar pedido</button></div></div>';
  $('#lok').onclick = function () { var e = G.loanRequest(p.id, +$('#lpct').value, Math.max(0, Math.round(+$('#lfee').value)), Math.max(0, Math.round(+$('#lopt').value)), $('#lrole').value); $('#pmsg').insertAdjacentHTML('beforeend', '<div class="note ' + (e ? 'err' : 'ok') + '">' + (e || 'Pedido enviado. Responderán en unos días.') + '</div>'); };
};
U.talk = function (p, kind) {
  var fa = U.avgForm(p), r, d;
  if (kind === 'praise') { if (fa >= 6.9) { d = 10; r = 'Se lo nota muy motivado por tus palabras.'; } else { d = -4; r = 'Lo tomó con sorpresa: sabe que no está rindiendo.'; } }
  else { if (fa && fa < 6.4) { d = p.a.det >= 13 ? 6 : -8; r = d > 0 ? 'Aceptó la crítica y promete trabajar más.' : 'Le cayó mal la crítica.'; } else { d = -12; r = 'Considera injusta la crítica y está molesto.'; } }
  if (p.lastTalk && G.S.day - p.lastTalk < 14) { d = Math.min(0, d) - 3; r = 'Le molesta que vuelvas a hablarle tan seguido.'; }
  p.lastTalk = G.S.day; p.morale = G.clamp(p.morale + d, 5, 100);
  $('#pmsg').innerHTML = '<div class="note ' + (d > 0 ? 'ok' : 'err') + '">' + G.esc(r) + '</div>';
};
U.release = function (p) {
  var cost = Math.round(p.contract.wage * 52 * p.contract.years * 0.5), c = U.uc();
  $('#pmsg').innerHTML = '<div class="note err">Rescindir el contrato cuesta una indemnización de <b>' + G.money(cost) + '</b>. <button class="dng" id="relok">Confirmar rescisión</button></div>';
  $('#relok').onclick = function () { G.expense(c, 'Indemnizaciones', cost); G.releasePlayer(p); U.close(); U.toast(G.esc(G.fullname(p)) + ' dejó el club.'); U.render(); };
};
U.bid = function (p) {
  var c = U.uc(), ask = G.askingPrice(p);
  var est = Math.round(p.value / 10000) * 10000;
  $('#pmsg').innerHTML = '<div class="box" style="margin-top:12px"><h3>Oferta a ' + G.esc(G.S.clubs[p.club].n) + '</h3><p class="small mute">Valor de mercado ' + G.money(p.value) + ' · Tu presupuesto ' + G.money(c.tBud) + (G.windowOpen() ? '' : ' · <b>Mercado cerrado</b>') + '</p><div class="row"><input type="number" id="bidv" step="10000" min="0" value="' + est + '" style="width:180px"> <button class="pri" id="bidok">Enviar oferta</button></div></div>';
  $('#bidok').onclick = function () { var v = Math.round(+$('#bidv').value); var e = G.makeBid(p.id, v); $('#pmsg').innerHTML = '<div class="note ' + (e ? 'err' : 'ok') + '">' + (e || 'Oferta enviada. El club responderá en los próximos días.') + '</div>'; };
};
U.negotiate = function (pid, fee, renew) {
  var S = G.S, p = S.players[pid], c = U.uc(), ctx = {};
  var exp = G.expectedRole(p, c), role = G.ROLES[exp];
  var dem = G.demand(p, c, role);
  var html = '<div class="mdh">' + U.crest(c, 40) + '<div><h2 style="margin:0">' + (renew ? 'Renovación' : 'Contrato') + ': ' + G.esc(G.fullname(p)) + '</h2><div class="small">' + (fee ? 'Traspaso acordado por ' + G.money(fee) : renew ? 'Contrato actual: ' + G.money(p.contract.wage) + '/sem hasta dic ' + (S.year + p.contract.years - 1) : 'Agente libre · prima de fichaje: 4 semanas de sueldo') + '</div></div><button class="x">✕</button></div><div class="mdb">';
  html += '<p class="small mute">Masa salarial: ' + G.money(G.wageBill(c)) + ' de ' + G.money(c.wBud) + '/sem. El jugador espera un rol de <b>' + G.ROLES[exp].toLowerCase() + '</b>; prometer más minutos baja sus pretensiones, pero si no cumplís se va a quejar.</p>';
  html += '<div class="kv"><div><small>Sueldo semanal</small><input type="number" id="nw" step="100" value="' + Math.round(dem * 0.9 / 100) * 100 + '"></div><div><small>Años</small><select id="ny">' + [1, 2, 3, 4, 5].map(function (y) { return '<option ' + (y === 3 ? 'selected' : '') + '>' + y + '</option>'; }).join('') + '</select></div><div><small>Rol prometido</small><select id="nr">' + G.ROLES.map(function (r) { return '<option ' + (r === role ? 'selected' : '') + '>' + r + '</option>'; }).join('') + '</select></div></div>';
  html += '<div class="row"><button class="pri" id="nok">Proponer</button><span class="small mute">Pretensión aproximada: ' + G.money(dem) + '/sem</span></div><div id="nmsg"></div></div>';
  U.modal(html, 'sm');
  $('#nok').onclick = function () {
    var off = { wage: Math.round(+$('#nw').value), years: +$('#ny').value, role: $('#nr').value };
    if (renew && p.contract) { var r = G.offerContract(pid, off, ctx); }
    else var r = G.offerContract(pid, off, ctx);
    if (r.ok) {
      if (renew) { p.contract.wage = off.wage; p.contract.years = off.years; p.contract.role = off.role; p.morale = Math.min(100, p.morale + 8); }
      else {
        if (fee && !G.windowOpen()) { $('#nmsg').innerHTML = '<div class="note err">El mercado cerró antes de cerrar el pase.</div>'; return; }
        G.completeTransfer(pid, fee, off);
      }
      $('#nmsg').innerHTML = '<div class="note ok">' + r.msg + '</div>';
      $('#nok').disabled = true; U.render();
    } else {
      $('#nmsg').innerHTML = '<div class="note err">' + r.msg + '</div>';
      if (r.ask) $('#nw').value = r.ask;
      if (r.end) { $('#nok').disabled = true; S.pending = S.pending.filter(function (x) { return x.pid !== pid; }); }
    }
  };
};
U.clubView = function (cid) {
  var S = G.S, c = S.clubs[cid], ps = G.squadOf(c).sort(function (a, b) { return G.POS.indexOf(a.pos) - G.POS.indexOf(b.pos) || G.ovr(b) - G.ovr(a); });
  var html = '<div class="mdh">' + U.crest(c, 54) + '<div><h2 style="margin:0">' + G.esc(c.n) + '</h2><div class="small">' + G.esc(c.stadium) + ' · ' + c.cap.toLocaleString('es-AR') + ' espectadores · ' + (c.div === 2 ? 'Club de ' + G.esc(c.country || 'exterior') : c.div === 3 ? G.esc(c.lg === 'metro' ? 'Primera B Metropolitana' : 'Torneo Federal A') : G.LEAGUES[c.div].n + ' · Zona ' + c.zone + ' · ' + G.posLabel(cid)) + '</div></div><button class="x">✕</button></div><div class="mdb"><div class="kv"><div><small>Reputación</small><b>' + U.stars(c.rep / 20) + '</b></div><div><small>Formación</small><b>' + c.tactic.form + '</b></div><div><small>Fuerza (14 mejores)</small><b>' + G.clubStrength(c).toFixed(1) + '</b></div><div><small>' + (c.div === 2 ? 'Copas' : 'Objetivo') + '</small><b style="font-size:15px">' + (c.div === 2 ? U.conmOf(cid) : G.esc(c.obj)) + '</b></div></div><div class="scroll"><table><thead><tr><th>Pos</th><th>Jugador</th><th class="num">Edad</th><th class="num">MED</th><th class="num">PJ</th><th class="num">G</th><th class="num">Valor</th></tr></thead><tbody>' + ps.map(function (p) { return '<tr class="cl" data-p="' + p.id + '"><td>' + U.pos(p.pos) + '</td><td class="nm">' + G.esc(G.fullname(p)) + ' ' + (p.listed ? '<span class="tag y">Transferible</span>' : '') + '</td><td class="num">' + p.age + '</td><td class="num">' + U.ovr(p) + '</td><td class="num">' + (p.st.apps + p.st.sub) + '</td><td class="num">' + p.st.g + '</td><td class="num">' + G.money(p.value) + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
  U.modal(html);
};
