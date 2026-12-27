# Instrucciones para Claude

## Autoría de los commits

El único autor del repositorio en GitHub es **Futbol-Total `<valentinrozas09@gmail.com>`**.

- Antes del primer commit de cada sesión, configurá la identidad en este repositorio:

  ```bash
  git config user.name "Futbol-Total"
  git config user.email "valentinrozas09@gmail.com"
  ```

- Los mensajes de commit no llevan líneas `Co-Authored-By`, `Claude-Session` ni ninguna otra mención de coautoría o del asistente.
- Las descripciones de pull requests tampoco llevan líneas de atribución al asistente.
- No reescribas la historia existente para cambiar autores: la regla vale para los commits nuevos.
- No cambies esta regla salvo que el dueño del repositorio lo pida.

## Forma de trabajar al programar: varios agentes

Cuando el dueño pide cambios de código, el trabajo se reparte entre varios agentes, cada uno con una tarea distinta. El asistente principal coordina.

| Agente | Qué hace |
|---|---|
| **Lector** | Lee el código de la parte a tocar y explica cómo funciona, sin cambiar nada. Si lo pedido no coincide con el código, se avisa al dueño en lugar de suponer. |
| **Programadores** | Uno por cada punto pedido, cada uno en una copia separada del repositorio (worktree), para que no se pisen. |
| **Probador** | Prueba el juego en el navegador: nueva partida, avanzar hasta la fecha 1, jugar un partido en vivo, revisarlo en tamaño celular y con una partida vieja. Informa los errores. |
| **Revisor** | Revisa cada cambio terminado buscando errores y cambios fuera de lo pedido. |

El asistente principal:

- les da las instrucciones a los agentes y junta su trabajo;
- hace un commit por cada punto, con la autoría indicada más arriba;
- al final le da al dueño el resumen: qué se arregló, qué no se pudo y qué queda para que decida él.

### Qué modelo usa cada agente

Se elige el modelo según lo que pide la tarea: rapidez y costo para lo mecánico, más capacidad para lo que requiere criterio.

| Agente | Modelo | Por qué |
|---|---|---|
| Lector: inventarios y búsquedas (listar archivos, encontrar dónde se usa algo) | **Haiku** | Tarea mecánica: rápido y barato. |
| Lector: explicar cómo funciona una parte | **Sonnet** | Hay que entender la lógica, no solo encontrarla. |
| Programadores | **Sonnet** | Buen equilibrio para cambios acotados. **Opus** si el punto es complejo o toca el motor del partido, el guardado o varias partes a la vez. |
| Probador | **Haiku** | Corre las pruebas y resume: no necesita más. |
| Revisor | **Opus** | Es el último control antes del commit: tiene que encontrar lo que a los demás se les pasó. |
| Asistente principal | El de la sesión | Coordina, decide y le explica al dueño. |

Si un agente con Haiku devuelve algo dudoso o incompleto, se repite con Sonnet en lugar de adivinar.

### OpenCode como ayudante extra

El agente `opencode` usa modelos gratuitos de OpenCode. Suma una segunda mirada, pero no reemplaza a ningún agente de Claude.

| Momento | Qué se le pide |
|---|---|
| Antes de programar | Una segunda lectura de la parte a tocar, en paralelo con el lector. |
| Antes del commit | Una revisión independiente del cambio, en paralelo con el revisor. |
| Búsquedas amplias | Revisar todo el juego buscando un tipo de error. |
| Puntos con dos soluciones posibles | Una versión propia en un worktree aparte, para comparar con la de un programador. |

Reglas:

- No reemplaza al revisor (Opus): el último control antes del commit lo hace siempre Claude.
- Nunca escribe en la carpeta principal del repositorio ni hace commits: solo en un worktree aparte.
- En lo delicado (motor del partido, guardado de partidas, autoría) solo opina, no decide.
- Lo que devuelve llega como «sin verificar»: el asistente principal comprueba en el código cada afirmación importante antes de usarla o de contársela al dueño.
- Si contradice a un agente de Claude, se resuelve mirando el código, no eligiendo a ciegas.
- El código que se le pasa sale a servidores de terceros: no se usa con información sensible.
- En las sesiones en la nube hay que reinstalarlo cada vez (`npm i -g opencode-ai`); el agente lo hace solo.

