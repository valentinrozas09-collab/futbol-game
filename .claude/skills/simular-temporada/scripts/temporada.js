/* Juega temporadas completas en memoria. Bloquea el guardado mientras dura: no crea ni pisa partidas.
   Pegar entero en la pantalla de inicio del juego y después:
     await FMtemp.empezar('Godoy Cruz')          partida nueva solo en memoria
     FMtemp.correr({ temporadas: 1 })            corre de fondo
     JSON.stringify(FMtemp.resumen())            avance y resultados
   Recargar la página al terminar: descarta todo y vuelve a habilitar el guardado. */
window.FMtemp = (function () {
  const cola = [], mc = new MessageChannel(); mc.port1.onmessage = () => { const f = cola.shift(); f && f(); };
  const ceder = () => new Promise(r => { cola.push(r); mc.port2.postMessage(0); });
  U.save = () => Promise.resolve(true); U.migrateSlots = () => {};
  const E = { listo: true, errores: [], textos: [], partidos: [], mensajes: {}, opciones: {}, meses: {}, semanas: [], temporadas: [] };
  const nota = (donde, x) => { const t = donde + ': ' + (x && x.message || x) + ' ' + ((x && x.stack || '').split('\n')[1] || '').trim(); const y = E.errores.find(z => z.t === t); if (y) y.n++; else E.errores.push({ t, n: 1, dia: G.fmtDate(G.S.day) + ' ' + G.S.year }); };
  const limpio = h => String(h || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  // foto del estado sin los mensajes ni el azar, para saber si una respuesta cambió algo
  const foto = () => { const S = G.S, a = S.inbox, b = S.news; S.inbox = S.news = null; const j = JSON.stringify(S); S.inbox = a; S.news = b; return j; };
  const clave = m => m.fn || (m.act + (m.vk || m.ck ? '/' + (m.vk || m.ck) : ''));
  function responder(m, elegir) {
    if (m.done) return;
    try {
      if (m.act === 'aioffer') return void G.respondOffer(m.id, 'reject');
      if (m.act === 'pretemp') { m.result = G.applyPreseason('equilibrada'); m.done = true; return; }
      if (!m.opts || !m.opts.length) return;
      const f = m.act === 'vest' ? G.vestAct : m.act === 'opt' ? G.optAct : m.act === 'career' ? G.careerAct : null; if (!f) return;
      const orden = m.opts.map((o, i) => i), ini = elegir(m); orden.unshift(orden.splice(ini, 1)[0]);
      for (const i of orden) {
        const o = m.opts[i]; if (m.act === 'career' && m.ck === 'offer' && o[1] === 'yes') continue; // no cambia de club
        const antes = foto(), r = f.call(G, m, o[1]); if (!m.done) continue;
        const k = clave(m) + ' > ' + o[0], x = E.opciones[k] = E.opciones[k] || { n: 0, sinEfecto: 0 };
        x.n++; if (foto() === antes) x.sinEfecto++;
        return r;
      }
    } catch (x) { nota('Respuesta ' + clave(m), x); }
  }
  async function empezar(nombre) {
    U.startScreen(); await new Promise(r => setTimeout(r, 300));
    const b = [...document.querySelectorAll('[data-pick]')].find(x => G.S.clubs[+x.dataset.pick].n === nombre);
    if (!b) throw new Error('No encontré el club ' + nombre);
    b.click(); document.querySelector('#st').click(); await new Promise(r => setTimeout(r, 500));
    return G.S.clubs[G.S.user].n + ' ' + G.fmtDate(G.S.day) + ' ' + G.S.year;
  }
  function correr(o) {
    o = o || {}; const S = G.S; if (S.user < 0) throw new Error('Primero FMtemp.empezar(club)');
    const vueltas = {}, elegir = o.elegir || (m => { const k = clave(m); vueltas[k] = (vueltas[k] || 0) + 1; return (vueltas[k] - 1) % m.opts.length; }); // alterna las opciones
    const hasta = S.year + (o.temporadas || 1); E.listo = false; S.autoXI = true;
    const vistos = new Set(S.inbox.map(m => m.id)); S.inbox.slice().forEach(m => responder(m, elegir));
    (async () => {
      let guardia = 0;
      while (S.year < hasta && !S.sacked && guardia++ < 380 * (o.temporadas || 1) && E.errores.length < 15) {
        const anio = S.year;
        try {
          for (let v = 0; v < 2; v++) { // puede haber más de un partido pendiente
            const fx = G.userMatchToday(); if (!fx) break;
            const yo = fx.h === S.user ? 0 : 1, m = G.makeMatch(fx, false).runAll();
            if (fx.comp !== 'AMI') { E.partidos.push({ gf: m.score[yo], gc: m.score[1 - yo] }); if (G.matchAnalysis) JSON.stringify(G.matchAnalysis(fx, m)); }
            G.applyResult(fx, m);
          }
        } catch (x) { nota('Partido', x); const fx = G.userMatchToday(); if (fx) { fx.done = true; fx.cancel = true; } }
        try { G.endDay(); } catch (x) { nota('Fin del día', x); }
        const hoy = {};
        S.inbox.filter(m => !vistos.has(m.id)).forEach(m => {
          vistos.add(m.id);
          const quien = Object.values(S.players).some(p => G.fullname(p) === m.from) ? 'jugador' : m.from, kk = quien + ' | ' + (m.act ? clave(m) : 'aviso');
          E.mensajes[kk] = (E.mensajes[kk] || 0) + 1;
          const t = limpio(m.from + ': ' + m.subj + '. ' + m.body);
          if (/undefined|NaN|\[object|\bnull\b/.test(t) && E.textos.length < 20) E.textos.push('Texto roto: ' + t.slice(0, 160));
          if (hoy[t]) E.textos.length < 20 && E.textos.push('Mensaje repetido el mismo día: ' + t.slice(0, 120)); hoy[t] = 1;
          if (m.imp) { const mes = m.day != null ? G.dateOf(m.day).m : 0, km = anio + '-' + mes; E.meses[km] = (E.meses[km] || 0) + 1; }
          responder(m, elegir);
        });
        const c = S.clubs[S.user];
        if (G.dateOf(S.day).wd === 1) {
          const p = G.squadOf(c), prom = f => Math.round(p.reduce((s, x) => s + f(x), 0) / Math.max(1, p.length));
          E.semanas.push({ conf: Math.round(c.conf), moral: prom(x => x.morale), fisico: prom(x => x.cond), lesionados: p.filter(x => x.inj).length, plantel: p.length, caja: Math.round(c.bal / 1000), hinchada: c.fans == null ? null : Math.round(c.fans) });
          if (![c.conf, c.bal].every(isFinite) || p.some(x => !isFinite(x.morale) || !isFinite(x.cond))) nota('Dato inválido', 'confianza, caja, moral o físico');
          if (p.length < 16) nota('Plantel corto', p.length + ' jugadores');
        }
        if (S.year !== anio) { const h = S.manager.hist[S.manager.hist.length - 1]; E.temporadas.push(h ? { anio: h.y, puesto: h.pos, objetivo: h.obj } : { anio }); }
        await ceder();
      }
      E.fin = S.sacked ? 'despedido el ' + G.fmtDate(S.day) + ' ' + S.year : 'hasta el ' + G.fmtDate(S.day) + ' ' + S.year; E.listo = true;
    })();
    return 'corriendo';
  }
  function resumen() {
    const P = E.partidos, n = P.length || 1, s = E.semanas, cada = Math.max(1, Math.ceil(s.length / 12));
    return { listo: E.listo, fecha: G.fmtDate(G.S.day) + ' ' + G.S.year, fin: E.fin, errores: E.errores, textos: E.textos, partidos: P.length, ganados: P.filter(x => x.gf > x.gc).length, empatados: P.filter(x => x.gf === x.gc).length, golesPorPartido: +(P.reduce((a, x) => a + x.gf + x.gc, 0) / n).toFixed(2), temporadas: E.temporadas, avisosImportantesPorMes: E.meses, mensajes: E.mensajes, opciones: E.opciones, evolucion: s.filter((x, i) => i % cada === 0) };
  }
  return { empezar, correr, resumen, estado: E };
})();
