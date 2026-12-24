/* Motor de partido: simulación minuto a minuto basada en atributos, táctica, estado físico y moral */
G.CONTRIB = { POR: [0, 0.05, 0], DFC: [1, 0.15, 0], LD: [0.8, 0.3, 0.2], LI: [0.8, 0.3, 0.2], MCD: [0.6, 0.8, 0.1], MC: [0.25, 1, 0.3], MD: [0.25, 0.7, 0.5], MI: [0.25, 0.7, 0.5], MCO: [0.05, 0.7, 0.8], ED: [0.1, 0.35, 0.9], EI: [0.1, 0.35, 0.9], DC: [0, 0.2, 1] };
G.NORM = [4.6, 4.6, 2.9];
G.SHOOT_W = { POR: 0, DFC: 0.35, LD: 0.4, LI: 0.4, MCD: 0.45, MC: 1, MD: 1.4, MI: 1.4, MCO: 2.4, ED: 2.6, EI: 2.6, DC: 5 };

G.Match = function (home, away, opt) {
  opt = opt || {};
  this.opt = opt; this.min = 0; this.ev = []; this.done = false; this.half = false;
  this.sides = [this.mkSide(home, 0), this.mkSide(away, 1)];
  if (G.affinitySet) this.sides.forEach(G.affinitySet); // afinidad de cada jugador con el estilo del planteo
  this.score = [0, 0]; this.pen = null;
  this.st = [{ sh: 0, sot: 0, xg: 0, pos: 0, cor: 0, fl: 0, yc: 0, rc: 0, off: 0 }, { sh: 0, sot: 0, xg: 0, pos: 0, cor: 0, fl: 0, yc: 0, rc: 0, off: 0 }];
  this.ball = 50; this.mom = 0; this.needSub = null; this.maxMin = 90;
  this.log(0, -1, 'ko', 'Pita el árbitro y arranca el partido en el ' + G.esc(this.opt.stadium || 'estadio') + '.');
  if (opt.plan) this.applyPlan(opt.plan);
};
/* Plan de partido del usuario: marca personal, zona de ataque, cambios planificados y efecto de la prensa en el rival */
G.Match.prototype.applyPlan = function (pl) {
  var me = this.sides[pl.side], op = this.sides[1 - pl.side], self = this;
  me.plan = pl;
  me.ex = pl.exploit || null; // debilidades del rival que elegiste explotar (solo las reales)
  if (pl.mark) op.on.forEach(function (s) { if (s.id === pl.mark) { s.mk = 0.85; self.log(0, pl.side, 'info', 'Marca personal: ' + G.esc(G.pname(G.S.players[me.on.filter(function (x) { return G.LINE[x.pos] === 'M'; }).map(function (x) { return x.id; })[0] || me.on[1].id])) + ' sigue a ' + self.nm(s) + ' por toda la cancha.'); } });
  if (pl.oppMot) op.on.forEach(function (s) { s.mot = 1 + pl.oppMot * 0.01; });
  me.zoneF = 1;
  if (pl.zone === 'bandas' || pl.zone === 'centro') {
    // atacar donde el rival es más débil hace más fácil superar la marca (menos cortes); donde es fuerte, más difícil
    var q = G.zoneRatio(op.on), r = pl.zone === 'bandas' ? 1 / q : q; // r > 1: la zona elegida es la más floja del rival
    me.zoneF = G.clamp(Math.pow(r, 1.3), 0.8, 1.2);
  }
};
// calidad defensiva de laterales (LD/LI) y centrales (DFC) de un once
G.zoneDef = function (slots) {
  var fb = [], cb = [];
  slots.forEach(function (s) {
    var p = G.S.players[s.id], v = G.avgA(p, ['tck', 'mar', 'pos', 'ant', 'cnt']) * 0.75 + (p.a.pac + p.a.hea) / 2 * 0.25;
    if (s.pos === 'LD' || s.pos === 'LI' || s.pos === 'MD' || s.pos === 'MI') fb.push(v); else if (s.pos === 'DFC') cb.push(v);
  });
  var av = function (a) { return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : 10; };
  return { fb: av(fb), cb: av(cb) };
};
/* Relación bandas/centro corregida por lo normal: los laterales y volantes por afuera suelen marcar menos que los
   centrales (en Primera la relación típica es 0,9). < 1: sus bandas son más flojas de lo habitual; > 1: su centro. */
G.ZONE_REF = 0.9;
G.zoneRatio = function (slots) { var z = G.zoneDef(slots); return z.fb / z.cb / G.ZONE_REF; };
G.Match.prototype.mkSide = function (t, idx) {
  var self = this;
  var side = { idx: idx, club: t.club, tac: Object.assign({}, t.tactic), on: [], bench: t.bench.slice(), subs: 0, user: !!t.user, fam: t.fam == null ? 80 : t.fam, gone: [], prep: t.prep || { A: 1, D: 1, P: 1 } };
  t.xi.forEach(function (s) { side.on.push(self.mkSlot(s.id, s.pos, s.x, s.y)); });
  side.pk = t.pk; side.fkt = t.fkt; side.cap = t.cap;
  return side;
};
G.Match.prototype.mkSlot = function (id, pos, x, y) {
  var p = G.S.players[id];
  return { id: id, pos: pos, x: x, y: y, cond: p.cond, rt: 6.2, g: 0, as: 0, sh: 0, kp: 0, tk: 0, sv: 0, yc: 0, rc: 0, inj: false, on: this.min || 0, off: null,
    nz: 1 + G.gauss() * 0.06 * (1.25 - p.hid.cons / 20) };
};
/* Charlas: cuánto cambia el rendimiento en este partido según cómo le cayó a cada jugador (d ≈ -9 a +9 → ±6%) */
G.talkF = function (d) { return 1 + G.clamp(d || 0, -9, 9) * 0.0065; };
G.Match.prototype.setTalk = function (idx, d) {
  var side = this.sides[idx]; side.talk = d;
  side.on.forEach(function (s) { if (d[s.id] != null) s.tf = G.talkF(d[s.id]); });
};
G.Match.prototype.log = function (min, side, type, text, pid) { this.ev.push({ m: min, s: side, t: type, x: text, p: pid }); };

/* Multiplicador de efectividad de un jugador en este momento */
G.Match.prototype.eff = function (s) {
  var p = G.S.players[s.id];
  var condF = 0.68 + 0.32 * Math.min(1, s.cond / 88);
  var morF = 0.95 + (p.morale / 100) * 0.09;
  var sharpF = 0.95 + (p.sharp / 100) * 0.05;
  var famF = s.posA && s.posA !== s.pos ? (G.famFactor(p.fam[s.pos] || 1) + G.famFactor(p.fam[s.posA] || 1)) / 2 * (1 - G.dualPen(p, s.dA)) : G.famFactor(p.fam[s.pos] || 1);
  return famF * condF * morF * sharpF * s.nz * (s.mk || 1) * (s.mot || 1) * (s.tf || 1) * (s.sf || 1) * (p.cfx ? G.pfx(p) : 1) * (s.rlf || 1);
};
/* Esquema con pelota: cada jugador de campo tiene su puesto sin pelota (s.pos, el dibujo base) y, si el DT
   definió otro dibujo para atacar (tac.formOff), un puesto con pelota (s.posA). Defender aporta según el
   primero, atacar según el segundo y el medio según los dos. El que cambia mucho de lugar entre una fase y otra
   corre más: se cansa antes y, si no tiene resistencia ni sacrificio, llega tarde a una de las dos funciones. */
