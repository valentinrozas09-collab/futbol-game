/* Cuerpo técnico ampliado: entrenador de arqueros, analista táctico, psicólogo deportivo y director deportivo,
   personalidad de cada integrante (cambia cómo trabaja), responsabilidades que se pueden delegar y un segundo
   entrenador (el asistente técnico) que recomienda alineaciones y cambios. */

Object.assign(G.STAFF_ROLES, {
  EA: { n: 'Entrenador de arqueros', a: { gk: 'Entrenamiento de arqueros', ubi: 'Ubicación y salidas' }, fx: 'Desarrolla a los arqueros y mejora su ubicación en los partidos.' },
  AN: { n: 'Analista táctico', a: { riv: 'Análisis de rivales', dat: 'Análisis de rendimiento' }, fx: 'Estudia a los rivales (informe previo más preciso) y tus propios partidos (datos para corregir).' },
  PS: { n: 'Psicólogo deportivo', a: { conf: 'Confianza', grp: 'Manejo de grupo' }, fx: 'Ayuda a los jugadores con la confianza baja, calma los nervios en los partidos grandes y baja los conflictos.' },
  DD: { n: 'Director deportivo', a: { neg: 'Negociación', plan: 'Planificación', red: 'Red de contactos' }, fx: 'Negocia fichajes y contratos, recomienda refuerzos y puede encargarse de las renovaciones.' }
});
G.ROLE_KEYS = Object.keys(G.STAFF_ROLES);
// los clubes chicos de la máquina no tienen todos los puestos (el usuario puede contratar cualquiera)
G.ROLE_MIN = { AN: 40, PS: 52, DD: 45 };
G.roleOptional = function (c, r) { return c.id !== G.S.user && G.ROLE_MIN[r] && c.rep < G.ROLE_MIN[r]; };

/* ---------- Personalidad ---------- */
G.STAFF_PER = {
  'Exigente': 'Rinde más en su área (técnica, físico, arqueros); si trabaja con los jugadores, los menos profesionales se cansan de él.',
  'Paciente': 'Trabaja muy bien con los juveniles; con los veteranos rinde lo normal.',
  'Metódico': 'Ordenado: más precisión en los informes y más prevención de lesiones.',
  'Ambicioso': 'Mejora rápido, pero si se destaca otro club puede ir a buscarlo.',
  'Leal': 'Pide menos para renovar y no se va aunque lo tienten.'
};
G.STAFF_PER_K = Object.keys(G.STAFF_PER);
(function () {
  var base = G.newStaff;
  G.newStaff = function (role, q) { var s = base(role, q); s.per = G.pick(G.STAFF_PER_K); return s; };
  var baseSv = G.sv;
  G.sv = function (c, role, k) {
    var v = baseSv(c, role, k); if (!c) return v;
    var s = G.staffOf(c, role); if (!s || !s.per) return v;
    if (s.per === 'Exigente' && (k === 'fis' || k === 'tec' || k === 'men' || k === 'gk')) v += 1;
    else if (s.per === 'Paciente' && k === 'yth') v += 2;
    else if (s.per === 'Metódico' && (k === 'prev' || k === 'riv' || k === 'jud' || k === 'jca' || k === 'dat')) v += 1;
    return Math.min(22, v);
  };
  var baseD = G.demand;
  G.demand = function (p, club, role) { var d = baseD(p, club, role); return club && club.id === G.S.user && G.staffOf(club, 'DD') ? d * G.ddNegF(club) : d; }; // el director deportivo negocia los sueldos
  var baseDem = G.staffDemand;
  G.staffDemand = function (s, c) { var d = baseDem(s, c); return s.per === 'Leal' && s.club === c.id ? Math.round(d * 0.9 / 100) * 100 : d; };
})();
G.staffMigrate = function () {
  var S = G.S;
  Object.values(S.staff).forEach(function (s) { if (!s.per) s.per = G.STAFF_PER_K[s.id % G.STAFF_PER_K.length]; });
  S.deleg = S.deleg || { cambios: false, renov: false, refuerzos: true };
  G.initStaff(); // cubre los puestos nuevos (respetando los opcionales) y completa la bolsa de candidatos
};

