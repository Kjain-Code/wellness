import * as THREE from "three";

/*
 * Procedural textures for the realistic sea turtle.
 * Everything is generated once on the client and cached at module level,
 * so every turtle on the page (hero, distant turtles, breathing exercise) shares them.
 */

// ---------- small numeric helpers ----------

function hash(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Smooth value noise in [0, 1]. */
function noise(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi);
  const b = hash(xi + 1, yi);
  const c = hash(xi, yi + 1);
  const d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm(x: number, y: number) {
  return noise(x, y) * 0.5 + noise(x * 2.03, y * 2.03) * 0.3 + noise(x * 4.1, y * 4.1) * 0.2;
}

const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

// ---------- carapace scute layout (shared by geometry and texture) ----------

/** Inner scutes in "disk" coordinates: a = side (−1…1), b = tail (−1) → head (+1). */
const INNER: [number, number][] = [
  // vertebrals (midline)
  [0, 0.64],
  [0, 0.31],
  [0, -0.02],
  [0, -0.34],
  [0, -0.66],
  // costals
  [0.5, 0.44], [-0.5, 0.44],
  [0.58, 0.12], [-0.58, 0.12],
  [0.55, -0.21], [-0.55, -0.21],
  [0.42, -0.52], [-0.42, -0.52],
];
/** Marginal scutes form a ring beyond this radius. */
export const RING = 0.85;
const MARGINALS = 26;

export type ScuteSample = { id: number; border: number; ca: number; cb: number };

/** Which scute a point of the carapace belongs to, and how far it is from the nearest seam. */
export function scuteAt(a: number, b: number): ScuteSample {
  const r = Math.hypot(a, b);
  if (r > RING) {
    const seg = (Math.PI * 2) / MARGINALS;
    const th = Math.atan2(a, b);
    const k = Math.round(th / seg);
    const local = th - k * seg;
    const border = Math.min(r - RING, (seg / 2 - Math.abs(local)) * r);
    const ang = k * seg;
    return { id: 100 + ((k + MARGINALS) % MARGINALS), border, ca: Math.sin(ang) * 1.02, cb: Math.cos(ang) * 1.02 };
  }
  let d1 = 1e9;
  let d2 = 1e9;
  let id = 0;
  for (let i = 0; i < INNER.length; i++) {
    const [sa, sb] = INNER[i];
    // vertebrals are broader than costals — stretch the metric sideways for them
    const wa = sa === 0 ? 0.82 : 1;
    const d = Math.hypot((a - sa) * wa, b - sb);
    if (d < d1) {
      d2 = d1;
      d1 = d;
      id = i;
    } else if (d < d2) d2 = d;
  }
  const [ca, cb] = INNER[id];
  return { id, border: Math.min((d2 - d1) * 0.5, RING - r), ca, cb: cb - 0.1 };
}

// ---------- texture helpers ----------

function makeCanvas(size: number) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  return { c, ctx, img: ctx.createImageData(size, size) };
}

function canvasTexture(c: HTMLCanvasElement, color: boolean) {
  const t = new THREE.CanvasTexture(c);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.needsUpdate = true;
  return t;
}

