# Inventario: archivos, listas de hooks, envoltorios y manejadores

Números de línea de diciembre de 2026. Si no coinciden, buscar el nombre con grep. Al agregar un archivo, un envoltorio o un manejador nuevo, sumarlo acá.

## 1. Orden de carga (`<script src>` de index.html)

Orden tal como aparece en index.html (líneas 47 a 107). Hay 61 `<script src>`, todos existen y todos los `js/*.js` están cargados. El bloque `<script>` inline de index.html empieza en la línea 108 (no registra hooks).

| # | Archivo | Líneas (wc -l) | Descripción (cabecera del archivo) |
|---|---|---|---|
| 1 | nombres.js | 305 | Nombres del juego editables por el usuario (clubes, ligas, copas, jugadores). |
| 2 | js/core.js | 145 | Núcleo: utilidades, aleatoriedad, constantes de atributos, posiciones y formaciones. |
| 3 | js/data.js | 192 | Datos: nacionalidades, nombres de jugadores (inventados), clubes argentinos reales. |
| 4 | js/gen.js | 187 | Generación de jugadores, clubes y del mundo. |
| 5 | js/engine.js | 603 | Motor de partido minuto a minuto (atributos, táctica, físico, moral). |
| 6 | js/world.js | 692 | Mundo: calendario, alineaciones IA, resultados, tablas, desarrollo, finanzas, directiva, fin de temporada. |
| 7 | js/entreno.js | 106 | Entrenamiento con planificación semanal y sesiones con efectos. |
| 8 | js/liga.js | 417 | Formato real del fútbol argentino 2026 (Liga Profesional, Apertura y Clausura, zonas). |
| 9 | js/ascenso.js | 392 | Ascenso: Primera B Metropolitana y Torneo Federal A (temporada 2026). |
| 10 | js/market.js | 267 | Mercado de pases: ofertas, negociación de contratos, IA compradora, ojeo. |
| 11 | js/staff.js | 227 | Cuerpo técnico y préstamos. |
| 12 | js/intl.js | 439 | Copas internacionales: Libertadores y Sudamericana (formato y cupos reales). |
| 13 | js/titulos.js | 141 | Títulos nacionales del formato AFA 2027 (Apertura, Clausura, Trofeo de Liga, Campeones, Copa Argentina). |
| 14 | js/cantera.js | 151 | Cantera: ojeadores que buscan juveniles de 15 a 18 años. |
| 15 | js/dt.js | 245 | Decisiones del DT: plan de partido, parte médico, conferencia, pretemporada, reuniones con directiva. |
| 16 | js/ui.js | 504 | Interfaz: vistas, ventanas, guardado. |
| 17 | js/ui2.js | 641 | Interfaz (2): táctica, entrenamiento, calendario, torneos, fichajes, finanzas, club, inicio, despido. |
| 18 | js/formaciones.js | 139 | Formaciones personalizadas (el usuario ubica a los jugadores en la cancha). |
| 19 | js/hinchada.js | 159 | Hinchada con opinión propia (fans, empuje, expectativas). Define `G.OPTH` y el manejador genérico de mensajes con opciones. |
| 20 | js/dirigentes.js | 126 | Dirigentes del club del usuario: elecciones cada tres años, promesas, sueldos atrasados. |
| 21 | js/ascensovida.js | 63 | La vida en el Ascenso: viajes y canchas difíciles. |
| 22 | js/europa.js | 85 | El juvenil que se va a Europa a mitad de torneo (máquina). |
| 23 | js/agenda.js | 100 | Agenda semanal del DT: horas limitadas para entrenar, analizar rival, reunirse, conferencia, evaluar plantel. |
| 24 | js/vestuario.js | 171 | Vestuario: grupos internos, conflictos, indisciplina, promesas de minutos, reclamos. |
| 25 | js/semana.js | 138 | Semana del DT: convocatoria, equipo de reserva, competencia por el puesto, amistosos. |
| 26 | js/postpartido.js | 102 | Post-partido: análisis del resultado, qué entrenar, conferencia posterior. |
| 27 | js/carrera.js | 118 | Carrera del DT: prestigio, estilo de juego reconocible, contrato y ofertas. |
| 28 | js/analisis.js | 118 | Rivales que estudian los planteos repetidos del usuario. |
| 29 | js/cuerpo.js | 242 | Cuerpo técnico ampliado: arquero, analista, psicólogo, director deportivo, segundo entrenador. |
| 30 | js/informe.js | 102 | Informe del rival con debilidades concretas antes de cada partido. |
| 31 | js/identidad.js | 127 | Identidad de cada club (posesión, presión, contraataque, juego directo, juveniles). |
| 32 | js/jerarquia.js | 146 | Jerarquía del plantel: capitán, referentes, titulares, influencia y reacciones. |
| 33 | js/charla.js | 174 | Conversaciones individuales con opciones según la personalidad del jugador. |
| 34 | js/imprevistos.js | 164 | Situaciones imprevistas en el plantel (renuncias, descansos, juveniles, ofertas). |
| 35 | js/capitan.js | 115 | Capitán con liderazgo real: influencia y efecto en partido. |
| 36 | js/carga.js | 106 | Carga física acumulada (aguda y crónica) y planes individuales. |
| 37 | js/minutos.js | 99 | Historial de minutos y objetivos de minutos por jugador. |
| 38 | js/ejercicios.js | 120 | Ejercicio de la semana y objetivos individuales de entrenamiento. |
| 39 | js/roles.js | 103 | Roles tácticos por jugador. |
| 40 | js/arbitraje.js | 156 | Árbitro con perfil propio, goles anulados, penales dudosos, amarillas. |
| 41 | js/clima.js | 76 | Clima y estado del campo por partido. |
| 42 | js/ascenso2.js | 218 | Ascenso, segunda parte: laburo contra partido, sponsors, colectivos. |
| 43 | js/dirigentes2.js | 213 | Dirigentes, segunda parte: intimación por sueldos, asambleas, caja. |
| 44 | js/pibe.js | 148 | El pibe que se va a Europa, segunda parte (porcentaje de una futura venta). |
| 45 | js/logistica.js | 120 | Logística: viajes, concentración, hotel y horarios. |
| 46 | js/prestamos.js | 118 | Préstamos con seguimiento de los cedidos. |
| 47 | js/juveniles.js | 145 | Categorías juveniles Sub-15, Sub-17 y Sub-20 con torneo propio. |
| 48 | js/scouting.js | 120 | Scouting detallado y seguimiento de informes. |
| 49 | js/directiva.js | 150 | Directiva: objetivos negociables, objetivos secundarios, reuniones. |
| 50 | js/planificacion.js | 132 | Planificación de temporada y evaluación del proyecto. |
| 51 | js/especialidades.js | 117 | Especialidades del entrenador (táctica, motivación, desarrollo, gestión, física). |
| 52 | js/filosofia.js | 110 | Filosofía del entrenador reconocida a lo largo de la carrera. |
| 53 | js/direccion.js | 105 | Clubes de la máquina con dirección deportiva propia. |
| 54 | js/calificaciones.js | 113 | Calificaciones por posición. |
| 55 | js/entrenador.js | 207 | Creador de entrenador (DT) al empezar una partida. |
| 56 | js/carrerajug.js | 247 | Carrera de jugador en minutos (modo aparte). |
| 57 | js/ambiente.js | 174 | Ambientación de partidos en vivo: hinchada sintetizada con Web Audio. |
| 58 | js/tutorial.js | 215 | Tutorial «Tu primera semana» en Inicio: solo partidas nuevas (`S.tuto`). |
| 59 | js/pitch.js | 244 | Cancha animada del partido en vivo (canvas). |
| 60 | js/movcol.js | 80 | Movimientos colectivos en la cancha animada. |
| 61 | js/match_ui.js | 327 | Interfaz del día de partido: previa, charla, en vivo, entretiempo, final. |

