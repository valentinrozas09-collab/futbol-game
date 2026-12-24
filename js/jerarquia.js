/* Jerarquía del plantel: no todos pesan lo mismo en el vestuario.
   Capitán, segundo capitán, referentes (liderazgo, edad, años en el club), jugadores importantes, titulares
   habituales, rotación, promesas, suplentes y transferibles. La jerarquía define la influencia de cada uno y cómo
   reacciona ante tus decisiones sobre minutos, contratos y capitanía; el malestar de un referente se contagia. */

G.HIER = {
  cap: { n: 'Capitán', w: 2 }, vice: { n: 'Segundo capitán', w: 1.6 }, ref: { n: 'Referente', w: 1.5 }, imp: { n: 'Jugador importante', w: 1.3 },
  tit: { n: 'Titular habitual', w: 1 }, rot: { n: 'Rotación', w: 0.8 }, prom: { n: 'Promesa', w: 0.7 }, sup: { n: 'Suplente', w: 0.6 }, tra: { n: 'Transferible', w: 0.4 }
};
G.tenOf = function (p) { return p.ten != null ? p.ten : (p.id * 7) % 6; };
(function () {
  var base = G.signPlayer;
  G.signPlayer = function (p, club, wage, years, role) { var moved = p.club !== club.id; var r = base.apply(this, arguments); if (moved && G.S && G.S.user >= 0) p.ten = 0; return r; }; // en la generación del mundo no: cada uno trae su antigüedad
})();
// influencia en el vestuario (0-100)
G.influence = function (p, c) {
  var rank = G.squadOf(c).slice().sort(function (a, b) { return G.ovr(b) - G.ovr(a); }).indexOf(p);
  return G.clamp(p.a.ldr * 2.2 + Math.min(10, Math.max(0, p.age - 23)) * 2 + Math.min(8, G.tenOf(p)) * 3 + (rank >= 0 && rank < 5 ? 10 : 0) - 15, 0, 100);
};
G.hierList = function (c) {
  var sq = G.squadOf(c).filter(function (p) { return !(p.loan && p.club !== c.id); });
  var cap = G.clubCaptain(c), out = {};
  var refs = sq.filter(function (p) { return p !== cap && p.id !== c.vice && !p.listed && G.influence(p, c) >= 38; }).sort(function (a, b) { return G.influence(b, c) - G.influence(a, c); }).slice(0, 4).map(function (p) { return p.id; });
  var top = sq.slice().sort(function (a, b) { return G.ovr(b) - G.ovr(a); }).slice(0, 3).map(function (p) { return p.id; });
  sq.forEach(function (p) {
    var role = p.contract ? p.contract.role : '';
    out[p.id] = p.listed ? 'tra' : cap && p.id === cap.id ? 'cap' : p.id === c.vice ? 'vice' : refs.indexOf(p.id) >= 0 ? 'ref' : (role === 'Estrella' || top.indexOf(p.id) >= 0) ? 'imp' : role === 'Titular' ? 'tit' : role === 'Rotación' ? 'rot' : role === 'Promesa' ? 'prom' : 'sup';
  });
  return out;
};
G.hierOf = function (p, c) { return G.hierList(c)[p.id] || 'sup'; };
// minutos en los últimos n partidos oficiales del usuario (0-1)
G.recentMins = function (p, n) {
  var S = G.S, fs = S.fixtures.filter(function (f) { return f.done && f.rat && f.comp !== 'AMI' && (f.h === S.user || f.a === S.user); }).sort(function (a, b) { return b.day - a.day; }).slice(0, n || 4);
  if (fs.length < 3) return null;
  var m = 0; fs.forEach(function (f) { f.rat[f.h === S.user ? 0 : 1].forEach(function (r) { if (r[0] === p.id) m += Math.max(0, (r[4] || 90) - (r[3] || 0)); }); });
  return m / (fs.length * 90);
};

