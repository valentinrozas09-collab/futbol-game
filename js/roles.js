/* Roles tácticos por jugador: además del puesto y la indicación individual, cada titular puede tener un rol
   (central con salida, lateral ofensivo, volante de salida, organizador, extremo invertido, falso 9...).
   El rol cambia cómo reparte su aporte entre defensa, medio y ataque, cuánto remata o asiste y de qué manera,
   cuánto se cansa, cuánto espacio deja y si suma a la presión. Rinde mejor si sus atributos encajan con el rol
   (hasta ±2,5%). La máquina elige para cada jugador el rol que mejor le sienta. */

G.RL = function (n, d, a, o) { o = o || {}; o.n = n; o.d = d; o.a = a; return o; };
G.PROLES = {
  POR: { clasico: G.RL('Arquero clásico', 'Se queda bajo los palos: mejor en el mano a mano, no sale a cortar.', ['ref', 'one', 'pos'], { oneF: 0.95 }), libero: G.RL('Arquero líbero', 'Sale a cortar pelotas a la espalda de la defensa, pero lo pueden sorprender de lejos.', ['ant', 'acc', 'pas'], { behindF: 0.88, longF: 1.06 }) },
  DFC: { marcador: G.RL('Central marcador', 'Prioriza marcar y ganar duelos; aporta poco en la salida.', ['tck', 'mar', 'str', 'hea'], { c: [0.06, -0.06, 0] }), salida: G.RL('Central con salida', 'Sale jugando: el equipo sufre menos la presión, pero queda algo más expuesto.', ['pas', 'cmp', 'vis'], { c: [-0.06, 0.1, 0], antiPress: 0.05 }) },
  LD: null, LI: null,
  MCD: { ancla: G.RL('Ancla', 'Se queda delante de los centrales: tapa espacios y casi no pasa la mitad.', ['pos', 'tck', 'ant', 'cnt'], { c: [0.15, -0.08, -0.05] }), salida: G.RL('Volante de salida', 'Baja a recibir entre los centrales y ordena la salida.', ['pas', 'vis', 'cmp', 'fir'], { c: [-0.1, 0.15, 0], antiPress: 0.04 }), recup: G.RL('Recuperador', 'Muerde en el medio: suma a la presión, pero se cansa más.', ['wor', 'agg', 'tck', 'sta'], { c: [0.05, 0, 0], press: 0.005, fat: 1.1 }) },
  MC: { org: G.RL('Organizador', 'Todas las pelotas pasan por él: crea más jugadas, llega menos al área.', ['pas', 'vis', 'dec', 'tec'], { c: [0, 0.15, -0.05], crt: 1.5 }), box: G.RL('Box to box', 'Va y vuelve de área a área: llega a rematar, pero termina fundido.', ['sta', 'wor', 'otb', 'fin'], { c: [0.05, -0.05, 0.12], sht: 1.4, fat: 1.15 }), def: G.RL('Mediocentro defensivo', 'Cuida la espalda del equipo.', ['tck', 'pos', 'mar'], { c: [0.15, -0.05, -0.12] }) },
  MD: null, MI: null,
  MCO: { eng: G.RL('Enganche', 'Pausa y último pase: el que más asistencias genera.', ['pas', 'vis', 'tec', 'fir'], { c: [-0.05, 0.1, 0], crt: 1.6 }), lleg: G.RL('Mediapunta llegador', 'Pisa el área como un delantero más.', ['otb', 'fin', 'cmp'], { c: [0, -0.08, 0.15], sht: 1.4 }) },
  ED: null, EI: null,
  DC: { area: G.RL('Delantero de área', 'Vive en el área: termina las jugadas y gana arriba en los centros.', ['fin', 'hea', 'otb', 'cmp'], { sht: 1.15, head: 1.4 }), f9: G.RL('Falso 9', 'Baja a armar juego: arrastra marcas y asiste, pero remata menos.', ['pas', 'vis', 'tec', 'dri'], { c: [0, 0.15, -0.05], sht: 0.7, crt: 2.6 }), pres: G.RL('Delantero presionador', 'Es el primero en presionar la salida rival; se cansa antes.', ['wor', 'agg', 'sta', 'acc'], { press: 0.007, fat: 1.15, c: [0.03, 0, -0.03] }) }
};
G.PROLES.LD = G.PROLES.LI = {
  def: G.RL('Lateral defensivo', 'Se queda: el equipo no queda expuesto por su banda, pero pierde salida.', ['tck', 'mar', 'pos'], { c: [0.1, -0.05, -0.12] }),
  of: G.RL('Lateral ofensivo', 'Pasa al ataque todo el tiempo: muchos centros, deja espacio a su espalda.', ['cro', 'sta', 'pac', 'otb'], { c: [-0.15, 0.05, 0.15], crossCrt: 1.5, open: 0.05, fat: 1.1 }),
  inv: G.RL('Lateral invertido', 'Se cierra al medio con pelota: suma un volante más.', ['pas', 'dec', 'fir', 'pos'], { c: [-0.05, 0.15, -0.05] })
};
G.PROLES.MD = G.PROLES.MI = {
  carr: G.RL('Volante por banda', 'Recorre toda la banda: defiende y ataca, se cansa más.', ['wor', 'sta', 'cro'], { c: [0.08, 0, 0], fat: 1.1 }),
  int: G.RL('Interior', 'Se mete por dentro a asociarse.', ['pas', 'dec', 'tec'], { c: [0, 0.12, 0] }),
  abi: G.RL('Volante abierto', 'Pegado a la raya, a desbordar y tirar centros.', ['cro', 'pac', 'dri'], { c: [-0.05, 0, 0.1], crossCrt: 1.5 })
};
G.PROLES.ED = G.PROLES.EI = {
  abi: G.RL('Extremo abierto', 'Desborda y tira el centro.', ['cro', 'pac', 'dri', 'acc'], { crossCrt: 1.6, sht: 0.8 }),
  inv: G.RL('Extremo invertido', 'Arranca abierto y entra en diagonal a rematar con su perfil bueno.', ['dri', 'fin', 'lon', 'cmp'], { sht: 1.3, longF2: 1.08 }),
  def: G.RL('Extremo que defiende', 'Baja a ayudar al lateral; llega menos.', ['wor', 'sta', 'tck'], { c: [0.12, 0, -0.1], fat: 1.1 })
};

