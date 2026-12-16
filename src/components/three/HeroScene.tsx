"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, Sparkles } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import { Turtle } from "./Turtle";
import { heroScroll } from "./heroScroll";

/**
 * "Night sea" hero environment.
 * Layers, back to front: fog-lit deep water → volumetric light shafts →
 * caustic-lit seabed → two depths of seagrass → distant turtles & a small
 * fish school → hero turtle (rim-lit) → marine snow → soft foreground bokeh.
 * A camera rig adds pointer parallax and a scroll-driven descent.
 */

const FOG = new THREE.Color("#18224a");
const fogChunk = /* glsl */ `
  uniform vec3 uFog; uniform float uFogNear; uniform float uFogFar;
  float fogF(float d) { return smoothstep(uFogNear, uFogFar, d); }
`;

/* ── Light shafts ─────────────────────────────────────────── */
const rayVertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const rayFragment = /* glsl */ `
  uniform float uTime; uniform float uOffset; uniform vec3 uColor; uniform float uStrength;
  varying vec2 vUv;
  void main() {
    float edge = smoothstep(0.0, 0.5, vUv.x) * smoothstep(1.0, 0.5, vUv.x);
    edge = pow(edge, 1.6);
    float fall = smoothstep(0.0, 0.85, vUv.y);           // brighter near the surface
    float flicker = 0.6 + 0.4 * sin(uTime * 0.45 + uOffset * 6.0 + vUv.y * 2.5);
    gl_FragColor = vec4(uColor, edge * fall * flicker * uStrength);
  }
`;

function LightRays({ count }: { count: number }) {
  const rays = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: -7 + i * (16 / count) + Math.sin(i * 12.9) * 0.6,
        z: -6 - (i % 3) * 2.5,
        rot: -0.32 + i * 0.035,
        w: 1.1 + (i % 3) * 0.7,
        o: i * 0.37,
        s: 0.1 + (i % 2) * 0.06,
      })),
    [count],
  );
  const group = useRef<THREE.Group>(null);
  const mats = useRef<THREE.ShaderMaterial[]>([]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    mats.current.forEach((m) => m && (m.uniforms.uTime.value = t));
    if (group.current) group.current.rotation.z = Math.sin(t * 0.08) * 0.03;
  });
  return (
    <group ref={group} position={[0, 4, 0]}>
      {rays.map((r, i) => (
        <mesh key={i} position={[r.x, 0, r.z]} rotation={[0, 0, r.rot]}>
          <planeGeometry args={[r.w, 18]} />
          <shaderMaterial
            ref={(m) => {
              if (m) mats.current[i] = m;
            }}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            vertexShader={rayVertex}
            fragmentShader={rayFragment}
            uniforms={{ uTime: { value: 0 }, uOffset: { value: r.o }, uColor: { value: new THREE.Color("#f5e3cc") }, uStrength: { value: r.s } }}
          />
        </mesh>
      ))}
    </group>
  );
}

/* ── Seabed with animated caustics ───────────────────────── */
const seabedVertex = /* glsl */ `
  varying vec2 vUv; varying float vDepth; varying vec3 vWorld;
  void main() {
    vUv = uv;
    vec3 p = position;
    p.z += sin(p.x * 0.35) * 0.35 + cos(p.y * 0.5) * 0.25;   // soft dunes (plane is rotated)
    vec4 world = modelMatrix * vec4(p, 1.0);
    vWorld = world.xyz;
    vec4 mv = viewMatrix * world;
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;
const seabedFragment = /* glsl */ `
  uniform float uTime;
  ${fogChunk}
  varying vec2 vUv; varying float vDepth; varying vec3 vWorld;
  float caustic(vec2 p, float t) {
    float c = 0.0;
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      vec2 q = p * (1.2 + fi * 0.55) + vec2(t * (0.18 + fi * 0.05), -t * (0.12 + fi * 0.04));
      c += abs(sin(q.x + sin(q.y * 1.3 + t * 0.4)) * sin(q.y + sin(q.x * 1.1 - t * 0.3)));
    }
    return pow(1.0 - c / 3.0, 6.0);
  }
  void main() {
    vec3 sand = mix(vec3(0.10, 0.13, 0.24), vec3(0.20, 0.22, 0.30), smoothstep(-14.0, -3.0, vWorld.z));
    float c = caustic(vWorld.xz * 0.9, uTime);
    vec3 col = sand + vec3(0.95, 0.85, 0.7) * c * 0.35;
    col = mix(col, uFog, fogF(vDepth));
    float edge = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x);
    gl_FragColor = vec4(col, edge);
  }
