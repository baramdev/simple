---
name: Bitácora de Partidas
description: Genera y gestiona la bitácora de las partidas jugadas y el aprendizaje de la computadora (Q-learning). Carga este skill para registrar partidas en el vault de Obsidian, actualizar la Q-table, entrenar la IA y reconstruir el histórico de aprendizaje.
metadata:
  opencode/autoinvoke: true
---

# Bitácora de Partidas y Aprendizaje

Este skill gestiona **toda** la información de aprendizaje del videojuego:
el registro de partidas jugadas (bitácora) y la **red neuronal de aprendizaje**
(Q-learning) que permite a la computadora decidir sus movimientos.

## Cuándo usar este skill

- Al terminar una partida y querer registrarla en la bitácora del vault.
- Para actualizar la **Q-table** (la "red" de la computadora) con la recompensa
  de una partida.
- Para entrenar a la IA jugando muchas partidas (`--auto`).
- Para revisar el histórico de aprendizaje y estadísticas en Obsidian.

## Cómo funciona el aprendizaje

- La IA usa **Q-learning**: una tabla `estado -> valores por acción`.
  Estado = tablero actual; acción = casilla a jugar.
- Al terminar cada partida se aplica la **actualización de Q** con la fórmula:

  ```
  Q(s, a) = Q(s, a) + alpha * (r + gamma * max Q(s', a') - Q(s, a))
  ```

  donde `alpha` (tasa de aprendizaje) y `gamma` (factor de descuento) se
  definen en `scripts/entrenar.mjs`.

- Recompensas (según las reglas oficiales):
  - Victoria de la IA = **+10**
  - Derrota de la IA = **-10**
  - Empate = **+1**

## Cómo usar este skill

### 1. Registrar una partida manual

```bash
node .opencode/skills/bitacora-partidas/scripts/registrar-partida.mjs \
  --modo humano-vs-ia \
  --jugador-x humano \
  --jugador-o ia \
  --resultado ganador-ia \
  --movimientos "X 0, O 4, X 2, O 6, X 8"
```

Genera un archivo `vault-tres-en-raya/Datos/Partidas/partida-0001.md`.

### 2. Entrenar a la IA (jugar muchas partidas automáticamente)

```bash
node .opencode/skills/bitacora-partidas/scripts/entrenar.mjs --partidas 2000
```

Actualiza `vault-tres-en-raya/Datos/qtable.json` y las estadísticas.

### 3. Generar el histórico en Obsidian

El script `scripts/sync-vault.mjs` (o `npm run sync:vault`) lee la Q-table y
las partidas y regenera `vault-tres-en-raya/Grafo de Aprendizaje.md` con el
resumen, tendencias y estadísticas.

## Ubicación de datos en el vault de Obsidian

```
vault-tres-en-raya/
├── Datos/
│   ├── qtable.json          <- la "red neuronal" persistida (pesos Q)
│   └── Partidas/
│       └── partida-####.md  <- bitácora de cada partida
├── Arquitectura/
│   └── Red Neuronal.md      <- documentación del modelo de aprendizaje
└── Grafo de Aprendizaje.md  <- histórico y estadísticas generadas
```

## Notas de mantenimiento

- La Q-table se carga/salva desde `src/ai/qlearning.js` en el navegador
  (localStorage) y se puede exportar/importar como JSON para el vault.
- No modificar a mano `qtable.json` mientras el juego esté abierto.
- Mantener la consistencia de estados entre `src/game/rules.js` y este skill.