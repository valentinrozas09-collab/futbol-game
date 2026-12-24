/* Calificaciones por posición: cada puesto se evalúa con lo que le corresponde.
   - Arquero: atajadas, goles evitados (calidad de los remates al arco recibidos contra goles en contra), salidas
     a cortar centros y errores.
   - Central: anticipaciones (cortes de pases filtrados, largos y contras), duelos ganados y errores en goles.
   - Lateral: recuperaciones, centros que terminan en remate y progresiones (pases que rompen líneas).
   - Mediocampista: recuperaciones, pases que rompen líneas y creación.
   - Extremo: regates que terminan en remate, ocasiones creadas y asistencias.
   - Delantero: goles, remates al arco, desmarques que terminan en remate y precisión.
   El motor sigue registrando lo de siempre; al final de cada partido la nota se ajusta según el puesto,
   centrada para que el promedio de cada puesto no cambie (lo que cambia es quién se destaca). */

G.RT_GRP = { POR: 'gk', DFC: 'cb', LD: 'fb', LI: 'fb', MCD: 'mf', MC: 'mf', MCO: 'mf', MD: 'wg', MI: 'wg', ED: 'wg', EI: 'wg', DC: 'st' };
G.RT_GRP_N = { gk: 'Arquero', cb: 'Central', fb: 'Lateral', mf: 'Mediocampista', wg: 'Extremo', st: 'Delantero' };
G.PSXG_K = 2.3; // relación entre la calidad de los remates al arco y los goles (se calibra abajo)
G.RT_MEAN = { gk: 0.42, cb: -0.08, fb: 0.18, mf: 0.025, wg: 0.04, st: 0.29 }; // medido: se resta para que todos los puestos tengan el mismo promedio (antes los arqueros promediaban 6,8 y los centrales 6,3)
G.inc = function (s, k, v) { s[k] = (s[k] || 0) + (v == null ? 1 : v); };
(function () {
  var P = G.Match.prototype;
  var ps = P.pickShooter;
  P.pickShooter = function (side, type) { this._ctype = type; return ps.apply(this, arguments); };
  // cortes defensivos: anticipación (pase filtrado, largo, contra) o duelo
  var ch = P.chance;
  P.chance = function (at) {
    var dS = this.sides[1 - at], before = dS.on.map(function (s) { return s.tk; }), sh0 = this.st[at].sh;
    var r = ch.apply(this, arguments), self = this, t = this._ctype;
    dS.on.forEach(function (s, i) {
      if (before[i] == null || s.tk <= before[i]) return;
      if (t === 'cross' && self.st[at].sh === sh0 && G.rand() < 0.3) { var gk = self.gkOf(dS); if (gk && gk.pos === 'POR') { G.inc(gk, 'claim'); gk.rt += 0.05; return; } }
      G.inc(s, t === 'through' || t === 'long' || t === 'counter' ? 'anti' : 'duel');
    });
    return r;
  };
  G.XG_MODS = G.XG_MODS || [];
  G.XG_MODS.push(function (mt, aS, dS, type, xg) { mt._lastXG = xg; return xg; });
  var sh = P.shot;
  P.shot = function (at, shooter, creator, xg, type) {
    var dS = this.sides[1 - at], gk = this.gkOf(dS), sv0 = gk ? gk.sv : 0, g0 = this.score[at];
    var r = sh.apply(this, arguments), x = this._lastXG != null ? this._lastXG : xg;
    var goal = this.score[at] > g0, saved = gk && gk.sv > sv0;
    if (gk && (saved || goal)) { G.inc(gk, 'xot', x); if (goal) G.inc(gk, 'ga'); }
    if (saved || goal) G.inc(shooter, 'sot');
    if (type === 'dribble') G.inc(shooter, 'drb');
    if (shooter.pos === 'DC' && (type === 'through' || type === 'counter' || type === 'cross')) G.inc(shooter, 'mov');
    if (creator) G.inc(creator, type === 'cross' ? 'cr' : type === 'through' || type === 'counter' ? 'prog' : 'pk');
    if (goal) {
      if (gk && x < 0.07 && G.rand() < 0.5) G.inc(gk, 'err');
      else if (G.rand() < 0.35) {
        var ds = dS.on.filter(function (s) { return G.LINE[s.pos] === 'D' && !s.rc; });
        if (ds.length) G.inc(G.wpick(ds, function (s) { var p = G.S.players[s.id]; return 30 - (p.a.pos + p.a.cnt) / 2; }), 'err');
      }
    }
    return r;
  };
  var fin = P.finish;
  P.finish = function () {
    var r = fin.apply(this, arguments), self = this;
    [0, 1].forEach(function (i) {
      self.sides[i].on.concat(self.sides[i].gone).forEach(function (s) {
        if (s.pos === 'POR' && (s.xot || s.ga)) s.prev = Math.round(((s.xot || 0) * G.PSXG_K - (s.ga || 0)) * 100) / 100; // goles evitados
        if (G.RT_OFF || s.off - s.on < 20) return;
        var g = G.RT_GRP[s.pos] || 'mf', a = G.posAdj(s, g) - G.RT_MEAN[g];
        s.padj = Math.round(a * 100) / 100;
        var nr = s.rt + a; if (g === 'gk') nr = 6.42 + (nr - 6.42) * 0.75; // la nota del arquero variaba de más: era figura en más de un tercio de los partidos
        s.rt = Math.round(G.clamp(nr, 3, 10) * 10) / 10;
      });
    });
    var best = null; [0, 1].forEach(function (i) { self.sides[i].on.concat(self.sides[i].gone).forEach(function (s) { if (!best || s.rt > best.rt) best = s; }); });
    this.mom = best;
    return r;
  };
})();
G.posAdj = function (s, g) {
  var v = function (k) { return s[k] || 0; };
  if (g === 'gk') return 0.55 * v('prev') + 0.1 * v('claim') - 0.4 * v('err');
  if (g === 'cb') return 0.25 * v('anti') + 0.12 * v('duel') - 0.45 * v('err');
  if (g === 'fb') return 0.06 * (v('duel') + v('anti')) + 0.18 * v('cr') + 0.12 * v('prog') - 0.35 * v('err');
  if (g === 'mf') return 0.05 * (v('duel') + v('anti')) + 0.12 * v('prog') + 0.04 * v('pk');
  if (g === 'wg') return 0.12 * v('drb') + 0.06 * v('cr') + 0.05 * v('prog');
  return 0.06 * v('sot') + 0.05 * v('mov') - 0.04 * Math.max(0, v('sh') - v('sot') - 2);
};