/** Height field → tangent-space normal map (wraps around the edges). */
function normalFromHeight(h: Float32Array, size: number, strength: number) {
  const { c, ctx, img } = makeCanvas(size);
  const at = (x: number, y: number) => h[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
      const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
      const inv = 1 / Math.hypot(dx, dy, 1);
      const i = (y * size + x) * 4;
      img.data[i] = (-dx * inv * 0.5 + 0.5) * 255;
      img.data[i + 1] = (dy * inv * 0.5 + 0.5) * 255;
      img.data[i + 2] = (inv * 0.5 + 0.5) * 255;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvasTexture(c, false);
}

/** Distance from (x, y) to a six-petal booti motif centred at the origin — 0 inside a petal. */
function booti(x: number, y: number, r: number) {
  const ang = Math.atan2(y, x);
  const d = Math.hypot(x, y) / r;
  const petal = Math.abs(Math.cos(ang * 3));
  const edge = 0.25 + petal * 0.75;
  return d < 0.22 ? 1 : d < edge ? smooth(edge, edge - 0.12, d) * smooth(0.2, 0.35, d) : 0;
}

// ---------- carapace ----------

type Maps = { map: THREE.Texture; normalMap: THREE.Texture; roughnessMap?: THREE.Texture };
let shellCache: Maps | null = null;

/**
 * Tortoiseshell carapace in disk UV space (u = a*0.5+0.5, v = b*0.5+0.5):
 * radiating amber streaks on dark olive-brown, growth rings, pale seams
 * and a faint block-print booti embossed on the vertebral scutes.
 */
export function carapaceMaps(): Maps {
  if (shellCache) return shellCache;
  const size = 640;
  const { c, ctx, img } = makeCanvas(size);
  const height = new Float32Array(size * size);
  const rough = makeCanvas(size);

  for (let py = 0; py < size; py++) {
    const b = (py / (size - 1)) * 2 - 1;
    for (let px = 0; px < size; px++) {
      const a = (px / (size - 1)) * 2 - 1;
      const r = Math.hypot(a, b);
      const s = scuteAt(Math.min(Math.max(a, -1.2), 1.2), Math.min(Math.max(b, -1.2), 1.2));
      const la = a - s.ca;
      const lb = b - s.cb;
      const dist = Math.hypot(la, lb);
      const ang = Math.atan2(la, lb);
      const seed = s.id * 7.31;

      // radiating streaks + mottling
      const streak = fbm(ang * 2.6 + seed, dist * 2.2 + seed);
      const mottle = fbm(a * 9 + seed, b * 9);
      const rings = 0.5 + 0.5 * Math.sin(dist * 95 + fbm(a * 6, b * 6) * 6);
      const tone = 0.85 + hash(s.id, 3.7) * 0.3;

      // palette: deep olive-brown → olive → amber, nudged toward the brand sage
      let R = 44, G = 38, B = 24;
      const am = smooth(0.42, 0.78, streak);
      R += (150 - R) * am; G += (98 - G) * am; B += (40 - B) * am;
      const ol = smooth(0.35, 0.8, mottle) * 0.45;
      R += (86 - R) * ol; G += (96 - G) * ol; B += (62 - B) * ol;
      const ring = (rings - 0.5) * 10;
      R = (R + ring) * tone; G = (G + ring) * tone; B = (B + ring * 0.6) * tone;

      // darker toward the seams, then a thin pale seam line
      const edge = smooth(0, 0.07, s.border);
      R *= 0.62 + 0.38 * edge; G *= 0.62 + 0.38 * edge; B *= 0.62 + 0.38 * edge;
      const seam = 1 - smooth(0.004, 0.013, s.border);
      R += (196 - R) * seam * 0.55; G += (180 - G) * seam * 0.55; B += (140 - B) * seam * 0.55;

      // faint terracotta booti on the vertebral scutes (brand nod)
      let motif = 0;
      if (s.id < 5) {
        motif = booti(a - INNER[s.id][0], b - INNER[s.id][1] + 0.01, 0.1);
        R += (178 - R) * motif * 0.22; G += (96 - G) * motif * 0.22; B += (62 - B) * motif * 0.22;
      }

      if (r > 1.02) { R = 40; G = 34; B = 24; }

      const i = (py * size + px) * 4;
      img.data[i] = Math.min(255, Math.max(0, R));
      img.data[i + 1] = Math.min(255, Math.max(0, G));
      img.data[i + 2] = Math.min(255, Math.max(0, B));
      img.data[i + 3] = 255;

      height[py * size + px] = smooth(0, 0.035, s.border) * 1.0 + rings * 0.05 + noise(a * 60, b * 60) * 0.05 + motif * 0.06;
      const ro = 110 + (1 - edge) * 60 + noise(a * 30, b * 30) * 40;
      rough.img.data[i] = rough.img.data[i + 1] = rough.img.data[i + 2] = ro;
      rough.img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  rough.ctx.putImageData(rough.img, 0, 0);
  shellCache = { map: canvasTexture(c, true), normalMap: normalFromHeight(height, size, 6), roughnessMap: canvasTexture(rough.c, false) };
  return shellCache;
}

// ---------- scaly skin ----------

let skinCache: Maps | null = null;

/**
 * Tileable polygonal scales: dark olive-brown plates with pale cream borders —
 * the pattern on a green turtle's head and flippers.
 */
export function scaleMaps(): Maps {
  if (skinCache) return skinCache;
  const size = 512;
  const cells = 9;
  const { c, ctx, img } = makeCanvas(size);
  const height = new Float32Array(size * size);
  const pts: [number, number][] = [];
  for (let j = 0; j < cells; j++) for (let i = 0; i < cells; i++) pts.push([i + 0.15 + hash(i, j) * 0.7, j + 0.15 + hash(j + 9, i + 3) * 0.7]);

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const x = (px / size) * cells;
      const y = (py / size) * cells;
      const cx = Math.floor(x);
      const cy = Math.floor(y);
      let d1 = 1e9;
      let d2 = 1e9;
      let id = 0;
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          const gx = cx + ox;
          const gy = cy + oy;
          const wx = ((gx % cells) + cells) % cells;
          const wy = ((gy % cells) + cells) % cells;
          const p = pts[wy * cells + wx];
          const d = Math.hypot(x - (p[0] + gx - wx), y - (p[1] + gy - wy));
          if (d < d1) {
            d2 = d1;
            d1 = d;
            id = wy * cells + wx;
          } else if (d < d2) d2 = d;
        }
      }
      const border = (d2 - d1) * 0.5;
      const inner = smooth(0.02, 0.08, border);
      const tone = 0.75 + hash(id, 1.3) * 0.5;
      const n = fbm(x * 3, y * 3);
      // plate colour
      let R = (62 + n * 38) * tone;
      let G = (50 + n * 30) * tone;
      let B = (30 + n * 16) * tone;
      // cream borders
      R += (172 - R) * (1 - inner);
      G += (152 - G) * (1 - inner);
      B += (108 - B) * (1 - inner);
      const i = (py * size + px) * 4;
      img.data[i] = R;
      img.data[i + 1] = G;
      img.data[i + 2] = B;
      img.data[i + 3] = 255;
      height[py * size + px] = Math.sqrt(inner) + n * 0.15;
    }
  }
  ctx.putImageData(img, 0, 0);
  skinCache = { map: canvasTexture(c, true), normalMap: normalFromHeight(height, size, 4) };
  return skinCache;
}

