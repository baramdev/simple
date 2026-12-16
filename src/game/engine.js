/**
 * Motor de partida: gestiona el tablero, los turnos, la IA y el registro de
 * la bitácora. Independiente de three.js (la capa visual lo observa).
 */
import {
  crearTablero,
  estadoPartida,
  movimientoValido,
  hallarGanador,
} from "./rules.js";
import { QLearningAgent, IA, HUMANO } from "../ai/qlearning.js";
import { mejorJugadaMinimax } from "../ai/minimax.js";

export const MODOS = {
  IA: "humano-vs-ia",
  LOCAL: "2-jugadores",
};

export class Motor {
  constructor({ agente, vault }) {
    this.agente = agente || new QLearningAgent();
    this.vault = vault;
    this.tablero = crearTablero();
    this.modo = MODOS.IA;
    this.jugadorIA = IA; // la IA juega O por defecto
    this.turno = HUMANO; // siempre empieza X
    this.ganador = null;
    this.lineaGanadora = null;
    this.terminado = false;
    this.movimientos = [];
    this._usuarioJuegaIA = HUMANO === this.jugadorIA;
  }

  setModo(modo) {
    this.modo = modo;
  }

  setJugadorIA(jugador) {
    this.jugadorIA = jugador;
  }

  reset() {
    this.tablero = crearTablero();
    this.turno = HUMANO;
    this.ganador = null;
    this.lineaGanadora = null;
    this.terminado = false;
    this.movimientos = [];
    this.agente.historial = [];
  }

  /** Turno actual humano (null si no hay humano que juegue). */
  get turnoHumano() {
    if (this.terminado) return null;
    if (this.modo === MODOS.LOCAL) return this.turno;
    return this.turno === this.jugadorIA ? null : this.turno;
  }

  get esTurnoIA() {
    return !this.terminado && this.modo === MODOS.IA && this.turno === this.jugadorIA;
  }

  get casillaHover() {
    return this.turnoHumano !== null;
  }

  /** Intenta un movimiento. Devuelve {ok, error} o {ok, resultado}. */
  jugar(casilla) {
    if (this.terminado) return { ok: false, error: "Partida terminada" };
    if (this.esTurnoIA) return { ok: false, error: "Turno de la computadora" };
    const jugador = this.turno;
    if (!movimientoValido(this.tablero, casilla)) {
      return { ok: false, error: "Movimiento inválido" };
    }
    this.tablero[casilla] = jugador;
    this.movimientos.push({ jugador, casilla });
    const resultado = estadoPartida(this.tablero);
    if (resultado.estado !== "jugando") {
      this.ganador = resultado.ganador || null;
      this.lineaGanadora = resultado.linea || null;
      this.terminado = true;
      this._finalizar(resultado);
    } else {
      this.turno = this.turno === HUMANO ? IA : HUMANO;
    }
    return { ok: true };
  }

  /** La IA decide y ejecuta su movimiento. Devuelve la casilla elegida. */
  turnoIA() {
    if (!this.esTurnoIA) return null;
    const casilla = this.agente.elegirAccion(this.tablero, this.turno);
    if (casilla === null) return null;
    this.agente.registrarPaso(this.tablero, this.turno, casilla);
    this.tablero[casilla] = this.turno;
    this.movimientos.push({ jugador: this.turno, casilla });
    const resultado = estadoPartida(this.tablero);
    if (resultado.estado !== "jugando") {
      this.ganador = resultado.ganador || null;
      this.lineaGanadora = resultado.linea || null;
      this.terminado = true;
      this._finalizar(resultado);
    } else {
      this.turno = this.turno === HUMANO ? IA : HUMANO;
    }
    return casilla;
  }

  /** El mejor movimiento actual de la IA (para pistas en la UI). */
  mejorMovimientoIA() {
    if (this.modo === MODOS.IA && !this.terminado) {
      return this.agente.mejorMovimiento(this.tablero, this.jugadorIA);
    }
    return null;
  }

  _finalizar(resultado) {
    // Aprendizaje de la IA en modo Humano vs IA
    if (this.modo === MODOS.IA) {
      const recompensa = QLearningAgent.recompensaSegunResultado(resultado);
      this.agente.aprenderDePartida(recompensa);
      this.agente.guardadoManual = false;
      // Persistir Q-table
      if (this.vault) this.vault.guardarQTable(this.agente.exportarJSON());
    }
  }

  /** Registra la partida en la bitácora y la devuelve. */
  registrarEnBitacora() {
    const resultado = estadoPartida(this.tablero);
    const humanoJuegaX = this.jugadorIA === IA;
    const partida = {
      modo: this.modo === MODOS.IA ? "humano-vs-ia" : "2-jugadores",
      fecha: new Date().toISOString(),
      resultado: this._textoResultado(resultado),
      movimientos: this.movimientos.map(
        (m, i) => `${i + 1}. ${m.jugador} -> casilla ${m.casilla}`
      ),
    };
    const registro = this.vault ? this.vault.registrarPartida(partida) : { numero: 0, ...partida };
    const recompensa =
      this.modo === MODOS.IA ? QLearningAgent.recompensaSegunResultado(resultado) : 0;
    return { registro, recompensa, humanoJuegaX };
  }

  _textoResultado(resultado) {
    if (resultado.estado === "empate") return "empate";
    if (this.modo === MODOS.IA) {
      return resultado.ganador === this.jugadorIA ? "gana-ia" : "gana-humano";
    }
    return `gana-${resultado.ganador}`;
  }

  /** Entrena contra minimax (usado por scripts). */
  static autoplayContraMinimax(agente, partidas, jugadorIA) {
    for (let n = 0; n < partidas; n++) {
      let tablero = crearTablero();
      let turno = HUMANO;
      while (true) {
        let casilla;
        if (turno === jugadorIA) {
          casilla = agente.elegirAccion(tablero, turno);
          agente.registrarPaso(tablero, turno, casilla);
        } else {
          casilla = mejorJugadaMinimax(tablero, turno);
        }
        if (casilla === null) break;
        tablero[casilla] = turno;
        const r = estadoPartida(tablero);
        if (r.estado !== "jugando") {
          agente.aprenderDePartida(QLearningAgent.recompensaSegunResultado(r));
          break;
        }
        turno = turno === HUMANO ? IA : HUMANO;
      }
    }
  }
}