/* Identidad de cada club.
   Cada club tiene una identidad (posesión, presión alta, contraataque, juego directo o formación de juveniles) con
   una fuerza (qué tan arraigada está). La identidad:
   - define el estilo con el que juega la máquina y los jugadores que busca en el mercado;
   - pesa en lo que espera la directiva (y la hinchada) de tu forma de jugar;
   - da afinidad: los jugadores cuyas condiciones encajan con el estilo del equipo rinden un poco más en ese planteo;
   - guía las recomendaciones del director deportivo;
   - puede cambiar con el tiempo: si durante temporadas jugás distinto y te va bien, la identidad se corre hacia tu estilo. */

G.IDT = {
  'Posesión': { tac: 'Posesión', d: 'posesión y juego asociado', attrs: ['pas', 'tec', 'fir', 'cmp', 'vis'], trend: ['posesion'] },
  'Presión alta': { tac: 'Presión alta', d: 'presión alta e intensidad', attrs: ['sta', 'wor', 'agg', 'acc', 'tea'], trend: ['presion', 'linea'] },
  'Contraataque': { tac: 'Contragolpe', d: 'orden atrás y contraataque', attrs: ['pac', 'acc', 'fin', 'pos', 'otb'], trend: ['contra', 'bloque'] },
  'Juego directo': { tac: 'Juego directo', d: 'juego directo y por arriba', attrs: ['hea', 'jmp', 'str', 'cro', 'lon'], trend: ['directo', 'bandas'] },
  'Juveniles': { tac: 'Equilibrado', d: 'formación y promoción de juveniles', attrs: ['det', 'tea', 'dec', 'tec', 'pac'], trend: [] }
};
G.IDT_K = Object.keys(G.IDT);
G.TAC2IDT = { 'Posesión': 'Posesión', 'Presión alta': 'Presión alta', 'Contragolpe': 'Contraataque', 'Bloque bajo': 'Contraataque', 'Juego directo': 'Juego directo', 'Por las bandas': 'Juego directo' };

G.idtOf = function (c) {
  if (!c.idt) {
    var st = G.clubStyle(c), k = G.TAC2IDT[st];
    if (!k) k = ((c.id * 31 + 7) % 3 === 0 || c.div >= 3) ? 'Juveniles' : G.IDT_K[(c.id * 7) % 4];
    c.idt = { k: k, str: 55 + ((c.id * 13) % 30) };
  }
  return c.idt;
};
// estilo de juego de la máquina según su identidad (Juveniles mantiene su estilo táctico)
G.idtSyncStyle = function (c) { var k = G.idtOf(c).k; if (k !== 'Juveniles') c.style = G.IDT[k].tac; };

/* ---------- afinidad jugador-estilo ---------- */
// -1 a 1: qué tan bien encajan las condiciones del jugador con un estilo
G.styleFit = function (p, k) {
  var I = G.IDT[k]; if (!I || !p.a) return 0;
  var v = I.attrs.reduce(function (s, a) { return s + (p.a[a] || 10); }, 0) / I.attrs.length;
  var all = 0, n = 0; G.ATTRS.forEach(function (x) { if (x[2] !== 'P') { all += p.a[x[0]] || 10; n++; } });
  return G.clamp((v - all / n) / 2.5, -1, 1); // condiciones para ese estilo, comparadas con su nivel general
};
// estilo que expresa una táctica concreta
G.tacIdt = function (t) {
  if (t.counter || (t.line === 0 && t.ment <= 1)) return 'Contraataque';
  if (t.press === 2) return 'Presión alta';
  if (t.pass === 0) return 'Posesión';
  if (t.pass === 2 || t.width === 2) return 'Juego directo';
  return null;
};
// en el partido: el que encaja con el planteo rinde hasta +2%, el que no, hasta −2%
G.affinitySet = function (side) {
  var k = G.tacIdt(side.tac); if (!k) return;
  side.on.forEach(function (s) { var p = G.S.players[s.id]; if (s.pos === 'POR') return; s.sf = 1 + 0.02 * G.styleFit(p, k); });
};