/** Same scale maps with their own tiling (textures share the image, so this is cheap). */
export function tiled(m: Maps, rx: number, ry: number): Maps {
  const t = (tex: THREE.Texture | undefined) => {
    if (!tex) return undefined;
    const k = tex.clone();
    k.repeat.set(rx, ry);
    k.needsUpdate = true;
    return k;
  };
  const out: Maps = { map: t(m.map)!, normalMap: t(m.normalMap)! };
  if (m.roughnessMap) out.roughnessMap = t(m.roughnessMap);
  return out;
}

// =====================================================================
// Stylised ("animated film") look — soft sage-green character turtle
// =====================================================================

/** Raised patches on top of the head, defined on the unit-sphere direction. 0 = seam, 1 = patch centre. */
export function headPatchAt(x: number, y: number, z: number) {
  if (y < 0.2) return 0;
  // project onto the top of the head and build a small Voronoi there
  const px = (x / (1 + y)) * 5.2;
  const pz = (z / (1 + y)) * 5.2;
  const cx = Math.floor(px);
  const cz = Math.floor(pz);
  let best = 0;
  for (let oz = -1; oz <= 1; oz++) {
    for (let ox = -1; ox <= 1; ox++) {
      const gx = cx + ox;
      const gz = cz + oz;
      const sx = gx + 0.2 + hash(gx, gz) * 0.6;
      const sz = gz + 0.2 + hash(gz + 7, gx + 3) * 0.6;
      const rad = 0.18 + hash(gx + 11, gz - 5) * 0.16;
      const d = Math.hypot(px - sx, pz - sz);
      best = Math.max(best, smooth(rad, rad * 0.55, d));
    }
  }
  return best * smooth(0.25, 0.5, y);
}

/** Direction on the unit sphere for SphereGeometry uv (u around, v from the top). */
function sphereDir(u: number, v: number): [number, number, number] {
  const phi = u * Math.PI * 2;
  const th = v * Math.PI;
  return [-Math.cos(phi) * Math.sin(th), Math.cos(th), Math.sin(phi) * Math.sin(th)];
}

