#!/usr/bin/env node
/**
 * Sincroniza el vault de Obsidian con los datos de aprendizaje.
 * Lee la Q-table y la bitácora de partidas y regenera:
 *   - vault-tres-en-raya/Grafo de Aprendizaje.md (histórico y estadísticas)
 *
 * Uso: node scripts/sync-vault.mjs   (o npm run sync:vault)
 */
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from "fs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const vault = join(__dirname, "..", "vault-tres-en-raya");
const datos = join(vault, "Datos");
const partidasDir = join(datos, "Partidas");

function main() {
  mkdirSync(datos, { recursive: true });

  // --- Leer Q-table ---
  let qtable = {};
  const qPath = join(datos, "qtable.json");
  if (existsSync(qPath)) {
    try {
      qtable = JSON.parse(readFileSync(qPath, "utf8"));
    } catch {
      qtable = {};
    }
  }
  const nEstados = Object.keys(qtable).length;
  const nAcciones = Object.values(qtable).reduce(
    (sum, fila) => sum + Object.keys(fila).length,
    0
  );

  // --- Leer partidas ---
  let partidas = [];
  if (existsSync(partidasDir)) {
    for (const f of readdirSync(partidasDir).filter((x) => x.endsWith(".md"))) {
      const contenido = readFileSync(join(partidasDir, f), "utf8");
      const front = contenido.match(/^---\n([\s\S]*?)\n---/);
      if (front) {
        const meta = {};
        for (const linea of front[1].split("\n")) {
          const idx = linea.indexOf(":");
          if (idx === -1) continue;
          const k = linea.slice(0, idx).trim().replace(/-([a-z])/g, (_, c) => c.toUpperCase());
          const v = linea.slice(idx + 1).trim();
          if (k) meta[k] = v;
        }
        partidas.push(meta);
      }
    }
  }

  // --- Estadísticas ---
  const resumen = {
    total: partidas.length,
    ganaHumano: partidas.filter((p) => p.resultado === "gana-humano").length,
    ganaIA: partidas.filter((p) => p.resultado === "gana-ia").length,
    empates: partidas.filter((p) => p.resultado === "empate").length,
  };

  const filas = partidas
    .slice()
    .sort((a, b) => Number(a.numero) - Number(b.numero))
    .map(
      (p) =>
        `| ${p.numero} | ${p.fecha} | ${p.modo} | ${p.jugadorX} | ${p.jugadorO} | ${p.resultado} |`
    )
    .join("\n");

  const contenido = `---
tipo: grafo-aprendizaje
generado: ${new Date().toISOString()}
---
# Grafo de Aprendizaje

> Este documento se genera automáticamente con \`npm run sync:vault\`.
> Representa la "red neuronal" del proyecto y su histórico de aprendizaje.

## Estado de la red (Q-table)

- **Estados aprendidos:** ${nEstados}
- **Pares estado→acción:** ${nAcciones}
- **Algoritmo:** Q-learning (ver [[Arquitectura/Red Neuronal]])

## Estadísticas de partidas

| Total | Humano | IA | Empates |
|-------|--------|----|---------|
| ${resumen.total} | ${resumen.ganaHumano} | ${resumen.ganaIA} | ${resumen.empates} |

## Bitácora de partidas

| # | Fecha | Modo | Jugador X | Jugador O | Resultado |
|---|-------|------|-----------|-----------|-----------|
${filas || "| — | — | — | — | — | — |"}

## Cómo leer el grafo

- **Estados:** cada tablero distinto que la IA ha visto.
- **Acciones:** cada casilla valorada para un estado.
- A mayor cantidad de estados, más "experiencia" acumulada.
- Consulta [[Arquitectura/Red Neuronal]] para la matemática del aprendizaje.
`;

  const destino = join(vault, "Grafo de Aprendizaje.md");
  writeFileSync(destino, contenido, "utf8");
  console.log(`✔ Vault sincronizado: ${destino}`);
  console.log(`  Estados: ${nEstados} · Acciones: ${nAcciones} · Partidas: ${resumen.total}`);
}

main();