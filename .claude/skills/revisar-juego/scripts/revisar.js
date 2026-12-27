/* Compara el código publicado con la última foto guardada en este navegador (Cache "fm-plugin").
   No toca las partidas. Uso: pegar entero y después  JSON.stringify(await FMrev(false))
   FMrev(true) guarda la foto nueva: hacerlo recién al terminar la revisión.
   Deja FMsrc[modulo] (código) y FMdiff[modulo] = { mas, menos } (líneas agregadas y quitadas). */
window.FMrev = async function (guardar) {
  const bust = u => fetch(u + (u.includes('?') ? '&' : '?') + 'x=' + Date.now(), { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.text(); });
  const html = await bust('/');
  const files = [...new Set([...html.matchAll(/js\/([\w-]+)\.js/g)].map(m => m[1]))];
  const now = {}; for (const f of files) now[f] = await bust('/js/' + f + '.js');
  const cache = await caches.open('fm-plugin'), prev = await cache.match('/__fm_foto').then(r => r ? r.json() : null);
  const uniq = (a, b) => { const s = new Set(b.split('\n')); return a.split('\n').filter(l => l.trim() && !s.has(l)); };
  const out = { fechaFoto: prev && prev.fecha, archivos: files.length, nuevos: [], cambiados: [], quitados: [] };
  window.FMsrc = now; window.FMdiff = {};
  if (prev) {
    for (const f of files) {
      if (!(f in prev.src)) { out.nuevos.push(f); FMdiff[f] = { mas: now[f].split('\n'), menos: [] }; }
      else if (prev.src[f] !== now[f]) { FMdiff[f] = { mas: uniq(now[f], prev.src[f]), menos: uniq(prev.src[f], now[f]) }; out.cambiados.push(f + ' +' + FMdiff[f].mas.length + ' -' + FMdiff[f].menos.length); }
    }
    out.quitados = Object.keys(prev.src).filter(f => !files.includes(f));
  }
  out.modulos = files.map(f => f + ': ' + ((now[f].match(/\/\*[\s\S]*?\*\//) || [''])[0].replace(/[\s*\/]+/g, ' ').trim().slice(0, 110)));
  if (guardar) { await cache.put('/__fm_foto', new Response(JSON.stringify({ fecha: new Date().toISOString(), src: now }))); out.guardada = true; }
  return out;
};
