# Modelo de datos, funciones clave y convenciones

Rutas relativas a la raíz del repositorio. **[V]** = leído en el código. **[D]** = deducido, sin ejecutar. Los números de línea son de diciembre de 2026: si no coinciden, buscar el nombre con grep.

## 0. Trampas principales (leer primero)

1. **Sueldo**: `p.contract.wage` (semanal). `p.wage` no existe. El contrato es `{wage, years, role}` (gen.js:70): no hay `until`. `until` es del contrato del DT (carrera.js:86).
2. **`p.contract` puede ser `null`** (libres: gen.js:167, world.js:662; y recién creados).
3. **`G.newPlayer` no agrega a `S.players`** ni ficha. Hay que hacer `S.players[p.id] = p`.
4. **`G.signPlayer` no saca del club anterior**: antes `G.releasePlayer(p)` (así lo hace `G.sellPlayer`, market.js:189-196).
5. **El staff sí usa `s.wage`** y `s.years` (staff.js:25-30).
6. **En `SEASON_END`, `S.year` todavía es el año viejo** (world.js:601 frente a 646).
7. **`S.clubs` es un array indexado por id; `S.players` y `S.staff` son objetos** (usar `Object.keys/values`).
8. Todo texto en HTML pasa por `G.esc`; `m.body` y `U.toast` se insertan como HTML.

### Errores conocidos sin corregir (los decide el dueño; no tocarlos sin preguntar) [V lectura; efecto D]
- `js/ascensovida.js:44` y `:48` usan `p.wage || 0`: la mediana da 0 y `0 <= 0` es siempre verdadero, así que el factor "sueldo bajo" vale siempre 1.
- `js/dirigentes.js:87` usa `p.wage > ...`: siempre falso, el multiplicador 1.3 nunca se aplica.

## 1. Estado `G.S`

Se crea en `G.newWorld` (gen.js:147-175). Globales: `G` (core.js:2), `G.U` (ui.js:2).

| Campo | Contenido |
|---|---|
| `v`, `fmt` | versión y formato (`G.FMT = 2`, liga.js:21). Sin `fmt` (o con `fmt < G.FMT`) la partida se **rechaza** al abrirla (staff.js:209) |
| `day`, `year` | día (entero) y año de temporada (arranca en 2026) |
| `user` | id del club del usuario; -1 antes de elegir |
| `manager` | `{name, hist[], trophies[]}` |
| `clubs` | array, `clubs[i].id === i` |
| `players`, `nextPid` | `{id: jugador}` y próximo id |
| `staff`, `nextSid` | `{id: miembro}` del cuerpo técnico |
| `fixtures` | array; `id` = índice (`G.addFx`, liga.js:89). Se vacía cada temporada (liga.js:171) |
| `inbox`, `msgId` | mensajes, el más nuevo primero, máx. 150 |
| `news` | `[{day,t}]`, máx. 60 |
| `history` | un registro por temporada, el más nuevo primero (world.js:560, 585) |
| `know` | `{pid: 0-100}` conocimiento de ojeo |
| `scouts`, `neg`, `pending` | ojeadores, negociaciones en curso, acuerdos pendientes de contrato |
| `comps`, `lastResults` | inicializados en `newWorld`; no verifiqué su uso |
| `dates`, `phase`, `tables`, `champs`, `cup`, `cupDates`, `seasonEnd` | los arma `G.setupSeason` (liga.js:168-192) |
| `stop`, `sacked`, `slot`, `ledger`, `talk`, `preseason` | control de avance, despido, ranura de guardado, caja temporal, charla, pretemporada |

Muchos módulos agregan campos propios (`S.lab`, `S.bus`, `S.pibes`, `S.acad`, `S.logi`, `S.refs`, `S.plan`, ...). Patrón: inicializar de forma perezosa (`S.x = S.x || {}`) para que las partidas viejas sigan andando.

### Fecha
- `S.day` = días desde el 1/1/2000, en UTC (core.js:31-36).
- `G.dayNum(y,m,d)` devuelve el número (m de 1 a 12).
- `G.dateOf(n)` devuelve `{y,m,d,wd}`; `wd` 0 = domingo, 1 = lunes.
- `G.fmtDate(n, long)`: `"2 ene"` o `"vie 2 ene 2026"`.
- `G.seasonLabel(y)` = `String(y)` (liga.js:25). Libro de pases: meses 1, 2 y 7 (world.js:539, `G.windowOpen()`).

