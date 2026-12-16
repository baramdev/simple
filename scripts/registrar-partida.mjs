#!/usr/bin/env node
/**
 * Registra una partida manual en la bitácora del vault de Obsidian.
 * Genera vault-tres-en-raya/Datos/Partidas/partida-####.md
 *
 * Uso:
 *   node scripts/registrar-partida.mjs --modo humano-vs-ia \
 *     --jugador-x humano --jugador-o ia --resultado gana-ia \
 *     --movimientos "X 0, O 4, X 2, O 6, X 8"
 */
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { writeFileSync, mkdirSync, readdirSync } from "fs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const vaultPartidas = join(__dirname, "..", "vault-tres-en-raya", "Datos", "Partidas");

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--modo") args.modo = argv[++i];
    else if (argv[i] === "--jugador-x") args.jugadorX = argv[++i];
    else if (argv[i] === "--jugador-o") args.jugadorO = argv[++i];
    else if (argv[i] === "--resultado") args.resultado = argv[++i];
    else if (argv[i] === "--movimientos") args.movimientos = argv[++i];
  }
  return args;
}

function recompensaSegunResultado(resultado) {
  if (resultado === "gana-ia") return 10;
  if (resultado === "gana-humano") return -10;
  if (resultado === "empate") return 1;
  return 0;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.modo || !args.resultado) {
    console.error("Faltan argumentos. Uso:");
    console.error("  node scripts/registrar-partida.mjs --modo humano-vs-ia --resultado gana-ia --movimientos \"X 0, O 4\"");
    process.exit(1);
  }

  // Número secuencial basado en archivos existentes
  mkdirSync(vaultPartidas, { recursive: true });
  let maximo = 0;
  try {
    for (const f of readdirSync(vaultPartidas)) {
      const m = f.match(/partida-(\d+)\.md/);
      if (m) maximo = Math.max(maximo, Number(m[1]));
    }
  } catch {}
  const numero = maximo + 1;

  const recompensa = recompensaSegunResultado(args.resultado);
  const movimientos =
    (args.movimientos || "").split(",").map((m) => m.trim()).filter(Boolean) || [];
  const fecha = new Date().toISOString();

  const contenido = `---
tipo: partida
modo: ${args.modo}
fecha: ${fecha}
numero: ${numero}
jugador-x: ${args.jugadorX || "desconocido"}
jugador-o: ${args.jugadorO || "desconocido"}
resultado: ${args.resultado}
---
# Partida ${numero}

- **Modo:** ${args.modo}
- **Fecha:** ${fecha}
- **Jugador X:** ${args.jugadorX || "desconocido"}
- **Jugador O:** ${args.jugadorO || "desconocido"}
- **Resultado:** ${args.resultado}

## Movimientos

${movimientos.length ? movimientos.map((m, i) => `${i + 1}. ${m}`).join("\n") : "*(sin movimientos)*"}

## Notas de aprendizaje

- Recompensa otorgada a la IA: ${recompensa}
- Q-table actualizada tras esta partida.
`;

  const archivo = join(vaultPartidas, `partida-${String(numero).padStart(4, "0")}.md`);
  writeFileSync(archivo, contenido, "utf8");
  console.log(`✔ Partida #${numero} registrada en ${archivo}`);
}

main();