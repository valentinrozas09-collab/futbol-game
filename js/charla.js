/* Conversaciones individuales con opciones: cada jugador tiene una personalidad (profesional, ambicioso, sensible,
   temperamental, líder o tranquilo) que surge de sus rasgos ocultos y atributos mentales. Ante situaciones concretas
   (una sequía de goles, una mala racha, un gran momento, la vuelta de una lesión larga) el asistente avisa y el DT
   elige cómo hablarle; la misma frase funciona con uno y le cae mal a otro. El efecto va sobre la moral, el malestar
   y la confianza en cancha (un pequeño plus o minus de rendimiento por unas semanas).
   También guarda el historial partido a partido de cada jugador del plantel (G.mlogRecord), base de las rachas. */

/* ---------- historial partido a partido ---------- */
G.mlogRecord = function (club, fx, all) {
  var S = G.S, got = {};
  all.forEach(function (s) { got[s.id] = s; });
  G.squadOf(club).forEach(function (p) {
    if (p.loan && p.club !== club.id) return;
    var s = got[p.id], mins = s ? Math.max(0, s.off - s.on) : 0;
    if (!p.ml) p.ml = [];
    p.ml.push([S.day, mins, s ? s.g : 0, s ? Math.round(s.rt * 10) / 10 : 0, fx.comp, s && s.sub ? 1 : 0]);
    if (p.ml.length > 60) p.ml.shift();
  });
};
G.mlOff = function (p) { return (p.ml || []).filter(function (r) { return r[4] !== 'AMI'; }); };
// partidos seguidos (jugando al menos 30') sin hacer goles
G.drought = function (p) { var ml = G.mlOff(p), n = 0; for (var i = ml.length - 1; i >= 0; i--) { if (ml[i][1] < 30) continue; if (ml[i][2] > 0) break; n++; } return n; };
G.lastRatings = function (p, n) { return G.mlOff(p).filter(function (r) { return r[1] >= 45; }).slice(-n).map(function (r) { return r[3]; }); };

/* ---------- personalidad ---------- */
G.PERS = {
  pro: { n: 'Profesional', d: 'Acepta las críticas si son justas y responde con trabajo.' },
  amb: { n: 'Ambicioso', d: 'Quiere jugar siempre y más; la exigencia lo pica, el banco lo enoja.' },
  sen: { n: 'Sensible', d: 'Necesita sentir confianza; la exigencia pública lo hunde.' },
  tem: { n: 'Temperamental', d: 'Reacciona en caliente: con él, el tono importa más que el contenido.' },
  lid: { n: 'Líder', d: 'No necesita mimos: espera que le hablen de igual a igual.' },
  tra: { n: 'Tranquilo', d: 'Nada lo altera demasiado, para bien y para mal.' }
};
G.persOf = function (p) {
  var h = p.hid, a = p.a;
  if (a.agg >= 15 && h.prof <= 10) return 'tem';
  if (a.ldr >= 15 && h.prof >= 10) return 'lid';
  if (h.pres <= 6 || (h.cons <= 7 && a.det <= 9)) return 'sen';
  if (h.amb >= 15) return 'amb';
  if (h.prof >= 15) return 'pro';
  return 'tra';
};
// ¿el cuerpo técnico conoce su personalidad? (asistente con buen juicio, o lleva tiempo en el club)
G.persKnown = function (p) { var c = G.S.clubs[G.S.user]; return G.sv(c, 'AT', 'jud') + (G.tenOf ? G.tenOf(p) * 3 : 0) + (G.anaQ ? G.anaQ(c) / 2 : 0) >= 12; };

/* ---------- confianza en cancha: pequeño plus/minus temporal ---------- */
G.pfx = function (p) { var x = p.cfx; return x && G.S.day <= x.until ? x.v : 1; };
G.setCfx = function (p, v, days) { p.cfx = { v: 1 + v, until: G.S.day + (days || 21) }; };

/* ---------- reacciones ----------
   Cada opción: efecto sobre moral (m), malestar (u), confianza en cancha (f, en %) y texto, según personalidad. */
