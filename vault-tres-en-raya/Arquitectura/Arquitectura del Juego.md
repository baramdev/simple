---
tipo: arquitectura
tema: arquitectura-juego
---

# ⚙️ Arquitectura del Juego

Estructura técnica y organización del videojuego *Tres en Raya 3D*.

## Tecnologías

| Componente | Tecnología |
|------------|------------|
| Motor gráfico 3D | **three.js** |
| Empaquetado / dev | **Vite** |
| Lenguaje | JavaScript (ES Modules) |
| Aprendizaje IA | Q-learning (JS) |
| Documentación / aprendizaje | **Obsidian** (este vault) |

## Organización del código

```
├── index.html                 # Página principal + estilos del HUD
├── package.json               # Dependencias y scripts
├── src/
│   ├── main.js                # Orquestación, bucle de render, eventos
│   ├── scene.js               # Renderer, cámara, luces, controles órbita
│   ├── board3d.js             # Tablero y piezas 3D (X/O), línea ganadora
│   ├── game/
│   │   ├── rules.js           # Reglas canónicas (victorias, movimientos)
│   │   └── engine.js          # Motor de partida (turnos, IA, bitácora)
│   ├── ai/
│   │   ├── qlearning.js       # Red de aprendizaje (Q-table)
│   │   └── minimax.js         # Jugador perfecto de referencia
│   ├── io/vault.js            # Persistencia y export a Obsidian
│   └── ui/hud.js              # Interfaz DOM (HUD)
├── scripts/
│   ├── entrenar.mjs           # Entrenamiento por lotes de la IA
│   ├── registrar-partida.mjs  # Registrar partida en el vault
│   └── sync-vault.mjs         # Regenerar Grafo de Aprendizaje
└── .opencode/skills/          # Skills de OpenCode (reglas + bitácora)
```

## Modos de juego

- **Humano vs Computadora** — la IA (→ [[Arquitectura/Red Neuronal]]) aprende.
- **2 Jugadores** — dos humanos en el mismo dispositivo.

## Flujo de interacción

1. El usuario hace clic en una casilla (raycasting 3D).
2. El motor valida el movimiento contra las reglas.
3. La pieza 3D se coloca en la escena.
4. Si es turno de la IA, `Q-learning` elige su movimiento.
5. Al terminar, se resalta la línea ganadora y se ofrece guardar en la bitácora.

## Scripts útiles

```bash
npm install          # instala dependencias
npm run dev          # abre el juego en el navegador
node scripts/entrenar.mjs --partidas 2000   # entrena la IA
npm run sync:vault   # regenera el grafo de aprendizaje en Obsidian
```

---
*Relacionado:* [[Índice]] · [[Reglas/Reglas del Tres en Raya]] · [[Arquitectura/Red Neuronal]]