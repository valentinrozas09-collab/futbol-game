---
name: probar-juego
description: "Prueba Fubol Manager en el navegador después de un cambio de código: partida nueva hasta la fecha 1 con un partido en vivo, recorrido en tamaño celular y apertura de una partida vieja. Usala después de cada cambio, antes de cada commit, o cuando el dueño pida \"probá el juego\"."
---

# Probar el juego

Las tres pruebas son las que pide el dueño después de cada cambio. Están en `scripts/` y usan Playwright con Chromium.

| Prueba | Comando (desde la raíz del repositorio) | Qué controla |
|---|---|---|
| Partida | `node .claude/skills/probar-juego/scripts/partida.js` | Partida nueva → «Continuar» hasta el primer partido oficial → partido en vivo completo → informe. |
| Celular | `node .claude/skills/probar-juego/scripts/celular.js` | Todas las pantallas en un iPhone emulado, más un partido. Avisa qué elementos se salen del ancho. |
| Partida vieja | `node .claude/skills/probar-juego/scripts/partida-vieja.js` | Crea una partida con una versión vieja del juego (de hace 7 días o más, sacada de git), la abre con la actual y juega hasta fin de año. |

Cada prueba:

- termina con `SIN ERRORES` (código de salida 0) o con la lista `ERRORES:` (código 1);
- guarda capturas en la carpeta temporal del sistema, en `fubol-pruebas/<prueba>`, o en la carpeta que se le pase como primer argumento.

Opciones:

- `partida.js [carpeta] [id-de-club]`
- `partida-vieja.js [carpeta] [commit-viejo] [días-a-jugar-en-la-vieja]`

## Cómo usarla

1. Correr las tres pruebas. Son independientes y se pueden correr a la vez.
2. Si hay errores, mirar las capturas de la carpeta indicada antes de concluir nada.
3. Los avisos de "se sale del ancho del celular" no cuentan como error. Comparar con lo que ya pasaba antes del cambio: solo es un problema nuevo si aparece una pantalla que antes no salía.
4. Para revisar a ojo una pantalla, abrir la captura con la herramienta de lectura de imágenes.

## Requisitos

- Node.js y Playwright con Chromium. Si falta, la prueba lo avisa y termina con código 3. En las sesiones en la nube de Claude Code ya vienen instalados.
- `partida-vieja.js` necesita el historial de git y crea por un rato una copia temporal (worktree), que borra al terminar.
