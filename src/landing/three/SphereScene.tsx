import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import { checkShape, damp, mats, setTubeReveal, Shadowed, shieldShape, StudioCanvas } from './common';
import { FingerprintSculpture, SculptState } from './fingerprint';

interface Props {
  active: boolean;
  mobile: boolean;
  /** 0–5 modules activate in turn; 6 → the engine resolves a structured grievance. */
  step: number;
  modules: string[];
}

type M = ReturnType<typeof useLibrary>;
function useLibrary(mobile: boolean) {
  return useMemo(
    () => ({
      gold: mats.brushedGold(),
      polished: mats.polishedGold(),
      navy: mats.navyCeramic(),
      ivory: mats.ivory(),
      paper: mats.paper(),
      glass: mats.glass(mobile, { thickness: 0.9 }),
      seg: mobile ? 0.5 : 1,
    }),
    [mobile]
  );
}

/* 01 — Language understanding: sculpted acoustic waveform rings */
const LanguageModule: React.FC<{ m: M }> = ({ m }) => {
  const ref = useRef<THREE.Group>(null);
  const rings = useMemo(
    () =>
      [0.46, 0.35, 0.24].map((r, k) => {
        const pts: THREE.Vector3[] = [];
        for (let i = 0; i < 160; i++) {
          const a = (i / 160) * Math.PI * 2;
          const rr = r + 0.045 * Math.sin(a * (7 + k * 2) + k) * (1 - k * 0.2);
          pts.push(new THREE.Vector3(Math.cos(a) * rr, Math.sin(a) * rr, 0.035 * Math.sin(a * 5 + k)));
        }
        return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), Math.round(220 * m.seg), 0.02 - k * 0.003, 8, true);
      }),
    [m.seg]
  );
  useFrame((s) => {
    if (ref.current) ref.current.rotation.z = s.clock.elapsedTime * 0.12;
  });
  return (
    <group ref={ref}>
      {rings.map((g, i) => (
        <mesh key={i} geometry={g} material={i === 1 ? m.navy : m.gold} />
      ))}
      <mesh material={m.navy}>
        <sphereGeometry args={[0.08, 24, 24]} />
      </mesh>
    </group>
  );
};

/* 02 — Classification: branching geometric structure */
const ClassificationModule: React.FC<{ m: M }> = ({ m }) => {
  const parts = useMemo(() => {
    const out: { pos: THREE.Vector3; quat: THREE.Quaternion; len: number; end: THREE.Vector3; depth: number }[] = [];
    const up = new THREE.Vector3(0, 1, 0);
    const grow = (start: THREE.Vector3, dir: THREE.Vector3, len: number, depth: number) => {
      const end = start.clone().addScaledVector(dir, len);
      out.push({ pos: start.clone().lerp(end, 0.5), quat: new THREE.Quaternion().setFromUnitVectors(up, dir), len, end, depth });
      if (depth >= 2) return;
      const axis = new THREE.Vector3(Math.cos(depth * 1.57), 0, Math.sin(depth * 1.57));
      [-1, 1].forEach((sgn) => grow(end, dir.clone().applyAxisAngle(axis, sgn * 0.62).normalize(), len * 0.72, depth + 1));
    };
    grow(new THREE.Vector3(0, -0.45, 0), up.clone(), 0.34, 0);
    return out;
  }, []);
  return (
    <group>
      {parts.map((p, i) => (
        <group key={i}>
          <mesh position={p.pos} quaternion={p.quat} material={m.navy}>
            <cylinderGeometry args={[0.026 - p.depth * 0.006, 0.03 - p.depth * 0.006, p.len, 12]} />
          </mesh>
          <mesh position={p.end} material={p.depth === 2 ? m.polished : m.gold}>
            {p.depth === 2 ? <octahedronGeometry args={[0.07, 0]} /> : <sphereGeometry args={[0.045, 16, 16]} />}
          </mesh>
        </group>
      ))}
    </group>
  );
};