G.dualSync = function (side) {
  var off = side.tac.formOff, F = off && off !== side.tac.form ? G.FORMS[off] : null;
  var key = F ? off + '|' + side.on.map(function (s) { return s.id + ':' + s.x + ',' + s.y; }).join(';') : '';
  if (side.dualKey === key) return;
  side.dualKey = key;
  side.on.forEach(function (s) { s.posA = s.pos; s.dA = 0; });
  if (!F) return;
  var out = side.on.filter(function (s) { return s.pos !== 'POR'; }), slots = F.filter(function (sl) { return sl[0] !== 'POR'; }), pairs = [];
  // cada uno va al puesto con pelota más cercano, prefiriendo el que mejor sabe jugar
  out.forEach(function (s, i) { var p = G.S.players[s.id]; slots.forEach(function (sl, j) { var d = Math.hypot(s.x - sl[1], s.y - sl[2]); pairs.push([d - 0.4 * G.ovrAt(p, sl[0]), i, j, d]); }); });
  pairs.sort(function (a, b) { return a[0] - b[0]; });
  var uS = {}, uP = {};
  pairs.forEach(function (pr) { if (uS[pr[2]] || uP[pr[1]]) return; uS[pr[2]] = uP[pr[1]] = 1; var s = out[pr[1]]; s.posA = slots[pr[2]][0]; s.dA = pr[3]; });
};
// cuánto le cuesta a un jugador cumplir las dos funciones (0 = nada; recorre dA puntos de cancha entre fases)
G.dualPen = function (p, dA) {
  if (!dA || dA < 12) return 0;
  var need = (dA - 12) / 30, can = (p.a.sta * 0.6 + p.a.wor * 0.4) / 20;
  return Math.max(0, need - can * 0.55) * 0.16 + need * 0.02;
};
G.avgA = function (p, ks) { var t = 0; for (var i = 0; i < ks.length; i++) t += p.a[ks[i]]; return t / ks.length; };
G.Match.prototype.units = function (side) {
  var d = 0, m = 0, a = 0, gk = 8, self = this, spd = 0, n = 0, wor = 0;
  G.dualSync(side);
  side.on.forEach(function (s) {
    var p = G.S.players[s.id], e = self.eff(s), c = G.insContrib(G.CONTRIB[s.pos], s.ins);
    if (s.posA && s.posA !== s.pos) { var cA = G.insContrib(G.CONTRIB[s.posA], s.ins); c = [c[0], (c[1] + cA[1]) / 2, cA[2]]; }
    if (s.role) c = G.roleContrib(c, s); // rol táctico del jugador
    if (s.pos === 'POR') { gk = (p.a.ref * 2 + p.a.han + p.a.one + p.a.aer + p.a.pos + p.a.cnt) / 7 * e; return; }
    var dS = G.avgA(p, ['tck', 'mar', 'pos', 'ant', 'cnt', 'hea', 'str']) * 0.85 + p.a.pac * 0.15;
    var mS = G.avgA(p, ['pas', 'vis', 'dec', 'fir', 'tec', 'tea', 'wor']) * 0.85 + p.a.sta * 0.15;
    var aS = G.avgA(p, ['fin', 'otb', 'dri', 'cmp', 'fir', 'tec']) * 0.8 + (p.a.pac + p.a.acc) / 2 * 0.2;
    d += dS * e * c[0]; m += mS * e * c[1]; a += aS * e * c[2];
    if (c[0] >= 0.6) { spd += p.a.pac; n++; }
    wor += (p.a.wor + p.a.sta) / 2;
  });
  var t = side.tac, ment = t.ment - 2, f = 0.88 + 0.12 * Math.min(100, side.fam) / 100;
  // liderazgo: el capitán en cancha (y hasta dos referentes más) sostienen al equipo
  var capS = null, refs = 0, tt = this.tot ? this.tot() : [0, 0], losing = tt[side.idx] < tt[1 - side.idx];
  side.on.forEach(function (s) { if (s.id === side.cap) capS = s; else if (G.S.players[s.id].a.ldr >= 15) refs++; });
  f *= (capS ? G.leadF(G.capLdr ? G.capLdr(side, capS) : G.S.players[capS.id].a.ldr, losing) : 0.995) * (1 + 0.004 * Math.min(2, refs));
  var D = d / G.NORM[0], M = m / G.NORM[1], A = a / G.NORM[2];
  // la mentalidad mueve poco la calidad de cada línea: su efecto principal está en cuántas llegadas hay (ver G.styleRate)
  A *= 1 + 0.03 * ment; D *= 1 - 0.03 * ment;
  M *= 1 + 0.05 * (t.press - 1) * (wor / Math.max(1, side.on.length) / 12);
  // marca personal: un mediocampista dedicado a seguir a la figura rival aporta menos al juego
  if (side.plan && side.plan.mark) { var mk = side.plan.mark, op = this.sides[1 - side.idx]; if (op.on.some(function (s) { return s.id === mk; })) M *= 0.97; }
  if (side.idx === 0 && !this.opt.neutral) { var cr = this.opt.crowd || 1; A *= 1.07 * cr; M *= 1.03; D *= 1.03 * cr; } // localía (y humor de la hinchada)
  // cancha en mal estado (Ascenso): complica el pase corto, sobre todo al visitante
  if (this.opt.pitch && this.opt.pitch < 0.8) { var bad = 0.8 - this.opt.pitch; M *= 1 - bad * (side.idx === 1 ? 0.1 : 0.03) - (t.pass === 0 ? bad * 0.12 : 0); }
  // preparación de la semana (sesiones de ataque, defensa y previa)
  var pr = side.prep; A *= pr.A * pr.P; D *= pr.D * pr.P; M *= pr.P;
  return { D: D * f, M: M * f, A: A * f, GK: gk, spd: n ? spd / n : 10 };
};

/* ---------- Estilos de juego: cada decisión tiene a quién le gana y contra quién sufre ----------
   - Mentalidad: más ofensiva = más llegadas propias, pero también deja más espacio (más llegadas del rival).
     Es sobre todo una decisión de riesgo: el inferior quiere un partido cerrado; el que va perdiendo, uno abierto.
   - Pase corto: más posesión y llegadas más limpias, pero ante presión alta pierde pelotas cerca de su arco.
   - Pase directo: menos posesión, salta la presión y castiga las líneas altas; se estrella contra un bloque bajo.
   - Presión alta: recupera arriba ante salidas cortas, pero cansa y deja espacios a la espalda.
   - Línea baja (bloque bajo): cierra los pases filtrados y las contras, pero sufre centros, remates de afuera y la posesión rival.
   - Contraataque: renuncia a la pelota y castiga a los rivales abiertos (mentalidad ofensiva, línea alta).
   - Amplitud: ancho contra una defensa estrecha llegan los centros; estrecho contra una defensa abierta, los pases por adentro. */
