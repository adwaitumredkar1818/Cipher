import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import type { MotionValue } from 'motion/react';
import { checkShape, damp, mats, setTubeReveal, Shadowed, shapeRect, shapeRing, smooth, StudioCanvas } from './common';
import { FingerprintSculpture, SculptState } from './fingerprint';
import { milestoneAt, RING_MILESTONES } from '../copy';

const CONVERGE: [number, number] = [0.66, 0.88];
const R = 2.65;
const angle = (i: number) => Math.PI - (i * Math.PI) / (RING_MILESTONES.length - 1);
const markerPos = (i: number) => new THREE.Vector3(Math.cos(angle(i)) * R, 0, Math.sin(angle(i)) * R * 0.82);

/** Engraved icon shapes, one per milestone. */
function iconShapes(i: number): THREE.Shape[] {
  switch (i) {
    case 0: {
      // Reported — speech bubble
      const s = new THREE.Shape();
      s.moveTo(-0.13, -0.06);
      s.lineTo(-0.13, 0.1);
      s.quadraticCurveTo(-0.13, 0.13, -0.1, 0.13);
      s.lineTo(0.1, 0.13);
      s.quadraticCurveTo(0.13, 0.13, 0.13, 0.1);
      s.lineTo(0.13, -0.03);
      s.quadraticCurveTo(0.13, -0.06, 0.1, -0.06);
      s.lineTo(-0.02, -0.06);
      s.lineTo(-0.09, -0.13);
      s.lineTo(-0.08, -0.06);
      s.closePath();
      return [s];
    }
    case 1: // Understood — waveform
      return [0.06, 0.14, 0.22, 0.12, 0.05].map((h, k) => shapeRect(-0.12 + k * 0.055, -h / 2, 0.032, h));
    case 2: {
      // Assessed — magnifier
      const handle = new THREE.Shape();
      handle.moveTo(0.04, -0.06);
      handle.lineTo(0.07, -0.09);
      handle.lineTo(0.14, -0.02 - 0.14);
      handle.lineTo(0.11, -0.19);
      handle.closePath();
      return [shapeRing(0.06, 0.09, -0.02, 0.03), handle];
    }
    case 3: {
      // Assigned — department pillars
      const roof = new THREE.Shape();
      roof.moveTo(-0.14, 0.06);
      roof.lineTo(0, 0.14);
      roof.lineTo(0.14, 0.06);
      roof.closePath();
      return [roof, shapeRect(-0.11, -0.08, 0.035, 0.12), shapeRect(-0.017, -0.08, 0.035, 0.12), shapeRect(0.075, -0.08, 0.035, 0.12), shapeRect(-0.14, -0.13, 0.28, 0.035)];
    }
    case 4: {
      // Processed — gear
      const teeth = Array.from({ length: 8 }, (_, k) => {
        const s = shapeRect(-0.018, 0.085, 0.036, 0.05);
        const pts = s.getPoints().map((p) => p.clone().rotateAround(new THREE.Vector2(0, 0), (k / 8) * Math.PI * 2));
        return new THREE.Shape(pts);
      });
      return [shapeRing(0.04, 0.095), ...teeth];
    }
    default:
      return [checkShape(0.28)];
  }
}

type Lib = ReturnType<typeof useLib>;
function useLib(mobile: boolean) {
  return useMemo(
    () => ({
      ivory: mats.ivory({ color: '#F4EFE6' }),
      stone: mats.sandstone({ color: '#ECE3D3' }),
      gold: mats.brushedGold(),
      polished: mats.polishedGold(),
      navy: mats.navyCeramic(),
      glass: mats.glass(mobile, { thickness: 0.2 }),
    }),
    [mobile]
  );
}