// encaje de un jugador con unos atributos (-1 a 1), comparado con su propio nivel
G.attrFit = function (p, attrs) {
  if (!attrs || !attrs.length) return 0;
  var v = attrs.reduce(function (s, a) { return s + (p.a[a] || 10); }, 0) / attrs.length, all = 0, n = 0;
  G.ATTRS.forEach(function (x) { if (x[2] !== 'P') { all += p.a[x[0]] || 10; n++; } });
  if (p.pos === 'POR') { all = (p.a.ref + p.a.han + p.a.one + p.a.aer + p.a.pos) / 5; n = 1; return G.clamp((v - all) / 2.5, -1, 1); }
  return G.clamp((v - all / n) / 2.5, -1, 1);
};
G.bestRole = function (p, pos) {
  var R = G.PROLES[pos]; if (!R) return '';
  var best = '', bv = 0.35;
  Object.keys(R).forEach(function (k) { var f = G.attrFit(p, R[k].a); if (f > bv) { bv = f; best = k; } });
  return best;
};
G.roleKeyFor = function (c, pid, pos) {
  var R = G.PROLES[pos]; if (!R) return '';
  if (c.id === G.S.user) { var k = c.proles && c.proles[pid]; return k && R[k] ? k : ''; }
  return G.bestRole(G.S.players[pid], pos);
};
// (el rol de contrato sigue en G.roleOf; el rol táctico de un jugador en cancha es G.troleOf)
G.troleOf = function (s) { var R = s.role && G.PROLES[s.pos]; return R ? R[s.role] : null; };
G.roleSet = function (side, s) {
  s.role = G.roleKeyFor(side.club, s.id, s.pos);
  var R = G.troleOf(s); s.rlf = R ? 1 + 0.025 * G.attrFit(G.S.players[s.id], R.a) : 1;
};
(function () {
  var P = G.Match.prototype, mk = P.mkSide, sub = P.sub;
  P.mkSide = function () { var side = mk.apply(this, arguments); side.on.forEach(function (s) { G.roleSet(side, s); }); return side; };
  P.sub = function (side) { var r = sub.apply(this, arguments); side.on.forEach(function (s) { if (s.role === undefined) G.roleSet(side, s); }); return r; };
})();
// aporte por líneas según el rol
G.roleContrib = function (c, s) {
  var R = G.troleOf(s); if (!R || !R.c) return c;
  return [Math.max(0, c[0] + R.c[0]), Math.max(0, c[1] + R.c[1]), Math.max(0, c[2] + R.c[2])];
};
G.roleShootW = function (s, type) { var R = G.troleOf(s); if (!R) return 1; var w = R.sht || 1; if ((type === 'cross' || type === 'corner') && R.head) w *= R.head; if (type === 'long' && R.longF2) w *= R.longF2 * 1.2; return w; };
G.roleCreateW = function (s, type) { var R = G.troleOf(s); if (!R) return 1; return type === 'cross' ? (R.crossCrt || 1) : (R.crt || 1); };
G.roleOpen = function (s) { var R = G.troleOf(s); return R && R.open ? R.open : 0; };
G.roleFat = function (s) { var R = G.troleOf(s); return R && R.fat ? R.fat : 1; };
G.TR_MODS.push(function (mt, aS, dS, tr) {
  dS.on.forEach(function (s) { var R = G.troleOf(s); if (R && R.press) tr.press += R.press; if (R && R.behindF) tr.behind *= R.behindF; });
  aS.on.forEach(function (s) { var R = G.troleOf(s); if (R && R.antiPress) tr.press *= 1 - R.antiPress; });
});
G.XG_MODS.push(function (mt, aS, dS, type, xg) {
  var gk = dS.on.filter(function (s) { return s.pos === 'POR'; })[0], R = gk && G.troleOf(gk);
  if (R && R.longF && type === 'long') xg *= R.longF;
  if (R && R.oneF && (type === 'through' || type === 'counter')) xg *= R.oneF;
  return xg;
});

