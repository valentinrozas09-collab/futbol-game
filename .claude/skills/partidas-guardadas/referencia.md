# Partidas guardadas: referencia completa

Rutas relativas a la raíz del repositorio. **[V]** = verificado (leído en el código o ejecutado). **[D]** = deducido. Números de línea de diciembre de 2026: si no coinciden, buscar el nombre con grep.

## 1. Cómo se guarda

- **Clave del índice:** `G.SAVE_KEY = 'futbol_manager_partidas_v1'` (js/ui.js:4). El índice es `{pXXXX: {name, date, v:2}}` (js/ui.js:129, 134-135). Cada partida va en `SAVE_KEY + '_' + pXXXX` (`U.slotKey`, js/ui.js:85). `U.slots` lee el índice y devuelve `{}` si está corrupto (js/ui.js:84). [V]
- Con el índice corrupto las partidas dejan de listarse, y el próximo guardado pisa el índice con una sola entrada. [D]
- **`G.pack`** (js/ui.js:54-59) es `JSON.stringify` con dos transformaciones: la clave `a` de un objeto con `hid` pasa a un array de 34 enteros (valor × 100), y los demás decimales se redondean a 2. `G.dump` es un alias (:60). [V]
- **`G.unpack`** (js/ui.js:61-67) reconstruye `a` **solo en `S.players`**. Los juveniles (`S.acad.pl` y `S.acad.cands`) se reconstruyen aparte en `G.acadMigrate` (js/cantera.js:145-151). [V]
- **Formatos:** `'gz1:'` + base64(gzip(json)) (js/ui.js:69-76) o `'js1:'` + json si el navegador no tiene `CompressionStream` (:68, :132). `U.unzip` acepta además texto sin prefijo (:77-83). [V]
- **Partidas v1** (json dentro del índice, campo `data`): se leen igual (js/ui.js:90) y `U.migrateSlots` las pasa a su propia clave después de un guardado exitoso (:111-122, :140). [V]
- **`U.save`** (js/ui.js:124-142): crea `S.slot = Date.now()` si falta, empaqueta, y encola en `U.saveQ` la compresión, la escritura de la partida y luego la del índice. Devuelve una promesa con true o false. [V]

### Guardado automático [V]
- Partida nueva (js/ui2.js:458).
- Al terminar cada avance con «Continuar» o «¿Hasta cuándo?» (js/ui.js:247, fin de `U.runDays`).
- Después de un partido en vivo (js/match_ui.js:272).
- Cambio de club (js/ui2.js:486) y opción de carrera que reinicia (js/ui.js:331).
- Perfil o carrera del entrenador (js/entrenador.js:172, 197, 204).
- Manual: botón «Guardar» (js/ui2.js:413).

No encontré otros llamados a `U.save`, ni guardado al cerrar la pestaña. Un cambio de táctica seguido de cerrar sin avanzar ni guardar se pierde [D]. Un partido en vivo a medias no se guarda [D].

### Espacio
- Una partida nueva pesa unos 4,2 millones de caracteres en JSON y unos 839.000 en `gz1:` (medido en Chromium). [V]
- El límite de `localStorage` suele ser de unos 5 millones de caracteres por origen: entran unas 5 partidas comprimidas, o una sola sin compresión. Las partidas avanzadas pesan más. [D]
- Si se llena: `U.isQuota` y `U.saveFail` (js/ui.js:98-102) muestran el cartel «Guardado fallido» (:103-110), que sugiere borrar o exportar. El juego sigue en memoria. No se borra nada solo. [V, leído; no forcé la cuota]
- Si entra la partida y falla el índice, queda una clave sin entrada en el índice. [D]

### Exportar e importar
- Exportar: `U.exportGame` descarga el `G.pack` sin comprimir (js/ui.js:154); `U.exportSlot` descarga una ranura (:155-157). [V]
- El `slot` viaja dentro del archivo, y `U.load` sin clave no lo cambia (js/ui.js:163). Importar una copia vieja y seguir jugando **pisa la ranura de la partida original**. [D]

## 2. Cómo se carga

