import * as THREE from 'three';
import { validatePortraitUrl } from './securityGuard';
















function hash2D(ix, iy, periodX, periodY) {
  const x = ((ix % periodX) + periodX) % periodX;
  const y = ((iy % periodY) + periodY) % periodY;
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function tileableNoise(u, v, freqX, freqY) {
  const x = u * freqX;
  const y = v * freqY;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2D(ix, iy, freqX, freqY);
  const b = hash2D(ix + 1, iy, freqX, freqY);
  const c = hash2D(ix, iy + 1, freqX, freqY);
  const d = hash2D(ix + 1, iy + 1, freqX, freqY);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbmTileable(u, v, baseX, baseY, octaves = 4) {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let fx = baseX;
  let fy = baseY;
  for (let i = 0; i < octaves; i++) {
    sum += tileableNoise(u, v, fx, fy) * amp;
    norm += amp;
    amp *= 0.5;
    fx *= 2;
    fy *= 2;
  }
  return sum / norm;
}

function heightToNormalDataTexture(
  height,
  size,
  strength,
  wrap = true,
) {
  const data = new Uint8Array(size * size * 4);
  const sample = (x, y) => {
    const sx = wrap ? ((x % size) + size) % size : Math.max(0, Math.min(size - 1, x));
    const sy = wrap ? ((y % size) + size) % size : Math.max(0, Math.min(size - 1, y));
    return height[sy * size + sx];
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const tl = sample(x - 1, y - 1);
      const l = sample(x - 1, y);
      const bl = sample(x - 1, y + 1);
      const t = sample(x, y - 1);
      const b = sample(x, y + 1);
      const tr = sample(x + 1, y - 1);
      const r = sample(x + 1, y);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const nx = -dx;
      const ny = -dy;
      const nz = 1.0;
      const invLen = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz);

      const idx = (y * size + x) * 4;
      data[idx] = Math.round((nx * invLen * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round((ny * invLen * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round((nz * invLen * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = wrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = wrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates deeply furrowed English Oak bark (Albedo sRGB, Normal, Roughness).
 */
function buildOakBarkTextures(maxAnisotropy) {
  const size = 512; // Fast high-res procedural generation with crisp normal & roughness maps
  const height = new Float32Array(size * size);
  const roughData = new Uint8Array(size * size * 4);

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;

      // Warp horizontal coordinate slightly for gnarled bark fissures
      const warp = (fbmTileable(u, v, 4, 4, 3) - 0.5) * 0.085;
      const wu = (u + warp + 1) % 1;

      const furrowPrimary = Math.abs(fbmTileable(wu, v, 14, 4, 4) * 2 - 1);
      const ridge = Math.pow(1 - furrowPrimary, 1.45);
      const plateCracks = fbmTileable(wu, v, 28, 12, 3);
      const microGrain = fbmTileable(u, v, 48, 24, 2);
      const lichenPatch = fbmTileable(u + 0.31, v + 0.17, 6, 6, 3);

      const h = Math.max(0, Math.min(1, ridge * 0.68 + plateCracks * 0.22 + microGrain * 0.1));
      height[y * size + x] = h;

      // Rich English Oak bark palette: deep charcoal-umber crevices, weathered ash-brown ridges
      let r = 46 + h * 76 + microGrain * 18;
      let g = 37 + h * 61 + microGrain * 14;
      let b = 29 + h * 46 + microGrain * 10;

      // Subtle sage-lichen flecks on high bark plates
      if (lichenPatch > 0.66 && h > 0.52) {
        const lMix = Math.min(0.45, (lichenPatch - 0.66) * 2.2);
        r = r * (1 - lMix) + 108 * lMix;
        g = g * (1 - lMix) + 116 * lMix;
        b = b * (1 - lMix) + 84 * lMix;
      }

      const pIdx = (y * size + x) * 4;
      img.data[pIdx] = Math.min(255, Math.max(0, Math.round(r)));
      img.data[pIdx + 1] = Math.min(255, Math.max(0, Math.round(g)));
      img.data[pIdx + 2] = Math.min(255, Math.max(0, Math.round(b)));
      img.data[pIdx + 3] = 255;

      // Roughness: fissures 0.96, ridges 0.76
      const roughVal = Math.round((0.96 - h * 0.2) * 255);
      roughData[pIdx] = roughVal;
      roughData[pIdx + 1] = roughVal;
      roughData[pIdx + 2] = roughVal;
      roughData[pIdx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);

  const barkAlbedo = new THREE.CanvasTexture(canvas);
  barkAlbedo.colorSpace = THREE.SRGBColorSpace;
  barkAlbedo.wrapS = THREE.RepeatWrapping;
  barkAlbedo.wrapT = THREE.RepeatWrapping;
  barkAlbedo.anisotropy = maxAnisotropy;

  const barkNormal = heightToNormalDataTexture(height, size, 3.2, true);
  barkNormal.anisotropy = maxAnisotropy;

  const barkRoughness = new THREE.DataTexture(roughData, size, size, THREE.RGBAFormat);
  barkRoughness.wrapS = THREE.RepeatWrapping;
  barkRoughness.wrapT = THREE.RepeatWrapping;
  barkRoughness.generateMipmaps = true;
  barkRoughness.minFilter = THREE.LinearMipmapLinearFilter;
  barkRoughness.magFilter = THREE.LinearFilter;
  barkRoughness.needsUpdate = true;

  return { barkAlbedo, barkNormal, barkRoughness };
}

/**
 * Draws a botanically accurate lobed English Oak leaf (Quercus robur) onto a 2D canvas.
 */
function drawOakLeaf(
  ctx,
  heightCtx,
  cx,
  cy,
  angle,
  length,
  width,
  hueShift,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);

  heightCtx.save();
  heightCtx.translate(cx, cy);
  heightCtx.rotate(angle);

  const defineLeafPath = (c) => {
    c.beginPath();
    c.moveTo(0, 0); // Petiole base
    // Right side: 4 classic rounded oak lobes
    c.bezierCurveTo(width * 0.22, -length * 0.14, width * 0.34, -length * 0.2, width * 0.28, -length * 0.28);
    c.bezierCurveTo(width * 0.16, -length * 0.32, width * 0.48, -length * 0.4, width * 0.44, -length * 0.5);
    c.bezierCurveTo(width * 0.22, -length * 0.54, width * 0.52, -length * 0.64, width * 0.41, -length * 0.74);
    c.bezierCurveTo(width * 0.22, -length * 0.78, width * 0.32, -length * 0.88, width * 0.16, -length * 0.94);
    // Rounded terminal apex
    c.quadraticCurveTo(0, -length * 1.03, -width * 0.16, -length * 0.94);
    // Left side mirrored
    c.bezierCurveTo(-width * 0.32, -length * 0.88, -width * 0.22, -length * 0.78, -width * 0.41, -length * 0.74);
    c.bezierCurveTo(-width * 0.52, -length * 0.64, -width * 0.22, -length * 0.54, -width * 0.44, -length * 0.5);
    c.bezierCurveTo(-width * 0.48, -length * 0.4, -width * 0.16, -length * 0.32, -width * 0.28, -length * 0.28);
    c.bezierCurveTo(-width * 0.34, -length * 0.2, -width * 0.22, -length * 0.14, 0, 0);
    c.closePath();
  };

  // Rich chlorophyll gradient
  const grad = ctx.createLinearGradient(0, 0, 0, -length);
  const gBase = Math.round(92 + hueShift * 26);
  const gTip = Math.round(136 + hueShift * 28);
  grad.addColorStop(0, `rgb(${Math.round(52 + hueShift * 14)}, ${gBase}, 36)`);
  grad.addColorStop(0.55, `rgb(${Math.round(74 + hueShift * 18)}, ${gTip}, 42)`);
  grad.addColorStop(1, `rgb(${Math.round(108 + hueShift * 22)}, ${Math.min(200, gTip + 24)}, 52)`);

  defineLeafPath(ctx);
  ctx.fillStyle = grad;
  ctx.fill();

  // Subtle leaf margin highlight
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = 'rgba(170, 198, 86, 0.38)';
  ctx.stroke();

  // Central midrib & lateral veins into lobes
  ctx.strokeStyle = 'rgba(168, 192, 92, 0.62)';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.lineTo(0, -length * 0.92);
  ctx.stroke();

  const veinPairs = [
    [0.24, 0.23],
    [0.44, 0.38],
    [0.64, 0.35],
    [0.82, 0.22],
  ];
  ctx.lineWidth = 1.8;
  for (const [yFrac, xFrac] of veinPairs) {
    ctx.beginPath();
    ctx.moveTo(0, -length * (yFrac - 0.06));
    ctx.quadraticCurveTo(width * xFrac * 0.5, -length * yFrac, width * xFrac, -length * (yFrac + 0.03));
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -length * (yFrac - 0.06));
    ctx.quadraticCurveTo(-width * xFrac * 0.5, -length * yFrac, -width * xFrac, -length * (yFrac + 0.03));
    ctx.stroke();
  }

  // Height map for leaf blade curvature & raised veins
  defineLeafPath(heightCtx);
  const hGrad = heightCtx.createRadialGradient(0, -length * 0.5, 4, 0, -length * 0.5, length * 0.65);
  hGrad.addColorStop(0, 'rgb(195,195,195)');
  hGrad.addColorStop(1, 'rgb(125,125,125)');
  heightCtx.fillStyle = hGrad;
  heightCtx.fill();

  heightCtx.strokeStyle = 'rgb(245,245,245)';
  heightCtx.lineWidth = 3.5;
  heightCtx.beginPath();
  heightCtx.moveTo(0, 6);
  heightCtx.lineTo(0, -length * 0.9);
  heightCtx.stroke();

  ctx.restore();
  heightCtx.restore();
}

function drawAcorn(ctx, cx, cy, angle, scale) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  // Acorn body
  const nutGrad = ctx.createRadialGradient(-6, 12, 2, 0, 18, 28);
  nutGrad.addColorStop(0, '#c89b54');
  nutGrad.addColorStop(0.6, '#8b5e2b');
  nutGrad.addColorStop(1, '#583816');
  ctx.fillStyle = nutGrad;
  ctx.beginPath();
  ctx.ellipse(0, 18, 13, 19, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cross-hatched cupule cap
  ctx.fillStyle = '#5c4228';
  ctx.beginPath();
  ctx.ellipse(0, 4, 15.5, 10, 0, Math.PI, Math.PI * 2);
  ctx.lineTo(15, 7);
  ctx.quadraticCurveTo(0, 12, -15, 7);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#3b2816';
  ctx.lineWidth = 1.2;
  for (let i = -12; i <= 12; i += 6) {
    ctx.beginPath();
    ctx.moveTo(i, -3);
    ctx.lineTo(i + 4, 7);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Generates a crisp Oak Leaf & Acorn spray atlas (Albedo RGBA, Normal, Roughness).
 */
function buildOakLeafTextures(maxAnisotropy) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, size, size);

  const heightCanvas = document.createElement('canvas');
  heightCanvas.width = size;
  heightCanvas.height = size;
  const hCtx = heightCanvas.getContext('2d');
  hCtx.fillStyle = 'rgb(128,128,128)';
  hCtx.fillRect(0, 0, size, size);

  // Woody central twig stem at bottom center
  ctx.strokeStyle = '#5b432c';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(size * 0.5, size * 0.96);
  ctx.quadraticCurveTo(size * 0.49, size * 0.74, size * 0.5, size * 0.56);
  ctx.stroke();

  // Draw 6 overlapping lobed oak leaves forming a lush spray
  drawOakLeaf(ctx, hCtx, size * 0.48, size * 0.72, -1.12, 195, 118, 0.15);
  drawOakLeaf(ctx, hCtx, size * 0.52, size * 0.72, 1.08, 195, 118, -0.1);
  drawOakLeaf(ctx, hCtx, size * 0.46, size * 0.6, -0.64, 225, 134, 0.35);
  drawOakLeaf(ctx, hCtx, size * 0.54, size * 0.6, 0.62, 225, 134, 0.05);
  drawOakLeaf(ctx, hCtx, size * 0.49, size * 0.52, -0.14, 238, 140, 0.5);
  drawOakLeaf(ctx, hCtx, size * 0.52, size * 0.54, 0.22, 212, 126, 0.28);

  // Nestled pair of oak acorns
  drawAcorn(ctx, size * 0.44, size * 0.76, -0.45, 0.95);
  drawAcorn(ctx, size * 0.57, size * 0.78, 0.52, 0.88);

  const leafAlbedo = new THREE.CanvasTexture(canvas);
  leafAlbedo.colorSpace = THREE.SRGBColorSpace;
  leafAlbedo.anisotropy = maxAnisotropy;

  // Build normal & roughness maps from heightCanvas
  const hImg = hCtx.getImageData(0, 0, size, size).data;
  const hArr = new Float32Array(size * size);
  const roughData = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const val = hImg[i * 4] / 255;
    hArr[i] = val;
    const rVal = Math.round((0.55 - (val - 0.5) * 0.35) * 255);
    roughData[i * 4] = rVal;
    roughData[i * 4 + 1] = rVal;
    roughData[i * 4 + 2] = rVal;
    roughData[i * 4 + 3] = 255;
  }

  const leafNormal = heightToNormalDataTexture(hArr, size, 1.8, false);
  leafNormal.anisotropy = maxAnisotropy;

  const leafRoughness = new THREE.DataTexture(roughData, size, size, THREE.RGBAFormat);
  leafRoughness.generateMipmaps = true;
  leafRoughness.minFilter = THREE.LinearMipmapLinearFilter;
  leafRoughness.magFilter = THREE.LinearFilter;
  leafRoughness.needsUpdate = true;

  return { leafAlbedo, leafNormal, leafRoughness };
}

/**
 * Generates mossy soil, grass tufts, and woodland floor PBR textures.
 */
function buildGroundTextures(maxAnisotropy) {
  const size = 512;
  const height = new Float32Array(size * size);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const macro = fbmTileable(u, v, 6, 6, 4);
      const blades = fbmTileable(u, v, 28, 28, 3);
      const moss = fbmTileable(u + 0.4, v + 0.2, 8, 8, 3);
      const h = macro * 0.55 + blades * 0.45;
      height[y * size + x] = h;

      // Blend rich meadow turf & deep forest moss
      const mossFactor = Math.max(0, Math.min(1, (moss - 0.35) * 2.1));
      const r = 46 + macro * 28 + blades * 16 - mossFactor * 8;
      const g = 74 + macro * 36 + blades * 22 + mossFactor * 14;
      const b = 34 + macro * 18 + blades * 10 - mossFactor * 6;

      const idx = (y * size + x) * 4;
      img.data[idx] = Math.min(255, Math.max(0, Math.round(r)));
      img.data[idx + 1] = Math.min(255, Math.max(0, Math.round(g)));
      img.data[idx + 2] = Math.min(255, Math.max(0, Math.round(b)));
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const groundAlbedo = new THREE.CanvasTexture(canvas);
  groundAlbedo.colorSpace = THREE.SRGBColorSpace;
  groundAlbedo.wrapS = THREE.RepeatWrapping;
  groundAlbedo.wrapT = THREE.RepeatWrapping;
  groundAlbedo.repeat.set(16, 16);
  groundAlbedo.anisotropy = maxAnisotropy;

  const groundNormal = heightToNormalDataTexture(height, size, 1.4, true);
  groundNormal.repeat.set(16, 16);

  return { groundAlbedo, groundNormal };
}

function buildContactShadowTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(10, 14, 8, 0.72)');
  grad.addColorStop(0.42, 'rgba(14, 18, 10, 0.42)');
  grad.addColorStop(0.78, 'rgba(14, 18, 10, 0.12)');
  grad.addColorStop(1, 'rgba(14, 18, 10, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildPollenSpriteTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 1, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 240, 185, 1)');
  grad.addColorStop(0.35, 'rgba(245, 205, 115, 0.6)');
  grad.addColorStop(1, 'rgba(245, 205, 115, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createOakTextureBundle(maxAnisotropy) {
  const { barkAlbedo, barkNormal, barkRoughness } = buildOakBarkTextures(maxAnisotropy);
  const { leafAlbedo, leafNormal, leafRoughness } = buildOakLeafTextures(maxAnisotropy);
  const { groundAlbedo, groundNormal } = buildGroundTextures(maxAnisotropy);
  const contactShadow = buildContactShadowTexture();
  const pollenSprite = buildPollenSpriteTexture();

  return {
    barkAlbedo,
    barkNormal,
    barkRoughness,
    leafAlbedo,
    leafNormal,
    leafRoughness,
    groundAlbedo,
    groundNormal,
    contactShadow,
    pollenSprite,
    dispose: () => {
      barkAlbedo.dispose();
      barkNormal.dispose();
      barkRoughness.dispose();
      leafAlbedo.dispose();
      leafNormal.dispose();
      leafRoughness.dispose();
      groundAlbedo.dispose();
      groundNormal.dispose();
      contactShadow.dispose();
      pollenSprite.dispose();
    },
  };
}

const MONOGRAM_PALETTES = [
  ['#2e3c2f', '#52654c', '#e6d7b8'],
  ['#3c2f27', '#6c523e', '#eedcc0'],
  ['#28343d', '#495d69', '#e5dec9'],
  ['#3c2d34', '#694d58', '#f0decb'],
  ['#333a28', '#5e6645', '#eae1c3'],
];

function drawHeirloomMonogram(
  ctx,
  size,
  member,
) {
  let hash = 0;
  for (let i = 0; i < member.id.length; i++) {
    hash = (hash * 31 + member.id.charCodeAt(i)) | 0;
  }
  const palette = MONOGRAM_PALETTES[Math.abs(hash) % MONOGRAM_PALETTES.length];

  const bg = ctx.createRadialGradient(size * 0.42, size * 0.35, 8, size * 0.5, size * 0.5, size * 0.55);
  bg.addColorStop(0, palette[1]);
  bg.addColorStop(1, palette[0]);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Delicate laurel / parchment inner ring
  ctx.strokeStyle = 'rgba(229, 200, 134, 0.42)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size * 0.42, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(229, 200, 134, 0.2)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size * 0.37, 0, Math.PI * 2);
  ctx.stroke();

  // Initials
  const words = member.name.trim().split(/\s+/).filter(Boolean);
  const initials =
    words.length >= 2
      ? (words[0][0] + words[words.length - 1][0]).toUpperCase()
      : member.name.slice(0, 2).toUpperCase();

  ctx.fillStyle = palette[2];
  ctx.font = `600 ${Math.round(size * 0.34)}px "Fraunces", Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(initials, size / 2, size * 0.49);

  // Subtle generation roman numeral below initials
  const romans = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  const genLabel = `GEN ${romans[member.generation] ?? member.generation + 1}`;
  ctx.fillStyle = 'rgba(229, 200, 134, 0.78)';
  ctx.font = `500 ${Math.round(size * 0.085)}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText(genLabel, size / 2, size * 0.75);
}

/**
 * Generates a circular-cropped portrait texture (256x256) with async photoUrl support
 * and graceful fallback to an heirloom painted monogram crest.
 */
export function createMemberPortraitTexture(
  member,
  maxAnisotropy,
  onAsyncUpdate,
) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  drawHeirloomMonogram(ctx, size, member);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;

  if (member.photoUrl && member.photoUrl.trim().length > 0) {
    let safeUrl = '';
    try {
      safeUrl = validatePortraitUrl(member.photoUrl);
    } catch {
      safeUrl = '';
    }
    if (safeUrl) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        ctx.save();
        ctx.clearRect(0, 0, size, size);
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
        ctx.clip();

        const scale = Math.max(size / img.width, size / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.drawImage(img, (size - dw) / 2, (size - dh) / 2, dw, dh);

        const vig = ctx.createRadialGradient(size / 2, size / 2, size * 0.28, size / 2, size / 2, size * 0.5);
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(1, 'rgba(28, 19, 10, 0.42)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, size, size);
        ctx.restore();

        texture.needsUpdate = true;
        onAsyncUpdate?.();
      };
      img.src = safeUrl;
    }
  }

  return texture;
}

/**
 * Generates a high-DPI parchment/brass nameplate texture for hanging beneath each medallion.
 */
export function createMemberNameplateTexture(
  member,
  maxAnisotropy,
  isSelected = false,
) {
  const w = 512;
  const h = 152;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Rich parchment / dark walnut backing depending on highlight
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  if (isSelected) {
    bg.addColorStop(0, '#3a2b16');
    bg.addColorStop(1, '#22170b');
  } else {
    bg.addColorStop(0, '#221d17');
    bg.addColorStop(1, '#16120e');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Brass double border
  ctx.strokeStyle = isSelected ? '#f4c55b' : '#b7924e';
  ctx.lineWidth = isSelected ? 6 : 4;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  ctx.strokeStyle = isSelected ? 'rgba(244, 197, 91, 0.45)' : 'rgba(183, 146, 78, 0.32)';
  ctx.lineWidth = 2;
  ctx.strokeRect(16, 16, w - 32, h - 32);

  // Name
  ctx.fillStyle = isSelected ? '#fff5dc' : '#f3ead7';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  let fontSize = 38;
  ctx.font = `600 ${fontSize}px "Fraunces", Georgia, serif`;
  while (ctx.measureText(member.name).width > w - 64 && fontSize > 24) {
    fontSize -= 2;
    ctx.font = `600 ${fontSize}px "Fraunces", Georgia, serif`;
  }
  ctx.fillText(member.name, w / 2, h * 0.41);

  // Years & optional role
  const sub = member.years || (member.role ?? '');
  if (sub) {
    ctx.fillStyle = isSelected ? '#f4c55b' : '#c7b592';
    ctx.font = `500 24px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(sub, w / 2, h * 0.72);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}