Todos los archivos js tienen cabecera de comentario; no hay ninguno "sin cabecera".

## 2. Registros en las listas de hooks

Comando de búsqueda: `G.DAILY|G.WEEKLY|G.SEASON_END` con `.push`, `.unshift` o asignación. No hay `G.X = ` sin `|| []` (ver punto 5).

### G.DAILY

| archivo:línea | Función registrada |
|---|---|
| js/ascenso2.js:77 | `G.labDaily`, `G.sponsorJobs` |
| js/ascenso2.js:218 | `G.busDaily` |
| js/cuerpo.js:203 | función anónima (`function (o) {...}`) |
| js/directiva.js:140 | `G.dirDailyB` |
| js/dirigentes2.js:60 | `G.intimDaily` |
| js/dirigentes2.js:130 | `G.assemblyDaily`, `G.cashDaily` |
| js/dirigentes2.js:213 | `G.dirFriendDaily` |
| js/imprevistos.js:159 | `G.surpRetire` |
| js/jerarquia.js:128 | `G.hierDaily` |
| js/juveniles.js:125 | `G.yDaily` |
| js/logistica.js:104 | `G.logiDaily` |
| js/pibe.js:147 | `G.pibeDaily` |
| js/planificacion.js:108 | `G.planDaily` |
| js/prestamos.js:93 | `G.loanMonthly` |
| js/scouting.js:88 | `G.watchDaily` |
| js/tutorial.js:60 | función anónima (`G.tutoSync`) |

