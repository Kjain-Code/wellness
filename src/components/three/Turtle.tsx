"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree, type ThreeElements } from "@react-three/fiber";
import * as THREE from "three";
import { cuteHeadMaps, cuteShellMaps, headPatchAt, irisTexture, scaleMaps, scuteAt, tiled } from "./turtleTextures";

type Props = ThreeElements["group"] & {
  /** swim-cycle speed multiplier */
  speed?: number;
  /** 0..1 — swells the shell, used by the breathing exercise */
  breath?: React.RefObject<number>;
  phase?: number;
  /** animated underwater light (caustics) dancing over the shell and skin */
  caustics?: boolean;
  /** turn the head and eyes towards the visitor's cursor */
  lookAtPointer?: boolean;
};

/* ------------------------------------------------------------------ */
/* Shape constants (turtle faces +Z, up is +Y)                          */
/* ------------------------------------------------------------------ */

const L = 1.32; // carapace half-length
const W = 1.06; // carapace half-width
const H = 0.72; // carapace height — a tall, rounded dome
/** Heart-shaped outline: broad shoulders, tapering towards the tail. */
const widthAt = (b: number) => 1 + 0.1 * b - 0.07 * b * b;
const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

/* ------------------------------------------------------------------ */
/* Caustics — shared clock, injected into the physical materials        */
/* ------------------------------------------------------------------ */

const causticTime = { value: 0 };

function addCaustics(mat: THREE.MeshPhysicalMaterial, strength: number) {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uCTime = causticTime;
    shader.uniforms.uCStrength = { value: strength };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vCW;\nvarying vec3 vCN;")
      .replace(
        "#include <worldpos_vertex>",
        "#include <worldpos_vertex>\nvCW = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvCN = normalize(mat3(modelMatrix) * objectNormal);",
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
varying vec3 vCW;
varying vec3 vCN;
uniform float uCTime;
uniform float uCStrength;
float causticAt(vec2 p, float t) {
  vec2 q = p;
  for (int n = 0; n < 3; n++) {
    float fn = float(n);
    q += vec2(sin(q.y * 1.7 + t * 0.9 + fn), cos(q.x * 1.3 - t * 0.7 + fn * 1.7)) * 0.45;
  }
  float v = sin(q.x * 3.0) * sin(q.y * 3.0);
  return pow(clamp(1.0 - abs(v), 0.0, 1.0), 7.0);
}`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
float cst = causticAt(vCW.xz * 1.6 + vCW.y * 0.5, uCTime * 0.55);
totalEmissiveRadiance += vec3(1.0, 0.93, 0.8) * diffuseColor.rgb * cst * uCStrength * smoothstep(-0.1, 0.8, vCN.y);`,
      );
  };
  mat.customProgramCacheKey = () => `caustics-${strength}`;
}

/* ------------------------------------------------------------------ */
/* Geometry builders (module-cached where they are never deformed)      */
/* ------------------------------------------------------------------ */

let carapaceGeo: THREE.BufferGeometry | null = null;