G.openness = function (t) { return 0.55 * (t.ment - 2) + 0.55 * (t.line - 1) + 0.2 * (t.width - 1) + 0.15 * (t.tempo - 1); };
G.possTilt = function (t, o) {
  var v = -0.032 * (t.pass - 1) - 0.02 * (t.tempo - 1) - (t.counter ? 0.035 : 0) - 0.015 * (1 - t.line);
  if (t.press === 2) v += o.pass === 2 ? 0 : o.pass === 0 ? 0.035 : 0.025; // la presión alta recupera la pelota arriba
  return v;
};
G.styleRate = function (t, o) {
  var r = (1 + 0.085 * (t.ment - 2)) * (1 + 0.08 * (o.ment - 2)) * (1 + 0.06 * (t.tempo - 1));
  // presión del rival: la baja da tiempo para pensar; la alta asfixia a quien sale jugando, pero un pase directo la saltea
  if (o.press === 0) r *= 1.05;
  if (o.press === 2) r *= t.pass === 2 ? 1.12 : t.pass === 1 ? 0.98 : 0.9;
  if (t.pass === 2) r *= o.line === 0 ? 0.86 : 1.07;
  if (t.pass === 0) r *= o.line === 0 ? 0.97 : 0.95;
  if (o.line === 0) r *= t.width === 2 ? 1.06 : 0.97; // bloque bajo: menos llegadas, salvo con centros desde los costados...
  if (t.line === 0) r *= 0.9; // ...y el que se mete atrás también llega menos
  if (t.width === 2) r *= o.width === 0 ? 1.1 : 1.04;
  if (t.width === 0) r *= o.width === 2 ? 1.06 : 0.97;
  if (o.width === 0 && t.width >= 1) r *= 1.08; // una defensa estrecha regala los costados
  if (t.counter) r *= 0.92;    // el que espera para contraatacar ataca con menos gente
  return r * 0.86;
};
G.transitions = function (t, o, ua, ud, extraOpen) {
  // t: táctica del que tiene la pelota; o: la del que defiende (ud: sus unidades, ua: las del que ataca)
  var risk = t.pass === 0 ? 1.8 : t.pass === 1 ? 1 : 0.35;
  var press = (o.press === 2 ? 0.032 : o.press === 1 ? 0.004 : 0) * risk * (1 - 0.15 * (t.tempo - 1));
  var open = Math.max(0.1, 1 + 0.9 * (G.openness(t) + (extraOpen || 0))); // los que suben o encaran dejan espacio atrás
  // la tenencia paciente (pase corto, ritmo lento) pierde pocas pelotas: deja poco para contragolpear
  var loss = (t.pass === 0 ? 0.65 : t.pass === 2 ? 1.2 : 1) * (1 + 0.15 * (t.tempo - 1));
  var counter = (o.counter ? 0.032 : 0.01) * open * loss * Math.pow(ud.spd / 12, 1.2);
  if (t.press === 2) counter *= t.ment >= 4 ? 1 : 0.8; // el que presiona arriba recupera rápido la pelota perdida (contrapresión)
  var behind = o.line === 2 ? 0.02 * (t.pass === 2 ? 2.4 : t.pass === 1 ? 1 : 0.5) * G.clamp((ua.spd - ud.spd + 3) / 5, 0.2, 2) : 0;
  return { press: press, counter: counter, behind: behind };
};

/* ---------- Indicaciones del DT durante el partido ----------
   Individuales: 'def' (no subas: defiende más, ataca menos), 'att' (sumate al ataque), 'dri' (encará: busca el uno contra uno).
   De equipo: atacar a un defensor rival en particular (si es flojo, se lo supera más fácil; si es bueno, cuesta más). */
G.INS = { '': 'Normal', def: 'No subas', att: 'Sumate al ataque', dri: 'Encará' };
G.INS_S = { '': 'Normal', def: 'Atrás', att: 'Arriba', dri: 'Encará' };
/* Las indicaciones mueven el aporte de un jugador entre líneas, no lo crean: lo que gana en una línea lo pierde
   (con creces) en otra. Un central al que le pedís "no subas" casi no cambia, porque ya no subía; un lateral o
   un volante sí: defiende más, pero el equipo pierde salida y llegada. */
G.insContrib = function (c, ins) {
  if (!ins) return c;
  if (ins === 'def') { var dm = c[1] * 0.3, da = c[2] * 0.6; return [c[0] + 0.5 * (dm + da), c[1] - dm, c[2] - da]; }
  if (ins === 'att') { var ad = c[0] * 0.25, am = c[1] * 0.12; return [c[0] - ad, c[1] - am, c[2] + 0.6 * (ad + am)]; }
  return [c[0] * 0.9, c[1] * 0.85, c[2] * 1.08];
};
// cuánto espacio deja atrás un jugador con indicación de subir (para el contragolpe rival)
G.insOpen = function (s) { var c = G.CONTRIB[s.pos]; return (s.ins === 'att' ? 0.02 + 0.15 * c[0] : s.ins === 'dri' ? 0.07 : 0) + (s.role ? G.roleOpen(s) : 0); };
G.defQ = function (p) { return (p.a.tck + p.a.mar + p.a.pos + p.a.pac) / 4; };
G.Match.prototype.tgtF = function (aS) {
  if (aS.tgt == null) return 1;
  var dS = this.sides[1 - aS.idx], t = null, ds = [];
  dS.on.forEach(function (s) { if (G.LINE[s.pos] === 'D') { ds.push(G.defQ(G.S.players[s.id])); if (s.id === aS.tgt) t = s; } });
  if (!t || ds.length < 2) return 1;
  var avg = ds.reduce(function (a, b) { return a + b; }, 0) / ds.length;
  var f = G.clamp(Math.pow(avg / Math.max(1, G.defQ(G.S.players[t.id])), 1.5), 0.82, 1.22);
  return dS.cover === aS.tgt ? 1 + (f - 1) * 0.4 : f; // si el rival le dio ayuda a ese defensor, rinde menos
};
/* cambio de esquema en pleno partido: cada jugador de campo va al puesto del nuevo dibujo que mejor le queda */
G.Match.prototype.changeForm = function (side, form) {
  var F = G.FORMS[form]; if (!F || form === side.tac.form) return;
  var gk = side.on.filter(function (s) { return s.pos === 'POR'; })[0], out = side.on.filter(function (s) { return s !== gk; });
  var slots = F.filter(function (sl) { return sl[0] !== 'POR'; }), pairs = [];
  out.forEach(function (s, i) { slots.forEach(function (sl, j) { pairs.push([G.ovrAt(G.S.players[s.id], sl[0]), i, j]); }); });
  pairs.sort(function (a, b) { return b[0] - a[0]; });
  var uS = {}, uP = {};
  pairs.forEach(function (pr) { if (uS[pr[2]] || uP[pr[1]]) return; uS[pr[2]] = uP[pr[1]] = 1; var s = out[pr[1]], sl = slots[pr[2]]; s.pos = sl[0]; s.x = sl[1]; s.y = sl[2]; });
  side.tac.form = form; side.fam = G.famOf(side.club, side.tac);
  this.log(this.min, side.idx, 'info', G.esc(side.club.n) + ' cambia el dibujo: pasa a jugar con ' + G.esc(form) + (side.fam < 50 ? ' (un esquema que el equipo trabajó poco)' : '') + '.');
};
// cambio del dibujo con pelota en pleno partido ('' = un solo dibujo)
G.Match.prototype.changeOff = function (side, form) {
  side.tac.formOff = form && form !== side.tac.form ? form : null;
  side.fam = G.famOf(side.club, side.tac);
  this.log(this.min, side.idx, 'info', G.hasDual(side.tac) ? G.esc(side.club.n) + ' ataca con ' + G.esc(side.tac.formOff) + ' y defiende con ' + G.esc(side.tac.form) + '.' : G.esc(side.club.n) + ' vuelve a un solo dibujo: ' + G.esc(side.tac.form) + '.');
};
G.Match.prototype.swapPos = function (side, a, b) {
  var t = [a.pos, a.x, a.y]; a.pos = b.pos; a.x = b.x; a.y = b.y; b.pos = t[0]; b.x = t[1]; b.y = t[2];
  this.log(this.min, side.idx, 'info', 'Enroque en ' + G.esc(side.club.n) + ': ' + this.nm(a) + ' pasa a ' + a.pos + ' y ' + this.nm(b) + ' a ' + b.pos + '.');
};

