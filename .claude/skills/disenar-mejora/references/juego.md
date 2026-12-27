# Cómo está el juego (24 de diciembre de 2026)

Juego web en JavaScript, con un archivo por tema en `/js/`. Las partidas se guardan en el navegador. Resumen tomado de los encabezados del código; no todo se probó en pantalla.

## Módulos

- **Base:** core, data, gen (jugadores inventados, clubes argentinos reales), ui, ui2.
- **Partido:** engine, match_ui, pitch, movcol, ambiente, roles, formaciones, calificaciones, arbitraje, clima, postpartido.
- **Trabajo del DT:** agenda (horas por semana), semana, entreno, ejercicios, dt (plan, prensa, pretemporada), informe, planificacion.
- **Plantel:** vestuario, jerarquia, capitan, charla, imprevistos, carga, minutos.
- **Club:** staff, cuerpo, directiva, dirigentes, identidad, hinchada.
- **Mercado y juveniles:** market, scouting, prestamos, cantera, juveniles, europa.
- **Competencias:** liga, ascenso, intl, titulos.
- **Mundo:** world, direccion (DT y gestión de los clubes rivales), analisis (los rivales estudian tus partidos), ascensovida, logistica.
- **Carrera del DT:** carrera, especialidades, filosofia.

## Ideas conversadas

Confirmar en el código si ya se hicieron.

1. **Reunión de los lunes:** reunir los avisos del cuerpo técnico y repartir ahí las horas de la agenda.
2. **Ritmo elegible** para "Continuar": rápido, normal o DT completo.
3. **Entrenar un estilo**, no solo un dibujo: que presionar bien se aprenda.
4. **Modo DT**, donde precios, presupuesto y negociaciones quedan para el club.
5. **Modo jugador, "Los dos lados del banco":** jugar como futbolista en el mismo mundo donde se fue DT, dirigido por un técnico con el estilo del propio usuario. Se plantea porque los simuladores de carrera a pura decisión ya existen (Copero, El Ídolo) y EA FC permite pasar de jugador a DT. Antes de hacerlo, probar un solo partido.

## Riesgo actual

El juego suma sistemas muy rápido. Priorizar que se comuniquen, que se entiendan y que estén balanceados antes de agregar otro.