### G.WEEKLY

| archivo:línea | Función registrada |
|---|---|
| js/ascenso2.js:116-117 | función anónima (`function (c) { if (!G.isAscClub(c)) return; ...}`) |
| js/capitan.js:109 | `G.capWeek` |
| js/carga.js:79 | `G.loadWeek` |
| js/charla.js:157 | `G.talkWeek` |
| js/cuerpo.js:202 | función anónima que llama `G.psyWeek(c)` y `G.demandingWeek(c)` |
| js/direccion.js:57 | función anónima que llama `G.aiDirWeek()` si `c.id === G.S.user` |
| js/dirigentes2.js:59 | `G.intimWeek` |
| js/ejercicios.js:86 | `G.exWeek`, `G.iobjWeek` |
| js/especialidades.js:91 | `G.specWeek` |
| js/filosofia.js:81 | `G.philWeek` |
| js/identidad.js:104 | `G.idtWeek` (línea 105) |
| js/imprevistos.js:159 | `G.surpWeek` |
| js/jerarquia.js:128 | `G.hierWeek` |
| js/minutos.js:64 | `G.mtgtWeek` |


### G.SEASON_END

| archivo:línea | Función registrada |
|---|---|
| js/calificaciones.js:101 | función anónima (borra `pst` de los jugadores) |
| js/cuerpo.js:208 | función anónima (`G.staffPoach()` y subida de atributo de ambiciosos) |
| js/direccion.js:93 | `G.aiDirSeasonEnd` |
| js/directiva.js:140 | `G.dirSeasonEndB` |
| js/especialidades.js:98 | `G.specSeasonEnd` |
| js/filosofia.js:90 | `G.philSeasonEnd` |
| js/identidad.js:106 | `G.idtSeasonEnd` |
| js/jerarquia.js:128 | `G.hierSeasonEnd` |
| js/juveniles.js:127 | `G.ySeasonEnd` (con `unshift`, va al principio de la lista) |
| js/logistica.js:120 | función anónima (`G.S.logi = {}`) |
| js/pibe.js:148 | `G.pibeSeason` |
| js/planificacion.js:108 | `G.planEval` |

## 3. Funciones envueltas (patrón `var base = G.x; G.x = function ... base.apply(this, arguments)`)

Cadena en orden de carga. La primera fila es la definición original. Cada fila siguiente envuelve a la anterior. Ojo con el caso marcado con (*): el envoltorio corre en DOMContentLoaded, no al cargar el script.

