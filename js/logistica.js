/* Logística: viajes, concentración, hotel y horarios.
   - Cada partido tiene un horario (de la siesta a la noche). Los viajes del visitante duran según la distancia:
     misma ciudad, AMBA, interior (micro o avión) o exterior (Copa, en avión).
   - Tres días antes de un viaje largo, la secretaría consulta el plan: viajar el mismo día (barato, pero el equipo
     llega cansado), el día anterior con noche de hotel, o dos días antes (para aclimatarse a la altura); hotel
     estándar o de primer nivel; y si se vuelve en vuelo chárter la misma noche (recuperación más rápida).
   - Antes de los partidos de local importantes (clásicos, eliminatorias, finales) se puede concentrar al plantel.
   - Después de un viaje largo, los que jugaron se recuperan más lento si se vuelve al día siguiente.
   Si no se responde, la secretaría elige lo habitual: el día anterior para los viajes de 5 horas o más. */

G.kickoff = function (fx) { var r = G.pairHash(fx.day * 13 + 7, (fx.h || 0) * 17 + (fx.a || 0)); return [15.5, 17, 19, 19.25, 21, 21.5][Math.floor(r * 6)]; };
G.koTxt = function (h) { var hh = Math.floor(h), mm = Math.round((h - hh) * 60); return hh + ':' + (mm < 10 ? '0' : '') + mm; };
G.travelHours = function (fx) {
  var S = G.S, h = S.clubs[fx.h], a = S.clubs[fx.a]; if (fx.neutral || !h || !a) return 0;
  if (G.isAsc && G.isAsc(fx.comp) && G.tripHours) return G.tripHours(h, a);
  if (h.city && h.city === a.city) return 0.5;
  var r = G.pairHash(h.id + 500, a.id + 900);
  if (h.div === 2 || a.div === 2) return Math.round(4 + r * 5); // exterior, en avión
  var mh = G.CLUB_META[h.id], ma = G.CLUB_META[a.id];
  var fh = mh && mh[3] === 'federal', fa = ma && ma[3] === 'federal';
  if (!fh && !fa) return Math.round((0.5 + r) * 2) / 2;
  return Math.round(2 + r * 7);
};
G.TRIP_OPTS = { same: 'el mismo día', prev: 'el día anterior, con noche de hotel', two: 'dos días antes' };
G.logiKey = function (fx) { return G.fxKey(fx); };
G.logiOf = function (fx) { var S = G.S; S.logi = S.logi || {}; return S.logi[G.logiKey(fx)] || null; };
G.logiDefault = function (hrs) { return { go: hrs >= 5 ? 'prev' : 'same', hotel: 'std', back: 'next', auto: true }; };
G.logiCost = function (c, hrs, pl) {
  var base = 200 + c.rep * 30, cost = hrs * base * (hrs >= 4 ? 2.5 : 1);
  if (pl.go === 'prev') cost += base * 12 * (pl.hotel === 'top' ? 1.7 : 1);
  if (pl.go === 'two') cost += base * 24 * (pl.hotel === 'top' ? 1.7 : 1);
  if (pl.back === 'charter') cost += base * 10 * Math.max(1, hrs / 3);
  return Math.round(cost / 1000) * 1000;
};

/* ---------- consultas previas ---------- */
G.logiDaily = function (o) {
  var S = G.S, c = S.clubs[S.user]; if (!c) return;
  S.logi = S.logi || {};
  S.fixtures.forEach(function (fx) {
    if (fx.done || (fx.h !== S.user && fx.a !== S.user) || fx.comp === 'AMI') return;
    var d = fx.day - S.day, key = G.logiKey(fx);
    if (fx.a === S.user && d === 3) {
      var hrs = G.travelHours(fx); if (hrs < 3 || S.logi[key]) return;
      var opp = S.clubs[fx.h], alt = G.ALTITUDE && G.ALTITUDE.indexOf(opp.city) >= 0;
      S.logi[key] = G.logiDefault(hrs);
      G.msg('Secretaría técnica', 'Viaje a ' + (opp.city || opp.n), 'El partido ante ' + G.esc(opp.n) + ' es a las ' + G.koTxt(G.kickoff(fx)) + ' y el viaje lleva unas <b>' + hrs + ' horas</b>' + (hrs >= 4 && (opp.div === 2 || G.CLUB_META[opp.id] && G.CLUB_META[opp.id][3] === 'federal') ? ' de avión' : '') + '.' + (alt ? ' Se juega en la altura: llegar antes ayuda a aclimatarse.' : '') + ' ¿Cómo lo organizamos? (Si no decidís, viajamos ' + G.TRIP_OPTS[S.logi[key].go] + '.)', true,
        { act: 'opt', fn: 'logi', key: key, hrs: hrs, opts: [['Mismo día, hotel estándar', 'same'], ['Día anterior, hotel estándar', 'prev'], ['Día anterior, hotel de primer nivel y vuelta en chárter', 'prevtop'], ['Dos días antes (aclimatación)', 'two']] });
    }
    if (fx.h === S.user && d === 2 && !S.logi[key]) {
      var big = fx.ko || fx.clasico || (G.isDerby && G.isDerby(fx)) || fx.stage === 'f';
      if (!big) return;
      S.logi[key] = { conc: false, auto: true };
      G.msg('Secretaría técnica', 'Concentración', 'Se viene un partido importante en casa. ¿Concentramos al plantel la noche anterior en el hotel? Ayuda a enfocarse y evita sorpresas, aunque a algunos no les gusta estar lejos de la familia.', false,
        { act: 'opt', fn: 'logi', key: key, hrs: 0, opts: [['Concentrar la noche anterior', 'conc'], ['Que duerman en sus casas', 'home']] });
    }
  });
};
G.OPTH.logi = function (m, k) {
  var S = G.S, c = S.clubs[S.user]; S.logi = S.logi || {};
  var pl = k === 'same' ? { go: 'same', hotel: 'std', back: 'next' } : k === 'prev' ? { go: 'prev', hotel: 'std', back: 'next' } : k === 'prevtop' ? { go: 'prev', hotel: 'top', back: 'charter' } : k === 'two' ? { go: 'two', hotel: 'std', back: 'next' } : null;
  if (pl) { S.logi[m.key] = pl; return { txt: 'Viajamos ' + G.TRIP_OPTS[pl.go] + (pl.hotel === 'top' ? ', en un hotel de primer nivel' : '') + (pl.back === 'charter' ? ' y volvemos esa misma noche en chárter' : '') + '. Costo estimado: ' + G.money(G.logiCost(c, m.hrs, pl)) + '.' }; }
  S.logi[m.key] = { conc: k === 'conc' };
  return { txt: k === 'conc' ? 'El plantel concentra la noche anterior.' : 'Duermen en sus casas.' };
};

