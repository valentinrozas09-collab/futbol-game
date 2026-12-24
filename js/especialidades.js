/* Especialidades del entrenador.
   El DT gana experiencia en cinco áreas según el trabajo que hace de verdad, no eligiendo en un menú:
   - Táctica: partidos dirigidos, ejercicios tácticos en la semana y estudio de rivales (Agenda).
   - Motivación: conversaciones con jugadores, charlas y vestuario con buena moral.
   - Desarrollo: minutos para juveniles, promociones y juveniles que mejoran.
   - Preparación física: planes de carga individuales y semanas sin lesiones.
   - Gestión: fichajes, ventas, renovaciones y pedidos a la directiva que salen bien.
   Cada área tiene niveles del 0 al 5. Cuantos más niveles se tienen en total, más cuesta seguir sumando, y al
   cierre de cada año lo que no se practicó pierde algo de experiencia: así cada entrenador termina con un
   perfil propio. La experiencia acompaña al DT aunque cambie de club.
   Beneficios por nivel: Táctica +familiaridad semanal con el esquema; Motivación +moral semanal del plantel;
   Desarrollo +4% de crecimiento de los de 21 años o menos; Preparación física −4% de riesgo de lesión;
   Gestión −2% en lo que piden los clubes por sus jugadores y en los sueldos que reclaman. */

G.SPEC = {
  tac: { n: 'Táctica', d: 'Mayor comprensión de los sistemas: el equipo se adapta antes a los esquemas.', how: 'partidos dirigidos, ejercicios tácticos y estudio de rivales' },
  mot: { n: 'Motivación', d: 'Mejor gestión del vestuario: la moral del plantel sube cada semana.', how: 'conversaciones, charlas y un vestuario con buena moral' },
  dev: { n: 'Desarrollo', d: 'Mayor crecimiento de juveniles.', how: 'minutos para los juveniles y promociones' },
  fis: { n: 'Preparación física', d: 'Mejor planificación de cargas: menos lesiones.', how: 'planes de carga individuales y semanas sin lesiones' },
  ges: { n: 'Gestión', d: 'Mayor capacidad para negociar: traspasos y sueldos más baratos.', how: 'fichajes, ventas, renovaciones y pedidos a la directiva' }
};
G.SPEC_LV = [0, 12, 32, 62, 105, 160];
G.spec = function () { var m = G.S.manager; if (!m) return null; return m.spec || (m.spec = { tac: 0, mot: 0, dev: 0, fis: 0, ges: 0, yr: {} }); };
G.specLv = function (k) { var s = G.spec(); if (!s) return 0; var x = s[k] || 0, l = 0; while (l < 5 && x >= G.SPEC_LV[l + 1]) l++; return l; };
G.specTotal = function () { return Object.keys(G.SPEC).reduce(function (a, k) { return a + G.specLv(k); }, 0); };
G.specXP = function (k, x) {
  var S = G.S, s = G.spec(); if (!s || S.user < 0 || !(x > 0)) return;
  var l0 = G.specLv(k);
  s[k] = (s[k] || 0) + x / (1 + G.specTotal() / 6); // cuanto más completo el perfil, más cuesta seguir sumando
  s.yr[k] = (s.yr[k] || 0) + x;
  var l1 = G.specLv(k);
  if (l1 > l0) G.msg('Carrera', 'Especialidad: ' + G.SPEC[k].n + ' nivel ' + l1, 'Tu trabajo en <b>' + G.SPEC[k].n.toLowerCase() + '</b> se nota: subiste al nivel <b>' + l1 + '</b>. ' + G.SPEC[k].d + ' ' + G.specBenefit(k, l1) + '.', false, {});
};
G.specBenefit = function (k, l) {
  if (k === 'tac') return 'Familiaridad con el esquema: +' + (l * 0.6).toFixed(1) + ' por semana';
  if (k === 'mot') return 'Moral del plantel: +' + (l * 0.5).toFixed(1) + ' por semana';
  if (k === 'dev') return 'Crecimiento de juveniles: +' + l * 4 + '%';
  if (k === 'fis') return 'Riesgo de lesión: −' + l * 4 + '%';
  return 'Traspasos y sueldos: −' + l * 2 + '%';
};

