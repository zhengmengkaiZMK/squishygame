import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { checkGlb } from './studio-glb';
import type { Finish, Sample } from './studio';

export type StudioMesh = {
  finish: Finish;
  sample?: Sample;
  parts?: { geo: T.BufferGeometry; map: T.Texture }[];
  preview: string;
};
export async function readMesh(url: string, signal: AbortSignal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw Error('Unavailable');
  const bytes = await response.arrayBuffer();
  checkGlb(bytes);
  const manager = new T.LoadingManager();
  manager.setURLModifier((src) => {
    if (!src.startsWith('blob:')) throw Error('External resource');
    return src;
  });
  const { scene } = await new GLTFLoader(manager).parseAsync(bytes, '');
  scene.updateMatrixWorld();
  const box = new T.Box3().setFromObject(scene);
  const center = box.getCenter(new T.Vector3());
  const size = box.getSize(new T.Vector3());
  const scale = 1.94 / Math.max(size.x, size.y, size.z);
  if (!Number.isFinite(scale) || Math.min(size.x, size.y, size.z) <= 0)
    throw Error('Empty model');
  const parts: NonNullable<StudioMesh['parts']> = [];
  scene.traverse((node) => {
    if (!(node instanceof T.Mesh)) return;
    const mesh = node as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
    const geo = mesh.geometry.clone().applyMatrix4(node.matrixWorld);
    geo.translate(-center.x, -center.y, -center.z).scale(scale, scale, scale);
    if (!geo.index)
      geo.setIndex(
        Array.from({ length: geo.attributes.position.count }, (_, i) => i)
      );
    if (!geo.attributes.normal) geo.computeVertexNormals();
    const map = mesh.material.map;
    if (!map || !geo.attributes.uv) throw Error('Missing map');
    map.colorSpace = T.NoColorSpace;
    parts.push({ geo, map });
    mesh.geometry.dispose();
    for (const t of Object.values(mesh.material))
      if (t instanceof T.Texture && t !== map) t.dispose();
    mesh.material.dispose();
  });
  if (!parts.length) throw Error('Missing mesh');
  return {
    parts,
    dispose() {
      for (const { geo, map } of parts) {
        geo.dispose();
        map.dispose();
        map.image?.close?.();
      }
    },
  };
}
