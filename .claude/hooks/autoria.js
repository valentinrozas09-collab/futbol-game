// Hook PreToolUse: antes de un «git commit», controla la regla de autoría de CLAUDE.md.
// - El autor tiene que ser Futbol-Total <valentinrozas09@gmail.com>.
// - El mensaje no puede llevar Co-Authored-By ni Claude-Session.
// Si algo no cumple, frena el commit (código 2) y le explica a Claude qué corregir.
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const NOMBRE = 'Futbol-Total', CORREO = 'valentinrozas09@gmail.com';
let entrada = '';
process.stdin.on('data', d => entrada += d);
process.stdin.on('end', () => {
  let cmd = '', cwd = process.env.CLAUDE_PROJECT_DIR || process.cwd();
  try { const j = JSON.parse(entrada); cmd = (j.tool_input && j.tool_input.command) || ''; if (j.cwd) cwd = j.cwd; } catch (e) { process.exit(0); }
  if (!/\bgit\b[^\n|;&]*\bcommit\b/.test(cmd)) process.exit(0);
  const problemas = [];
  let texto = cmd;
  // mensaje desde archivo: -F <archivo> o --file=<archivo>
  const mf = cmd.match(/(?:^|\s)(?:-F|--file)(?:=|\s+)("[^"]+"|'[^']+'|\S+)/);
  if (mf) { const f = mf[1].replace(/^["']|["']$/g, ''); try { texto += '\n' + fs.readFileSync(path.resolve(cwd, f), 'utf8'); } catch (e) { } }
  if (/(Co-Authored-By|Claude-Session)\s*:/i.test(texto)) problemas.push('El mensaje lleva una línea Co-Authored-By o Claude-Session. Sacala: CLAUDE.md dice que los commits no mencionan coautores ni al asistente.');
  const ma = cmd.match(/--author(?:=|\s+)("[^"]+"|'[^']+'|\S+)/);
  if (ma && ma[1].indexOf(CORREO) < 0) problemas.push('El commit usa --author con otro autor. El único autor es ' + NOMBRE + ' <' + CORREO + '>.');
  const conf = k => { try { return execFileSync('git', ['-C', cwd, 'config', k], { encoding: 'utf8' }).trim(); } catch (e) { return ''; } };
  if (!ma && (conf('user.name') !== NOMBRE || conf('user.email') !== CORREO)) problemas.push('La identidad de git no es la del dueño. Antes de commitear corré:\n  git config user.name "' + NOMBRE + '"\n  git config user.email "' + CORREO + '"');
  if (problemas.length) { process.stderr.write('Commit frenado por la regla de autoría de CLAUDE.md:\n- ' + problemas.join('\n- ') + '\n'); process.exit(2); }
  process.exit(0);
});
