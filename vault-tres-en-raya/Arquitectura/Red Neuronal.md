---
tipo: arquitectura
tema: red-neuronal
---

# 🧠 Red Neuronal y Aprendizaje de la Computadora

Documentación del modelo que la computadora usa para **decidir sus movimientos**
y que **aprende de cada partida**. La "red" de este proyecto es un modelo de
**aprendizaje por refuerzo** (Q-learning) implementado en JavaScript.

## ¿Qué es la "red neuronal"?

No es una red de capas densas tradicional, sino una **tabla Q** (Q-table):
una memoria que asocia cada **estado del tablero** con una **valoración por
casilla disponible**. Cuanto más se juega, mejor conoce la computadora qué
movimiento conviene en cada situación.

## Arquitectura del modelo

```
Entrada: estado del tablero (9 casillas) + turno
                    │
              Q-table (estado → valores Q)
                    │
              Política epsilon-greedy
                    │
        ┌───────────┴────────────┐
        │  explorar (aleatorio)  │  explotar (mejor Q)
        └───────────┬────────────┘
                    │
            Selección de casilla
```

## Hiperparámetros

| Parámetro | Valor | Significado |
|-----------|-------|-------------|
| `alpha`   | 0.2   | Tasa de aprendizaje |
| `gamma`   | 0.9   | Factor de descuento |
| `epsilon` | 0.3   | Probabilidad de exploración |

## Fórmula de actualización

$$Q(s,a) \leftarrow Q(s,a) + \alpha\left(r + \gamma \max_{a'} Q(s',a') - Q(s,a)\right)$$

Donde:

- $s$ = estado actual, $a$ = acción tomada.
- $r$ = recompensa recibida (ver [[Reglas/Reglas del Tres en Raya]] §10).
- $s'$ = estado siguiente, $a'$ = acciones posibles en $s'$.

## Recompensas

| Resultado para la IA | Recompensa |
|----------------------|------------|
| Victoria             | +10        |
| Derrota              | -10        |
| Empate               | +1         |

## Persistencia

- **En el navegador:** la Q-table se guarda en `localStorage`.
- **En el vault:** se exporta a `Datos/qtable.json`.
- **Entrenamiento en lote:** `node scripts/entrenar.mjs --partidas 2000`.

## Código

- `src/ai/qlearning.js` — implementación del agente Q-learning.
- `src/ai/minimax.js` — jugador perfecto de referencia (para entrenar contra él).
- `Datos/qtable.json` — la red persistida.

## Visualización en Obsidian

- El **Gráfico de aprendizaje** ([[Grafo de Aprendizaje]]) se genera con
  `npm run sync:vault` y resume estados aprendidos y estadísticas de partidas.
- Cada partida guardada ([[Datos/Partidas]]) es una nota vinculada al historial.

---
*Relacionado:* [[Índice]] · [[Grafo de Aprendizaje]] · [[Reglas/Reglas del Tres en Raya]]