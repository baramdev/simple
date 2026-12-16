/**
 * Tablero y piezas 3D (three.js). Dibuja la rejilla, las piezas X/O, la
 * casilla resaltada al pasar el mouse y la línea ganadora.
 */
import * as THREE from "three";
import { CELL_COORDS, WINNING_LINES } from "./game/rules.js";

const COLOR_X = 0x22d3ee; // cian
const COLOR_O = 0xe879f9; // magenta
const COLOR_REJILLA = 0xffffff;
const COLOR_RESALTE = 0x3b82f6;
const COLOR_GANADORA = 0xfbbf24;

export class Tablero3D {
  constructor(scene) {
    this.scene = scene;
    this.piezas = []; // objetos 3D por casilla (o null)
    this.grupoRejilla = new THREE.Group();
    this.grupoResalte = new THREE.Group();
    this.lineaGanadora = null;
    this._construirRejilla();
    scene.add(this.grupoRejilla);
    scene.add(this.grupoResalte);
  }

  _construirRejilla() {
    const mat = new THREE.LineBasicMaterial({ color: COLOR_REJILLA });
    const puntos = [
      [-1.5, 0, -0.5],
      [1.5, 0, -0.5],
      [-1.5, 0, 0.5],
      [1.5, 0, 0.5],
      [-0.5, 0, -1.5],
      [-0.5, 0, 1.5],
      [0.5, 0, -1.5],
      [0.5, 0, 1.5],
    ];
    const pares = [
      [0, 1],
      [2, 3],
      [4, 5],
      [6, 7],
    ];
    for (const [a, b] of pares) {
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(puntos[a][0], 0.02, puntos[a][2]),
        new THREE.Vector3(puntos[b][0], 0.02, puntos[b][2]),
      ]);
      this.grupoRejilla.add(new THREE.Line(geo, mat));
    }

    // Base del tablero
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(3.3, 0.2, 3.3),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 })
    );
    base.position.y = -0.1;
    base.receiveShadow = true;
    this.grupoRejilla.add(base);
  }

  /** Crea la pieza X (dos cilindros cruzados) o O (toro). */
  _crearPieza(tipo) {
    const grupo = new THREE.Group();
    if (tipo === "X") {
      const mat = new THREE.MeshStandardMaterial({
        color: COLOR_X,
        metalness: 0.4,
        roughness: 0.3,
      });
      const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.9), mat);
      const c2 = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.9), mat);
      c1.rotation.z = Math.PI / 4;
      c2.rotation.z = -Math.PI / 4;
      c1.castShadow = c2.castShadow = true;
      grupo.add(c1, c2);
    } else {
      const mat = new THREE.MeshStandardMaterial({
        color: COLOR_O,
        metalness: 0.4,
        roughness: 0.3,
      });
      const toro = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.09, 16, 32), mat);
      toro.rotation.x = Math.PI / 2;
      toro.castShadow = true;
      grupo.add(toro);
    }
    return grupo;
  }

  /** Coloca una pieza en una casilla (0-8). */
  colocarPieza(casilla, tipo) {
    if (this.piezas[casilla]) return;
    const coord = CELL_COORDS[casilla];
    const pieza = this._crearPieza(tipo);
    pieza.position.set(coord.x, 0.6, coord.z);
    this.piezas[casilla] = pieza;
    this.scene.add(pieza);
  }

  /** Limpia el tablero de piezas. */
  limpiar() {
    for (const pieza of this.piezas) {
      if (pieza) {
        this.scene.remove(pieza);
        pieza.traverse((n) => n.geometry && n.geometry.dispose());
      }
    }
    this.piezas = [];
    this.ocultarResalte();
    this.ocultarLineaGanadora();
  }

  /** Resalta una casilla (hover) como disco translúcido. */
  resaltarCasilla(casilla) {
    this.grupoResalte.clear();
    if (casilla === null || casilla === undefined) return;
    const coord = CELL_COORDS[casilla];
    const disco = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.45, 0.02, 32),
      new THREE.MeshBasicMaterial({
        color: COLOR_RESALTE,
        transparent: true,
        opacity: 0.25,
      })
    );
    disco.position.set(coord.x, 0.03, coord.z);
    this.grupoResalte.add(disco);
  }

  ocultarResalte() {
    this.grupoResalte.clear();
  }

  /** Dibuja la línea ganadora a través de las casillas de `linea`. */
  mostrarLineaGanadora(linea) {
    this.ocultarLineaGanadora();
    const coords = linea.map((c) => {
      const { x, z } = CELL_COORDS[c];
      return new THREE.Vector3(x, 0.7, z);
    });
    const a = coords[0];
    const b = coords[2];
    const centro = a.clone().add(b).multiplyScalar(0.5);
    const longitud = a.distanceTo(b) + 0.6;
    const direccion = b.clone().sub(a).normalize();
    const barra = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, longitud, 12),
      new THREE.MeshStandardMaterial({ color: COLOR_GANADORA, emissive: COLOR_GANADORA, emissiveIntensity: 0.4 })
    );
    barra.position.copy(centro);
    barra.lookAt(b);
    barra.rotateX(Math.PI / 2);
    this.lineaGanadora = barra;
    this.scene.add(barra);
  }

  ocultarLineaGanadora() {
    if (this.lineaGanadora) {
      this.scene.remove(this.lineaGanadora);
      this.lineaGanadora.traverse((n) => n.geometry && n.geometry.dispose());
      this.lineaGanadora = null;
    }
  }
}

/** Casillas (regiones) para raycasting. */
export function crearRegionesInteractivas() {
  const regiones = [];
  for (let i = 0; i < 9; i++) {
    const { x, z } = CELL_COORDS[i];
    const region = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    region.position.set(x, 0.05, z);
    region.rotation.x = -Math.PI / 2;
    region.userData.casilla = i;
    regiones.push(region);
  }
  return regiones;
}

export { WINNING_LINES };