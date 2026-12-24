/* Entrenamiento con planificación semanal: cada día tiene una sesión (recuperación, físico, táctica, ataque,
   defensa, preparación del partido, descanso) que se arma sola según los partidos de la semana y que el
   usuario puede cambiar día por día. Cada sesión tiene efectos:
   - carga física: baja el estado físico y suma carga acumulada; con sobrecarga sube el riesgo de lesión;
   - táctica: sube la familiaridad con la formación;
   - ataque / defensa / pelota parada: dan una ventaja corta para el próximo partido y orientan el desarrollo;
   - recuperación y descanso: aceleran la vuelta del estado físico.
   También hay trabajo grupal por línea (defensores, volantes, delanteros) además del individual. */
G.SESS = {
  REC: { n: 'Recuperación física', s: 'Recup.', cond: 5, load: 0.3, grp: [], txt: 'Regenerativo: el plantel recupera estado físico más rápido. No suma carga.' },
  FIS: { n: 'Resistencia y fuerza', s: 'Físico', cond: -5, load: 3, grp: ['sta', 'str', 'acc', 'pac', 'agi', 'jmp'], txt: 'Mejora resistencia, fuerza y velocidad, pero cansa y es la sesión con más riesgo de lesión.' },
  TAC: { n: 'Trabajo táctico', s: 'Táctica', cond: -1, load: 1, grp: ['pos', 'dec', 'ant', 'tea', 'cnt', 'vis', 'otb'], fam: 3, txt: 'Mejora la comprensión del sistema: sube la familiaridad con la formación y la lectura de juego.' },
  TEC: { n: 'Técnica con pelota', s: 'Técnica', cond: -1.5, load: 1.4, grp: ['pas', 'fir', 'tec', 'dri', 'cro', 'lon'], txt: 'Pase, control y gambeta.' },
  ATA: { n: 'Ataque y definición', s: 'Ataque', cond: -2.5, load: 2, grp: ['fin', 'otb', 'cmp', 'dri', 'cro', 'lon'], ready: 'A', txt: 'Movimientos ofensivos y definición. Da una pequeña ventaja de ataque en el próximo partido.' },
  DEF: { n: 'Defensa y pelota parada', s: 'Defensa', cond: -2.5, load: 2, grp: ['tck', 'mar', 'pos', 'hea', 'ant', 'cnt', 'fk'], ready: 'D', txt: 'Posicionamiento defensivo y jugadas de pelota parada. Da una pequeña ventaja defensiva en el próximo partido.' },
  PRE: { n: 'Preparación del partido', s: 'Previa', cond: 0, load: 0.5, grp: [], ready: 'P', txt: 'Ensayo del once y de la estrategia. Liviana: el equipo llega más afilado al partido.' },
  DES: { n: 'Descanso', s: 'Descanso', cond: 7, load: 0, grp: [], txt: 'Día libre: máxima recuperación y un poco de moral.' },
  PAR: { n: 'Partido', s: 'Partido', cond: 0, load: 0, grp: [] }
};
G.SESS_ORDER = ['REC', 'FIS', 'TAC', 'TEC', 'ATA', 'DEF', 'PRE', 'DES'];
// trabajo grupal por línea
G.GRP_LINES = { D: 'Defensores', M: 'Volantes', A: 'Delanteros' };
G.GRP_OPTS = { '': 'Según el plan', T: 'Técnica', M: 'Mental', F: 'Física', fin: 'Definición', pas: 'Pase', tck: 'Quite', hea: 'Juego aéreo', fk: 'Pelota parada' };
G.INT_LOAD = [0.75, 1, 1.3];

/* días de partido de cada club (se recalcula cuando cambia el fixture) */
G._md = null;
G.matchDaysOf = function (cid) {
  var S = G.S, key = S.fixtures.length + ':' + S.year;
  if (!G._md || G._md.key !== key) {
    var m = {};
    S.fixtures.forEach(function (f) { (m[f.h] = m[f.h] || []).push(f.day); (m[f.a] = m[f.a] || []).push(f.day); });
    Object.keys(m).forEach(function (k) { m[k].sort(function (a, b) { return a - b; }); });
    G._md = { key: key, m: m };
  }
  return G._md.m[cid] || [];
};
// sesión que arma el cuerpo técnico según la distancia a los partidos
G.autoSession = function (c, day) {
  var ds = G.matchDaysOf(c.id), next = null, prev = null;
  for (var i = 0; i < ds.length; i++) { if (ds[i] >= day) { next = ds[i]; break; } prev = ds[i]; }
  if (next === day) return 'PAR';
  var d1 = next == null ? 99 : next - day, d0 = prev == null ? 99 : day - prev;
  if (d0 === 1) return d1 === 1 ? 'PRE' : 'REC';
  if (d1 === 1) return 'PRE';
  if (d1 === 2) return 'DEF';
  if (d1 === 3) return 'ATA';
  if (d1 === 4) return 'TAC';
  if (d1 <= 6) return d0 === 2 ? 'TEC' : 'FIS';
  // semana sin partidos: plan base de lunes a domingo
  return ['DES', 'FIS', 'TAC', 'TEC', 'FIS', 'ATA', 'DEF'][G.dateOf(day).wd];
};
G.sessionOf = function (c, day) {
  var auto = G.autoSession(c, day);
  if (auto === 'PAR') return 'PAR';
  var ov = c.planOv && c.planOv[day];
  return ov || auto;
};