/** Domed carapace with real scute grooves, a thin rim and a short underside lip. */
function carapaceGeometry() {
  if (carapaceGeo) return carapaceGeo;
  const SEG = 168;
  const RINGS = 64;
  const rings: { r: number; y?: number }[] = [];
  for (let k = 0; k <= RINGS; k++) rings.push({ r: k / RINGS });
  rings.push({ r: 1, y: -0.045 }, { r: 0.9, y: -0.075 });

  const pos: number[] = [];
  const uv: number[] = [];
  for (const ring of rings) {
    for (let j = 0; j <= SEG; j++) {
      const th = (j / SEG) * Math.PI * 2;
      const a = ring.r * Math.sin(th);
      const b = ring.r * Math.cos(th);
      const x = a * W * widthAt(b);
      const z = b * L;
      let y: number;
      if (ring.y === undefined) {
        const r = ring.r;
        y = H * Math.pow(Math.max(0, 1 - Math.pow(r, 2.0)), 0.62) * (1 + 0.05 * b);
        // seams sink between the scutes; fade out at the very rim
        const s = scuteAt(a, b);
        y -= 0.024 * (1 - smooth(0, 0.05, s.border)) * smooth(1.0, 0.93, r);
        // each scute swells very slightly
        y += 0.03 * smooth(0.02, 0.16, s.border) * smooth(0.95, 0.7, r); // each scute bulges like a soft pillow
        // marginals flare a touch at the back
        if (r > 0.86 && b < -0.2) y += 0.025 * smooth(0.86, 1, r) * smooth(-0.2, -0.8, b);
      } else y = ring.y;
      pos.push(x, y, z);
      uv.push(a * 0.5 + 0.5, b * 0.5 + 0.5);
    }
  }
  const idx: number[] = [];
  const S = SEG + 1;
  for (let k = 0; k < rings.length - 1; k++) {
    for (let j = 0; j < SEG; j++) {
      const p0 = k * S + j;
      const p1 = (k + 1) * S + j;
      const p2 = k * S + j + 1;
      const p3 = (k + 1) * S + j + 1;
      idx.push(p0, p1, p2, p2, p1, p3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  carapaceGeo = g;
  return g;
}

let headGeo: THREE.BufferGeometry | null = null;

/** Head dimensions (half-sizes) — big and round, like a baby turtle. */
const HX = 0.38;
const HY = 0.34;
const HZ = 0.4;

/** Round, chubby-cheeked head (face towards +Z) with softly raised patches on the crown. */
function headGeometry() {
  if (headGeo) return headGeo;
  const g = new THREE.SphereGeometry(1, 96, 64);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const r = 1 + 0.03 * headPatchAt(x, y, z);
    let X = x * HX * r;
    let Y = y * HY * r;
    let Z = z * HZ * r;
    if (z > 0) Z *= 1 - 0.1 * z * z; // softer, rounder snout
    X *= 1 + 0.08 * smooth(0, 0.6, -y) * smooth(0, 0.8, z); // chubby cheeks
    if (y < 0) Y *= 0.9; // slightly flatter chin
    p.setXYZ(i, X, Y, Z);
  }
  g.computeVertexNormals();
  headGeo = g;
  return g;
}

/** Where a face feature sits: a direction on the unit sphere, mapped through the head shape. */
function onHead(dx: number, dy: number, dz: number, inset = 1): [number, number, number] {
  const l = Math.hypot(dx, dy, dz);
  const x = dx / l;
  const y = dy / l;
  const z = dz / l;
  return [x * HX * inset, y * HY * inset, z * HZ * (1 - 0.1 * z * z) * inset];
}

let irisGeo: THREE.BufferGeometry | null = null;

/** A spherical cap that hugs the front of the eyeball, with flat (planar) UVs for the iris texture. */
function irisGeometry(radius: number, cap: number) {
  if (irisGeo) return irisGeo;
  const g = new THREE.SphereGeometry(radius, 40, 12, 0, Math.PI * 2, 0, cap);
  g.rotateX(Math.PI / 2); // cap now points to +Z
  const p = g.attributes.position as THREE.BufferAttribute;
  const uv = g.attributes.uv as THREE.BufferAttribute;
  const R = radius * Math.sin(cap);
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (2 * R) + 0.5, p.getY(i) / (2 * R) + 0.5);
  irisGeo = g;
  return g;
}

type FlipperShape = {
  span: number;
  chord: number;
  thick: number;
  /** chord multiplier along the span (0 = root, 1 = tip) */
  chordAt: (t: number) => number;
  /** backward sweep of the leading edge */
  sweepAt: (t: number) => number;
};

const FRONT: FlipperShape = {
  span: 1.02,
  chord: 0.6,
  thick: 0.17,
  chordAt: (t) => (0.62 + 0.5 * Math.sin(Math.PI * Math.pow(t, 0.8))) * (1 - 0.6 * Math.pow(t, 4)),
  sweepAt: (t) => 0.05 * t - 0.3 * Math.pow(t, 1.7),
};
const REAR: FlipperShape = {
  span: 0.55,
  chord: 0.46,
  thick: 0.1,
  chordAt: (t) => (0.7 + 0.5 * Math.sin(Math.PI * t)) * (1 - 0.85 * Math.pow(t, 4)),
  sweepAt: (t) => -0.12 * t,
};

/**
 * A lofted flipper with an airfoil cross-section (thick, rounded leading edge,
 * thin trailing edge). Returns the geometry plus a cheap per-frame bend/twist deformer.
 */
function makeFlipper(shape: FlipperShape, side: 1 | -1) {
  const NS = 30;
  const NA = 20;
  const pos: number[] = [];
  const uv: number[] = [];
  const tArr: number[] = [];
  const czArr: number[] = [];
  for (let i = 0; i <= NS; i++) {
    const t = i / NS;
    const cx = shape.span * t;
    const cz = shape.span * shape.sweepAt(t);
    const c = shape.chord * shape.chordAt(t);
    const th = shape.thick * (1 - 0.6 * t) * Math.sqrt(Math.max(0, 1 - Math.pow(t, 8)));
    for (let j = 0; j <= NA; j++) {
      const a = (j / NA) * Math.PI * 2;
      const zc = c * (0.5 * Math.cos(a) - 0.3);
      const yc = th * 0.5 * Math.sin(a) * (0.55 + 0.45 * Math.cos(a));
      pos.push(side * cx, yc, cz + zc);
      uv.push(t, j / NA);
      tArr.push(t);
      czArr.push(cz);
    }
  }
  const idx: number[] = [];
  const S = NA + 1;
  for (let i = 0; i < NS; i++) {
    for (let j = 0; j < NA; j++) {
      const p0 = i * S + j;
      const p1 = (i + 1) * S + j;
      const p2 = i * S + j + 1;
      const p3 = (i + 1) * S + j + 1;
      if (side === 1) idx.push(p0, p1, p2, p2, p1, p3);
      else idx.push(p0, p2, p1, p2, p3, p1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(idx);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  if (geometry.boundingSphere) geometry.boundingSphere.radius *= 1.4;

  const base = Float32Array.from(pos);
  const attr = geometry.attributes.position as THREE.BufferAttribute;

  /** bend: positive lifts the tip; twist: pitches the leading edge up (both grow towards the tip). */
  const deform = (bend: number, twist: number) => {
    const arr = attr.array as Float32Array;
    for (let v = 0; v < tArr.length; v++) {
      const t = tArr[v];
      const cz = czArr[v];
      const x = base[v * 3];
      let y = base[v * 3 + 1];
      let z = base[v * 3 + 2] - cz;
      const tw = twist * t;
      const ct = Math.cos(tw);
      const st = Math.sin(tw);
      const y1 = y * ct - z * st;
      z = y * st + z * ct;
      y = y1;
      const phi = side * bend * Math.pow(t, 1.35);
      const cp = Math.cos(phi);
      const sp = Math.sin(phi);
      arr[v * 3] = x * cp - y * sp;
      arr[v * 3 + 1] = x * sp + y * cp;
      arr[v * 3 + 2] = z + cz;
    }
    attr.needsUpdate = true;
    geometry.computeVertexNormals();
  };
  return { geometry, deform };
}

/* ------------------------------------------------------------------ */
/* The turtle                                                           */
/* ------------------------------------------------------------------ */

/**
 * Dincharyaa's turtle — a soft, animated-film style baby sea turtle: big round head,
 * large glossy eyes that blink and follow the cursor, rosy cheeks and a little smile,
 * a rounded olive shell, and a natural "flying" swim stroke. Faces +Z.
 */
export function Turtle({ speed = 1, breath, phase = 0, caustics = false, lookAtPointer = false, ...props }: Props) {
  const fl = useRef<THREE.Group>(null);
  const fr = useRef<THREE.Group>(null);
  const bl = useRef<THREE.Group>(null);
  const br = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const shell = useRef<THREE.Group>(null);
  const lids = useRef<(THREE.Group | null)[]>([]);
  const eyes = useRef<(THREE.Group | null)[]>([]);
  const blink = useRef({ next: 2 + phase, t: -1 });
  const { pointer } = useThree();

  const flippers = useMemo(
    () => ({ fl: makeFlipper(FRONT, 1), fr: makeFlipper(FRONT, -1), bl: makeFlipper(REAR, 1), br: makeFlipper(REAR, -1) }),
    [],
  );
  const geo = useMemo(() => ({ carapace: carapaceGeometry(), head: headGeometry(), iris: irisGeometry(0.1415, 0.82) }), []);

  const mats = useMemo(() => {
    const skinNormal = tiled(scaleMaps(), 6, 2.6).normalMap;
    const skin = () =>
      new THREE.MeshPhysicalMaterial({
        color: "#8da253",
        normalMap: skinNormal,
        normalScale: new THREE.Vector2(0.18, 0.18),
        roughness: 0.6,
        sheen: 0.25,
        sheenColor: new THREE.Color("#e8e2b8"),
        sheenRoughness: 0.5,
      });
    const shellMat = new THREE.MeshPhysicalMaterial({
      ...cuteShellMaps(),
      normalScale: new THREE.Vector2(0.9, 0.9),
      roughness: 0.5,
      clearcoat: 0.25,
      clearcoatRoughness: 0.45,
      sheen: 0.25,
      sheenColor: new THREE.Color("#f2e6b0"),
    });
    const headMat = new THREE.MeshPhysicalMaterial({
      ...cuteHeadMaps(),
      normalScale: new THREE.Vector2(0.6, 0.6),
      roughness: 0.58,
      sheen: 0.55,
      sheenColor: new THREE.Color("#fff3c8"),
      sheenRoughness: 0.45,
      clearcoat: 0.08,
    });
    const flipperMat = skin();
    const neckMat = skin();
    neckMat.color.set("#b4c47a");
    const lidMat = skin();
    lidMat.color.set("#a8bb6c");
    if (caustics) {
      addCaustics(shellMat, 0.3);
      addCaustics(headMat, 0.22);
      addCaustics(flipperMat, 0.25);
      addCaustics(neckMat, 0.2);
    }
    return {
      shell: shellMat,
      head: headMat,
      flipper: flipperMat,
      neck: neckMat,
      lid: lidMat,
      plastron: new THREE.MeshStandardMaterial({ color: "#e6d89a", roughness: 0.6 }),
      sclera: new THREE.MeshPhysicalMaterial({ color: "#fbf7ee", roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05 }),
      iris: new THREE.MeshPhysicalMaterial({ map: irisTexture(), roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.03 }),
      glint: new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false }),
    };
  }, [caustics]);

  // free GPU memory for the per-instance pieces when this turtle unmounts
  useEffect(
    () => () => {
      Object.values(flippers).forEach((f) => f.geometry.dispose());
      Object.values(mats).forEach((m) => m.dispose());
    },
    [flippers, mats],
  );

  const eyePos = useMemo(() => [-1, 1].map((s) => onHead(s * 0.42, 0.2, 0.9, 0.76)), []);
  const facePos = useMemo(() => ({ x: 0, y: 0.04, z: 0.3 }), []);

  useFrame(({ clock }, dt) => {
    const time = clock.elapsedTime;
    causticTime.value = time;
    // one stroke every ~2.4 s at speed 1; the downstroke is quicker than the recovery
    const raw = time * speed * 2.6 + phase;
    const ph = raw + 0.35 * Math.sin(raw);
    const up = Math.sin(ph); // +1 flippers high, −1 low
    const vel = Math.cos(ph); // < 0 while sweeping down

    // front flippers: flight stroke + sweep, wrist flex lags behind, feathering on recovery
    const lift = 0.05 + 0.55 * up;
    const sweep = 0.12 + 0.32 * -Math.sin(ph - 0.9);
    if (fl.current && fr.current) {
      fl.current.rotation.set(0, sweep, lift);
      fr.current.rotation.set(0, -sweep, -lift);
    }
    const bend = -0.45 * vel;
    const twist = 0.4 * vel - 0.1;
    flippers.fl.deform(bend, twist);
    flippers.fr.deform(bend, twist);

    // rear flippers steer gently
    const rl = 0.06 + 0.12 * Math.sin(ph + 1.1);
    if (bl.current && br.current) {
      bl.current.rotation.z = rl;
      br.current.rotation.z = -rl;
    }
    const rb = 0.18 * Math.sin(ph + 1.6);
    flippers.bl.deform(rb, 0.15 * Math.sin(ph + 0.4));
    flippers.br.deform(rb, 0.15 * Math.sin(ph + 0.4));

    // the body surges on each downstroke
    if (body.current) {
      body.current.position.y = -0.045 * vel;
      body.current.rotation.x = 0.035 * up;
      body.current.position.z = 0.03 * -vel;
    }

    // head: steady, curious, looking towards the cursor
    const px = lookAtPointer ? pointer.x : 0;
    const py = lookAtPointer ? pointer.y : 0;
    if (head.current) {
      const ry = Math.sin(time * 0.35 + phase) * 0.16 + px * 0.45 + (lookAtPointer ? 0.5 : 0); // turn the face towards the viewer
      const rx = -0.03 * up - 0.06 + Math.sin(time * 0.6 + phase) * 0.04 - py * 0.25;
      head.current.rotation.y = THREE.MathUtils.damp(head.current.rotation.y, ry, 4, dt);
      head.current.rotation.x = THREE.MathUtils.damp(head.current.rotation.x, rx, 4, dt);
    }
    eyes.current.forEach((e) => {
      if (!e) return;
      e.rotation.y = THREE.MathUtils.damp(e.rotation.y, px * 0.25, 6, dt);
      e.rotation.x = THREE.MathUtils.damp(e.rotation.x, -py * 0.2, 6, dt);
    });

    // blinking every few seconds (sometimes a double blink)
    const bk = blink.current;
    if (bk.t < 0 && time > bk.next) bk.t = 0;
    let close = 0;
    if (bk.t >= 0) {
      bk.t += dt;
      close = Math.sin(Math.min(1, bk.t / 0.18) * Math.PI);
      if (bk.t >= 0.18) {
        bk.t = -1;
        bk.next = time + (Math.random() < 0.2 ? 0.25 : 2.5 + Math.random() * 3);
      }
    }
    lids.current.forEach((l) => {
      if (l) l.rotation.x = -0.35 + close * 1.45;
    });

    if (shell.current && breath) {
      const b = breath.current ?? 0;
      shell.current.scale.set(1 + b * 0.08, 1 + b * 0.22, 1 + b * 0.05);
    }
  });

  return (
    <group {...props}>
      <group ref={body}>
        <group ref={shell}>
          <mesh geometry={geo.carapace} material={mats.shell} castShadow />
        </group>

        {/* soft body between carapace and plastron */}
        <mesh material={mats.neck} position={[0, -0.07, 0.02]} scale={[0.86, 0.2, 1.12]}>
          <sphereGeometry args={[1, 40, 20]} />
        </mesh>
        {/* plastron */}
        <mesh material={mats.plastron} position={[0, -0.08, 0]} scale={[0.9, 0.17, 1.18]}>
          <sphereGeometry args={[1, 40, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
        </mesh>

        {/* neck + head */}
        <mesh material={mats.neck} position={[0, -0.02, 1.12]} rotation={[Math.PI / 2 - 0.15, 0, 0]}>
          <cylinderGeometry args={[0.22, 0.26, 0.42, 28, 1, true]} />
        </mesh>
        <group ref={head} position={[0, 0.04, 1.28]}>
          <group position={[facePos.x, facePos.y, facePos.z]}>
            <mesh geometry={geo.head} material={mats.head} />
            {eyePos.map((p, i) => {
              const s = i === 0 ? -1 : 1;
              return (
                <group key={s} position={p} rotation={[-0.06, s * 0.3, 0]}>
                  <group
                    ref={(el) => {
                      eyes.current[i] = el;
                    }}
                  >
                    <mesh material={mats.sclera}>
                      <sphereGeometry args={[0.14, 40, 28]} />
                    </mesh>
                    <mesh geometry={geo.iris} material={mats.iris} />
                    <mesh material={mats.glint} position={[0.042, 0.046, 0.132]}>
                      <sphereGeometry args={[0.024, 14, 10]} />
                    </mesh>
                    <mesh material={mats.glint} position={[-0.036, -0.04, 0.134]}>
                      <sphereGeometry args={[0.011, 10, 8]} />
                    </mesh>
                  </group>
                  {/* upper eyelid — rests a little over the eye, sweeps down to blink */}
                  <group
                    ref={(el) => {
                      lids.current[i] = el;
                    }}
                  >
                    <mesh material={mats.lid}>
                      <sphereGeometry args={[0.148, 32, 12, 0, Math.PI * 2, 0, 0.9]} />
                    </mesh>
                  </group>
                </group>
              );
            })}
          </group>
        </group>

        {/* front flippers (shoulders tucked under the front of the shell) */}
        <group ref={fl} position={[0.7, -0.08, 0.6]}>
          <mesh geometry={flippers.fl.geometry} material={mats.flipper} />
        </group>
        <group ref={fr} position={[-0.7, -0.08, 0.6]}>
          <mesh geometry={flippers.fr.geometry} material={mats.flipper} />
        </group>

        {/* rear flippers point back and out */}
        <group position={[0.5, -0.09, -0.95]} rotation={[0, 0.95, 0]}>
          <group ref={bl}>
            <mesh geometry={flippers.bl.geometry} material={mats.flipper} />
          </group>
        </group>
        <group position={[-0.5, -0.09, -0.95]} rotation={[0, -0.95, 0]}>
          <group ref={br}>
            <mesh geometry={flippers.br.geometry} material={mats.flipper} />
          </group>
        </group>

        {/* tail */}
        <mesh material={mats.neck} position={[0, -0.07, -1.33]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.09, 0.22, 0.06]}>
          <coneGeometry args={[1, 1, 14]} />
        </mesh>
      </group>
    </group>
  );
}
