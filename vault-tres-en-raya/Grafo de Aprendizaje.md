---
tipo: grafo-aprendizaje
generado: 2026-12-16T23:06:26.021Z
---
# Grafo de Aprendizaje

> Este documento se genera automáticamente con `npm run sync:vault`.
> Representa la "red neuronal" del proyecto y su histórico de aprendizaje.

## Estado de la red (Q-table)

- **Estados aprendidos:** 2176
- **Pares estado→acción:** 8131
- **Algoritmo:** Q-learning (ver [[Arquitectura/Red Neuronal]])

## Estadísticas de partidas

| Total | Humano | IA | Empates |
|-------|--------|----|---------|
| 2 | 0 | 1 | 0 |

## Bitácora de partidas

| # | Fecha | Modo | Jugador X | Jugador O | Resultado |
|---|-------|------|-----------|-----------|-----------|
| 1 | 2026-12-16T23:06:01.402Z | humano-vs-ia | humano | ia | gana-ia |
| 2 | 2026-12-16T23:06:16.974Z | 2-jugadores | jugador-1 | jugador-2 | gana-O |

## Cómo leer el grafo

- **Estados:** cada tablero distinto que la IA ha visto.
- **Acciones:** cada casilla valorada para un estado.
- A mayor cantidad de estados, más "experiencia" acumulada.
- Consulta [[Arquitectura/Red Neuronal]] para la matemática del aprendizaje.