/* 03 — Policy validation: precision-engineered shield */
const PolicyModule: React.FC<{ m: M }> = ({ m }) => {
  const g = useMemo(() => {
    const body = new THREE.ExtrudeGeometry(shieldShape(0.62, 0.76), { depth: 0.1, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelSegments: 4 });
    body.center();
    const rim = new THREE.ExtrudeGeometry(shieldShape(0.7, 0.86), { depth: 0.04, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2 });
    rim.center();
    const check = new THREE.ExtrudeGeometry(checkShape(0.38), { depth: 0.03, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 2 });
    check.center();
    return { body, rim, check };
  }, []);
  return (
    <group>
      <mesh geometry={g.rim} material={m.gold} position={[0, 0, -0.05]} />
      <mesh geometry={g.body} material={m.navy} />
      <mesh geometry={g.check} material={m.polished} position={[0, 0.02, 0.09]} />
    </group>
  );
};

/* 04 — Historical knowledge retrieval: layered documents */
const KnowledgeModule: React.FC<{ m: M }> = ({ m }) => (
  <group rotation={[0, 0, -0.08]}>
    {[0, 1, 2, 3].map((i) => (
      <group key={i} position={[(i - 1.5) * 0.06, (i - 1.5) * 0.045, (i - 1.5) * 0.075]} rotation={[0, 0, (i - 1.5) * 0.05]}>
        {i === 3 && (
          <RoundedBox args={[0.6, 0.78, 0.012]} radius={0.02} position={[0, 0, -0.02]} material={m.gold} />
        )}
        <RoundedBox args={[0.56, 0.74, 0.024]} radius={0.02} material={m.paper} />
        {i === 3 &&
          [0.38, 0.3, 0.36, 0.22, 0.32].map((w, k) => (
            <mesh key={k} position={[-0.2 + w / 2, 0.24 - k * 0.1, 0.014]} material={k === 0 ? m.navy : m.gold}>
              <boxGeometry args={[w, k === 0 ? 0.035 : 0.018, 0.006]} />
            </mesh>
          ))}
      </group>
    ))}
  </group>
);

/* 05 — Duplicate detection: two intersecting CIPHER fingerprints */
const DuplicateModule: React.FC = () => {
  const state = useRef<SculptState>({ rise: 1, glow: 0.6 });
  return (
    <group scale={0.24}>
      <group position={[-0.55, 0, 0]} rotation={[0, 0.55, 0]}>
        <FingerprintSculpture detail="low" state={state} />
      </group>
      <group position={[0.55, 0, 0.2]} rotation={[0, -0.55, 0]}>
        <FingerprintSculpture detail="low" state={state} />
      </group>
    </group>
  );
};

/* 06 — Priority and SLA prediction: radial clock mechanism */
const ClockModule: React.FC<{ m: M }> = ({ m }) => {
  const gear = useRef<THREE.Group>(null);
  const hand = useRef<THREE.Mesh>(null);
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    if (gear.current) gear.current.rotation.z = -t * 0.15;
    if (hand.current) hand.current.rotation.z = -t * 0.5;
  });
  return (
    <group>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={m.navy}>
        <cylinderGeometry args={[0.4, 0.4, 0.07, 64]} />
      </mesh>
      <mesh material={m.gold} position={[0, 0, 0.02]}>
        <torusGeometry args={[0.41, 0.022, 12, 96]} />
      </mesh>
      <group ref={gear} position={[0, 0, -0.02]}>
        {Array.from({ length: 28 }, (_, i) => {
          const a = (i / 28) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0]} rotation={[0, 0, a]} material={m.gold}>
              <boxGeometry args={[0.07, 0.04, 0.05]} />
            </mesh>
          );
        })}
      </group>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.32, Math.sin(a) * 0.32, 0.04]} rotation={[0, 0, a]} material={m.polished}>
            <boxGeometry args={[i % 3 === 0 ? 0.08 : 0.045, 0.014, 0.012]} />
          </mesh>
        );
      })}
      <mesh ref={hand} material={m.polished} position={[0, 0, 0.05]}>
        <boxGeometry args={[0.03, 0.5, 0.012]} />
      </mesh>
      <mesh rotation={[0, 0, 0.9]} material={m.gold} position={[0, 0, 0.055]}>
        <boxGeometry args={[0.03, 0.32, 0.012]} />
      </mesh>
      <mesh material={m.polished} position={[0, 0, 0.06]}>
        <sphereGeometry args={[0.035, 16, 16]} />
      </mesh>
    </group>
  );
};