/* ---------- Efectos ---------- */
// calidad del analista (0 si no hay): suma a la lectura del rival
G.anaQ = function (c) { var s = c && G.staffOf(c, 'AN'); return s ? Math.max(0, G.sv(c, 'AN', 'riv') - 4) / 3 : 0; };
// arquero: más desarrollo con un buen entrenador de arqueros
G.gkCoachF = function (c, p) { return p.pos === 'POR' ? 0.8 + G.sv(c, 'EA', 'gk') / 50 : 1; };
// arquero: ubicación en el partido
G.gkPosF = function (c) { return 0.96 + G.sv(c, 'EA', 'ubi') / 250; };
// director deportivo: lo que se paga de menos (o de más) en traspasos y sueldos
G.ddNegF = function (c) { return G.clamp(1 - (G.sv(c, 'DD', 'neg') - 8) / 120, 0.9, 1.03); };
// psicólogo: cada semana sube la moral de los que están bajos y desactiva tensiones
G.psyWeek = function (c) {
  var s = G.staffOf(c, 'PS'); if (!s) return;
  var conf = G.sv(c, 'PS', 'conf'), grp = G.sv(c, 'PS', 'grp'), helped = 0;
  G.squadOf(c).forEach(function (p) {
    if (p.morale < 50) { p.morale = Math.min(60, p.morale + (conf - 4) * 0.35); helped++; }
    if (p.unhappy && G.rand() < grp / 60) p.unhappy = Math.max(0, p.unhappy - 1);
    if (p.slump && G.rand() < conf / 50) p.slump = Math.max(0, p.slump - 1);
  });
  return helped;
};
// psicólogo: los nervios de un partido grande pesan menos
G.psyNerveF = function (c) { return 1 - Math.max(0, G.sv(c, 'PS', 'conf') - 5) / 30; };
// el exigente cansa a los poco profesionales
G.demandingWeek = function (c) {
  ['ET', 'PF', 'AT'].forEach(function (r) {
    var s = G.staffOf(c, r); if (!s || s.per !== 'Exigente') return;
    G.squadOf(c).forEach(function (p) { if (p.hid && p.hid.prof < 9) p.morale = Math.max(5, p.morale - 0.6); });
  });
};

/* ---------- Segundo entrenador: recomendaciones ---------- */
// cambios en el once que sugiere el asistente: cansados o en mal momento por alguien del banco en mejor estado
G.atRecommend = function (c) {
  var S = G.S, jud = G.sv(c, 'AT', 'jud'), out = [], used = {};
  var bench = G.squadOf(c).filter(function (p) { return G.available(p) && !c.xi.some(function (s) { return s.id === p.id; }); });
  c.xi.forEach(function (s) {
    var p = S.players[s.id]; if (!p || s.pos === 'POR' && p.cond >= 60) return;
    var form = G.recentForm ? G.recentForm(p) : null;
    var why = p.cond < 74 ? 'llega con ' + Math.round(p.cond) + '% de físico' : jud >= 11 && form != null && form < 6.1 ? 'viene rindiendo poco (' + form.toFixed(1) + ' de promedio)' : jud >= 13 && (p.load || 0) > 85 ? 'está sobrecargado' : null;
    if (!why) return;
    var cur = G.ovrAt(p, s.pos) * (0.6 + p.cond / 250);
    var alt = bench.filter(function (q) { return !used[q.id] && q.cond >= 85; }).map(function (q) { return { q: q, v: G.ovrAt(q, s.pos) * (0.6 + q.cond / 250) }; })
      .sort(function (a, b) { return b.v - a.v; })[0];
    if (!alt || alt.v < cur * (jud >= 12 ? 0.97 : 0.93)) return;
    used[alt.q.id] = 1;
    out.push({ out: p.id, inn: alt.q.id, pos: s.pos, why: why });
  });
  return out.slice(0, jud >= 14 ? 3 : 2);
};
G.atApply = function (c, recs) {
  recs.forEach(function (r) {
    var sl = c.xi.filter(function (s) { return s.id === r.out; })[0]; if (!sl) return;
    sl.id = r.inn; delete sl.orig;
    c.bench = (c.bench || []).filter(function (x) { return x !== r.inn; });
    if (c.bench.indexOf(r.out) < 0 && c.bench.length < 9) c.bench.push(r.out);
  });
};
U.atRecHtml = function (c) {
  var S = G.S, recs = G.atRecommend(c); if (!recs.length) return '';
  var at = G.staffOf(c, 'AT');
  return '<div class="note" style="margin-top:10px"><b>' + (at ? G.esc(at.fn + ' ' + at.ln) : 'El asistente') + ' recomienda:</b><ul style="margin:6px 0">' + recs.map(function (r) {
    return '<li>' + G.esc(G.pname(S.players[r.out])) + ' ' + r.why + ': que entre ' + G.esc(G.pname(S.players[r.inn])) + ' (' + r.pos + ').</li>';
  }).join('') + '</ul><button class="small" id="atap">Aplicar recomendaciones</button></div>';
};
U.atRecBind = function (c, again) {
  var b = $('#atap'); if (!b) return;
  b.onclick = function () { G.atApply(c, G.atRecommend(c)); U.toast('Cambios aplicados al once.'); if (again) again(); };
};
// durante el partido: una sugerencia de cambio (si no delegaste los cambios)
G.atLiveTip = function (m, side) {
  if (!side.user || side.autoSubs || side.atTip || m.min < 58 || side.subs >= 5) return;
  var tired = side.on.filter(function (s) { return s.pos !== 'POR' && s.cond < 64; }).sort(function (a, b) { return a.cond - b.cond; })[0];
  if (!tired) return;
  var inId = m.bestBench(side, tired.pos); if (inId == null) return;
  side.atTip = true;
  m.log(m.min, side.idx, 'info', 'Tu asistente sugiere: sacar a ' + m.nm(tired) + ' (físico ' + Math.round(tired.cond) + '%) y que entre ' + G.esc(G.pname(G.S.players[inId])) + '.');
};

