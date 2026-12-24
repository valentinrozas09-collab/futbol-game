/* Partidos: movimientos colectivos en la cancha animada.
   La vista del partido en vivo ahora refleja cómo juega cada equipo según su táctica:
   - Bloque: la línea defensiva sube o se repliega según la altura elegida (y presión alta la adelanta), y el
     equipo que defiende se desliza en bloque hacia el lado de la pelota y se cierra.
   - Línea defensiva alineada: los defensores defienden en línea (se dibuja con una línea tenue del color del equipo).
   - Presión: sin la pelota, uno (presión media) o tres jugadores (presión alta) salen a presionar al que la tiene.
   - Ataque: con amplitud los extremos se abren a la raya y los laterales pasan al ataque; el centrodelantero
     pica al espacio cuando la pelota está en la mitad; con contragolpe los de arriba salen disparados.
   - La transcripción menciona los movimientos colectivos cuando no hay otra jugada para contar.
   El motor del partido no cambia: es la forma de mostrarlo. El botón Líneas apaga o prende las líneas dibujadas. */

(function () {
  var PV = G.PitchView.prototype;
  var tgt = PV.targetOf;
  PV.targetOf = function (i, s, bx, by, atk) {
    var t = tgt.apply(this, arguments), side = this.m.sides[i], tac = side.tac || {}, gk = s.pos === 'POR';
    if (gk) return t;
    var own = i === 0 ? 1 : -1, ln = G.LINE[s.pos]; // dirección hacia el arco propio (el local defiende abajo)
    var role = side.club && side.club.proles ? side.club.proles[s.id] : '';
    if (atk === 1 - i) { // defendiendo
      var h = (1 - (tac.line == null ? 1 : tac.line)) * 6 - (tac.press >= 2 ? 3 : 0);
      t.y += own * h;
      t.x += (bx - 34) * 0.22; // el bloque se desliza hacia la pelota
      t.x = 34 + (t.x - 34) * (0.82 + 0.06 * (tac.width || 0)); // y se cierra
    } else if (atk === i) { // atacando
      var wd = tac.width == null ? 1 : tac.width;
      t.x = 34 + (t.x - 34) * (0.9 + 0.12 * wd);
      if ((s.pos === 'ED' || s.pos === 'EI' || s.pos === 'MD' || s.pos === 'MI') && wd >= 2) t.x = t.x < 34 ? Math.min(t.x, 5) : Math.max(t.x, 63);
      if ((s.pos === 'LD' || s.pos === 'LI') && (wd >= 2 || /carril|ofens|desdobl/i.test(role || ''))) t.y -= own * 9; // pasa al ataque
      if (s.pos === 'DC' && Math.abs(by - 50) < 22) t.y -= own * (3 + (this.m.min % 3) * 2); // pica al espacio
      if (tac.counter && ln === 'A') t.y -= own * 6;
      if (tac.line >= 2 && ln === 'D') t.y -= own * 4; // con línea alta los centrales acompañan
    }
    return { x: G.clamp(t.x, 2, 66), y: G.clamp(t.y, 6, 94) };
  };
  var os = PV.onStep;
  PV.onStep = function (dur) {
    var r = os.apply(this, arguments), self = this, m = this.m, P = this.path;
    var at = P ? P.at : 0, df = 1 - at, dside = m.sides[df], tac = dside.tac || {};
    var bx = this.ball.x, by = 100 - m.ball;
    // línea defensiva alineada de los dos equipos
    [0, 1].forEach(function (i) {
      var ds = m.sides[i].on.filter(function (s) { return G.LINE[s.pos] === 'D' && s.pos !== 'POR' && !(i === at && (s.pos === 'LD' || s.pos === 'LI') && (m.sides[i].tac || {}).width >= 2); });
      var ps = ds.map(function (s) { return self.pl[self.pid(i, s)]; }).filter(function (p) { return p && p.ty != null; });
      if (ps.length < 2) return;
      var y = ps.reduce(function (a, p) { return a + p.ty; }, 0) / ps.length;
      ps.forEach(function (p) { p.ty = y + (p.ty - y) * 0.2; });
      self.dline = self.dline || {}; self.dline[i] = y;
    });
    // presión sobre el que tiene la pelota
    Object.keys(this.pl).forEach(function (k) { self.pl[k].pr = 0; });
    var nP = tac.press >= 2 ? 3 : tac.press === 1 ? 1 : 0;
    if (nP && !(P && P.shot)) {
      var cand = dside.on.filter(function (s) { return s.pos !== 'POR'; }).map(function (s) { var p = self.pl[self.pid(df, s)]; return p ? [p, (p.tx - bx) * (p.tx - bx) + (p.ty - by) * (p.ty - by)] : null; }).filter(Boolean).sort(function (a, b) { return a[1] - b[1]; }).slice(0, nP);
      cand.forEach(function (c, j) { var p = c[0], ang = j * 2.1 + 0.6; p.tx = G.clamp(bx + Math.cos(ang) * (2.5 + j), 2, 66); p.ty = G.clamp(by + Math.sin(ang) * (2.5 + j), 3, 97); p.pr = 1; });
      if (!(m.ev.some(function (e) { return e.m === m.min && e.s >= 0; })) && G.rand() < 0.35) this.cap = nP >= 3 ? 'Presión alta de ' + (df === 0 ? this.H.n : this.A.n) + ': tres jugadores salen a la pelota.' : 'Sale uno a presionar; el resto de ' + (df === 0 ? this.H.n : this.A.n) + ' se acomoda.';
    } else if (!(m.ev.some(function (e) { return e.m === m.min && e.s >= 0; })) && G.rand() < 0.2) {
      var dc = df === 0 ? this.H.n : this.A.n, atc = (m.sides[at].tac || {});
      this.cap = tac.line === 0 ? dc + ' se repliega en bloque bajo y espera.' : atc.width >= 2 ? (at === 0 ? this.H.n : this.A.n) + ' abre la cancha: los laterales pasan al ataque.' : this.cap;
    }
    return r;
  };
  // líneas defensivas y presión dibujadas
  PV.drawShape = function (st) {
    if (this.shape === false || this.replay) return;
    var cx = this.cx, self = this;
    [0, 1].forEach(function (i) {
      var c = i === 0 ? self.H : self.A, ds = Object.keys(st.pl).map(function (k) { return st.pl[k]; }).filter(function (p) { return p.i === i && G.LINE[p.s.pos] === 'D' && p.s.pos !== 'POR'; });
      if (ds.length < 2) return;
      var y = ds.reduce(function (a, p) { return a + p.y; }, 0) / ds.length, x0 = Math.min.apply(null, ds.map(function (p) { return p.x; })) - 2, x1 = Math.max.apply(null, ds.map(function (p) { return p.x; })) + 2;
      cx.save(); cx.globalAlpha = 0.45; cx.strokeStyle = c.c1 && !U.light(c.c1) ? c.c1 : (c.c2 || '#fff'); cx.lineWidth = 0.35; cx.setLineDash([1.2, 1]);
      cx.beginPath(); cx.moveTo(x0, y); cx.lineTo(x1, y); cx.stroke(); cx.restore();
    });
    Object.keys(this.pl).forEach(function (k) {
      var p = self.pl[k], q = st.pl[k]; if (!p.pr || !q) return;
      cx.save(); cx.globalAlpha = 0.5; cx.strokeStyle = '#ffd23f'; cx.lineWidth = 0.3;
      cx.beginPath(); cx.moveTo(q.x, q.y); cx.lineTo(q.x + (st.ball.x - q.x) * 0.6, q.y + (st.ball.y - q.y) * 0.6); cx.stroke(); cx.restore();
    });
  };
})();
