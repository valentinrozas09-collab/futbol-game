/* Títulos nacionales del formato AFA 2027: ocho títulos por año en la Liga Profesional.

   - Torneo Apertura y Torneo Clausura (liga.js) y Copa Argentina (world.js): ya existían.
   - Trofeo de Liga: lo gana el 1º de la tabla anual (sin partido) cuando termina la fase regular del Clausura.
   - Trofeo de Campeones: campeón del Apertura vs campeón del Clausura, partido único en cancha neutral
     (mediados de diciembre). Si el mismo club ganó los dos torneos, juega contra el mejor ubicado de la
     tabla anual (así se resolvió en 2022: Boca, campeón de Liga y Copa, jugó con Racing, 2º de la Liga).
   - Supercopa Argentina (año siguiente, marzo): campeón de la Copa Argentina vs ganador del Trofeo de
     Campeones. Si es el mismo club, su rival es el subcampeón de la Copa Argentina. (criterio propio)
   - Supercopa Internacional (año siguiente, enero, sede en el exterior): Trofeo de Liga vs ganador del
     Trofeo de Campeones. Si es el mismo club, su rival es el 2º de la tabla anual. (criterio propio)
   - Recopa de Campeones (año siguiente, junio/julio): triangular entre el campeón de la Copa Argentina y los
     ganadores de las dos Supercopas. Si el de la Copa también ganó la Supercopa Argentina, entra el subcampeón
     de esa Supercopa; si el de la Supercopa Internacional ya es uno de los otros dos, entra su subcampeón
     (reglas anunciadas por la Liga). Primero juegan los ganadores de las Supercopas; después entra el de la Copa.
     Gana el que suma más puntos; desempatan diferencia de gol, goles a favor y, por último, un sorteo.
   Las Supercopas y la Recopa necesitan los títulos de la temporada anterior: arrancan en la segunda temporada. */

G.NAT = { LIGA: 'Trofeo de Liga', TC: 'Trofeo de Campeones', SCA: 'Supercopa Argentina', SCI: 'Supercopa Internacional', REC: 'Recopa de Campeones' };
G.isNat = function (comp) { return comp === 'TC' || comp === 'SCA' || comp === 'SCI' || comp === 'REC'; };
G.NAT_PRIZE = { LIGA: [2500000, 0], TC: [1500000, 500000], SCA: [1000000, 400000], SCI: [2000000, 800000], REC: [1200000, 0] };
G.natDates = function (Y) {
  var wd = function (m, d, w) { return G.nextWd(G.dayNum(Y, m, d), w); }, r = wd(6, 17, 3);
  return { SCI: wd(1, 10, 6), SCA: wd(3, 16, 3), REC: [r, r + 7, r + 14], TC: wd(12, 14, 3) };
};
G.natEmpty = function (Y, prev) { return { y: Y, LIGA: null, TC: null, TCru: null, SCA: null, SCAru: null, SCI: null, SCIru: null, REC: null, rec: null, prev: prev || null }; };
G.natRound = function (fx) { return fx.comp === 'REC' ? 'Triangular · Fecha ' + fx.r : 'Final'; };

// al armar la temporada: Supercopas con los títulos del año anterior
G.natSetup = function () {
  var S = G.S, Y = S.year, prev = S.natNext || null, D = G.natDates(Y);
  S.nat = G.natEmpty(Y, prev); delete S.natNext;
  S.natHist = S.natHist || [];
  if (!prev || prev.TC == null) return;
  var sa = [prev.CUP, prev.TC];
  if (sa[0] === sa[1]) sa[1] = prev.CUPru != null ? prev.CUPru : prev.TCru;
  var si = [prev.LIGA, prev.TC];
  if (si[0] === si[1]) si[0] = (prev.AN || []).filter(function (id) { return id !== prev.TC; })[0];
  if (si[0] != null && si[1] != null) G.natFinal('SCI', si[0], si[1], D.SCI, 'Sede internacional');
  if (sa[0] != null && sa[1] != null) G.natFinal('SCA', sa[0], sa[1], D.SCA);
};
G.natFinal = function (comp, h, a, day, venue) {
  var S = G.S; if (day <= S.day) day = S.day + 2;
  var fx = G.addFx({ comp: comp, stage: 'f', day: day, h: h, a: a, ko: true, noET: true, neutral: true, venue: venue || null });
  G.natNews(fx);
  return fx;
};
G.natNews = function (fx) {
  var S = G.S; if (fx.h !== S.user && fx.a !== S.user) return;
  var opp = S.clubs[fx.h === S.user ? fx.a : fx.h], why = { TC: 'campeones del Apertura y del Clausura', SCA: 'campeón de la ' + G.CUP_NAME + ' y ganador del ' + G.NAT.TC, SCI: 'ganador del ' + G.NAT.LIGA + ' y del ' + G.NAT.TC, REC: 'campeones de la ' + G.CUP_NAME + ' y de las dos Supercopas' }[fx.comp];
  G.msg('Asociación de Fútbol', fx.comp === 'REC' ? 'Jugamos la ' + G.NAT.REC : fx.comp === 'TC' ? 'Jugamos el ' + G.NAT.TC : 'Jugamos la ' + G.NAT[fx.comp],
    (fx.comp === 'REC' ? 'Estamos en el triangular de la <b>' + G.NAT.REC + '</b> (' + why + '). Primer partido: <b>' + G.esc(opp.n) + '</b>, el ' + G.fmtDate(fx.day, true) + ', en cancha neutral. Gana el que sume más puntos.'
      : 'Final del <b>' + G.NAT[fx.comp] + '</b> (' + why + ') ante <b>' + G.esc(opp.n) + '</b>, el ' + G.fmtDate(fx.day, true) + ', ' + (fx.venue ? 'en una sede internacional' : 'en cancha neutral') + '. Partido único: si hay empate, penales.'), true);
};

