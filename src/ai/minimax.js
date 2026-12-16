/**
 * Jugador Minimax de referencia (perfecto).
 * Usado como oponente de entrenamiento para que la Q-table aprenda a jugar
 * de forma óptima. No pierde nunca jugando como X o O.
 */
import { X, O, estadoPartida, casillasVacias, aplicarMovimiento } from "../game/rules.js";

function minimax(tablero, turno, esMaximizador) {
  const resultado = estadoPartida(tablero);
  if (resultado.estado === "victoria") {
    // Si ganó el jugador que maximiza (O) => +10; si ganó X => -10.
    return resultado.ganador === O ? 10 : -10;
  }
  if (resultado.estado === "empate") return 0;

  const vacias = casillasVacias(tablero);
  if (esMaximizador) {
    let mejor = -Infinity;
    for (const m of vacias) {
      const valor = minimax(aplicarMovimiento(tablero, m, turno), turno === O ? X : O, false);
      mejor = Math.max(mejor, valor);
    }
    return mejor;
  } else {
    let mejor = Infinity;
    for (const m of vacias) {
      const valor = minimax(aplicarMovimiento(tablero, m, turno), turno === O ? X : O, true);
      mejor = Math.min(mejor, valor);
    }
    return mejor;
  }
}

/** Devuelve el mejor movimiento (índice) para `jugador` dado un tablero. */
export function mejorJugadaMinimax(tablero, jugador) {
  const vacias = casillasVacias(tablero);
  if (vacias.length === 0) return null;
  const esMaximizador = jugador === O;
  let mejorValor = esMaximizador ? -Infinity : Infinity;
  let mejorJugada = null;
  for (const m of vacias) {
    const valor = minimax(aplicarMovimiento(tablero, m, jugador), jugador === O ? X : O, !esMaximizador);
    if (esMaximizador) {
      if (valor > mejorValor) {
        mejorValor = valor;
        mejorJugada = m;
      }
    } else {
      if (valor < mejorValor) {
        mejorValor = valor;
        mejorJugada = m;
      }
    }
  }
  return mejorJugada;
}