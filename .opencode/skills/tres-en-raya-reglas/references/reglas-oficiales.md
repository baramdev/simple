---
tipo: reglas-oficiales
version: 1.0.0
estado: aprobado
---

# Reglas oficiales del Tres en Raya 3D

## 1. Objetivo del juego

El objetivo es ser el primero en alinear **tres** piezas propias en línea recta
sobre el tablero 3x3. La alineación puede ser horizontal, vertical o diagonal.

## 2. Tablero

- Tablero cuadrado de **3 filas x 3 columnas** = **9 casillas**.
- Notación canónica de casillas (índices 0-8):

  ```
  | 0 | 1 | 2 |
  | 3 | 4 | 5 |
  | 6 | 7 | 8 |
  ```

- Coordenadas (x, z) en la escena three.js (y = altura de la pieza):

  | Casilla | (x, z)  |
  |---------|---------|
  | 0       | (-1, -1)|
  | 1       | (0, -1) |
  | 2       | (1, -1) |
  | 3       | (-1, 0) |
  | 4       | (0, 0)  |
  | 5       | (1, 0)  |
  | 6       | (-1, 1) |
  | 7       | (0, 1)  |
  | 8       | (1, 1)  |

## 3. Piezas

- Jugador 1: **X** (representación 3D: dos cilindros cruzados, color cian).
- Jugador 2: **O** (representación 3D: un toro, color magenta).
- Cada pieza ocupa una única casilla.

## 4. Turnos

1. Juega primero la **X** (Jugador 1).
2. Los jugadores alternan turnos de forma estricta.
3. En el modo **Humano vs Computadora**, el humano elige si juega como X o O.
4. En el modo **2 Jugadores**, ambos turnos son locales en el mismo dispositivo.

## 5. Movimientos válidos

- Un movimiento es válido **solo** si la casilla está vacía (sin pieza).
- No se permite jugar en una casilla ocupada ni fuera del rango 0-8.
- Un movimiento inválido se rechaza y el turno NO cambia.

## 6. Condiciones de victoria

Existe ganador cuando **tres casillas consecutivas** están ocupadas por el mismo
jugador en una de las siguientes combinaciones (índices):

```
Filas:      [0,1,2], [3,4,5], [6,7,8]
Columnas:   [0,3,6], [1,4,7], [2,5,8]
Diagonales: [0,4,8], [2,4,6]
```

## 7. Empate

- Si el tablero está completo (9 casillas ocupadas) y **no hay ganador**, la
  partida termina en **empate**.
- En el modo Humano vs Computadora, un empate otorga a la IA una recompensa
  pequeña (ver skill `bitacora-partidas`).

## 8. Fin de la partida

La partida termina cuando:

1. Hay un ganador (se resalta la línea ganadora en 3D), o
2. Se alcanza un empate.

Al terminar se muestra el resultado y se ofrece: **Jugar de nuevo**, **Cambiar
modo** o **Guardar en la bitácora**.

## 9. Modos de juego

- **Humano vs Computadora**: la computadora aprende de cada partida usando la
  Q-table (skill `bitacora-partidas`).
- **2 Jugadores**: dos humanos se turnan; las partidas también pueden registrarse
  en la bitácora.

## 10. Mínimo viable (alcance de esta versión)

- Sin movimientos "especiales".
- Sin cronómetro.
- Sin deshacer.
- Recompensas de aprendizaje: victoria IA = +10, derrota IA = -10, empate = +1.