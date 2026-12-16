# 🎮 Tres en Raya 3D (tic-tac-toe)

Videojuego de **tres en raya** en 3D construido con **three.js**, con una
**computadora que aprende** (Q-learning) y un **vault de Obsidian** que
concentra las reglas, la arquitectura de la red neuronal y la bitácora de
partidas.

## ✨ Características

- **Render 3D** con three.js (tablero, piezas X/O, línea ganadora, órbita).
- **Dos modos de juego**: *Humano vs Computadora* y *2 Jugadores* locales.
- **Aprendizaje por refuerzo**: la computadora aprende de cada partida usando
  una Q-table que se persiste en el navegador y en el vault.
- **Dos skills de OpenCode** que documentan las reglas y la bitácora:
  - `tres-en-raya-reglas` → especificaciones de las reglas.
  - `bitacora-partidas` → registro de partidas y aprendizaje de la IA.
- **Vault de Obsidian** con toda la información del videojuego y el histórico
  de aprendizaje.

## 🚀 Empezar

**Prerrequisitos:** Node.js ≥ 18 y npm.

```bash
npm install        # instala dependencias (three.js, vite)
npm run dev        # abre el juego en el navegador (http://localhost:5173)
```

También puedes generar la versión de producción:

```bash
npm run build      # genera la carpeta dist/
npm run preview    # previsualiza el build
```

**Controles:** clic sobre una casilla para jugar · arrastra para rotar · scroll para zoom.

## 🧠 Aprendizaje de la computadora

La IA usa **Q-learning** (ver `src/ai/qlearning.js` y el vault). Su "red neuronal"
es una **Q-table** que asocia cada estado del tablero con la valoración de cada
casilla, y se actualiza al final de cada partida. Entrena en lote con:

```bash
node scripts/entrenar.mjs --partidas 2000                 # autoplay (IA vs sí misma)
node scripts/entrenar.mjs --partidas 2000 --vs-minimax    # IA vs jugador perfecto
node scripts/entrenar.mjs --partidas 2000 --auto          # con salida de progreso
```

Los resultados (Q-table y estadísticas) se escriben en
`vault-tres-en-raya/Datos/qtable.json`.

## 📚 Vault de Obsidian

El videojuego incluye un **vault de Obsidian** listo para usar. Para abrirlo:

1. Abre **Obsidian** → *Abrir otra carpeta* (Open folder as vault).
2. Selecciona la carpeta `vault-tres-en-raya/`.
3. Explora el **Índice** y el gráfico de enlaces (reglas ↔ arquitectura ↔ aprendizaje).

Contenido del vault:

- `Reglas/` — las reglas oficiales del juego.
- `Arquitectura/` — documentación de la red neuronal y del proyecto.
- `Datos/qtable.json` — la "red" persistida.
- `Datos/Partidas/` — bitácora de partidas (notas `.md`).
- `Grafo de Aprendizaje.md` — histórico y estadísticas generadas.

Actualiza el grafo y las estadísticas tras registrar partidas:

```bash
npm run sync:vault
```

## 🧩 Skills de OpenCode

En `.opencode/skills/` viven dos skills que OpenCode detecta automáticamente:

- **`tres-en-raya-reglas`** — fuente única de las reglas + **validador CLI**:
  ```bash
  node .opencode/skills/tres-en-raya-reglas/scripts/validar-reglas.mjs \
    --tablero "XOX__O__" --turno X --movimiento 4
  ```
- **`bitacora-partidas`** — registrar partidas, entrenar la IA y sincronizar el vault:
  ```bash
  node .opencode/skills/bitacora-partidas/scripts/registrar-partida.mjs \
    --modo humano-vs-ia --resultado gana-ia --movimientos "X 0, O 4, X 2"
  ```

## 🗂️ Estructura

```
├── index.html / package.json / vite.config.js
├── src/
│   ├── main.js · scene.js · board3d.js
│   ├── game/  (rules.js · engine.js)
│   ├── ai/    (qlearning.js · minimax.js)
│   ├── io/vault.js · ui/hud.js
├── scripts/  (entrenar · registrar-partida · sync-vault)
├── .opencode/skills/  (reglas + bitácora)
└── vault-tres-en-raya/  (vault de Obsidian)
```