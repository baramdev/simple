#!/usr/bin/env node
/**
 * Validador de reglas del Tres en Raya 3D.
 * Lee un estado de tablero y comprueba victorias, empates y movimientos válidos
 * según las reglas oficiales (references/reglas-oficiales.md).
 *
 * Uso:
 *   node validar-reglas.mjs --tablero "XOX__O__" --turno X [--movimiento 4]
 *
 * Formato de tablero: 9 caracteres, 'X', 'O' o '_' (vacío). Fila por fila.
 */
import { WINNING_LINES, EMPTY } from "../../../../src/game/rules.js";

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i];
    if (flag === "--tablero") args.tablero = argv[++i];
    else if (flag === "--turno") args.turno = argv[++i];
    else if (flag === "--movimiento") args.movimiento = Number(argv[++i]);
  }
  return args;
}

function validarTablero(tablero) {
  if (!tablero || tablero.length !== 9) {
    throw new Error(
      `Tablero inválido: debe tener 9 casillas. Se recibió "${tablero}" (${tablero?.length})`
    );
  }
  const chars = tablero.split("");
  const invalidos = chars.filter((c) => c !== "X" && c !== "O" && c !== EMPTY);
  if (invalidos.length > 0) {
    throw new Error(`Caracteres inválidos: ${invalidos.join(",")}. Solo X, O o _`);
  }
}

function hallarGanador(tablero) {
  for (const linea of WINNING_LINES) {
    const [a, b, c] = linea;
    if (tablero[a] !== EMPTY && tablero[a] === tablero[b] && tablero[b] === tablero[c]) {
      return { ganador: tablero[a], linea };
    }
  }
  return null;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.tablero) {
    console.error("Falta --tablero (ej: --tablero XOX__O__)");
    process.exit(1);
  }
  try {
    validarTablero(args.tablero);
  } catch (e) {
    console.error(`[ERROR] ${e.message}`);
    process.exit(1);
  }

  const tablero = args.tablero.split("");
  const victoria = hallarGanador(tablero);
  const vacias = tablero.filter((c) => c === EMPTY).length;
  const empate = vacias === 0 && !victoria;

  const resultado = {
    tablero: args.tablero,
    turno: args.turno,
    valido: true,
    victoria: victoria ? { jugador: victoria.ganador, linea: victoria.linea } : null,
    empate,
    casillasVacias: vacias,
  };

  // Validación de movimiento específico (si se pide)
  if (args.movimiento !== undefined) {
    const m = args.movimiento;
    if (m < 0 || m > 8) {
      resultado.movimientoValido = false;
      resultado.motivo = "Índice fuera de rango 0-8";
    } else if (tablero[m] !== EMPTY) {
      resultado.movimientoValido = false;
      resultado.motivo = "Casilla ocupada";
    } else if (victoria) {
      resultado.movimientoValido = false;
      resultado.motivo = "La partida ya terminó (hay ganador)";
    } else {
      resultado.movimientoValido = true;
      resultado.motivo = "Movimiento legal";
    }
  }

  console.log(JSON.stringify(resultado, null, 2));
}

main();