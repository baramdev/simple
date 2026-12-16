#!/usr/bin/env node
/**
 * Entrena a la IA (Q-learning) jugando muchas partidas contra minimax y/o
 * contra sí misma. Escribe la Q-table en vault-tres-en-raya/Datos/qtable.json
 * y el resumen de entrenamiento.
 *
 * Uso: node scripts/entrenar.mjs --partidas 2000 [--auto] [--vs-minimax]
 */
import { QLearningAgent, IA } from "../src/ai/qlearning.js";
import { Motor } from "../src/game/engine.js";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { writeFileSync, mkdirSync, readFileSync, existsSync } from "fs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const vaultDatos = join(__dirname, "..", "vault-tres-en-raya", "Datos");
const partidasDir = join(vaultDatos, "Partidas");

function parseArgs(argv) {
  const args = { partidas: 1000, auto: false, vsMinimax: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--partidas") args.partidas = Number(argv[++i]);
    else if (argv[i] === "--auto") args.auto = true;
    else if (argv[i] === "--vs-minimax") args.vsMinimax = true;
  }
  return args;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const agente = new QLearningAgent();
  mkdirSync(partidasDir, { recursive: true });

  // Cargar Q-table existente si hay
  const prev = join(vaultDatos, "qtable.json");
  if (existsSync(prev)) {
    agente.importarJSON(readFileSync(prev, "utf8"));
    console.log(`Q-table cargada: ${agente.estados} estados`);
  }

  const inicio = Date.now();
  const stats = { ganadas: 0, perdidas: 0, empates: 0 };
  let oponente;

  if (args.vsMinimax) {
    Motor.autoplayContraMinimax(agente, args.partidas, IA);
    oponente = "minimax";
  } else {
    for (let i = 0; i < args.partidas; i++) {
      const { resultado } = agente.jugarPartidaAutoplay();
      if (resultado.estado === "victoria") {
        resultado.ganador === IA ? stats.ganadas++ : stats.perdidas++;
      } else stats.empates++;
      if (args.auto && i % 500 === 0) console.log(`  partidas: ${i}/${args.partidas}`);
    }
    oponente = "autoplay";
  }

  const ms = Date.now() - inicio;

  mkdirSync(vaultDatos, { recursive: true });
  writeFileSync(join(vaultDatos, "qtable.json"), agente.exportarJSON(), "utf8");

  const resumen = {
    fecha: new Date().toISOString(),
    partidas: args.partidas,
    oponente,
    duracionMs: ms,
    estadosAprendidos: agente.estados,
    estadisticas: stats,
  };
  writeFileSync(join(vaultDatos, "entrenamiento.json"), JSON.stringify(resumen, null, 2), "utf8");

  console.log("✔ Entrenamiento completado");
  console.log(`  Partidas: ${args.partidas}`);
  console.log(`  Oponente: ${oponente}`);
  console.log(`  Estados aprendidos: ${agente.estados}`);
  console.log(`  Tiempo: ${(ms / 1000).toFixed(2)}s`);
  console.log(`  Q-table guardada en vault-tres-en-raya/Datos/qtable.json`);
}

main();