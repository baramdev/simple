/**
 * Punto de entrada: arranca la escena three.js, el motor, la IA, la capa 3D
 * del tablero, el HUD y conecta la interacción (mouse/clic).
 */
import { crearEscena } from "./scene.js";
import { crearRegionesInteractivas, Tablero3D } from "./board3d.js";
import { QLearningAgent, IA, HUMANO } from "./ai/qlearning.js";
import { Motor, MODOS } from "./game/engine.js";
import { VaultStore } from "./io/vault.js";
import { construirHUD, crearHUD } from "./ui/hud.js";
import * as THREE from "three";

async function iniciar() {
  // Inyectar HUD
  const contenedorHud = document.createElement("div");
  contenedorHud.innerHTML = construirHUD();
  document.body.appendChild(contenedorHud);
  const hud = crearHUD();

  const { renderer, scene, camera, controls } = crearEscena();
  const vault = new VaultStore();

  // Cargar Q-table persistida (la "red neuronal")
  const agente = new QLearningAgent();
  const qjson = vault.cargarQTable();
  if (qjson) agente.importarJSON(qjson);
  else {
    // Primera vez: preentrenar ligeramente para una demo razonable
    const base = QLearningAgent.crearPreentrenado();
    agente.qtable = base.qtable;
    vault.guardarQTable(agente.exportarJSON());
  }

  const motor = new Motor({ agente, vault });
  const tablero3d = new Tablero3D(scene);
  const regiones = crearRegionesInteractivas();
  regiones.forEach((r) => scene.add(r));

  // Raycaster para interacción
  const raycaster = new THREE.Raycaster();
  const puntero = new THREE.Vector2();
  let casillaHover = null;

  const aplicarTurno = () => {
    if (motor.esTurnoIA) {
      hud.setTurno("Turno: Computadora (pensando…)");
      hud.setEstado(`Q-table: ${agente.estados} estados`);
      setTimeout(() => {
        const casilla = motor.turnoIA();
        if (casilla !== null) tablero3d.colocarPieza(casilla, IA);
        refrescar();
      }, 350);
      return;
    }
    refrescar();
  };

  const refrescar = () => {
    if (motor.terminado) {
      const res = document.getElementById("resultado");
      if (motor.ganador) {
        const humanoEsO = motor.jugadorIA === HUMANO;
        if (motor.modo === MODOS.IA) {
          res.textContent =
            motor.ganador === motor.jugadorIA
              ? "Ganó la Computadora 🖥️"
              : humanoEsO
              ? "Ganaste (jugando como O) 🏆"
              : "Ganaste (jugando como X) 🏆";
        } else {
          res.textContent = `Gana el jugador ${motor.ganador} 🏆`;
        }
        tablero3d.mostrarLineaGanadora(motor.lineaGanadora);
      } else {
        res.textContent = "Empate 🤝";
      }
      hud.setTurno("Partida terminada");
      hud.setEstado("Guarda la partida en la bitácora cuando quieras.");
      return;
    }
    hud.limpiarResultado();
    const humano = motor.turnoHumano;
    if (humano) {
      hud.setTurno(`Turno: ${humano} (humano)`);
    } else {
      hud.setTurno(`Turno: ${motor.turno}`);
    }
  };

  // --- Eventos de mouse/clic sobre las regiones ---
  renderer.domElement.addEventListener("pointermove", (e) => {
    puntero.x = (e.clientX / window.innerWidth) * 2 - 1;
    puntero.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(puntero, camera);
    const hits = raycaster.intersectObjects(regiones);
    if (hits.length > 0) {
      casillaHover = hits[0].object.userData.casilla;
      tablero3d.resaltarCasilla(motor.turnoHumano !== null ? casillaHover : null);
    } else {
      casillaHover = null;
      tablero3d.resaltarCasilla(null);
    }
  });

  renderer.domElement.addEventListener("click", () => {
    if (casillaHover === null) return;
    const jugadorQueJuega = motor.turno; // pieza a colocar (antes de que cambie el turno)
    const res = motor.jugar(casillaHover);
    if (res.ok) {
      tablero3d.colocarPieza(casillaHover, jugadorQueJuega);
      aplicarTurno();
    }
  });

  // --- Controles del HUD ---
  const selectModo = document.getElementById("select-modo");
  const selectPieza = document.getElementById("select-pieza");
  const btnReiniciar = document.getElementById("btn-reiniciar");
  const btnBitacora = document.getElementById("btn-bitacora");
  const btnExportar = document.getElementById("btn-exportar");

  selectModo.addEventListener("change", () => {
    motor.setModo(selectModo.value === "2-jugadores" ? MODOS.LOCAL : MODOS.IA);
    reiniciar();
  });
  selectPieza.addEventListener("change", () => {
    motor.setJugadorIA(selectPieza.value === "O" ? HUMANO : IA);
    reiniciar();
  });
  btnReiniciar.addEventListener("click", reiniciar);

  function reiniciar() {
    motor.reset();
    tablero3d.limpiar();
    aplicarTurno();
  }

  btnBitacora.addEventListener("click", () => {
    const { registro, recompensa, humanoJuegaX } = motor.registrarEnBitacora();
    const resultado = documentoResultado(registro.resultado);
    const jX = motor.modo === MODOS.IA ? (humanoJuegaX ? "humano" : "ia") : "jugador-1";
    const jO = motor.modo === MODOS.IA ? (humanoJuegaX ? "ia" : "humano") : "jugador-2";
    vault.descargarPartidaMarkdown(registro, jX, jO, recompensa);
    hud.setEstado(`Partida #${registro.numero} guardada en bitácora (recompensa IA: ${recompensa})`);
  });

  btnExportar.addEventListener("click", () => {
    vault.descargarQTable(agente.exportarJSON());
    hud.setEstado("Q-table exportada. Colócala en vault-tres-en-raya/Datos/qtable.json");
  });

  // --- Bucle de render ---
  function animar() {
    requestAnimationFrame(animar);
    controls.update();
    renderer.render(scene, camera);
  }
  animar();

  reiniciar();
}

function documentoResultado(r) {
  const map = { "gana-humano": "gana-humano", "gana-ia": "gana-ia", empate: "empate" };
  return map[r] || r;
}

iniciar();