/* ---------- temporada: datos por puesto de tus jugadores (y los que seguís o cediste) ---------- */
G.PST_K = ['prev', 'claim', 'err', 'anti', 'duel', 'cr', 'prog', 'pk', 'drb', 'sot', 'mov', 'sh', 'kp', 'tk', 'sv'];
(function () {
  var ar = G.applyResult;
  G.applyResult = function (fx, m) {
    var r = ar.apply(this, arguments), S = G.S;
    if (!m || fx.comp === 'AMI') return r;
    [0, 1].forEach(function (i) {
      m.sides[i].on.concat(m.sides[i].gone).forEach(function (s) {
        var p = S.players[s.id]; if (!p) return;
        var mine = p.club === S.user || (p.loan && p.loan.from === S.user) || (G.isWatched && G.isWatched(p.id)); if (!mine) return;
        var t = p.pst = p.pst || { min: 0 };
        t.min += Math.max(0, (s.off == null ? m.min : s.off) - s.on);
        G.PST_K.forEach(function (k) { if (s[k]) t[k] = Math.round(((t[k] || 0) + s[k]) * 100) / 100; });
      });
    });
    return r;
  };
})();
G.SEASON_END = G.SEASON_END || []; G.SEASON_END.push(function () { var S = G.S; Object.keys(S.players).forEach(function (k) { delete S.players[k].pst; }); });
G.pstLine = function (p) {
  var t = p.pst; if (!t || t.min < 90) return '';
  var per = function (k) { return ((t[k] || 0) / t.min * 90).toFixed(1); }, g = G.RT_GRP[p.pos] || 'mf';
  var parts = g === 'gk' ? ['atajadas ' + per('sv'), 'goles evitados ' + (t.prev || 0).toFixed(1) + ' en total', 'salidas ' + per('claim'), 'errores ' + (t.err || 0)]
    : g === 'cb' ? ['anticipaciones ' + per('anti'), 'duelos ganados ' + per('duel'), 'errores en goles ' + (t.err || 0)]
    : g === 'fb' ? ['recuperaciones ' + per('duel'), 'centros a remate ' + per('cr'), 'progresiones ' + per('prog')]
    : g === 'mf' ? ['recuperaciones ' + (((t.duel || 0) + (t.anti || 0)) / t.min * 90).toFixed(1), 'pases que rompen líneas ' + per('prog'), 'pases clave ' + per('kp')]
    : g === 'wg' ? ['regates a remate ' + per('drb'), 'ocasiones creadas ' + per('kp'), 'centros a remate ' + per('cr')]
    : ['remates ' + per('sh'), 'al arco ' + per('sot'), 'desmarques a remate ' + per('mov'), 'precisión ' + (t.sh ? Math.round((t.sot || 0) / t.sh * 100) : 0) + '%'];
  return '<p class="small"><b>Rendimiento como ' + G.RT_GRP_N[g].toLowerCase() + '</b> (cada 90\', ' + t.min + '\' jugados): ' + parts.join(' · ') + '.</p>';
};
G.PLAYER_EXTRA = G.PLAYER_EXTRA || []; G.PLAYER_EXTRA.push(function (p) { return G.pstLine(p); });
