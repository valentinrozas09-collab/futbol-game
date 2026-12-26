// Utilidades comunes de las pruebas de Fubol Manager.
const path = require('path'), fs = require('fs'), os = require('os');
const RAIZ = path.resolve(__dirname, '../../../..');
let playwright;
try { playwright = require('playwright'); }
catch (e) { console.error('Falta Playwright. Instalalo en la raíz del repositorio con: npm i playwright && npx playwright install chromium (o configurá NODE_PATH si lo tenés instalado global).'); process.exit(3); }
const carpeta = n => { const d = process.argv[2] || path.join(os.tmpdir(), 'fubol-pruebas', n); fs.mkdirSync(d, { recursive: true }); return d; };
const urlJuego = (raiz) => 'file://' + path.join(raiz || RAIZ, 'index.html');
const escuchar = (pg, errs) => { pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); };
const cerrar = (errs, extra) => { console.log((extra ? extra + '\n' : '') + (errs.length ? 'ERRORES:\n- ' + errs.join('\n- ') : 'SIN ERRORES')); process.exit(errs.length ? 1 : 0); };
// Corre la prueba: si algo tira una excepción, la cuenta como error, cierra el navegador y termina con ERRORES.
const correr = (fn) => { const errs = [], abiertos = [], lanzar = async () => { const b = await playwright.chromium.launch(); abiertos.push(b); return b; };
  fn(errs, lanzar).then(extra => cerrar(errs, extra)).catch(async e => { errs.push('La prueba se cortó: ' + (e && e.message ? e.message.split('\n')[0] : e)); for (const b of abiertos) await b.close().catch(() => { }); cerrar(errs); }); };
module.exports = { RAIZ, playwright, carpeta, urlJuego, escuchar, cerrar, correr };
