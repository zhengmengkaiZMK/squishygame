import { SphereGeometry } from 'three';
// Self-contained, textured sphere for exercising the actual GLB import path offline.
export function testMesh() {
  const shape = new SphereGeometry(1, 32, 24);
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFAAH/yA9iFgAAAABJRU5ErkJggg==',
    'base64'
  );
  const chunks = [
    shape.attributes.position,
    shape.attributes.uv,
    shape.index!,
  ].map((a) => Buffer.from(a.array.buffer as ArrayBuffer));
  chunks.push(png);
  const bin = Buffer.concat(chunks);
  const bufferViews = chunks.map((chunk, i) => ({
    buffer: 0,
    byteLength: chunk.length,
    byteOffset: chunks.slice(0, i).reduce((n, c) => n + c.length, 0),
  }));
  const json = JSON.stringify({
    asset: { version: '2.0' },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0 }],
    buffers: [{ byteLength: bin.length }],
    bufferViews,
    accessors: [
      {
        bufferView: 0,
        componentType: 5126,
        count: shape.attributes.position.count,
        type: 'VEC3',
        min: [-1, -1, -1],
        max: [1, 1, 1],
      },
      {
        bufferView: 1,
        componentType: 5126,
        count: shape.attributes.uv.count,
        type: 'VEC2',
      },
      {
        bufferView: 2,
        componentType: 5123,
        count: shape.index!.count,
        type: 'SCALAR',
      },
    ],
    images: [{ mimeType: 'image/png', bufferView: 3 }],
    textures: [{ source: 0 }],
    materials: [{ pbrMetallicRoughness: { baseColorTexture: { index: 0 } } }],
    meshes: [
      {
        primitives: [
          {
            attributes: { POSITION: 0, TEXCOORD_0: 1 },
            indices: 2,
            material: 0,
          },
        ],
      },
    ],
  });
  const info = Buffer.from(json.padEnd(Math.ceil(json.length / 4) * 4));
  const packed = Buffer.concat([bin, Buffer.alloc((4 - (bin.length % 4)) % 4)]);
  const header = (...n: number[]) => Buffer.from(new Uint32Array(n).buffer);
  return Buffer.concat([
    header(
      0x46546c67,
      2,
      28 + info.length + packed.length,
      info.length,
      0x4e4f534a
    ),
    info,
    header(packed.length, 0x004e4942),
    packed,
  ]);
}
