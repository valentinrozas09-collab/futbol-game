/* Ambientación de los partidos en vivo: hinchada sintetizada con Web Audio (sin archivos de audio).
   - Murmullo de la tribuna, "uuuh" en las situaciones de gol, grito de gol y silbato del árbitro.
   - Dos cantos por club: cada uno combina un ritmo de bombo y una melodía coral generados a partir del
     club, así que suenan siempre igual para ese club. La letra se escucha con la voz del dispositivo
     (síntesis de voz del navegador, en castellano) sobre el bombo y el coro. Las letras son originales
     (escritas para el juego con el nombre y los colores del club): no son cantos reales.
   - Se puede silenciar desde el partido; la elección queda guardada en el navegador. */

G.AMB_KEY = 'fubol_manager_hinchada';
G.ambOn = function () { try { return localStorage.getItem(G.AMB_KEY) !== '0'; } catch (e) { return true; } };
G.ambSet = function (on) { try { localStorage.setItem(G.AMB_KEY, on ? '1' : '0'); } catch (e) {} };

/* ---------- Letras (originales) ---------- */
G.COLOR_NAMES = [
  ['blanco', 255, 255, 255], ['negro', 20, 20, 20], ['rojo', 220, 20, 40], ['azul', 0, 50, 160], ['celeste', 100, 180, 235],
  ['amarillo', 252, 205, 20], ['verde', 0, 140, 60], ['granate', 128, 0, 40], ['naranja', 245, 130, 20], ['violeta', 110, 40, 150],
  ['gris', 140, 140, 140], ['marrón', 120, 70, 30]
];
G.colorName = function (hex) {
  var h = String(hex || '').replace('#', '');
  if (h.length === 3) h = h.replace(/./g, function (x) { return x + x; });
  var r = parseInt(h.substr(0, 2), 16) || 0, g = parseInt(h.substr(2, 2), 16) || 0, b = parseInt(h.substr(4, 2), 16) || 0, best = null, bd = 1e9;
  G.COLOR_NAMES.forEach(function (c) { var d = (r - c[1]) * (r - c[1]) * 0.3 + (g - c[2]) * (g - c[2]) * 0.59 + (b - c[3]) * (b - c[3]) * 0.11; if (d < bd) { bd = d; best = c[0]; } });
  return best;
};
G.CHANT_TXT = [
  'Vamos, vamos, {n}, esta tarde no se puede perder, la tribuna te alienta, dale que vas a ganar.',
  'Dale, {n}, dale, {n}, que esta hinchada nunca te va a abandonar.',
  'Soy {c}, {c} de la cuna, te sigo a donde vayas, en las buenas y en las malas.',
  'Ole, ole, ole, la banda de {n} canta sin parar, ole, ole, ole, hoy la vuelta la vamos a dar.',
  'Desde la tribuna te vengo a ver, {n}, mi corazón late por vos, poné huevo que hoy hay que ganar.',
  'Señores, yo soy de {n}, lo llevo en el alma, lo llevo en la piel, de {c} hasta la muerte.',
  'Que de la mano, de la mano de la banda, todos juntos vamos a ganar, vamos {n}.',
  'Esta es tu hinchada, la que nunca para, la que te sigue a todas partes, {n}, {n}, {n}.',
  'Y dale, dale, dale {c}, y dale, dale, dale sin parar, que esta noche cueste lo que cueste, esta noche tenemos que ganar.',
  'Te quiero, {n}, sos mi única pasión, por los colores {c} late mi corazón.'
];
G.clubChants = function (c) {
  var cols = G.colorName(c.c1), c2 = G.colorName(c.c2);
  var col = cols === c2 ? cols : cols + ' y ' + c2;
  var a = (c.id * 7 + 3) % G.CHANT_TXT.length, b = (c.id * 3 + 5) % G.CHANT_TXT.length;
  if (b === a) b = (a + 1) % G.CHANT_TXT.length;
  return [a, b].map(function (k) { return G.CHANT_TXT[k].replace(/\{n\}/g, c.n).replace(/\{c\}/g, col); });
};

