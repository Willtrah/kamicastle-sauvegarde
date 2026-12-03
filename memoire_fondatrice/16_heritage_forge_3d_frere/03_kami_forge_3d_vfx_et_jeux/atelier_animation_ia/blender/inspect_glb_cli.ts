import fs from 'node:fs';
import * as THREE from '../../../../roblox-anim-creator/node_modules/three';

const file = process.argv[2];
if (!file) throw new Error('Usage: node inspect_glb_cli.mjs <file.glb>');
const data = fs.readFileSync(file);
if (data.toString('utf8', 0, 4) !== 'glTF') throw new Error('Not a binary glTF file');

let offset = 12;
let json: any = null;
while (offset + 8 <= data.length) {
  const length = data.readUInt32LE(offset);
  const type = data.readUInt32LE(offset + 4);
  const chunk = data.subarray(offset + 8, offset + 8 + length);
  if (type === 0x4e4f534a) json = JSON.parse(chunk.toString('utf8').replace(/\0+$/g, '').trim());
  offset += 8 + length;
}
if (!json) throw new Error('GLB JSON chunk missing');

const accessors = json.accessors ?? [];
const meshes = (json.meshes ?? []).map((mesh: any, meshIndex: number) => {
  const primitives = (mesh.primitives ?? []).map((primitive: any, primitiveIndex: number) => {
    const indexed = primitive.indices !== undefined;
    const count = indexed
      ? accessors[primitive.indices]?.count ?? 0
      : accessors[primitive.attributes?.POSITION]?.count ?? 0;
    const mode = primitive.mode ?? 4;
    const triangles = mode === 4 ? Math.floor(count / 3) : null;
    const positionAccessor = accessors[primitive.attributes?.POSITION] ?? {};
    return {
      primitiveIndex,
      indexed,
      vertexOrIndexCount: count,
      triangles,
      material: primitive.material,
      positionMin: positionAccessor.min,
      positionMax: positionAccessor.max
    };
  });
  return { meshIndex, name: mesh.name ?? `Mesh_${meshIndex}`, primitives };
});

const globalBox = new THREE.Box3();
const sceneIndex = json.scene ?? 0;
const sceneRoots = json.scenes?.[sceneIndex]?.nodes ?? [];

function localMatrix(node: any): THREE.Matrix4 {
  if (node.matrix) return new THREE.Matrix4().fromArray(node.matrix);
  const translation = new THREE.Vector3(...(node.translation ?? [0, 0, 0]));
  const rotation = new THREE.Quaternion(...(node.rotation ?? [0, 0, 0, 1]));
  const scale = new THREE.Vector3(...(node.scale ?? [1, 1, 1]));
  return new THREE.Matrix4().compose(translation, rotation, scale);
}

function walk(nodeIndex: number, parentMatrix: THREE.Matrix4) {
  const node = json.nodes?.[nodeIndex] ?? {};
  const world = parentMatrix.clone().multiply(localMatrix(node));
  if (node.mesh !== undefined) {
    const mesh = json.meshes?.[node.mesh];
    for (const primitive of mesh?.primitives ?? []) {
      const accessor = accessors[primitive.attributes?.POSITION];
      if (!accessor?.min || !accessor?.max) continue;
      const box = new THREE.Box3(
        new THREE.Vector3(...accessor.min),
        new THREE.Vector3(...accessor.max)
      ).applyMatrix4(world);
      globalBox.union(box);
    }
  }
  for (const child of node.children ?? []) walk(child, world);
}
for (const root of sceneRoots) walk(root, new THREE.Matrix4());

const size = new THREE.Vector3();
globalBox.getSize(size);
const totalTriangles = meshes.reduce((total: number, mesh: any) =>
  total + mesh.primitives.reduce((sum: number, p: any) => sum + (p.triangles ?? 0), 0), 0);

const materials = (json.materials ?? []).map((material: any, index: number) => ({
  index,
  name: material.name ?? `Material_${index}`,
  baseColorFactor: material.pbrMetallicRoughness?.baseColorFactor,
  baseColorTexture: material.pbrMetallicRoughness?.baseColorTexture?.index,
  metallicFactor: material.pbrMetallicRoughness?.metallicFactor,
  roughnessFactor: material.pbrMetallicRoughness?.roughnessFactor,
  normalTexture: material.normalTexture?.index
}));

process.stdout.write(JSON.stringify({
  file,
  bytes: data.length,
  asset: json.asset,
  sceneName: json.scenes?.[sceneIndex]?.name,
  nodeCount: json.nodes?.length ?? 0,
  meshCount: meshes.length,
  meshes,
  totalTriangles,
  materialCount: materials.length,
  materials,
  imageCount: json.images?.length ?? 0,
  textureCount: json.textures?.length ?? 0,
  animations: (json.animations ?? []).map((a: any) => a.name ?? 'Unnamed'),
  dimensionsMeters: [size.x, size.y, size.z],
  expectedDimensionsStuds: [size.x / 0.28, size.y / 0.28, size.z / 0.28],
  bounds: { min: globalBox.min.toArray(), max: globalBox.max.toArray() }
}, null, 2));
