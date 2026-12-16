---
tipo: reglas
version: 1.0.0
estado: aprobado
origen: ".opencode/skills/tres-en-raya-reglas/references/reglas-oficiales.md"
---

# 📜 Reglas del Tres en Raya 3D

Fuente única de verdad de las reglas del videojuego. Este documento es la
**versión de referencia en el vault**; el código vive en `src/game/rules.js`.

## 1. Objetivo

Ser el primero en alinear **tres** piezas propias en línea recta (horizontal,
vertical o diagonal) sobre un tablero 3x3.

## 2. Tablero

Tablero de **3×3 = 9 casillas**. Notación canónica:

```
| 0 | 1 | 2 |
| 3 | 4 | 5 |
| 6 | 7 | 8 |
```

## 3. Piezas

- **Jugador 1 = X** (dos cilindros cruzados, color cian).
- **Jugador 2 = O** (toro, color magenta).

## 4. Turnos

- Empieza siempre la **X**.
- Los jugadores alternan turnos estrictamente.
- Modo **Humano vs Computadora**: el humano elige si juega X u O.
- Modo **2 Jugadores**: ambos turnos en el mismo dispositivo.

## 5. Movimientos válidos

- Solo se puede jugar en una casilla **vacía**.
- Fuera del rango 0-8 o sobre casilla ocupada ⇒ movimiento inválido (rechazado).

## 6. Combinaciones ganadoras

```
Filas:      [0,1,2] [3,4,5] [6,7,8]
Columnas:   [0,3,6] [1,4,7] [2,5,8]
Diagonales: [0,4,8] [2,4,6]
```

## 7. Empate

Tablero completo sin ganador ⇒ **empate**.

## 8. Fin de partida

- Ganador (se resalta la línea ganadora en 3D) **o** empate.
- Opciones al terminar: *Jugar de nuevo*, *Cambiar modo*, *Guardar en bitácora*.

## 9. Modos de juego

- **Humano vs Computadora**: la IA aprende con Q-learning (→ [[Arquitectura/Red Neuronal]]).
- **2 Jugadores**: dos humanos en el mismo dispositivo.

## 10. Recompensas de aprendizaje

| Resultado (para la IA) | Recompensa |
|------------------------|------------|
| Victoria               | +10        |
| Derrota                | -10        |
| Empate                 | +1         |

---
*Relacionado:* [[Índice]] · [[Arquitectura/Arquitectura del Juego]]