/* ---------- Director deportivo ---------- */
G.ddRecommend = function (c) {
  var S = G.S, plan = G.sv(c, 'DD', 'plan'), red = G.sv(c, 'DD', 'red');
  // posición más floja del once comparada con el resto de la categoría
  var lines = ['POR', 'DFC', 'LD', 'LI', 'MC', 'MCO', 'MD', 'MI', 'DC'], weak = [];
  lines.forEach(function (pos) {
    var mine = G.squadOf(c).filter(function (p) { return p.pos === pos; }).map(G.ovr).sort(function (a, b) { return b - a; })[0] || 0;
    weak.push({ pos: pos, v: mine });
  });
  var avg = G.clubStrength(c);
  weak.sort(function (a, b) { return a.v - b.v; });
  var targets = weak.filter(function (w) { return w.v < avg - (plan >= 12 ? 1 : 3); }).slice(0, plan >= 14 ? 3 : 2);
  var budget = c.tBud, recs = [];
  targets.forEach(function (w) {
    var cands = Object.values(S.players).filter(function (p) {
      if (p.club === c.id || p.pos !== w.pos || p.loan || p.age > 31 || p.leaveDay) return false;
      var cl = p.club >= 0 ? S.clubs[p.club] : null;
      if (cl && Math.abs(cl.div - c.div) > (red >= 12 ? 2 : 1) && cl.div !== 2) return false;
      if (cl && cl.div === 2 && red < 10) return false;
      return G.ovr(p) > w.v + 2 && p.value <= Math.max(budget, 0) * 1.1 && G.interest(p, c);
    }).sort(function (a, b) { var k = G.idtOf ? G.idtOf(c).k : null, f = function (p) { return k && G.styleFit ? G.styleFit(p, k) * 3 : 0; }; return (G.ovr(b) - b.value / 2e6 + f(b)) - (G.ovr(a) - a.value / 2e6 + f(a)); }).slice(0, 2);
    cands.forEach(function (p) { recs.push({ pid: p.id, pos: w.pos, need: w.v }); });
  });
  return { targets: targets, recs: recs };
};
G.ddReport = function (c) {
  var dd = G.staffOf(c, 'DD'); if (!dd || (G.S.deleg && !G.S.deleg.refuerzos)) return;
  var r = G.ddRecommend(c), S = G.S;
  if (!r.targets.length) { G.msg(G.esc(dd.fn + ' ' + dd.ln), 'Director deportivo: el plantel está cubierto', 'Revisé el plantel: no veo un puesto que necesite un refuerzo urgente para la categoría. Si aparece una oportunidad, te aviso.', false, { tag: 'dd' }); return; }
  var body = 'Antes del mercado revisé el plantel. Los puestos más flojos para lo que pide la categoría: <b>' + r.targets.map(function (t) { return t.pos; }).join(', ') + '</b>.';
  body += r.recs.length ? '<br><br>Opciones que entran en el presupuesto (' + G.money(c.tBud) + '):<ul>' + r.recs.map(function (x) { var p = S.players[x.pid], cl = p.club >= 0 ? S.clubs[p.club].n : 'libre'; return '<li><a data-p="' + p.id + '">' + G.esc(G.fullname(p)) + '</a> (' + x.pos + ', ' + p.age + ' años, ' + G.esc(cl) + ') · valor ' + G.money(p.value) + '</li>'; }).join('') + '</ul>' : '<br><br>Con el presupuesto actual no encontré opciones mejores que lo que tenemos.';
  G.msg(G.esc(dd.fn + ' ' + dd.ln), 'Director deportivo: refuerzos recomendados', body, false, { tag: 'dd' });
};
// renovaciones delegadas: el director deportivo arregla a los que juegan, dentro de la masa salarial
G.ddRenew = function (c) {
  var S = G.S, dd = G.staffOf(c, 'DD'); if (!dd || !S.deleg || !S.deleg.renov) return;
  var done = [], fail = [];
  G.squadOf(c).filter(function (p) { return p.contract && p.contract.years <= 1 && !p.loan; }).forEach(function (p) {
    var ri = G.ROLES.indexOf(p.contract.role);
    if (ri > 2 || p.age >= 34) return; // suplentes, promesas y veteranos: lo decidís vos
    var need = Math.round(G.demand(p, c, p.contract.role) / 100) * 100;
    if (!G.interest(p, c) || G.wageBill(c) - p.contract.wage + need > c.wBud) { fail.push(p); return; }
    p.contract.wage = need; p.contract.years = p.age >= 31 ? 2 : 3; done.push(p);
  });
  if (done.length || fail.length) G.msg(G.esc(dd.fn + ' ' + dd.ln), 'Renovaciones', (done.length ? 'Renové a: ' + done.map(function (p) { return '<a data-p="' + p.id + '">' + G.esc(G.fullname(p)) + '</a> (' + G.money(p.contract.wage) + '/sem)'; }).join(', ') + '.' : '') + (fail.length ? ' No pude cerrar a ' + fail.map(function (p) { return G.esc(G.fullname(p)); }).join(', ') + ' (no entran en la masa salarial o no quieren seguir).' : ''), !!fail.length, { tag: 'dd' });
};
// el ambicioso que se destaca: lo vienen a buscar
G.staffPoach = function () {
  var S = G.S, c = S.clubs[S.user]; if (!c) return;
  G.ROLE_KEYS.forEach(function (r) {
    var s = G.staffOf(c, r);
    if (!s || s.per !== 'Ambicioso' || G.staffQ(s) < 12.5 || G.rand() > 0.35) return;
    var big = S.clubs.filter(function (x) { return x.rep > c.rep + 5 && x.id !== c.id; }); if (!big.length) return;
    var b = G.pick(big);
    G.msg(G.esc(s.fn + ' ' + s.ln), b.n + ' quiere a tu ' + G.STAFF_ROLES[r].n.toLowerCase(), G.esc(s.fn + ' ' + s.ln) + ' recibió una propuesta de <b>' + G.esc(b.n) + '</b>. Te avisa antes de decidir: con una mejora se queda.', true,
      { act: 'opt', fn: 'poach', sid: s.id, buyer: b.id, opts: [['Mejorarle el sueldo un 30% (se queda)', 'raise'], ['Dejarlo ir (pagan una compensación)', 'let']] });
  });
};
G.OPTH.poach = function (m, k) {
  var S = G.S, c = S.clubs[S.user], s = S.staff[m.sid];
  if (!s || s.club !== c.id) return { txt: 'Ya no trabaja en el club.' };
  if (k === 'raise') {
    var nw = Math.round(s.wage * 1.3 / 100) * 100;
    if (G.wageBill(c) - s.wage + nw > c.wBud) return { err: 'Superaría la masa salarial: ajustá el presupuesto en Finanzas.' };
    s.wage = nw; s.years = Math.max(s.years, 2);
    return { txt: s.fn + ' ' + s.ln + ' se queda con ' + G.money(nw) + '/sem.' };
  }
  var fee = s.wage * 20; G.income(c, 'Ventas', fee);
  delete c.staff[s.role]; s.club = m.buyer; s.years = 3;
  var b = S.clubs[m.buyer]; var old = G.staffOf(b, s.role); if (old) { old.club = -1; } b.staff[s.role] = s.id;
  return { txt: s.fn + ' ' + s.ln + ' se fue a ' + b.n + '. Compensación: ' + G.money(fee) + '. El puesto quedó vacante.' };
};

