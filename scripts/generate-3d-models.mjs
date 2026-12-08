import fs from "fs";
import path from "path";

const MODELS_DIR = path.join(process.cwd(), "public", "models");
fs.mkdirSync(MODELS_DIR, { recursive: true });

// Geometry builders returning { positions: number[], normals: number[], indices: number[] }
function createBox(w, h, d, cx = 0, cy = 0, cz = 0) {
  const hw = w / 2, hh = h / 2, hd = d / 2;
  const faces = [
    // +Z front
    { n: [0, 0, 1], v: [[-hw, -hh, hd], [hw, -hh, hd], [hw, hh, hd], [-hw, hh, hd]] },
    // -Z back
    { n: [0, 0, -1], v: [[hw, -hh, -hd], [-hw, -hh, -hd], [-hw, hh, -hd], [hw, hh, -hd]] },
    // +Y top
    { n: [0, 1, 0], v: [[-hw, hh, hd], [hw, hh, hd], [hw, hh, -hd], [-hw, hh, -hd]] },
    // -Y bottom
    { n: [0, -1, 0], v: [[-hw, -hh, -hd], [hw, -hh, -hd], [hw, -hh, hd], [-hw, -hh, hd]] },
    // +X right
    { n: [1, 0, 0], v: [[hw, -hh, hd], [hw, -hh, -hd], [hw, hh, -hd], [hw, hh, hd]] },
    // -X left
    { n: [-1, 0, 0], v: [[-hw, -hh, -hd], [-hw, -hh, hd], [-hw, hh, hd], [-hw, hh, -hd]] },
  ];

  const positions = [];
  const normals = [];
  const indices = [];
  let idx = 0;

  for (const f of faces) {
    for (const [vx, vy, vz] of f.v) {
      positions.push(vx + cx, vy + cy, vz + cz);
      normals.push(f.n[0], f.n[1], f.n[2]);
    }
    indices.push(idx, idx + 1, idx + 2, idx, idx + 2, idx + 3);
    idx += 4;
  }
  return { positions, normals, indices };
}

function createCylinder(rTop, rBottom, h, segs = 28, cx = 0, cy = 0, cz = 0, rotX = 0, rotZ = 0) {
  const positions = [];
  const normals = [];
  const indices = [];
  const hh = h / 2;

  function transform(x, y, z, nx, ny, nz) {
    // Rotate X then Z
    let y1 = y, z1 = z, ny1 = ny, nz1 = nz;
    if (rotX !== 0) {
      const c = Math.cos(rotX), s = Math.sin(rotX);
      y1 = y * c - z * s;
      z1 = y * s + z * c;
      ny1 = ny * c - nz * s;
      nz1 = ny * s + nz * c;
    }
    let x2 = x, y2 = y1, nx2 = nx, ny2 = ny1;
    if (rotZ !== 0) {
      const c = Math.cos(rotZ), s = Math.sin(rotZ);
      x2 = x * c - y1 * s;
      y2 = x * s + y1 * c;
      nx2 = nx * c - ny1 * s;
      ny2 = nx * s + ny1 * c;
    }
    return { p: [x2 + cx, y2 + cy, z1 + cz], n: [nx2, ny2, nz1] };
  }

  // Side wall
  const sideStart = 0;
  for (let i = 0; i <= segs; i++) {
    const theta = (i / segs) * Math.PI * 2;
    const cos = Math.cos(theta), sin = Math.sin(theta);
    const tTop = transform(rTop * cos, hh, rTop * sin, cos, 0, sin);
    const tBot = transform(rBottom * cos, -hh, rBottom * sin, cos, 0, sin);
    positions.push(...tTop.p, ...tBot.p);
    normals.push(...tTop.n, ...tBot.n);
  }
  for (let i = 0; i < segs; i++) {
    const a = sideStart + i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, b, d, a, d, c);
  }

  // Top cap
  const topCenterIdx = positions.length / 3;
  const tc = transform(0, hh, 0, 0, 1, 0);
  positions.push(...tc.p);
  normals.push(...tc.n);
  for (let i = 0; i <= segs; i++) {
    const theta = (i / segs) * Math.PI * 2;
    const tp = transform(rTop * Math.cos(theta), hh, rTop * Math.sin(theta), 0, 1, 0);
    positions.push(...tp.p);
    normals.push(...tp.n);
  }
  for (let i = 0; i < segs; i++) {
    indices.push(topCenterIdx, topCenterIdx + 1 + i + 1, topCenterIdx + 1 + i);
  }

  // Bottom cap
  const botCenterIdx = positions.length / 3;
  const bc = transform(0, -hh, 0, 0, -1, 0);
  positions.push(...bc.p);
  normals.push(...bc.n);
  for (let i = 0; i <= segs; i++) {
    const theta = (i / segs) * Math.PI * 2;
    const bp = transform(rBottom * Math.cos(theta), -hh, rBottom * Math.sin(theta), 0, -1, 0);
    positions.push(...bp.p);
    normals.push(...bp.n);
  }
  for (let i = 0; i < segs; i++) {
    indices.push(botCenterIdx, botCenterIdx + 1 + i, botCenterIdx + 1 + i + 1);
  }

  return { positions, normals, indices };
}

