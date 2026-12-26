/* La vida en el Ascenso (Primera B Metropolitana y Federal A):
   - Viajes: el visitante llega con menos piernas cuanto más largo es el viaje y lo paga de su bolsillo.
     Los datos no tienen coordenadas de los clubes: las horas de micro son una aproximación por categoría y zona
     (la B Metro es casi toda del AMBA; en el Federal A los viajes dentro de la zona son largos y entre zonas, más).
   - Canchas difíciles: cada club del Ascenso tiene su cancha; si está en mal estado complica el pase corto, sobre
     todo al visitante (el local ya está acostumbrado).
   - Jugadores que también trabajan: en estas categorías parte del plantel tiene otro empleo; entrenan menos
     (se desarrollan más lento) y se recuperan peor. Al pasar a una categoría profesional dejan de trabajar. */
G.isAscClub = function (c) { return !!c && (c.div === 3 || c.div === 4); };
G.pairHash = function (a, b) { var x = Math.min(a, b) * 73856093 ^ Math.max(a, b) * 19349663; x = (x ^ (x >>> 13)) * 1274126177; return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
G.tripHours = function (h, a) {
  if (h.city && h.city === a.city) return 0.5;
  var r = G.pairHash(h.id, a.id);
  if (h.div === 4 || a.div === 4) {
    var same = (h.reg || h.zone) && (h.reg || h.zone) === (a.reg || a.zone);
    return Math.round(same ? 3 + r * 9 : 10 + r * 12);
  }
  return Math.round((0.5 + r * 1.5) * 2) / 2; // B Metro: AMBA
};
G.pitchQ = function (c) {
  if (!G.isAscClub(c)) return 1;
  return Math.round(G.clamp(0.45 + c.rep / 100 * 0.5 + G.pairHash(c.id, 9999) * 0.25, 0.4, 1) * 100) / 100;
};
G.pitchTxt = function (q) { return q < 0.6 ? 'muy castigada' : q < 0.75 ? 'en mal estado' : q < 0.9 ? 'aceptable' : 'en buen estado'; };
// partido del Ascenso: viaje del visitante y estado de la cancha del local
G.ascMatch = function (fx, mt) {
  if (!G.isAsc(fx.comp) || fx.neutral) return;
  var S = G.S, h = S.clubs[fx.h], a = S.clubs[fx.a], hrs = G.tripHours(h, a);
  mt.opt.pitch = G.pitchQ(h); mt.opt.trip = hrs;
  if (hrs >= 3) mt.sides[1].on.forEach(function (s) { s.cond = Math.max(40, s.cond - Math.min(10, hrs * 0.7)); s.mot = (s.mot || 1) * (1 - Math.min(0.03, hrs * 0.0025)); });
};
G.tripCost = function (fx) {
  if (!G.isAsc(fx.comp) || fx.neutral) return;
  var S = G.S, h = S.clubs[fx.h], a = S.clubs[fx.a], hrs = G.tripHours(h, a);
  if (hrs >= 1) G.expense(a, 'Viajes', Math.round(hrs * (600 + a.rep * 25) / 100) * 100);
};
G.JOBS = ['albañil', 'remisero', 'repartidor', 'empleado de comercio', 'profesor de educación física', 'metalúrgico', 'empleado municipal', 'electricista', 'mozo', 'chofer de colectivo', 'empleado de una fábrica', 'estudiante y trabaja en un negocio familiar'];
// marca (una sola vez por jugador y club) quiénes trabajan; los que juegan en categorías profesionales no
G.jobSync = function () {
  var S = G.S;
  S.clubs.forEach(function (c) {
    var sq = G.squadOf(c);
    if (!G.isAscClub(c)) { sq.forEach(function (p) { if (p.job) { delete p.job; } delete p.jobC; }); return; }
    var wg = function (p) { return p.contract ? p.contract.wage || 0 : 0; }; // sueldo semanal del jugador
    var ws = sq.map(wg).sort(function (x, y) { return x - y; }), med = ws[Math.floor(ws.length / 2)] || 0;
    sq.forEach(function (p) {
      if (p.jobC === c.id || p.loan) return;
      p.jobC = c.id;
      var pr = (c.div === 4 ? 0.4 : 0.22) * (p.age >= 20 ? 1 : 0.3) * (wg(p) <= med * 1.1 ? 1 : 0.25);
      if (G.rand() < pr) p.job = G.pick(G.JOBS); else delete p.job;
    });
  });
};
G.jobDevF = 0.7;  // entrenan menos: se desarrollan más lento
G.jobRecF = 0.85; // y se recuperan peor
G.ascNote = function (fx) {
  if (!G.isAsc(fx.comp) || fx.neutral) return '';
  var S = G.S, h = S.clubs[fx.h], a = S.clubs[fx.a], hrs = G.tripHours(h, a), q = G.pitchQ(h), mine = fx.a === S.user, t = [];
  if (hrs >= 3) t.push((mine ? 'Viajamos' : 'El rival viaja') + ' unas ' + hrs + ' h de micro: ' + (mine ? 'llegamos' : 'llega') + ' con menos piernas.');
  if (q < 0.75) t.push('La cancha de ' + G.esc(h.n) + ' está ' + G.pitchTxt(q) + ': complica el pase corto' + (fx.h === S.user ? ' (a nosotros menos, estamos acostumbrados)' : ', sobre todo al visitante') + '.');
  var jobs = G.squadOf(S.clubs[S.user]).filter(function (p) { return p.job; }).length;
  if (jobs) t.push(jobs + ' jugador' + (jobs > 1 ? 'es' : '') + ' del plantel también trabaja' + (jobs > 1 ? 'n' : '') + ' (entrenan menos y se recuperan peor).');
  return t.length ? '<p class="small" style="margin-top:0">' + t.join(' ') + '</p>' : '';
};
