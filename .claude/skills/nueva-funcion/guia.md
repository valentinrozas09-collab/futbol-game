# Agregar una función nueva: guía con ejemplos reales

Patrón sacado de `js/ascenso2.js`, `dirigentes2.js`, `pibe.js`, `entrenador.js` y `carrerajug.js`. Los números de línea son del commit 803b77e (diciembre de 2026): si no coinciden, buscar el nombre con grep.

## 0. Antes de escribir
Leer el sistema que se va a tocar y buscar si ya existe un gancho (`G.DAILY`, `G.OPTH`, una función para envolver). Lo normal es un archivo nuevo en `js/` y una línea en `index.html`. Se toca un archivo del núcleo solo si falta el gancho, y entonces se agrega con respaldo:
`(G.jobRecOf ? G.jobRecOf(p) : G.jobRecF)` (world.js, commit 34913bc).

## 1. Estructura del archivo
- Script clásico: sin `import` ni IIFE global. Todo cuelga de `G` (lógica y datos) y `U` (pantallas), así que los nombres llevan prefijo (`pibeX`, `cjX`, `mgrX`).
- Cabecera en comentario con las reglas en castellano, numeradas, con probabilidades y topes en palabras (`pibe.js:1-11`, `dirigentes2.js:1-7`).
- Constantes en `G.MAYUSCULAS`: `G.PIBE_TIERS = [...]` (`pibe.js:14`), `G.BUS` (`ascenso2.js:168`).
- IIFE solo para envolver una función existente (sección 5).
- El estado se lee al entrar en cada función, nunca al cargar el archivo (todavía no hay partida):
  `var S = G.S, c = S.user >= 0 ? S.clubs[S.user] : null;` (`ascenso2.js:10`).

## 2. index.html
Una línea `<script src="js/loquesea.js"></script>`. Los módulos de juego van después de `ui.js` (línea 62) y antes de `pitch.js`, `movcol.js` y `match_ui.js` (línea 106).

El orden importa porque lo que se envuelve o extiende tiene que existir ya:
- `hinchada.js` (línea 65) hace `G.OPTH = {}` (`hinchada.js:85`) y define `G.optAct`. Cualquier `G.OPTH.x =` va después.
- `pibe.js` (90) envuelve `G.euroDaily`, `G.OPTH.euro` y `G.euroLeave`: va después de `europa.js` (68).
- `ascenso2.js` (88) envuelve `G.pitchQ` (`ascensovida.js:20`) y `G.weatherFor` (`clima.js:19`): va después de `clima.js` (87).
- `entrenador.js` (101) y `carrerajug.js` (102) envuelven `U.startScreen`; `carrerajug` usa `U.fromPlayer`, que lee `entrenador.js:167`.
- Las cajas de `U.vClub` se apilan en el orden de carga de los envoltorios.

## 3. Enganche al tiempo
| Gancho | Firma | Cuándo |
|---|---|---|
| `G.DAILY` | `f(o)`, con `o = G.dateOf(S.day)` (`o.m`, `o.d`, `o.wd`) | cada día, solo si `S.user >= 0` |
| `G.WEEKLY` | `f(c)`, club del usuario | lunes |
| `G.SEASON_END` | `f()` | dentro de `G.endSeason`: antes de contratos, edad y retiros, y antes de `S.year++` (los juveniles de inferiores ya cumplieron años) |

```js
G.DAILY = G.DAILY || []; G.DAILY.push(G.pibeDaily);            // pibe.js:147
G.SEASON_END = G.SEASON_END || []; G.SEASON_END.push(G.pibeSeason); // pibe.js:148
```
Controles típicos:
- Hay club: `var c = S.clubs[S.user]; if (!c) return;` (`dirigentes2.js:94`). Solo Ascenso: `G.ascUser()` (`ascenso2.js:17`).
- Fecha fija, una vez por año: `if (o.m !== 9 || o.d !== 15 || c.asmY === S.year) return; c.asmY = S.year;` (`dirigentes2.js:71-72`).
- Enfriamiento en días: `if (c.intimD && S.day - c.intimD < 21) return;` (`dirigentes2.js:12`).
- No duplicar un mensaje pendiente: `S.inbox.some(function (m) { return m.fn === 'cash' && !m.done; })` (`dirigentes2.js:98`).
- Antes de un partido: `G.dayMatches(S.day + 2).filter(...)` y marcar el partido para no repetir (`ascenso2.js:19-22`).
- Jugadores: `G.squadOf(c)` ya filtra los borrados; con ids sueltos, `var p = S.players[id]; if (p) ...` (`ascenso2.js:33`). Filtrar `p.loan` y `p.contract` según el caso (`dirigentes2.js:14`).
- Azar con `G.rand`, `G.rf`, `G.ri`, `G.pick`, no con `Math.random`.