/* ---------- Música de cada canto (generada a partir del club) ---------- */
G.chantRng = function (seed) { var s = seed % 2147483647; if (s <= 0) s += 2147483646; return function () { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; }; };
G.BOMBO = [ // golpes de bombo por compás, en semicorcheas (16 pasos)
  [0, 4, 8, 12], [0, 3, 6, 8, 12], [0, 6, 8, 10, 12], [0, 2, 4, 8, 11, 12], [0, 4, 7, 8, 12, 14], [0, 3, 8, 11, 12, 14]
];
G.chantMusic = function (c, k) {
  var R = G.chantRng(c.id * 1009 + k * 7919 + 17);
  var scale = R() < 0.6 ? [0, 2, 4, 7, 9, 12] : [0, 2, 3, 5, 7, 10, 12]; // pentatónica mayor o modo menor
  var root = 196 * Math.pow(2, Math.floor(R() * 5) / 12); // de sol a si, registro de tribuna
  var bpm = 112 + Math.floor(R() * 26), notes = [], t = 0;
  // frase de dos compases que se canta dos veces; la segunda termina en la tónica
  while (t < 8) {
    var d = R() < 0.55 ? 0.5 : R() < 0.7 ? 1 : 1.5;
    if (t + d > 8) d = 8 - t;
    notes.push([t, d, scale[Math.floor(R() * scale.length)]]);
    t += d;
  }
  notes[notes.length - 1][2] = R() < 0.5 ? 0 : 12;
  return { root: root, bpm: bpm, notes: notes, drum: G.BOMBO[Math.floor(R() * G.BOMBO.length)] };
};

