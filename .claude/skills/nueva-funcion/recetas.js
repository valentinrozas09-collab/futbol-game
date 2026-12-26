// Recetas para probar funciones que tardan meses en aparecer en el juego.
// Uso, desde un script en una carpeta temporal (nunca dentro del repositorio):
//   const R = require('<raíz del repositorio>/.claude/skills/nueva-funcion/recetas.js');
//   R.correr(async (errs, lanzar) => {
//     const { b, pg } = await R.abrirPartida(errs, lanzar);      // club 0; R.abrirPartida(errs, lanzar, '45') para otro
//     const r = await pg.evaluate(() => { dias(10); return G.fmtDate(G.S.day, true); });
//     await b.close(); return r;                                  // lo que devuelvas se imprime antes de SIN ERRORES
//   });
// Dentro de pg.evaluate quedan disponibles:
//   jugarHoy()              juega sin pantalla el partido del usuario de hoy (si hay)
//   dias(n)                 avanza n días jugando los partidos (con conf=100 para que no echen al DT)
//   finTemp()               avanza hasta que termina la temporada (corre G.SEASON_END)
//   responder(fn, clave)    responde el primer mensaje pendiente con ese manejador: [error o null, resultado]
//   recargar()              guarda y vuelve a abrir la partida (prueba que los datos sobreviven al guardado)
const C = require('../probar-juego/scripts/comun.js');
const AYUDAS = () => {
  window.jugarHoy = () => { const u = G.userMatchToday(); if (!u) return null; const m = G.makeMatch(u, false).runAll(); G.applyResult(u, m); return u; };
  window.dias = n => { for (let i = 0; i < n && !G.S.sacked; i++) { jugarHoy(); G.S.clubs[G.S.user].conf = 100; G.endDay(); } };
  window.finTemp = () => { const Y = G.S.year; let g = 0; while (G.S.year === Y && !G.S.sacked && g++ < 400) dias(1); };
  window.responder = (fn, k) => { const m = G.S.inbox.find(x => x.fn === fn && !x.done); if (!m) return ['no hay mensaje pendiente «' + fn + '»', null]; return [G.optAct(m, k), m.result]; };
  window.recargar = () => { G.U.load(G.pack(G.S)); return G.S.user >= 0; };
};
async function abrirPartida(errs, lanzar, club, opciones) {
  const b = await lanzar(), pg = await b.newPage(opciones || { viewport: { width: 1280, height: 900 } });
  C.escuchar(pg, errs);
  await pg.goto(C.urlJuego()); await pg.waitForSelector('[data-pick]');
  await pg.click(`[data-pick="${club || '0'}"]`); await pg.click('#st'); await pg.waitForSelector('#go');
  await pg.evaluate(AYUDAS);
  return { b, pg };
}
module.exports = { ...C, abrirPartida };
