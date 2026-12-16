/**
 * Configuración de la escena three.js: renderer, cámara, luces y controladores.
 */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export function crearEscena() {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x0b0f1a);
  document.getElementById("app").appendChild(renderer.domElement);

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    50,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.set(5, 6, 7);
  camera.lookAt(0, 0, 0);

  // Luces
  const luzAmbiental = new THREE.AmbientLight(0xffffff, 0.5);
  scene.add(luzAmbiental);

  const sol = new THREE.DirectionalLight(0xffffff, 1.2);
  sol.position.set(4, 8, 5);
  sol.castShadow = true;
  scene.add(sol);

  const relleno = new THREE.DirectionalLight(0x8899ff, 0.4);
  relleno.position.set(-4, 2, -4);
  scene.add(relleno);

  // Fondo estrellado sutil
  const estrellas = new THREE.Points(
    new THREE.BufferGeometry().setFromPoints(
      Array.from({ length: 400 }, () => {
        const r = 20 + Math.random() * 30;
        const t = Math.random() * Math.PI * 2;
        const p = Math.acos(2 * Math.random() - 1);
        return new THREE.Vector3(r * Math.sin(p) * Math.cos(t), r * Math.cos(p), r * Math.sin(p) * Math.sin(t));
      })
    ),
    new THREE.PointsMaterial({ color: 0xffffff, size: 0.08, transparent: true, opacity: 0.7 })
  );
  scene.add(estrellas);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 3;
  controls.maxDistance = 16;
  controls.maxPolarAngle = Math.PI / 2.2;
  controls.target.set(0, 0.4, 0);

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  return { renderer, scene, camera, controls };
}