/* Simula partidos con el motor del juego, sin tocar las partidas guardadas. Pegar entero en la página del juego.
   FMbal.control()            control estándar (13 pruebas de 800 partidos)
   FMbal.lote([{nombre,...}]) pruebas propias, de fondo
   JSON.stringify(FMbal.estado)  avance y resultados
   Opciones de una prueba: club, form, t (táctica), n, rivales [{club, form, t}], ajuste(m, i) */
window.FMbal = (function () {
  const cola = [], mc = new MessageChannel(); mc.port1.onmessage = () => { const f = cola.shift(); f && f(); };
  const ceder = () => new Promise(r => { cola.push(r); mc.port2.postMessage(0); }); // no se frena con el panel oculto
  const club = n => { const c = G.S.clubs.find(x => x.n === n); if (!c) throw new Error('No existe el club ' + n); return c; };
  const equipos = {};
  const once = (c, form) => {
    const k = c.id + '|' + form; if (equipos[k]) return equipos[k];
    const campos = ['xi', 'bench', 'tactic', 'captain', 'pk', 'fkt'], antes = campos.map(x => c[x]);
    c.tactic = Object.assign({}, G.PRESETS.Equilibrado, { form }); G.autoLineup(c);
    const L = { xi: c.xi, bench: c.bench, cap: c.captain, pk: c.pk, fkt: c.fkt };
    campos.forEach((x, i) => { c[x] = antes[i]; }); return equipos[k] = L;
  };
  const lado = (c, form, t, usuario) => { const L = once(c, form); return { club: c, xi: L.xi.map(s => Object.assign({}, s)), bench: L.bench.slice(), cap: L.cap, pk: L.pk, fkt: L.fkt, tactic: Object.assign({}, G.PRESETS.Equilibrado, t, { form }), fam: 100, user: usuario, prep: { A: 1, D: 1, P: 1 } }; };
  async function medir(o) {
    const c = club(o.club || 'Godoy Cruz'), form = o.form || '4-2-3-1', N = o.n || 800, semilla = G.seed;
    const riv = o.rivales || Object.values(G.PRESETS).map(t => ({ t }));
    let pts = 0, g = 0, e = 0, gf = 0, gc = 0, fis = 0;
    try {
      for (let i = 0; i < N; i++) {
        if (i % 40 === 0) await ceder();
        const r = riv[i % riv.length], yo = Math.floor(i / riv.length) % 2;
        const a = lado(c, form, o.t || {}, true), b = lado(r.club ? club(r.club) : c, r.form || form, r.t || {}, false);
        const m = new G.Match(yo ? b : a, yo ? a : b, { neutral: true });
        if (o.ajuste) o.ajuste(m, yo);
        m.runAll();
        const x = m.score[yo], y = m.score[1 - yo]; gf += x; gc += y; if (x > y) { g++; pts += 3; } else if (x === y) { e++; pts++; }
        fis += m.sides[yo].on.reduce((s, p) => s + p.cond, 0) / m.sides[yo].on.length;
      }
    } finally { G.seed = semilla; }
    return { pts: +(pts / N).toFixed(2), gana: Math.round(g / N * 100), empata: Math.round(e / N * 100), gf: +(gf / N).toFixed(2), gc: +(gc / N).toFixed(2), fisico: Math.round(fis / N), n: N, margen: +(1.96 * 1.3 / Math.sqrt(N)).toFixed(2) };
  }
  const api = { estado: null, medir };
  api.lote = pruebas => {
    const st = api.estado = { listo: false, total: pruebas.length, res: {} };
    (async () => { for (const p of pruebas) { try { st.res[p.nombre] = await medir(p); } catch (x) { st.res[p.nombre] = { falla: x.message }; } } st.listo = true; })();
    return 'corriendo ' + pruebas.length;
  };
  api.control = n => api.lote([
    ...Object.keys(G.PRESETS).map(k => ({ nombre: 'Estilo ' + k, t: G.PRESETS[k], n })),
    { nombre: 'Solo presión alta', t: { press: 2 }, n },
    { nombre: 'Presión alta + línea baja + pase corto', t: { press: 2, line: 0, pass: 0, width: 2 }, n },
    { nombre: 'Muy defensiva + presión alta + línea baja + contra', t: { ment: 0, press: 2, tempo: 0, width: 2, line: 0, pass: 1, counter: 1 }, n },
    { nombre: 'Muy ofensiva', t: { ment: 4 }, n },
    { nombre: 'Defensores y volantes atrás, delanteros arriba', t: {}, n, ajuste: (m, i) => m.sides[i].on.forEach(s => { if (s.pos !== 'POR') s.ins = G.LINE[s.pos] === 'A' || s.pos === 'MCO' ? 'att' : 'def'; }) }
  ]);
  return api;
})();
