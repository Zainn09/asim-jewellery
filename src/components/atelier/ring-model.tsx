"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export type MetalFinish = "silver" | "gold" | "rose" | "obsidian";
export type StoneVariant = "smoky" | "moonstone" | "onyx" | "none";

export const FINISHES: Record<MetalFinish, { label: string; colour: string; roughness: number; metalness: number; swatch: string }> = {
  silver: { label: "Sterling Silver", colour: "#e6e6e3", roughness: 0.16, metalness: 1, swatch: "#d8d8d4" },
  gold: { label: "Champagne Gold", colour: "#e0c48c", roughness: 0.18, metalness: 1, swatch: "#d6b779" },
  rose: { label: "Rose Gold", colour: "#d9a793", roughness: 0.2, metalness: 1, swatch: "#c58d80" },
  obsidian: { label: "Blackened Silver", colour: "#3b3a38", roughness: 0.3, metalness: 0.9, swatch: "#3b3a38" },
};

export const STONES: Record<StoneVariant, { label: string; colour: string; roughness: number; transmission?: number; swatch: string }> = {
  smoky: { label: "Smoky Quartz", colour: "#b59a83", roughness: 0.05, transmission: 0.35, swatch: "#b59a83" },
  moonstone: { label: "Moonstone", colour: "#eae7de", roughness: 0.1, transmission: 0.2, swatch: "#eae7de" },
  onyx: { label: "Black Onyx", colour: "#151515", roughness: 0.14, swatch: "#151515" },
  none: { label: "No stone", colour: "#000000", roughness: 1, swatch: "#6b645a" },
};

/**
 * A demonstration ring — not a model of a specific catalogue piece.
 * Band is a lathed torus, the setting a swept cup, the stone a cut brilliant.
 * Geometry is generated in code so no GLB download is needed; swap in a real
 * GLB by passing `modelUrl` (see AtelierViewer).
 */
export function RingModel({
  finish,
  stone,
  autoRotate,
}: {
  finish: MetalFinish;
  stone: StoneVariant;
  autoRotate: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const metal = FINISHES[finish];
  const gem = STONES[stone];

  const bandGeometry = useMemo(() => {
    // Organic band profile: a ring tube whose radius breathes slightly,
    // which reads as hand-forged rather than machined.
    const curve = new THREE.CatmullRomCurve3(
      Array.from({ length: 64 }, (_, i) => {
        const t = (i / 64) * Math.PI * 2;
        const wobble = 1 + Math.sin(t * 3) * 0.012 + Math.cos(t * 5) * 0.006;
        return new THREE.Vector3(Math.cos(t) * 0.78 * wobble, Math.sin(t) * 0.78 * wobble, 0);
      }),
      true,
    );
    return new THREE.TubeGeometry(curve, 220, 0.075, 18, true);
  }, []);

  const gemGeometry = useMemo(() => {
    // Brilliant-cut approximation: a table, a crown of facets and a pavilion.
    const geometry = new THREE.ConeGeometry(0.19, 0.3, 8, 1);
    geometry.translate(0, -0.15, 0);
    return geometry;
  }, []);

  useFrame((_, delta) => {
    if (!group.current || !autoRotate) return;
    group.current.rotation.y += delta * 0.35;
  });

  return (
    <group ref={group} rotation={[0.18, 0, -0.08]} scale={1.15}>
      <mesh geometry={bandGeometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={metal.colour}
          metalness={metal.metalness}
          roughness={metal.roughness}
          clearcoat={0.6}
          clearcoatRoughness={0.25}
          envMapIntensity={1.35}
        />
      </mesh>

      {/* setting cup */}
      <group position={[0, 0.8, 0]}>
        <mesh castShadow>
          <latheGeometry
            args={[
              [
                new THREE.Vector2(0.001, -0.1),
                new THREE.Vector2(0.16, -0.06),
                new THREE.Vector2(0.21, 0.02),
                new THREE.Vector2(0.19, 0.09),
                new THREE.Vector2(0.12, 0.11),
              ],
              48,
            ]}
          />
          <meshPhysicalMaterial
            color={metal.colour}
            metalness={metal.metalness}
            roughness={Math.min(1, metal.roughness + 0.05)}
            clearcoat={0.5}
            envMapIntensity={1.2}
          />
        </mesh>

        {stone !== "none" && (
          <mesh geometry={gemGeometry} position={[0, 0.15, 0]} rotation={[Math.PI, 0.35, 0]} castShadow>
            <meshPhysicalMaterial
              color={gem.colour}
              metalness={0.05}
              roughness={gem.roughness}
              transmission={gem.transmission ?? 0}
              thickness={0.6}
              ior={1.6}
              clearcoat={1}
              clearcoatRoughness={0.05}
              envMapIntensity={1.6}
            />
          </mesh>
        )}
      </group>
    </group>
  );
}
