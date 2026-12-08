"use client";

import * as THREE from "three";

export type AtelierFinishId =
  | "brushed-titanium"
  | "forged-carbon"
  | "smoked-oak"
  | "matte-obsidian";

export interface PBRMaterialConfig {
  id: AtelierFinishId;
  name: string;
  subtitle: string;
  specBadge: string;
  color: string;
  metalness: number;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  bumpScale: number;
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

function createCanvas(size = 512): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  return [canvas, ctx];
}

function configureTexture(
  canvas: HTMLCanvasElement,
  isColor = false,
  repeat = 2
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = 8;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

// Deterministic pseudo-random helper so textures look crisp & consistent
function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function buildAtelierMaterialTextures(
  finish: AtelierFinishId
): PBRMaterialConfig {
  const size = 512;
  const rand = seededRand(
    finish === "brushed-titanium"
      ? 101
      : finish === "forged-carbon"
      ? 202
      : finish === "smoked-oak"
      ? 303
      : 404
  );

  const [colorCanvas, cCtx] = createCanvas(size);
  const [roughCanvas, rCtx] = createCanvas(size);
  const [bumpCanvas, bCtx] = createCanvas(size);

  if (finish === "brushed-titanium") {
    cCtx.fillStyle = "#B5B8B4";
    cCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = "#484848";
    rCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, size, size);

    for (let i = 0; i < 2400; i++) {
      const y = rand() * size;
      const x = rand() * size;
      const len = 60 + rand() * 220;
      const alpha = 0.04 + rand() * 0.09;
      const bright = rand() > 0.5 ? 240 : 120;
      cCtx.strokeStyle = `rgba(${bright}, ${bright + 2}, ${bright - 2}, ${alpha})`;
      cCtx.lineWidth = 0.6 + rand() * 1.1;
      cCtx.beginPath();
      cCtx.moveTo(x, y);
      cCtx.lineTo(x + len, y + (rand() - 0.5) * 1.2);
      cCtx.stroke();

      const rVal = Math.floor(40 + rand() * 75);
      rCtx.strokeStyle = `rgba(${rVal}, ${rVal}, ${rVal}, 0.22)`;
      rCtx.lineWidth = 1;
      rCtx.beginPath();
      rCtx.moveTo(x, y);
      rCtx.lineTo(x + len, y);
      rCtx.stroke();

      const bVal = Math.floor(110 + rand() * 45);
      bCtx.strokeStyle = `rgba(${bVal}, ${bVal}, ${bVal}, 0.3)`;
      bCtx.lineWidth = 1;
      bCtx.beginPath();
      bCtx.moveTo(x, y);
      bCtx.lineTo(x + len, y);
      bCtx.stroke();
    }

    return {
      id: finish,
      name: "Brushed Titanium",
      subtitle: "Aerospace Grade 5 Ti-6Al-4V with directional micro-brushing",
      specBadge: "Metalness 0.92 · Anisotropic Grain",
      color: "#C4C7C3",
      metalness: 0.92,
      roughness: 0.28,
      clearcoat: 0.15,
      clearcoatRoughness: 0.25,
      bumpScale: 0.004,
      map: configureTexture(colorCanvas, true, 2),
      roughnessMap: configureTexture(roughCanvas, false, 2),
      bumpMap: configureTexture(bumpCanvas, false, 2),
    };
  }

  if (finish === "forged-carbon") {
    cCtx.fillStyle = "#191B1A";
    cCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = "#6E6E6E";
    rCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, size, size);

    // Chopped carbon fiber flakes at random angles
    for (let i = 0; i < 1600; i++) {
      const cx = rand() * size;
      const cy = rand() * size;
      const w = 10 + rand() * 24;
      const h = 4 + rand() * 10;
      const angle = rand() * Math.PI * 2;
      const shade = Math.floor(20 + rand() * 48);

      cCtx.save();
      cCtx.translate(cx, cy);
      cCtx.rotate(angle);
      cCtx.fillStyle = `rgb(${shade}, ${shade + 2}, ${shade + 1})`;
      cCtx.fillRect(-w / 2, -h / 2, w, h);
      cCtx.restore();

      const rShade = Math.floor(45 + rand() * 115);
      rCtx.save();
      rCtx.translate(cx, cy);
      rCtx.rotate(angle);
      rCtx.fillStyle = `rgb(${rShade}, ${rShade}, ${rShade})`;
      rCtx.fillRect(-w / 2, -h / 2, w, h);
      rCtx.restore();

      const bShade = Math.floor(105 + rand() * 50);
      bCtx.save();
      bCtx.translate(cx, cy);
      bCtx.rotate(angle);
      bCtx.fillStyle = `rgb(${bShade}, ${bShade}, ${bShade})`;
      bCtx.fillRect(-w / 2, -h / 2, w, h);
      bCtx.restore();
    }

    return {
      id: finish,
      name: "Forged Carbon",
      subtitle: "High-modulus chopped carbon composite sealed in satin resin",
      specBadge: "Clearcoat 0.65 · Composite Flake",
      color: "#FFFFFF",
      metalness: 0.38,
      roughness: 0.42,
      clearcoat: 0.65,
      clearcoatRoughness: 0.18,
      bumpScale: 0.008,
      map: configureTexture(colorCanvas, true, 3),
      roughnessMap: configureTexture(roughCanvas, false, 3),
      bumpMap: configureTexture(bumpCanvas, false, 3),
    };
  }

  if (finish === "smoked-oak") {
    cCtx.fillStyle = "#5A4230";
    cCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = "#9A9A9A";
    rCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, size, size);

    // Organic wood grain fibers + growth rings
    for (let y = 0; y < size; y += 2) {
      const wave = Math.sin(y * 0.035) * 14 + Math.cos(y * 0.09) * 5;
      const dark = Math.floor(48 + Math.sin(y * 0.08 + wave * 0.1) * 18 + rand() * 14);
      cCtx.fillStyle = `rgb(${dark + 26}, ${dark + 8}, ${dark - 6})`;
      cCtx.fillRect(0, y, size, 2.2);

      const rVal = Math.floor(125 + Math.sin(y * 0.08) * 30 + rand() * 25);
      rCtx.fillStyle = `rgb(${rVal}, ${rVal}, ${rVal})`;
      rCtx.fillRect(0, y, size, 2);

      const bVal = Math.floor(115 + Math.sin(y * 0.12) * 28);
      bCtx.fillStyle = `rgb(${bVal}, ${bVal}, ${bVal})`;
      bCtx.fillRect(0, y, size, 2);
    }

    // Fine wood pores
    for (let i = 0; i < 900; i++) {
      const px = rand() * size;
      const py = rand() * size;
      const plen = 12 + rand() * 45;
      cCtx.fillStyle = "rgba(32, 20, 12, 0.35)";
      cCtx.fillRect(px, py, plen, 1.2);
      bCtx.fillStyle = "rgba(65, 65, 65, 0.55)";
      bCtx.fillRect(px, py, plen, 1.2);
    }

    return {
      id: finish,
      name: "Smoked Oak",
      subtitle: "Kiln-cured European white oak treated with matte hardwax oil",
      specBadge: "Organic Grain · Hardwax Matte",
      color: "#FFFFFF",
      metalness: 0.04,
      roughness: 0.68,
      clearcoat: 0.12,
      clearcoatRoughness: 0.48,
      bumpScale: 0.012,
      map: configureTexture(colorCanvas, true, 2),
      roughnessMap: configureTexture(roughCanvas, false, 2),
      bumpMap: configureTexture(bumpCanvas, false, 2),
    };
  }

  // matte-obsidian
  cCtx.fillStyle = "#171A18";
  cCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = "#7D7D7D";
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, size, size);

  // Micro bead-blasted ceramic texture
  for (let i = 0; i < 4500; i++) {
    const px = rand() * size;
    const py = rand() * size;
    const v = Math.floor(18 + rand() * 18);
    cCtx.fillStyle = `rgb(${v}, ${v + 2}, ${v + 1})`;
    cCtx.fillRect(px, py, 2, 2);

    const rv = Math.floor(100 + rand() * 55);
    rCtx.fillStyle = `rgb(${rv}, ${rv}, ${rv})`;
    rCtx.fillRect(px, py, 2, 2);

    const bv = Math.floor(118 + rand() * 20);
    bCtx.fillStyle = `rgb(${bv}, ${bv}, ${bv})`;
    bCtx.fillRect(px, py, 2, 2);
  }

  return {
    id: finish,
    name: "Matte Obsidian",
    subtitle: "Micro-blasted anodized ceramic with velvety light absorption",
    specBadge: "Bead-Blasted · Satin Anodized",
    color: "#FFFFFF",
    metalness: 0.25,
    roughness: 0.52,
    clearcoat: 0.08,
    clearcoatRoughness: 0.55,
    bumpScale: 0.005,
    map: configureTexture(colorCanvas, true, 3),
    roughnessMap: configureTexture(roughCanvas, false, 3),
    bumpMap: configureTexture(bumpCanvas, false, 3),
  };
}

