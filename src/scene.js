import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export function createScene(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050b14);

  const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 100);
  camera.position.z = 5;

  scene.add(new THREE.HemisphereLight(0xbfeaff, 0x102030, 2));
  const sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.position.set(3, 4, 5);
  scene.add(sun);

  const holder = new THREE.Group();
  scene.add(holder);

  const controls = new OrbitControls(camera, renderer.domElement);

  addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });

  renderer.setAnimationLoop(() => renderer.render(scene, camera));

  return {
    holder,
    show(model) {
      holder.clear();
      holder.add(model);
      this.reset();
    },
    reset() {
      holder.rotation.set(0, 0, 0);
      holder.scale.setScalar(1);
      controls.reset();
    }
  };
}