G.Match.prototype.player = function (s) { return G.S.players[s.id]; };
G.Match.prototype.nm = function (s) { return '<b>' + G.esc(G.pname(G.S.players[s.id])) + '</b>'; };
G.Match.prototype.outfield = function (side) { return side.on.filter(function (s) { return s.pos !== 'POR'; }); };
G.Match.prototype.gkOf = function (side) { for (var i = 0; i < side.on.length; i++) if (side.on[i].pos === 'POR') return side.on[i]; return side.on[0]; };

G.Match.prototype.step = function () {
  if (this.done) return;
  this.min++;
  var m = this.min, H = this.sides[0], A = this.sides[1];
  var u = [this.units(H), this.units(A)];
  // posesión
  var ph = Math.pow(u[0].M, 1.5), pa = Math.pow(u[1].M, 1.5);
  var sh = ph / (ph + pa);
  sh += G.possTilt(H.tac, A.tac) - G.possTilt(A.tac, H.tac);
  sh = G.clamp(sh, 0.25, 0.75);
  var at = G.rand() < sh ? 0 : 1, df = 1 - at;
  this.st[at].pos++;
  this.ball = at === 0 ? G.ri(45, 75) : G.ri(25, 55);
  this.flow = (this.flow || 0) * 0.85 + (at === 0 ? 1 : -1) * 0.15;
  var aS = this.sides[at], dS = this.sides[df], ua = u[at], ud = u[df];
  var t = aS.tac;
  // quien tiene menos la pelota la usa más vertical: cada posesión vale algo más (y la del dominador algo menos)
  var shA = at === 0 ? sh : 1 - sh;
  var rate = 0.245 * G.styleRate(t, dS.tac) * Math.pow(0.5 / shA, 0.35);
  var ratio = ua.A / Math.max(1, ud.D);
  var pc = rate * Math.pow(ratio, 1.15);
  var xOpen = 0; aS.on.forEach(function (s) { xOpen += G.insOpen(s); });
  var counterChance = false, rv = G.rand(), tr = G.transitions(t, dS.tac, ua, ud, xOpen);
  // el que te estudió entrenó la respuesta: sale mejor de tu presión, no se abre a tus contras y busca la espalda de tu línea alta
  if (aS.tac.anti) { if (aS.tac.anti.press) tr.press *= 0.7; if (aS.tac.anti.counter) tr.counter *= 0.75; if (aS.tac.anti.line) tr.behind *= 1.3; }
  // plan contra las debilidades del rival (informe previo)
  if (dS.ex && dS.ex.dm) tr.press += 0.018 * (t.pass === 0 ? 1.5 : 1);
  if (aS.ex) { if (aS.ex.early && m < 20) tr.press *= 0.3; if (aS.ex.slowcb) tr.behind += 0.022 * G.clamp((ua.spd - ud.spd + 3) / 5, 0.4, 2); if (aS.ex.late && m >= 60) pc *= 1.15; }
  // otros módulos (ejercicios de la semana, clima...) ajustan transiciones y llegadas
  if (G.TR_MODS.length) { var mo = { pc: pc }; for (var ti = 0; ti < G.TR_MODS.length; ti++) G.TR_MODS[ti](this, aS, dS, tr, mo); pc = mo.pc; }
  if (rv < tr.press) {
    // presión alta: el que defiende roba arriba ante una salida corta y ataca con el arco cerca
    at = df; df = 1 - at; aS = this.sides[at]; dS = this.sides[df]; ua = u[at]; ud = u[df]; counterChance = 'press'; pc = 1;
  } else if (rv < tr.press + tr.counter) {
    // contragolpe: castiga a un rival abierto (mentalidad y línea altas), más si el que contraataca es veloz
    at = df; df = 1 - at; aS = this.sides[at]; dS = this.sides[df]; ua = u[at]; ud = u[df]; counterChance = true; pc = 1;
  } else if (rv < tr.press + tr.counter + tr.behind) {
    // pelota a la espalda de una línea alta (sobre todo con pase directo y delanteros rápidos)
    pc = 1; counterChance = true;
  }
  this.lastAt = at; // quién tiene la pelota este minuto (la usa la cancha animada)
  if (G.rand() < pc) this.chance(at, ua, ud, counterChance);
  // faltas
  var foulRate = 0.12 * (1 + 0.3 * (dS.tac.press - 1)) * (this.opt.derby ? 1.25 : 1); // en un clásico se pega más
  if (G.rand() < foulRate) this.foul(df, at);
  // penal
  if (G.rand() < 0.0021 * Math.pow(ratio, 0.8)) this.penalty(at, 'Penal para ' + G.esc(aS.club.n) + '. ');
  // físico y lesiones
  this.fatigue(H); this.fatigue(A);
  this.plannedSubs(H); this.plannedSubs(A);
  // IA: cambios y ajustes
  if (m >= 46 && m % 3 === 0) { this.aiSubs(H); this.aiSubs(A); }
  if (this.opt.live && G.atLiveTip && m % 4 === 0) { G.atLiveTip(this, H); G.atLiveTip(this, A); } // el asistente sugiere un cambio
  this.aiAdjust(H, 0); this.aiAdjust(A, 1);
  if (m === 45) { this.half = true; this.log(45, -1, 'ht', 'Final del primer tiempo: ' + G.esc(H.club.n) + ' ' + this.score[0] + '-' + this.score[1] + ' ' + G.esc(A.club.n) + '.'); }
  if (m >= this.maxMin) this.endCheck();
};
/* marcador global (suma la ida en series de ida y vuelta) */
G.Match.prototype.tot = function () { var g = this.opt.agg || [0, 0]; return [this.score[0] + g[0], this.score[1] + g[1]]; };
G.Match.prototype.endCheck = function () {
  var t = this.tot();
  if (this.opt.ko && !this.opt.noET && t[0] === t[1] && this.maxMin === 90) {
    this.maxMin = 120; this.log(90, -1, 'et', (this.opt.agg ? 'Igualdad en el global (' + t[0] + '-' + t[1] + ')' : 'Empate al cabo de los 90') + ': se juega el alargue.'); return;
  }
  if (this.opt.ko && t[0] === t[1]) { if (this.opt.noET) this.log(90, -1, 'et', (this.opt.agg ? 'Igualdad en el global (' + t[0] + '-' + t[1] + ')' : 'Empate al cabo de los 90') + ': se define por penales, sin alargue.'); this.penalties(); }
  this.finish();
};

