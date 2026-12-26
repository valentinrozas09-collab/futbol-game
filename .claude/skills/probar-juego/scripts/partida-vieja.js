// Prueba de compatibilidad: crea una partida con una versión vieja del juego (sacada del historial de git),
// la juega un tiempo, la guarda y la abre con la versión actual. Después juega el resto de la temporada.
// Uso: node partida-vieja.js [carpeta-de-capturas] [commit-viejo] [días-a-jugar-en-la-vieja]
//   commit-viejo: por defecto, el último commit de hace 7 días o más (si no tiene el juego, el primero que lo tiene).
const { RAIZ, playwright, carpeta, urlJuego, escuchar, cerrar } = require('./comun');
const { execFileSync } = require('child_process'), path = require('path'), fs = require('fs'), os = require('os');
(async () => {
  const out = carpeta('partida-vieja'), errs = [];
  const git = (...a) => execFileSync('git', ['-C', RAIZ, ...a], { encoding: 'utf8' }).trim();
  const tiene = r => { try { git('cat-file', '-e', r + ':index.html'); return true; } catch (e) { return false; } };
  let ref = process.argv[3] || git('rev-list', '-1', '--before=7 days ago', 'HEAD');
  if (!ref || !tiene(ref)) ref = git('log', '--reverse', '--format=%H', '--', 'index.html').split('\n')[0];
  const dias = +(process.argv[4] || 120);
  let resumen = '';
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fubol-vieja-'));
  try {
    git('worktree', 'add', '--detach', tmp, ref);
    const b = await playwright.chromium.launch();
    // 1) versión vieja: partida nueva, jugar unos días, sacar el guardado
    const pv = await b.newPage(); const errsViejo = []; escuchar(pv, errsViejo);
    await pv.goto(urlJuego(tmp)); await pv.waitForSelector('[data-pick]');
    await pv.click('[data-pick="0"]'); await pv.click('#st'); await pv.waitForSelector('#go');
    const guardado = await pv.evaluate(n => {
      const S = G.S; for (let i = 0; i < n; i++) { const u = G.userMatchToday(); if (u) { const m = G.makeMatch(u, false).runAll(); G.applyResult(u, m); } G.endDay(); if (S.sacked) break; }
      return { json: G.pack ? G.pack(S) : JSON.stringify(S), fecha: G.fmtDate ? G.fmtDate(S.day, true) : S.day };
    }, dias);
    await pv.close();
    // 2) versión actual: abrir ese guardado, recorrer pantallas y jugar hasta fin de año
    const pg = await b.newPage({ viewport: { width: 1280, height: 900 } }); escuchar(pg, errs);
    await pg.goto(urlJuego()); await pg.waitForSelector('[data-pick]');
    await pg.evaluate(j => G.U.load(j), guardado.json); await pg.waitForSelector('#go', { timeout: 10000 }).catch(() => errs.push('La versión actual no abrió la partida vieja.'));
    await pg.screenshot({ path: out + '/1_partida_vieja_abierta.png' });
    for (const v of ['plantel', 'tactica', 'calendario', 'torneos', 'fichajes', 'finanzas', 'club', 'inicio']) { await pg.evaluate(v => G.U.go(v), v); await pg.waitForTimeout(150); }
    const fin = await pg.evaluate(() => { const S = G.S, Y = S.year; let g = 0; while (S.year === Y && g++ < 400) { const u = G.userMatchToday(); if (u) { const m = G.makeMatch(u, false).runAll(); G.applyResult(u, m); } G.endDay(); } return { año: S.year, fecha: G.fmtDate(S.day, true) }; });
    await pg.evaluate(() => G.U.go('inicio')); await pg.waitForTimeout(200); await pg.screenshot({ path: out + '/2_despues_de_fin_de_temporada.png' });
    await b.close();
    resumen = 'Versión vieja: ' + ref.slice(0, 7) + (errsViejo.length ? ' (tuvo ' + errsViejo.length + ' errores propios, no cuentan)' : '') + '\nPartida creada hasta: ' + guardado.fecha + ' · con la versión actual llegó a: ' + fin.fecha + '\nCapturas: ' + out;
  } finally {
    try { git('worktree', 'remove', '--force', tmp); } catch (e) { console.error('No se pudo borrar la copia temporal ' + tmp + ': borrala con «git worktree remove --force ' + tmp + '».'); }
  }
  cerrar(errs, resumen);
})();
