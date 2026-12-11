import * as THREE from "three";

/** Hand-stamped feel: slight random rotation, offset and opacity per stamp. */
function stampBooti(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, petals = 6) {
  ctx.save();
  ctx.translate(x + (Math.random() - 0.5) * r * 0.15, y + (Math.random() - 0.5) * r * 0.15);
  ctx.rotate((Math.random() - 0.5) * 0.25);
  ctx.globalAlpha = 0.78 + Math.random() * 0.22;
  ctx.fillStyle = color;
  for (let i = 0; i < petals; i++) {
    ctx.save();
    ctx.rotate((i / petals) * Math.PI * 2);
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.55, r * 0.2, r * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.globalAlpha = 0.6 + Math.random() * 0.4;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

function toTexture(c: HTMLCanvasElement, repeat = 1) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat !== 1) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat, repeat);
  }
  return t;
}

/** Turtle shell: sage base, hexagonal scutes outlined in beige, block-print booti stamped inside. */
export function shellTexture() {
  const [c, ctx] = canvas(1024, 512);
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, "#3f5a3b");
  g.addColorStop(1, "#6f8f68");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 512);

  const size = 74;
  const hexW = Math.sqrt(3) * size;
  for (let row = -1; row < 6; row++) {
    for (let col = -1; col < 9; col++) {
      const cx = col * hexW + (row % 2 ? hexW / 2 : 0);
      const cy = row * size * 1.5;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i + Math.PI / 6;
        const px = cx + size * 0.92 * Math.cos(a);
        const py = cy + size * 0.92 * Math.sin(a);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      const tone = (row + col) % 3;
      ctx.fillStyle = tone === 0 ? "#56704f" : tone === 1 ? "#4a6345" : "#617d5a";
      ctx.fill();
      ctx.lineWidth = 7;
      ctx.strokeStyle = "#eadcc6";
      ctx.stroke();
      stampBooti(ctx, cx, cy, size * 0.48, tone === 1 ? "#c4623a" : "#e08a63");
      for (let k = 0; k < 6; k++) {
        const a = (Math.PI / 3) * k;
        dot(ctx, cx + Math.cos(a) * size * 0.62, cy + Math.sin(a) * size * 0.62, 3.2, "#f5ecdf");
      }
    }
  }
  return toTexture(c);
}

/** Skin: warm beige-sage with small dabu spots. */
export function skinTexture() {
  const [c, ctx] = canvas(256, 256);
  ctx.fillStyle = "#a3a88a";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 70; i++) dot(ctx, Math.random() * 256, Math.random() * 256, 2 + Math.random() * 5, i % 3 ? "#7f8669" : "#d3ceb0");
  return toTexture(c, 2);
}

/** Journal cover in the brand's three print styles. */
export function coverTexture(kind: "root" | "bloom" | "ember", title: string) {
  const [c, ctx] = canvas(720, 1024);
  const palette = {
    root: { bg: "#24315e", ink: "#f5ecdf", accent: "#8fa98a" },
    bloom: { bg: "#e4d8c0", ink: "#56704f", accent: "#c4623a" },
    ember: { bg: "#c4623a", ink: "#2b1a14", accent: "#f5ecdf" },
  }[kind];

  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, 720, 1024);

  // linen weave
  ctx.globalAlpha = 0.06;
  ctx.fillStyle = "#000";
  for (let y = 0; y < 1024; y += 3) ctx.fillRect(0, y, 720, 1);
  for (let x = 0; x < 720; x += 3) ctx.fillRect(x, 0, 1, 1024);
  ctx.globalAlpha = 1;

  // print field
  const step = kind === "bloom" ? 120 : 96;
  for (let y = 40; y < 1024; y += step) {
    for (let x = 40; x < 720; x += step) {
      const ox = (Math.floor(y / step) % 2) * (step / 2);
      if (kind === "bloom") {
        ctx.strokeStyle = palette.ink;
        ctx.globalAlpha = 0.35;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x + ox - 22, y);
        ctx.quadraticCurveTo(x + ox, y - 26, x + ox + 22, y);
        ctx.quadraticCurveTo(x + ox, y + 26, x + ox - 22, y);
        ctx.stroke();
        ctx.globalAlpha = 1;
      } else {
        stampBooti(ctx, x + ox, y, kind === "root" ? 26 : 22, palette.ink, kind === "root" ? 8 : 6);
        dot(ctx, x + ox + step / 2, y + step / 2, 4, palette.accent);
      }
    }
  }

  // label panel
  ctx.fillStyle = kind === "ember" ? "#f5ecdf" : kind === "root" ? "#f5ecdf" : "#fbf6ef";
  ctx.globalAlpha = 0.96;
  roundRect(ctx, 110, 330, 500, 360, 18);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = palette.accent === "#f5ecdf" ? "#c4623a" : palette.accent;
  ctx.lineWidth = 3;
  roundRect(ctx, 126, 346, 468, 328, 12);
  ctx.stroke();

  ctx.fillStyle = "#1b1f2e";
  ctx.textAlign = "center";
  ctx.font = "600 30px Georgia, serif";
  ctx.fillText("dincharyaa.", 360, 420);
  ctx.font = "italic 62px Georgia, serif";
  ctx.fillText(title, 360, 530);
  ctx.font = "600 22px Arial, sans-serif";
  ctx.fillStyle = "#c4623a";
  ctx.fillText(kind === "root" ? "MORNING PRACTICE" : kind === "bloom" ? "GROWTH COMPANION" : "EVENING WIND-DOWN", 360, 620);

  return toTexture(c);
}

export function paperTexture() {
  const [c, ctx] = canvas(256, 256);
  ctx.fillStyle = "#f6efe2";
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = "#d9ccb4";
  for (let y = 4; y < 256; y += 6) ctx.fillRect(0, y, 256, 1);
  return toTexture(c);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
