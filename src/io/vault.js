/**
 * Integración con el vault de Obsidian.
 * Persiste la Q-table y la bitácora de partidas. En el navegador se usa
 * localStorage; se ofrece exportar/importar JSON/Markdown para el vault.
 */

const QTABLE_KEY = "triqui_qtable";
const PARTIDAS_KEY = "triqui_partidas";
const CONTADOR_KEY = "triqui_contador";

export class VaultStore {
  constructor() {
    this.partidas = this._leerJSON(PARTIDAS_KEY, []);
    this.contador = Number(localStorage.getItem(CONTADOR_KEY) || 0);
  }

  _leerJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  _guardarJSON(key, valor) {
    localStorage.setItem(key, JSON.stringify(valor));
  }

  /* -------- Q-table -------- */

  cargarQTable() {
    return localStorage.getItem(QTABLE_KEY);
  }

  guardarQTable(json) {
    localStorage.setItem(QTABLE_KEY, json);
  }

  /* -------- Partidas -------- */

  registrarPartida(partida) {
    this.contador += 1;
    const registro = { numero: this.contador, ...partida };
    this.partidas.push(registro);
    localStorage.setItem(CONTADOR_KEY, String(this.contador));
    this._guardarJSON(PARTIDAS_KEY, this.partidas);
    return registro;
  }

  /* -------- Exportación a Obsidian -------- */

  /** Genera el contenido .md de una partida para el vault. */
  static partidaAMarkdown(p, jugadorX, jugadorO, recompensa) {
    return `---
tipo: partida
modo: ${p.modo}
fecha: ${p.fecha}
numero: ${p.numero}
jugador-x: ${jugadorX}
jugador-o: ${jugadorO}
resultado: ${p.resultado}
---
# Partida ${p.numero}

- **Modo:** ${p.modo}
- **Fecha:** ${p.fecha}
- **Jugador X:** ${jugadorX}
- **Jugador O:** ${jugadorO}
- **Resultado:** ${p.resultado}

## Movimientos

${(p.movimientos || []).join("\n") || "*(sin movimientos)*"}

## Notas de aprendizaje

- Recompensa otorgada a la IA: ${recompensa}
- Q-table actualizada tras esta partida.
`;
  }

  /** Genera y descarga (en el navegador) el archivo de partida. */
  descargarPartidaMarkdown(p, jugadorX, jugadorO, recompensa) {
    const contenido = VaultStore.partidaAMarkdown(p, jugadorX, jugadorO, recompensa);
    const nombre = `partida-${String(p.numero).padStart(4, "0")}.md`;
    VaultStore._descargar(contenido, nombre, "text/markdown");
  }

  /** Descarga la Q-table como JSON para colocar en el vault. */
  descargarQTable(json) {
    VaultStore._descargar(json, "qtable.json", "application/json");
  }

  static _descargar(contenido, nombre, tipo) {
    const blob = new Blob([contenido], { type: tipo });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = nombre;
    a.click();
    URL.revokeObjectURL(url);
  }
}