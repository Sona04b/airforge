import * as THREE from 'three';
import { PDBLoader } from 'three/addons/loaders/PDBLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const draco = new DRACOLoader().setDecoderPath(
  'https://cdn.jsdelivr.net/npm/three@0.188.0/examples/jsm/libs/draco/'
);
const gltf = new GLTFLoader().setDRACOLoader(draco);

async function loadMolecule(url) {
  const { geometryAtoms } = await new PDBLoader().loadAsync(url);
  const pos = geometryAtoms.getAttribute('position');
  const col = geometryAtoms.getAttribute('color');
  const mesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.35, 12, 12),
    new THREE.MeshStandardMaterial({ roughness: 0.4 }),
    pos.count
  );
  const points = [];
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    a.fromBufferAttribute(pos, i);
    for (let j = i + 1; j < pos.count; j++) {
      b.fromBufferAttribute(pos, j);
      if (a.distanceToSquared(b) < 1.9 * 1.9) points.push(a.clone(), b.clone());
    }
  }
  const bonds = new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(points),
    new THREE.LineBasicMaterial({ color: 0x6fdcff })
  );
  return new THREE.Group().add(mesh, bonds);
}

// Centres any model and scales it to the same size.
function normalise(object) {
  const box = new THREE.Box3().setFromObject(object);
  const size = box.getSize(new THREE.Vector3()).length();
  object.position.sub(box.getCenter(new THREE.Vector3()));
  const group = new THREE.Group();
  group.add(object);
  const wrapper = new THREE.Group();
  group.scale.setScalar(3 / size);
  wrapper.add(group);
  return wrapper;
}

export async function loadModel(file) {
  const url = import.meta.env.BASE_URL + file;
  const object = file.endsWith('.pdb')
    ? await loadMolecule(url)
    : (await gltf.loadAsync(url)).scene;
  return normalise(object);
}