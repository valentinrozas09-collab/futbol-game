/* Informe del rival con debilidades concretas.
   Antes de cada partido el cuerpo técnico (asistente + analista, o el análisis de la Agenda) arma un informe:
   por dónde ataca el rival, si sus centrales sufren con delanteros rápidos, si presiona fuerte al arranque, si le
   cuesta defender centros, si su volante central pierde pelotas, si su arquero es flojo de lejos. Cuanto mejor
   es el cuerpo técnico, más precisa es la lectura (un informe flojo puede traer datos errados). Podés elegir hasta
   dos puntos para explotar: si la debilidad es real, el plan tiene efecto en el partido; si era un error del
   informe, no rinde nada. */

G.SCOUT_TRAITS = {
  flank: { ex: 'Cerrar esa banda', exd: 'Doblás la marca en ese costado: sus centros y encares rinden menos.' },
  slowcb: { ex: 'Pelotas a la espalda de sus centrales', exd: 'Tus delanteros rápidos buscan el espacio: más pelotas en profundidad.' },
  early: { ex: 'Salida larga los primeros 20 minutos', exd: 'No te roban en la salida mientras dure su presión.' },
  air: { ex: 'Cargar el área con centros', exd: 'Tus centros rinden más contra su defensa.' },
  dm: { ex: 'Presionar a su volante central', exd: 'Más pelotas recuperadas arriba cuando él la tiene.' },
  gk: { ex: 'Rematar de afuera', exd: 'Los remates de media distancia rinden más contra su arquero.' },
  late: { ex: 'Apretar en el segundo tiempo', exd: 'Llegan con poco físico: tu equipo rinde más en el cierre.' }
};
G.EXPLOIT_MAX = 2;

G.repRnd = function (fx, k) { var x = Math.sin((fx.id + 1) * 91.17 + k * 13.37 + G.S.year) * 43758.5453; return x - Math.floor(x); };
// calidad del informe (1-20 aprox.)
G.repQ = function (fx, c) {
  var q = G.sv(c, 'AT', 'jud') + (G.anaQ ? G.anaQ(c) : 0);
  if (G.agendaDone && G.agendaDone('rival', fx)) q = Math.max(q, 16);
  return q;
};
/* rasgos reales del rival */
G.rivalTraits = function (opp, ot, user) {
  var S = G.S, xi = (opp.xi || []).map(function (s) { return { p: S.players[s.id], pos: s.pos }; }).filter(function (x) { return x.p; });
  var out = [];
  var side = function (re) { var v = 0, n = 0; xi.forEach(function (x) { if (re.test(x.pos)) { v += x.p.a.cro + x.p.a.dri + x.p.a.pac; n++; } }); return n ? v / n : 0; };
  var R = side(/^(LD|MD|ED)$/), L = side(/^(LI|MI|EI)$/);
  if (Math.abs(R - L) >= 4) out.push({ k: 'flank', side: R > L ? 'derecha' : 'izquierda', txt: 'Ataca principalmente por la banda ' + (R > L ? 'derecha' : 'izquierda') + '.' });
  var cbs = xi.filter(function (x) { return x.pos === 'DFC'; }).map(function (x) { return x.p; });
  var myFw = user ? (user.xi || []).map(function (s) { return S.players[s.id]; }).filter(function (p) { return p && G.LINE[p.pos] === 'A'; }) : [];
  var fastest = myFw.reduce(function (m, p) { return Math.max(m, p.a.pac); }, 0);
  var slow = cbs.slice().sort(function (a, b) { return a.a.pac - b.a.pac; })[0];
  if (slow && fastest - slow.a.pac >= 4) out.push({ k: 'slowcb', pid: slow.id, txt: 'Sus centrales sufren ante delanteros rápidos (' + G.esc(G.pname(slow)) + ', velocidad ' + Math.round(slow.a.pac) + ').' });
  if (ot.press === 2 || (ot.tempo === 2 && ot.press >= 1)) out.push({ k: 'early', txt: 'Presiona intensamente durante los primeros minutos.' });
  var air = cbs.length ? cbs.reduce(function (s, p) { return s + (p.a.hea + p.a.jmp) / 2; }, 0) / cbs.length : 12;
  if (air < 11.5 || ot.width === 0) out.push({ k: 'air', txt: 'Tiene dificultades para defender centros.' });
  var dm = xi.filter(function (x) { return x.pos === 'MCD' || x.pos === 'MC'; }).map(function (x) { return x.p; }).sort(function (a, b) { return (a.a.pas + a.a.cmp + a.a.dec) - (b.a.pas + b.a.cmp + b.a.dec); })[0];
  if (dm && (dm.a.pas + dm.a.cmp + dm.a.dec) / 3 < 11) out.push({ k: 'dm', pid: dm.id, txt: 'Su mediocampista defensivo (' + G.esc(G.pname(dm)) + ') pierde muchas pelotas bajo presión.' });
  var gk = xi.filter(function (x) { return x.pos === 'POR'; }).map(function (x) { return x.p; })[0];
  if (gk && (gk.a.ref + gk.a.one) / 2 < 11) out.push({ k: 'gk', pid: gk.id, txt: 'Su arquero (' + G.esc(G.pname(gk)) + ') es flojo en los remates de media distancia.' });
  var cond = xi.length ? xi.reduce(function (s, x) { return s + x.p.cond; }, 0) / xi.length : 100;
  if (cond < 84) out.push({ k: 'late', txt: 'Llega con el plantel cansado (físico medio ' + Math.round(cond) + '%): se cae en el cierre.' });
  return out;
};
/* informe tal como lo ve tu cuerpo técnico: puede omitir rasgos reales y, si es flojo, incluir alguno errado */
G.rivalReport = function (fx, c, opp, ot) {
  var q = G.repQ(fx, c), real = G.rivalTraits(opp, ot, c), out = [];
  real.forEach(function (t, i) {
    var pSee = G.clamp(0.25 + q / 22, 0.3, 1);
    if (G.repRnd(fx, i) < pSee) out.push(Object.assign({ real: true, conf: q >= 15 ? 'Seguro' : q >= 10 ? 'Probable' : 'Dudoso' }, t));
  });
  // dato errado: más probable cuanto peor es el informe
  if (q < 11 && G.repRnd(fx, 50) < (11 - q) / 9) {
    var have = real.map(function (t) { return t.k; });
    var fake = Object.keys(G.SCOUT_TRAITS).filter(function (k) { return have.indexOf(k) < 0 && k !== 'slowcb' && k !== 'dm' && k !== 'gk'; });
    if (fake.length) {
      var k = fake[Math.floor(G.repRnd(fx, 51) * fake.length)];
      var txt = { flank: 'Ataca principalmente por la banda ' + (G.repRnd(fx, 52) < 0.5 ? 'derecha' : 'izquierda') + '.', early: 'Presiona intensamente durante los primeros minutos.', air: 'Tiene dificultades para defender centros.', late: 'Llega con el plantel cansado: se cae en el cierre.' }[k];
      out.splice(Math.floor(G.repRnd(fx, 53) * (out.length + 1)), 0, { k: k, txt: txt, real: false, conf: 'Dudoso' });
    }
  }
  return { q: q, list: out };
};

