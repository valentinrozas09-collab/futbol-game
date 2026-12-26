// Hook PostToolUse: después de editar un archivo .js, revisa que no tenga errores de sintaxis.
// Un error de sintaxis en cualquier archivo de js/ rompe el juego entero en el navegador.
// Lo compila como script clásico, igual que el navegador con <script src>, así que también avisa
// de cosas que «node --check» deja pasar, como un «return» suelto fuera de una función.
// Si hay error, termina con código 2 y le pasa el mensaje a Claude para que lo corrija.
// No revisa el JavaScript escrito dentro de index.html.
const fs = require('fs'), path = require('path'), vm = require('vm');
let entrada = '';
process.stdin.on('data', d => entrada += d);
process.stdin.on('end', () => {
  let archivo = '', cwd = process.env.CLAUDE_PROJECT_DIR || process.cwd();
  try { const j = JSON.parse(entrada); archivo = (j.tool_input && (j.tool_input.file_path || j.tool_input.path)) || ''; if (j.cwd) cwd = j.cwd; } catch (e) { process.exit(0); }
  if (!/\.js$/.test(archivo)) process.exit(0);
  archivo = path.resolve(cwd, archivo);
  let codigo;
  try { codigo = fs.readFileSync(archivo, 'utf8'); } catch (e) { process.exit(0); } // no existe o no se puede leer: no es un error de sintaxis
  try { new vm.Script(codigo, { filename: archivo }); process.exit(0); }
  catch (e) {
    if (!(e instanceof SyntaxError) && e.name !== 'SyntaxError') process.exit(0);
    const pila = String(e.stack || e).split('\n').slice(0, 4).join('\n');
    process.stderr.write('Error de sintaxis en ' + archivo + ' (rompería el juego entero):\n' + pila + '\n');
    process.exit(2);
  }
});