export function createOledScreenTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512);
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, "#0A0C0B");
  grad.addColorStop(0.55, "#151A17");
  grad.addColorStop(1, "#0B0E0C");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle ambient lime aura
  const radial = ctx.createRadialGradient(256, 220, 10, 256, 220, 220);
  radial.addColorStop(0, "rgba(200, 241, 105, 0.22)");
  radial.addColorStop(0.6, "rgba(200, 241, 105, 0.05)");
  radial.addColorStop(1, "rgba(200, 241, 105, 0)");
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, 512, 512);

  // Minimalist ZenOS time + status
  ctx.fillStyle = "#F8F8F4";
  ctx.font = "700 84px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("10:24", 256, 195);

  ctx.fillStyle = "#C8F169";
  ctx.font = "600 18px sans-serif";
  ctx.fillText("NEXORA ZENOS · TITANIUM", 256, 232);

  // Subtle acoustic waveform
  ctx.strokeStyle = "rgba(200, 241, 105, 0.55)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 96; x <= 416; x += 4) {
    const t = (x - 96) / 320;
    const amp = Math.sin(t * Math.PI) * 28;
    const y = 330 + Math.sin(t * 22) * amp;
    if (x === 96) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createAcousticMeshTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256);
  ctx.fillStyle = "#222523";
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 6) {
    for (let x = 0; x < 256; x += 6) {
      ctx.fillStyle = (x + y) % 12 === 0 ? "#141615" : "#2D312E";
      ctx.beginPath();
      ctx.arc(x + 3, y + 3, 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = configureTexture(canvas, true, 6);
  return tex;
}