G.convR = function (m, u, f, t) { return { m: m, u: u, f: f, t: t }; };
G.CONVS = {
  sequia: {
    subj: function (p, n) { return G.pname(p) + ': ' + n + ' partidos sin goles'; },
    body: function (p, n) { return G.esc(G.fullname(p)) + ' lleva <b>' + n + ' partidos seguidos sin convertir</b> y se lo nota cargado: en las prácticas define apurado. ¿Cómo lo manejás?'; },
    opts: [['Bancarlo en público', 'back'], ['Exigirle más en privado', 'demand'], ['Darle un descanso', 'rest'], ['Trabajo específico de definición (1 h)', 'drill']],
    r: {
      back: { pro: G.convR(6, -1, 3, 'Agradeció el respaldo y dijo que el gol va a llegar.'), amb: G.convR(7, -1, 3, 'Se sintió respaldado: quiere devolverlo con goles.'), sen: G.convR(12, -2, 6, 'El respaldo público le sacó un peso de encima.'), tem: G.convR(6, -1, 3, 'Le gustó que lo defiendas ante la prensa.'), lid: G.convR(2, 0, 1, 'Lo agradeció, aunque no lo necesitaba.'), tra: G.convR(4, -1, 2, 'Lo tomó con calma.') },
      demand: { pro: G.convR(2, 0, 4, 'Entendió el mensaje y se quedó a practicar después del entrenamiento.'), amb: G.convR(3, 0, 6, 'Lo picaste: quiere demostrarte que se equivoca.'), sen: G.convR(-10, 2, -5, 'Se fue callado. La exigencia lo cargó todavía más.'), tem: G.convR(-8, 2, -3, 'Se enojó: "¿Ahora la culpa es mía?". Hubo un cruce fuerte.'), lid: G.convR(4, 0, 4, 'Te escuchó de igual a igual y asumió la responsabilidad.'), tra: G.convR(0, 0, 2, 'Asintió sin mucha reacción.') },
      rest: { pro: G.convR(0, 0, 3, 'Aceptó el descanso para despejarse.'), amb: G.convR(-8, 2, -2, 'No le gustó nada: siente que le sacás el puesto.'), sen: G.convR(4, 0, 3, 'Le vino bien correrse del foco un partido.'), tem: G.convR(-5, 1, -1, 'Lo tomó como un castigo.'), lid: G.convR(-3, 1, 0, 'Cree que tiene que estar en las malas.'), tra: G.convR(1, 0, 2, 'Le pareció bien.') },
      drill: { pro: G.convR(5, -1, 6, 'Se entregó al trabajo de definición: mejora la confianza frente al arco.'), amb: G.convR(4, 0, 5, 'Se quedó horas pateando al arco.'), sen: G.convR(3, 0, 4, 'El trabajo específico lo ayudó a recuperar sensaciones.'), tem: G.convR(0, 0, 3, 'Hizo el trabajo a desgano, pero algo sirvió.'), lid: G.convR(3, 0, 4, 'Lo encaró con seriedad.'), tra: G.convR(2, 0, 4, 'Trabajó tranquilo y mejoró.') }
    }
  },
  racha: {
    subj: function (p) { return G.pname(p) + ' está en un mal momento'; },
    body: function (p, n) { return G.esc(G.fullname(p)) + ' viene de varios partidos flojos (promedio <b>' + n.toFixed(1) + '</b> en los últimos). El asistente cree que conviene hablar con él.'; },
    opts: [['Hablar para levantarlo', 'talk'], ['Exigirle que recupere el nivel', 'demand'], ['Avisarle que va a perder el puesto', 'warn'], ['No decirle nada', 'ignore']],
    r: {
      talk: { pro: G.convR(5, -1, 3, 'Valoró la charla.'), amb: G.convR(4, 0, 3, 'Te escuchó, aunque lo que quiere es jugar.'), sen: G.convR(10, -2, 5, 'La charla le hizo muy bien: necesitaba sentir confianza.'), tem: G.convR(4, 0, 2, 'Se calmó.'), lid: G.convR(2, 0, 2, 'Agradeció el gesto.'), tra: G.convR(3, 0, 2, 'Bien.') },
      demand: { pro: G.convR(1, 0, 4, 'Reconoció que no está bien y se puso a trabajar.'), amb: G.convR(2, 0, 5, 'Te va a demostrar que puede.'), sen: G.convR(-8, 1, -4, 'Le pesó la exigencia.'), tem: G.convR(-6, 2, -2, 'Discutieron: no le gustó el tono.'), lid: G.convR(3, 0, 4, 'Asumió la responsabilidad frente al grupo.'), tra: G.convR(0, 0, 2, 'Sin cambios.') },
      warn: { pro: G.convR(-2, 0, 4, 'Entendió la advertencia.'), amb: G.convR(-4, 1, 6, 'Se lo tomó como un desafío.'), sen: G.convR(-12, 2, -5, 'Quedó muy golpeado.'), tem: G.convR(-10, 3, -2, 'Explotó: "Si no confía en mí, que me saque".'), lid: G.convR(-3, 1, 3, 'No le gustó, pero lo aceptó.'), tra: G.convR(-2, 0, 3, 'Lo aceptó.') },
      ignore: { pro: G.convR(0, 0, 0, 'Siguió trabajando como siempre.'), amb: G.convR(0, 0, 0, 'Sigue igual.'), sen: G.convR(-4, 1, -2, 'Siente que nadie se fija en él.'), tem: G.convR(0, 0, 0, 'Sigue igual.'), lid: G.convR(0, 0, 1, 'Lo resolverá solo.'), tra: G.convR(0, 0, 0, 'Sigue igual.') }
    }
  },
  momento: {
    subj: function (p) { return G.pname(p) + ' está en su mejor momento'; },
    body: function (p, n) { return G.esc(G.fullname(p)) + ' viene rindiendo a gran nivel (promedio <b>' + n.toFixed(1) + '</b>). La prensa ya habla de él. ¿Le decís algo?'; },
    opts: [['Felicitarlo en público', 'praise'], ['Pedirle que no se relaje', 'humble'], ['No decir nada', 'quiet']],
    r: {
      praise: { pro: G.convR(5, 0, 2, 'Lo agradeció con humildad.'), amb: G.convR(6, 0, 1, 'Le encantó... y ya piensa en un contrato mejor.'), sen: G.convR(9, -1, 4, 'Se siente valorado: juega más suelto.'), tem: G.convR(6, 0, -3, 'Se agrandó un poco: en la práctica ya no corre igual.'), lid: G.convR(4, 0, 2, 'Lo compartió con el grupo.'), tra: G.convR(3, 0, 2, 'Bien.') },
      humble: { pro: G.convR(2, 0, 4, 'Sabe que tiene que seguir así.'), amb: G.convR(1, 0, 3, 'Lo tomó como un desafío.'), sen: G.convR(-4, 0, -1, 'Esperaba un reconocimiento.'), tem: G.convR(0, 0, 4, 'Bajó a tierra. Justo a tiempo.'), lid: G.convR(1, 0, 3, 'Coincide.'), tra: G.convR(0, 0, 2, 'Bien.') },
      quiet: { pro: G.convR(0, 0, 1, 'Sigue igual.'), amb: G.convR(-2, 0, 0, 'Esperaba algo más.'), sen: G.convR(-2, 0, 0, 'Esperaba algo más.'), tem: G.convR(0, 0, 0, 'Sigue igual.'), lid: G.convR(0, 0, 1, 'Sigue igual.'), tra: G.convR(0, 0, 1, 'Sigue igual.') }
    }
  },
  vuelta: {
    subj: function (p) { return 'Vuelve ' + G.pname(p) + ' tras una lesión larga'; },
    body: function (p, n) { return G.esc(G.fullname(p)) + ' tiene el alta después de <b>' + n + ' días</b> afuera. Las primeras semanas el riesgo de recaída es alto. ¿Cómo lo reincorporás?'; },
    opts: [['Volver de a poco, sin apuro', 'slow'], ['Tirarlo al ruedo enseguida', 'full'], ['Plan con el preparador físico (1 h)', 'plan']],
    r: {
      slow: { pro: G.convR(3, 0, 0, 'Entiende que es lo mejor.'), amb: G.convR(-5, 1, 0, 'Quiere jugar ya: se le hace eterno.'), sen: G.convR(4, 0, 2, 'Le da tranquilidad.'), tem: G.convR(-3, 1, 0, 'Se impacienta.'), lid: G.convR(0, 0, 0, 'Lo acepta.'), tra: G.convR(2, 0, 0, 'Lo acepta.') },
      full: { pro: G.convR(3, 0, 0, 'Está listo.'), amb: G.convR(8, -1, 2, 'Feliz de volver enseguida.'), sen: G.convR(-2, 0, -2, 'No se siente del todo seguro.'), tem: G.convR(5, 0, 1, 'Contento.'), lid: G.convR(4, 0, 1, 'Contento.'), tra: G.convR(2, 0, 0, 'Bien.') },
      plan: { pro: G.convR(5, 0, 2, 'Cumple el plan al pie de la letra.'), amb: G.convR(1, 0, 1, 'Lo sigue, aunque quiere jugar.'), sen: G.convR(6, 0, 3, 'Se siente cuidado.'), tem: G.convR(0, 0, 1, 'Lo sigue a medias.'), lid: G.convR(3, 0, 1, 'Lo sigue.'), tra: G.convR(3, 0, 1, 'Lo sigue.') }
    }
  },
  libre: {
    opts: [['Elogiar su trabajo', 'praise'], ['Exigirle más', 'demand'], ['Preguntarle cómo está', 'ask'], ['Hablar de su futuro en el club', 'future']],
    r: {
      praise: { pro: G.convR(3, 0, 1, 'Lo agradeció.'), amb: G.convR(3, 0, 1, 'Le gustó.'), sen: G.convR(6, -1, 2, 'Le hizo muy bien.'), tem: G.convR(3, 0, 0, 'Le gustó.'), lid: G.convR(2, 0, 1, 'Lo agradeció.'), tra: G.convR(2, 0, 1, 'Bien.') },
      demand: { pro: G.convR(0, 0, 3, 'Entendió.'), amb: G.convR(1, 0, 3, 'Va a demostrarte que puede más.'), sen: G.convR(-6, 1, -2, 'Quedó tocado.'), tem: G.convR(-5, 1, -1, 'No le gustó el tono.'), lid: G.convR(1, 0, 2, 'Te escuchó.'), tra: G.convR(0, 0, 1, 'Asintió.') },
      ask: { pro: G.convR(2, -1, 0, 'Charlaron un rato.'), amb: G.convR(1, -1, 0, 'Te contó que quiere más minutos.'), sen: G.convR(5, -1, 1, 'Se abrió: necesitaba hablar.'), tem: G.convR(2, -1, 0, 'Se descargó.'), lid: G.convR(3, -1, 0, 'Te contó cómo ve al grupo.'), tra: G.convR(2, -1, 0, 'Todo bien.') },
      future: { pro: G.convR(3, -1, 0, 'Le gustó saber que contás con él.'), amb: G.convR(2, 0, 0, 'Quiere saber cuándo se habla de su contrato.'), sen: G.convR(4, -1, 1, 'Le dio tranquilidad.'), tem: G.convR(2, 0, 0, 'Bien.'), lid: G.convR(3, -1, 0, 'Se siente parte del proyecto.'), tra: G.convR(2, 0, 0, 'Bien.') }
    }
  }
};
G.talkApply = function (p, kind, k) {
  var T = G.CONVS[kind], ty = G.persOf(p), r = T.r[k] && T.r[k][ty];
  if (!r) return 'Opción no válida.';
  p.morale = G.clamp(p.morale + r.m, 5, 100);
  p.unhappy = Math.max(0, (p.unhappy || 0) + r.u);
  if (r.f) G.setCfx(p, r.f / 100, kind === 'vuelta' ? 28 : 21);
  if (kind === 'momento' && k === 'praise' && ty === 'amb') p.raiseHint = G.S.day;
  if (kind === 'vuelta') p.retPlan = k;
  if (ty === 'tem' && r.m <= -5 && G.vestState) G.vestState().auth = Math.max(0, G.vestState().auth - 2);
  p.talkLog = (p.talkLog || []).concat([[G.S.day, kind, k, r.m]]).slice(-6);
  return G.fullname(p) + ': ' + r.t;
};
// riesgo de recaída según cómo lo reincorporaste
(function () {
  var base = G.relapseF;
  G.relapseF = function (p) { var f = base(p); if (f > 1 && p.retPlan) f *= p.retPlan === 'full' ? 1.35 : p.retPlan === 'plan' ? 0.55 : 0.8; return f; };
  var inj = G.injure;
  G.injure = function (p) { var r = inj.apply(this, arguments); if (p.inj) { p.injLen = p.inj.d; p.retPlan = null; } return r; };
})();
G.talkOpen = function (p, kind, n) {
  var T = G.CONVS[kind], ty = G.persOf(p), known = G.persKnown(p);
  var hint = known ? '<p class="small mute">El asistente lo conoce: es un jugador <b>' + G.PERS[ty].n.toLowerCase() + '</b>. ' + G.PERS[ty].d + '</p>' : '<p class="small mute">Todavía no sabés bien cómo reacciona: el asistente no lo conoce lo suficiente.</p>';
  G.msg('Asistente', T.subj(p, n), T.body(p, n) + hint, true, { pid: p.id, act: 'opt', fn: 'talk', kind: kind, opts: T.opts });
  p.talkDay = G.S.day;
};
G.OPTH.talk = function (m, k) {
  var S = G.S, p = S.players[m.pid];
  if (!p || p.club !== S.user) return { txt: 'El jugador ya no está en el club.' };
  if ((k === 'drill' || k === 'plan') && G.agendaLeft) { if (G.agendaLeft() < 1) return { err: 'No te quedan horas en la agenda esta semana (cuesta 1 h).' }; G.agendaState().used += 1; }
  return { txt: G.talkApply(p, m.kind, k) };
};

