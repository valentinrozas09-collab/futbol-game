// Utilidades comunes de las pruebas de Fubol Manager.
const path = require('path'), fs = require('fs'), os = require('os');
const RAIZ = path.resolve(__dirname, '../../../..');
let playwright;
try { playwright = require('playwright'); }
catch (e) { console.error('Falta Playwright. Instalalo con: npm i -g playwright && npx playwright install chromium'); process.exit(3); }
const carpeta = n => { const d = process.argv[2] || path.join(os.tmpdir(), 'fubol-pruebas', n); fs.mkdirSync(d, { recursive: true }); return d; };
const urlJuego = (raiz) => 'file://' + path.join(raiz || RAIZ, 'index.html');
const escuchar = (pg, errs) => { pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); };
const cerrar = (errs, extra) => { console.log((extra ? extra + '\n' : '') + (errs.length ? 'ERRORES:\n- ' + errs.join('\n- ') : 'SIN ERRORES')); process.exit(errs.length ? 1 : 0); };
module.exports = { RAIZ, playwright, carpeta, urlJuego, escuchar, cerrar };