/* ---------- efecto en el partido ---------- */
// exploits reales elegidos por el usuario para este partido
G.exploitsFor = function (fx) {
  var S = G.S, pl = S.plan; if (!pl || pl.fx !== fx.id || !pl.exploit) return null;
  var ex = {}; pl.exploit.forEach(function (e) { if (e.real) ex[e.k] = 1; });
  return ex;
};
G.exGet = function (side, k) { return side && side.ex && side.ex[k]; };

/* ---------- interfaz: se integra en el plan de partido ---------- */
U.reportHtml = function (fx, c, opp, ot) {
  var r = G.rivalReport(fx, c, opp, ot), pl = G.planGet(fx), sel = (pl.exploit || []).map(function (e) { return e.k; });
  var who = (G.staffOf(c, 'AN') ? 'Analista y asistente' : 'Asistente') + (G.agendaDone && G.agendaDone('rival', fx) ? ' (con el análisis de la Agenda)' : '');
  var h = '<div class="box" style="margin-top:12px"><h3>Informe del rival: ' + G.esc(opp.n) + '</h3><p class="small mute" style="margin-top:0">' + who + ' · precisión ' + (r.q >= 15 ? 'alta' : r.q >= 10 ? 'media' : 'baja') + '. Elegí hasta ' + G.EXPLOIT_MAX + ' puntos para explotar en el plan.' + (r.q < 10 ? ' Con una lectura tan floja puede haber datos errados.' : '') + '</p>';
  if (!r.list.length) return h + '<p class="small">No detectamos debilidades claras.' + (r.q < 12 ? ' Un mejor analista o el análisis de la Agenda podrían encontrar algo.' : '') + '</p></div>';
  h += r.list.map(function (t) {
    var T = G.SCOUT_TRAITS[t.k], on = sel.indexOf(t.k) >= 0;
    return '<div style="border-top:1px solid var(--line,#ddd);padding:6px 0"><div class="small">• ' + t.txt + ' <span class="tag">' + t.conf + '</span></div><label class="small"><input type="checkbox" data-ex="' + t.k + '" data-real="' + (t.real ? 1 : 0) + '"' + (on ? ' checked' : '') + '> <b>' + (t.k === 'flank' && t.side ? 'Cerrar su banda ' + t.side : T.ex) + '</b>: ' + T.exd + '</label></div>';
  }).join('');
  return h + '</div>';
};
U.reportBind = function (fx) {
  var pl = G.planGet(fx);
  document.querySelectorAll('[data-ex]').forEach(function (i) {
    i.onchange = function () {
      pl.exploit = pl.exploit || [];
      if (i.checked) {
        if (pl.exploit.length >= G.EXPLOIT_MAX) { i.checked = false; return U.toast('Hasta ' + G.EXPLOIT_MAX + ' puntos: no hay tiempo de preparar más en una semana.'); }
        pl.exploit.push({ k: i.dataset.ex, real: i.dataset.real === '1' });
      } else pl.exploit = pl.exploit.filter(function (e) { return e.k !== i.dataset.ex; });
    };
  });
};
