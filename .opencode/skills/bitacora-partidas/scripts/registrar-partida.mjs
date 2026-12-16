#!/usr/bin/env node
/**
 * Envoltorio del skill para registrar una partida en la bitácora del vault.
 * Delega en la implementación canónica de scripts/registrar-partida.mjs.
 *
 * Uso:
 *   node .opencode/skills/bitacora-partidas/scripts/registrar-partida.mjs \
 *     --modo humano-vs-ia --resultado gana-ia --movimientos "X 0, O 4"
 */
import { spawn } from "child_process";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const raiz = join(__dirname, "..", "..", "..", "..");
const canonical = join(raiz, "scripts", "registrar-partida.mjs");

const child = spawn(process.execPath, [canonical, ...process.argv.slice(2)], {
  stdio: "inherit",
});
child.on("exit", (code) => process.exit(code ?? 0));