G.Match.prototype.pickShooter = function (side, type) {
  return G.wpick(this.outfield(side).filter(function (s) { return !s.rc; }), function (s) {
    var p = G.S.players[s.id], w = G.SHOOT_W[s.pos] * (s.ins === 'dri' ? 1.6 : s.ins === 'att' ? 1.3 : s.ins === 'def' ? 0.5 : 1);
    if (type === 'cross' || type === 'corner') w = w * 0.6 + (s.pos === 'DFC' ? 0.9 : 0) + (p.a.hea + p.a.jmp) / 20;
    var sk = type === 'long' ? p.a.lon : type === 'cross' || type === 'corner' ? p.a.hea : (p.a.fin + p.a.otb) / 2;
    return w * Math.pow(sk / 10, 2) * (s.role ? G.roleShootW(s, type) : 1);
  });
};
G.Match.prototype.pickCreator = function (side, shooter, type) {
  var c = this.outfield(side).filter(function (s) { return s !== shooter && !s.rc; });
  return G.wpick(c, function (s) {
    var p = G.S.players[s.id], k = type === 'cross' ? p.a.cro * (s.pos === 'MD' || s.pos === 'MI' || s.pos === 'LD' || s.pos === 'LI' || s.pos === 'ED' || s.pos === 'EI' ? 2 : 0.5) : (p.a.pas + p.a.vis) / 2 * (s.pos === 'MCO' || s.pos === 'MC' ? 1.8 : 1);
    return Math.pow(k / 10, 2) * (s.role ? G.roleCreateW(s, type) : 1);
  });
};

