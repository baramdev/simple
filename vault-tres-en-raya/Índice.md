---
tipo: indice
---

# 🎮 Vault: Tres en Raya 3D

Vault de Obsidian que concentra **toda la información** del videojuego
*Tres en Raya 3D* (tic-tac-toe) construido con **three.js**.

## Contenido

- 🧠 **[[Arquitectura/Red Neuronal]]** — modelo de aprendizaje (Q-learning) que
  usa la computadora para decidir sus movimientos.
- ⚙️ **[[Arquitectura/Arquitectura del Juego]]** — estructura técnica del
  proyecto, tecnologías y organización del código.
- 📜 **[[Reglas/Reglas del Tres en Raya]]** — las reglas oficiales del juego.
- 📈 **[[Grafo de Aprendizaje]]** — histórico y estadísticas de partidas
  (generado con `npm run sync:vault`).
- 🗂️ **Datos/qtable.json** — la "red neuronal" persistida (tabla Q).
- 🕹️ **Datos/Partidas/** — bitácora de cada partida jugada (notas `.md`).

## Cómo usar

1. Abre esta carpeta como un **vault de Obsidian**.
2. En el modo gráfico (gráfico de enlaces) verás las conexiones entre reglas,
   arquitectura y aprendizaje.
3. Registra partidas con el skill `bitacora-partidas` o desde el propio juego
   (botón "Guardar en bitácora" → descarga el `.md` y colócalo en `Datos/Partidas/`).
4. Actualiza el grafo de aprendizaje con `npm run sync:vault`.

## Enlaces rápidos

- [[Reglas/Reglas del Tres en Raya]]
- [[Arquitectura/Red Neuronal]]
- [[Arquitectura/Arquitectura del Juego]]
- [[Grafo de Aprendizaje]]