G.hierWeek = function (c) {
  var S = G.S; if (c.id !== S.user) return;
  var H = G.hierList(c), sq = G.squadOf(c), v = G.vestState ? G.vestState() : { auth: 50 };
  sq.forEach(function (p) {
    var k = H[p.id]; if (!k) return;
    var w = G.HIER[k].w;
    // a) los de jerarquía que no juegan
    if ((k === 'cap' || k === 'vice' || k === 'ref' || k === 'imp') && !p.inj && !(p.sus > 0) && !p.prom) {
      var sh = G.recentMins(p, 4);
      if (sh != null && sh < 0.35) {
        p.unhappy = (p.unhappy || 0) + 1; p.morale = Math.max(5, p.morale - 2);
        if (p.unhappy === 3 && !(p.hierAsk > S.day - 40)) {
          p.hierAsk = S.day;
          G.msg(G.fullname(p), 'Quiero hablar con usted', 'Míster, soy ' + G.HIER[k].n.toLowerCase() + ' de este plantel y en las últimas fechas casi no jugué. El grupo lo nota y me pregunta. Necesito saber qué piensa de mí.', true,
            { pid: p.id, act: 'opt', fn: 'hier', opts: [['Explicarle la decisión cara a cara', 'explain'], ['Prometerle minutos en el próximo mes', 'promise'], ['"Es mi decisión, y punto"', 'firm']] });
        }
      }
    }
    // b) el malestar de alguien con peso se contagia a todo el plantel
    if (w >= 1.3 && (p.unhappy || 0) >= 4) sq.forEach(function (q) { if (q !== p) q.morale = Math.max(5, q.morale - 0.4 * w); });
    // c) un referente puesto transferible
    if (p.listed && !p.listedHit && G.influence(p, c) >= 38) {
      p.listedHit = 1; p.morale = Math.max(5, p.morale - 10); p.unhappy = (p.unhappy || 0) + 2;
      sq.forEach(function (q) { if (q !== p && q.a.tea >= 12) q.morale = Math.max(5, q.morale - 2); });
      if (G.vestLog) G.vestLog('Pusiste transferible a ' + G.fullname(p) + ', uno de los referentes: el plantel lo sintió.');
      G.msg(G.fullname(p), 'Me enteré por la lista', 'Me enteré de que estoy transferible. Después de todo lo que di por este club, me hubiese gustado que me lo dijera en la cara.', true, { pid: p.id });
    }
    if (!p.listed) p.listedHit = 0;
    // d) las promesas que juegan, crecen en confianza
    if (k === 'prom') { var ps = G.recentMins(p, 4); if (ps != null && ps > 0.3) p.morale = Math.min(100, p.morale + 1); }
  });
  // e) segundo capitán: si elegís a alguien sin peso habiendo un referente, el referente lo siente
  if (c.vice != null && c.viceSeen !== c.vice) {
    c.viceSeen = c.vice;
    var vp = S.players[c.vice];
    if (vp && vp.club === c.id) {
      vp.morale = Math.min(100, vp.morale + 4);
      var bigger = sq.filter(function (q) { return q !== vp && q.id !== c.capt && G.influence(q, c) >= G.influence(vp, c) + 15; }).sort(function (a, b) { return G.influence(b, c) - G.influence(a, c); })[0];
      if (bigger) { bigger.morale = Math.max(5, bigger.morale - 5); if (G.vestLog) G.vestLog(G.fullname(bigger) + ' esperaba ser segundo capitán y la cinta fue para ' + G.fullname(vp) + '.'); }
    }
  }
};
G.OPTH.hier = function (m, k) {
  var S = G.S, p = S.players[m.pid], v = G.vestState ? G.vestState() : { auth: 50 };
  if (!p || p.club !== S.user) return { txt: 'El jugador ya no está en el club.' };
  if (k === 'explain') {
    if (G.agendaLeft && G.agendaLeft() < 1) return { err: 'No te quedan horas en la agenda esta semana (cuesta 1 h).' };
    if (G.agendaState) G.agendaState().used += 1;
    if (p.hid.prof >= 12) { p.unhappy = Math.max(0, p.unhappy - 2); p.morale = Math.min(100, p.morale + 5); return { txt: G.fullname(p) + ' entendió tus razones: va a pelear el puesto sin hacer ruido.' }; }
    p.unhappy = Math.max(0, p.unhappy - 1); return { txt: G.fullname(p) + ' te escuchó, pero espera jugar pronto.' };
  }
  if (k === 'promise') { p.prom = { until: S.day + 28, m0: p.minsSeason, u0: S.userMins }; p.unhappy = 1; p.morale = Math.min(100, p.morale + 8); return { txt: 'Le prometiste minutos en el próximo mes. Si no cumplís, el vestuario se va a enterar.' }; }
  // firmeza: funciona si tenés autoridad; si no, el grupo se pone del lado del referente
  if (v.auth >= 60) { v.auth = Math.min(100, v.auth + 2); p.morale = Math.max(5, p.morale - 4); return { txt: 'Marcaste la cancha. Con tu autoridad, el plantel acepta la decisión.' }; }
  v.auth = Math.max(0, v.auth - 4); p.unhappy += 1; G.squadOf(S.clubs[S.user]).forEach(function (q) { if (q !== p && q.age >= 26) q.morale = Math.max(5, q.morale - 2); });
  return { txt: 'El grupo se puso del lado de ' + G.fullname(p) + ': tu autoridad quedó golpeada.' };
};
// contratos: los de jerarquía preguntan si cuentan con ellos; si se van sin renovar, el plantel lo siente
G.hierDaily = function (o) {
  var S = G.S, c = S.clubs[S.user]; if (!c || !(o.m === 9 && o.d === 15)) return;
  var H = G.hierList(c);
  G.squadOf(c).forEach(function (p) {
    var k = H[p.id];
    if (!(k === 'cap' || k === 'vice' || k === 'ref' || k === 'imp') || !p.contract || p.contract.years > 1 || p.loan) return;
    G.msg(G.fullname(p), '¿Cuentan conmigo?', 'Míster, en diciembre se me termina el contrato y todavía nadie me habló. Quiero saber si el club cuenta conmigo para el año que viene.', false,
      { pid: p.id, act: 'opt', fn: 'hierct', opts: [['Sí: vamos a renovar (negocialo en su ficha)', 'yes'], ['Todavía no lo decidimos', 'wait'], ['No vamos a renovar', 'no']] });
  });
};
G.OPTH.hierct = function (m, k) {
  var S = G.S, p = S.players[m.pid]; if (!p || p.club !== S.user) return { txt: 'El jugador ya no está en el club.' };
  if (k === 'yes') { p.renewProm = S.year; p.morale = Math.min(100, p.morale + 6); return { txt: G.fullname(p) + ' se quedó tranquilo. Ojo: si después no renovás, lo va a tomar como un engaño.' }; }
  if (k === 'no') { p.morale = Math.max(5, p.morale - 8); return { txt: G.fullname(p) + ' agradece la sinceridad, aunque le duele. Va a buscar club para el año que viene.' }; }
  p.morale = Math.max(5, p.morale - 3); return { txt: 'La incertidumbre le pesa a ' + G.fullname(p) + '.' };
};
G.hierSeasonEnd = function () {
  var S = G.S, c = S.clubs[S.user]; if (!c) return;
  var H = G.hierList(c), sq = G.squadOf(c);
  sq.forEach(function (p) {
    var k = H[p.id];
    if (p.contract && p.contract.years <= 1 && !p.loan && (k === 'cap' || k === 'vice' || k === 'ref')) {
      var hit = p.renewProm === S.year ? 5 : 3;
      sq.forEach(function (q) { if (q !== p) q.morale = Math.max(5, q.morale - hit * (q.a.tea >= 12 ? 1 : 0.5)); });
      if (G.vestLog) G.vestLog('Se va ' + G.fullname(p) + ' (' + G.HIER[k].n.toLowerCase() + ') sin renovar' + (p.renewProm === S.year ? ', después de que le prometiste la renovación' : '') + ': el plantel lo sintió.');
    }
  });
  Object.values(S.players).forEach(function (p) { if (p.club >= 0) p.ten = G.tenOf(p) + 1; });
};
G.WEEKLY = G.WEEKLY || []; G.DAILY = G.DAILY || []; G.SEASON_END = G.SEASON_END || [];
G.WEEKLY.push(G.hierWeek); G.DAILY.push(G.hierDaily); G.SEASON_END.push(G.hierSeasonEnd);