/* ---------- lo que espera la directiva ---------- */
G.youthShare = function (c) {
  var ps = G.squadOf(c), tot = 0, y = 0;
  ps.forEach(function (p) { tot += p.minsSeason || 0; if (p.age <= 21) y += p.minsSeason || 0; });
  return tot > 900 ? y / tot : null;
};
// ¿tu forma de jugar respeta la identidad del club? 1 sí, 0 a medias, -1 no, null sin datos
G.idtMatch = function (c) {
  var k = G.idtOf(c).k, I = G.IDT[k];
  if (k === 'Juveniles') { var ys = G.youthShare(c); return ys == null ? null : ys >= 0.18 ? 1 : ys >= 0.1 ? 0 : -1; }
  if (!G.userTrend) return null;
  var tr = G.userTrend(); if (tr.n < 4) return null;
  var v = Math.max.apply(null, I.trend.map(function (t) { return tr.tr[t] || 0; }));
  return v >= 0.5 ? 1 : v >= 0.25 ? 0 : -1;
};
G.idtWeek = function (c) {
  var S = G.S; if (c.id !== S.user) return;
  var m = G.idtMatch(c); if (m == null) return;
  var idt = G.idtOf(c), w = idt.str / 100; // cuanto más arraigada, más pesa
  c.conf = G.clamp(c.conf + (m === 1 ? 0.15 : m === -1 ? -0.18 : 0) * w * 1.5, 0, 100);
  if (G.fansAdd && m !== 0) G.fansAdd(c, 'sty', m * 0.3 * w);
  c.idtBad = (c.idtBad || 0) + (m === -1 ? 1 : -c.idtBad);
  if (c.idtBad === 6) G.msg('Directiva', 'La identidad del club', 'En la comisión directiva hay ruido: este es un club de <b>' + G.IDT[idt.k].d + '</b> y el equipo hace rato que no juega así' + (idt.k === 'Juveniles' ? ' (los juveniles casi no tienen minutos)' : '') + '. Los resultados mandan, pero si además se pierde la identidad, la paciencia se acaba antes.', true, { tag: 'idt' });
};
/* ---------- cambio progresivo de identidad (fin de temporada) ---------- */
G.idtSeasonEnd = function () {
  var S = G.S, c = S.clubs[S.user]; if (!c) return;
  var idt = G.idtOf(c), m = G.idtMatch(c), ok = G.meetsObj ? G.meetsObj(c) : true;
  if (m === 1) { idt.str = Math.min(100, idt.str + 6); return; }
  if (m !== -1) return;
  // jugaste distinto: si te fue bien, la identidad se corre hacia tu estilo
  var tr = G.userTrend ? G.userTrend() : null, best = null, bv = 0;
  G.IDT_K.forEach(function (k) { if (k === idt.k || k === 'Juveniles' || !tr) return; var v = Math.max.apply(null, G.IDT[k].trend.map(function (t) { return tr.tr[t] || 0; })); if (v > bv) { bv = v; best = k; } });
  if (!ok) { idt.str = Math.min(100, idt.str + 2); return; } // sin resultados, se refuerza la vieja identidad
  idt.str -= 14;
  if (idt.str < 30 && best && bv >= 0.5) {
    var old = idt.k; idt.k = best; idt.str = 45;
    G.msg('Directiva', 'Nueva identidad: ' + best.toLowerCase(), 'Después de temporadas jugando así y con resultados, el club ya se reconoce en tu estilo: dejó de ser un club de ' + G.IDT[old].d + ' y ahora es un club de <b>' + G.IDT[best].d + '</b>. La directiva va a medir tu trabajo (y buscar jugadores) con esa vara.', true, { tag: 'idt' });
  } else G.msg('Directiva', 'Identidad del club', 'Jugaste lejos de la identidad del club (' + G.IDT[idt.k].d + '), pero con resultados: la gente empieza a aceptar otra forma de jugar (arraigo de la vieja identidad: ' + Math.round(Math.max(0, idt.str)) + '/100).', false, { tag: 'idt' });
  idt.str = Math.max(0, idt.str);
};