function createTorus(majorR, minorR, majorSegs = 28, minorSegs = 12, cx = 0, cy = 0, cz = 0, arc = Math.PI * 2, startAngle = 0) {
  const positions = [];
  const normals = [];
  const indices = [];

  for (let i = 0; i <= majorSegs; i++) {
    const u = startAngle + (i / majorSegs) * arc;
    const cu = Math.cos(u), su = Math.sin(u);
    for (let j = 0; j <= minorSegs; j++) {
      const v = (j / minorSegs) * Math.PI * 2;
      const cv = Math.cos(v), sv = Math.sin(v);
      const x = (majorR + minorR * cv) * cu;
      const y = (majorR + minorR * cv) * su;
      const z = minorR * sv;
      positions.push(x + cx, y + cy, z + cz);
      normals.push(cv * cu, cv * su, sv);
    }
  }

  for (let i = 0; i < majorSegs; i++) {
    for (let j = 0; j < minorSegs; j++) {
      const a = i * (minorSegs + 1) + j;
      const b = (i + 1) * (minorSegs + 1) + j;
      const c = (i + 1) * (minorSegs + 1) + (j + 1);
      const d = i * (minorSegs + 1) + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  return { positions, normals, indices };
}

// Build binary GLB from parts: [{ geo, material: { name, baseColorFactor, metallicFactor, roughnessFactor } }]
function buildGlb(parts) {
  const accessors = [];
  const bufferViews = [];
  const materials = [];
  const primitives = [];
  const binChunks = [];
  let byteOffset = 0;

  for (let pIdx = 0; pIdx < parts.length; pIdx++) {
    const { geo, material } = parts[pIdx];
    const posArr = new Float32Array(geo.positions);
    const normArr = new Float32Array(geo.normals);
    const idxArr = new Uint16Array(geo.indices);

    // Compute min/max for position accessor (required by glTF 2.0 spec)
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    for (let i = 0; i < posArr.length; i += 3) {
      minX = Math.min(minX, posArr[i]);
      minY = Math.min(minY, posArr[i + 1]);
      minZ = Math.min(minZ, posArr[i + 2]);
      maxX = Math.max(maxX, posArr[i]);
      maxY = Math.max(maxY, posArr[i + 1]);
      maxZ = Math.max(maxZ, posArr[i + 2]);
    }

    // Position bufferView
    const posBuf = Buffer.from(posArr.buffer);
    const posViewIdx = bufferViews.length;
    bufferViews.push({ buffer: 0, byteOffset, byteLength: posBuf.length, target: 34962 });
    binChunks.push(posBuf);
    byteOffset += posBuf.length;

    // Normal bufferView
    const normBuf = Buffer.from(normArr.buffer);
    const normViewIdx = bufferViews.length;
    bufferViews.push({ buffer: 0, byteOffset, byteLength: normBuf.length, target: 34962 });
    binChunks.push(normBuf);
    byteOffset += normBuf.length;

    // Index bufferView (pad to 4-byte alignment)
    const idxRawBuf = Buffer.from(idxArr.buffer);
    const idxPad = (4 - (idxRawBuf.length % 4)) % 4;
    const idxBuf = idxPad > 0 ? Buffer.concat([idxRawBuf, Buffer.alloc(idxPad)]) : idxRawBuf;
    const idxViewIdx = bufferViews.length;
    bufferViews.push({ buffer: 0, byteOffset, byteLength: idxRawBuf.length, target: 34963 });
    binChunks.push(idxBuf);
    byteOffset += idxBuf.length;

    const posAccIdx = accessors.length;
    accessors.push({
      bufferView: posViewIdx,
      componentType: 5126, // FLOAT
      count: posArr.length / 3,
      type: "VEC3",
      min: [minX, minY, minZ],
      max: [maxX, maxY, maxZ],
    });

    const normAccIdx = accessors.length;
    accessors.push({
      bufferView: normViewIdx,
      componentType: 5126, // FLOAT
      count: normArr.length / 3,
      type: "VEC3",
    });

    const idxAccIdx = accessors.length;
    accessors.push({
      bufferView: idxViewIdx,
      componentType: 5123, // UNSIGNED_SHORT
      count: idxArr.length,
      type: "SCALAR",
    });

    const matIdx = materials.length;
    materials.push({
      name: material.name || `Mat_${pIdx}`,
      pbrMetallicRoughness: {
        baseColorFactor: material.baseColorFactor,
        metallicFactor: material.metallicFactor ?? 0.2,
        roughnessFactor: material.roughnessFactor ?? 0.4,
      },
      doubleSided: material.doubleSided ?? false,
    });

    primitives.push({
      attributes: {
        POSITION: posAccIdx,
        NORMAL: normAccIdx,
      },
      indices: idxAccIdx,
      material: matIdx,
    });
  }

  const binBuffer = Buffer.concat(binChunks);
  const gltf = {
    asset: { version: "2.0", generator: "NEXORA-3D-Pipeline" },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0, name: "ProductRoot" }],
    meshes: [{ primitives }],
    materials,
    accessors,
    bufferViews,
    buffers: [{ byteLength: binBuffer.length }],
  };

  let jsonStr = JSON.stringify(gltf);
  const jsonPad = (4 - (Buffer.byteLength(jsonStr) % 4)) % 4;
  jsonStr += " ".repeat(jsonPad);
  const jsonBuffer = Buffer.from(jsonStr, "utf8");

  const totalLength = 12 + 8 + jsonBuffer.length + 8 + binBuffer.length;
  const header = Buffer.alloc(12);
  header.writeUInt32LE(0x46546C67, 0); // glTF
  header.writeUInt32LE(2, 4);          // version 2
  header.writeUInt32LE(totalLength, 8);

  const jsonHeader = Buffer.alloc(8);
  jsonHeader.writeUInt32LE(jsonBuffer.length, 0);
  jsonHeader.writeUInt32LE(0x4E4F534A, 4); // JSON

  const binHeader = Buffer.alloc(8);
  binHeader.writeUInt32LE(binBuffer.length, 0);
  binHeader.writeUInt32LE(0x004E4942, 4); // BIN

  return Buffer.concat([header, jsonHeader, jsonBuffer, binHeader, binBuffer]);
}

