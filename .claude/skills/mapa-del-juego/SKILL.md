---
name: mapa-del-juego
description: Guía de referencia del código de Fubol Manager (estado G.S, jugador, club, funciones clave, ciclo del día, fin de temporada, mensajes con opciones, interfaz, orden de carga, envoltorios). Leela antes de programar, revisar o depurar cualquier cosa del juego, para no equivocarte con las convenciones.
user-invocable: false
---

# Mapa del juego

Fubol Manager es JavaScript puro, sin build. Todo cuelga de dos globales: `G` (lógica, estado en `G.S`) y `G.U` (interfaz). Los archivos de `js/` se cargan en el orden de `index.html` y cada uno agrega o envuelve funciones.

## Las trampas que ya causaron errores

Leelas siempre, aunque no abras el resto.

1. **Sueldo del jugador:** `p.contract.wage` (semanal). `p.wage` no existe. `p.contract` es `null` en los libres. El cuerpo técnico sí usa `s.wage`.
2. **Nombre:** `p.fn` (nombre) y `p.ln` (apellido). Para mostrar, `G.fullname(p)` o `G.pname(p)`, y dentro de HTML siempre con `G.esc(...)`.
3. **Nacionalidad:** códigos de `G.NATS` (`'ARG'`, `'URU'`, `'BRA'`…), nunca el nombre del país.
4. **`G.newPlayer` no agrega el jugador al mundo:** después hay que hacer `S.players[p.id] = p`. Y `G.signPlayer` no lo saca del club anterior: antes va `G.releasePlayer(p)`.
5. **Fin de temporada:** cuando corre `G.SEASON_END`, `S.year` todavía es el año que termina y `S.day` es el 22/12. Edades, contratos y estadísticas del plantel todavía no se actualizaron (los juveniles de inferiores sí cumplieron años), pero las categorías (`c.div`) ya son las nuevas.
6. **`S.clubs` es un array** (`clubs[id]`); **`S.players` y `S.staff` son objetos** (`Object.values`).
7. **No hay `p.ovr` ni `c.bud`:** la valoración es `G.ovr(p)` (en pantalla, `G.ovrShown(p)` por el ojeo) y el tope salarial es `c.wBud`.
8. **Plata:** `G.income(c, cat, v)` y `G.expense(c, cat, v)`, no tocar `c.bal` a mano.
9. **Mensajes con opciones:** `G.OPTH` nace en `hinchada.js`. Un archivo que carga antes no puede registrar manejadores. El manejador tiene que revalidar todo, porque el dueño puede responder días después.
10. **`G.endDay` no juega el partido del usuario:** si hay uno pendiente, hay que jugarlo antes (`G.makeMatch(fx, false).runAll()` y `G.applyResult(fx, m)`).

## Dónde está el resto

| Archivo | Qué tiene |
|---|---|
| [modelo.md](modelo.md) | Estado `G.S`, campos del jugador y del club, valoración y dinero, firmas de las funciones clave, mensajes con opciones, partidos, orden exacto de `G.endDay` y `G.endSeason`, cómo agregar cajas y clics a la interfaz. También los errores conocidos que siguen sin corregir. |
| [inventario.md](inventario.md) | Los 61 archivos en orden de carga con su función; quién se registra en `G.DAILY`, `G.WEEKLY` y `G.SEASON_END`; todas las cadenas de funciones envueltas; todos los manejadores de `G.OPTH`. |

## Cómo usar esta guía

- Antes de tocar una función, buscala en `inventario.md`. Si está envuelta, el cambio puede depender de en qué capa se haga.
- Los números de línea son de diciembre de 2026. Si no coinciden, buscá el nombre con grep: el código manda sobre la guía.
- Si encontrás que algo de acá ya no es cierto, corregilo en el mismo commit del cambio que lo volvió falso.
- Para agregar una función nueva, seguí la skill `nueva-funcion`. Para cualquier dato que se guarde, la skill `partidas-guardadas`.