/* efecto diario de la sesión sobre el plantel de un club (antes de pasar de día) */
G.dailyTraining = function (c, day) {
  var S = G.S, code = G.sessionOf(c, day), se = G.SESS[code], intI = c.train ? c.train.int : 1, iL = G.INT_LOAD[intI];
  c.wk = c.wk || {}; c.ready = c.ready || {};
  if (c.planOv && c.planOv[day - 21]) delete c.planOv[day - 21]; // cambios viejos que ya no se muestran
  if (code !== 'PAR' && code !== 'DES' && code !== 'REC') c.wk._days = (c.wk._days || 0) + 1;
  se.grp.forEach(function (k) { c.wk[k] = (c.wk[k] || 0) + 1; });
  if (se.fam) c.wk._fam = (c.wk._fam || 0) + se.fam;
  if (se.ready) c.ready[se.ready] = Math.min(2, (c.ready[se.ready] || 0) + 1);
  var prev = 1.35 - G.sv(c, 'PF', 'prev') / 30, evalF = c.id === S.user && G.agendaDone && G.agendaDone('plantel') ? 0.75 : 1;
  G.squadOf(c).forEach(function (p) {
    p.load = (p.load || 0) * 0.8; // la carga se va disipando día a día
    if (p.inj || code === 'PAR') return;
    var lpF = G.lplanOf ? G.lplanOf(p).load : 1; // plan individual de carga
    var d = se.cond < 0 ? se.cond * iL * lpF : se.cond;
    p.cond = G.clamp(p.cond + d, 30, 100);
    p.load += se.load * iL * lpF;
    if (code === 'DES') p.morale = Math.min(100, p.morale + 0.6);
    if (code === 'PRE') p.sharp = Math.min(100, p.sharp + 2);
    // riesgo de lesión: crece con la carga de la sesión y con la sobrecarga acumulada
    var over = Math.max(0, p.load - 7);
    var risk = 0.00024 * se.load * iL * p.hid.inj / 10 * prev * (1 + over * 0.45) * evalF * (G.loadRiskF ? G.loadRiskF(p) : 1);
    if (risk > 0 && G.rand() < risk) {
      G.injure(p, c);
      if (c.id === S.user && over > 0) G.msg('Cuerpo médico', 'Lesión por sobrecarga: ' + G.fullname(p), G.esc(G.fullname(p)) + ' se lesionó en la sesión de ' + se.n.toLowerCase() + '. Venía con mucha carga acumulada: conviene meter más recuperación.', true, { pid: p.id });
    }
  });
};
// multiplicador de desarrollo de un atributo según las sesiones de la semana, el trabajo grupal y el individual
G.trainMult = function (c, p, k, g) {
  var wk = (c && c.wk) || {}, n = wk[k] || 0, m = (1 + Math.min(1, n * 0.25)) / 1.3; // /1,3: una semana normal rinde lo mismo que el plan anterior
  var gr = c && c.grp && c.grp[G.LINE[p.pos]];
  if (gr && (gr === g || gr === k)) m *= 1.5;
  if (p.train === g || p.train === k) m *= 2;
  if (wk._sup) m *= 1.15; // el DT supervisó el entrenamiento (agenda)
  return m;
};
G.trainDaysF = function (c) { var d = c && c.wk ? c.wk._days || 0 : 4; return G.clamp(d / 4.5, 0, 1); };
// ventaja corta para el próximo partido (se consume al jugarlo)
G.prepOf = function (c) {
  var r = c.ready || {};
  return { A: 1 + 0.012 * (r.A || 0), D: 1 + 0.012 * (r.D || 0), P: 1 + 0.01 * (r.P || 0) + (c.prepBonus || 0) };
};
G.planMigrate = function () {
  G.S.clubs.forEach(function (c) { if (!c.planOv) c.planOv = {}; if (!c.grp) c.grp = { D: '', M: '', A: '' }; if (!c.ready) c.ready = {}; if (!c.wk) c.wk = {}; });
  Object.keys(G.S.players).forEach(function (k) { var p = G.S.players[k]; if (p.load == null) p.load = 0; });
};