## 4. Mensajes con opciones
```js
G.msg('Utilero', asunto, '<p>…</p>', imp,   // imp=true frena el avance de días
  { act: 'opt', fn: 'bus', fx: fx.id, opts: [['Texto del botón', 'clave']] }); // ascenso2.js:183-185
G.OPTH.bus = function (m, k) { ...; return { txt: 'Lo que pasó.' }; };  // ascenso2.js:187
```
- `{txt}`: cierra el mensaje (`m.done`, `m.result`). `{err}`: muestra el aviso y **deja el mensaje abierto** (`hinchada.js:86-92`). `G.optAct` devuelve `null` si salió bien y el texto del error si no.
- En el mensaje se guardan solo datos simples (ids, montos, `d0`), porque va al guardado. Acá `m.fn` es el nombre del manejador (no confundir con `p.fn`, el nombre de pila).
- Se puede responder meses después. Revalidar todo:
  - situación vigente: `if (!L || L.st !== 'pend') return { err: 'Ya está resuelto.' }; if (S.day > L.day) return { err: 'El partido ya se jugó.' };` (`ascenso2.js:36-37`);
  - jugador: `if (!p || p.club !== S.user)` (`dirigentes2.js:32`);
  - mercado y comprador: `if (!G.windowOpen()) return { err: 'El mercado ya cerró.' };` (`dirigentes2.js:119`).
- `{err}` si la respuesta podría valer más tarde o con otra opción; `{txt}` si el asunto murió (`dirigentes2.js:32`), para que no quede abierto.
- Si hay plazo o una consecuencia por no responder, resolverlo uno mismo y cerrar el mensaje: `intimDaily` (`dirigentes2.js:50-55`); `m.done = true; m.result = '…'` al llegar el partido (`ascenso2.js:56`).

## 5. Envolver funciones sin romper
```js
(function () {
  var ar = G.applyResult;
  G.applyResult = function (fx, m) {
    var r = ar.apply(this, arguments);   // siempre el original, con todos los argumentos
    // filtrar: es del usuario, no es amistoso
    return r;                            // y devolver lo mismo
  };
})();                                    // dirigentes2.js:197-212
```
- `makeMatch`/`applyResult` corren para **todos** los partidos: filtrar `fx.h/fx.a === S.user` y `fx.comp !== 'AMI'` (`dirigentes2.js:201`).
- `makeMatch`: lo que cambia quién juega va antes del original (`ascenso2.js:49-60`); lo que toca condición o relato, después, sobre `mt.sides` y `mt.ev` (`ascenso2.js:199-216`), y devolver `mt`. Marcar `B.done` para no cobrar dos veces.
- Si la base puede no existir: `if (base) G.offChance = …` (`dirigentes2.js:90-91`).
- Vistas: `base.apply(this, arguments)` y después insertar en el DOM (`pibe.js:139-145`).

## 6. Estado guardado
- Solo lo que está en `S` se guarda: `S.pibes`, `S.lab`, `S.bus`, `c.pitch`, `c.tvAdv`, `c.dirXi`, `p.inPlan`, `S.manager.prof`.
- Valores por defecto perezosos, para que abran las partidas viejas:
  - `S.pibes = S.pibes || []; return S.pibes;` (`pibe.js:19`)
  - `if (!c.pitch) c.pitch = {...}` (`ascenso2.js:87-90`)
  - partida sin perfil: `if (!P) return ...` y ofrecer armarlo (`entrenador.js`, `U.mgrBox`).
- Si no hace falta guardar, decirlo en la cabecera: `G.CJ = null` (`carrerajug.js:11`).
- Si algo tiene que sobrevivir a que el jugador desaparezca, copiar los datos (nombre, `fn`, `ln`, puesto), no solo el id (`pibe.js:49`).
- Nada de funciones ni referencias a objetos dentro de `S`.

## 7. UI
- Caja: `'<div class="box" style="margin-top:14px"><h3>Tu cancha</h3>…'` (`ascenso2.js:147`), insertada antes de la caja "Renunciar", con respaldo al final de `#view` (`pibe.js:142-144`).
- Clics: atributo propio con prefijo único y enlace después de insertar:
  `v.querySelectorAll('[data-pt2]').forEach(function (b) { b.onclick = function () { U.toast(G.pitchAct(b.dataset.pt2)); U.render(); }; });` (`ascenso2.js:158`).
  La lógica va en `G.algoAct(k)` y devuelve el texto del aviso. Si cambia estado fuera de una respuesta de mensaje, revisar que se guarde (`U.save(true)`, `entrenador.js:172`).
- Enlaces a jugadores: `<a data-p="ID">` (`dirigentes2.js:155`).
- CSS: preferir clases existentes (`box`, `row`, `small`, `mute`, `scroll`, `kv`). Si hace falta, `<style>` inyectado y acotado a un id o contenedor (`#mgc select`, `entrenador.js:165`; `.start …`, `carrerajug.js:147`). Cuidar el contraste sobre fondo oscuro (commit 69c0a11).
- Celular: `flex-wrap:wrap`, `flex:1;min-width:230px`, tablas dentro de `.scroll`, sin anchos fijos grandes.
- Lo importante, visible sin bajar (commit 69c0a11 movió la caja al principio).