const R = 2.25;
const modulePos = (i: number) => {
  const a = Math.PI / 2 - (i * Math.PI) / 3;
  return new THREE.Vector3(Math.cos(a) * R * 1.08, Math.sin(a) * R * 0.86, (i % 2 === 0 ? 0.35 : -0.25));
};

const ModuleSlot: React.FC<{ i: number; name: string; step: number; m: M; mobile: boolean }> = ({ i, name, step, m, mobile }) => {
  const holder = useRef<THREE.Group>(null);
  const pulse = useRef<THREE.Mesh>(null);
  const reveal = useRef(0);
  const pos = useMemo(() => modulePos(i), [i]);
  const { geo, curve } = useMemo(() => {
    const end = pos.clone().normalize().multiplyScalar(0.92);
    const mid = pos.clone().lerp(end, 0.5).add(new THREE.Vector3(0, 0, 0.55));
    const c = new THREE.QuadraticBezierCurve3(pos.clone().multiplyScalar(0.84), mid, end);
    return { geo: new THREE.TubeGeometry(c, 64, 0.011, 6, false), curve: c };
  }, [pos]);
  const shown = step >= i;
  const current = step === i;

  useFrame((s, dt) => {
    const t = s.clock.elapsedTime;
    const h = holder.current;
    if (h) {
      const sc = damp(h.scale.x, shown ? (current ? 1.12 : 1) : 0.001, 4, dt);
      h.scale.setScalar(sc);
      h.rotation.y = Math.sin(t * 0.4 + i) * 0.22;
      h.position.y = pos.y + Math.sin(t * 0.6 + i) * 0.03;
    }
    reveal.current = damp(reveal.current, shown ? 1 : 0, 2.5, dt);
    setTubeReveal(geo, reveal.current);
    if (pulse.current) {
      pulse.current.visible = reveal.current > 0.95;
      pulse.current.position.copy(curve.getPoint((t * 0.45 + i * 0.17) % 1));
    }
  });

  return (
    <>
      <mesh geometry={geo} material={m.polished} />
      <mesh ref={pulse} visible={false}>
        <sphereGeometry args={[0.035, 12, 12]} />
        <meshStandardMaterial color="#FFF3DD" emissive="#F3D9A8" emissiveIntensity={1.4} />
      </mesh>
      <group ref={holder} position={pos} scale={0.001}>
        {i === 0 && <LanguageModule m={m} />}
        {i === 1 && <ClassificationModule m={m} />}
        {i === 2 && <PolicyModule m={m} />}
        {i === 3 && <KnowledgeModule m={m} />}
        {i === 4 && <DuplicateModule />}
        {i === 5 && <ClockModule m={m} />}
      </group>
      <Html position={[pos.x, pos.y - 0.68, pos.z]} center zIndexRange={[15, 0]} style={{ pointerEvents: 'none' }}>
        <div
          style={{ opacity: shown ? 1 : 0.35, transition: 'opacity 500ms ease' }}
          className={`whitespace-nowrap rounded-full border px-2.5 py-1 font-sans font-semibold ${mobile ? 'text-[10px]' : 'text-[11px]'} ${
            current ? 'border-[#17283E] bg-[#17283E] text-white' : 'border-[#E0D5C2] bg-white/95 text-[#17283E]'
          }`}
        >
          <span className="mr-1 font-mono text-[9.5px] opacity-70">0{i + 1}</span>
          {name}
        </div>
      </Html>
    </>
  );
};