/* ---------- Voz que canta la letra (síntesis de voz del navegador) ---------- */
G.SPEECH = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
G.ambVoice = function () {
  if (!G.SPEECH) return null;
  var vs = speechSynthesis.getVoices() || [], pick = function (re) { return vs.filter(function (v) { return re.test(v.lang.replace('_', '-')); })[0]; };
  return pick(/^es-AR/i) || pick(/^es-(419|UY|CL|PY)/i) || pick(/^es-(US|MX|CO|PE|VE)/i) || pick(/^es/i) || null;
};
if (G.SPEECH && speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', function () {}); // algunos navegadores cargan las voces recién al pedirlas

/* ---------- Motor de sonido ---------- */
G.Amb = function (H, A, ui) {
  this.H = H; this.A = A; this.ui = ui; this.on = G.ambOn(); this.ctx = null; this.next = 0; this.busyTo = 0; this.lastEv = 0; this.talk = 0;
  // se crea durante el toque en "Jugar en vivo": iPhone y Android solo habilitan el sonido si arranca con un toque
  if (this.on) this.unlock();
};
G.Amb.prototype.unlock = function () {
  if (this.init() && this.ctx.resume) this.ctx.resume();
  if (G.SPEECH) { try { var u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} }
};
// la voz canta la letra frase por frase; la altura de cada frase sigue la melodía del canto
G.Amb.prototype.sing = function (c, k, loud) {
  if (!G.SPEECH) return;
  var self = this, mu = G.chantMusic(c, k), v = G.ambVoice(), txt = G.clubChants(c)[k];
  var parts = txt.split(/[,.]\s*/).filter(function (x) { return x.trim(); });
  speechSynthesis.cancel(); this.talk = parts.length;
  parts.forEach(function (ph, i) {
    var u = new SpeechSynthesisUtterance(ph);
    if (v) u.voice = v;
    u.lang = v ? v.lang : 'es-AR';
    u.rate = 1.05; u.volume = loud ? 1 : 0.75;
    u.pitch = G.clamp(0.85 + mu.notes[i % mu.notes.length][2] / 24, 0.6, 1.5);
    u.onend = u.onerror = function () { self.talk = Math.max(0, self.talk - 1); };
    speechSynthesis.speak(u);
  });
};
G.Amb.prototype.init = function () {
  if (this.ctx || !this.on) return !!this.ctx;
  var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
  var x = this.ctx = new AC();
  this.master = x.createGain(); this.master.gain.value = 0.55; this.master.connect(x.destination);
  // ruido rosa de 3 segundos, reutilizado por la tribuna y los gritos
  var len = x.sampleRate * 3, buf = x.createBuffer(1, len, x.sampleRate), d = buf.getChannelData(0), b0 = 0, b1 = 0, b2 = 0;
  for (var i = 0; i < len; i++) { var w = Math.random() * 2 - 1; b0 = 0.997 * b0 + w * 0.029; b1 = 0.985 * b1 + w * 0.032; b2 = 0.95 * b2 + w * 0.048; d[i] = (b0 + b1 + b2 + w * 0.02) * 0.9; }
  this.noise = buf;
  // murmullo permanente
  var src = x.createBufferSource(); src.buffer = buf; src.loop = true;
  var bp = x.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 520; bp.Q.value = 0.6;
  this.bed = x.createGain(); this.bed.gain.value = 0.32;
  var lfo = x.createOscillator(), lg = x.createGain(); lfo.frequency.value = 0.13; lg.gain.value = 0.08; lfo.connect(lg); lg.connect(this.bed.gain); lfo.start();
  src.connect(bp); bp.connect(this.bed); this.bed.connect(this.master); src.start();
  this.next = x.currentTime + 1.5;
  return true;
};
G.Amb.prototype.noiseBurst = function (t, dur, f, q, peak, att) {
  var x = this.ctx, s = x.createBufferSource(), bp = x.createBiquadFilter(), g = x.createGain();
  s.buffer = this.noise; s.loop = true; bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(bp); bp.connect(g); g.connect(this.master); s.start(t, Math.random() * 2); s.stop(t + dur + 0.1);
};
G.Amb.prototype.whistle = function (n) {
  var x = this.ctx; if (!x) return;
  var t = x.currentTime + 0.05;
  for (var i = 0; i < n; i++) {
    var o = x.createOscillator(), tr = x.createOscillator(), tg = x.createGain(), g = x.createGain(), len = i === n - 1 ? 0.9 : 0.32;
    o.type = 'sine'; o.frequency.value = 2900; tr.frequency.value = 28; tg.gain.value = 120; tr.connect(tg); tg.connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.03); g.gain.setValueAtTime(0.12, t + len - 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(this.master); o.start(t); tr.start(t); o.stop(t + len + 0.05); tr.stop(t + len + 0.05);
    t += len + 0.12;
  }
};
G.Amb.prototype.drum = function (t, vol) {
  var x = this.ctx, o = x.createOscillator(), g = x.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.18);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
  o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 0.35);
  this.noiseBurst(t, 0.05, 1800, 0.8, vol * 0.25, 0.003); // golpe del parche
};
// voz coral: varias "gargantas" desafinadas apenas, filtradas con los formantes de una "o" abierta
G.Amb.prototype.choirNote = function (t, dur, f, vol) {
  var x = this.ctx, g = x.createGain(), f1 = x.createBiquadFilter(), f2 = x.createBiquadFilter(), lp = x.createBiquadFilter(), sum = x.createGain();
  f1.type = 'bandpass'; f1.frequency.value = 560; f1.Q.value = 3; f2.type = 'bandpass'; f2.frequency.value = 950; f2.Q.value = 4;
  lp.type = 'lowpass'; lp.frequency.value = 2200; sum.gain.value = 1;
  [-14, -6, 0, 5, 11, 17].forEach(function (cents, i) {
    var o = x.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f * Math.pow(2, (cents + (Math.random() - 0.5) * 8) / 1200) * (i === 5 ? 0.5 : 1);
    o.connect(sum); o.start(t); o.stop(t + dur + 0.15);
  });
  sum.connect(f1); sum.connect(f2); f1.connect(lp); f2.connect(lp); lp.connect(g); g.connect(this.master);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.09, dur * 0.3)); g.gain.setValueAtTime(vol, t + dur * 0.75); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.1);
};
// canta la hinchada del club c (k = 0 o 1); devuelve la duración en segundos
G.Amb.prototype.chant = function (c, k, loud) {
  var x = this.ctx, mu = G.chantMusic(c, k), beat = 60 / mu.bpm, t0 = x.currentTime + 0.1, vol = (loud ? 0.05 : 0.03), self = this;
  for (var rep = 0; rep < 2; rep++) {
    var base = t0 + rep * 8 * beat;
    mu.notes.forEach(function (n) { self.choirNote(base + n[0] * beat, n[1] * beat * 0.95, mu.root * Math.pow(2, n[2] / 12), vol); });
    for (var bar = 0; bar < 2; bar++) mu.drum.forEach(function (st) { self.drum(base + bar * 4 * beat + st * beat / 4, loud ? 0.5 : 0.32); });
  }
  this.noiseBurst(t0, 16 * beat, 700, 0.5, loud ? 0.12 : 0.07, 0.8); // la tribuna acompaña
  return 16 * beat;
};
// se llama en cada minuto del partido en vivo
G.Amb.prototype.step = function (m) {
  if (!this.on || !this.init()) return;
  var x = this.ctx, now = x.currentTime;
  if (this.skip) { this.lastEv = m.ev.length; this.skip = false; } // al volver a activar no se repiten sonidos viejos
  for (; this.lastEv < m.ev.length; this.lastEv++) {
    var e = m.ev[this.lastEv];
    if (e.t === 'ko') this.whistle(1);
    else if (e.t === 'ht') this.whistle(2);
    else if (e.t === 'ft') this.whistle(3);
    else if (e.t === 'save' || e.t === 'miss') this.noiseBurst(now, 1.6, 650, 0.7, 0.35, 0.25);
    else if (e.t === 'goal' || e.t === 'pen') {
      this.noiseBurst(now, 5, 900, 0.5, 0.9, 0.15); this.noiseBurst(now, 4, 2200, 0.7, 0.3, 0.2);
      if (e.t === 'goal' && e.s != null) { this.queued = { side: e.s, at: now + 3.5 }; }
    }
  }
  if (now < this.busyTo) return;
  if (this.talk > 0 && this.cur) { this.busyTo = now + this.chant(this.cur[0], this.cur[1], this.cur[2]); return; } // la voz sigue: otra vuelta de bombo y coro
  var side;
  if (this.queued && now >= this.queued.at) { side = this.queued.side; this.queued = null; }
  else if (!this.queued && now >= this.next) {
    // la local canta más; la hinchada del usuario también tiene su peso
    var pH = 0.62 + (this.ui === 0 ? 0.1 : -0.1);
    side = Math.random() < pH ? 0 : 1;
  } else return;
  var c = side === 0 ? this.H : this.A, k = Math.random() < 0.5 ? 0 : 1, dur = this.chant(c, k, side === 0);
  this.cur = [c, k, side === 0];
  this.sing(c, k, side === 0);
  this.busyTo = now + dur; this.next = now + dur + 2 + Math.random() * 4;
};
G.Amb.prototype.hush = function () { this.talk = 0; if (G.SPEECH) try { speechSynthesis.cancel(); } catch (e) {} };
G.Amb.prototype.pause = function (v) { if (v) this.hush(); if (this.ctx) { if (v) this.ctx.suspend(); else this.ctx.resume(); } };
G.Amb.prototype.stop = function (delay) {
  var x = this.ctx, self = this;
  this.ctx = null;
  setTimeout(function () { self.hush(); if (x) try { x.close(); } catch (e) {} }, (delay || 0) * 1000);
};
G.Amb.prototype.toggle = function () {
  this.on = !this.on; G.ambSet(this.on);
  if (!this.on) this.stop(); else { this.skip = true; this.unlock(); }
  return this.on;
};
