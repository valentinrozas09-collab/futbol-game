---
name: medir-balance
description: "This skill should be used when the user asks about tactics or balance in Fubol Manager, as in \"cuál es la mejor táctica\", \"está balanceado\", \"hay alguna trampa\", \"qué formación conviene\", \"medí las tácticas\" or \"la presión alta es muy fuerte\". Simulates thousands of matches with the game's own engine to find dominant tactics and decisions that have no effect.\n"
metadata:
  version: "0.1.0"
---

# Medir el balance de Fubol Manager

1. Abrir https://fubolmanager.qd.je/ en un navegador que permita ejecutar JavaScript y pegar `scripts/balance.js`. Sin navegador no hay medición: decirlo y no estimar resultados.
2. Ejecutar `FMbal.control()` y consultar `JSON.stringify(FMbal.estado)` cada tanto con llamadas cortas, hasta `listo: true`. No esperar dentro de una sola llamada: se corta a los 45 segundos.
3. Comparar con `references/mediciones.md`.
4. Para lo que se destaque, repetir con `n: 3200` antes de afirmarlo. Diferencias menores al doble de `margen` cuentan como empate.
5. Recargar la página al terminar.

## Valores de la táctica

`ment` 0 a 4 (muy defensiva a muy ofensiva) · `press`, `tempo`, `width`, `line` 0 a 2 (de menos a más) · `pass` 0 corto, 1 mixto, 2 directo · `counter` 0 o 1. Confirmarlos en `G.TACT_OPTS`, porque el juego cambia.

## Buscar la mejor táctica

Hay 2.430 combinaciones. Probar todas con pocos partidos (96), pasar las 80 mejores a 640 y las 10 mejores a 3.200. Después:

- probar los dibujos con unos ocho planteles de distinto nivel, porque dependen de los jugadores;
- repetir contra rivales reales más fuertes, parejos y más débiles, usando `G.aiTactic(rival, club, false)` como táctica del rival.

Dar la receta en una tabla según el rival, con cuánto rinde contra jugar equilibrado.

## Cómo leerlo

- **Trampa:** una opción que rinde mucho más contra casi todos los estilos. Avisarlo como problema del juego.
- **Decorado:** una decisión que no cambia el resultado. También es un problema.
- **Sano:** cada estilo le gana a unos y sufre con otros, con promedios cercanos.
- **Realismo:** si gana algo que en el fútbol real no tendría sentido, explicar por qué y qué costo le falta.

Aclarar siempre los límites: cancha neutral, familiaridad al 100% y planteles descansados. Quedan afuera el desgaste de la temporada, el clima, el árbitro, los viajes y que los rivales estudien partidos anteriores, salvo que se prueben aparte.
