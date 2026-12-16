// Accept only self-contained binary glTF. Never load external references.
export function checkGlb(buffer: ArrayBuffer) {
  const d = new DataView(buffer);
  if (
    buffer.byteLength < 28 ||
    buffer.byteLength > 12 * 1024 * 1024 ||
    d.getUint32(0, true) !== 0x46546c67 ||
    d.getUint32(4, true) !== 2 ||
    d.getUint32(8, true) !== buffer.byteLength ||
    d.getUint32(16, true) !== 0x4e4f534a
  )
    throw Error('format');
  const n = d.getUint32(12, true);
  if (
    n > 1024 * 1024 ||
    n + 28 > buffer.byteLength ||
    d.getUint32(n + 24, true) !== 0x004e4942
  )
    throw Error('chunk');
  const doc = JSON.parse(
    new TextDecoder().decode(new Uint8Array(buffer, 20, n))
  );
  if (
    doc.buffers?.length !== 1 ||
    doc.buffers[0].uri ||
    !doc.meshes?.length ||
    !doc.images?.length ||
    doc.images.length > 8 ||
    doc.images.some(
      (i: { uri?: string; bufferView?: number }) =>
        i.uri || i.bufferView === undefined
    )
  )
    throw Error('resources');
  let vertices = 0;
  for (const m of doc.meshes)
    for (const p of m.primitives) {
      const count = doc.accessors[p.attributes.POSITION]?.count;
      if (
        (p.mode ?? 4) !== 4 ||
        !Number.isInteger(count) ||
        count < 3 ||
        p.attributes.TEXCOORD_0 === undefined ||
        doc.materials?.[p.material]?.pbrMetallicRoughness?.baseColorTexture
          ?.index === undefined
      )
        throw Error('mesh');
      vertices += count;
    }
  if (vertices < 100 || vertices > 300000) throw Error('geometry');
}