/* ---------- interfaz: roles de los titulares (Táctica) ---------- */
U.rolesBox = function (c) {
  var S = G.S; c.proles = c.proles || {};
  var rows = c.xi.map(function (s) {
    var p = S.players[s.id], R = G.PROLES[s.pos]; if (!p || !R) return '';
    var cur = c.proles[p.id] && R[c.proles[p.id]] ? c.proles[p.id] : '', best = G.bestRole(p, s.pos);
    var fitTxt = cur ? (function () { var f = G.attrFit(p, R[cur].a); return f >= 0.4 ? '<span style="color:var(--good)">le sienta</span>' : f <= -0.3 ? '<span style="color:var(--red)">no le sienta</span>' : 'normal'; })() : '';
    return '<tr><td>' + U.pos(s.pos) + '</td><td class="nm">' + G.esc(G.pname(p)) + '</td><td><select data-role="' + p.id + '"><option value="">Estándar</option>' + Object.keys(R).map(function (k) { return '<option value="' + k + '" ' + (cur === k ? 'selected' : '') + '>' + R[k].n + (k === best ? ' ★' : '') + '</option>'; }).join('') + '</select></td><td class="small">' + fitTxt + '</td><td class="small mute">' + (cur ? R[cur].d : '') + '</td></tr>';
  }).join('');
  return '<div class="box" style="margin-top:14px"><h3>Roles de los titulares</h3><p class="small mute" style="margin-top:0">El rol define qué hace cada uno en su puesto: cómo reparte su aporte entre defensa, medio y ataque, si remata o asiste más, cuánto se cansa y cuánto espacio deja. ★ = el rol que mejor le sienta según sus atributos (rinde hasta un 2,5% más; en uno que no le sienta, menos).</p><div class="scroll"><table><tbody>' + rows + '</tbody></table></div></div>';
};
(function () {
  var base = U.vTactica;
  U.vTactica = function () {
    base.apply(this, arguments);
    var c = U.uc(), v = $('#view'); v.insertAdjacentHTML('beforeend', U.rolesBox(c));
    v.querySelectorAll('[data-role]').forEach(function (s) { s.onchange = function () { c.proles = c.proles || {}; if (s.value) c.proles[+s.dataset.role] = s.value; else delete c.proles[+s.dataset.role]; U.vTactica(); }; });
  };
})();
