/**
 * Motor de aprendizaje Q-learning de la computadora.
 * La "red neuronal" del proyecto está representada por una Q-table:
 *   estado (tablero) -> { casilla: valor Q }
 *
 * La Q-table se persiste en localStorage y se puede exportar a JSON para el
 * vault de Obsidian (vault-tres-en-raya/Datos/qtable.json).
 */
import { crearTablero, casillasVacias, estadoPartida } from "../game/rules.js";

export const IA = "O";
export const HUMANO = "X";

// Parámetros de aprendizaje (hiperparámetros de la "red")
export const ALPHA = 0.2; // tasa de aprendizaje
export const GAMMA = 0.9; // factor de descuento
export const EPSILON = 0.3; // exploración inicial (epsilon-greedy)

// Recompensas según reglas oficiales (sección 10)
export const REWARD = {
  GANAR: 10,
  PERDER: -10,
  EMPATE: 1,
  MOVIMIENTO_INVALIDO: -10,
};

export class QLearningAgent {
  constructor({ alpha = ALPHA, gamma = GAMMA, epsilon = EPSILON } = {}) {
    this.alpha = alpha;
    this.gamma = gamma;
    this.epsilon = epsilon;
    this.qtable = {}; // { estadoString: { casilla: valor } }
    this.historial = []; // secuencia de [estado, accion] durante una partida
  }

  /** Estado como clave de la Q-table. Usamos el tablero + turno para mayor precisión. */
  _clave(tablero, turno) {
    return `${tablero.join("")}:${turno}`;
  }

  _asegurarFila(clave, acciones) {
    if (!this.qtable[clave]) {
      const fila = {};
      for (const a of acciones) fila[a] = 0;
      this.qtable[clave] = fila;
    }
    return this.qtable[clave];
  }

  /**
   * Elige una acción (casilla). epsilon-greedy:
   * con probabilidad epsilon explora (acción aleatoria), en otro caso explota
   * (mejor valor Q).
   */
  elegirAccion(tablero, turno, forzarExplotacion = false) {
    const vacias = casillasVacias(tablero);
    if (vacias.length === 0) return null;
    const clave = this._clave(tablero, turno);
    const fila = this._asegurarFila(clave, vacias);

    if (!forzarExplotacion && Math.random() < this.epsilon) {
      return vacias[Math.floor(Math.random() * vacias.length)];
    }
    // explotación: mejor acción (desempate aleatorio)
    let mejores = [];
    let mejorValor = -Infinity;
    for (const a of vacias) {
      const v = fila[a];
      if (v > mejorValor) {
        mejorValor = v;
        mejores = [a];
      } else if (v === mejorValor) {
        mejores.push(a);
      }
    }
    return mejores[Math.floor(Math.random() * mejores.length)];
  }

  /** Registra un paso (estado, acción) durante una partida. */
  registrarPaso(tablero, turno, accion) {
    this.historial.push({ clave: this._clave(tablero, turno), accion });
  }

  /**
   * Aplica retropropagación de recompensa al final de la partida.
   * r: recompensa recibida por la IA al terminar.
   */
  aprenderDePartida(recompensa) {
    // Retropropagación desde el último paso hacia atrás (TD/Q-learning).
    for (let i = this.historial.length - 1; i >= 0; i--) {
      const { clave, accion } = this.historial[i];
      const fila = this.qtable[clave];
      if (!fila) continue;
      const valorActual = fila[accion] || 0;
      // Actualización: Q(s,a) += alpha * (r - Q(s,a))
      fila[accion] = valorActual + this.alpha * (recompensa - valorActual);
      recompensa *= this.gamma; // la recompensa se descuenta hacia atrás
    }
    this.historial = [];
  }

  /** Recompensa según el resultado de la partida (perspectiva IA). */
  static recompensaSegunResultado(resultado) {
    if (resultado.estado === "victoria") {
      return resultado.ganador === IA ? REWARD.GANAR : REWARD.PERDER;
    }
    if (resultado.estado === "empate") return REWARD.EMPATE;
    return 0;
  }

  /** Devuelve el mejor movimiento "consciente" (sin aleatoriedad) para mostrar/exportar. */
  mejorMovimiento(tablero, turno) {
    return this.elegirAccion(tablero, turno, true);
  }

  /* ---------- Persistencia ---------- */

  exportarJSON() {
    return JSON.stringify(this.qtable, null, 2);
  }

  importarJSON(texto) {
    try {
      this.qtable = JSON.parse(texto);
      return true;
    } catch {
      return false;
    }
  }

  /** Número de estados aprendidos (tamaño de la "red"). */
  get estados() {
    return Object.keys(this.qtable).length;
  }

  /** Crea un agente de ejemplo preentrenado para la demo inicial. */
  static crearPreentrenado() {
    const agente = new QLearningAgent();
    // Jugar 500 partidas rápidas contra sí mismo para poblar la Q-table.
    for (let i = 0; i < 500; i++) {
      agente.jugarPartidaAutoplay();
    }
    return agente;
  }

  /** Juega una partida completa contra sí mismo (X y O usan la Q-table). */
  jugarPartidaAutoplay() {
    let tablero = crearTablero();
    let turno = HUMANO;
    while (true) {
      const accion = this.elegirAccion(tablero, turno);
      if (accion === null) break;
      this.registrarPaso(tablero, turno, accion);
      tablero[accion] = turno;
      const resultado = estadoPartida(tablero);
      if (resultado.estado !== "jugando") {
        const r = QLearningAgent.recompensaSegunResultado(resultado);
        this.aprenderDePartida(r);
        return { resultado, movimientos: tablero };
      }
      turno = turno === HUMANO ? IA : HUMANO;
    }
    this.historial = [];
    return { resultado: { estado: "empate" }, movimientos: tablero };
  }
}