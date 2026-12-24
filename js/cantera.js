/* Cantera: ojeadores que buscan juveniles de 15 a 18 años por región y posición.

   - Misión: elegís región y posición (o cualquiera). Cuesta un viaje y ocupa a uno de tus ojeadores
     (el mismo cupo que los informes de jugadores) durante unos días.
   - Informe: el ojeador vuelve con 2 a 4 candidatos. De cada uno da el nivel actual aproximado y un rango
     de potencial; el rango es más angosto cuanto mejor es el juicio de potencial del jefe de ojeadores.
     Puede haber chicos con mucho y con poco potencial: el informe es una estimación.
   - Fichaje: vos elegís a quién incorporar, pagando un costo por cada uno. Los candidatos que no fichás
     se pierden a los 21 días (los ficha otro club).
   - Inferiores: los juveniles fichados quedan fuera del primer equipo (no juegan ni cobran sueldo de plantel)
     y se desarrollan cada semana con las instalaciones, el entrenador de campo, el coordinador de inferiores
     y el nivel de la cantera del club. Desde los 16 años podés subirlos al plantel; al cumplir 19 suben solos.

   Los chicos de inferiores y los candidatos viven en S.acad, fuera de S.players: así el mercado, los sueldos,
   los retiros y la limpieza de jugadores libres no los tocan hasta que suben al plantel. */

G.YREG = {
  AMBA: { n: 'Buenos Aires y AMBA', d: 12, cost: 8000, tiers: [0.35, 0.40, 0.20, 0.05], info: 'Viaje corto y barato. Muchos chicos, talento parejo.' },
  LIT: { n: 'Litoral', d: 16, cost: 10000, tiers: [0.32, 0.38, 0.23, 0.07], info: 'Santa Fe, Entre Ríos, Corrientes y Misiones.' },
  INT: { n: 'Interior', d: 16, cost: 10000, tiers: [0.32, 0.38, 0.23, 0.07], info: 'Córdoba, Cuyo y el centro del país.' },
  NOR: { n: 'Norte y Patagonia', d: 20, cost: 12000, tiers: [0.42, 0.30, 0.18, 0.10], info: 'Lejos y poco explorado: más irregular, pero aparecen joyas.' },
  SUD: { n: 'Sudamérica', d: 28, cost: 30000, tiers: [0.25, 0.38, 0.27, 0.10], info: 'Uruguay, Paraguay, Colombia, Chile, Brasil y más. Caro y largo; el fichaje cuesta un 50% más.' }
};
G.YREG_KEYS = ['AMBA', 'LIT', 'INT', 'NOR', 'SUD'];
G.YSUD_NATS = ['URU', 'URU', 'PAR', 'PAR', 'COL', 'COL', 'CHI', 'ECU', 'BRA', 'VEN', 'PER', 'BOL'];
// potencial por categoría: poco, medio, alto, muy alto
G.YTIER = [[38, 55], [56, 68], [69, 80], [81, 92]];
G.YTIER_NAME = ['Bajo', 'Medio', 'Alto', 'Muy alto'];
G.ACAD_MAX = 12;
G.YCAND_DAYS = 21;

G.acad = function () { var S = G.S; return S.acad || (S.acad = { pl: [], ms: [], cands: [] }); };
// ojeadores ocupados: informes de jugadores más misiones de juveniles (comparten el mismo cupo)
G.scoutsBusy = function () { var S = G.S; return S.scouts.length + (S.acad ? S.acad.ms.length : 0); };
G.yMissionDays = function (reg) { return Math.max(5, Math.round(G.YREG[reg].d * (1.3 - G.sv(G.S.clubs[G.S.user], 'OJ', 'red') / 35))); };

G.startYouthScout = function (reg, pos) {
  var S = G.S, c = S.clubs[S.user], R = G.YREG[reg];
  if (!R) return 'Elegí una región.';
  if (pos && G.POS.indexOf(pos) < 0) return 'Elegí una posición válida.';
  if (G.scoutsBusy() >= G.maxScouts()) return 'Tus ' + G.maxScouts() + ' ojeadores ya están ocupados. Un jefe de ojeadores con más contactos permite más búsquedas a la vez.';
  if (c.bal < R.cost) return 'No hay fondos para el viaje del ojeador.';
  G.expense(c, 'Ojeo', R.cost);
  var d = G.yMissionDays(reg);
  G.acad().ms.push({ reg: reg, pos: pos || '', d: d, tot: d });
  return null;
};