### Guardado
`G.pack` (ui.js:54-59) es JSON: **redondea todo no entero a 2 decimales** y guarda `p.a` (objetos con `hid`) como array en el orden de `G.ATTRS`; `G.unpack` (ui.js:61) lo revierte, pero **solo en `S.players`** (los juveniles de `S.acad` los rearma `G.acadMigrate`, cantera.js:145). No guardar funciones ni referencias a objetos, solo ids. [D] Un atributo nuevo debe ir **al final** de `G.ATTRS` (insertarlo en el medio corre los valores guardados) y en las partidas viejas vuelve en 0: hay que darle valor en la migración (ver skill `partidas-guardadas`).

## 2. Jugador

`G.newPlayer(pos, target, age, nat)` (gen.js:10-61):

| Campo | Notas |
|---|---|
| `id, fn, ln` | `fn` nombre, `ln` apellido |
| `nat` | código de `G.NATS` (data.js:2): ARG URU PAR CHI COL VEN PER BOL ECU BRA ESP ITA FRA NGA GHA USA |
| `age, pos` | `pos` en `G.POS`: POR DFC LD LI MCD MC MD MI MCO ED EI DC (core.js:60) |
| `foot` | 'I', 'D', 'A' |
| `h` | altura en cm |
| `a` | atributos 1-20 con un decimal |
| `fam` | `{pos: 1..20}` familiaridad |
| `pa` | potencial, escala de la valoración (tope 96) |
| `hid` | `prof, amb, cons, inj, pres` (1-20). Ojo: `hid.inj` es propensión; `p.inj` es la lesión actual |
| `club` | -1 = libre |
| `contract` | `null` hasta fichar |
| `morale` | 60-80 al crear; se acota a 5..100 |
| `cond, sharp` | físico y ritmo (100 y 70) |
| `inj, sus` | `inj` = `null` o `{n, d}` (nombre, días); `sus` = fechas de suspensión |
| `st` | `{apps,sub,g,as,rt,mom,yc,rc,cs,min}` (gen.js:62). PJ = `apps+sub`; promedio = `rt/PJ` |
| `form, hist` | últimas 6 notas; historial por temporada (máx. 12) |
| `value` | `G.calcValue` al crear y cada semana; no se recalcula solo |
| `listed, train, dev, minsW, minsSeason, unhappy` | |

Se agregan después (pueden faltar): `joined` (lo pone `signPlayer`), `ten`, `o0`, `loan {from,pct,fee,opt,role,since}`, `loanSt`, `loanListed`, `prom`, `job`, `away`, `ycAcc`, `leaveDay`, entre otros.

Atributos (`G.ATTRS`, core.js:39-52, formato `[clave, nombre, grupo]`):
- T: fin lon pas cro dri fir tec hea tck mar fk
- M: agg ant cmp cnt dec det ldr otb pos tea vis wor
- F: acc agi jmp pac sta str
- P (arquero): ref han aer one kic

### Valoración y dinero (core.js:118-145)
- `G.posRating(p,pos)`: media ponderada con `G.PW[pos]`, escala 1-20.
- `G.ovr(p)`: `posRating(p, p.pos) * 5`, redondeado, 1-99. **No hay `p.ovr`**.
- `G.ovrAt(p,pos)`: igual, con la penalización de `p.fam[pos]`.
- `G.calcValue(p)`: según valoración, edad, `pa` y `contract.years`; mínimo 10000. Devuelve, no asigna.
- `G.calcWage(p, rep)`: sueldo semanal pretendido; mínimo 300. Devuelve, no asigna.
- En la UI usar `G.ovrShown(p)` / `U.ovr(p)` para respetar el ojeo (market.js:19, ui.js:24).

### Cómo agregar un jugador (ejemplo real: pibe.js:118-126)
```js
var p = G.newPlayer(pos, target, age, 'ARG');   // usa y avanza S.nextPid
S.players[p.id] = p;                            // obligatorio
G.signPlayer(p, c, wage, years, G.ROLES[G.expectedRole(p, c)]);  // omitir si es libre
```
`G.ROLES = ['Estrella','Titular','Rotación','Suplente','Promesa']` (gen.js:2).

## 3. Club