const Milestone: React.FC<{ i: number; lib: Lib; progress: MotionValue<number> }> = ({ i, lib, progress }) => {
  const ref = useRef<THREE.Group>(null);
  const label = useRef<HTMLDivElement>(null);
  const top = useMemo(() => mats.polishedGold({ emissive: new THREE.Color('#F3DAAA'), emissiveIntensity: 0 }), []);
  const icon = useMemo(() => {
    const geo = new THREE.ExtrudeGeometry(iconShapes(i), { depth: 0.02, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.004, bevelSegments: 2 });
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, [i]);
  const pos = useMemo(() => markerPos(i), [i]);

  useFrame((_, dt) => {
    const p = progress.get();
    const lit = p >= milestoneAt(i);
    const current = lit && p < milestoneAt(i + 1) && p < CONVERGE[0];
    if (ref.current) ref.current.position.y = damp(ref.current.position.y, lit ? 0 : -0.42, 4, dt);
    top.emissiveIntensity = damp(top.emissiveIntensity, current ? 0.5 : lit ? 0.12 : 0, 4, dt);
    if (label.current) {
      label.current.style.opacity = lit ? '1' : '0.35';
      label.current.style.borderColor = current ? '#17283E' : lit ? '#D8BD91' : '#E8E4DC';
    }
  });

  return (
    <group position={[pos.x, 0, pos.z]}>
      <group ref={ref} position={[0, -0.42, 0]}>
        <mesh position={[0, 0.19, 0]} material={lib.navy}>
          <cylinderGeometry args={[0.27, 0.3, 0.38, 48]} />
        </mesh>
        <mesh position={[0, 0.39, 0]} material={top}>
          <cylinderGeometry args={[0.25, 0.25, 0.025, 48]} />
        </mesh>
        <mesh position={[0, 0.405, 0]} material={lib.navy}>
          <cylinderGeometry args={[0.215, 0.215, 0.012, 48]} />
        </mesh>
        <mesh geometry={icon} position={[0, 0.412, 0]} material={lib.polished} />
      </group>
      <Html position={[0, -0.05, 0.5]} center zIndexRange={[15, 0]} style={{ pointerEvents: 'none' }}>
        <div ref={label} className="whitespace-nowrap rounded-full border bg-white/95 px-2.5 py-1 font-sans text-[11px] font-semibold text-[#17283E] transition-[border-color,opacity] duration-500">
          <span className="mr-1 font-mono text-[9.5px] text-[#A8895E]">0{i + 1}</span>
          {RING_MILESTONES[i]}
        </div>
      </Html>
    </group>
  );
};

const Finale: React.FC<{ progress: MotionValue<number>; mobile: boolean }> = ({ progress, mobile }) => {
  const lib = useLib(mobile);
  const root = useRef<THREE.Group>(null);
  const print = useRef<THREE.Group>(null);
  const frags = useRef<(THREE.Object3D | null)[]>([]);
  const state = useRef<SculptState>({ rise: 0, glow: 0 });
  const pathT = useRef(0);
  const target = useMemo(() => new THREE.Vector3(0, 1.35, 0.1), []);

  const path = useMemo(() => {
    const pts = Array.from({ length: 80 }, (_, k) => {
      const a = Math.PI - (k / 79) * Math.PI;
      return new THREE.Vector3(Math.cos(a) * R, 0.035, Math.sin(a) * R * 0.82);
    });
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, 0.026, 10, false);
  }, []);
  const threads = useMemo(
    () =>
      RING_MILESTONES.map((_, i) => {
        const a = markerPos(i).setY(0.42);
        const mid = a.clone().lerp(target, 0.5).setY(1.5);
        return new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, target), 60, 0.009, 6, false);
      }),
    [target]
  );
  // Fragments of every earlier chapter: waveform bars, network nodes, evidence panes, department pathways.
  const fragments = useMemo(() => {
    const n = mobile ? 12 : 22;
    return Array.from({ length: n }, (_, k) => {
      const a = (k / n) * Math.PI * 2;
      return {
        kind: k % 4,
        from: new THREE.Vector3(Math.cos(a) * 3.1, 1.4 + ((k * 7) % 5) * 0.22, Math.sin(a) * 1.8 - 0.4),
        delay: (k % 5) * 0.04,
      };
    });
  }, [mobile]);
  const arc = useMemo(() => new THREE.TorusGeometry(0.12, 0.012, 6, 24, Math.PI), []);

  useFrame((s, dt) => {
    const p = progress.get();
    const reached = RING_MILESTONES.filter((_, i) => p >= milestoneAt(i)).length;
    pathT.current = damp(pathT.current, reached / RING_MILESTONES.length, 3, dt);
    setTubeReveal(path, pathT.current);
    const u = smooth(p, CONVERGE[0], CONVERGE[1]);
    threads.forEach((g, i) => setTubeReveal(g, u * 1.5 - i * 0.08));

    state.current.rise = smooth(u, 0.25, 1);
    state.current.glow = u;
    if (print.current) {
      print.current.position.y = -0.9 + u * 2.25;
      print.current.scale.setScalar(0.5 + u * 0.08);
      print.current.rotation.y = Math.sin(s.clock.elapsedTime * 0.3) * 0.12 * u;
    }
    frags.current.forEach((f, k) => {
      if (!f) return;
      const d = fragments[k];
      const local = THREE.MathUtils.clamp((u - d.delay) / 0.75, 0, 1);
      const e = local * local * (3 - 2 * local);
      f.position.lerpVectors(d.from, target, e);
      const appear = smooth(p, CONVERGE[0] - 0.08, CONVERGE[0]);
      f.scale.setScalar(Math.max(0.001, appear * (1 - e)));
      f.rotation.y += dt * 0.8;
    });
    if (root.current) root.current.rotation.y = damp(root.current.rotation.y, -0.08 + p * 0.16, 2, dt);
  });

  return (
    <group ref={root} position={[0, -0.6, 0]}>
      {/* Architectural ivory base */}
      <mesh position={[0, -0.06, 0]} material={lib.ivory}>
        <cylinderGeometry args={[3.45, 3.5, 0.12, 128]} />
      </mesh>
      <mesh position={[0, 0.0, 0]} rotation={[Math.PI / 2, 0, 0]} material={lib.gold}>
        <torusGeometry args={[3.46, 0.012, 8, 200]} />
      </mesh>
      {[
        [1.1, 0.07],
        [0.94, 0.21],
        [0.78, 0.35],
      ].map(([r, y], k) => (
        <group key={k}>
          <mesh position={[0, y, 0]} material={k === 1 ? lib.stone : lib.ivory}>
            <cylinderGeometry args={[r, r + 0.03, 0.14, 96]} />
          </mesh>
          <mesh position={[0, y + 0.07, 0]} rotation={[Math.PI / 2, 0, 0]} material={lib.gold}>
            <torusGeometry args={[r - 0.01, 0.008, 6, 160]} />
          </mesh>
        </group>
      ))}

      <mesh geometry={path} material={lib.gold} />
      {threads.map((g, i) => (
        <mesh key={i} geometry={g} material={lib.polished} />
      ))}
      {RING_MILESTONES.map((_, i) => (
        <Milestone key={i} i={i} lib={lib} progress={progress} />
      ))}

      {fragments.map((f, k) => (
        <group
          key={k}
          ref={(el) => {
            frags.current[k] = el;
          }}
          scale={0.001}
        >
          {f.kind === 0 && (
            <mesh material={lib.gold}>
              <capsuleGeometry args={[0.022, 0.16 + (k % 3) * 0.06, 4, 8]} />
            </mesh>
          )}
          {f.kind === 1 && (
            <mesh material={lib.polished}>
              <sphereGeometry args={[0.06, 16, 16]} />
            </mesh>
          )}
          {f.kind === 2 && <RoundedBox args={[0.24, 0.17, 0.02]} radius={0.015} material={lib.glass} />}
          {f.kind === 3 && <mesh geometry={arc} material={lib.gold} />}
        </group>
      ))}

      {/* The opening fingerprint returns, rising from the plinth */}
      <group ref={print} position={[0, -0.9, 0.05]} scale={0.5}>
        <FingerprintSculpture detail={mobile ? 'low' : 'high'} state={state} />
      </group>
    </group>
  );
};

export default function TimelineRingScene({ active, mobile, progress }: { active: boolean; mobile: boolean; progress: MotionValue<number> }) {
  return (
    <StudioCanvas
      active={active}
      mobile={mobile}
      camera={{ position: [0, 3.2, mobile ? 10.2 : 8.6], fov: 34 }}
      lookAt={[0, 0.55, 0]}
      shadow={{ y: -0.66, scale: 9, opacity: 0.3 }}
      extent={4.5}
    >
      <Shadowed>
        <Finale progress={progress} mobile={mobile} />
      </Shadowed>
    </StudioCanvas>
  );
}