// genera un juvenil: el potencial sale de la categoría (según región, contactos del jefe de ojeadores y reputación del club)
G.youthProspect = function (reg, pos) {
  var S = G.S, c = S.clubs[S.user], R = G.YREG[reg];
  var red = G.sv(c, 'OJ', 'red'), t = R.tiers.slice();
  var shift = (red - 10) / 200 + (c.rep - 50) / 1000; // mejores contactos y club más grande: algo más de talento
  t[0] = Math.max(0.1, t[0] - shift); t[2] += shift * 0.6; t[3] += shift * 0.4;
  var x = G.rand() * (t[0] + t[1] + t[2] + t[3]), tier = 0;
  while (tier < 3 && x > t[tier]) { x -= t[tier]; tier++; }
  var pa = G.ri(G.YTIER[tier][0], G.YTIER[tier][1]), age = G.ri(15, 18);
  var target = G.clamp(pa * 0.42 + (age - 15) * 4 + G.gauss() * 3, 14, pa - 6);
  var nat = reg === 'SUD' ? G.pick(G.YSUD_NATS) : 'ARG';
  var p = G.newPlayer(pos || G.pick(G.SQUAD_TEMPLATE), target, age, nat);
  p.pa = Math.max(pa, G.ovr(p) + 3);
  // estimación del ojeador: rango alrededor del potencial real, más angosto con mejor juicio de potencial
  var jpp = G.sv(c, 'OJ', 'jpp'), hw = G.clamp(Math.round(9 - jpp * 0.35), 2, 9);
  var mid = Math.round(p.pa + G.gauss() * hw * 0.6);
  p.est = [G.clamp(mid - hw, 30, 99), G.clamp(mid + hw, 30, 99)];
  var ehw = Math.max(1, Math.round(hw / 2));
  p.estNow = G.clamp(G.ovr(p) + G.ri(-ehw, ehw), 1, 99);
  p.reg = reg;
  var emid = (p.est[0] + p.est[1]) / 2;
  p.fee = G.clamp(Math.round((5000 + Math.max(0, emid - 45) * 900) * (reg === 'SUD' ? 1.5 : 1) / 1000) * 1000, 5000, 90000);
  return p;
};
G.yPotLabel = function (est) { var m = (est[0] + est[1]) / 2; return m < 56 ? 0 : m < 69 ? 1 : m < 81 ? 2 : 3; };

G.dailyYouthScouting = function () {
  var S = G.S; if (!S.acad || S.user < 0) return;
  var A = S.acad;
  A.cands = A.cands.filter(function (p) { return S.day < p.exp; });
  A.ms = A.ms.filter(function (m) {
    m.d--;
    if (m.d > 0) return true;
    var red = G.sv(S.clubs[S.user], 'OJ', 'red'), n = G.ri(2, 4) + (red >= 15 ? 1 : 0), list = [];
    for (var i = 0; i < n; i++) { var p = G.youthProspect(m.reg, m.pos); p.exp = S.day + G.YCAND_DAYS; list.push(p); }
    list.sort(function (a, b) { return b.est[1] - a.est[1]; });
    A.cands = A.cands.concat(list);
    G.msg('Ojeador', 'Juveniles en ' + G.YREG[m.reg].n + (m.pos ? ' (' + G.POS_NAME[m.pos].toLowerCase() + ')' : ''),
      '<p>Volví de ' + G.esc(G.YREG[m.reg].n) + ' con ' + n + ' chicos para mirar:</p><ul>' + list.map(function (p) {
        return '<li><b>' + G.esc(G.fullname(p)) + '</b>, ' + G.POS_NAME[p.pos].toLowerCase() + ', ' + p.age + ' años' + (p.nat !== 'ARG' ? ' (' + G.esc(G.NATS[p.nat].n) + ')' : '') + '. Nivel actual cerca de ' + p.estNow + ', potencial estimado <b>' + p.est[0] + '–' + p.est[1] + '</b> (' + G.YTIER_NAME[G.yPotLabel(p.est)].toLowerCase() + '). Fichaje: ' + G.money(p.fee) + '.</li>';
      }).join('') + '</ul><p>Si no los fichamos en ' + G.YCAND_DAYS + ' días se los lleva otro club. <a data-go="cantera">Ver en la Cantera</a></p>', true);
    return false;
  });
};

