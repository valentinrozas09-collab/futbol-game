// Prueba de compatibilidad: crea una partida con una versión vieja del juego (sacada del historial de git),
// la juega un tiempo, la guarda y la abre con la versión actual. Después juega el resto de la temporada.
// Uso: node partida-vieja.js [carpeta-de-capturas] [commit-viejo] [días-a-jugar-en-la-vieja]
//   commit-viejo: por defecto, el último commit de hace 7 días o más que tenga el juego.
//   Si se indica un commit que no existe o que no tiene el juego, la prueba termina con error (no lo reemplaza).
const { RAIZ, carpeta, urlJuego, escuchar, correr } = require('./comun');
const { execFileSync } = require('child_process'), path = require('path'), fs = require('fs'), os = require('os');
const git = (...a) => execFileSync('git', ['-C', RAIZ, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const tiene = r => { try { git('cat-file', '-e', r + ':index.html'); return true; } catch (e) { return false; } };
correr(async (errs, lanzar) => {
  const out = carpeta('partida-vieja'), dias = +(process.argv[4] || 120);
  try { git('worktree', 'prune'); } catch (e) { } // limpia copias temporales de corridas interrumpidas
  let ref = process.argv[3];
  if (ref) { if (!tiene(ref)) throw new Error('El commit «' + ref + '» no existe o no tiene el juego (index.html).'); }
  else {
    ref = git('log', '-1', '--before=7 days ago', '--format=%H', '--', 'index.html', 'js');
    if (!ref || !tiene(ref)) throw new Error('No hay ningún commit con el juego de hace 7 días o más. Indicá uno a mano como segundo argumento.');
  }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fubol-vieja-'));
  let creado = false;
  try {
    git('worktree', 'add', '--detach', tmp, ref); creado = true;
    const b = await lanzar();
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
    await pg.evaluate(j => G.U.load(j), guardado.json);
    if (await pg.evaluate(() => !(G.S && G.S.user >= 0))) throw new Error('La versión actual rechazó la partida vieja por formato (aviso G.OLD_FMT_MSG). Es lo esperado si fue creada antes del commit f0d4cff (17/12/2026), cuando cambió el formato: probá con un commit más nuevo.');
    await pg.waitForSelector('#go', { timeout: 10000 }).catch(() => errs.push('La versión actual no abrió la partida vieja.'));
    await pg.screenshot({ path: out + '/1_partida_vieja_abierta.png' });
    for (const v of ['plantel', 'tactica', 'calendario', 'torneos', 'fichajes', 'finanzas', 'club', 'inicio']) { await pg.evaluate(v => G.U.go(v), v); await pg.waitForTimeout(150); }
    const fin = await pg.evaluate(() => { const S = G.S, Y = S.year; let g = 0; while (S.year === Y && g++ < 400) { const u = G.userMatchToday(); if (u) { const m = G.makeMatch(u, false).runAll(); G.applyResult(u, m); } G.endDay(); } return G.fmtDate(S.day, true); });
    await pg.evaluate(() => G.U.go('inicio')); await pg.waitForTimeout(200); await pg.screenshot({ path: out + '/2_despues_de_fin_de_temporada.png' });
    await b.close();
    return 'Versión vieja: ' + ref.slice(0, 7) + (errsViejo.length ? ' (tuvo ' + errsViejo.length + ' errores propios, no cuentan)' : '') +
      '\nPartida creada hasta: ' + guardado.fecha + ' · con la versión actual llegó a: ' + fin + '\nCapturas: ' + out;
  } finally {
    try { if (creado) git('worktree', 'remove', '--force', tmp); else fs.rmSync(tmp, { recursive: true, force: true }); }
    catch (e) { console.error('No se pudo borrar la copia temporal ' + tmp + ': borrala con «git worktree remove --force ' + tmp + '».'); }
  }
});
