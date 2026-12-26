---
name: publicar
description: Sube los cambios de la rama de trabajo a main y actualiza el juego publicado (el artefacto de claude.ai). Solo la invoca el dueño escribiendo /publicar.
disable-model-invocation: true
---

# Publicar todo

Lleva a `main` lo que está en la rama de trabajo y actualiza el artefacto del juego con los archivos que cambiaron. Seguir los pasos en orden: si uno falla, frenar y avisar al dueño sin seguir.

Claude no puede cargar esta skill por su cuenta (`disable-model-invocation`): se activa cuando el dueño escribe `/publicar`. Si el dueño dice «Publicar todo» sin la barra, Claude sigue estos mismos pasos a mano, porque es el mismo pedido.

**Datos fijos**

- Artefacto del juego: slug `c709e25f-f762-4e76-9fec-a814dad37491`. Es privado (solo lo ve el dueño).
- Repositorio: `valentinrozas09-collab/futbol-game`.

## Pasos

1. **Todo commiteado.** `git status --short` no debe mostrar cambios en archivos del juego. Si los hay, avisar y frenar.

2. **Main no tiene nada que falte en la rama.**

   ```bash
   git fetch origin main && git merge-base --is-ancestor FETCH_HEAD HEAD
   ```

   Si falla, en `main` hay commits que la rama no tiene. Avisar y frenar: **nunca forzar el push**. Anotar `git rev-parse --short FETCH_HEAD`: es el main anterior.

3. **Qué archivos cambiaron:** `git diff --name-status <main anterior>..HEAD`.
   - Al juego van solo los archivos que se sirven: `index.html`, `css/`, `js/`, `nombres.js`, `favicon.svg`, `icon-180.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `manifest.webmanifest` y `og.png`.
   - Nunca van `CLAUDE.md`, `README.md`, `.claude/`, `herramientas/` ni las capturas sueltas de la raíz (`m_*.png`, `v_*.png`, `s0.png`, `s1.png`).
   - Los archivos con estado `D` (borrados) no se envían: van en `remove` en el paso 7. Los renombrados (`R`) son un borrado más un archivo nuevo.
   - Si no cambió ningún archivo del juego, se sube a main igual, pero no se toca el artefacto.

4. **Comparar con el juego actual, antes de subir nada.** Llamar a `list_files` del artefacto. Para cada archivo que se va a reemplazar o borrar, comparar su `sha256` con `git show <main anterior>:<archivo> | sha256sum`.
   - Si no coinciden, alguien cambió el juego por fuera: avisar y frenar, sin haber tocado main.
   - Un archivo nuevo no tiene con qué compararse.
   - Si `list_files` no devuelve `sha256`, avisar al dueño que no se pudo comparar y preguntar si sigue.

5. **Subir a main** (reintentar hasta 4 veces si falla la red):

   ```bash
   git push origin <rama-de-trabajo>:main
   ```

6. **Versión actual:** `get_artifact` del artefacto y anotar `version` y `read`.

7. **Actualizar:** `publish_files` con:
   - el `slug`;
   - `base_version` = la versión del paso 6;
   - en `files`, solo los archivos nuevos o cambiados del paso 3, con su ruta servida (`as`) y la ruta absoluta en disco (`path`);
   - en `remove`, los archivos borrados del paso 3, si los hay;
   - si `read` no es `owner`, también `shared_live` con ese valor.

   El resto de los archivos queda igual.

8. **Informar al dueño:**
   - el commit en el que quedó `main`;
   - la versión nueva del artefacto y su enlace;
   - qué archivos se reemplazaron;
   - que sigue privado (si es así).

   Decir **"actualicé el juego"**, nunca "publiqué": "publicar" suena a compartido con otros.