/* ---------- interfaz ---------- */
U.hierBox = function (c) {
  var S = G.S, H = G.hierList(c), by = {};
  Object.keys(H).forEach(function (id) { (by[H[id]] = by[H[id]] || []).push(S.players[id]); });
  var row = function (k) {
    var ps = (by[k] || []).sort(function (a, b) { return G.influence(b, c) - G.influence(a, c); }); if (!ps.length) return '';
    return '<tr><td><b>' + G.HIER[k].n + '</b></td><td class="small">' + ps.map(function (p) { return '<a data-p="' + p.id + '">' + G.esc(G.pname(p)) + '</a>' + ((p.unhappy || 0) >= 3 ? ' <span class="tag r">molesto</span>' : ''); }).join(', ') + '</td></tr>';
  };
  return '<div class="box"><h3>Jerarquía del plantel</h3><p class="small mute" style="margin-top:0">La jerarquía define cuánto pesa cada uno en el vestuario: si un referente no juega, queda transferible o se va sin renovar, el plantel lo siente. El segundo capitán se elige en Táctica.</p><table><tbody>' +
    ['cap', 'vice', 'ref', 'imp', 'tit', 'rot', 'prom', 'sup', 'tra'].map(row).join('') + '</tbody></table></div>';
};
G.PLAYER_EXTRA = G.PLAYER_EXTRA || [];
G.PLAYER_EXTRA.push(function (p, mine) {
  if (!mine) return '';
  var c = G.S.clubs[G.S.user], k = G.hierOf(p, c), inf = G.influence(p, c);
  return '<p class="small">Jerarquía: <b>' + G.HIER[k].n + '</b> · influencia en el vestuario ' + (inf >= 55 ? 'muy alta' : inf >= 38 ? 'alta' : inf >= 22 ? 'media' : 'baja') + ' · ' + G.tenOf(p) + ' temporada' + (G.tenOf(p) === 1 ? '' : 's') + ' en el club.</p>';
});