/* ---------- beneficios ---------- */
(function () {
  var dv = G.develop;
  G.develop = function (p, c) {
    if (!c || c.id !== G.S.user || p.age > 21) return dv.apply(this, arguments);
    var L = G.specLv('dev'); if (!L) return dv.apply(this, arguments);
    var before = {}; G.ATTR_KEYS.forEach(function (k) { before[k] = p.a[k]; });
    var r = dv.apply(this, arguments);
    G.ATTR_KEYS.forEach(function (k) { var d = p.a[k] - before[k]; if (d > 0) p.a[k] = Math.min(20, p.a[k] + d * 0.04 * L); });
    return r;
  };
  if (G.loadRiskF) { var lr = G.loadRiskF; G.loadRiskF = function (p) { var r = lr.apply(this, arguments); return p && p.club === G.S.user ? r * (1 - 0.04 * G.specLv('fis')) : r; }; }
  var ap = G.askingPrice;
  G.askingPrice = function (p) { var r = ap.apply(this, arguments); return p.club !== G.S.user ? Math.round(r * (1 - 0.02 * G.specLv('ges')) / 10000) * 10000 : r; };
  var dm = G.demand;
  G.demand = function (p, club) { var r = dm.apply(this, arguments); if (club && club.id === G.S.user && r && typeof r.wage === 'number') r.wage = Math.round(r.wage * (1 - 0.02 * G.specLv('ges')) / 100) * 100; else if (club && club.id === G.S.user && typeof r === 'number') r = Math.round(r * (1 - 0.02 * G.specLv('ges')) / 100) * 100; return r; };
  // experiencia de motivación por conversaciones
  if (G.talkApply) { var ta = G.talkApply; G.talkApply = function () { var r = ta.apply(this, arguments); if (!r || typeof r !== 'string' || !/no válida/.test(r)) G.specXP('mot', 1.2); return r; }; }
  // gestión: fichajes y ventas
  var ct = G.completeTransfer; G.completeTransfer = function () { var r = ct.apply(this, arguments); G.specXP('ges', 2.5); return r; };
  var ro = G.respondOffer; G.respondOffer = function (id, action) { var S = G.S, m = S.inbox.find(function (x) { return x.id === id; }), was = m && !m.done; var r = ro.apply(this, arguments); if (was && action === 'accept' && !r && m.done) G.specXP('ges', 2.5); return r; };
  var br = G.boardRequest; G.boardRequest = function (k) { var B = G.boardState(), before = B.used[k], r = br.apply(this, arguments); if (B.used[k] !== before && B.used[k] === 'aprobado') G.specXP('ges', 1.5); return r; };
  var au = G.agendaUse; G.agendaUse = function (k) { var r = au.apply(this, arguments); if (r) { if (k === 'rival' || k === 'prep') G.specXP('tac', 0.8); else if (k === 'jug') G.specXP('mot', 0.6); else if (k === 'plantel') G.specXP('fis', 0.5); else if (k === 'dir') G.specXP('ges', 0.5); } return r; };
  if (G.promoteYouth) { var py = G.promoteYouth; G.promoteYouth = function (pid, auto) { var r = py.apply(this, arguments); if (!r && !auto) G.specXP('dev', 2); return r; }; }
  // táctica: cada partido oficial dirigido
  var ar = G.applyResult;
  G.applyResult = function (fx, m) { var r = ar.apply(this, arguments), S = G.S; if (fx.comp !== 'AMI' && (fx.h === S.user || fx.a === S.user)) G.specXP('tac', 0.6); return r; };
})();

