// Recorre todas las pantallas con un iPhone emulado, juega un partido y avisa si algo se sale del ancho de la pantalla.
// Uso: node celular.js [carpeta-de-capturas]
const { playwright, carpeta, urlJuego, escuchar, cerrar } = require('./comun');
(async () => {
  const out = carpeta('celular'), errs = [], desbordes = [];
  const b = await playwright.chromium.launch(), ctx = await b.newContext({ ...playwright.devices['iPhone 13'], deviceScaleFactor: 1 }), pg = await ctx.newPage();
  escuchar(pg, errs);
  const shot = async (n, full) => {
    await pg.screenshot({ path: out + '/' + n + '.png', fullPage: !!full });
    const bad = await pg.evaluate(() => { const W = document.documentElement.clientWidth, r = []; document.querySelectorAll('body *').forEach(e => { const R = e.getBoundingClientRect(); if (R.width && R.right > W + 2 && !e.closest('.scroll,.tabs,.tabsw,table,.mst')) r.push(e.id ? '#' + e.id : e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.split(' ')[0] : '')); }); return [...new Set(r)].slice(0, 5); });
    if (bad.length) desbordes.push(n + ': ' + bad.join(', '));
  };
  const nav = async v => { if (await pg.$(`[data-bv="${v}"]`)) return pg.click(`[data-bv="${v}"]`); await pg.click('[data-bv="mas"]'); await pg.waitForTimeout(150); await pg.click(`[data-mv="${v}"]`); };
  await pg.goto(urlJuego()); await pg.waitForSelector('[data-pick]'); await shot('00_inicio');
  await pg.click('[data-pick="0"]'); await pg.click('#st'); await pg.waitForSelector('#go'); await shot('01_partida', 1);
  for (const v of ['plantel', 'tactica', 'entreno', 'calendario', 'torneos', 'fichajes', 'staff', 'finanzas', 'club']) { await nav(v); await pg.waitForTimeout(200); await shot('1_' + v, 1); }
  await nav('plantel'); await pg.waitForTimeout(150); const pl = await pg.$('[data-p]'); if (pl) { await pl.click(); await pg.waitForTimeout(200); await shot('2_jugador'); await pg.keyboard.press('Escape'); }
  await nav('inicio'); await pg.waitForTimeout(150);
  for (let i = 0; i < 40; i++) { await pg.click('#go'); await pg.waitForTimeout(250); if (await pg.$('#live')) break; if (await pg.$('.ov')) await pg.keyboard.press('Escape'); }
  if (await pg.$('#live')) {
    await shot('3_previa'); await pg.click('#live'); await pg.waitForTimeout(2500); await shot('4_en_vivo', 1);
    await pg.click('[data-sp="0"]'); await pg.waitForTimeout(300); if (await pg.$('#h2')) { await pg.click('#h2'); await pg.click('[data-sp="0"]'); }
    await pg.waitForSelector('#fin', { timeout: 10000 }).catch(() => errs.push('El partido en vivo no terminó.'));
    await shot('5_final', 1); if (await pg.$('#fin')) await pg.click('#fin'); await pg.waitForTimeout(400); await shot('6_informe');
  } else errs.push('No se llegó a un partido en 40 pasos de «Continuar».');
  await b.close();
  cerrar(errs, (desbordes.length ? 'Se sale del ancho del celular:\n- ' + desbordes.join('\n- ') : 'Nada se sale del ancho del celular.') + '\nCapturas: ' + out);
})();
