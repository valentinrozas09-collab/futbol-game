---
name: disenar-mejora
description: "This skill should be used when the user brings or asks for ideas for Fubol Manager, as in \"qué le agregarías al juego\", \"qué opinás de esta idea\", \"sacá ideas de Football Manager\", \"quiero agregar un modo jugador\", \"escribime las instrucciones para programarlo\" or \"hagamos la reunión de los lunes\". Evaluates ideas against what already exists and turns the chosen one into a clear spec ready to program.\n"
metadata:
  version: "0.1.0"
---

# Diseñar mejoras para Fubol Manager

Leer `references/juego.md` antes de opinar. Es una foto de una fecha: si hay navegador, confirmar en el código publicado qué existe hoy.

## Evaluar una idea

Clasificarla en: ya existe, existe a medias, falta, o no conviene. Después pasarla por estos filtros:

1. **¿Cambia algo real?** Si no modifica el partido, los jugadores, la confianza o la temporada, no entra.
2. **¿Se conecta?** Vale más unir dos sistemas que ya están que sumar uno suelto.
3. **¿Es una decisión?** Tiene que haber al menos dos opciones razonables, cada una con su costo.
4. **¿Lo hace un DT?** Lo que es de dirigentes, que lo maneje el club.
5. **¿Mantiene el ritmo?** No frenar al que quiere jugar rápido.

Dar una opinión clara, también cuando la idea no convenga. Si se dice que algo es único, buscar antes qué juegos lo hacen. De otros juegos se toman mecánicas, nunca textos, nombres ni diseño.

## Escribir las instrucciones

Una mejora por vez, con esta estructura:

- **Qué es y para qué**, en dos frases.
- **Qué ve el jugador:** pantalla, textos exactos y botones, en español rioplatense.
- **Reglas:** números, condiciones, topes y qué pasa si el jugador lo ignora.
- **Con qué se conecta:** módulos que lee y módulos que modifica.
- **Partidas viejas:** qué valor toma en una partida ya empezada.
- **Cómo se prueba:** casos concretos, más una medición si toca el partido.
- **Qué queda afuera** de esta versión.

Marcar como propuesta todo número que no salga del código o de una medición. Ajustarlo después con la skill medir-balance.
