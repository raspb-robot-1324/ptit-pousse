import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';

// Run after replacing a CAD export. Preserve exact positions and triangle order.
// prepareParts recomputes flat normals, so the STL normals can be omitted.
for (const name of ['pp-reservoir-b6', 'pp-pot-b7', 'pp-pot-b8-lipo']) {
  const path = new URL('../public/models/' + name + '.stl', import.meta.url);
  const source = readFileSync(path);
  const positions = new STLLoader().parse(Uint8Array.from(source).buffer).attributes.position.array;
  const vertices = [];
  const ids = new Map();
  const indices = new Uint16Array(positions.length / 3);
  for (let i = 0; i < positions.length; i += 3) {
    const xyz = positions.subarray(i, i + 3);
    const key = xyz.join(',');
    if (!ids.has(key)) {
      if (ids.size >= 65535) throw new Error('Model exceeds 16-bit index range');
      ids.set(key, ids.size);
      vertices.push(...xyz);
    }
    indices[i / 3] = ids.get(key);
  }
  const packed = gzipSync(Buffer.concat([
    Buffer.from(new Uint32Array([ids.size]).buffer),
    Buffer.from(new Float32Array(vertices).buffer),
    Buffer.from(indices.buffer),
  ]), { level: 9 });
  writeFileSync(new URL(path.href + '.bin'), packed);
  console.log(name, source.length, packed.length);
}
