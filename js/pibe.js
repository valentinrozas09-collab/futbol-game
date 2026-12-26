/* El pibe que se va a Europa, segunda parte (club del usuario).

   1) Porcentaje del pase. A la oferta de Europa se suma una opción: venderlo ya guardando el 20% de una futura
      venta. Se cobra menos ahora (80% de la oferta), pero si después lo venden de nuevo, el 20% de esa venta
      entra a la caja del club.
   2) Seguirlo en Europa. Los pibes que se van quedan en la lista "Tus pibes en Europa" (en Club): a las pocas
      semanas llega la noticia del debut, y cada fin de temporada se cuenta cómo le fue (partidos, goles, si
      creció, si lo convocaron a la Selección). Si rinde puede pasar a un club más grande: si el club guardó un
      porcentaje, cobra su parte. Pasados los 31 años, puede querer volver al club donde nació: llega libre.
   3) Despedida. Cuando el pibe se va, se elige cómo despedirlo: en la cancha con la gente (la hinchada lo valora,
      el plantel se emociona y el pibe se va agradecido: más chance de que algún día vuelva), un saludo en el
      vestuario o nada (la gente lo toma mal). */

G.PIBE_TIERS = [
  { n: 'un club chico', str: 68, fee: 1 },
  { n: 'un club de mitad de tabla', str: 74, fee: 2.2 },
  { n: 'uno de los grandes', str: 81, fee: 5 }
];
G.pibeList = function () { var S = G.S; S.pibes = S.pibes || []; return S.pibes; };

// 1) la opción del porcentaje, y el registro de cada venta
(function () {
  var dl = G.euroDaily;
  G.euroDaily = function () {
    var S = G.S;
    dl.apply(this, arguments);
    S.inbox.forEach(function (m) {
      if (m.fn !== 'euro' || m.done || m.pctAdded) return;
      m.pctAdded = 1;
      m.opts.splice(1, 0, ['Venderlo ya, guardando el 20% de una futura venta (' + G.money(Math.round(m.fee * 0.8 / 10000) * 10000) + ' ahora)', 'pct']);
      m.body += '<p>También se puede pedir quedarse con el <b>20% de una futura venta</b>: se cobra menos ahora, pero si el chico explota en Europa y lo vuelven a vender, una parte vuelve al club.</p>';
    });
  };
  var oh = G.OPTH.euro;
  G.OPTH.euro = function (m, k) {
    var S = G.S, p = S.players[m.pid];
    if (p && p.club === S.user && (k === 'now' || k === 'pct' || k === 'stay')) p.euroSale = { country: m.country, pct: k === 'pct' ? 20 : 0, fee: k === 'pct' ? Math.round(m.fee * 0.8 / 10000) * 10000 : k === 'stay' ? Math.round(m.fee * 0.85 / 10000) * 10000 : m.fee };
    if (k !== 'pct' || !p || p.club !== S.user) { var r = oh.call(this, m, k); if (p && r && r.err) delete p.euroSale; return r; }
    var f0 = m.fee; m.fee = p.euroSale.fee;
    var r2 = oh.call(this, m, 'now'); m.fee = f0;
    if (r2 && r2.txt) r2.txt += ' El club se guardó el 20% de una futura venta.';
    return r2;
  };
  var lv = G.euroLeave;
  G.euroLeave = function (p, notify) {
    var S = G.S, c = S.clubs[p.club];
    if (c && c.id === S.user && p.euroSale) {
      var s = p.euroSale, tier = G.ovr(p) >= 72 ? 1 : 0;
      G.pibeList().push({ name: G.fullname(p), fn: p.fn, ln: p.ln, pos: p.pos, age: p.age, ovr: G.ovr(p), pa: p.pa, country: s.country, tier: tier, tier0: tier, ovr0: G.ovr(p), pct: s.pct, fee: s.fee,
        from: c.id, fromN: c.n, year: S.year, left: S.day, gp: 0, gl: 0, caps: 0, value: s.fee, hist: [], grat: 0, debut: false, back: false, amb: p.hid.amb });
      G.pibeFarewell(G.pibeList().length - 1);
    }
    return lv.apply(this, arguments);
  };
})();

