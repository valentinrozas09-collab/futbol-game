// Prueba básica: partida nueva -> avanzar hasta la fecha 1 -> partido en vivo completo -> informe.
// Uso: node partida.js [carpeta-de-capturas] [id-de-club]
const { playwright, carpeta, urlJuego, escuchar, cerrar } = require('./comun');
(async () => {
  const out = carpeta('partida'), club = process.argv[3] || '0', errs = [];
  const b = await playwright.chromium.launch(), pg = await b.newPage({ viewport: { width: 1280, height: 900 } });
  escuchar(pg, errs);
  const shot = n => pg.screenshot({ path: out + '/' + n + '.png' });
  await pg.goto(urlJuego()); await pg.waitForSelector('[data-pick]'); await shot('0_inicio');
  await pg.click(`[data-pick="${club}"]`); await pg.click('#st'); await pg.waitForSelector('#go'); await shot('1_partida');
  let enVivo = false;
  for (let i = 0; i < 40 && !enVivo; i++) {
    await pg.click('#go'); await pg.waitForTimeout(250);
    if (await pg.$('#live')) {
      const amistoso = await pg.evaluate(() => { const f = G.userMatchToday(); return f && f.comp === 'AMI'; });
      if (!amistoso) enVivo = true; else { await pg.click('#quick'); await pg.waitForTimeout(300); await pg.keyboard.press('Escape'); await pg.evaluate(() => { if (G.U.close) G.U.close(); G.U.render(); }); }
    } else if (await pg.$('.ov')) await pg.keyboard.press('Escape');
  }
  if (!enVivo) errs.push('No se llegó al primer partido oficial en 40 pasos de «Continuar».');
  else {
    await shot('2_previa');
    await pg.click('#live'); await pg.waitForTimeout(2500); await shot('3_en_vivo');
    await pg.click('[data-sp="0"]'); await pg.waitForTimeout(300);
    if (await pg.$('#h2')) { await pg.click('#h2'); await pg.click('[data-sp="0"]'); }
    await pg.waitForSelector('#fin', { timeout: 10000 }).catch(() => errs.push('El partido en vivo no terminó (no apareció «Ver resumen y salir»).'));
    await shot('4_final');
    if (await pg.$('#fin')) await pg.click('#fin'); await pg.waitForTimeout(400); await shot('5_informe');
  }
  const st = await pg.evaluate(() => ({ fecha: G.fmtDate(G.S.day, true), jugados: G.S.fixtures.filter(f => f.done && (f.h === G.S.user || f.a === G.S.user)).length }));
  await b.close(); cerrar(errs, 'Estado: ' + JSON.stringify(st) + '\nCapturas: ' + out);
})();