## 8. Textos
- Castellano rioplatense con voseo ("Vos", "Le pagaste", "¿Lo podés poner…?"), contado por un personaje (utilero, ayudante, abogado).
- `G.esc()` en todo nombre o texto dentro de HTML, incluido lo que escribe el usuario. El `body` de `G.msg` se muestra como HTML sin escapar; el asunto se escapa al mostrarse, así que **no escaparlo antes** (`dirigentes2.js:19`). `m.result` y `opts` también se escapan solos.
- `G.pname(p)` = "J. Pérez"; `G.fullname(p)` = completo; `G.money(n)` para plata.
- Plurales: `n + ' jugador' + (n > 1 ? 'es pasaron' : ' pasó')` (`ascenso2.js:75`); `gl === 1 ? ' gol' : ' goles'` (`pibe.js:99`).
- Cuidar la puntuación al concatenar frases que ya terminan en punto (sección 9).

## 9. Errores y trampas
Corregidos, con commit:
1. `p.wage` no existe: el sueldo es `p.contract.wage`, con guarda `p.contract ?` (`ascenso2.js:27`, `dirigentes2.js:18`; 5e12e10).
2. Doble punto al concatenar: `(/\.$/.test(line) ? '' : '.')` (`pibe.js:109`; 0da1edb).
3. Jugador retirado que quedaba en once y banco y rompía Plantel y Táctica (world.js; 23dcda9). Al sacar un jugador usar `G.releasePlayer`/`G.sellPlayer`.
4. Registro semanal vaciado antes de que otro módulo lo leyera (cdb20da): revisar el orden de los pasos semanales.
5. Carteles ilegibles y caja escondida al final (69c0a11).

Trampas que se ven en el código (no hay commit que las corrija):
- Nacionalidad de jugador = código (`'ARG'`, `pibe.js:121`); la del DT = nombre (`'Argentina'`, `entrenador.js:20`). No mezclarlas.
- `G.newPlayer` pone `fn`/`ln` al azar y no inscribe al jugador: hay que pisar nombre, guardar en `S.players[p.id]` y fichar (`pibe.js:121-124`).
- En `SEASON_END`, `S.year` es la temporada que termina y las edades todavía no subieron.
- `S.players[id]` puede ser `undefined` (jugadores borrados).
- `p.club` es `-1` para libres: comparar `p.club !== (m.from == null ? -1 : m.from)` (`dirigentes2.js:171`).
- `S.inbox` se corta en 150 mensajes: no usarlo como estado permanente.
- Usar `G.OPTH`, `G.DAILY`, etc. antes de que existan rompe el juego entero (ver sección 2).

## 10. Probar lo que tarda meses

Usar [recetas.js](recetas.js): abre una partida y deja disponibles `jugarHoy()`, `dias(n)`, `finTemp()`, `responder(fn, clave)` y `recargar()`. El script va en una carpeta temporal, nunca en el repositorio.

```js
const R = require('<raíz del repositorio>/.claude/skills/nueva-funcion/recetas.js');
R.correr(async (errs, lanzar) => {
  const { b, pg } = await R.abrirPartida(errs, lanzar);
  const r = await pg.evaluate(() => {
    dias(10);
    // forzar la condición y llamar directo a la función diaria o semanal
    const c = G.S.clubs[G.S.user]; c.bal = -G.wageBill(c) * 3; c.cashD = 0;
    G.cashDaily(G.dateOf(G.S.day));
    const x = responder('cash', 'rifa');
    const sigue = recargar();              // ¿sobrevive al guardado?
    finTemp(); G.U.go('club');
    return [x, sigue, G.fmtDate(G.S.day, true)];
  });
  await b.close(); return JSON.stringify(r);
});
```

- Si la función depende del azar, repetir la llamada hasta que aparezca el mensaje y limpiar la marca de enfriamiento:
  `for (let i = 0; i < 50 && !G.S.inbox.some(m => m.fn === 'intim'); i++) { c.intimD = 0; G.intimWeek(c); }` (antes: `c.arr = 9`).
- Fecha fija: `G.assemblyDaily({ m: 9, d: 15 })`.
- Ascenso: abrir la partida con un club de división 3 o 4 (`R.abrirPartida(errs, lanzar, '<id>')`); con el club `0` esos módulos no hacen nada.
- Probar además la respuesta tardía (`dias(30)` y después `responder`), el jugador ya vendido, y `recargar()`.
- Celular: `R.abrirPartida(errs, lanzar, '0', { ...R.playwright.devices['iPhone 13'] })`.
