"use client";

import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, OrbitControls } from "@react-three/drei";
import { Suspense, useState } from "react";
import { useTheme } from "next-themes";
import { FINISHES, RingModel, STONES, type MetalFinish, type StoneVariant } from "./ring-model";
import { cn } from "@/lib/utils";

const ENVIRONMENTS = ["studio", "night", "daylight"] as const;
type EnvironmentKey = (typeof ENVIRONMENTS)[number];

const ENV_LABELS: Record<EnvironmentKey, string> = {
  studio: "Studio",
  night: "Night",
  daylight: "Daylight",
};

export default function Scene({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const { resolvedTheme } = useTheme();
  const dark = resolvedTheme !== "light";
  const [finish, setFinish] = useState<MetalFinish>("silver");
  const [stone, setStone] = useState<StoneVariant>("smoky");
  const [env, setEnv] = useState<EnvironmentKey>("studio");
  // Visitors who asked for reduced motion get a still scene they can orbit by hand.
  const [autoRotate, setAutoRotate] = useState(!reducedMotion);
  const [resetKey, setResetKey] = useState(0);

  const preset = env === "night" ? "night" : env === "daylight" ? "apartment" : "studio";

  return (
    <div
      className="relative overflow-hidden"
      style={{ background: dark ? "#0e0e0e" : "#f2ece1", border: "1px solid var(--line)" }}
    >
      <div className="relative aspect-[4/3] w-full touch-pan-y sm:aspect-[16/11]">
        <Canvas
          key={resetKey}
          dpr={[1, 1.8]}
          gl={{ antialias: true, powerPreference: "high-performance" }}
          camera={{ position: [0, 0.4, 3.1], fov: 42 }}
          onCreated={({ gl }) => {
            gl.toneMappingExposure = 1.05;
          }}
        >
          <color attach="background" args={[dark ? "#0e0e0e" : "#f2ece1"]} />
          <ambientLight intensity={dark ? 0.25 : 0.55} />
          <directionalLight position={[3, 4, 3]} intensity={dark ? 1.6 : 2.1} color="#fff6e7" />
          <directionalLight position={[-3, 1, -2]} intensity={0.5} color="#cfd7e6" />

          <Suspense fallback={null}>
            <group position={[0, -0.25, 0]}>
              <RingModel finish={finish} stone={stone} autoRotate={autoRotate} />
            </group>
            <Environment preset={preset} background={false} />
            <ContactShadows
              position={[0, -1.22, 0]}
              opacity={dark ? 0.55 : 0.35}
              scale={6}
              blur={2.6}
              far={2.4}
              color="#000000"
            />
          </Suspense>

          <OrbitControls
            makeDefault
            enablePan={false}
            minDistance={1.9}
            maxDistance={4.6}
            minPolarAngle={Math.PI * 0.22}
            maxPolarAngle={Math.PI * 0.68}
            autoRotate={false}
            enableDamping
            dampingFactor={0.08}
          />
        </Canvas>
      </div>

      {/* controls */}
      <div className="grid gap-4 border-t p-4 sm:p-5" style={{ borderColor: "var(--line)" }}>
        <ControlRow label="Metal finish">
          {(Object.keys(FINISHES) as MetalFinish[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setFinish(key)}
              aria-pressed={finish === key}
              className={cn(
                "flex items-center gap-2 border px-2.5 py-1.5 text-[0.62rem] tracking-wide transition-colors",
                finish === key ? "border-[var(--accent)] text-[var(--accent)]" : "border-[var(--line)] text-[var(--muted)] hover:text-[var(--ink)]",
              )}
            >
              <span className="size-2.5 rounded-full border" style={{ background: FINISHES[key].swatch, borderColor: "var(--line-strong)" }} />
              {FINISHES[key].label}
            </button>
          ))}
        </ControlRow>

        <ControlRow label="Stone">
          {(Object.keys(STONES) as StoneVariant[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setStone(key)}
              aria-pressed={stone === key}
              className={cn(
                "flex items-center gap-2 border px-2.5 py-1.5 text-[0.62rem] tracking-wide transition-colors",
                stone === key ? "border-[var(--accent)] text-[var(--accent)]" : "border-[var(--line)] text-[var(--muted)] hover:text-[var(--ink)]",
              )}
            >
              <span className="size-2.5 rotate-45 border" style={{ background: STONES[key].swatch, borderColor: "var(--line-strong)" }} />
              {STONES[key].label}
            </button>
          ))}
        </ControlRow>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <ControlRow label="Lighting" inline>
            {ENVIRONMENTS.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setEnv(key)}
                aria-pressed={env === key}
                className={cn(
                  "border px-2.5 py-1.5 text-[0.62rem] tracking-wide transition-colors",
                  env === key ? "border-[var(--accent)] text-[var(--accent)]" : "border-[var(--line)] text-[var(--muted)] hover:text-[var(--ink)]",
                )}
              >
                {ENV_LABELS[key]}
              </button>
            ))}
          </ControlRow>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAutoRotate((value) => !value)}
              aria-pressed={autoRotate}
              className={cn(
                "border px-2.5 py-1.5 text-[0.62rem] tracking-wide transition-colors",
                autoRotate ? "border-[var(--accent)] text-[var(--accent)]" : "border-[var(--line)] text-[var(--muted)]",
              )}
            >
              {autoRotate ? "Rotating" : "Paused"}
            </button>
            <button
              type="button"
              onClick={() => setResetKey((key) => key + 1)}
              className="border px-2.5 py-1.5 text-[0.62rem] tracking-wide text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
              style={{ borderColor: "var(--line)" }}
            >
              Reset camera
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ControlRow({
  label,
  children,
  inline,
}: {
  label: string;
  children: React.ReactNode;
  inline?: boolean;
}) {
  return (
    <div className={inline ? "flex items-center gap-2" : "flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3"}>
      <p className="shrink-0 text-[0.58rem] uppercase tracking-[0.2em] text-[var(--muted)]">{inline ? "" : label}</p>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}
