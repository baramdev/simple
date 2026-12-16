/**
 * Interfaz DOM (HUD): estado de turno, modo, botones y mensajes de resultado.
 * El renderizado three.js está en otra capa; esta clase solo manipula el HTML.
 */
export function crearHUD() {
  const panel = document.getElementById("hud");
  return {
    setTurno(texto) {
      document.getElementById("turno").textContent = texto;
    },
    setEstado(texto) {
      document.getElementById("estado").textContent = texto;
    },
    setResultado(texto) {
      document.getElementById("resultado").textContent = texto;
    },
    limpiarResultado() {
      document.getElementById("resultado").textContent = "";
    },
  };
}

export function construirHUD() {
  return `
  <div id="hud">
    <div class="titulo">Tres en Raya 3D</div>
    <div class="fila">
      <label>Modo:
        <select id="select-modo">
          <option value="humano-vs-ia">Humano vs Computadora</option>
          <option value="2-jugadores">2 Jugadores</option>
        </select>
      </label>
      <label>Juegas como:
        <select id="select-pieza">
          <option value="X">X (empieza)</option>
          <option value="O">O</option>
        </select>
      </label>
    </div>
    <div id="turno" class="turno">Turno: X</div>
    <div id="estado" class="estado"></div>
    <div id="resultado" class="resultado"></div>
    <div class="fila">
      <button id="btn-reiniciar">Reiniciar</button>
      <button id="btn-bitacora">Guardar en bitácora</button>
      <button id="btn-exportar">Exportar a Obsidian</button>
    </div>
    <div class="nota">Arrastra para rotar · scroll para zoom</div>
  </div>`;
}