`;

function Seabed() {
  const mat = useRef<THREE.ShaderMaterial>(null);
  useFrame(({ clock }) => {
    if (mat.current) mat.current.uniforms.uTime.value = clock.elapsedTime;
  });
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -4.3, -9]}>
      <planeGeometry args={[40, 22, 80, 44]} />
      <shaderMaterial
        ref={mat}
        transparent
        depthWrite
        vertexShader={seabedVertex}
        fragmentShader={seabedFragment}
        uniforms={{ uTime: { value: 0 }, uFog: { value: FOG }, uFogNear: { value: 7 }, uFogFar: { value: 22 } }}
      />
    </mesh>
  );
}

/* ── Seagrass: tapered, curved blades with depth fog ─────── */
const grassVertex = /* glsl */ `
  uniform float uTime; uniform float uPush;
  attribute float aPhase;
  varying float vH; varying float vDepth;
  void main() {
    vec3 p = position;
    float h = uv.y;
    vH = h;
    p.x *= (1.0 - h * 0.85);                                  // taper to a point
    float sway = sin(uTime * 0.8 + aPhase) * 0.38 + sin(uTime * 1.7 + aPhase * 2.0) * 0.08;
    p.x += (sway + uPush) * h * h;
    p.z += cos(uTime * 0.6 + aPhase) * 0.14 * h;
    vec4 mv = modelViewMatrix * instanceMatrix * vec4(p, 1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;
const grassFragment = /* glsl */ `
  uniform vec3 uBase; uniform vec3 uTip;
  ${fogChunk}
  varying float vH; varying float vDepth;
  void main() {
    vec3 col = mix(uBase, uTip, pow(vH, 1.3));
    col += vec3(0.9, 0.8, 0.6) * smoothstep(0.75, 1.0, vH) * 0.08;   // light catching the tips
    col = mix(col, uFog, fogF(vDepth));
    gl_FragColor = vec4(col, 0.92);
  }
`;

function Seagrass({
  count,
  zRange,
  xSpread,
  scale,
  base,
  tip,
  avoidLeft = false,
}: {
  count: number;
  zRange: [number, number];
  xSpread: number;
  scale: [number, number];
  base: string;
  tip: string;
  avoidLeft?: boolean;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const mat = useRef<THREE.ShaderMaterial>(null);
  const [geo] = useState(() => {
    const g = new THREE.PlaneGeometry(0.16, 1.2, 1, 10);
    g.translate(0, 0.6, 0);
    const phase = new Float32Array(count);
    for (let i = 0; i < count; i++) phase[i] = Math.random() * Math.PI * 2;
    g.setAttribute("aPhase", new THREE.InstancedBufferAttribute(phase, 1));
    return g;
  });

  useLayoutEffect(() => {
    if (!ref.current) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    for (let i = 0; i < count; i++) {
      let x = (Math.random() - 0.5) * xSpread;
      // keep the lower-left quiet so the hero copy stays legible
      if (avoidLeft && x < 0.5) x = 0.5 + Math.random() * (xSpread / 2 - 0.5);
      const z = zRange[0] - Math.random() * (zRange[1] - zRange[0]);
      const s = scale[0] + Math.random() * (scale[1] - scale[0]);
      m.compose(new THREE.Vector3(x, -4.35, z), q.setFromEuler(e.set(0, Math.random() * Math.PI, (Math.random() - 0.5) * 0.25)), new THREE.Vector3(s, s * (0.8 + Math.random() * 0.7), s));
      ref.current.setMatrixAt(i, m);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  }, [count, zRange, xSpread, scale, avoidLeft]);

  useFrame(({ clock }) => {
    if (!mat.current) return;
    mat.current.uniforms.uTime.value = clock.elapsedTime;
    mat.current.uniforms.uPush.value = THREE.MathUtils.lerp(mat.current.uniforms.uPush.value, -heroScroll.progress * 0.8, 0.05);
  });

  return (
    <instancedMesh ref={ref} args={[geo, undefined, count]} frustumCulled={false}>
      <shaderMaterial
        ref={mat}
        side={THREE.DoubleSide}
        transparent
        vertexShader={grassVertex}
        fragmentShader={grassFragment}
        uniforms={{
          uTime: { value: 0 },
          uPush: { value: 0 },
          uBase: { value: new THREE.Color(base) },
          uTip: { value: new THREE.Color(tip) },
          uFog: { value: FOG },
          uFogNear: { value: 6 },
          uFogFar: { value: 20 },
        }}
      />
    </instancedMesh>
  );
}

/* ── Foreground bokeh: a few large, soft, out-of-focus motes ── */
const bokehVertex = /* glsl */ `
  uniform float uTime; uniform float uPixelRatio;
  attribute float aSize; attribute float aSeed;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    p.y += mod(uTime * (0.05 + aSeed * 0.05) + aSeed * 10.0, 8.0) - 4.0;
    p.x += sin(uTime * 0.2 + aSeed * 6.28) * 0.4;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = aSize * uPixelRatio * (8.0 / -mv.z);
    vAlpha = 0.05 + aSeed * 0.1;
    gl_Position = projectionMatrix * mv;
  }
`;
const bokehFragment = /* glsl */ `
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float disc = smoothstep(0.5, 0.32, d);
    float ring = smoothstep(0.5, 0.44, d) - smoothstep(0.44, 0.36, d);
    gl_FragColor = vec4(vec3(0.98, 0.9, 0.8), (disc * 0.55 + ring * 0.45) * vAlpha);
  }
`;

function Bokeh({ count }: { count: number }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const dpr = useThree((s) => s.viewport.dpr);
  const [geo] = useState(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const size = new Float32Array(count);
    const seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = -0.5 + Math.random() * 5.5;
      pos[i * 3 + 1] = -3 + Math.random() * 4.5;
      pos[i * 3 + 2] = 2.5 + Math.random() * 2.5;
      size[i] = 18 + Math.random() * 40;
      seed[i] = Math.random();
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    return g;
  });
  useFrame(({ clock }) => {
    if (mat.current) mat.current.uniforms.uTime.value = clock.elapsedTime;
  });
  return (
    <points geometry={geo} frustumCulled={false}>
      <shaderMaterial
        ref={mat}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        vertexShader={bokehVertex}
        fragmentShader={bokehFragment}
        uniforms={{ uTime: { value: 0 }, uPixelRatio: { value: dpr } }}
      />
    </points>
  );
}

/* ── A small school of fish drifting through the mid-ground ── */
/** A few fish, each cruising on its own lane at its own depth and pace — spread out, never one clump. */
function FishSchool({ count }: { count: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const [seeds] = useState(() =>
    Array.from({ length: count }, (_, i) => ({
      dir: i % 2 === 0 ? 1 : -1, // alternate directions
      y: -1.6 + (i / Math.max(1, count - 1)) * 4.2 + (Math.random() - 0.5) * 0.5, // spread top to bottom
      z: -5 - Math.random() * 6, // spread in depth
      speed: 0.35 + Math.random() * 0.45,
      offset: Math.random() * 24,
      bob: Math.random() * 6.28,
      s: 0.75 + Math.random() * 0.6,
    })),
  );
  const geo = useMemo(() => {
    // slim, fish-like spindle with a small tail fin
    const body = new THREE.SphereGeometry(1, 10, 6);
    body.scale(0.11, 0.032, 0.022);
    const tail = new THREE.ConeGeometry(0.03, 0.05, 3);
    tail.rotateZ(Math.PI / 2);
    tail.translate(-0.12, 0, 0);
    const g = mergeSimple(body, tail);
    return g;
  }, []);
  const tmp = useMemo(() => new THREE.Object3D(), []);
  useFrame(({ clock }) => {
    const m = ref.current;
    if (!m) return;
    const t = clock.elapsedTime;
    seeds.forEach((f, i) => {
      // swim across a 26-unit lane, wrap around off-screen
      const x = ((((t * f.speed + f.offset) % 26) + 26) % 26) - 13;
      tmp.position.set(x * f.dir, f.y + Math.sin(t * 0.6 + f.bob) * 0.18, f.z + Math.sin(t * 0.3 + f.bob) * 0.4);
      tmp.rotation.set(0, f.dir === 1 ? 0 : Math.PI, Math.sin(t * 6 + f.bob) * 0.12);
      tmp.scale.setScalar(f.s);
      tmp.updateMatrix();
      m.setMatrixAt(i, tmp.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[geo, undefined, count]} frustumCulled={false}>
      <meshStandardMaterial color="#c9b8a6" roughness={0.35} metalness={0.45} />
    </instancedMesh>
  );
}

/** Small turtles crossing far behind, looping. */
function DistantTurtles() {
  const group = useRef<THREE.Group>(null);
  const items = useMemo(
    () => [
      { y: 1.9, z: -11, speed: 0.5, offset: 0, s: 0.32 },
      { y: -0.4, z: -14, speed: 0.36, offset: 11, s: 0.26 },
    ],
    [],
  );
  useFrame(({ clock }) => {
    group.current?.children.forEach((c, i) => {
      const it = items[i];
      const x = (((clock.elapsedTime * it.speed + it.offset) % 34) - 17) * -1;
      c.position.set(x, it.y + Math.sin(clock.elapsedTime * 0.5 + i) * 0.3, it.z);
    });
  });
  return (
    <group ref={group}>
      {items.map((it, i) => (
        <Turtle key={i} scale={it.s} rotation={[0.1, -Math.PI / 2, 0]} speed={1.1} phase={i * 2} caustics />
      ))}
    </group>
  );
}

function HeroTurtle({ compact }: { compact: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const { pointer } = useThree();
  const base = useMemo(() => (compact ? new THREE.Vector3(0.1, 2.15, -1.6) : new THREE.Vector3(2.3, 0.3, -0.6)), [compact]);
  const target = useMemo(() => new THREE.Vector3(), []);
  const prev = useMemo(() => new THREE.Vector3(), []);
  const vel = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }, dt) => {
    const g = ref.current;
    if (!g) return;
    const t = clock.elapsedTime;
    const p = heroScroll.progress;
    const k = compact ? 0.35 : 1;
    // a slow, wandering swim path (stays clear of the headline on desktop)
    const wx = (Math.sin(t * 0.16) * 0.42 + Math.sin(t * 0.07 + 1.3) * 0.22) * k;
    const wy = (Math.sin(t * 0.23 + 0.6) * 0.26 + Math.sin(t * 0.11) * 0.12) * k;
    const wz = Math.sin(t * 0.13 + 2) * 0.55 * k;
    const tx = base.x + wx + pointer.x * (compact ? 0.12 : 0.35) - p * (compact ? 0.3 : 1.4);
    const ty = base.y + wy + pointer.y * 0.25 + p * (compact ? 1.6 : 2.4);
    const tz = base.z + wz + p * 2;
    g.position.lerp(target.set(tx, ty, tz), 1 - Math.pow(0.03, dt));

    // heading, pitch and banking follow the actual motion — the turtle leans into its turns
    if (prev.lengthSq() === 0) prev.copy(g.position);
    if (dt > 0) vel.subVectors(g.position, prev).divideScalar(Math.max(dt, 1e-3));
    prev.copy(g.position);
    const vx = THREE.MathUtils.clamp(vel.x, -1.2, 1.2);
    const vy = THREE.MathUtils.clamp(vel.y, -1.2, 1.2);
    const ry = (compact ? -1.2 : -0.95) + pointer.x * 0.3 - p * 0.4 - vx * 0.55;
    const rx = 0.22 - pointer.y * 0.2 - p * 0.5 - vy * 0.6;
    const rz = -pointer.x * 0.15 + vx * 0.45;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, ry, 2.5, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, rx, 2.5, dt);
    g.rotation.z = THREE.MathUtils.damp(g.rotation.z, rz, 2.5, dt);
  });

  return (
    <group ref={ref} position={base.toArray()} scale={compact ? 0.5 : 0.86}>
      <Turtle speed={0.85} caustics lookAtPointer />
    </group>
  );
}

/** Soft studio-free reflections for the wet shell: light from the surface above, peach glow behind, deep blue below. */
function WaterLight() {
  return (
    <Environment resolution={128} frames={1}>
      <Lightformer form="rect" intensity={3.2} color="#fff0d8" position={[0, 6, 1]} rotation={[Math.PI / 2, 0, 0]} scale={[10, 6, 1]} />
      <Lightformer form="rect" intensity={2} color="#f2b896" position={[-5, 1, -4]} rotation={[0, Math.PI / 3, 0]} scale={[6, 3, 1]} />
      <Lightformer form="ring" intensity={1.2} color="#8fa6ff" position={[4, 0, 4]} scale={3} />
      <Lightformer form="rect" intensity={0.6} color="#1b2552" position={[0, -5, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[12, 12, 1]} />
    </Environment>
  );
}

/**
 * Compiles every material before the first frame using KHR_parallel_shader_compile
 * (via three's compileAsync) so shader compilation doesn't block the main thread.
 */
function Warmup({ onReady }: { onReady: () => void }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const done = useRef(onReady);
  useEffect(() => {
    let alive = true;
    gl.compileAsync(scene, camera)
      .catch(() => undefined)
      .then(() => alive && done.current());
    return () => {
      alive = false;
    };
  }, [gl, scene, camera]);
  return null;
}

/** Requests one frame once warm — needed for the "demand" loops (reduced motion, phones). */
function Kick({ when }: { when: boolean }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    if (when) invalidate();
  }, [when, invalidate]);
  return null;
}

/** Drives a "demand" frameloop at a fixed rate — used to cap phones at 30 fps. */
function FrameCap({ fps, active }: { fps: number; active: boolean }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => invalidate(), 1000 / fps);
    return () => window.clearInterval(id);
  }, [fps, active, invalidate]);
  return null;
}