- **`U.loadSlot`** (js/ui.js:158-160) llama a `U.readSlot` (:87-93) y a `U.load`.
- **`U.load`** (js/ui.js:161-165): `JSON.parse`, `G.unpack`, `G.migrate`, asigna `slot` y hace `U.boot`. **Si la partida es de formato viejo muestra un aviso y retorna sin error y sin cambiar `G.S`.** Los otros errores se relanzan. [V]
- `G.migrate` asigna `G.S = S` antes de migrar (js/staff.js:210): si una migración falla a mitad de camino, queda un estado a medias en memoria. [D]
- index.html:108-118 usa `window.claude.hot.data` si existe: llama a `G.migrate` sin `G.unpack` (recibe objetos, no el texto empaquetado). No hay carga automática desde `localStorage`. [V]

### Cuándo se rechaza
Solo si `!S.fmt || S.fmt < G.FMT` (js/staff.js:209). `G.FMT = 2` (js/liga.js:21) y `S.fmt` se escribe en `G.setupSeason` (js/liga.js:170). El mensaje es `G.OLD_FMT_MSG` (js/staff.js:206). El campo que manda es `fmt`. El campo `v` del índice (`v: 2`) es la versión del **almacenamiento**, no del formato de partida; la carga no mira `S.v`. [V]

### `G.migrate` (js/staff.js:207-227), en orden [V]
No hay números de versión por migración: cada una se activa mirando si falta un campo.

| Línea | Condición | Qué hace |
|---|---|---|
| 209 | `fmt` ausente o < 2 | Rechaza |
| 211 | siempre | `G.syncForms` (js/formaciones.js:7-11): carga `S.customForms` en `G.FORMS` |
| 212 | sin `S.staff` | `G.initStaff` (js/staff.js:32-46) |
| 213 | siempre | `G.staffMigrate` (js/cuerpo.js:42-47): `per` en cada empleado, `S.deleg`, puestos nuevos (`initStaff`) |
| 214 | sin `S.conm` | `G.migrateConm` (js/intl.js:339-353): clubes extranjeros y su staff y presupuesto, cancela partidos `INT` pendientes, borra `S.intl`, crea `S.conm` |
| 216 | `dates.PNfin >= dates.RED[0]` y sin final jugada o programada | Adelanta `PNfin` y pone `redFinalLoser = null` |
| 217 | siempre | `G.applyNamesToSave` (js/intl.js:386-400): **sobrescribe** nombre, sigla, colores, camiseta, ciudad y estadio de los clubes desde los datos actuales; luego nombres de jugadores (`S.nameMap`, :409) |
| 218 | por club | `loanOut = []`, `staff = {}` |
| 220 | `obj === 'Pelear arriba en la tabla anual'` | Cambia `obj` y `objPos` al objetivo nuevo |
| 222 | sin `S.nat`, con `user >= 0` y `champs` | `G.natMigrate` (js/titulos.js:136-141): `S.nat`, `S.natHist` |
| 223 | con `S.acad` | `G.acadMigrate`: `pl`, `ms`, `cands` y desempaqueta atributos |
| 224 | sin `S.ascV` | `G.ascMigrate` (js/ascenso.js:129-139): reubica el Federal (`div` 3 a 4, `reg`, `zone`), agrega clubes del ascenso, staff y presupuestos; `ascV = 1` |
| 225 | siempre | `G.planMigrate` (js/entreno.js:103-106): `planOv`, `grp`, `ready`, `wk` por club; `load = 0` por jugador |

`G.applyNamesToSave` supone que `club.id` sigue apuntando a la misma posición en `G.CLUBS` y `G.FOREIGN`: **no reordenar ni insertar en el medio de esas listas**. [D]

## 3. Reglas para agregar una función

### Valores por defecto
El patrón habitual en los módulos nuevos es **perezoso**, en el punto de uso:
- js/ascenso2.js:18 `S.lab = S.lab || {};` y :176 `S.bus = S.bus || {};`. [V]
- js/pibe.js:19 un acceso único, `G.pibeList`, hace `S.pibes = S.pibes || []`. Es el más seguro. [V]
- js/dirigentes2.js no crea contenedores así; lee campos tolerando su ausencia: `c.cashD && ...` (:97), `p.joined || G.S.day` (:40), `(c.xi || [])` (:161). [V]

