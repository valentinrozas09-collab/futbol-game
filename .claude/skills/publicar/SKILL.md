---
name: publicar
description: Sube los cambios de la rama de trabajo a main y actualiza el juego publicado (el artefacto de claude.ai). Solo la invoca el dueño, con /publicar o diciendo "Publicar todo".
disable-model-invocation: true
---

# Publicar todo

Lleva a `main` lo que está en la rama de trabajo y actualiza el artefacto del juego con los archivos que cambiaron. Seguir los pasos en orden: si uno falla, frenar y avisar al dueño sin seguir.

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

3. **Qué archivos cambiaron:** `git diff --name-only <main anterior>..HEAD`. Al juego van solo los archivos que se sirven: `index.html`, `css/`, `js/`, `nombres.js`, íconos, `manifest.webmanifest` y `og.png`. Nunca `CLAUDE.md`, `README.md`, `.claude/` ni `herramientas/`.

4. **Subir a main** (reintentar hasta 4 veces si falla la red):

   ```bash
   git push origin <rama-de-trabajo>:main
   ```

5. **Comparar con el juego actual.** Llamar a `list_files` del artefacto. Para cada archivo que se va a reemplazar, comparar su `sha256` con `git show <main anterior>:<archivo> | sha256sum`.
   - Si no coinciden, alguien cambió el juego por fuera: avisar y frenar.
   - Un archivo nuevo no tiene con qué compararse.

6. **Versión actual:** `get_artifact` del artefacto y anotar `version` y `read`.

7. **Actualizar:** `publish_files` con:
   - el `slug`;
   - `base_version` = la versión del paso 6;
   - en `files`, solo los archivos del paso 3, con su ruta servida (`as`) y la ruta absoluta en disco (`path`);
   - si `read` no es `owner`, también `shared_live` con ese valor.

   El resto de los archivos queda igual.

8. **Informar al dueño:**
   - el commit en el que quedó `main`;
   - la versión nueva del artefacto y su enlace;
   - qué archivos se reemplazaron;
   - que sigue privado (si es así).

   Decir **"actualicé el juego"**, nunca "publiqué": "publicar" suena a compartido con otros.