G.Match.prototype.chance = function (at, ua, ud, counter) {
  var aS = this.sides[at], dS = this.sides[1 - at], t = aS.tac, m = this.min;
  var type;
  if (counter === 'press') type = 'press';
  else if (counter) type = 'counter';
  else type = G.wpick(['through', 'cross', 'long', 'dribble'], function (k) {
    var zw = !aS.plan || !aS.plan.zone || aS.plan.zone === 'auto' ? 1 : aS.plan.zone === 'bandas' ? (k === 'cross' ? 1.3 : k === 'dribble' ? 1.2 : k === 'through' ? 0.85 : 1) : (k === 'through' ? 1.15 : k === 'cross' ? 0.8 : 1);
    var dt = dS.tac, dri = aS.on.some(function (s) { return s.ins === 'dri'; }) ? 1.35 : 1;
    // contra un bloque bajo (línea baja) hay poco espacio por adentro: rinden más los centros y los remates de afuera
    var lowB = dt.line === 0 ? 1 : 0, narrow = dt.width === 0 ? 1 : 0;
    return zw * (k === 'through' ? 1.2 * (1 + 0.3 * (1 - t.width)) * (1 + 0.2 * (1 - t.pass)) * (1 - 0.3 * lowB) * (1 - 0.2 * narrow) : k === 'cross' ? 1.1 * (1 + 0.45 * (t.width - 1)) * (1 + 0.2 * (t.pass - 1)) * (1 + 0.25 * lowB) * (1 + 0.25 * narrow) : k === 'long' ? 0.75 * (1 + 0.4 * lowB) : 0.8 * dri);
  });
  var shooter = this.pickShooter(aS, type), sp = G.S.players[shooter.id];
  var creator = type === 'dribble' || type === 'long' ? null : this.pickCreator(aS, shooter, type);
  // intento de corte defensivo
  var blockP = G.clamp(0.36 * Math.pow(ud.D / Math.max(1, ua.A), 1.2), 0.12, 0.6);
  // bloque bajo: cierra los pases filtrados y las gambetas; una defensa estrecha también, pero deja los costados
  var dtc = dS.tac;
  if (type === 'through' || type === 'dribble') blockP *= 1 + 0.18 * (dtc.line === 0) + 0.1 * (dtc.width === 0) - 0.04 * (dtc.width === 2);
  if (type === 'cross') blockP *= 1 - 0.1 * (dtc.width === 0) + 0.08 * (dtc.width === 2);
  if (type === 'counter' || type === 'press') blockP *= 0.75;
  if (creator) blockP *= 1.1 - G.S.players[creator.id].a.pas / 40;
  if (aS.zoneF && type !== 'long') blockP /= aS.zoneF;
  var tf = this.tgtF(aS); if (tf !== 1 && type !== 'long' && type !== 'corner') blockP /= tf;
  if (G.rand() < blockP) {
    var defs = dS.on.filter(function (s) { return s.pos !== 'POR' && !s.rc; });
    var dfd = G.wpick(defs, function (s) { var p = G.S.players[s.id]; return G.CONTRIB[s.pos][0] * (p.a.tck + p.a.ant + p.a.pos) / 30; });
    dfd.tk++; dfd.rt += 0.12;
    if (this.opt.live && G.rand() < 0.5) this.log(m, 1 - at, 'def', G.pick(['Gran cierre de ', 'Corta a tiempo ', 'Anticipa ', 'Barre con justeza ']) + this.nm(dfd) + ' y desactiva el ataque de ' + G.esc(aS.club.n) + '.');
    if (G.rand() < 0.22) this.corner(at, ua, ud);
    return;
  }
  if (creator) creator.kp++;
  var base = { through: 0.13, cross: 0.065, long: 0.025, dribble: 0.08, counter: 0.18, press: 0.15 }[type];
  var skill = type === 'long' ? sp.a.lon : type === 'cross' ? (sp.a.hea * 0.6 + sp.a.jmp * 0.4) : type === 'dribble' ? (sp.a.dri + sp.a.fin) / 2 : (sp.a.fin * 0.6 + sp.a.cmp * 0.4);
  var cq = creator ? (type === 'cross' ? G.S.players[creator.id].a.cro : (G.S.players[creator.id].a.pas + G.S.players[creator.id].a.vis) / 2) : 11;
  var xg = base * Math.pow(skill / 11, 1.1) * Math.pow(cq / 11, 0.4) * Math.pow(ua.A / Math.max(1, ud.D), 0.3) * this.eff(shooter) * 0.92;
  // zona de ataque elegida: el equipo carga el área en los centros por afuera, y las jugadas por la zona floja del rival salen más limpias
  var zn = aS.plan && aS.plan.zone, inZone = zn === 'bandas' ? type === 'cross' || type === 'dribble' : zn === 'centro' ? type === 'through' : false;
  if (zn === 'bandas' && type === 'cross') xg *= 1.3;
  if (type === 'cross' && t.width === 2) xg *= dS.tac.line === 0 || dS.tac.width === 0 ? 1.25 : 1.1; // mucha gente llegando al área
  if (inZone && aS.zoneF) xg *= Math.pow(aS.zoneF, 0.7);
  if (dS.tac.anti && dS.tac.anti[type]) xg *= 0.88; // el rival preparó el partido contra esa jugada tuya
  if (aS.ex) { if (aS.ex.air && type === 'cross') xg *= 1.3; if (aS.ex.gk && type === 'long') xg *= 1.45; if (aS.ex.slowcb && type === 'through') xg *= 1.15; }
  if (dS.ex && dS.ex.flank && (type === 'cross' || type === 'dribble')) xg *= 0.78;
  if (type === 'cross' && aS.tac.anti && aS.tac.anti.block) xg *= 1.12; // y carga el área contra tu bloque bajo
  xg = G.clamp(xg, 0.01, 0.8);
  this.shot(at, shooter, creator, xg, type);
};
G.TR_MODS = []; G.XG_MODS = [];
G.Match.prototype.shot = function (at, shooter, creator, xg, type) {
  var aS = this.sides[at], dS = this.sides[1 - at], m = this.min, sp = G.S.players[shooter.id];
  for (var xi = 0; xi < G.XG_MODS.length; xi++) xg = G.XG_MODS[xi](this, aS, dS, type, xg);
  var gk = this.gkOf(dS), gp = G.S.players[gk.id];
  var gkv = (gp.a.ref * 2 + gp.a.han + gp.a.one + gp.a.aer) / 5 * this.eff(gk);
  if (gk.pos !== 'POR') gkv = 3; else if (G.gkPosF) gkv *= G.gkPosF(dS.club); // ubicación trabajada con el entrenador de arqueros
  this.st[at].sh++; this.st[at].xg += xg; shooter.sh++;
  // de qué tipo de jugada salió cada remate y cada gol (para el análisis del partido)
  this.ty = this.ty || [{}, {}]; var ty = this.ty[at][type] = this.ty[at][type] || { sh: 0, g: 0, xg: 0 }; ty.sh++; ty.xg += xg;
  var pGoal = G.clamp(xg * Math.pow(11.5 / Math.max(2, gkv), 0.75), 0.005, 0.92);
  var pOn = G.clamp(0.12 + sp.a.fin / 20 * 0.25 + sp.a.cmp / 20 * 0.1 + xg * 0.4, pGoal + 0.05, 0.92);
  var r = G.rand(), N = this.nm(shooter), C = creator ? this.nm(creator) : '';
  var intro = {
    through: (C ? C + ' filtra un pase entre líneas para ' + N + '... ' : N + ' queda de cara al arco... '),
    cross: (C ? C + ' tira el centro y ' + N + ' cabecea... ' : N + ' cabecea en el área... '),
    long: N + ' prueba desde afuera del área... ',
    dribble: N + ' encara, se saca de encima a su marcador y remata... ',
    press: 'Presión arriba de ' + G.esc(aS.club.n) + ': roban en la salida' + (C ? ' y ' + C + ' la deja para ' + N : ' y ' + N + ' queda mano a mano') + '... ',
    counter: 'Contragolpe letal de ' + G.esc(aS.club.n) + (C ? ', ' + C + ' habilita a ' + N : ', ' + N + ' se va solo') + '... ',
    corner: N + ' se eleva en el córner... ', fk: N + ' le pega al tiro libre... ', pen: N + ' frente a la pelota... '
  }[type] || N + ' remata... ';
  if (r < pGoal) {
    ty.g++;
    this.goal(at, shooter, creator, intro);
  } else if (r < pOn) {
    this.st[at].sot++; gk.sv++; gk.rt += 0.14 + xg * 0.5;
    if (this.opt.live) this.log(m, at, 'save', intro + G.pick(['¡Atajadón de ', 'Responde bien ', 'Se queda con la pelota ', 'Manotazo de ']) + this.nm(gk) + '!');
    if (G.rand() < 0.3) this.corner(at);
  } else {
    if (this.opt.live) this.log(m, at, 'miss', intro + G.pick(['se va desviado.', 'por encima del travesaño.', 'pega en el palo y sale.', 'bloquea un defensor.', 'se va cerca del palo.']));
    if (G.rand() < 0.2) this.corner(at);
  }
};
G.Match.prototype.goal = function (at, shooter, creator, intro) {
  var aS = this.sides[at], dS = this.sides[1 - at], m = this.min;
  this.score[at]++; this.st[at].sot++;
  shooter.g++; shooter.rt += 1.0;
  if (creator) { creator.as++; creator.rt += 0.55; }
  var gk = this.gkOf(dS); gk.rt -= 0.3;
  dS.on.forEach(function (s) { if (G.LINE[s.pos] === 'D') s.rt -= 0.12; });
  aS.on.forEach(function (s) { s.rt += 0.05; });
  this.log(m, at, 'goal', intro + '<span class="gl">¡GOOOL de ' + G.esc(aS.club.n) + '!</span> ' + this.score[0] + '-' + this.score[1], shooter.id);
  this.ev[this.ev.length - 1].as = creator ? creator.id : null;
};
G.Match.prototype.corner = function (at) {
  this.st[at].cor++;
  if (G.rand() < 0.28) {
    var aS = this.sides[at], sh = this.pickShooter(aS, 'corner'), p = G.S.players[sh.id];
    var xg = G.clamp(0.075 * Math.pow((p.a.hea + p.a.jmp) / 22, 1.3), 0.02, 0.3);
    var taker = this.pickCreator(aS, sh, 'cross');
    this.shot(at, sh, taker, xg, 'corner');
  }
};
G.Match.prototype.foul = function (df, at) {
  var dS = this.sides[df], aS = this.sides[at], m = this.min;
  var cands = dS.on.filter(function (s) { return s.pos !== 'POR' && !s.rc; });
  if (!cands.length) return;
  var f = G.wpick(cands, function (s) { var p = G.S.players[s.id]; return (p.a.agg + 5) * (0.5 + G.CONTRIB[s.pos][0]); });
  var fp = G.S.players[f.id];
  this.st[df].fl++;
  var yp = 0.27 * (fp.a.agg + 6) / 16 * (1.3 - fp.a.dec / 40);
  if (G.rand() < 0.0045 * fp.a.agg / 10) { this.sendOff(dS, f, 'Roja directa para ' + this.nm(f) + ' por una entrada temeraria.'); }
  else if (G.rand() < yp) {
    f.yc++; this.st[df].yc++; f.rt -= 0.3;
    if (f.yc >= 2) this.sendOff(dS, f, 'Segunda amarilla para ' + this.nm(f) + ': ¡expulsado!');
    else this.log(m, df, 'yc', 'Amarilla para ' + this.nm(f) + ' por una falta sobre un rival.', f.id);
  } else if (this.opt.live && G.rand() < 0.25) this.log(m, df, 'foul', 'Falta de ' + this.nm(f) + '. El árbitro corta el juego.');
  // tiro libre peligroso
  if (G.rand() < 0.11) {
    var tk = aS.on.filter(function (s) { return s.id === aS.fkt && !s.rc; })[0] || G.wpick(this.outfield(aS), function (s) { return Math.pow(G.S.players[s.id].a.fk, 2); });
    var tp = G.S.players[tk.id];
    var xg = G.clamp(0.055 * Math.pow(tp.a.fk / 12, 1.6), 0.01, 0.2);
    if (G.rand() < 0.55) this.shot(at, tk, null, xg, 'fk');
    else { var h = this.pickShooter(aS, 'cross'); this.shot(at, h, tk, G.clamp(0.07 * tp.a.fk / 12, 0.02, 0.2), 'cross'); }
  }
};
G.Match.prototype.sendOff = function (side, s, txt) {
  s.rc = 1; s.rt -= 1.5; this.st[side.idx].rc++;
  this.log(this.min, side.idx, 'rc', txt, s.id);
  side.on = side.on.filter(function (x) { return x !== s; });
  s.off = this.min; side.gone.push(s);
  if (s.pos === 'POR') { // un jugador de campo va al arco si no hay cambios
    var b = side.on.filter(function (x) { return x.pos !== 'POR'; });
    if (side.subs < 5 && side.bench.length) {
      var gkB = side.bench.filter(function (id) { return G.S.players[id].pos === 'POR'; })[0];
      var out = b.sort(function (x, y) { return G.CONTRIB[y.pos][2] - G.CONTRIB[x.pos][2]; })[0];
      if (gkB && out) { this.sub(side, out, gkB, 'POR'); return; }
    }
    if (b.length) b[0].pos = 'POR';
  }
};
G.Match.prototype.penalty = function (at, pre) {
  var aS = this.sides[at];
  var tk = aS.on.filter(function (s) { return s.id === aS.pk && !s.rc; })[0] || G.wpick(this.outfield(aS), function (s) { var p = G.S.players[s.id]; return Math.pow(p.a.fin + p.a.cmp, 2); });
  var p = G.S.players[tk.id];
  this.log(this.min, at, 'pen', pre + this.nm(tk) + ' toma la pelota.');
  this.shot(at, tk, null, G.clamp(0.7 + (p.a.fin + p.a.cmp - 24) / 100, 0.6, 0.88), 'pen');
};
G.Match.prototype.fatigue = function (side) {
  var t = side.tac, self = this;
  var mult = (1 + 0.22 * (t.press - 1)) * (1 + 0.12 * (t.tempo - 1));
  if (side.medF == null) side.medF = 1.3 - (G.sv(side.club, 'MD', 'prev') + G.sv(side.club, 'MD', 'fis')) / 70;
  side.on.slice().forEach(function (s) {
    var p = G.S.players[s.id];
    var d = (s.pos === 'POR' ? 0.08 : 0.34) * (1.45 - p.a.sta / 20 * 0.8) * mult * (self.min > 90 ? 1.2 : 1) * (s.ins === 'att' || s.ins === 'dri' ? 1.1 : 1) * (s.role ? G.roleFat(s) : 1) * (side.fatW || 1) * (1 + Math.max(0, (s.dA || 0) - 10) / 90);
    s.cond = Math.max(20, s.cond - d);
    var ip = 0.00011 * (p.hid.inj / 9) * (s.cond < 60 ? 2.2 : 1) * (1 + 0.3 * (t.press - 1)) * side.medF * G.relapseF(p) * (side.injW || 1);
    if (!s.inj && G.rand() < ip) {
      s.inj = true;
      self.log(self.min, side.idx, 'inj', self.nm(s) + ' se toma la pierna y pide asistencia médica. No puede seguir.', s.id);
      if (side.user && self.opt.live) self.needSub = { side: side.idx, slot: s };
      else self.autoReplace(side, s);
    }
  });
};
// recaída: un jugador que volvió de una lesión hace menos de 3 semanas tiene más riesgo
G.relapseF = function (p) { return p.retDay != null && G.S.day - p.retDay < 21 ? 1.8 : 1; };
// cambios planificados por el DT ("sale al minuto X")
G.Match.prototype.plannedSubs = function (side) {
  var pl = side.plan; if (!pl || !pl.limits) return;
  var m = this.min, self = this;
  side.on.slice().forEach(function (s) {
    var lim = pl.limits[s.id];
    if (!lim || m < lim || s.sub || side.subs >= 5 || !side.bench.length) return;
    var b = self.bestBench(side, s.pos);
    if (b != null && self.sub(side, s, b, s.pos)) { delete pl.limits[s.id]; self.ev[self.ev.length - 1].x += ' (cambio planificado)'; }
  });
};
G.Match.prototype.autoReplace = function (side, s) {
  if (side.subs >= 5 || !side.bench.length) { // se queda con uno menos
    side.on = side.on.filter(function (x) { return x !== s; }); s.off = this.min; side.gone.push(s); return;
  }
  var best = this.bestBench(side, s.pos);
  this.sub(side, s, best, s.pos);
};
G.Match.prototype.bestBench = function (side, pos) {
  var b = side.bench.slice().sort(function (x, y) { return G.ovrAt(G.S.players[y], pos) - G.ovrAt(G.S.players[x], pos); });
  return b[0];
};
G.Match.prototype.sub = function (side, outSlot, inId, pos) {
  if (side.subs >= 5) return false;
  var i = side.on.indexOf(outSlot);
  if (i < 0) return false;
  var ns = this.mkSlot(inId, pos || outSlot.pos, outSlot.x, outSlot.y);
  ns.on = this.min; ns.sub = true;
  if (side.talk && side.talk[inId] != null) ns.tf = G.talkF(side.talk[inId]); // el que entra también escuchó la charla
  side.on[i] = ns; outSlot.off = this.min; side.gone.push(outSlot);
  side.bench = side.bench.filter(function (x) { return x !== inId; });
  side.subs++;
  this.log(this.min, side.idx, 'sub', 'Cambio en ' + G.esc(side.club.n) + ': entra ' + this.nm(ns) + ' por ' + this.nm(outSlot) + '.');
  if (this.needSub && this.needSub.slot === outSlot) this.needSub = null;
  return true;
};
G.Match.prototype.aiSubs = function (side) {
  if (side.user && this.opt.live && !side.autoSubs) return;
  if (side.subs >= 5 || !side.bench.length) return;
  var m = this.min, self = this;
  var cand = side.on.filter(function (s) { return s.pos !== 'POR' && (s.cond < 66 || (m >= 60 && s.rt < 5.9) || (m >= 70 && s.cond < 74) || s.inj || (s.yc && m >= 60 && G.rand() < 0.3)); })
    .sort(function (a, b) { return a.cond + a.rt * 5 - (b.cond + b.rt * 5); });
  if (cand.length && (m >= 58 || cand[0].inj) && G.rand() < 0.6) {
    var s = cand[0], inId = this.bestBench(side, s.pos);
    if (inId != null) this.sub(side, s, inId, s.pos);
  }
};
/* El DT rival lee el partido: si tu planteo lo está castigando, corrige (mejor cuanto mejor lee el juego su cuerpo técnico) */
G.Match.prototype.aiRead = function (side, idx) {
  var m = this.min, t = side.tac, o = this.sides[1 - idx].tac, ch = [];
  var jud = G.sv(side.club, 'AT', 'jud'), self = this;
  if (G.rand() > 0.25 + jud / 26) return;
  if (o.press === 2 && t.pass === 0) { t.pass = 2; ch.push('pase directo para saltar la presión'); }
  else if (o.line === 2 && t.pass < 2 && side.on.length && this.units(side).spd >= this.units(this.sides[1 - idx]).spd) { t.pass = 2; ch.push('pelotazos a la espalda de la defensa'); }
  if (o.counter && G.openness(t) > 0.5) { t.line = Math.max(0, t.line - 1); if (t.ment > 2) t.ment--; ch.push('se ordena para no regalar contras'); }
  if (o.line === 0 && t.pass === 2) { t.pass = 0; t.width = 2; ch.push('toque corto y juego por los costados ante el bloque bajo'); }
  else if (o.line === 0 && t.width < 2) { t.width = 2; ch.push('abre la cancha para buscar centros'); }
  if (o.width === 0 && t.width < 2 && ch.length < 2) { t.width = 2; ch.push('ensancha el ataque'); }
  var os = this.sides[1 - idx];
  if (os.tgt != null && side.cover !== os.tgt && this.tgtF(os) > 1.04) { side.cover = os.tgt; ch.push('le da ayuda a ' + G.esc(G.pname(G.S.players[os.tgt])) + ', el sector que le están atacando'); }
  if (ch.length) {
    side.baseMent = t.ment;
    this.log(m, idx, 'info', 'Ajuste táctico en ' + G.esc(side.club.n) + ': ' + ch.join(' y ') + '.');
    self.tacMsg = { m: m, s: idx };
  }
};
G.Match.prototype.aiAdjust = function (side, idx) {
  if (side.user) return;
  var tt = this.tot(), diff = tt[idx] - tt[1 - idx], m = this.min;
  if (m === 30 || m === 55 || m === 72) this.aiRead(side, idx);
  if (!side.baseMent && side.baseMent !== 0) side.baseMent = side.tac.ment;
  if (m >= 65 && diff < 0) side.tac.ment = Math.min(4, side.baseMent + (m >= 80 ? 2 : 1));
  else if (m >= 75 && diff > 0) side.tac.ment = Math.max(0, side.baseMent - 1);
  else side.tac.ment = side.baseMent;
};
G.Match.prototype.penalties = function () {
  var k = [0, 0], self = this, order = [[], []];
  this.log(120, -1, 'pens', 'Se define por penales.');
  [0, 1].forEach(function (i) {
    order[i] = self.sides[i].on.filter(function (s) { return true; }).sort(function (a, b) {
      var pa = G.S.players[a.id], pb = G.S.players[b.id]; return (pb.a.fin + pb.a.cmp) - (pa.a.fin + pa.a.cmp);
    });
  });
  for (var r = 0; r < 30; r++) {
    for (var i = 0; i < 2; i++) {
      var s = order[i][r % order[i].length], p = G.S.players[s.id];
      var g = self.gkOf(self.sides[1 - i]), gp = G.S.players[g.id];
      var pr = G.clamp(0.74 + (p.a.fin + p.a.cmp - 24) / 90 - (gp.a.ref + gp.a.one - 24) / 120, 0.5, 0.92);
      var ok = G.rand() < pr; if (ok) k[i]++;
      self.log(120, i, ok ? 'pgoal' : 'pmiss', self.nm(s) + (ok ? ' convierte.' : ' falla su penal.'));
    }
    if (r >= 4 && k[0] !== k[1]) break;
    if (r < 4) { var left = 4 - r; if (k[0] > k[1] + left || k[1] > k[0] + left) break; }
  }
  this.pen = k;
  this.log(120, -1, 'pens', 'Penales: ' + G.esc(this.sides[0].club.n) + ' ' + k[0] + '-' + k[1] + ' ' + G.esc(this.sides[1].club.n) + '.');
};
G.Match.prototype.finish = function () {
  this.done = true;
  var sc = this.score, self = this;
  var tt = this.tot(), byPen = this.pen ? (this.pen[0] > this.pen[1] ? 0 : 1) : -1;
  this.tieWinner = byPen >= 0 ? byPen : tt[0] > tt[1] ? 0 : tt[1] > tt[0] ? 1 : -1;
  var win = this.opt.agg ? (sc[0] > sc[1] ? 0 : sc[1] > sc[0] ? 1 : -1) : (byPen >= 0 ? byPen : sc[0] > sc[1] ? 0 : sc[1] > sc[0] ? 1 : -1);
  this.winner = win;
  [0, 1].forEach(function (i) {
    var side = self.sides[i], all = side.on.concat(side.gone);
    all.forEach(function (s) {
      if (s.off == null) s.off = self.min;
      if (i === win) s.rt += 0.3; else if (win === 1 - i) s.rt -= 0.2;
      if (sc[1 - i] === 0 && (G.LINE[s.pos] === 'D' || s.pos === 'POR') && s.off - s.on >= 60) { s.rt += s.pos === 'POR' ? 0.5 : 0.3; s.cs = 1; }
      s.rt += (s.cond - 70) / 200 + s.kp * 0.12 + s.sh * 0.03;
      if (s.off - s.on < 20) s.rt = 6 + (s.rt - 6) * 0.6;
      s.rt = Math.round(G.clamp(s.rt + G.gauss() * 0.2, 3, 10) * 10) / 10;
    });
  });
  var best = null;
  [0, 1].forEach(function (i) { self.sides[i].on.concat(self.sides[i].gone).forEach(function (s) { if (!best || s.rt > best.rt) best = s; }); });
  this.mom = best;
  var tot = this.st[0].pos + this.st[1].pos, p0 = tot ? Math.round(this.st[0].pos / tot * 100) : 50;
  this.poss = [p0, 100 - p0];
  this.log(this.min, -1, 'ft', 'Final del partido: ' + G.esc(this.sides[0].club.n) + ' ' + sc[0] + '-' + sc[1] + ' ' + G.esc(this.sides[1].club.n) + (this.opt.agg ? ' (global ' + tt[0] + '-' + tt[1] + ')' : '') + (this.pen ? ' (penales ' + this.pen[0] + '-' + this.pen[1] + ')' : '') + '. Figura: ' + this.nm(best) + ' (' + best.rt.toFixed(1) + ').');
};
G.Match.prototype.runAll = function () { while (!this.done) this.step(); return this; };
