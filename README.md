# Gestor de Fútbol

Juego de gestión de fútbol para el navegador: la experiencia de un modo carrera, con la profundidad de un simulador de entrenador. Todo está en español, con los clubes del fútbol argentino (definidos en `nombres.js`) y jugadores, clubes extranjeros y copas inventados.

## Cómo jugar

Abrí `index.html` en el navegador. No hace falta instalar nada ni usar un servidor.

1. Poné tu nombre y elegí uno de los 32 clubes (Primera División o Primera Nacional).
2. Revisá la **Táctica** y el **Entrenamiento**.
3. Tocá **Continuar** para avanzar los días hasta el próximo partido o hasta que llegue un mensaje importante.
4. En cada partido elegís la charla previa y después lo jugás **en vivo** o pedís el **resultado rápido**.

## Qué incluye

| Área | Detalle |
|---|---|
| Jugadores | 34 atributos en escala 1-20 (técnicos, mentales, físicos y de arquero) y rasgos ocultos (profesionalismo, ambición, regularidad, propensión a lesiones, presión). También potencial, polivalencia por posición, moral, estado físico, ritmo de juego y forma. |
| Motor de partido | Simulación minuto a minuto: posesión según el mediocampo, ocasiones según ataque contra defensa, tipos de jugada (pase filtrado, centro, tiro lejano, gambeta, contragolpe, pelota parada, penal), goles esperados (xG), cansancio, lesiones, tarjetas y cambios. Con relato, notas y figura del partido. |
| Táctica | 9 formaciones, 7 instrucciones de equipo, 6 planteos predefinidos, familiaridad con la formación, capitán y pateadores. |
| Partido en vivo | Velocidad regulable, cambios, mentalidad, presión y ritmo durante el juego, charla del entretiempo y alargue con penales en la copa. |
| Entrenamiento | Enfoque semanal e intensidad del equipo, entrenamiento individual y reconversión de posición. El desarrollo depende de la edad, el potencial, los minutos jugados, el profesionalismo y las instalaciones. Desde los 30 años se pierde físico. |
| Competiciones | Dos divisiones de 16 equipos con ascensos y descensos, y una copa de 32 equipos por eliminación directa. Incluye tablas, goleadores, asistidores, promedios e historial. |
| Mercado | Ventanas de pases (julio-agosto y enero), ofertas, contraofertas y negociación de contrato (sueldo, años y rol prometido). Los clubes de la IA compran, venden y te hacen ofertas. También hay agentes libres, lista de transferibles y rescisiones. |
| Ojeo | Fuera de tu liga, los atributos se ven como rangos. Los ojeadores revelan los valores reales y el potencial, con un informe y una recomendación. |
| Finanzas | Taquilla (según capacidad, reputación, forma y precio de la entrada), ingresos comerciales y de TV, premios, sueldos, ventas, y reparto del presupuesto entre fichajes y sueldos. |
| Cuerpo técnico | Seis puestos con atributos propios: asistente (táctica, motivación, lectura de juego), entrenador de campo, preparador físico, jefe médico, jefe de ojeadores y coordinador de inferiores. Cada uno modifica una parte concreta del juego, y la pantalla muestra el efecto en números. Se contratan, renuevan y despiden, con indemnización. |
| Préstamos | Se puede pedir un jugador a préstamo (porcentaje del sueldo a cargo, cargo por préstamo, opción de compra y rol prometido) y ofrecer tus jugadores para que otros clubes los pidan. Muestra las estadísticas del jugador durante el préstamo, el regreso automático a fin de temporada y el sueldo compartido en la masa salarial. Los clubes de la IA también se prestan juveniles entre ellos. |
| Copa Continental de Clubes | Torneo internacional ficticio de 16 clubes: 4 argentinos (los 3 primeros de Primera y el campeón de la Copa Federal) y 12 clubes inventados de Brasil, Uruguay, Chile, Colombia, Paraguay, Perú y Ecuador. Grupos de 4 a ida y vuelta, cuartos y semifinales a dos partidos con marcador global (alargue y penales si hay igualdad) y final única en cancha neutral. Da premios por partido y por fase, sube la reputación y cuenta en las vitrinas. |
| Directiva | Un objetivo por temporada según la fuerza del plantel, y una confianza que sube o baja con cada partido. Si cae demasiado, te despiden y podés aceptar ofertas de otros clubes. |
| Vestuario | Charlas antes del partido y en el entretiempo, y elogios o críticas individuales. Los jugadores se enojan si no se cumple el rol prometido. |
| Temporadas | Envejecimiento, retiros, vencimiento de contratos, juveniles de la cantera cada año, historial y carrera del entrenador. |

## Partidas guardadas

El juego guarda automáticamente en el `localStorage` del navegador (cada partida ocupa entre 1 y 1,5 MB). Para no perderla, usá **Club → Exportar partida** y guardá el texto. Después la podés recuperar con **Importar partida** desde la pantalla inicial.

## Estructura

```
index.html        arranque y carga de scripts
css/style.css     estilos
js/core.js        utilidades, atributos, posiciones, formaciones, valoración
js/data.js        nombres, nacionalidades, clubes por defecto (los reemplaza nombres.js), lesiones
js/gen.js         generación de jugadores, clubes y mundo
js/engine.js      motor de partido
js/world.js       calendario, tablas, resultados, desarrollo, finanzas, directiva, fin de temporada
js/market.js      ojeo, ofertas, contratos e IA del mercado
js/staff.js       cuerpo técnico, préstamos y actualización de partidas viejas
nombres.js        NOMBRES EDITABLES: clubes, siglas, colores, ciudades, estadios, ligas y copas
js/intl.js        Copa Continental: clubes extranjeros, sorteo, grupos, llaves y clasificación
js/ui.js          interfaz: inicio, plantel, ficha de jugador, negociación
js/ui2.js         interfaz: táctica, entrenamiento, calendario, torneos, fichajes, finanzas, club
js/match_ui.js    previa, partido en vivo, entretiempo y resumen
```

## Cambiar nombres de clubes y copas

Abrí `nombres.js` (en la carpeta principal), cambiá el texto entre comillas y recargá el juego. Se pueden cambiar:

- Nombre, sigla, ciudad, estadio, colores y diseño del escudo (liso, franjas, banda, faja, mitades o V) de los 32 clubes argentinos y de los 12 extranjeros.
- Nombre largo y corto de Primera, Nacional, la copa nacional y la copa internacional.
- Nombres de jugadores: por club (sección `jugadores`, con posición opcional) o uno puntual por su nombre actual (sección `renombrar`). Solo cambia el nombre; la calidad, la edad y el puesto siguen siendo los del juego. El nombre queda asignado a ese jugador aunque cambie de club.

Los cambios se aplican a las partidas nuevas y también a las guardadas. Cada línea corresponde siempre al mismo club, así que no hay que cambiar el orden ni agregar o quitar clubes. Si un dato está mal escrito (por ejemplo un color que no tiene formato `#RRGGBB`), el juego lo ignora y usa el valor original. Los textos que ya quedaron escritos en el pasado (noticias, mensajes y trofeos ganados) conservan el nombre que tenían en ese momento.
