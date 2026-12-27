---
name: simular-temporada
description: "This skill should be used when the user wants to see how a whole season of Fubol Manager plays out, as in \"simulá una temporada\", \"jugá varios años\", \"qué sistemas son decorado\", \"hay demasiados mensajes\", \"se rompe algo a la larga\" or \"cómo evoluciona la moral\". Plays full seasons in memory, answering every decision, and reports errors, event frequency and choices that change nothing.\n"
metadata:
  version: "0.1.0"
---

# Simular temporadas de Fubol Manager

1. Abrir https://fubolmanager.qd.je/ en un navegador que permita ejecutar JavaScript, en la pantalla de inicio. Sin navegador no hay simulación: decirlo.
2. Pegar `scripts/temporada.js`, después `await FMtemp.empezar('Godoy Cruz')` y `FMtemp.correr({ temporadas: 2 })`.
3. Consultar `JSON.stringify(FMtemp.resumen())` con llamadas cortas hasta `listo: true`. Dos temporadas llevan alrededor de un minuto y medio.
4. Recargar la página al terminar: descarta la simulación y vuelve a habilitar el guardado. No omitirlo.

Para comparar formas de jugar, pasar `elegir: m => índice` y repetir con otra. Una sola temporada depende mucho del azar: antes de afirmar que una decisión conviene, repetir varias veces.

## Qué mirar

- **Errores y textos rotos:** van primero en el informe.
- **Frecuencia:** decisiones que se repiten demasiado, meses vacíos o saturados, avisos que no piden nada.
- **Opciones sin efecto:** `sinEfecto` igual a `n`. "No hacer nada" puede ser correcto. Lo contrario no alcanza: que algo se modifique no prueba que se note al jugar. Buscar en el código cuánto pesa.
- **Medidores que se pegan** a un extremo: moral, confianza, hinchada, caja.
- **Resultado:** puesto final contra objetivo y goles por partido.

Comparar con `references/temporadas.md`. Aclarar que el asistente arma el once, las ofertas por jugadores se rechazan y no se ficha ni se usa la agenda.