/* ---------- efecto en el partido ---------- */
(function () {
  var mm = G.makeMatch;
  G.makeMatch = function (fx) {
    var mt = mm.apply(this, arguments), S = G.S;
    mt.ko = G.kickoff(fx);
    var ui = fx.h === S.user ? 0 : fx.a === S.user ? 1 : -1; if (ui < 0 || fx.comp === 'AMI') return mt;
    var c = S.clubs[S.user], pl = G.logiOf(fx), side = mt.sides[ui], asc = G.isAsc && G.isAsc(fx.comp);
    if (ui === 1) {
      var hrs = G.travelHours(fx); if (hrs < 1) return mt;
      pl = pl || G.logiDefault(hrs);
      if (!pl.costed) { G.expense(c, 'Viajes', G.logiCost(c, hrs, pl)); pl.costed = 1; }
      var night = mt.ko >= 21 ? 1.15 : 1;
      side.on.forEach(function (s) {
        if (pl.go === 'same') { if (!asc && hrs >= 3) { s.cond = Math.max(40, s.cond - Math.min(12, hrs * 0.9) * night); s.mot = (s.mot || 1) * (1 - Math.min(0.035, hrs * 0.003)); } }
        else if (asc && hrs >= 3) { s.cond = Math.min(100, s.cond + Math.min(10, hrs * 0.7) * 0.75); s.mot = (s.mot || 1) / (1 - Math.min(0.03, hrs * 0.0025)); } // en el Ascenso, viajar antes evita el desgaste del micro
        if (pl.hotel === 'top') s.mot = (s.mot || 1) * 1.008;
      });
      if (pl.go === 'two' && mt.wx && mt.wx.alt && side.fatW) side.fatW = 1 + (side.fatW - 1) * 0.55; // aclimatación a la altura
      mt.logi = pl; mt.trip = hrs;
    } else if (pl && pl.conc) {
      side.on.forEach(function (s) { var p = S.players[s.id]; s.mot = (s.mot || 1) * (p.hid.prof >= 12 ? 1.01 : p.age <= 23 ? 1.005 : 0.997); });
      if (!pl.costed) { G.expense(c, 'Viajes', Math.round((200 + c.rep * 30) * 10 / 1000) * 1000); pl.costed = 1; }
      mt.logi = pl;
    }
    return mt;
  };
  // después de un viaje largo: los que jugaron se recuperan más lento si se vuelve al día siguiente
  var ar = G.applyResult;
  G.applyResult = function (fx, m) {
    var r = ar.apply(this, arguments), S = G.S;
    if (m && m.trip >= 5 && fx.a === S.user && m.logi && m.logi.back !== 'charter') {
      m.sides[1].on.concat(m.sides[1].gone).forEach(function (s) { var p = S.players[s.id]; if (p) p.cond = Math.max(30, p.cond - Math.min(8, m.trip * 0.8)); });
    }
    return r;
  };
})();
G.DAILY = G.DAILY || []; G.DAILY.push(G.logiDaily);

/* ---------- informe previo ---------- */
(function () {
  var base = G.studyPreNote;
  G.studyPreNote = function (opp, ot, c) {
    var t = base ? base.apply(this, arguments) || '' : '', S = G.S, fx = G.userMatchToday ? G.userMatchToday() : null;
    if (!fx) return t;
    var add = ' <b>Horario:</b> ' + G.koTxt(G.kickoff(fx)) + ' h.';
    if (fx.a === S.user) {
      var hrs = G.travelHours(fx);
      if (hrs >= 3) { var pl = G.logiOf(fx) || G.logiDefault(hrs); add += ' Viajamos ' + G.TRIP_OPTS[pl.go] + ' (' + hrs + ' h de viaje)' + (pl.go === 'same' ? ': el equipo llega con menos piernas.' : '.'); }
    } else { var pc = G.logiOf(fx); if (pc && pc.conc) add += ' El plantel concentró la noche anterior.'; }
    return t + add;
  };
})();
G.SEASON_END = G.SEASON_END || []; G.SEASON_END.push(function () { G.S.logi = {}; });