Criterio sugerido [D]:
1. Campo que solo usa tu módulo: perezoso, con un único acceso tipo `G.pibeList`, y lectores que toleren `undefined`.
2. Cambiar el significado o la forma de un campo, agregar entidades (clubes, puestos) o algo que la interfaz lee al dibujar: en `G.migrate` (o un `G.xxxMigrate` llamado desde ahí), idempotente y con guarda.
3. Probar también con partida nueva: `migrate` **no** corre al crearla.
4. No subir `G.FMT` salvo que se quiera invalidar todas las partidas.

### Qué no puede ir dentro de `G.S`
- **Funciones:** `JSON.stringify` las descarta. `Set` y `Map` quedan `{}`, `Date` vuelve como texto, `NaN` e `Infinity` como `null`. [D, comportamiento de JSON; `NaN` a `null` verificado]
- **Referencias circulares:** `pack` lanza, sale «Guardado fallido» (js/ui.js:130) y no se guarda más. [D]
- **Copias de jugadores o clubes en vez de ids:** al recargar son objetos separados y divergen; además engordan la partida. Guardar `pid`, como `S.lab[...].pids` (js/ascenso2.js:33). Una copia de jugador fuera de `S.players` y `S.acad` queda con `a` como array, sin desempaquetar. [D]

### Redondeo
`pack` deja 2 decimales (js/ui.js:57; atributos en :56). No altera la partida en memoria, solo lo que se recupera al recargar (diferencia máxima 0,005). [V, código] No vi efecto práctico en desarrollo, carga o familiaridad [D]. No sirve para guardar probabilidades muy chicas o acumuladores de milésimas: `0.004` se guarda como `0` [V]. La semilla `G.seed` (js/core.js:5) no está en `S`. [V]

### La clave `a` y los objetos con `hid`
- En un objeto con `hid`, **cualquier** `a` que no sea array ni vacío se reemplaza por los 34 atributos. Un texto o un objeto ajeno se pierde: `{hid:{}, a:'txt'}` se guarda como 34 ceros. [V]
- Dentro de `a` solo sobreviven las claves de `G.ATTR_KEYS`; cualquier otra se descarta. [V]
- Fuera de un objeto con `hid`, `a` no se toca (por ejemplo, el visitante `a` de los partidos). [V]
- No usar `hid` como nombre de campo en otros objetos. [D]
- El array es **posicional** según `G.ATTRS` (js/core.js:39): un atributo nuevo va **al final**; insertar, borrar o reordenar corre los valores de todas las partidas. En las viejas el nuevo queda en 0, así que hay que darle valor en `migrate`. [D]
- Si guardás jugadores en un contenedor nuevo, hay que desempaquetarlos como hace `acadMigrate`. [D]

## 4. Por qué no abren las partidas de la primera versión

**Causa: el rechazo intencional por formato, no un campo que rompa la carga.**
- La partida de `a207b58` no tiene `fmt` (tiene `v`, `leagueDates`, `cupDates`, `seasonEnd`; se guardaba con `JSON.stringify`, sin `G.pack`). `U.load` de la versión actual **no lanza**: muestra `OLD_FMT_MSG` y se queda en la pantalla de inicio. [V]

**El error «reading 'kit'» (js/ui.js:10) es un efecto de la prueba, no de la partida:**
- Como `U.load` retorna normalmente, `G.S` sigue siendo el mundo provisorio de la pantalla de inicio, con `user = -1` (`G.newWorld` en `U.startScreen`, js/ui2.js:429). [V]
- La prueba `partida-vieja.js` ahora detecta ese rechazo y corta con un mensaje claro.
- Un jugador que carga desde la interfaz solo ve el aviso. [D]

**Desde qué commit abren:** `f0d4cff` (2026-12-17, «Formato real 2026»), que introdujo `G.FMT`, `S.fmt` y el rechazo. [V]
- `3aa6c36` (el padre): no abre, mismo resultado.
- `f0d4cff`: abre y juega hasta fin de año, **SIN ERRORES** con partida-vieja.js (partida jugada en la vieja hasta el 2 de mayo de 2026).
- No probé cada commit intermedio posterior.

Forzar `fmt = 2` en la partida de `a207b58` hace que `U.load` no lance [V], pero no comprobé que se pueda jugar; faltan las fechas y los clubes del formato actual, así que no es una solución.

