"use client";

import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Float, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { coverTexture, paperTexture } from "./textures";
import { journals } from "@/lib/site";

type Kind = "root" | "bloom" | "ember";

function Journal({
  kind,
  title,
  position,
  rotation,
  active,
  onSelect,
}: {
  kind: Kind;
  title: string;
  position: [number, number, number];
  rotation: [number, number, number];
  active: boolean;
  onSelect: () => void;
}) {
  const ref = useRef<THREE.Group>(null);
  const [hover, setHover] = useState(false);
  const { cover, paper, spine } = useMemo(() => {
    const t = coverTexture(kind, title.replace("The ", "").replace(" Journal", ""));
    return {
      cover: new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }),
      paper: new THREE.MeshStandardMaterial({ map: paperTexture(), roughness: 1 }),
      spine: new THREE.MeshStandardMaterial({ color: kind === "root" ? "#1a2448" : kind === "bloom" ? "#cbbd9f" : "#a64f2c", roughness: 0.9 }),
    };
  }, [kind, title]);

  useFrame((state, dt) => {
    const g = ref.current;
    if (!g) return;
    const lift = active ? 0.55 : hover ? 0.25 : 0;
    g.position.y = THREE.MathUtils.damp(g.position.y, position[1] + lift, 5, dt);
    g.position.z = THREE.MathUtils.damp(g.position.z, position[2] + (active ? 0.9 : 0), 5, dt);
    const ry = rotation[1] + (active ? -rotation[1] * 0.85 : 0) + state.pointer.x * 0.25;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, ry, 4, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, rotation[0] - state.pointer.y * 0.15, 4, dt);
  });

  return (
    <group
      ref={ref}
      position={position}
      rotation={rotation}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHover(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHover(false);
        document.body.style.cursor = "";
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {/* pages block */}
      <RoundedBox args={[1.4, 2.0, 0.26]} radius={0.03} smoothness={3} material={paper} position={[0.03, 0, 0]} />
      {/* front & back covers */}
      <mesh position={[0, 0, 0.145]} material={cover}>
        <planeGeometry args={[1.46, 2.06]} />
      </mesh>
      <RoundedBox args={[1.48, 2.08, 0.025]} radius={0.01} smoothness={2} position={[0, 0, 0.13]} material={spine} />
      <RoundedBox args={[1.48, 2.08, 0.025]} radius={0.01} smoothness={2} position={[0, 0, -0.14]} material={spine} />
      {/* spine */}
      <RoundedBox args={[0.06, 2.08, 0.3]} radius={0.02} smoothness={2} position={[-0.74, 0, 0]} material={spine} />
      {/* stitched thread */}
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={i} position={[-0.775, -0.8 + i * 0.32, 0]}>
          <boxGeometry args={[0.01, 0.12, 0.2]} />
          <meshStandardMaterial color="#f5ecdf" />
        </mesh>
      ))}
    </group>
  );
}

/** Shrinks the shelf on narrow screens so all three journals stay in view. */
function Responsive({ children }: { children: React.ReactNode }) {
  const { viewport } = useThree();
  const s = Math.min(1, viewport.width / 6.4);
  return <group scale={s}>{children}</group>;
}

export default function JournalsScene({ active, selected, onSelect }: { active: boolean; selected: number; onSelect: (i: number) => void }) {
  const layout: { p: [number, number, number]; r: [number, number, number] }[] = [
    { p: [-1.75, 0, 0], r: [0.05, 0.45, 0.06] },
    { p: [0, 0.1, -0.3], r: [0.05, 0, 0] },
    { p: [1.75, 0, 0], r: [0.05, -0.45, -0.06] },
  ];
  return (
    <Canvas dpr={[1, 1.75]} frameloop={active ? "always" : "never"} camera={{ position: [0, 0.4, 6], fov: 40 }} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={0.7} />
      <hemisphereLight args={["#fff6ea", "#c4623a", 0.6]} />
      <directionalLight position={[3, 5, 6]} intensity={2.4} color="#fff3e2" />
      <directionalLight position={[-4, 2, 2]} intensity={0.6} color="#8fa98a" />
      <Responsive>
        {journals.map((j, i) => (
          <Float key={j.id} speed={1.4} floatIntensity={0.35} rotationIntensity={0.12}>
            <Journal kind={j.id} title={j.name} position={layout[i].p} rotation={layout[i].r} active={selected === i} onSelect={() => onSelect(i)} />
          </Float>
        ))}
      </Responsive>
      <ContactShadows position={[0, -1.5, 0]} opacity={0.35} scale={10} blur={2.6} far={3} color="#24315e" />
    </Canvas>
  );
}