/* ---------- mercado: la máquina busca jugadores que encajen ---------- */
G.idtPick = function (c, cands) {
  if (!cands.length) return null;
  var k = G.idtOf(c).k;
  if (k === 'Juveniles') { var y = cands.filter(function (p) { return p.age <= 22; }); if (y.length && G.rand() < 0.7) cands = y; }
  else cands = cands.slice().sort(function (a, b) { return G.styleFit(b, k) - G.styleFit(a, k); }).slice(0, Math.max(1, Math.ceil(cands.length / 2)));
  return G.pick(cands);
};

G.WEEKLY = G.WEEKLY || []; G.SEASON_END = G.SEASON_END || [];
G.WEEKLY.push(G.idtWeek);
G.SEASON_END.push(G.idtSeasonEnd);
G.idtMigrate = function () { G.S.clubs.forEach(function (c) { G.idtOf(c); if (c.id !== G.S.user) G.idtSyncStyle(c); }); };

/* ---------- interfaz ---------- */
U.idtHtml = function (c, mine) {
  var idt = G.idtOf(c), m = mine ? G.idtMatch(c) : null;
  return '<div class="box" style="margin-top:12px"><h3>Identidad del club</h3><p class="small" style="margin-top:0"><b>' + G.esc(idt.k) + '</b>: ' + G.IDT[idt.k].d + '. Arraigo ' + Math.round(idt.str) + '/100.</p>' +
    (mine ? '<p class="small">' + (m == null ? 'Todavía no hay datos para saber si tu equipo respeta la identidad.' : m === 1 ? '<b>Tu equipo juega como el club espera</b>: la directiva y la hinchada lo valoran.' : m === 0 ? 'Tu equipo respeta la identidad a medias.' : '<b>Tu equipo juega lejos de la identidad del club</b>: la directiva pierde paciencia más rápido (si ganás, con el tiempo la identidad puede cambiar).') + '</p>' : '') +
    '<p class="small mute" style="margin:0">' + (idt.k === 'Juveniles' ? 'Se espera que los menores de 22 sumen minutos (cerca de un 18% del total).' : 'Los jugadores con buenas condiciones de ' + G.IDT[idt.k].attrs.map(function (a) { return (G.ATTR_NAME[a] || a).toLowerCase(); }).join(', ') + ' rinden un poco más en ese planteo, y el club los busca en el mercado.') + '</p></div>';
};
U.fitTag = function (p, c) {
  var idt = G.idtOf(c); if (idt.k === 'Juveniles') return '';
  var f = G.styleFit(p, idt.k);
  return f >= 0.5 ? '<span class="tag" title="Encaja con la identidad del club (' + G.esc(idt.k) + ')">Encaja</span>' : '';
};
G.PLAYER_EXTRA = G.PLAYER_EXTRA || [];
G.PLAYER_EXTRA.push(function (p) {
  var S = G.S; if (S.user < 0) return '';
  var c = S.clubs[S.user], k = G.idtOf(c).k; if (k === 'Juveniles') return p.age <= 21 ? '<p class="small">Identidad de ' + G.esc(c.n) + ' (juveniles): <b>sus minutos suman para la directiva</b>.</p>' : '';
  var f = G.styleFit(p, k);
  return '<p class="small">Encaje con la identidad de ' + G.esc(c.n) + ' (' + k.toLowerCase() + '): <b>' + (f >= 0.5 ? 'muy bueno' : f >= 0.1 ? 'bueno' : f > -0.3 ? 'normal' : 'flojo') + '</b>.</p>';
});