// 3) despedida
G.pibeFarewell = function (i) {
  var R = G.pibeList()[i];
  G.msg('Prensa del club', '¿Cómo despedimos a ' + R.name + '?', '<p>' + G.esc(R.name) + ' se va a ' + G.esc(R.country) + '. La gente quiere saber cómo lo vamos a despedir. Salió del club y es de acá: una buena despedida queda en la memoria (de él y de la hinchada).</p>', false,
    { act: 'opt', fn: 'pibebye', idx: i, opts: [['Despedida en la cancha, con la gente', 'cancha'], ['Un saludo en el vestuario', 'vest'], ['Sin despedida', 'none']] });
};
G.OPTH.pibebye = function (m, k) {
  var S = G.S, c = S.clubs[S.user], R = G.pibeList()[m.idx]; if (!R) return { err: 'Ya no corresponde.' };
  if (k === 'cancha') {
    R.grat = 2; if (G.fansAdd) G.fansAdd(c, 'yth', 3);
    G.squadOf(c).forEach(function (p) { if (p.age <= 23) p.morale = G.clamp(p.morale + 3, 5, 100); else p.morale = G.clamp(p.morale + 1, 5, 100); });
    G.news(c.n + ' despidió a ' + R.name + ' en la cancha: vuelta olímpica, aplausos y lágrimas antes de viajar a ' + R.country + '.');
    return { txt: 'Lo despidieron en la cancha: vuelta, aplausos y lágrimas. La gente valora que el club cuide a los suyos, a los pibes del plantel se les movió algo y ' + R.name + ' se fue agradecido.' };
  }
  if (k === 'vest') { R.grat = 1; G.squadOf(c).forEach(function (p) { p.morale = G.clamp(p.morale + 1, 5, 100); }); return { txt: 'Saludo en el vestuario, entre compañeros. Algo íntimo, sin ruido.' }; }
  R.grat = 0; if (G.fansAdd) G.fansAdd(c, 'yth', -2);
  return { txt: 'Se fue sin despedida. En la tribuna no cayó bien: es un pibe del club.' };
};

