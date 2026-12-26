---
name: nueva-funcion
description: Procedimiento paso a paso para agregar una función nueva a Fubol Manager (archivo nuevo en js/, orden de carga, enganche al día o a la semana, mensajes con opciones, envoltorios, datos guardados, caja en pantalla, textos y pruebas), con recetas para probar lo que tarda meses en aparecer. Usala cada vez que el dueño pida algo nuevo para el juego.
---

# Agregar una función nueva

Todas las funciones recientes del juego (cancha propia, micro, intimación, asamblea, el pibe en Europa, creador de entrenador, carrera de jugador) siguieron el mismo camino. Seguilo en orden.

Antes de empezar, leé la skill `mapa-del-juego`, por lo menos sus trampas.

## Pasos

1. **Leer antes de escribir.** Leé la parte del juego que se toca y buscá si ya hay un gancho: `G.DAILY`, `G.WEEKLY`, `G.SEASON_END`, `G.OPTH` o una función para envolver (lista completa en `mapa-del-juego/inventario.md`). Si lo pedido no coincide con el código, avisá al dueño en lugar de suponer.

2. **Archivo nuevo en `js/`,** salvo que el cambio sea chico y tenga un lugar natural:
   - cabecera con las reglas en castellano;
   - constantes en `G.MAYUSCULAS`;
   - nombres con prefijo propio;
   - el estado se lee dentro de cada función (`var S = G.S`), nunca al cargar el archivo.

   Un archivo del núcleo se toca solo si falta el gancho. En ese caso se agrega con respaldo, por ejemplo `G.xOf ? G.xOf(p) : valor`.

3. **Una línea en `index.html`,** después de todo lo que el archivo usa o envuelve:
   - después de `hinchada.js` si usa `G.OPTH`;
   - antes de `pitch.js`, `movcol.js` y `match_ui.js`.

4. **Engancharlo al tiempo** con `G.DAILY.push`, `G.WEEKLY.push` o `G.SEASON_END.push`, usando `G.X = G.X || []`. Cada enganche controla:
   - que haya club del usuario;
   - una fecha fija o un enfriamiento en días;
   - que no haya otro mensaje igual pendiente;
   - que los jugadores sigan existiendo.

   Azar siempre con `G.rand`, `G.ri` y `G.pick`, nunca con `Math.random`.

5. **Mensajes con opciones:** `G.msg(..., { act: 'opt', fn, opts })` y `G.OPTH[fn] = function (m, k)`.
   - Revalidá todo: el dueño puede responder meses después.
   - `{txt}` cierra el mensaje; `{err}` lo deja abierto.
   - Si hay un plazo, cerralo vos cuando vence.

6. **Envolver sin romper:**
   - llamá al original con `base.apply(this, arguments)` y devolvé lo mismo;
   - en `makeMatch` y `applyResult`, filtrá el partido del usuario y los amistosos.

7. **Datos guardados:** seguí la skill `partidas-guardadas`. En corto:
   - valor por defecto perezoso;
   - ids, no copias;
   - nada de funciones dentro de `G.S`;
   - que funcione en una partida nueva, en una vieja y en una recargada.

8. **Pantalla:**
   - caja `.box` insertada envolviendo la vista;
   - clics con un `data-` propio;
   - la lógica en una función `G.xAct(k)` que devuelve el texto del aviso;
   - nada de anchos fijos grandes;
   - contraste legible;
   - lo importante, visible sin bajar.

9. **Textos:**
   - castellano rioplatense con voseo, contado por un personaje del club;
   - `G.esc()` en todo nombre dentro de HTML, menos en el asunto del mensaje, que ya se escapa solo;
   - plurales bien puestos ("1 gol", "2 goles");
   - nada de doble punto.

   Para mucho texto, usá la skill `escribir-contenido` del plugin `fubol-manager`, si está instalado en la sesión.

10. **Probar la función** con [recetas.js](recetas.js), que adelanta días o temporadas, fuerza situaciones, responde mensajes y recarga la partida:
    - el caso normal;
    - la respuesta tardía;
    - el jugador que ya no está;
    - la recarga.

11. **Cierre:**
    - agente `probador` con las tres pruebas de `probar-juego`;
    - agente `revisor`;
    - un commit por punto, con la autoría de `CLAUDE.md`.

## Guía con ejemplos

[guia.md](guia.md) tiene cada paso con código real del juego (archivo y línea), los errores que ya se cometieron y cómo se corrigieron, y más recetas de prueba.