// Materials Palette
const MAT = {
  titanium: { name: "Titanium", baseColorFactor: [0.68, 0.69, 0.67, 1], metallicFactor: 0.9, roughnessFactor: 0.28 },
  obsidian: { name: "Obsidian", baseColorFactor: [0.09, 0.1, 0.09, 1], metallicFactor: 0.25, roughnessFactor: 0.35 },
  screenGlass: { name: "ScreenGlass", baseColorFactor: [0.04, 0.05, 0.06, 1], metallicFactor: 0.1, roughnessFactor: 0.06 },
  limeAccent: { name: "LimeAccent", baseColorFactor: [0.78, 0.95, 0.41, 1], metallicFactor: 0.15, roughnessFactor: 0.3 },
  ivory: { name: "Ivory", baseColorFactor: [0.95, 0.95, 0.92, 1], metallicFactor: 0.05, roughnessFactor: 0.32 },
  walnut: { name: "Walnut", baseColorFactor: [0.36, 0.23, 0.14, 1], metallicFactor: 0.0, roughnessFactor: 0.65 },
  oak: { name: "Oak", baseColorFactor: [0.72, 0.56, 0.38, 1], metallicFactor: 0.0, roughnessFactor: 0.68 },
  leather: { name: "Leather", baseColorFactor: [0.16, 0.16, 0.15, 1], metallicFactor: 0.0, roughnessFactor: 0.58 },
  steel: { name: "Steel", baseColorFactor: [0.78, 0.8, 0.82, 1], metallicFactor: 0.95, roughnessFactor: 0.2 },
  amberGlass: { name: "AmberGlass", baseColorFactor: [0.65, 0.55, 0.35, 1], metallicFactor: 0.1, roughnessFactor: 0.12 },
  carbon: { name: "Carbon", baseColorFactor: [0.14, 0.15, 0.15, 1], metallicFactor: 0.35, roughnessFactor: 0.42 },
};

