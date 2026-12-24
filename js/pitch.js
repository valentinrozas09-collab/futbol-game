/* Cancha animada del partido en vivo (canvas).
   El motor sigue resolviendo el partido minuto a minuto; esta vista anima cada minuto: los 22 jugadores se
   mueven todo el tiempo hacia su posición según la pelota, la pelota viaja con pases entre los jugadores del
   equipo que la tiene y, cuando el minuto trae un remate, termina en el arco, en el arquero o afuera.
   Incluye cámara completa o cercana (sigue la pelota), sacudida y repetición en los goles, zoom en los penales
   y un estilo de estadio distinto para cada local. */
G.PitchView = function (wrap, m, H, A) {
  this.wrap = wrap; this.m = m; this.H = H; this.A = A;
  this.cv = document.createElement('canvas'); this.cv.className = 'pcv'; wrap.appendChild(this.cv);
  this.cx = this.cv.getContext('2d');
  this.cam = { mode: 'full', x: 34, y: 50, z: 1, pen: 0 };
  this.ball = { x: 34, y: 50, h: 0 };
  this.path = null; this.t0 = 0; this.dur = 450;
  this.pl = {}; this.hist = []; this.replay = null; this.shake = 0; this.banner = null; this.carrier = null;
  this.names = false; this.cap = '';
  this.style = this.styleFor(H);
  this.reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var self = this; this.raf = 0;
  this.loop = function (ts) { self.frame(ts); self.raf = requestAnimationFrame(self.loop); };
  this.raf = requestAnimationFrame(this.loop);
};
G.PitchView.prototype.destroy = function () { cancelAnimationFrame(this.raf); };
G.PitchView.prototype.styleFor = function (c) {
  var h = 0, s = String(c.id) + c.n; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return { cut: h % 4, track: (h >> 3) % 3 === 0, c1: c.c1, c2: c.c2 };
};
/* posición de formación (en metros, cancha de 68 x 100; el local ataca hacia arriba) */
G.PitchView.prototype.home = function (i, s) {
  var x = (i === 0 ? s.x : 100 - s.x) * 0.68, y = i === 0 ? 100 - (s.y * 0.47 + 3) : s.y * 0.47 + 3;
  return { x: x, y: y };
};
G.PitchView.prototype.targetOf = function (i, s, bx, by, atk) {
  var b = this.home(i, s), gk = s.pos === 'POR' ? 0.22 : 1;
  var y = b.y + (by - 50) * 0.42 * gk, x = b.x + (bx - b.x) * 0.16 * gk;
  if (atk === i && gk === 1) y += i === 0 ? -5 : 5; // el que ataca se adelanta
  if (atk === 1 - i && gk === 1) x += (34 - x) * 0.12; // el que defiende se cierra
  return { x: G.clamp(x, 2, 66), y: s.pos === 'POR' ? G.clamp(y, 1.5, 98.5) : G.clamp(y, 6, 94) };
};
G.PitchView.prototype.pid = function (i, s) { return i + ':' + s.id; };
G.PitchView.prototype.nearest = function (i, x, y, not) {
  var best = null, bd = 1e9, self = this;
  this.m.sides[i].on.forEach(function (s) {
    if (s.pos === 'POR' || s === not) return;
    var p = self.pl[self.pid(i, s)]; if (!p) return;
    var d = (p.tx - x) * (p.tx - x) + (p.ty - y) * (p.ty - y);
    if (d < bd) { bd = d; best = s; }
  });
  return best;
};
G.PitchView.prototype.findSlot = function (pid) {
  for (var i = 0; i < 2; i++) for (var j = 0; j < this.m.sides[i].on.length; j++) if (this.m.sides[i].on[j].id === pid) return { i: i, s: this.m.sides[i].on[j] };
  return null;
};
/* el motor jugó un minuto: armar la jugada que se va a ver */
G.PitchView.prototype.onStep = function (dur) {
  var m = this.m, self = this, at = m.lastAt == null ? (m.ball >= 50 ? 0 : 1) : m.lastAt;
  this.dur = Math.max(70, dur * 0.82); this.t0 = performance.now(); // termina antes del próximo minuto
  var depth = 100 - m.ball; // y en la cancha (arriba = arco visitante)
  var bx = G.clamp(this.ball.x + (G.rand() - 0.5) * 30 + (34 - this.ball.x) * 0.25, 8, 60);
  var evs = m.ev.filter(function (e) { return e.m === m.min && e.s >= 0; });
  var shot = null, pen = false;
  evs.forEach(function (e) { if (e.t === 'goal' || e.t === 'save' || e.t === 'miss') shot = e; if (/[Pp]enal/.test(e.x)) pen = true; });
  if (shot) at = shot.s;
  // objetivos de cada jugador para este minuto
  var seen = {};
  [0, 1].forEach(function (i) {
    m.sides[i].on.forEach(function (s) {
      var k = self.pid(i, s), t = self.targetOf(i, s, bx, depth, at), p = self.pl[k];
      if (!p) { var h0 = self.home(i, s); p = self.pl[k] = { x: h0.x, y: h0.y, i: i, s: s }; }
      p.tx = t.x + (G.rand() - 0.5) * 3; p.ty = t.y + (G.rand() - 0.5) * 3; p.s = s; seen[k] = 1;
    });
  });
  Object.keys(this.pl).forEach(function (k) { if (!seen[k]) delete self.pl[k]; });
  // pases
  var goalY = at === 0 ? 0 : 100, dirY = at === 0 ? -1 : 1;
  var pts = [{ x: this.ball.x, y: this.ball.y }], who = [this.carrier], n = shot ? 3 : 2 + (G.rand() < 0.4 ? 1 : 0);
  var prev = this.carrier && this.carrier.i === at ? this.carrier.s : null;
  for (var k = 0; k < n; k++) {
    var fy = shot ? depth + (goalY - depth) * (0.25 + k * 0.22) : depth + dirY * (k - 1) * 6;
    var fx = G.clamp(bx + (G.rand() - 0.5) * 34, 6, 62);
    var s = this.nearest(at, fx, fy, prev);
    if (shot && k === n - 1 && shot.p != null) { var f = this.findSlot(shot.p); if (f && f.i === at) s = f.s; }
    if (!s) break;
    var p = this.pl[this.pid(at, s)];
    pts.push({ x: p.tx, y: p.ty }); who.push({ i: at, s: s }); prev = s;
  }
  if (shot) {
    var gx = 34 + (G.rand() - 0.5) * 6, gk = m.sides[1 - at].on.filter(function (s) { return s.pos === 'POR'; })[0];
    if (shot.t === 'goal') pts.push({ x: gx, y: at === 0 ? -1.6 : 101.6, net: true });
    else if (shot.t === 'save' && gk) { var g = this.pl[this.pid(1 - at, gk)]; pts.push({ x: g ? g.tx : 34, y: at === 0 ? 3 : 97 }); }
    else pts.push({ x: 34 + (G.rand() < 0.5 ? -1 : 1) * (5 + G.rand() * 6), y: at === 0 ? -3 : 103 });
    who.push(null);
  }
  this.path = { pts: pts, who: who, shot: shot, at: at };
  this.cam.pen = pen ? 1 : 0;
  // texto de la jugada
  var last = shot || evs[evs.length - 1];
  if (last) this.cap = last.x.replace(/<[^>]+>/g, '');
  else {
    var a = who[who.length - 2], b = who[who.length - 1], nm = function (o) { return o ? G.S.players[o.s.id].ln : ''; };
    var zone = depth < 33 ? (at === 0 ? 'en campo rival' : 'en su campo') : depth > 67 ? (at === 0 ? 'en su campo' : 'en campo rival') : 'en la mitad';
    this.cap = b ? (a && a.s !== b.s ? G.pick(['Toca ', 'Abre ', 'Pasa ']) + nm(a) + ' para ' + nm(b) + ' ' + zone + '.' : nm(b) + ' conduce ' + zone + '.') : '';
  }
};
G.PitchView.prototype.busy = function () { return !!this.replay || (this.banner && this.banner.hold); };
G.PitchView.prototype.frame = function (now) {
  var cv = this.cv, w = this.wrap.clientWidth, h = this.wrap.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
  if (!w || !h) return;
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
  var st;
  if (this.replay) st = this.replayFrame(now);
  else st = this.liveFrame(now);
  this.draw(st, w, h, dpr, now);
};
G.PitchView.prototype.liveFrame = function (now) {
  var self = this, P = this.path, k = 0.08;
  // jugadores: van hacia su objetivo con un leve vaivén
  Object.keys(this.pl).forEach(function (key) {
    var p = self.pl[key]; if (p.tx == null) return;
    var wob = self.reduce ? 0 : Math.sin(now / 700 + p.s.id) * 0.25;
    p.x += (p.tx + wob - p.x) * k; p.y += (p.ty - p.y) * k;
  });
  if (P) {
    var t = G.clamp((now - this.t0) / this.dur, 0, 1), segs = P.pts.length - 1;
    if (segs > 0) {
      var f = t * segs, si = Math.min(segs - 1, Math.floor(f)), u = f - si, e = u * u * (3 - 2 * u);
      var a = P.pts[si], b = P.pts[si + 1];
      this.ball.x = a.x + (b.x - a.x) * e; this.ball.y = a.y + (b.y - a.y) * e;
      this.ball.h = Math.sin(Math.PI * u) * (Math.hypot(b.x - a.x, b.y - a.y) > 25 ? 1 : 0.3);
      var rcv = P.who[si + 1];
      this.carrier = rcv || this.carrier;
      // el receptor sale a buscar la pelota
      if (rcv) { var rp = this.pl[this.pid(rcv.i, rcv.s)]; if (rp) { rp.x += (b.x - rp.x) * 0.12 * e; rp.y += (b.y - rp.y) * 0.12 * e; } }
      if (t >= 1 && P.shot && P.shot.t === 'goal' && !P.done) { P.done = true; this.goal(P.at, now); }
      if (t >= 1) P.done = true;
    }
  }
  var snap = { ball: { x: this.ball.x, y: this.ball.y, h: this.ball.h }, pl: {} };
  Object.keys(this.pl).forEach(function (key) { var p = self.pl[key]; snap.pl[key] = { x: p.x, y: p.y, i: p.i, s: p.s }; });
  this.hist.push({ t: now, st: snap }); while (this.hist.length && now - this.hist[0].t > 2600) this.hist.shift();
  return snap;
};
G.PitchView.prototype.goal = function (side, now) {
  this.shake = now + 650;
  var c = side === 0 ? this.H : this.A;
  var slow = this.dur >= 330 && !this.reduce && this.hist.length > 20;
  this.banner = { txt: '¡GOL!', sub: c.n, col: c.c1, until: now + (slow ? 1300 : 1100), hold: slow };
  if (slow) this.replayQ = this.hist.filter(function (f) { return Object.keys(f.st.pl).length > 10; });
  if (this.replayQ && this.replayQ.length < 20) { this.replayQ = null; this.banner.hold = false; }
};
G.PitchView.prototype.replayFrame = function (now) {
  var R = this.replay, el = (now - R.t0) * 0.5, base = R.fr[0].t, tgt = base + el, i = 0;
  while (i < R.fr.length - 1 && R.fr[i + 1].t < tgt) i++;
  if (tgt >= R.fr[R.fr.length - 1].t) { this.replay = null; this.hist = []; return R.fr[R.fr.length - 1].st; }
  return R.fr[i].st;
};
G.PitchView.prototype.draw = function (st, w, h, dpr, now) {
  var cx = this.cx, sty = this.style;
  if (this.banner && now > this.banner.until) {
    if (this.replayQ) { this.replay = { fr: this.replayQ, t0: now }; this.replayQ = null; }
    this.banner = null;
  }
  // cámara
  var cam = this.cam, wantZ = cam.pen ? 2.1 : cam.mode === 'close' ? 1.85 : 1;
  cam.z += (wantZ - cam.z) * 0.08;
  var fx = cam.z > 1.02 ? st.ball.x : 34, fy = cam.z > 1.02 ? st.ball.y : 50;
  cam.x += (fx - cam.x) * 0.1; cam.y += (fy - cam.y) * 0.1;
  var M = 5, sx = w / (68 + M * 2), sy = h / (100 + M * 2 * 1.47);
  var sc = Math.min(sx, sy) * cam.z;
  var vw = w / sc, vh = h / sc;
  var ox = G.clamp(cam.x - vw / 2, -M, 68 + M - vw), oy = G.clamp(cam.y - vh / 2, -M * 1.47, 100 + M * 1.47 - vh);
  if (cam.z <= 1.02) { ox = 34 - vw / 2; oy = 50 - vh / 2; }
  var shx = 0, shy = 0;
  if (now < this.shake && !this.reduce) { var a = (this.shake - now) / 650; shx = (Math.random() - 0.5) * 7 * a; shy = (Math.random() - 0.5) * 7 * a; }
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // tribunas
  cx.fillStyle = sty.track ? '#8a3b2a' : '#0b3d22'; cx.fillRect(0, 0, w, h);
  cx.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * (-ox * sc + shx), dpr * (-oy * sc + shy));
  // franja de la hinchada local alrededor
  cx.fillStyle = sty.c1; cx.fillRect(-M, -M * 1.47, 68 + 2 * M, 2.2); cx.fillRect(-M, 100 + M * 1.47 - 2.2, 68 + 2 * M, 2.2);
  cx.fillStyle = sty.c2; cx.fillRect(-M, -M * 1.47 + 2.2, 68 + 2 * M, 0.9); cx.fillRect(-M, 100 + M * 1.47 - 3.1, 68 + 2 * M, 0.9);
  if (sty.track) { cx.fillStyle = '#b4513b'; cx.fillRect(-3, -3.5, 74, 107); }
  // pasto con el corte del estadio
  var g1 = '#17803f', g2 = '#12703a';
  cx.save(); cx.beginPath(); cx.rect(-1.5, -1.5, 71, 103); cx.clip();
  cx.fillStyle = g1; cx.fillRect(-1.5, -1.5, 71, 103);
  cx.fillStyle = g2;
  if (sty.cut === 0) for (var y = 0; y < 100; y += 10) cx.fillRect(-1.5, y, 71, 5);
  else if (sty.cut === 1) for (var yy = 0; yy < 99.9; yy += 8.33) for (var xx = 0; xx < 67.9; xx += 8.5) { if (((yy / 8.33 + xx / 8.5) | 0) % 2) cx.fillRect(xx, yy, 8.5, 8.34); }
  else if (sty.cut === 2) for (var x2 = 0; x2 < 68; x2 += 9.7) cx.fillRect(x2, -1.5, 4.85, 103);
  else for (var r = 70; r > 0; r -= 9) { cx.beginPath(); cx.arc(34, 50, r, 0, 7); cx.fillStyle = (r / 9 | 0) % 2 ? g2 : g1; cx.fill(); }
  cx.restore();
  // líneas
  cx.strokeStyle = 'rgba(255,255,255,.75)'; cx.lineWidth = 0.35;
  cx.strokeRect(0, 0, 68, 100); cx.beginPath(); cx.moveTo(0, 50); cx.lineTo(68, 50); cx.stroke();
  cx.beginPath(); cx.arc(34, 50, 9.15, 0, 7); cx.stroke();
  [[0, 1], [100, -1]].forEach(function (g) {
    var y0 = g[0], d = g[1];
    cx.strokeRect(13.85, Math.min(y0, y0 + d * 16.5), 40.3, 16.5); cx.strokeRect(24.85, Math.min(y0, y0 + d * 5.5), 18.3, 5.5);
    cx.beginPath(); cx.arc(34, y0 + d * 11, 0.4, 0, 7); cx.fillStyle = '#fff'; cx.fill();
    // arco
    cx.fillStyle = 'rgba(255,255,255,.9)'; cx.fillRect(30.35, d > 0 ? -2.2 : 100, 7.3, 2.2);
    cx.fillStyle = 'rgba(0,0,0,.25)'; cx.fillRect(30.85, d > 0 ? -1.8 : 100.2, 6.3, 1.6);
  });
  if (this.drawShape) this.drawShape(st); // líneas defensivas y presión (movimientos colectivos)
  // jugadores
  var self = this, carrier = this.carrier && !this.replay ? this.pid(this.carrier.i, this.carrier.s) : null;
  var keys = Object.keys(st.pl);
  keys.forEach(function (key) {
    var p = st.pl[key], c = p.i === 0 ? self.H : self.A, gk = p.s.pos === 'POR';
    var col = gk ? (p.i === 0 ? '#e8b923' : '#6fd0e8') : c.c1, ink = U.light(col) ? '#111' : '#fff';
    cx.beginPath(); cx.ellipse(p.x + 0.3, p.y + 1.1, 1.5, 0.6, 0, 0, 7); cx.fillStyle = 'rgba(0,0,0,.25)'; cx.fill();
    cx.beginPath(); cx.arc(p.x, p.y, 1.75, 0, 7); cx.fillStyle = col; cx.fill();
    cx.lineWidth = key === carrier ? 0.55 : 0.35; cx.strokeStyle = p.s.cond < 60 ? '#e5484d' : key === carrier ? '#ffd23f' : (gk ? '#222' : c.c2 || '#fff'); cx.stroke();
    var pl = G.S.players[p.s.id];
    if (pl) {
      cx.fillStyle = ink; cx.font = '700 1.7px Barlow, sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
      cx.fillText(pl.ln.charAt(0), p.x, p.y + 0.1);
      if (self.names || key === carrier) {
        cx.font = '600 1.75px Barlow, sans-serif'; var tw = cx.measureText(pl.ln).width + 1;
        cx.fillStyle = 'rgba(0,0,0,.65)'; cx.fillRect(p.x - tw / 2, p.y + 2.1, tw, 2.3);
        cx.fillStyle = '#fff'; cx.fillText(pl.ln, p.x, p.y + 3.3);
      }
    }
  });
  // pelota
  var b = st.ball, bh = b.h || 0;
  cx.beginPath(); cx.ellipse(b.x + bh * 0.8, b.y + 0.5 + bh * 0.8, 0.8, 0.4, 0, 0, 7); cx.fillStyle = 'rgba(0,0,0,.3)'; cx.fill();
  cx.beginPath(); cx.arc(b.x, b.y - bh * 1.2, 0.85 + bh * 0.25, 0, 7); cx.fillStyle = '#fff'; cx.fill(); cx.lineWidth = 0.25; cx.strokeStyle = '#222'; cx.stroke();
  // carteles
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (this.replay) {
    cx.fillStyle = 'rgba(0,0,0,.6)'; cx.fillRect(8, 8, 118, 24); cx.fillStyle = '#ffd23f'; cx.font = '700 14px "Barlow Condensed", sans-serif'; cx.textAlign = 'left'; cx.textBaseline = 'middle';
    cx.fillText('● REPETICIÓN', 14, 20);
  }
  if (this.banner) {
    var bw = Math.min(w - 20, 260), by0 = h * 0.38;
    cx.fillStyle = 'rgba(0,0,0,.72)'; cx.fillRect((w - bw) / 2, by0, bw, 64);
    cx.fillStyle = this.banner.col; cx.fillRect((w - bw) / 2, by0, 6, 64);
    cx.fillStyle = '#fff'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.font = '800 34px "Barlow Condensed", sans-serif'; cx.fillText(this.banner.txt, w / 2, by0 + 24);
    cx.font = '600 13px Barlow, sans-serif'; cx.fillText(this.banner.sub, w / 2, by0 + 50);
  }
};
