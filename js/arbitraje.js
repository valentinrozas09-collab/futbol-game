/* Arbitraje y disciplina.
   - Cada partido tiene un árbitro con perfil propio: rigor (protestas y amonestaciones), margen de error y algo de
     tendencia a favorecer al local. Se ve en el informe previo.
   - En el partido: goles anulados (posición adelantada, falta previa) que a veces son errores, penales dudosos cobrados
     o no cobrados, entradas fuertes que lesionan a un rival y amarillas por protestar.
   - Después: el tribunal de disciplina agrega fechas por las entradas que lesionaron a un rival; si hubo fallos
     polémicos en contra, el DT decide si protesta en público (la hinchada lo banca, pero puede venir multa y
     suspensión: sin charla de entretiempo), presenta un reclamo formal o no dice nada. */

G.refsInit = function () {
  var S = G.S; if (S.refs) return S.refs;
  // árbitros ficticios, con nombres generados como los de los jugadores
  var pool = G.NAMES[G.NATS.ARG.pool], out = [];
  for (var i = 0; i < 14; i++) out.push({ id: i, n: G.pick(pool.f) + ' ' + G.pick(pool.l), stric: G.rf(0.6, 1.5), err: G.rf(0.15, 0.55), home: G.rf(0, 0.25), cards: 0, games: 0 });
  S.refs = out;
  return S.refs;
};
G.refFor = function (fx) { var R = G.refsInit(); return R[(fx.id * 7 + fx.day * 3 + (fx.h || 0)) % R.length]; };
G.refDesc = function (r) {
  return (r.stric >= 1.25 ? 'muy riguroso' : r.stric <= 0.8 ? 'permisivo, deja jugar' : 'de rigor normal') + (r.err >= 0.42 ? ', con fama de cometer errores' : r.err <= 0.22 ? ', de los más precisos' : '') + (r.home >= 0.18 ? ', suele favorecer al local' : '');
};

