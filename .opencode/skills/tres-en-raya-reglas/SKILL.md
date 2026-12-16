---
name: Reglas del Tres en Raya
description: Especificaciones y reglas oficiales del videojuego "Tres en Raya 3D" (tic-tac-toe). Carga este skill para consultar, validar o modificar cualquier regla del juego, comprobar estados de victoria/empate, movimientos válidos y condiciones de partida.
metadata:
  opencode/autoinvoke: true
---

# Reglas del Tres en Raya 3D

Este skill es la **fuente única de verdad** para las reglas del videojuego.
Su objetivo es garantizar que todas las reglas estén documentadas y que el
código del juego sea consistente con esta especificación.

## Cuándo usar este skill

- Cuando se necesite diseñar, revisar o modificar alguna regla del juego.
- Antes de implementar cambios en el motor del juego (`src/game/engine.js`).
- Cuando se necesite validar que un movimiento es legal o que hay un ganador.
- Cuando se documente el tablero, los turnos, las piezas o los modos de juego.

## Cómo usar este skill

1. Lee el documento de referencia en `references/reglas-oficiales.md`. Ahí están
   **todas** las reglas numeradas y la notación canónica del tablero.
2. Cualquier cambio de reglas debe hacerse **primero** en el documento de
   referencia y después en `src/game/rules.js` para mantener sincronía.
3. Para validar un estado concreto (movimiento, victoria o empate) usa el script
   `scripts/validar-reglas.mjs`. Ejemplo:

   ```bash
   node .opencode/skills/tres-en-raya-reglas/scripts/validar-reglas.mjs --tablero "XOX__O__" --turno X
   ```

4. Si una regla cambia, actualiza también su versión en el frontmatter de
   `references/reglas-oficiales.md` y en `src/game/rules.js` (constante `VERSION`).

## Entregables de este skill

- `references/reglas-oficiales.md` — especificación numerada de todas las reglas.
- `scripts/validar-reglas.mjs` — herramienta CLI que valida movimientos, victorias
  y empates contra las reglas.
- `src/game/rules.js` — implementación de referencia de las reglas en el código.

## Notas de mantenimiento

- Mantener el tablero canónico de 9 casillas (0-8) como define la referencia.
- No duplicar lógica: el juego importa desde `src/game/rules.js`.
- Las reglas NO incluyen la lógica de aprendizaje de la IA; esa pertenece al
  skill `bitacora-partidas`.