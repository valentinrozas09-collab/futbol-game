---
name: partidas-guardadas
description: "Reglas para que un cambio en Fubol Manager no rompa las partidas guardadas de los jugadores (qué se guarda, cómo se migra, valores por defecto, qué no puede ir en G.S). Usala siempre que un cambio agregue, cambie o borre datos en G.S, en un jugador o en un club, o toque G.ATTRS, G.migrate, G.pack o las listas de clubes."
user-invocable: false
---

# Partidas guardadas

Un jugador que pierde su partida no tiene cómo recuperarla, sobre todo en el celular. Todo dato nuevo tiene que funcionar en **tres** casos:

1. una partida nueva;
2. una partida vieja que no tiene el dato;
3. una partida guardada y vuelta a abrir, que pasa por `G.pack` y `G.unpack`.

## Cómo funciona, en corto

- Se guarda **todo `G.S`** como JSON (`G.pack`, en `js/ui.js`), comprimido en `localStorage`. Es automático al terminar cada «Continuar», después de un partido en vivo y en algunas acciones más.
- Al abrir, `U.load` llama a `G.migrate` (`js/staff.js`). Las migraciones no tienen número de versión: cada una corre **si falta un campo**.
- Solo se rechaza una partida si `!S.fmt || S.fmt < G.FMT` (hoy `G.FMT` es 2): sin `fmt` también se rechaza. Las anteriores al 17/12/2026 (commit `f0d4cff`) se rechazan **a propósito**, con un aviso al jugador.

## Reglas al programar

1. **Dato nuevo que usa solo tu módulo:** valor por defecto perezoso, con un único punto de acceso. Ejemplo: `G.pibeList = function () { return (G.S.pibes = G.S.pibes || []); }`. El que lo lee tiene que tolerar `undefined` (`p.joined || G.S.day`).
2. **Dato que cambia de forma o de significado, entidades nuevas (clubes, puestos) o algo que la interfaz lee al dibujar:** migración en `G.migrate` (o en un `G.xxxMigrate` llamado desde ahí), que se pueda correr dos veces sin daño y con su guarda (`if (!S.xxx)`).
3. `G.migrate` **no corre en una partida nueva:** el dato también tiene que crearse ahí.
4. **Nunca subir `G.FMT`** sin que lo decida el dueño: invalida todas las partidas existentes.
5. **En `G.S` solo datos:** nada de funciones, `Set`, `Map`, `Date`, `NaN` ni referencias circulares. Una referencia circular hace fallar todos los guardados siguientes.
6. **Guardar ids, no copias** de jugadores o clubes: `pid`, no el objeto.
7. **Decimales:** `G.pack` redondea todo a 2 decimales. Un acumulador de milésimas (`0.004`) vuelve como `0`.
8. **Atributos:** en un objeto con `hid`, la clave `a` se guarda como 34 números según el orden de `G.ATTRS`. Un atributo nuevo va **al final** y necesita valor en la migración. No usar `a` ni `hid` como nombres de campo para otra cosa.
9. **No reordenar ni insertar en el medio** de `G.CLUBS` ni de `G.FOREIGN`: cada partida apunta a los clubes por su posición en esas listas.

## Cómo probarlo

- `node .claude/skills/probar-juego/scripts/partida-vieja.js` crea una partida con la versión de hace una semana y la abre con la actual.
- Si el cambio afecta a algo que aparece más adelante (fin de temporada, un mensaje), hay que avanzar en la partida vieja hasta esa situación (ver las recetas de la skill `nueva-funcion`).
- Para comprobar el caso 3, hacer `G.U.load(G.pack(G.S))` en la misma página y verificar que el dato sigue igual.

## Referencia completa

[referencia.md](referencia.md) tiene el detalle con archivo y línea:

- formatos y espacio ocupado;
- cada migración de `G.migrate`, en orden;
- exportar e importar;
- por qué no abren las partidas de la primera versión.