| Función envuelta | Cadena (archivo:línea, en orden de carga) |
|---|---|
| G.applyResult | world.js:198 (orig) → dt.js:122 → arbitraje.js:101 → ascenso2.js:135 → dirigentes2.js:199 → logistica.js:96 → prestamos.js:28 → directiva.js:118 → especialidades.js:68 → filosofia.js:45 → calificaciones.js:86 |
| G.makeMatch | world.js:179 (orig) → arbitraje.js:25 → clima.js:36 → ascenso2.js:52 → ascenso2.js:200 → logistica.js:70 → filosofia.js:55 → direccion.js:61 |
| G.autoLineup | world.js:5 (orig) → prestamos.js:44 → direccion.js:67 |
| G.aiTactic | world.js:168 (orig) → analisis.js:90 |
| G.newStaff | staff.js:14 (orig) → cuerpo.js:27 |
| G.sv | staff.js:25 (orig) → cuerpo.js:29 |
| G.demand | market.js:114 (orig) → cuerpo.js:38 → imprevistos.js:163 → especialidades.js:57 |
| G.staffDemand | staff.js:55 (orig) → cuerpo.js:40 |
| U.staffImpact | ui2.js:494 (orig) → cuerpo.js:213 |
| U.vStaff | ui2.js:506 (orig) → cuerpo.js:222 |
| G.signPlayer | gen.js:68 (orig) → jerarquia.js:13 |
| G.relapseF | engine.js:480 (orig) → charla.js:121 → imprevistos.js:48 → carga.js:52 |
| G.injure | world.js:277 (orig) → charla.js:123 → carga.js:21 |
| G.offerContract | market.js:138 (orig) → imprevistos.js:28 |
| G.available | world.js:4 (orig) → imprevistos.js:89 |
| G.setCaptain | world.js:70 (orig) → capitan.js:95 |
| G.Match.prototype.goal | engine.js:397 (orig) → capitan.js:19 → arbitraje.js:33 (`P.goal`) |
| G.Match.prototype.units | engine.js:99 (orig) → capitan.js:28 → ejercicios.js:46 |
| G.Match.prototype.mkSide | engine.js:45 (orig) → roles.js:62 |
| G.Match.prototype.sub | engine.js:503 (orig) → roles.js:63 |
| G.Match.prototype.foul | engine.js:417 (orig) → arbitraje.js:44 |
| G.Match.prototype.pickShooter | engine.js:298 (orig) → calificaciones.js:20 |
| G.Match.prototype.chance | engine.js:314 (orig) → calificaciones.js:23 |
| G.Match.prototype.shot | engine.js:364 (orig) → calificaciones.js:36 |
| G.Match.prototype.finish | engine.js:578 (orig) → calificaciones.js:55 |
| G.trainMult | entreno.js:89 (orig) → carga.js:55 → minutos.js:48 → ejercicios.js:39 |
| G.loadRiskF | carga.js:39 (orig) → minutos.js:50 → especialidades.js:53 |
| G.develop | world.js:384 (orig) → juveniles.js:84 → especialidades.js:45 |
| G.dailyScouting | market.js:46 (orig) → scouting.js:53 |
| G.euroDaily | europa.js:15 (orig) → pibe.js:24 |
| G.euroLeave | europa.js:42 (orig) → pibe.js:45 |
| G.OPTH.euro | europa.js:48 (orig) → pibe.js:35 |
| G.startLoan | staff.js:108 (orig) → prestamos.js:8 |
| G.endLoan | staff.js:120 (orig) → prestamos.js:14 |
| G.weatherFor | clima.js:19 (orig) → ascenso2.js:127 |
| G.studyPreNote | analisis.js:100 (orig) → arbitraje.js:148 → clima.js:65 → logistica.js:109 |
| G.offChance | dirigentes.js:36 (orig) → dirigentes2.js:91 |
| G.idtMigrate | identidad.js:107 (orig) → direccion.js:78 |
| G.styleFits | carrera.js:39 (orig) → filosofia.js:70 |
| G.mgrPrest | carrera.js:6 (orig) → entrenador.js:139 |
| G.applyPostPress | postpartido.js:75 (orig) → entrenador.js:148 |
| G.talkApply | charla.js:106 (orig) → especialidades.js:59 |
| G.askingPrice | market.js:66 (orig) → especialidades.js:55 |
| G.completeTransfer | market.js:152 (orig) → especialidades.js:61 |
| G.respondOffer | market.js:172 (orig) → especialidades.js:62 |
| G.boardRequest | dt.js:228 (orig) → especialidades.js:63 |
| G.agendaUse | agenda.js:38 (orig) → especialidades.js:64 |
| G.promoteYouth | cantera.js:109 (orig) → especialidades.js:65 |
| G.pitchQ | ascensovida.js:20 (orig) → ascenso2.js:92-93 (guarda `G.pitchQBase = G.pitchQ` en ascenso2.js:92) |
| U.vPlantel | ui.js:370 (orig) → minutos.js:85 → prestamos.js:107 → tutorial.js:174 |
| U.vEntreno | ui2.js:90 (orig) → carga.js:95 → ejercicios.js:101 → tutorial.js:174 |
| U.vTactica | ui2.js:20 (orig) → roles.js:98 → tutorial.js:174 |
| U.vClub | ui2.js:401 (orig) → ascenso2.js:153 → pibe.js:140 → planificacion.js:125 → especialidades.js:112 → filosofia.js:105 → entrenador.js:187 → tutorial.js:196 |
| U.vCantera | ui2.js:600 (orig) → juveniles.js:144 |
| U.vFichajes | ui2.js:353 (orig) → scouting.js:102 |
| U.dirBox | dirigentes.js:121 (orig) → directiva.js:145 |
| U.clubView | ui.js:500 (orig) → direccion.js:98 |
| U.vInicio | ui.js:280 (orig) → tutorial.js:109 |
| U.player | ui.js:398 (orig) → tutorial.js:183 |
| U.startScreen | ui2.js:429 (orig) → entrenador.js:161 → carrerajug.js:240 → tutorial.js:209 |
| U.halfTime (*) | match_ui.js:259 (orig) → arbitraje.js:94 (dentro de `DOMContentLoaded`, arbitraje.js:92) |