// Trofeo de Liga: el 1º de la tabla anual cuando termina la fase regular del Clausura
G.natLiga = function () {
  var S = G.S; if (!S.nat || S.nat.LIGA != null) return;
  var t = G.sortedTable('AN'); if (!t.length) return;
  var w = t[0].id; S.nat.LIGA = w;
  G.natPrize('LIGA', w, null);
  G.news(S.clubs[w].n + ' gana el ' + G.NAT.LIGA + ' como líder de la tabla anual.');
  if (w === S.user) { S.manager.trophies.push(G.NAT.LIGA + ' ' + S.year); S.clubs[w].conf = G.clamp(S.clubs[w].conf + 10, 0, 100); G.msg('Directiva', '¡Ganamos el ' + G.NAT.LIGA + '!', 'Terminamos primeros en la tabla anual y ganamos el <b>' + G.NAT.LIGA + '</b> ' + S.year + '. Además, nos clasifica a la <b>' + G.NAT.SCI + '</b> del año que viene.', true); }
};
// Trofeo de Campeones: se arma cuando hay campeón del Clausura
G.natTC = function () {
  var S = G.S; if (!S.nat || S.fixtures.some(function (f) { return f.comp === 'TC'; })) return;
  var a = S.champs.AP, b = S.champs.CL; if (a == null || b == null) return;
  if (a === b) b = G.sortedTable('AN').map(function (r) { return r.id; }).filter(function (id) { return id !== a; })[0];
  if (b == null) return;
  G.natFinal('TC', a, b, G.natDates(S.year).TC);
};
// equipos del triangular de la Recopa (reglas de reemplazo anunciadas por la Liga)
G.natRecTeams = function () {
  var S = G.S, N = S.nat, p = N.prev || {}, copa = p.CUP, sca = N.SCA, sci = N.SCI;
  if (copa == null || sca == null || sci == null) return null;
  if (sca === copa) sca = N.SCAru;
  if (sci === copa || sci === sca) sci = N.SCIru;
  var t = [copa, sca, sci], fill = (p.AN || []).filter(function (id) { return t.indexOf(id) < 0; });
  t = t.map(function (id, i) { return id == null || t.indexOf(id) !== i ? fill.shift() : id; });
  return t.every(function (id) { return id != null; }) ? t : null;
};
G.natRecSetup = function () {
  var S = G.S, N = S.nat; if (N.rec) return;
  var t = G.natRecTeams(); if (!t) return;
  var D = G.natDates(S.year).REC, copa = t[0], sca = t[1], sci = t[2];
  N.rec = { teams: t };
  [[sca, sci], [copa, sci], [copa, sca]].forEach(function (pr, i) { var d = D[i] <= S.day ? S.day + 2 + i * 7 : D[i]; G.addFx({ comp: 'REC', r: i + 1, day: d, h: pr[0], a: pr[1], neutral: true }); });
  var mine = S.fixtures.filter(function (f) { return f.comp === 'REC' && (f.h === S.user || f.a === S.user); }).sort(function (a, b) { return a.day - b.day; })[0];
  if (mine) G.natNews(mine);
};
// tabla del triangular
G.natRecTable = function () {
  var S = G.S, N = S.nat; if (!N || !N.rec) return [];
  var T = {}; N.rec.teams.forEach(function (id) { T[id] = G.newRow(); T[id].id = id; });
  S.fixtures.forEach(function (f) { if (f.comp === 'REC' && f.done) { G.addSide(T, f.h, f.hg, f.ag); G.addSide(T, f.a, f.ag, f.hg); } });
  return N.rec.teams.map(function (id) { return T[id]; }).sort(function (x, y) { return y.pts - x.pts || (y.gf - y.ga) - (x.gf - x.ga) || y.gf - x.gf || (N.rec.lot || []).indexOf(x.id) - (N.rec.lot || []).indexOf(y.id); });
};
G.natPrize = function (k, w, l) {
  var S = G.S, pr = G.NAT_PRIZE[k];
  G.income(S.clubs[w], 'Premios', pr[0]); if (l != null && pr[1]) G.income(S.clubs[l], 'Premios', pr[1]);
  S.clubs[w].rep = Math.min(95, S.clubs[w].rep + 1);
};
G.natResult = function (fx, m) {
  var S = G.S, N = S.nat, k = fx.comp; if (!N) return;
  if (k === 'REC') {
    if (S.fixtures.some(function (f) { return f.comp === 'REC' && !f.done; })) return;
    N.rec.lot = G.shuffle(N.rec.teams.slice()); // sorteo, solo si todo lo demás queda igualado
    var t = G.natRecTable(), w = t[0].id; N.REC = w;
    G.natPrize('REC', w, null);
    G.news(S.clubs[w].n + ' gana la ' + G.NAT.REC + '.');
    if (w === S.user) { S.manager.trophies.push(G.NAT.REC + ' ' + S.year); S.clubs[w].conf = G.clamp(S.clubs[w].conf + 8, 0, 100); G.msg('Directiva', '¡Ganamos la ' + G.NAT.REC + '!', 'Terminamos primeros en el triangular y la <b>' + G.NAT.REC + '</b> ' + S.year + ' es nuestra.', true); }
    else if (N.rec.teams.indexOf(S.user) >= 0) G.msg('Asistente', G.NAT.REC + ': terminó el triangular', 'La ' + G.NAT.REC + ' quedó para ' + G.esc(S.clubs[w].n) + '.', true);
    return;
  }
  var w = m.winner === 0 ? fx.h : fx.a, l = w === fx.h ? fx.a : fx.h;
  fx.winner = w; N[k] = w; N[k + 'ru'] = l;
  G.natPrize(k, w, l);
  G.news(S.clubs[w].n + ' gana ' + (k === 'TC' ? 'el ' : 'la ') + G.NAT[k] + ' ante ' + S.clubs[l].n + '.');
  if (w === S.user) {
    S.manager.trophies.push(G.NAT[k] + ' ' + S.year); S.clubs[w].conf = G.clamp(S.clubs[w].conf + (k === 'TC' || k === 'SCI' ? 10 : 8), 0, 100);
    G.msg('Directiva', '¡Ganamos ' + (k === 'TC' ? 'el ' : 'la ') + G.NAT[k] + '!', '¡Campeones! ' + (k === 'TC' ? 'El' : 'La') + ' <b>' + G.NAT[k] + '</b> ' + S.year + ' es nuestr' + (k === 'TC' ? 'o' : 'a') + '.' + (k === 'TC' ? ' Además, nos clasifica a la <b>' + G.NAT.SCA + '</b> y a la <b>' + G.NAT.SCI + '</b> del año que viene.' : ''), true);
  } else if (l === S.user) G.msg('Asistente', 'Perdimos la final', 'Se nos escapó ' + (k === 'TC' ? 'el ' : 'la ') + G.NAT[k] + ' ante ' + G.esc(S.clubs[w].n) + '.', true);
  if (k === 'SCA' || k === 'SCI') G.natRecSetup(); // arma el triangular cuando ya están los dos ganadores
};
// cierre de temporada: queda en el historial y se guardan los clasificados a las Supercopas del año siguiente
G.natSeasonEnd = function (an) {
  var S = G.S, N = S.nat || G.natEmpty(S.year);
  var fin = S.fixtures.filter(function (f) { return f.comp === 'CUP' && f.r === G.CUP_ROUNDS.length && f.done; })[0];
  S.natHist = S.natHist || [];
  S.natHist.unshift({ y: S.year, AP: S.champs.AP, CL: S.champs.CL, CUP: S.cup.champion, LIGA: N.LIGA, TC: N.TC, SCA: N.SCA, SCI: N.SCI, REC: N.REC });
  if (S.natHist.length > 30) S.natHist.pop();
  S.natNext = { y: S.year, CUP: S.cup.champion, CUPru: fin ? (fin.winner === fin.h ? fin.a : fin.h) : null, LIGA: N.LIGA, TC: N.TC, TCru: N.TCru, AN: an.slice(0, 12).map(function (r) { return r.id; }) };
};
// partidas guardadas antes de estos títulos
G.natMigrate = function () {
  var S = G.S; if (S.nat || S.user < 0 || !S.champs) return;
  S.nat = G.natEmpty(S.year, null); S.natHist = S.natHist || [];
  if (G.regularDone('CL') && G.leagueStarted('AN')) { var t = G.sortedTable('AN'); if (t.length) S.nat.LIGA = t[0].id; }
  if (S.champs.CL != null && S.day < G.natDates(S.year).TC) G.natTC();
};