// 2) seguirlo en Europa: el debut y la temporada
G.pibeDaily = function () {
  var S = G.S;
  G.pibeList().forEach(function (R) {
    if (R.debut || R.back || S.day - R.left < 21) return;
    R.debut = true;
    var t = G.PIBE_TIERS[R.tier], ok = R.ovr >= t.str - 6 || G.rand() < 0.4;
    G.msg('Prensa', R.name + (ok ? ' ya debutó en ' : ' espera su chance en ') + R.country, '<p>' + (ok ? G.esc(R.name) + ' debutó en ' + t.n + ' de ' + G.esc(R.country) + ' y dejó buena impresión. Desde ' + G.esc(R.fromN) + ' lo siguen.' : G.esc(R.name) + ' todavía no debutó en ' + t.n + ' de ' + G.esc(R.country) + ': se está adaptando al idioma, al clima y a otro ritmo de juego.') + '</p>', false);
  });
};
G.pibeSeason = function () {
  var S = G.S, uc = S.clubs[S.user];
  G.pibeList().forEach(function (R, i) {
    if (R.back || R.retired) return;
    R.age++;
    var t = G.PIBE_TIERS[R.tier], gap = R.pa - R.ovr;
    R.ovr = Math.round(R.age <= 23 ? R.ovr + gap * G.rf(0.1, 0.3) : R.age <= 28 ? R.ovr + gap * G.rf(0, 0.15) : R.age >= 31 ? R.ovr - G.rf(0.5, 2.5) : R.ovr);
    var role = R.ovr - t.str, gp = Math.max(0, Math.min(38, Math.round(22 + role * 2.2 + G.rf(-6, 6))));
    var rate = R.pos === 'DC' ? 0.38 : (R.pos === 'ED' || R.pos === 'EI' || R.pos === 'MCO') ? 0.2 : R.pos === 'MC' ? 0.08 : R.pos === 'POR' ? 0 : 0.04;
    var gl = Math.round(gp * rate * G.rf(0.6, 1.4));
    R.gp += gp; R.gl += gl;
    var sel = R.ovr >= 76 && G.rand() < 0.3 + (R.ovr - 76) * 0.08; if (sel) R.caps += G.ri(2, 7);
    R.value = Math.round(Math.max(100000, R.fee * t.fee / G.PIBE_TIERS[R.tier0].fee * Math.pow(1.06, R.ovr - R.ovr0) * (R.age > 29 ? 0.6 : 1)) / 10000) * 10000;
    var line = S.year + ': ' + gp + ' PJ, ' + gl + (gl === 1 ? ' gol' : ' goles') + ' en ' + t.n + ' de ' + R.country + (sel ? ', convocado a la Selección' : '');
    var moved = '';
    if (R.tier < 2 && R.ovr >= G.PIBE_TIERS[R.tier + 1].str - 3 && gp >= 20 && G.rand() < 0.55 && R.age <= 28) {
      R.tier++; var fee = R.value, share = R.pct ? Math.round(fee * R.pct / 100 / 1000) * 1000 : 0;
      moved = 'Lo compró ' + G.PIBE_TIERS[R.tier].n + ' de ' + R.country + ' por ' + G.money(fee) + '.';
      if (share && uc && uc.id === R.from) { G.income(uc, 'Ventas', share); moved += ' Por el 20% de la futura venta, entraron ' + G.money(share) + ' a la caja del club.'; }
      else if (share) moved += ' El 20% le corresponde a ' + R.fromN + '.';
      line += ' · ' + moved;
    }
    R.hist.push(line);
    if (uc && uc.id === R.from) G.msg('Prensa', 'Cómo le fue a ' + R.name + ' en Europa', '<p>' + G.esc(line) + (/\.$/.test(line) ? '' : '.') + '</p>', !!(moved && R.pct));
    // la vuelta al club donde nació
    if (R.age >= 31 && uc && uc.id === R.from && !R.offered && G.rand() < 0.25 + R.grat * 0.2) {
      R.offered = true;
      G.msg(R.name, 'Quiero volver', '<p>Míster, ya hice mi camino en Europa. Me gustaría cerrar mi carrera en ' + G.esc(uc.n) + ', donde empecé. Si me quieren, vuelvo libre: lo económico lo arreglamos fácil.</p>', true,
        { act: 'opt', fn: 'pibeback', idx: i, opts: [['¡Que vuelva!', 'yes'], ['No hay lugar en el plantel', 'no']] });
    } else if (R.age >= 35) R.retired = true;
  });
};
G.OPTH.pibeback = function (m, k) {
  var S = G.S, c = S.clubs[S.user], R = G.pibeList()[m.idx]; if (!R || R.back) return { err: 'Ya no corresponde.' };
  if (k !== 'yes') { R.retired = true; return { txt: 'Le dijiste que no hay lugar. ' + R.name + ' siguió su carrera en otro lado.' }; }
  var p = G.newPlayer(R.pos, R.ovr, R.age, 'ARG');
  p.fn = R.fn; p.ln = R.ln;
  S.players[p.id] = p;
  G.signPlayer(p, c, Math.max(500, Math.round(G.calcWage(p, c.rep) * 0.7 / 100) * 100), 2, G.ROLES[G.expectedRole(p, c)]);
  S.know[p.id] = 100; p.morale = 90; R.back = true;
  if (G.fansAdd) G.fansAdd(c, 'yth', 3);
  G.news('Vuelve el hijo pródigo: ' + R.name + ' regresa a ' + c.n + ' después de su paso por ' + R.country + '.');
  return { txt: '¡Vuelve ' + R.name + '! Llega libre y con un sueldo de amigo. La gente está feliz.' };
};
U.pibeBox = function () {
  var S = G.S, L = G.pibeList().filter(function (R) { return R.from === S.user; }); if (!L.length) return '';
  return '<div class="box" style="margin-top:14px"><h3>Tus pibes en Europa</h3>' + L.map(function (R) {
    var st = R.back ? 'volvió al club' : R.retired ? 'retirado o fuera de Europa' : G.PIBE_TIERS[R.tier].n + ' de ' + R.country;
    return '<p class="small" style="margin:6px 0"><b>' + G.esc(R.name) + '</b> (' + R.age + ' años) · ' + G.esc(st) + '<br>' + R.gp + ' PJ, ' + R.gl + (R.gl === 1 ? ' gol' : ' goles') + ' en Europa' + (R.caps ? ' · ' + R.caps + ' partidos en la Selección' : '') + (R.pct ? ' · el club tiene el 20% de una futura venta' : '') + '</p>' +
      (R.hist.length ? '<p class="small mute" style="margin:0 0 8px">' + R.hist.slice(-4).map(G.esc).join('<br>') + '</p>' : '');
  }).join('') + '</div>';
};
(function () {
  var base = U.vClub;
  U.vClub = function () {
    base.apply(this, arguments);
    var v = document.getElementById('view'), h = U.pibeBox(); if (!v || !h) return;
    var rq = [].filter.call(v.querySelectorAll('.box'), function (x) { var t = x.querySelector('h3'); return t && /Renunciar/.test(t.textContent); })[0];
    if (rq) rq.insertAdjacentHTML('beforebegin', h); else v.insertAdjacentHTML('beforeend', h);
  };
})();
G.DAILY = G.DAILY || []; G.DAILY.push(G.pibeDaily);
G.SEASON_END = G.SEASON_END || []; G.SEASON_END.push(G.pibeSeason);
