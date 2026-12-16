/**
 * Reglas oficiales del Tres en Raya 3D.
 * Implementación de referencia sincronizada con
 * .opencode/skills/tres-en-raya-reglas/references/reglas-oficiales.md
 * version: 1.0.0
 */

export const VERSION = "1.0.0";
export const X = "X";
export const O = "O";
export const EMPTY = "_";

export const BOARD_SIZE = 9;

/** Combinaciones ganadoras (índices 0-8), ver referencia sección 6. */
export const WINNING_LINES = [
  // filas
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  // columnas
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  // diagonales
  [0, 4, 8],
  [2, 4, 6],
];

/** Coordenadas 3D (x, z) de cada casilla; y es la altura de la pieza. */
export const CELL_COORDS = [
  { x: -1, z: -1 }, // 0
  { x: 0, z: -1 }, // 1
  { x: 1, z: -1 }, // 2
  { x: -1, z: 0 }, // 3
  { x: 0, z: 0 }, // 4
  { x: 1, z: 0 }, // 5
  { x: -1, z: 1 }, // 6
  { x: 0, z: 1 }, // 7
  { x: 1, z: 1 }, // 8
];

/** Crea un tablero vacío (array de 9 EMPTY). */
export function crearTablero() {
  return Array(BOARD_SIZE).fill(EMPTY);
}

/** Devuelve las casillas vacías (índices). */
export function casillasVacias(tablero) {
  const vacias = [];
  for (let i = 0; i < tablero.length; i++) {
    if (tablero[i] === EMPTY) vacias.push(i);
  }
  return vacias;
}

/** Comprueba si un índice está dentro del rango y la casilla está vacía. */
export function movimientoValido(tablero, indice) {
  if (indice === null || indice === undefined) return false;
  if (indice < 0 || indice >= BOARD_SIZE) return false;
  return tablero[indice] === EMPTY;
}

/**
 * Devuelve { ganador, linea } si hay ganador; o null.
 * `linea` es la combinación ganadora (índices).
 */
export function hallarGanador(tablero) {
  for (const linea of WINNING_LINES) {
    const [a, b, c] = linea;
    if (tablero[a] !== EMPTY && tablero[a] === tablero[b] && tablero[b] === tablero[c]) {
      return { ganador: tablero[a], linea };
    }
  }
  return null;
}

/** Comprueba si el tablero está completo (sin casillas vacías). */
export function tableroCompleto(tablero) {
  return casillasVacias(tablero).length === 0;
}

/** Estado global de la partida. */
export function estadoPartida(tablero) {
  const victoria = hallarGanador(tablero);
  if (victoria) return { estado: "victoria", ...victoria };
  if (tableroCompleto(tablero)) return { estado: "empate" };
  return { estado: "jugando" };
}

/** Aplica un movimiento devolviendo un NUEVO tablero (inmutable). */
export function aplicarMovimiento(tablero, indice, jugador) {
  if (!movimientoValido(tablero, indice)) {
    throw new Error(`Movimiento inválido en casilla ${indice}`);
  }
  const nuevo = tablero.slice();
  nuevo[indice] = jugador;
  return nuevo;
}

/** Convierte un tablero a cadena (notación de 9 caracteres). */
export function tableroAString(tablero) {
  return tablero.join("");
}