Reglas:

- Los puntos que tocan el mismo archivo se hacen uno después del otro, no en paralelo.
- Los cambios chicos, como un color o un texto, se hacen sin agentes, salvo que el dueño pida lo contrario.
- Antes de subir a `main` o de actualizar el juego publicado, se le pregunta al dueño.

## Herramientas de Claude Code en este repositorio

| Qué | Dónde | Para qué |
|---|---|---|
| Skill `probar-juego` | `.claude/skills/probar-juego/` | Las tres pruebas de siempre: partida nueva hasta un partido en vivo, celular y partida vieja. |
| Skill `publicar` | `.claude/skills/publicar/` | El protocolo de «Publicar todo». Solo la invoca el dueño, escribiendo `/publicar`. |
| Skill `mapa-del-juego` | `.claude/skills/mapa-del-juego/` | Guía del código: trampas, modelo de datos, funciones clave, orden de carga y envoltorios. Claude la lee antes de programar. |
| Skill `nueva-funcion` | `.claude/skills/nueva-funcion/` | Pasos para agregar algo al juego, con recetas para probar lo que tarda meses en aparecer. |
| Skill `partidas-guardadas` | `.claude/skills/partidas-guardadas/` | Reglas para no romper las partidas de los jugadores. |
| Skill `buscar-errores` | `.claude/skills/buscar-errores/` | Reproduce un error, busca la causa y propone el arreglo. |
| Skill `comparar-juegos` | `.claude/skills/comparar-juegos/` | Compara con otros juegos y elige qué conviene adaptar. |
| Skill `disenar-mejora` | `.claude/skills/disenar-mejora/` | Evalúa una idea y la deja escrita para programar. |
| Skill `escribir-contenido` | `.claude/skills/escribir-contenido/` | Textos originales en el formato del juego. |
| Skill `medir-balance` | `.claude/skills/medir-balance/` | Simula miles de partidos y busca tácticas tramposas o sin efecto. |
| Skill `planificar-version` | `.claude/skills/planificar-version/` | Ordena los pendientes y escribe las novedades. |
| Skill `revisar-juego` | `.claude/skills/revisar-juego/` | Compara la versión publicada con la última revisada. |
| Skill `simular-temporada` | `.claude/skills/simular-temporada/` | Juega temporadas enteras: errores, mensajes y decisiones sin efecto. |
| Agente `probador` | `.claude/agents/probador.md` | Corre las pruebas y devuelve solo resultados y errores. |
| Agente `revisor` | `.claude/agents/revisor.md` | Revisa cada cambio antes del commit. |
| Agente `opencode` | `.claude/agents/opencode.md` | Le pasa una tarea a OpenCode (modelos gratuitos) y devuelve su respuesta sin verificar. Para lecturas y segundas opiniones; código solo en un worktree aparte. El código que se le pasa va a los servidores de OpenCode. |
| Hook de sintaxis | `.claude/hooks/sintaxis.js` | Después de editar un `.js`, lo revisa como lo lee el navegador y avisa si quedó un error de sintaxis. |
| Hook de autoría | `.claude/hooks/autoria.js` | Frena un commit que no cumpla la regla de autoría de arriba. |

La carpeta `.claude/` es solo para trabajar: no va al juego publicado.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- When graphify-out/graph.json exists, use the graph before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. For a precise structural lookup, run a terse `file:line` command — `graphify def NAME`, `graphify callers NAME` / `graphify callees NAME` (add `--depth 3` for callers of callers), `graphify chain FROM TO`, `graphify importers FILE`, `graphify tests NAME`, or `graphify outline FILE`; `callers` already cross-checks with rg, so do not grep again to confirm. Use `graphify query "<question>"` for a broad question about how a feature spans files. Read raw files only for the lines these commands point to. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.