`G.newClub` (gen.js:75-87) más lo que agregan otros:
- Identidad: `id, n, ab, c1, c2, c3?, city, kit?` (`kit` = liso|franjas|banda|faja|mitades|v; lo pone `nombres.js` vía `applyNamesToSave`, intl.js:386-399).
- Categoría: `div` (0 Primera, 1 Nacional, 2 extranjeros, 3 B Metro, 4 Federal A, >=5 pozo no simulado [D por world.js:322 y :438]), `zone`, `lg`, `reg?`, `nat?`/`country?` (extranjeros).
- `rep` (0-100), `stadium` (**string**), `cap`, `ticket`, `facil`, `youth` (3-20).
- Plantel: `squad` (array de **ids**), `loanOut`, `xi` (`[{id,pos,x,y}]`), `bench` (ids), `captain`, `pk`, `fkt`.
- Juego: `tactic` (`G.defaultTactic`, core.js:115), `fam` (`{formación: 0-100}`), `train {focus,int}`, `wk`, `planOv`.
- Dinero: `bal` (caja), `tBud` (presupuesto de fichajes), `wBud` (**tope de masa salarial semanal**; no existe `bud`), `fin {inc,exp}`, `seasonFin`.
- Directiva/gente: `conf` (0-100), `obj`, `objPos`, `pred`, `fans` (leer con `G.fansOf(c)`, hinchada.js:7).
- `staff`: `{AT,ET,PF,MD,OJ,CI: idStaff}` (staff.js:4-11). Leer con `G.staffOf(c,role)` / `G.sv(c,role,attr)` (5 si está vacante).

Club del usuario: `G.S.clubs[G.S.user]`; en UI `U.uc()` (ui.js:45). Plantel: `G.squadOf(c)`. Sueldos: `G.playerBill(c)`, `G.wageBill(c)` (con staff) (gen.js:176-181).
Mover plata con `G.income(c,cat,v)` / `G.expense(c,cat,v)` (world.js:288-289), no tocando `c.bal`; el presupuesto `tBud` se ajusta aparte.

## 4. Funciones clave

| Firma | Qué hace exactamente |
|---|---|
| `G.newPlayer(pos,target,age,nat)` gen.js:10 | Devuelve el objeto; `target` en escala 1-99. Sin `nat`, `G.pickNat()` (62% ARG). Requiere `G.S` |
| `G.signPlayer(p,club,wage,years,role)` gen.js:68 | `club` es el **objeto**. Fija `p.club`, `contract`, agrega a `squad`, `listed=false`, `joined`. No cobra, no valida presupuesto. jerarquia.js:13 lo envuelve (`p.ten=0` si cambió de club) |
| `G.releasePlayer(p)` world.js:659 | Termina préstamo, saca de `squad/xi/bench`, `club=-1`, `contract=null`. Sigue en `S.players` |
| `G.removePlayer(p)` world.js:654 | Borra del mundo (`delete S.players[id]`) |
| `G.sellPlayer(p,buyer,fee)` market.js:189 | Cobra al comprador, ingresa al vendedor, ajusta `tBud` (60% si vende el usuario, 50% si no), libera, ficha con contrato nuevo, noticia. Requiere `p.club >= 0`. No valida mercado ni plata |
| `G.msg(from,subj,body,imp,extra)` world.js:367 | Crea `{id,day,from,subj,body,read:false,imp}` + `extra`, lo pone primero; `imp` pone `S.stop=true` (frena el avance). Devuelve el mensaje |
| `G.news(t)` world.js:375 | Noticia con texto plano (se escapa al dibujar) |
| `G.fullname(p)` / `G.pname(p)` gen.js:63-64 | "Nombre Apellido" / "N. Apellido". Sin escapar |
| `G.esc(s)` core.js:21 | Escapa `& < > " '` |
| `G.money(v)` core.js:24 | Formato con punto decimal: `$1.2 M`, `$350 mil` |
| Azar core.js:4-20 | `G.rand()` [0,1) con semilla `G.seed`; `G.ri(a,b)` entero inclusivo; `G.rf`, `G.pick`, `G.wpick(items,pesoFn)`, `G.gauss`, `G.shuffle` (muta), `G.clamp` |

