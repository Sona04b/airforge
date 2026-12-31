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
    new THREE.SphereGeometry(0.7, 12, 12),
    new THREE.MeshStandardMaterial({ roughness: 0.4 }),
    pos.count
  );
  const m = new THREE.Matrix4();
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    mesh.setMatrixAt(i, m.makeTranslation(pos.getX(i), pos.getY(i), pos.getZ(i)));
    mesh.setColorAt(i, c.fromBufferAttribute(col, i));
  }
  return mesh;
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