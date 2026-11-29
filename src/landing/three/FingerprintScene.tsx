import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import type { MotionValue } from 'motion/react';
import { clamp01, damp, easeOut, mats, setTubeReveal, smooth, StudioCanvas, usePointer } from './common';
import { FingerprintSculpture, FP, SculptState, surfaceZ } from './fingerprint';

interface Props {
  active: boolean;
  mobile: boolean;
  /** 0 at the top of the hero → 1 once the hero has scrolled away. */
  progress: MotionValue<number>;
}

/** Subtle ridge lines that extend from the sculpture toward the narrative. */
function useExtensionGeometries(mobile: boolean) {
  return useMemo(() => {
    const angles = mobile ? [-0.35] : [-0.24, -0.56, -0.88];
    return angles.map((a, i) => {
      const x = Math.cos(a) * FP.RX * 0.9;
      const y = Math.sin(a) * FP.RY * 0.9;
      const pts = [
        new THREE.Vector3(x, y, surfaceZ(x, y) + 0.01),
        new THREE.Vector3(x + 0.35, y - 0.12, 0.14),
        new THREE.Vector3(x + 1.25, y - 0.55 - i * 0.1, 0.24),
        new THREE.Vector3(x + 2.4, y - 1.25 - i * 0.18, 0.1),
      ];
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), 96, 0.009, 6, false);
    });
  }, [mobile]);
}

const HeroSculpture: React.FC<{ mobile: boolean; progress: MotionValue<number> }> = ({ mobile, progress }) => {
  const group = useRef<THREE.Group>(null);
  const born = useRef<number | null>(null);
  const state = useRef<SculptState>({ rise: 0, glow: 0 });
  const pointer = usePointer();
  const ext = useExtensionGeometries(mobile);
  const extMat = useMemo(() => mats.polishedGold({ emissive: new THREE.Color('#F2DFBF'), emissiveIntensity: 0.06 }), []);

  useFrame((s, dt) => {
    const g = group.current;
    if (!g) return;
    const t = s.clock.elapsedTime;
    if (born.current === null) born.current = t;
    const since = t - born.current;
    const p = progress.get();

    // Load sequence: ridges are visible immediately and rise cleanly to full height.
    state.current.rise = 0.45 + 0.55 * easeOut((since - 0.1) / 1.4);
    state.current.glow = clamp01((since - 1.0) / 1.0) * 0.65;

    // Restrained three-quarter view, gentle drift, scroll-controlled rotation, subtle parallax.
    g.rotation.y = damp(g.rotation.y, -0.44 + Math.sin(t * 0.08) * 0.04 + p * 0.65 + pointer.current.x * 0.035, 3.2, dt);
    g.rotation.x = damp(g.rotation.x, 0.08 - p * 0.2 - pointer.current.y * 0.025, 3.2, dt);
    g.position.y = damp(g.position.y, 0.05 - p * 0.45, 3.2, dt);

    ext.forEach((geo, i) => setTubeReveal(geo, smooth(p, 0.04 + i * 0.03, 0.55 + i * 0.04)));
  });

  return (
    <group ref={group} position={[0.15, 0.05, 0]} scale={mobile ? 0.92 : 1.02}>
      <FingerprintSculpture detail={mobile ? 'low' : 'high'} state={state} />
      {ext.map((geo, i) => (
        <mesh key={i} geometry={geo} material={extMat} castShadow />
      ))}
    </group>
  );
};

export default function FingerprintScene({ active, mobile, progress }: Props) {
  return (
    <StudioCanvas
      active={active}
      mobile={mobile}
      camera={{ position: [0, 0, 7.6], fov: 32 }}
      shadow={{ y: -1.85, scale: 5.5, opacity: 0.22 }}
      extent={2.6}
    >
      <HeroSculpture mobile={mobile} progress={progress} />
    </StudioCanvas>
  );
}
