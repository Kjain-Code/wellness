"use client";

import { useMemo, useRef } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import * as THREE from "three";
import { shellTexture, skinTexture } from "./textures";

type Props = ThreeElements["group"] & {
  /** flap speed multiplier */
  speed?: number;
  /** 0..1 — swells the shell, used by the breathing exercise */
  breath?: React.RefObject<number>;
  phase?: number;
};

/**
 * A fully procedural sea turtle: block-printed shell, dabu-spotted skin,
 * and flippers driven by a simple swim cycle. Faces +Z.
 */
export function Turtle({ speed = 1, breath, phase = 0, ...props }: Props) {
  const fl = useRef<THREE.Group>(null);
  const fr = useRef<THREE.Group>(null);
  const bl = useRef<THREE.Group>(null);
  const br = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const shell = useRef<THREE.Group>(null);

  const flippers = useMemo(() => ({ front: flipperGeometry(1.5, 0.55), rear: flipperGeometry(0.62, 0.26) }), []);

  const mats = useMemo(() => {
    const skinMap = skinTexture();
    return {
      shell: new THREE.MeshPhysicalMaterial({ map: shellTexture(), roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.35 }),
      skin: new THREE.MeshPhysicalMaterial({ map: skinMap, roughness: 0.62, color: "#e6e2cc", sheen: 0.6, sheenColor: new THREE.Color("#f2b896"), sheenRoughness: 0.5 }),
      plastron: new THREE.MeshStandardMaterial({ color: "#eadcc6", roughness: 0.8 }),
      rim: new THREE.MeshStandardMaterial({ color: "#c4623a", roughness: 0.6 }),
      eye: new THREE.MeshStandardMaterial({ color: "#141c3a", roughness: 0.15, metalness: 0.2 }),
      glint: new THREE.MeshBasicMaterial({ color: "#ffffff" }),
    };
  }, []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime * speed + phase;
    const stroke = Math.sin(t * 1.6);
    if (fl.current && fr.current) {
      fl.current.rotation.z = 0.15 + stroke * 0.45;
      fr.current.rotation.z = -0.15 - stroke * 0.45;
      fl.current.rotation.y = 0.35 + Math.cos(t * 1.6) * 0.3;
      fr.current.rotation.y = -0.35 - Math.cos(t * 1.6) * 0.3;
    }
    if (bl.current && br.current) {
      bl.current.rotation.z = Math.sin(t * 1.6 + 1.2) * 0.2;
      br.current.rotation.z = -Math.sin(t * 1.6 + 1.2) * 0.2;
    }
    if (head.current) {
      head.current.rotation.y = Math.sin(t * 0.5) * 0.18;
      head.current.rotation.x = Math.sin(t * 0.8) * 0.06 - 0.05;
    }
    if (body.current) {
      body.current.position.y = Math.sin(t * 1.6 - 0.8) * 0.06;
      body.current.rotation.x = Math.sin(t * 1.6 - 0.8) * 0.03;
    }
    if (shell.current && breath) {
      const b = breath.current ?? 0;
      shell.current.scale.set(1 + b * 0.08, 1 + b * 0.22, 1 + b * 0.05);
    }
  });

  return (
    <group {...props}>
      <group ref={body}>
        <group ref={shell}>
          {/* carapace */}
          <mesh material={mats.shell} scale={[1.05, 0.46, 1.32]} castShadow>
            <sphereGeometry args={[1, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
          </mesh>
          {/* stamped rim */}
          <mesh material={mats.rim} rotation={[Math.PI / 2, 0, 0]} scale={[1.05, 1.32, 1]}>
            <torusGeometry args={[1, 0.05, 12, 96]} />
          </mesh>
        </group>
        {/* plastron */}
        <mesh material={mats.plastron} scale={[0.98, 0.18, 1.24]}>
          <sphereGeometry args={[1, 48, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
        </mesh>

        {/* head */}
        <group ref={head} position={[0, 0.02, 1.22]}>
          <mesh material={mats.skin} position={[0, 0, 0.18]} scale={[0.3, 0.25, 0.42]}>
            <sphereGeometry args={[1, 32, 24]} />
          </mesh>
          <mesh material={mats.skin} position={[0, 0.05, 0.55]} scale={[0.36, 0.3, 0.42]}>
            <sphereGeometry args={[1, 32, 24]} />
          </mesh>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.25, 0.14, 0.72]}>
              <mesh material={mats.eye} scale={0.075}>
                <sphereGeometry args={[1, 16, 16]} />
              </mesh>
              <mesh material={mats.glint} position={[s * 0.015, 0.03, 0.06]} scale={0.022}>
                <sphereGeometry args={[1, 8, 8]} />
              </mesh>
            </group>
          ))}
        </group>

        {/* front flippers */}
        {[
          { ref: fl, s: 1 },
          { ref: fr, s: -1 },
        ].map(({ ref, s }) => (
          <group key={`f${s}`} ref={ref} position={[s * 0.82, -0.04, 0.62]}>
            <mesh material={mats.skin} geometry={flippers.front} position={[0, 0, 0.05]} rotation={[0, s * 0.22, 0]} scale={[s, 1, 1]} />
          </group>
        ))}

        {/* rear flippers */}
        {[
          { ref: bl, s: 1 },
          { ref: br, s: -1 },
        ].map(({ ref, s }) => (
          <group key={`b${s}`} ref={ref} position={[s * 0.6, -0.05, -1.0]}>
            <mesh material={mats.skin} geometry={flippers.rear} position={[0, 0, 0]} rotation={[0, s * 0.85, 0]} scale={[s, 1, 1]} />
          </group>
        ))}

        {/* tail */}
        <mesh material={mats.skin} position={[0, -0.03, -1.38]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.1, 0.25, 0.07]}>
          <coneGeometry args={[1, 1, 12]} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * A swept, bevelled flipper: rounded root, curved leading edge sweeping back
 * to a pointed tip. Built along +X, lying flat in the XZ plane.
 */
function flipperGeometry(span: number, chord: number) {
  const s = new THREE.Shape();
  s.moveTo(0, -chord * 0.55);
  s.bezierCurveTo(span * 0.3, -chord * 1.05, span * 0.72, -chord * 0.75, span, chord * 0.55);
  s.bezierCurveTo(span * 0.8, chord * 0.72, span * 0.42, chord * 0.42, 0, chord * 0.55);
  s.quadraticCurveTo(-chord * 0.25, 0, 0, -chord * 0.55);
  const depth = 0.035;
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.035, bevelSize: chord * 0.12, bevelSegments: 4, curveSegments: 28 });
  g.translate(0, 0, -depth / 2);
  g.rotateX(-Math.PI / 2);
  g.computeVertexNormals();
  return g;
}