/* ---------- Ganchos ---------- */
G.WEEKLY = G.WEEKLY || []; G.DAILY = G.DAILY || []; G.SEASON_END = G.SEASON_END || [];
G.WEEKLY.push(function (c) { G.psyWeek(c); G.demandingWeek(c); });
G.DAILY.push(function (o) {
  var c = G.S.clubs[G.S.user]; if (!c) return;
  if ((o.m === 12 && o.d === 20) || (o.m === 6 && o.d === 25)) G.ddReport(c);
  if ((o.m === 7 && o.d === 12) || (o.m === 11 && o.d === 20)) G.ddRenew(c);
});
G.SEASON_END.push(function () { G.staffPoach(); Object.values(G.S.staff).forEach(function (s) { if (s.per === 'Ambicioso' && s.age < 50 && s.club >= 0) { var k = G.pick(Object.keys(s.a)); s.a[k] = Math.min(20, s.a[k] + 1); } }); });

/* ---------- Interfaz ---------- */
(function () {
  var baseImp = U.staffImpact;
  U.staffImpact = function (c) {
    var o = baseImp(c), sv = function (r, k) { return G.sv(c, r, k); }, pct = function (x) { var v = Math.round((x - 1) * 100); return (v > 0 ? '+' : '') + v + '%'; };
    o.EA = 'Desarrollo de los arqueros: ' + pct(0.8 + sv('EA', 'gk') / 50) + '. Ubicación en los partidos: ' + pct(G.gkPosF(c)) + '.';
    o.AN = G.staffOf(c, 'AN') ? 'Lectura del rival: +' + G.anaQ(c).toFixed(1) + ' puntos en el informe previo. ' + (sv('AN', 'dat') >= 10 ? 'Agrega datos propios al análisis después de cada partido.' : 'Con análisis de rendimiento 10 o más, suma datos propios al análisis de cada partido.') : 'Sin analista: el informe del rival depende solo del asistente.';
    o.PS = G.staffOf(c, 'PS') ? 'Moral de los que están bajos: +' + ((sv('PS', 'conf') - 4) * 0.35).toFixed(1) + ' por semana. Nervios en partidos grandes: ' + pct(G.psyNerveF(c)) + '.' : 'Sin psicólogo: los jugadores con la confianza baja se recuperan solos y más lento.';
    o.DD = G.staffOf(c, 'DD') ? 'Traspasos y sueldos: ' + pct(G.ddNegF(c)) + ' sobre lo que pedirían. Informe de refuerzos antes de cada mercado.' : 'Sin director deportivo: negociás vos todo y nadie te recomienda refuerzos.';
    return o;
  };
  var baseV = U.vStaff;
  U.vStaff = function () {
    baseV();
    var S = G.S, c = U.uc(); S.deleg = S.deleg || { cambios: false, renov: false, refuerzos: true };
    var d = S.deleg, has = function (r) { return !!G.staffOf(c, r); };
    var box = '<div class="box" style="margin-bottom:12px"><h3>Responsabilidades</h3><p class="small mute" style="margin-top:0">Qué hacen los integrantes del cuerpo técnico por vos.</p>' +
      '<label class="small" style="display:block"><input type="checkbox" data-dl="xi" ' + (S.autoXI ? 'checked' : '') + '> Asistente técnico: arma la alineación antes de cada partido</label>' +
      '<label class="small" style="display:block"><input type="checkbox" data-dl="cambios" ' + (d.cambios ? 'checked' : '') + '> Asistente técnico: hace los cambios en los partidos en vivo</label>' +
      '<label class="small" style="display:block"><input type="checkbox" data-dl="refuerzos" ' + (d.refuerzos ? 'checked' : '') + (has('DD') ? '' : ' disabled') + '> Director deportivo: informe de refuerzos antes de cada mercado' + (has('DD') ? '' : ' (sin director deportivo)') + '</label>' +
      '<label class="small" style="display:block"><input type="checkbox" data-dl="renov" ' + (d.renov ? 'checked' : '') + (has('DD') ? '' : ' disabled') + '> Director deportivo: renueva a titulares y rotación que vencen (dentro de la masa salarial)' + (has('DD') ? '' : ' (sin director deportivo)') + '</label></div>';
    var v = $('#view'), first = v.querySelector('.box');
    if (first) first.insertAdjacentHTML('beforebegin', box); else v.insertAdjacentHTML('beforeend', box);
    document.querySelectorAll('[data-dl]').forEach(function (i) { i.onchange = function () { if (i.dataset.dl === 'xi') { S.autoXI = i.checked; if (S.autoXI) G.autoLineup(c); } else d[i.dataset.dl] = i.checked; U.toast('Guardado.'); }; });
    // personalidad de cada integrante
    G.ROLE_KEYS.forEach(function (r) {
      var s = G.staffOf(c, r); if (!s) return;
      var btn = v.querySelector('[data-find="' + r + '"]'); if (!btn) return;
      btn.closest('.box').querySelector('h3').insertAdjacentHTML('beforeend', ' <span class="tag" title="' + G.esc(G.STAFF_PER[s.per] || '') + '">' + G.esc(s.per || '') + '</span>');
      btn.closest('.box').querySelector('h3').insertAdjacentHTML('afterend', '<p class="small" style="margin:0 0 6px"><i>' + G.esc(s.per) + ':</i> ' + G.esc(G.STAFF_PER[s.per] || '') + '</p>');
    });
  };
})();