let headCache: Maps | null = null;

/**
 * Painted face for the stylised head: sage green fading to a cream chin, darker
 * raised patches on the crown, rosy cheeks, two nostrils and a gentle smile.
 * Face points to +Z (u = 0.25 on SphereGeometry).
 */
export function cuteHeadMaps(): Maps {
  if (headCache) return headCache;
  const W = 1024;
  const Hh = 512;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = Hh;
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(W, Hh);
  const height = new Float32Array(W * Hh);
  const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);
  const green = [182, 196, 112];
  const deep = [118, 150, 74];
  const cream = [232, 224, 162];
  const blush = [232, 150, 130];
  const line = [70, 78, 40];

  for (let py = 0; py < Hh; py++) {
    // canvas row 0 is the top of the texture → uv.y = 1 → v = 0 (top of the head)
    const v = py / (Hh - 1);
    for (let px = 0; px < W; px++) {
      const u = px / (W - 1);
      const [x, y, z] = sphereDir(u, v);
      // base: green crown → cream chin and throat
      let col = mix(cream, green, smooth(-0.55, 0.05, y));
      col = mix(col, [166, 184, 98], smooth(0.35, 0.9, y) * 0.4);
      // soft mottling
      const m = fbm(x * 4 + 3, y * 4 + z * 4);
      col = col.map((ch) => ch * (0.94 + m * 0.12));
      // crown patches: darker seams, lighter centres
      const patch = headPatchAt(x, y, z);
      col = mix(col, deep, patch * 0.75); // darker green spots on the crown
      let h = patch * 0.6;
      if (z > 0) {
        // cheeks
        for (const s of [-1, 1]) {
          const d = Math.hypot(x - s * 0.5, y + 0.2);
          col = mix(col, blush, (1 - smooth(0.05, 0.2, d)) * 0.42 * smooth(0.2, 0.5, z));
        }
        // smile — a gentle curve under the snout
        const sx = x;
        if (Math.abs(sx) < 0.27 && z > 0.6) {
          const curveY = -0.33 + 1.25 * sx * sx;
          const d = Math.abs(y - curveY);
          const w = 0.014 * (1 - Math.pow(Math.abs(sx) / 0.27, 3) * 0.6);
          const k = 1 - smooth(w * 0.6, w, d);
          col = mix(col, line, k * 0.9);
          h -= k * 0.4;
        }
        // nostrils
        for (const s of [-1, 1]) {
          const d = Math.hypot(x - s * 0.075, y - 0.02);
          const k = 1 - smooth(0.012, 0.022, d);
          col = mix(col, line, k * smooth(0.7, 0.9, z));
          h -= k * 0.5;
        }
      }
      const i = (py * W + px) * 4;
      img.data[i] = col[0];
      img.data[i + 1] = col[1];
      img.data[i + 2] = col[2];
      img.data[i + 3] = 255;
      height[py * W + px] = h + noise(u * 300, v * 150) * 0.03;
    }
  }
  ctx.putImageData(img, 0, 0);
  // normal map: reuse the square helper by building a rectangular one inline
  const nc = document.createElement("canvas");
  nc.width = W;
  nc.height = Hh;
  const nctx = nc.getContext("2d")!;
  const nimg = nctx.createImageData(W, Hh);
  const at = (xx: number, yy: number) => height[Math.min(Hh - 1, Math.max(0, yy)) * W + ((xx + W) % W)];
  for (let yy = 0; yy < Hh; yy++) {
    for (let xx = 0; xx < W; xx++) {
      const dx = (at(xx + 1, yy) - at(xx - 1, yy)) * 3;
      const dy = (at(xx, yy + 1) - at(xx, yy - 1)) * 3;
      const inv = 1 / Math.hypot(dx, dy, 1);
      const i = (yy * W + xx) * 4;
      nimg.data[i] = (-dx * inv * 0.5 + 0.5) * 255;
      nimg.data[i + 1] = (dy * inv * 0.5 + 0.5) * 255;
      nimg.data[i + 2] = (inv * 0.5 + 0.5) * 255;
      nimg.data[i + 3] = 255;
    }
  }
  nctx.putImageData(nimg, 0, 0);
  const map = canvasTexture(c, true);
  map.wrapT = THREE.ClampToEdgeWrapping;
  const normalMap = canvasTexture(nc, false);
  normalMap.wrapT = THREE.ClampToEdgeWrapping;
  headCache = { map, normalMap };
  return headCache;
}