const models = {
  "nexora-phone-1-titanium-flagship": [
    { geo: createBox(0.76, 1.56, 0.08, 0, 0, 0), material: MAT.titanium },
    { geo: createBox(0.70, 1.50, 0.015, 0, 0, 0.042), material: MAT.screenGlass },
    { geo: createBox(0.28, 0.28, 0.025, -0.18, 0.54, -0.048), material: MAT.obsidian },
    { geo: createCylinder(0.055, 0.055, 0.03, 24, -0.24, 0.60, -0.058, Math.PI / 2, 0), material: MAT.steel },
    { geo: createCylinder(0.055, 0.055, 0.03, 24, -0.12, 0.48, -0.058, Math.PI / 2, 0), material: MAT.steel },
    { geo: createBox(0.02, 0.16, 0.02, 0.385, 0.18, 0), material: MAT.limeAccent },
  ],
  "lumina-fold-ultra-dual-screen": [
    { geo: createBox(0.68, 1.48, 0.05, -0.36, 0, 0), material: MAT.titanium },
    { geo: createBox(0.68, 1.48, 0.05, 0.36, 0, 0), material: MAT.titanium },
    { geo: createCylinder(0.032, 0.032, 1.48, 20, 0, 0, -0.01), material: MAT.steel },
    { geo: createBox(1.30, 1.40, 0.012, 0, 0, 0.028), material: MAT.screenGlass },
  ],
  "nexora-airpulse-pro-earbuds": [
    // Open charging case
    { geo: createBox(0.86, 0.44, 0.36, 0, -0.18, 0), material: MAT.ivory },
    { geo: createBox(0.86, 0.16, 0.36, 0, 0.22, -0.12), material: MAT.ivory },
    { geo: createCylinder(0.04, 0.04, 0.60, 16, 0, 0.05, -0.18, 0, Math.PI / 2), material: MAT.steel },
    // Left & right earbuds
    { geo: createCylinder(0.09, 0.07, 0.22, 20, -0.20, 0.08, 0.02), material: MAT.ivory },
    { geo: createCylinder(0.04, 0.03, 0.26, 16, -0.20, -0.06, 0.05), material: MAT.limeAccent },
    { geo: createCylinder(0.09, 0.07, 0.22, 20, 0.20, 0.08, 0.02), material: MAT.ivory },
    { geo: createCylinder(0.04, 0.03, 0.26, 16, 0.20, -0.06, 0.05), material: MAT.limeAccent },
  ],
  "nexora-studio-pro-headphones": [
    // Headband arch
    { geo: createTorus(0.58, 0.045, 32, 14, 0, 0.15, 0, Math.PI, 0), material: MAT.obsidian },
    // Left & right aluminum yokes
    { geo: createBox(0.04, 0.28, 0.04, -0.58, 0.04, 0), material: MAT.steel },
    { geo: createBox(0.04, 0.28, 0.04, 0.58, 0.04, 0), material: MAT.steel },
    // Earcups
    { geo: createCylinder(0.24, 0.24, 0.14, 30, -0.54, -0.18, 0, 0, Math.PI / 2), material: MAT.titanium },
    { geo: createCylinder(0.24, 0.24, 0.14, 30, 0.54, -0.18, 0, 0, Math.PI / 2), material: MAT.titanium },
    // Cushions
    { geo: createCylinder(0.22, 0.22, 0.08, 30, -0.45, -0.18, 0, 0, Math.PI / 2), material: MAT.leather },
    { geo: createCylinder(0.22, 0.22, 0.08, 30, 0.45, -0.18, 0, 0, Math.PI / 2), material: MAT.leather },
  ],
  "orbit-smart-ambient-speaker": [
    { geo: createCylinder(0.42, 0.45, 0.96, 36, 0, 0, 0), material: MAT.carbon },
    { geo: createCylinder(0.45, 0.46, 0.08, 36, 0, -0.50, 0), material: MAT.titanium },
    { geo: createCylinder(0.38, 0.42, 0.04, 36, 0, 0.49, 0), material: MAT.obsidian },
    { geo: createTorus(0.28, 0.015, 32, 10, 0, 0.515, 0, Math.PI * 2, 0), material: MAT.limeAccent },
  ],
  "magpower-carbon-wireless-power-bank": [
    { geo: createBox(0.70, 1.06, 0.13, 0, 0, 0), material: MAT.carbon },
    { geo: createBox(0.72, 1.08, 0.08, 0, 0, 0), material: MAT.titanium },
    { geo: createCylinder(0.22, 0.22, 0.015, 32, 0, 0.05, 0.07, Math.PI / 2, 0), material: MAT.limeAccent },
    { geo: createCylinder(0.16, 0.16, 0.02, 32, 0, 0.05, 0.072, Math.PI / 2, 0), material: MAT.carbon },
  ],
  "aeris-sculptural-lounge-chair": [
    // Seat cushion
    { geo: createBox(0.84, 0.14, 0.78, 0, -0.05, 0.04), material: MAT.ivory },
    // Backrest
    { geo: createBox(0.82, 0.62, 0.12, 0, 0.30, -0.34), material: MAT.oak },
    // Frame rails & armrests
    { geo: createBox(0.08, 0.08, 0.80, -0.44, 0.18, -0.02), material: MAT.oak },
    { geo: createBox(0.08, 0.08, 0.80, 0.44, 0.18, -0.02), material: MAT.oak },
    // 4 tapered legs
    { geo: createCylinder(0.035, 0.024, 0.55, 16, -0.38, -0.36, 0.34), material: MAT.oak },
    { geo: createCylinder(0.035, 0.024, 0.55, 16, 0.38, -0.36, 0.34), material: MAT.oak },
    { geo: createCylinder(0.035, 0.024, 0.55, 16, -0.38, -0.36, -0.34), material: MAT.oak },
    { geo: createCylinder(0.035, 0.024, 0.55, 16, 0.38, -0.36, -0.34), material: MAT.oak },
  ],
  "apex-motorized-ergonomic-standing-desk": [
    // Walnut tabletop
    { geo: createBox(1.80, 0.06, 0.90, 0, 0.38, 0), material: MAT.walnut },
    // Steel columns
    { geo: createBox(0.10, 0.78, 0.10, -0.68, -0.03, 0), material: MAT.obsidian },
    { geo: createBox(0.10, 0.78, 0.10, 0.68, -0.03, 0), material: MAT.obsidian },
    // Feet
    { geo: createBox(0.10, 0.05, 0.76, -0.68, -0.42, 0), material: MAT.steel },
    { geo: createBox(0.10, 0.05, 0.76, 0.68, -0.42, 0), material: MAT.steel },
    // Crossbar
    { geo: createBox(1.36, 0.05, 0.06, 0, 0.28, 0), material: MAT.obsidian },
  ],
  "vanguard-titanium-chronograph": [
    // Case & Bezel
    { geo: createCylinder(0.46, 0.46, 0.14, 36, 0, 0, 0, Math.PI / 2, 0), material: MAT.titanium },
    { geo: createCylinder(0.39, 0.39, 0.15, 36, 0, 0, 0.01, Math.PI / 2, 0), material: MAT.obsidian },
    // Crown & pushers
    { geo: createCylinder(0.05, 0.05, 0.08, 16, 0.49, 0, 0, 0, Math.PI / 2), material: MAT.steel },
    { geo: createCylinder(0.03, 0.03, 0.07, 16, 0.47, 0.18, 0, 0, Math.PI / 2), material: MAT.limeAccent },
    // Strap top & bottom
    { geo: createBox(0.36, 0.54, 0.06, 0, 0.62, -0.02), material: MAT.titanium },
    { geo: createBox(0.36, 0.54, 0.06, 0, -0.62, -0.02), material: MAT.titanium },
  ],
  "kinesis-75-mechanical-keyboard": [
    // Aluminum chassis
    { geo: createBox(1.48, 0.10, 0.64, 0, 0, 0), material: MAT.titanium },
    // Keycap deck
    { geo: createBox(1.38, 0.04, 0.54, 0, 0.06, 0), material: MAT.obsidian },
    // Keycap rows
    { geo: createBox(0.08, 0.04, 0.08, -0.62, 0.09, -0.20), material: MAT.limeAccent }, // Esc key
    { geo: createBox(1.20, 0.04, 0.08, 0.06, 0.09, -0.20), material: MAT.ivory },
    { geo: createBox(1.32, 0.04, 0.08, 0, 0.09, -0.08), material: MAT.ivory },
    { geo: createBox(1.32, 0.04, 0.08, 0, 0.09, 0.04), material: MAT.ivory },
    { geo: createBox(0.68, 0.04, 0.08, -0.04, 0.09, 0.16), material: MAT.ivory }, // Spacebar
  ],
  "hinoki-vetiver-eau-de-parfum": [
    // Heavy glass bottle
    { geo: createBox(0.66, 0.86, 0.34, 0, -0.14, 0), material: MAT.amberGlass },
    // Inner liquid core
    { geo: createBox(0.56, 0.68, 0.24, 0, -0.16, 0), material: MAT.walnut },
    // Atomizer collar
    { geo: createCylinder(0.09, 0.09, 0.08, 24, 0, 0.32, 0), material: MAT.steel },
    // Hinoki wood cap
    { geo: createCylinder(0.18, 0.18, 0.28, 28, 0, 0.48, 0), material: MAT.oak },
  ],
  "aero-titanium-insulated-hydration-flask": [
    // Main cylinder
    { geo: createCylinder(0.32, 0.32, 1.15, 36, 0, -0.12, 0), material: MAT.titanium },
    // Tapered neck
    { geo: createCylinder(0.20, 0.32, 0.22, 36, 0, 0.56, 0), material: MAT.titanium },
    // Cap
    { geo: createCylinder(0.21, 0.21, 0.18, 32, 0, 0.74, 0), material: MAT.obsidian },
    // Lime accent ring
    { geo: createCylinder(0.215, 0.215, 0.03, 32, 0, 0.66, 0), material: MAT.limeAccent },
  ],
};

for (const [slug, parts] of Object.entries(models)) {
  const glb = buildGlb(parts);
  const outPath = path.join(MODELS_DIR, `${slug}.glb`);
  fs.writeFileSync(outPath, glb);
  console.log(`Generated ${slug}.glb (${glb.length} bytes)`);
}