(function () {
  var mm = G.makeMatch;
  G.makeMatch = function (fx) {
    var mt = mm.apply(this, arguments);
    mt.ref = G.refFor(fx); mt.contro = [];
    if (G.S.mgrBan && (fx.h === G.S.user || fx.a === G.S.user) && fx.comp !== 'AMI') mt.mgrBan = true;
    return mt;
  };
  var P = G.Match.prototype, goal = P.goal, foul = P.foul;
  // goles anulados
  P.goal = function (at, shooter, creator, intro) {
    var r = this.ref;
    if (r && G.rand() < 0.04) {
      var wrong = G.rand() < r.err * 0.45, why = G.pick(['posición adelantada', 'una falta previa en el área', 'una mano en la jugada']);
      this.log(this.min, at, 'info', '¡' + this.nm(shooter) + ' la manda a guardar... pero el gol se anula por ' + why + '!' + (wrong ? ' <b>Polémica:</b> las repeticiones muestran que la jugada era válida.' : ' La revisión confirma la decisión.'));
      this.contro.push({ k: 'gol', side: at, m: this.min, wrong: wrong, fav: 1 - at });
      this.protest(at, wrong);
      return;
    }
    return goal.apply(this, arguments);
  };
  P.foul = function (df, at) {
    foul.apply(this, arguments);
    var r = this.ref; if (!r || this.done) return;
    var aS = this.sides[at], dS = this.sides[df], m = this.min, homeB = at === 0 && !this.opt.neutral ? 1 + r.home : 1 - r.home * 0.5;
    var rv = G.rand();
    var pPen = 0.008 * homeB * (0.6 + r.err), pNo = pPen + 0.014 * (2 - homeB) * (0.6 + r.err);
    if (rv < pPen) {
      // penal dudoso cobrado
      var wrong = G.rand() < 0.5 + r.err * 0.4;
      this.contro.push({ k: 'penal', side: df, m: m, wrong: wrong, fav: at });
      this.penalty(at, '<b>Penal dudoso</b> para ' + G.esc(aS.club.n) + (wrong ? ': la caída parece exagerada. ' : ': hubo contacto. '));
      this.protest(df, wrong);
    } else if (rv < pNo) {
      // penal no cobrado
      var w2 = G.rand() < 0.45 + r.err * 0.4;
      this.contro.push({ k: 'nopenal', side: at, m: m, wrong: w2, fav: df });
      if (this.opt.live || w2) this.log(m, at, 'info', 'Reclaman penal en el área de ' + G.esc(dS.club.n) + ' y el árbitro deja seguir.' + (w2 ? ' <b>Polémica:</b> hubo falta clara.' : ''));
      this.protest(at, w2);
    } else if (rv < pNo + 0.0045) {
      // entrada fuerte que lesiona
      var cands = dS.on.filter(function (s) { return s.pos !== 'POR' && !s.rc; }), vic = aS.on.filter(function (s) { return s.pos !== 'POR' && !s.inj && !s.rc; });
      if (!cands.length || !vic.length) return;
      var f = G.wpick(cands, function (s) { var p = G.S.players[s.id]; return Math.pow(p.a.agg, 2) * (21 - p.a.dec); }), v = G.pick(vic), fp = G.S.players[f.id];
      if (G.rand() > fp.a.agg / 18) return;
      var red = G.rand() < 0.25 * r.stric;
      f.hurt = (f.hurt || 0) + 1; f.rt -= 0.4;
      this.log(m, df, 'info', 'Entrada muy fuerte de ' + this.nm(f) + ' sobre ' + this.nm(v) + ', que se queda tirado.');
      if (red) this.sendOff(dS, f, 'Roja directa para ' + this.nm(f) + ' por la entrada.');
      else if (!f.yc) { f.yc++; this.st[df].yc++; this.log(m, df, 'yc', 'Amarilla para ' + this.nm(f) + ' por la entrada.', f.id); }
      else this.sendOff(dS, f, 'Segunda amarilla para ' + this.nm(f) + ' por la entrada: ¡expulsado!');
      if (G.rand() < 0.55) {
        v.inj = true; v.tackled = 1;
        this.log(m, at, 'inj', this.nm(v) + ' no puede seguir después del golpe.', v.id);
        if (aS.user && this.opt.live) this.needSub = { side: aS.idx, slot: v }; else this.autoReplace(aS, v);
      }
    }
  };
  // protestas: con un árbitro riguroso, alguno se gana la amarilla
  P.protest = function (idx, wrong) {
    var r = this.ref, side = this.sides[idx]; if (!r) return;
    if (G.rand() > 0.28 * r.stric * (wrong ? 1.4 : 1)) return;
    var c = side.on.filter(function (s) { return !s.rc && s.pos !== 'POR'; }); if (!c.length) return;
    var s = G.wpick(c, function (s) { var p = G.S.players[s.id]; return p.a.agg * (21 - p.a.cmp); });
    if (s.yc) { if (G.rand() < 0.5) this.sendOff(side, s, 'Segunda amarilla para ' + this.nm(s) + ' por protestar: ¡expulsado!'); return; }
    s.yc++; this.st[idx].yc++; s.rt -= 0.2;
    this.log(this.min, idx, 'yc', 'Amarilla para ' + this.nm(s) + ' por protestar.', s.id);
  };
  // sin charla de entretiempo si el DT está suspendido (U.halfTime se define más adelante, en match_ui.js)
  document.addEventListener('DOMContentLoaded', function () {
    var ht = U.halfTime; if (!ht) return;
    U.halfTime = function (m, ui, done) {
      if (m.mgrBan) { U.toast('Estás suspendido: mirás el partido desde la platea y no podés dar la charla del entretiempo.', 4000); return done(); }
      return ht.apply(this, arguments);
    };
  });
  // después del partido: tribunal, registro y reclamos
  var ar = G.applyResult;
  G.applyResult = function (fx, m) {
    var res = ar.apply(this, arguments), S = G.S;
    if (!m || !m.ref) return res;
    var r = m.ref; r.games++; r.cards += m.st[0].yc + m.st[1].yc;
    var user = fx.h === S.user ? 0 : fx.a === S.user ? 1 : -1;
    // tribunal: fechas extra por entradas que lesionaron
    [0, 1].forEach(function (i) {
      m.sides[i].on.concat(m.sides[i].gone).forEach(function (s) {
        if (!s.hurt) return;
        var p = S.players[s.id], extra = s.rc ? G.ri(1, 2) : (G.rand() < 0.3 ? 1 : 0);
        if (!extra) return;
        p.sus = (p.sus || 0) + extra;
        if (i === user) G.msg('Tribunal de disciplina', 'Sanción para ' + G.fullname(p), 'El tribunal analizó la entrada de ' + G.esc(G.fullname(p)) + ' y le agregó <b>' + extra + ' fecha' + (extra > 1 ? 's' : '') + '</b> de suspensión' + (s.rc ? ' además de la que le corresponde por la roja' : '') + '.', true, { pid: p.id });
      });
    });
    if (user < 0) return res;
    fx.ref = r.id; if (m.contro.length) fx.contro = m.contro;
    if (S.mgrBan && fx.comp !== 'AMI') S.mgrBan = Math.max(0, S.mgrBan - 1);
    var against = m.contro.filter(function (x) { return x.wrong && x.fav !== user; }), favor = m.contro.filter(function (x) { return x.wrong && x.fav === user; });
    if (against.length) {
      var desc = { gol: 'un gol mal anulado', penal: 'un penal mal cobrado en contra', nopenal: 'un penal no cobrado a favor' };
      G.msg('Prensa', 'Polémica con ' + r.n, 'El partido dejó ' + (against.length > 1 ? against.length + ' fallos polémicos' : 'un fallo polémico') + ' en contra de tu equipo: ' + against.map(function (x) { return desc[x.k] + ' (' + x.m + '\')'; }).join(', ') + '. Los periodistas esperan tu opinión.' + (favor.length ? ' (También hubo uno a favor.)' : ''), true,
        { act: 'opt', fn: 'ref', ref: r.id, opts: [['Protestar en público', 'loud'], ['Presentar un reclamo formal', 'formal'], ['No hablar del árbitro', 'quiet']] });
    }
    return res;
  };
})();
G.OPTH.ref = function (m, k) {
  var S = G.S, c = S.clubs[S.user], r = (S.refs || [])[m.ref];
  if (k === 'loud') {
    S.protLog = (S.protLog || []).filter(function (d) { return S.day - d < 90; }).concat([S.day]);
    if (G.fansAdd) G.fansAdd(c, 'res', 0.3);
    G.squadOf(c).forEach(function (p) { p.morale = Math.min(100, p.morale + 1); });
    if (S.protLog.length >= 2) {
      var fine = Math.round(Math.max(20000, c.rep * 1500) / 1000) * 1000;
      G.expense(c, 'Multas', fine); S.mgrBan = 1;
      return { txt: 'Tus declaraciones encendieron a la hinchada y el plantel siente el respaldo, pero el tribunal te multó con ' + G.money(fine) + ' y te suspendió un partido: lo vas a ver desde la platea, sin charla de entretiempo.' };
    }
    return { txt: 'Dijiste lo que pensabas. La hinchada y el plantel te bancan. Ojo: si se repite, el tribunal te va a sancionar.' };
  }
  if (k === 'formal') { if (r) r.err = Math.max(0.1, r.err - 0.03); return { txt: 'El club presentó un reclamo formal. El resultado no cambia, pero la comisión de árbitros tomó nota' + (r ? ' de la actuación de ' + r.n : '') + '.' }; }
  return { txt: 'Elegiste no hablar del árbitro. La directiva valoró la mesura.' };
};

/* ---------- informe previo ---------- */
(function () {
  var base = G.studyPreNote;
  G.studyPreNote = function (opp, ot, c) {
    var t = base ? base.apply(this, arguments) || '' : '', S = G.S, fx = G.userMatchToday ? G.userMatchToday() : null;
    if (!fx) return t;
    var r = G.refFor(fx), cpg = r.games ? ' · ' + (r.cards / r.games).toFixed(1) + ' amarillas por partido' : '';
    return t + ' <b>Árbitro:</b> ' + G.esc(r.n) + ', ' + G.refDesc(r) + cpg + '.' + (r.stric >= 1.25 ? ' Conviene que nadie proteste.' : '') + (S.mgrBan ? ' <b>Estás suspendido</b>: no vas a poder dar la charla del entretiempo.' : '');
  };
})();
// los goles anulados salen de jugadas que el motor ya contaba como gol: se compensa para no bajar el promedio de goles
G.XG_MODS.push(function (mt, aS, dS, type, xg) { return mt.ref ? xg * 1.042 : xg; });