Casos especiales:
- `G.OPTH.euro` (pibe.js:34-35) guarda `var oh = G.OPTH.euro` y lo redefine. El manejador original está en europa.js:48.
- `G.Match.prototype` se envuelve con `var P = G.Match.prototype` en calificaciones.js:18, roles.js:61 y arbitraje.js:31. Los pares de arriba salen de ahí.
- Alias sin envoltorio (asignación directa de otra función): `G.dump = G.pack` (ui.js:60), `G.intlSetup = G.conmSetup` (intl.js:337), `G.migrateIntl = G.migrateConm` (intl.js:353).
- `G.applyResult`, `G.makeMatch`, `G.trainMult`, `G.injure` y otros tienen más de una capa. El orden de la tabla es el de carga, así que cada envoltorio envuelve al anterior de la fila.

## 4. Manejadores de opciones de mensajes (`G.OPTH.xxx =`)

`js/hinchada.js:85` inicializa `G.OPTH = {};`. El despacho está en hinchada.js:88: `var h = G.OPTH[m.fn]`.

| Clave | archivo:línea |
|---|---|
| cap | js/capitan.js:72 |
| derby | js/hinchada.js:116 |
| logi | js/logistica.js:59 |
| talk | js/charla.js:131 |
| euro | js/europa.js:48 (original); js/pibe.js:35 (envoltorio, ver punto 3) |
| surp | js/imprevistos.js:105 |
| hier | js/jerarquia.js:82 |
| hierct | js/jerarquia.js:108 |
| loanp | js/prestamos.js:72 |
| loanend | js/prestamos.js:79 |
| dirobj | js/directiva.js:52 |
| dirmeet | js/directiva.js:96 |
| ystar | js/juveniles.js:77 |
| elec | js/dirigentes.js:31 |
| arr | js/dirigentes.js:103 |
| ref | js/arbitraje.js:128 |
| pibebye | js/pibe.js:63 |
| pibeback | js/pibe.js:118 |
| laburo | js/ascenso2.js:34 |
| flexjob | js/ascenso2.js:71 |
| bus | js/ascenso2.js:187 |
| load | js/carga.js:74 |
| intim | js/dirigentes2.js:30 |
| cash | js/dirigentes2.js:109 |
| dirsign | js/dirigentes2.js:169 |
| dirxi | js/dirigentes2.js:189 |
| poach | js/cuerpo.js:185 |

Total: 27 claves distintas, 28 asignaciones (`euro` aparece dos veces: la original en europa.js:48 y el envoltorio en pibe.js:35).

## 5. Definición y recorrido de G.DAILY, G.WEEKLY, G.SEASON_END

Definición (siempre perezosa, con `|| []`; no hay ninguna asignación directa `= []` que pise la lista):
- G.DAILY: js/ascenso2.js:77, js/cuerpo.js:201, js/directiva.js:139, js/dirigentes2.js:60, js/imprevistos.js:158, js/jerarquia.js:127, js/juveniles.js:124, js/logistica.js:104, js/pibe.js:147, js/planificacion.js:107, js/prestamos.js:93, js/scouting.js:88, js/tutorial.js:60.
- G.WEEKLY: js/ascenso2.js:116, js/capitan.js:109, js/carga.js:79, js/charla.js:157, js/cuerpo.js:201, js/direccion.js:57, js/dirigentes2.js:59, js/ejercicios.js:86, js/especialidades.js:91, js/filosofia.js:81, js/identidad.js:104, js/imprevistos.js:158, js/jerarquia.js:127, js/minutos.js:64.
- G.SEASON_END: js/calificaciones.js:101, js/cuerpo.js:201, js/direccion.js:93, js/directiva.js:139, js/especialidades.js:98, js/filosofia.js:90, js/identidad.js:104, js/jerarquia.js:127, js/juveniles.js:124, js/logistica.js:120, js/pibe.js:148, js/planificacion.js:107.

Recorrido (lo que dispara cada lista):
- **G.DAILY**: `js/world.js:523`, dentro de `G.endDay` (world.js:490). Solo corre si `S.user >= 0`.
- **G.WEEKLY**: `js/world.js:536`, dentro de `G.weeklyUserReport` (world.js:526).
- **G.SEASON_END**: `js/world.js:601`, dentro de `G.endSeason` (world.js:559).

Nota: `js/world.js:521-522` llama directo a `G.dirDaily(o)` y `G.euroDaily()`, fuera de la lista. Esas funciones no pasan por G.DAILY.


## Límites

Las tablas 2 y 3 salen de búsquedas por texto, no de un analizador de JavaScript: una forma poco común de registrar o envolver podría faltar. Ante la duda, buscar con grep.