/* ---------- detección semanal ---------- */
G.talkWeek = function (c) {
  var S = G.S; if (c.id !== S.user) return;
  var sent = 0;
  G.squadOf(c).forEach(function (p) {
    if (sent >= 1 || (p.loan && p.club !== c.id)) return;
    if (p.talkDay && S.day - p.talkDay < 21) return;
    // vuelta de lesión larga
    if (!p.inj && p.retDay != null && S.day - p.retDay <= 7 && (p.injLen || 0) >= 28 && p.retTalk !== p.retDay) { p.retTalk = p.retDay; G.talkOpen(p, 'vuelta', p.injLen); sent++; return; }
    var att = ['DC', 'ED', 'EI', 'MCO'].indexOf(p.pos) >= 0, dr = G.drought(p);
    if (att && dr >= 5 && dr !== p.drAsk) { p.drAsk = dr; G.talkOpen(p, 'sequia', dr); sent++; return; }
    var lr = G.lastRatings(p, 4);
    if (lr.length >= 4) {
      var avg = lr.reduce(function (a, b) { return a + b; }, 0) / 4;
      if (avg < 6.0 && !(p.formAsk > S.day - 60)) { p.formAsk = S.day; G.talkOpen(p, 'racha', avg); sent++; return; }
      if (avg >= 7.0 && !(p.formAsk > S.day - 60)) { p.formAsk = S.day; G.talkOpen(p, 'momento', avg); sent++; }
    }
  });
};
G.WEEKLY = G.WEEKLY || []; G.WEEKLY.push(G.talkWeek);