let cuteShellCache: Maps | null = null;

/** Soft olive shell: rounded scutes with lighter centres, dark-olive seams and a pale golden rim. */
export function cuteShellMaps(): Maps {
  if (cuteShellCache) return cuteShellCache;
  const size = 640;
  const { c, ctx, img } = makeCanvas(size);
  const height = new Float32Array(size * size);
  for (let py = 0; py < size; py++) {
    const b = (py / (size - 1)) * 2 - 1;
    for (let px = 0; px < size; px++) {
      const a = (px / (size - 1)) * 2 - 1;
      const s = scuteAt(Math.min(Math.max(a, -1.2), 1.2), Math.min(Math.max(b, -1.2), 1.2));
      const marginal = s.id >= 100;
      const tone = 0.92 + hash(s.id, 5.1) * 0.16;
      const inner = smooth(0, 0.11, s.border);
      const n = fbm(a * 5 + s.id, b * 5);
      // base colours
      let R = marginal ? 122 : 100;
      let G = marginal ? 120 : 104;
      let B = marginal ? 66 : 56;
      // lighter, warmer centre of each scute
      const lift = inner * 0.35;
      R += (146 - R) * lift; G += (146 - G) * lift; B += (80 - B) * lift;
      R *= tone * (0.95 + n * 0.1); G *= tone * (0.95 + n * 0.1); B *= tone * (0.95 + n * 0.1);
      // dark olive seams
      const seam = 1 - smooth(0.006, 0.03, s.border);
      R += (58 - R) * seam * 0.85; G += (64 - G) * seam * 0.85; B += (30 - B) * seam * 0.85;
      // faint booti on the vertebrals (brand nod)
      let motif = 0;
      if (s.id < 5) {
        const ang = Math.atan2(b - INNER[s.id][1], a - INNER[s.id][0]);
        const d = Math.hypot(a - INNER[s.id][0], b - INNER[s.id][1]) / 0.09;
        const edge = 0.25 + Math.abs(Math.cos(ang * 3)) * 0.75;
        motif = d < 0.22 ? 1 : d < edge ? smooth(edge, edge - 0.12, d) * smooth(0.2, 0.35, d) : 0;
        R += (196 - R) * motif * 0.16; G += (170 - G) * motif * 0.16; B += (96 - B) * motif * 0.16;
      }
      const i = (py * size + px) * 4;
      img.data[i] = Math.min(255, R);
      img.data[i + 1] = Math.min(255, G);
      img.data[i + 2] = Math.min(255, B);
      img.data[i + 3] = 255;
      height[py * size + px] = Math.sqrt(inner) + n * 0.04 + motif * 0.04;
    }
  }
  ctx.putImageData(img, 0, 0);
  cuteShellCache = { map: canvasTexture(c, true), normalMap: normalFromHeight(height, size, 3.5) };
  return cuteShellCache;
}

let irisCache: THREE.Texture | null = null;

/** Big glossy cartoon eye: golden-amber iris ring, warm brown, deep pupil. */
export function irisTexture() {
  if (irisCache) return irisCache;
  const size = 256;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "#050505");
  g.addColorStop(0.5, "#0b0705");
  g.addColorStop(0.54, "#3a2210");
  g.addColorStop(0.72, "#7a4a18");
  g.addColorStop(0.9, "#b98a2e");
  g.addColorStop(0.97, "#3c2a12");
  g.addColorStop(1, "rgba(30,20,10,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  ctx.fill();
  // fine radial fibres
  ctx.globalAlpha = 0.18;
  ctx.strokeStyle = "#e0b45a";
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(size / 2 + Math.cos(a) * size * 0.25, size / 2 + Math.sin(a) * size * 0.25);
    ctx.lineTo(size / 2 + Math.cos(a) * size * 0.44, size / 2 + Math.sin(a) * size * 0.44);
    ctx.stroke();
  }
  irisCache = canvasTexture(c, true);
  return irisCache;
}