/* ---------- semana del DT ---------- */
G.specWeek = function (c) {
  var S = G.S; if (!S.manager || c.id !== S.user) return;
  var L;
  // beneficios semanales
  if ((L = G.specLv('tac'))) [c.tactic.form, c.tactic.formOff].forEach(function (f) { if (f && c.fam[f] != null) c.fam[f] = Math.min(100, c.fam[f] + L * 0.6 * Math.max(0, 1 - c.fam[f] / 110)); });
  var sq = G.squadOf(c);
  if ((L = G.specLv('mot'))) sq.forEach(function (p) { p.morale = Math.min(100, p.morale + L * 0.5); });
  // experiencia por el trabajo de la semana
  var tacEx = c.exw ? ['presion', 'salida', 'trans', 'bloque'].filter(function (k) { return c.exw[k] > 0; }).length : 0;
  if (tacEx) G.specXP('tac', 0.4 * Math.min(2, tacEx));
  var mor = sq.length ? sq.reduce(function (a, p) { return a + p.morale; }, 0) / sq.length : 0;
  if (mor >= 70) G.specXP('mot', 0.6);
  var yMin = sq.filter(function (p) { return p.age <= 21 && p.minsW >= 90; }).length;
  if (yMin) G.specXP('dev', 0.5 * Math.min(3, yMin));
  var plans = sq.filter(function (p) { return p.lplan && p.lplan !== 'normal'; }).length;
  if (plans) G.specXP('fis', 0.3 * Math.min(3, plans));
  var newInj = sq.filter(function (p) { return p.inj && p.injHist && p.injHist.length && S.day - p.injHist[p.injHist.length - 1][0] < 7; }).length;
  if (!newInj) G.specXP('fis', 0.5);
};
G.WEEKLY = G.WEEKLY || []; G.WEEKLY.push(G.specWeek);
// cierre del año: lo que no se practicó pierde algo de experiencia
G.specSeasonEnd = function () {
  var s = G.spec(); if (!s) return;
  Object.keys(G.SPEC).forEach(function (k) { if ((s.yr[k] || 0) < 6) s[k] = Math.max(0, (s[k] || 0) * 0.9); });
  s.yr = {};
};
G.SEASON_END = G.SEASON_END || []; G.SEASON_END.push(G.specSeasonEnd);

/* ---------- interfaz (Club) ---------- */
U.specBox = function () {
  var s = G.spec(); if (!s) return '';
  var tot = G.specTotal(), main = Object.keys(G.SPEC).sort(function (a, b) { return (s[b] || 0) - (s[a] || 0); })[0];
  return '<div class="box" style="margin-top:14px"><h3>Especialidades del entrenador</h3><p class="small mute" style="margin-top:0">Se desarrollan con el trabajo que hacés, no se eligen. Cuantos más niveles tenés, más cuesta sumar; lo que no practicás en el año pierde experiencia.' + (tot ? ' Tu perfil: <b>' + G.SPEC[main].n.toLowerCase() + '</b>.' : '') + '</p>' +
    Object.keys(G.SPEC).map(function (k) {
      var L = G.specLv(k), x = s[k] || 0, lo = G.SPEC_LV[L], hi = G.SPEC_LV[Math.min(5, L + 1)], pc = L >= 5 ? 100 : Math.round((x - lo) / (hi - lo) * 100);
      return '<div style="margin:8px 0"><div class="row small"><b>' + G.SPEC[k].n + '</b><span class="sp"></span>' + '★★★★★'.slice(0, L) + '<span class="mute">' + '★★★★★'.slice(0, 5 - L) + '</span> <span>nivel ' + L + '</span></div><div style="height:7px;border-radius:4px;background:var(--line,#dfe6df);overflow:hidden;margin:3px 0"><div style="width:' + pc + '%;height:100%;background:var(--ink,#1d3b2a);opacity:.75"></div></div><div class="small mute">' + (L ? G.specBenefit(k, L) + '. ' : '') + 'Se gana con ' + G.SPEC[k].how + '.</div></div>';
    }).join('') + '</div>';
};
(function () {
  var base = U.vClub;
  U.vClub = function () {
    base.apply(this, arguments);
    var v = $('#view'), pb = v.querySelector('.box'); // después del plan de temporada
    if (pb) pb.insertAdjacentHTML('afterend', U.specBox()); else v.insertAdjacentHTML('beforeend', U.specBox());
  };
})();