### Mensajes con opciones (hinchada.js:83-93)
```js
G.msg('Utilero', 'Asunto', '<p>...</p>', true, { act: 'opt', fn: 'clave', opts: [['Texto del botón', 'k1'], ['Otro', 'k2']], fx: fx.id });
G.OPTH.clave = function (m, k) { ...; return { txt: 'Resultado' }; /* o { err: 'No se puede' } */ };
```
- `opts` = `[etiqueta, clave]`. `fn` es un **string** (el mensaje se guarda en la partida).
- `G.optAct(m,k)` devuelve `null` si salió bien o el string de error.
- `{err}`: el mensaje **no** queda resuelto. `{txt}` o nada: `m.done=true`, `m.result = txt || 'Hecho.'`. `m.result` se muestra escapado.
- El manejador debe revalidar (el jugador pudo irse, el partido pudo jugarse).
- `G.OPTH = {}` se define en hinchada.js:85: un archivo que cargue antes en `index.html` no puede registrar manejadores.
- Otros `act`: aioffer, loanoffer, negotiate, pretemp, career, vest, rebid (ui.js:316-323).

### Partidos
- `G.userMatchToday()` world.js:481: primer fixture **sin jugar** del usuario con `day === S.day`, o `undefined`. Incluye amistosos.
- `G.makeMatch(fx, live)` world.js:179: arma alineaciones y devuelve un `G.Match` sin jugar (`.runAll()`, engine.js:603). Tiene efectos (charla, clásico; los envoltorios cobran el viaje y resuelven decisiones pendientes).
- `G.applyResult(fx, m)` world.js:198: marca `fx.done`, `hg/ag/pen/goals/cards/mom/stats` (`rat` si juega el usuario); actualiza tabla o copa, estadísticas, físico, moral, sanciones, lesiones, directiva y taquilla. En `AMI` solo físico, ritmo, moral y lesiones. Llamar una sola vez.
- Ambas están **envueltas en cadena** por varios módulos (arbitraje, ascenso2, clima, direccion, filosofia, logistica, calificaciones, directiva, dirigentes2, dt, especialidades, prestamos). Para extender, envolver:
```js
(function(){ var base = G.applyResult; G.applyResult = function (fx, m) { var r = base.apply(this, arguments); /* ... */ return r; }; })();
```
`fx`: `{id, comp, r, day, h, a, done}` y según el caso `stage, leg, pair, ko, noET, neutral, venue, tk`. `h`/`a` son ids de club.

## 5. Ciclo del día

`G.endDay` (world.js:490-525), en orden:
1. `simDayMatches()`: simula los partidos de **hoy** que no son del usuario.
2. Entrenamiento del día de cada club.
3. **`S.day++`**.
4. `preseasonCheck`.
5. Recuperación diaria y lesiones (al curarse hace `return` para ese jugador: sin recuperar `cond` ese día).
6. Si es **lunes**: `userMins`, `jobSync`, `weeklyClub` por club (desarrollo, ánimo, finanzas; para el usuario reserva, vestuario, carrera), juveniles, `weeklyUserReport` (que ejecuta **`G.WEEKLY`** con `f(c)`, solo con el club del usuario, world.js:536), pretemporada.
7. Transferencias, préstamos, ojeo, negociaciones, `calendarEvents`, clásico, dirigencia, Europa.
8. **`G.DAILY`** con `f(o)`, `o = G.dateOf(S.day)` (solo si `S.user >= 0`).
9. `if (S.day === S.seasonEnd) G.endSeason()`; `seasonEnd` = 22/12 (liga.js:79, 187).

`U.runDays` (ui.js:235-249) llama a `endDay` en bucle y corta ante partido del usuario, despido, mensaje importante o fecha pedida. El partido propio se juega desde match_ui.js (:115 rápido, :237 en vivo) con `applyResult`, sin avanzar el día. [D] Llamar a `G.endDay` con un partido propio pendiente lo deja sin jugar.

`G.DAILY/WEEKLY/SEASON_END` son arrays: `G.DAILY = G.DAILY || []; G.DAILY.push(fn);`. El orden es el de carga en `index.html` (juveniles.js:127 usa `unshift`).