/* ---------- conversación libre desde la ficha (una por jugador cada dos semanas) ---------- */
G.PLAYER_EXTRA = G.PLAYER_EXTRA || [];
G.PLAYER_EXTRA.push(function (p, mine) {
  if (!mine) return '';
  var S = G.S, ty = G.persOf(p), known = G.persKnown(p), wait = p.freeTalk && S.day - p.freeTalk < 14;
  return '<div class="box" style="margin-top:10px"><h3>Hablar con él</h3><p class="small" style="margin-top:0">Personalidad: <b>' + (known ? G.PERS[ty].n : 'todavía no la conocés') + '</b>' + (known ? ' · ' + G.PERS[ty].d : '') + '</p>' +
    (wait ? '<p class="small mute">Ya hablaste con él hace poco.</p>' : '<div class="row" style="flex-wrap:wrap;gap:6px">' + G.CONVS.libre.opts.map(function (o) { return '<button data-talk="' + o[1] + '" data-tp="' + p.id + '">' + o[0] + '</button>'; }).join('') + '</div>') +
    (p.talkLog && p.talkLog.length ? '<p class="small mute" style="margin-bottom:0">Última charla: ' + G.fmtDate(p.talkLog[p.talkLog.length - 1][0]) + (p.talkLog[p.talkLog.length - 1][3] >= 0 ? ' (le cayó bien)' : ' (le cayó mal)') + '</p>' : '') + '</div>';
});
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('[data-talk]'); if (!b) return;
  var p = G.S.players[+b.dataset.tp]; if (!p) return;
  p.freeTalk = G.S.day;
  var t = G.talkApply(p, 'libre', b.dataset.talk);
  U.toast(G.esc(t), 3500); U.player(p.id);
});
