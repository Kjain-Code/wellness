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