const Engine: React.FC<Omit<Props, 'active'>> = ({ mobile, step, modules }) => {
  const m = useLibrary(mobile);
  const root = useRef<THREE.Group>(null);
  const core = useRef<THREE.Group>(null);
  const glowMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#FFF4E2', emissive: '#F2D7A6', emissiveIntensity: 0, roughness: 0.4 }), []);
  const light = useRef<THREE.PointLight>(null);
  const plates = useRef<(THREE.Group | null)[]>([]);
  const resolved = step >= modules.length;
  const energy = Math.min(1, (step + 1) / (modules.length + 1));

  useFrame((s, dt) => {
    const t = s.clock.elapsedTime;
    if (root.current) root.current.rotation.y = damp(root.current.rotation.y, -0.22 + step * 0.03, 2, dt);
    if (core.current) {
      core.current.rotation.y = t * 0.2;
      core.current.rotation.x = Math.sin(t * 0.3) * 0.2;
    }
    glowMat.emissiveIntensity = damp(glowMat.emissiveIntensity, resolved ? 1.6 : energy * 0.5, 2.5, dt);
    if (light.current) light.current.intensity = damp(light.current.intensity, resolved ? 3 : energy, 2.5, dt);
    plates.current.forEach((p, i) => {
      if (!p) return;
      const k = resolved ? 1 : 0;
      p.position.z = damp(p.position.z, k * (1.25 + i * 0.16), 3 - i * 0.4, dt);
      p.position.y = damp(p.position.y, k * (-0.15 + i * 0.12), 3 - i * 0.4, dt);
      p.scale.setScalar(Math.max(0.001, damp(p.scale.x, k, 3 - i * 0.4, dt)));
    });
  });

  return (
    <group ref={root} position={[0, 0.05, 0]}>
      {/* Central optical sphere */}
      <mesh material={m.glass} castShadow>
        <sphereGeometry args={[0.9, mobile ? 40 : 96, mobile ? 40 : 96]} />
      </mesh>
      <group ref={core}>
        <mesh material={glowMat}>
          <icosahedronGeometry args={[0.32, mobile ? 3 : 6]} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation={[Math.PI / 2 + i * 0.55, i * 0.8, 0]} material={i === 1 ? m.navy : m.gold}>
            <torusGeometry args={[0.5 + i * 0.06, 0.012, 10, 120]} />
          </mesh>
        ))}
      </group>
      <pointLight ref={light} color="#FFE7C2" intensity={0} distance={4} decay={2} />

      {/* Structured grievance representation emerging toward the viewer */}
      {[0, 1, 2].map((i) => (
        <group
          key={i}
          ref={(el) => {
            plates.current[i] = el;
          }}
          scale={0.001}
          rotation={[0.1, -0.2, 0]}
        >
          <RoundedBox args={[1.2 - i * 0.1, 0.74 - i * 0.08, 0.04]} radius={0.03} smoothness={3} material={i === 0 ? m.navy : i === 1 ? m.paper : m.polished} />
        </group>
      ))}

      {modules.map((name, i) => (
        <ModuleSlot key={name} i={i} name={name} step={step} m={m} mobile={mobile} />
      ))}
    </group>
  );
};

export default function SphereScene(props: Props) {
  return (
    <StudioCanvas
      active={props.active}
      mobile={props.mobile}
      camera={{ position: [0, 0.3, props.mobile ? 11.5 : 10.2], fov: 34 }}
      shadow={{ y: -3.0, scale: 11, opacity: 0.22 }}
      extent={4}
    >
      <Shadowed>
        <Engine mobile={props.mobile} step={props.step} modules={props.modules} />
      </Shadowed>
    </StudioCanvas>
  );
}
