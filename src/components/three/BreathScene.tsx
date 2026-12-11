"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { Turtle } from "./Turtle";

/** breath.value: 0 (empty) → 1 (full). Written by the BreathWithTurtle UI. */
export type BreathState = { value: number };

function Rings({ breath }: { breath: React.RefObject<BreathState> }) {
  const a = useRef<THREE.Mesh>(null);
  const b = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const v = breath.current.value;
    a.current?.scale.setScalar(1.6 + v * 1.4);
    b.current?.scale.setScalar(2.1 + v * 1.9);
    if (a.current) (a.current.material as THREE.MeshBasicMaterial).opacity = 0.35 + v * 0.35;
    if (b.current) {
      (b.current.material as THREE.MeshBasicMaterial).opacity = 0.12 + v * 0.18;
      b.current.rotation.z = clock.elapsedTime * 0.05;
    }
  });
  return (
    <group rotation={[-Math.PI / 2.4, 0, 0]} position={[0, -0.5, 0]}>
      <mesh ref={a}>
        <torusGeometry args={[1, 0.012, 8, 128]} />
        <meshBasicMaterial color="#e08a63" transparent />
      </mesh>
      <mesh ref={b}>
        <torusGeometry args={[1, 0.008, 8, 128]} />
        <meshBasicMaterial color="#8fa98a" transparent />
      </mesh>
    </group>
  );
}

function BreathingTurtle({ breath }: { breath: React.RefObject<BreathState> }) {
  const ref = useRef<number>(0);
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    ref.current = breath.current.value;
    if (g.current) {
      g.current.position.y = -0.15 + breath.current.value * 0.35;
      g.current.rotation.y = -0.55 + Math.sin(clock.elapsedTime * 0.2) * 0.25;
      g.current.rotation.x = 0.35 - breath.current.value * 0.12;
    }
  });
  return (
    <group ref={g}>
      <Turtle breath={ref} speed={0.45} />
    </group>
  );
}

export default function BreathScene({ breath, active }: { breath: React.RefObject<BreathState>; active: boolean }) {
  return (
    <Canvas dpr={[1, 1.75]} frameloop={active ? "always" : "never"} gl={{ alpha: true, antialias: true }} camera={{ position: [0, 1.6, 6.2], fov: 38 }}>
      <ambientLight intensity={0.6} />
      <hemisphereLight args={["#fbf6ef", "#24315e", 1]} />
      <directionalLight position={[2, 6, 4]} intensity={2.2} color="#fff1dc" />
      <Float speed={1} floatIntensity={0.3} rotationIntensity={0.1}>
        <BreathingTurtle breath={breath} />
      </Float>
      <Rings breath={breath} />
      <Sparkles count={50} scale={[7, 5, 5]} size={2.4} speed={0.2} color="#f5ecdf" opacity={0.6} />
    </Canvas>
  );
}
