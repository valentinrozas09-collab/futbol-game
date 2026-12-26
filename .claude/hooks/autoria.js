// Hook PreToolUse: antes de un commit de git, controla la regla de autoría de CLAUDE.md.
// - El autor y el committer tienen que ser Futbol-Total <valentinrozas09@gmail.com>.
// - El mensaje no puede traer líneas de coautoría ni de sesión del asistente.
// Si algo no cumple, frena el comando (código 2) y le explica a Claude qué corregir.
// Límites: no ve mensajes armados con variables ni pasados por stdin (-F -).
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const NOMBRE = 'Futbol-Total', CORREO = 'valentinrozas09@gmail.com', AUTOR = NOMBRE + ' <' + CORREO + '>';
const TRAILER = /(Co-Authored-By|Claude-Session)\s*:/i;
const ARG = `("[^"]*"|'[^']*'|\\S+)`;
const quitar = s => s.replace(/^["']|["']$/g, '');
let entrada = '';
process.stdin.on('data', d => entrada += d);
process.stdin.on('end', () => {
  let cmd = '', cwd = process.env.CLAUDE_PROJECT_DIR || process.cwd();
  try { const j = JSON.parse(entrada); cmd = (j.tool_input && j.tool_input.command) || ''; if (j.cwd) cwd = j.cwd; } catch (e) { process.exit(0); }
  // git [-C dir] [-c clave=valor]... commit ...   (solo cuando «commit» es el subcomando de git)
  const RE = new RegExp('(?:^|[\\s;&|(])git((?:\\s+-[Cc]\\s+' + ARG + ')*)\\s+commit(?=\\s|$)([^\\n|;&]*)', 'g');
  const problemas = []; let m;
  while ((m = RE.exec(cmd))) {
    const globales = m[1] || '', resto = m[3] || '', antes = cmd.slice(0, m.index);
    // carpeta del repositorio: un «cd dir» anterior en el mismo comando y/o git -C dir
    let dir = cwd;
    const cd = [...antes.matchAll(new RegExp('(?:^|[;&|(]\\s*)cd\\s+' + ARG, 'g'))].pop();
    if (cd) dir = path.resolve(dir, quitar(cd[1]));
    const mC = globales.match(new RegExp('-C\\s+' + ARG)); if (mC) dir = path.resolve(dir, quitar(mC[1]));
    const git = (...a) => { try { return execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch (e) { return ''; } };
    // otra identidad forzada en el mismo comando: git -c user.x=..., variables GIT_AUTHOR_/GIT_COMMITTER_
    for (const x of globales.matchAll(new RegExp('-c\\s+' + ARG, 'g'))) {
      const kv = quitar(x[1]), k = kv.split('=')[0].toLowerCase(), v = kv.slice(kv.indexOf('=') + 1);
      if ((k === 'user.name' && v !== NOMBRE) || (k === 'user.email' && v !== CORREO)) problemas.push('El commit usa -c ' + k + ' con otro valor. El único autor es ' + AUTOR + '.');
    }
    for (const v of antes.concat(' ', resto).matchAll(new RegExp('\\bGIT_(AUTHOR|COMMITTER)_(NAME|EMAIL)=' + ARG, 'g'))) {
      if (quitar(v[3]) !== (v[2] === 'NAME' ? NOMBRE : CORREO)) problemas.push('El comando fija GIT_' + v[1] + '_' + v[2] + ' con otro valor. El único autor es ' + AUTOR + '.');
    }
    const ma = resto.match(new RegExp('--author(?:=|\\s+)' + ARG));
    if (ma && quitar(ma[1]) !== AUTOR) problemas.push('El commit usa --author con otro autor. Tiene que ser exactamente --author="' + AUTOR + '".');
    // identidad configurada; vale también si el mismo comando la configura antes del commit
    const fija = k => { const x = [...antes.matchAll(new RegExp('git(?:\\s+-C\\s+' + ARG + ')?\\s+config\\s+(?:--local\\s+)?' + k.replace('.', '\\.') + '\\s+' + ARG, 'g'))].pop(); return x ? quitar(x[2]) : null; };
    const nomF = fija('user.name'), corF = fija('user.email');
    const nom = nomF !== null ? nomF : git('config', 'user.name'), cor = corF !== null ? corF : git('config', 'user.email');
    if (nom !== NOMBRE || cor !== CORREO) problemas.push('La identidad de git en ' + dir + ' es «' + nom + ' <' + cor + '>», no la del dueño. Antes de commitear corré:\n  git config user.name "' + NOMBRE + '"\n  git config user.email "' + CORREO + '"');
    // mensaje: -m en el comando, o -F archivo (si ya existe)
    let texto = cmd.slice(m.index);
    const mf = resto.match(new RegExp('(?:^|\\s)(?:-F|--file)(?:=|\\s+)' + ARG));
    if (mf && quitar(mf[1]) !== '-') { try { texto += '\n' + fs.readFileSync(path.resolve(dir, quitar(mf[1])), 'utf8'); } catch (e) { } }
    if (TRAILER.test(texto)) problemas.push('El mensaje trae una línea de coautoría o de sesión del asistente. Sacala: CLAUDE.md dice que los commits no mencionan coautores ni al asistente.');
    // --amend conserva el autor del commit enmendado y, con --no-edit, también su mensaje
    if (/--amend\b/.test(resto)) {
      const autorHead = git('log', '-1', '--format=%an <%ae>');
      if (autorHead && autorHead !== AUTOR && !/--reset-author\b/.test(resto) && !ma) problemas.push('--amend conservaría el autor «' + autorHead + '». Agregá --reset-author (y no reescribas commits ya subidos).');
      if (/--no-edit\b/.test(resto) && TRAILER.test(git('log', '-1', '--format=%B'))) problemas.push('--amend --no-edit conservaría un mensaje con líneas de coautoría o de sesión. Escribí el mensaje de nuevo sin esas líneas.');
    }
  }
  if (problemas.length) { process.stderr.write('Commit frenado por la regla de autoría de CLAUDE.md:\n- ' + [...new Set(problemas)].join('\n- ') + '\n'); process.exit(2); }
  process.exit(0);
});
