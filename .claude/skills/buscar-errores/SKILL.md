---
name: buscar-errores
description: "This skill should be used when something fails or looks wrong in Fubol Manager, as in \"encontré un error\", \"se trabó el juego\", \"esto no anda\", \"no me guarda la partida\", \"buscá errores\", \"revisalo en el celular\" or when the user shares a screenshot of a problem in the game.\n"
metadata:
  version: "0.1.0"
---

# Buscar errores en Fubol Manager

## Si el usuario trae un error

1. Reunir qué estaba haciendo, qué esperaba y qué pasó. Preguntar solo lo que no se pueda ver en la captura o en el juego.
2. Reproducirlo en una partida de prueba. Si no se reproduce, decirlo y no inventar la causa.
3. Buscar la causa en el código publicado (`/js/*.js`) y señalar módulo y línea.
4. Entregar la corrección escrita: causa, cambio propuesto, a qué más afecta y cómo comprobarla.

## Si pide una búsqueda general

- Recorrer todas las pantallas mirando los errores de la consola.
- Tamaño celular (375 px): nada cortado, botones de al menos 40 px, textos legibles. Volver al tamaño normal.
- Partido en vivo: cambios, lesión, expulsión, entretiempo, alargue y penales.
- Textos que contradigan los números, nombres cortados, plurales y tildes.
- Partida vieja: cargarla en memoria y ver que las novedades no la rompan.
- Usar la skill simular-temporada para lo que aparece a la larga.

## Cuidados

Las partidas guardadas son del usuario: no borrarlas ni pisarlas. Si el problema es del guardado, sugerir primero exportar una copia desde Club.

## Entrega

Ordenar por gravedad: **rompe la partida**, **engaña al jugador**, **molesta**, **detalle**. En cada uno: cómo reproducirlo, causa (comprobada o probable) y arreglo. Si no apareció nada, decir qué se revisó y qué no.