### Fin de temporada (`G.endSeason`, world.js:559-653)
1. `Y = S.year`; premios, evaluación, ascensos y descensos, `history.unshift`, mensaje de balance, contrato del DT.
2. `G.natSeasonEnd` y `G.acadSeasonEnd` (world.js:586-587): este último **ya hace cumplir años a los juveniles de inferiores** y sube al plantel a los de 19. Después vuelven préstamos y `staffSeasonEnd`.
3. **`SEASON_END` (world.js:601)**. En ese momento:
   - `S.year` = **año que termina** (`Y`); el nuevo es `S.year + 1`.
   - `S.day` = 22/12/`Y`.
   - `p.age`, `contract.years`, `p.st` de los jugadores del plantel **sin actualizar** (los de inferiores ya cumplieron años); no hubo retiros ni salidas por contrato.
   - Las categorías (`c.div`, `c.zone`) **ya son las nuevas** (`applyMoves`, :583).
   - Fixtures y tablas son todavía los viejos.
4. Renovaciones de la máquina, edad +1, retiros, `contract.years--` (libera a los que llegan a 0), cantera, libres, presupuestos.
5. **`S.year++` (world.js:646)**, `S.day = dayNum(S.year,1,2) - 1` (1/1), `setupSeason()`, mensajes de objetivos y pretemporada.

`contract.years = 1` significa que vence al final de esta temporada; el año mostrado es `S.year + years - 1` (ui.js, `vPlantel`).

## 6. UI

- `U.go(v)` (ui.js:218): `U.view=v`, hash, `U.render()`, scroll arriba.
- `U.render()` (ui.js:176-192): cabecera, pestañas, llama a la vista (`vInicio, vPlantel, vTactica, vEntreno, vAgenda, vVestuario, vCal, vTorneos, vFichajes, vCantera, vStaff, vFin, vClub`) y `U.bindLinks($('#view'))`. Si `S.sacked`, `U.sackedView()`.
- Cada vista reescribe `#view` con `innerHTML` y después asigna `onclick`. Cajas: `<div class="box"><h3>Título</h3>...</div>`.
- `$` es un alias **global** de `querySelector` (ui.js:3), usado en muchos archivos: no redefinirlo.

### Agregar una caja envolviendo una vista (ascenso2.js:144-160, pibe.js:130-146)
```js
U.miBox = function (c) { return '<div class="box" style="margin-top:14px"><h3>Título</h3><button data-mio="x">Hacer</button></div>'; };
(function () {
  var base = U.vClub;
  U.vClub = function () {
    base.apply(this, arguments);
    var v = document.getElementById('view'); if (!v) return;
    var rq = [].filter.call(v.querySelectorAll('.box'), function (x) { var h = x.querySelector('h3'); return h && /Renunciar/.test(h.textContent); })[0];
    if (rq) rq.insertAdjacentHTML('beforebegin', U.miBox(U.uc())); else v.insertAdjacentHTML('beforeend', U.miBox(U.uc()));
    v.querySelectorAll('[data-mio]').forEach(function (b) { b.onclick = function () { U.toast('Hecho.'); U.render(); }; });
  };
})();
```
`U.render` busca `U.vClub` en cada llamada, así que el envoltorio funciona. [D] Si la vista se redibuja llamando a `U.vClub()` directo, faltan los `bindLinks`: llamarlos a mano (como hace `vPlantel` al ordenar).

### Clics
- Globales vía `U.bindLinks(root)` (ui.js:219): `data-p="idJugador"` (ficha), `data-c="idClub"` (club), `data-go="vista"`. Llamarlo tras insertar HTML fuera de `render`.
- Propios: un atributo `data-xxx` único y `onclick` manual; `dataset` devuelve strings (usar `+`). Elegir un nombre que no choque: hay unos 70 `data-` en uso (por ejemplo `data-a`, `data-m`, `data-s`, `data-pt`, `data-pick`, `data-bv`). Buscalo con grep antes (`grep -rho "data-[a-z0-9]*" js | sort -u`).

### Avisos y modales
- `U.toast(html, ms)` (ui.js:44): 2600 ms por defecto; inserta HTML.
- `U.modal(html, cls)` (ui.js:386-395): cierra el anterior, crea `.ov#ov > .md`, cierra con clic afuera, `.x` o Escape, y hace `bindLinks`. Devuelve el overlay. **Un solo modal a la vez**. `U.close()` lo quita.
- `U.phone()` = ancho <= 640px (ui.js:217).
- Guardar tras cambios importantes: `U.save(true)` (silencioso).