/** Pointer parallax + a slow scroll-driven descent towards the seabed. */
function CameraRig({ compact }: { compact: boolean }) {
  const look = useMemo(() => new THREE.Vector3(0, 0, -4), []);
  useFrame(({ camera, pointer }, dt) => {
    const p = heroScroll.progress;
    const k = compact ? 0.15 : 1;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.x * 0.45 * k, 2, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, pointer.y * 0.25 * k - p * 1.6, 2, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, 7.5 - p * 1.2, 2, dt);
    look.setY(THREE.MathUtils.damp(look.y, -p * 2.2, 2, dt));
    camera.lookAt(look);
  });
  return null;
}

export default function HeroScene({
  compact = false,
  active = true,
  still = false,
  onReady,
}: {
  compact?: boolean;
  active?: boolean;
  still?: boolean;
  onReady?: () => void;
}) {
  const [warm, setWarm] = useState(false);
  return (
    <Canvas
      dpr={compact ? [1, 1.5] : [1, 1.75]}
      frameloop={!warm ? "never" : still || compact ? "demand" : active ? "always" : "never"}
      gl={{ antialias: !compact, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0, 7.5], fov: 42, near: 0.1, far: 60 }}
      style={{ position: "absolute", inset: 0 }}
      aria-hidden
    >
      <fog attach="fog" args={[FOG, 8, 24]} />
      <ambientLight intensity={0.45} color="#b9c6ff" />
      <hemisphereLight args={["#f5ecdf", "#0d1330", 0.85]} />
      {/* sun through the surface */}
      <directionalLight position={[2, 9, 4]} intensity={2.3} color="#ffe7c9" />
      {/* peach rim light from behind separates the turtle from the water */}
      <directionalLight position={[-3, 2, -6]} intensity={2.6} color="#f2b896" />
      <pointLight position={[-4, -2, 3]} intensity={14} color="#c4623a" distance={12} />

      {compact && !still && <FrameCap fps={30} active={active} />}
      <CameraRig compact={compact} />
      <LightRays count={compact ? 5 : 9} />
      <Seabed />
      <Seagrass count={compact ? 60 : 140} zRange={[-7, -15]} xSpread={30} scale={[0.7, 1.6]} base="#0f1631" tip="#3f5a5a" />
      <Seagrass count={compact ? 18 : 46} zRange={[-1.5, -5]} xSpread={14} scale={[0.9, 1.9]} base="#0b1028" tip="#4b6a58" avoidLeft={!compact} />
      {!compact && <DistantTurtles />}
      <FishSchool count={compact ? 5 : 9} />
      <WaterLight />
      <HeroTurtle compact={compact} />
      <Sparkles count={compact ? 60 : 130} scale={[16, 9, 8]} size={2.4} speed={0.22} opacity={0.65} color="#f5ecdf" />
      <Sparkles count={compact ? 12 : 26} scale={[14, 8, 6]} size={5} speed={0.14} opacity={0.45} color="#e08a63" />
      {!compact && <Bokeh count={14} />}
      <Kick when={warm} />
      <Warmup
        onReady={() => {
          setWarm(true);
          onReady?.();
        }}
      />
      {!compact && (
        <EffectComposer multisampling={0}>
          <Bloom intensity={0.6} luminanceThreshold={0.6} luminanceSmoothing={0.3} mipmapBlur />
          <Vignette offset={0.25} darkness={0.6} />
        </EffectComposer>
      )}
    </Canvas>
  );
}

/** Concatenate two non-indexed geometries (enough for tiny instanced meshes; avoids pulling in BufferGeometryUtils). */
function mergeSimple(a: THREE.BufferGeometry, b: THREE.BufferGeometry) {
  const A = a.index ? a.toNonIndexed() : a;
  const B = b.index ? b.toNonIndexed() : b;
  const g = new THREE.BufferGeometry();
  for (const name of ["position", "normal"]) {
    const x = A.getAttribute(name).array as Float32Array;
    const y = B.getAttribute(name).array as Float32Array;
    const out = new Float32Array(x.length + y.length);
    out.set(x);
    out.set(y, x.length);
    g.setAttribute(name, new THREE.BufferAttribute(out, 3));
  }
  return g;
}
