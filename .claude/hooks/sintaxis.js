// Hook PostToolUse: después de editar un archivo .js, revisa que no tenga errores de sintaxis (node --check).
// Un error de sintaxis en cualquier archivo de js/ rompe el juego entero en el navegador.
// Si hay error, termina con código 2 y le pasa el mensaje a Claude para que lo corrija.
const { execFileSync } = require('child_process');
let entrada = '';
process.stdin.on('data', d => entrada += d);
process.stdin.on('end', () => {
  let archivo = '';
  try { const j = JSON.parse(entrada); archivo = (j.tool_input && (j.tool_input.file_path || j.tool_input.path)) || ''; } catch (e) { process.exit(0); }
  if (!/\.js$/.test(archivo)) process.exit(0);
  try { execFileSync(process.execPath, ['--check', archivo], { stdio: 'pipe' }); process.exit(0); }
  catch (e) {
    const msg = (e.stderr ? e.stderr.toString() : String(e)).trim();
    process.stderr.write('Error de sintaxis en ' + archivo + ' (rompería el juego entero):\n' + msg + '\n');
    process.exit(2);
  }
});
