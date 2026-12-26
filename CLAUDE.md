# Instrucciones para Claude

## Autoría de los commits

El único autor del repositorio en GitHub es **Futbol-Total `<valentinrozas09@gmail.com>`**.

- Antes del primer commit de cada sesión, configurá la identidad en este repositorio:

  ```bash
  git config user.name "Futbol-Total"
  git config user.email "valentinrozas09@gmail.com"
  ```

- Los mensajes de commit no llevan líneas `Co-Authored-By`, `Claude-Session` ni ninguna otra mención de coautoría o del asistente.
- Las descripciones de pull requests tampoco llevan líneas de atribución al asistente.
- No reescribas la historia existente para cambiar autores: la regla vale para los commits nuevos.
- No cambies esta regla salvo que el dueño del repositorio lo pida.

## Forma de trabajar al programar: varios agentes

Cuando el dueño pide cambios de código, el trabajo se reparte entre varios agentes, cada uno con una tarea distinta. El asistente principal coordina.

| Agente | Qué hace |
|---|---|
| **Lector** | Lee el código de la parte a tocar y explica cómo funciona, sin cambiar nada. Si lo pedido no coincide con el código, se avisa al dueño en lugar de suponer. |
| **Programadores** | Uno por cada punto pedido, cada uno en una copia separada del repositorio (worktree), para que no se pisen. |
| **Probador** | Prueba el juego en el navegador: nueva partida, avanzar hasta la fecha 1, jugar un partido en vivo, revisarlo en tamaño celular y con una partida vieja. Informa los errores. |
| **Revisor** | Revisa cada cambio terminado buscando errores y cambios fuera de lo pedido. |

El asistente principal:

- les da las instrucciones a los agentes y junta su trabajo;
- hace un commit por cada punto, con la autoría indicada más arriba;
- al final le da al dueño el resumen: qué se arregló, qué no se pudo y qué queda para que decida él.

Reglas:

- Los puntos que tocan el mismo archivo se hacen uno después del otro, no en paralelo.
- Los cambios chicos, como un color o un texto, se hacen sin agentes, salvo que el dueño pida lo contrario.
- Antes de subir a `main` o de actualizar el juego publicado, se le pregunta al dueño.