G.signYouth = function (pid) {
  var S = G.S, A = G.acad(), c = S.clubs[S.user], i = A.cands.findIndex(function (p) { return p.id === pid; });
  if (i < 0) return 'Ese juvenil ya no está disponible.';
  if (A.pl.length >= G.ACAD_MAX) return 'Las inferiores están completas (' + G.ACAD_MAX + '). Subí o dejá ir a alguno antes de fichar.';
  var p = A.cands[i];
  if (c.bal < p.fee) return 'No hay fondos para el fichaje (' + G.money(p.fee) + ').';
  G.expense(c, 'Cantera', p.fee);
  A.cands.splice(i, 1);
  delete p.exp; p.acadSince = S.day; p.ovr0 = G.ovr(p);
  A.pl.push(p);
  return null;
};
G.dropYouthCand = function (pid) { var A = G.acad(); A.cands = A.cands.filter(function (p) { return p.id !== pid; }); };
G.releaseYouth = function (pid) { var A = G.acad(); A.pl = A.pl.filter(function (p) { return p.id !== pid; }); };
// subir al primer equipo: pasa a S.players con contrato de juvenil, igual que los que suben de la cantera de fin de año
G.promoteYouth = function (pid, auto) {
  var S = G.S, A = G.acad(), c = S.clubs[S.user], i = A.pl.findIndex(function (p) { return p.id === pid; });
  if (i < 0) return 'Ese juvenil ya no está en las inferiores.';
  var p = A.pl[i];
  if (!auto && p.age < 16) return 'Puede subir al plantel desde los 16 años.';
  A.pl.splice(i, 1);
  ['est', 'estNow', 'reg', 'fee', 'exp', 'acadSince', 'ovr0'].forEach(function (k) { delete p[k]; });
  S.players[p.id] = p; S.know[p.id] = 100;
  G.signPlayer(p, c, 300 + c.rep * 6, 3, 'Promesa');
  p.value = G.calcValue(p);
  return null;
};

// cada lunes: desarrollo de los chicos de inferiores (sin partidos: entrenan); la cantera y el coordinador suman
G.weeklyAcad = function (c) {
  var S = G.S; if (!S.acad || c.id !== S.user) return;
  var extra = (G.sv(c, 'CI', 'yth') + (c.youth || 10)) / 200; // plus de la cantera: entre 5% y 20% de semanas con doble trabajo
  // el desarrollo del plantel ya vació el registro de la semana: los chicos usan los días que se entrenó
  var wk = c.wk; c.wk = { _days: c.wkLast != null ? c.wkLast : 4 };
  S.acad.pl.forEach(function (p) {
    p.minsW = 0; G.develop(p, c); // solo entrenan: se desarrollan como un juvenil del plantel que no juega
    if (G.rand() < extra) { p.minsW = 0; G.develop(p, c); }
  });
  c.wk = wk;
};

// fin de temporada: cumplen años; los que llegan a 19 suben solos al plantel
G.acadSeasonEnd = function () {
  var S = G.S; if (!S.acad || S.user < 0) return;
  var up = [];
  S.acad.pl.slice().forEach(function (p) { p.age++; if (p.age >= 19) { G.promoteYouth(p.id, true); up.push(p); } });
  S.acad.cands.forEach(function (p) { p.age++; });
  if (up.length) G.msg('Coordinador de inferiores', 'Juveniles que suben al plantel', 'Cumplieron 19 años y pasan al primer equipo:<ul>' + up.map(function (p) { return '<li><a data-p="' + p.id + '">' + G.esc(G.fullname(p)) + '</a>, ' + G.POS_NAME[p.pos].toLowerCase() + '</li>'; }).join('') + '</ul>Si no los vas a usar, podés cederlos o liberarlos.', true);
};

// partidas guardadas: los atributos de los juveniles se guardan comprimidos igual que los del resto
G.acadMigrate = function () {
  var S = G.S; if (!S.acad) return;
  S.acad.pl = S.acad.pl || []; S.acad.ms = S.acad.ms || []; S.acad.cands = S.acad.cands || [];
  S.acad.pl.concat(S.acad.cands).forEach(function (p) {
    if (p && Array.isArray(p.a)) { var o = {}; G.ATTR_KEYS.forEach(function (x, i) { o[x] = (p.a[i] || 0) / 100; }); p.a = o; }
  });
};
