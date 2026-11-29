import React, { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import type { MotionValue } from 'motion/react';
import { Calendar, MapPin, Tag } from 'lucide-react';
import { damp, mats, smooth, StudioCanvas, usePointer } from './common';
import { PhoneDisplay } from './phoneScreen';

export interface PhoneDialogue {
  citizen: string;
  cipher: string;
  lang: string;
}

interface Props {
  active: boolean;
  mobile: boolean;
  progress: MotionValue<number>;
  /** 0 enter/activate · 1 microphone · 2 transcript · 3 follow-up · 4 structured card */
  step: number;
  dialogue: PhoneDialogue;
  photo: string;
}


const GrievanceCard: React.FC<{ show: boolean }> = ({ show }) => (
  <div
    style={{ width: 250, opacity: show ? 1 : 0, transition: 'opacity 600ms ease' }}
    className="rounded-2xl border border-[#D8BD91] bg-white p-4 font-sans shadow-[0_34px_70px_-28px_rgba(23,40,62,0.55)]"
  >
    <div className="flex items-center justify-between">
      <span className="font-mono text-[10px] tracking-wider text-[#697586]">STRUCTURED GRIEVANCE</span>
      <span className="rounded border border-[#287B69]/25 bg-[#EDF6F4] px-1.5 font-mono text-[9px] text-[#287B69]">DRAFT</span>
    </div>
    {[
      { icon: <Tag className="h-3 w-3" />, k: 'Incident', v: 'Phone theft', tag: 'Proposed', tone: 'text-[#8A6836]' },
      { icon: <Calendar className="h-3 w-3" />, k: 'When', v: 'Yesterday', tag: 'From citizen', tone: 'text-[#287B69]' },
      { icon: <MapPin className="h-3 w-3" />, k: 'Where', v: 'Bus stop', tag: 'Asking…', tone: 'text-[#697586]' },
    ].map((f) => (
      <div key={f.k} className="mt-2 flex items-center justify-between rounded-lg bg-[#F8F7F3] px-2.5 py-1.5">
        <span className="flex items-center gap-1.5 text-[11px] text-[#697586]">
          <span className="text-[#B38B52]">{f.icon}</span>
          {f.k}
        </span>
        <span className="text-right">
          <span className="block text-[12px] font-semibold text-[#17283E]">{f.v}</span>
          <span className={`block font-mono text-[9px] ${f.tone}`}>{f.tag}</span>
        </span>
      </div>
    ))}
  </div>
);

const Device: React.FC<Omit<Props, 'active' | 'photo'>> = ({ mobile, progress, step, dialogue }) => {
  const group = useRef<THREE.Group>(null);
  const card = useRef<THREE.Group>(null);
  const enter = useRef(0);
  const cardT = useRef(0);
  const pointer = usePointer();
  const [awake, setAwake] = useState(false);
  const m = useMemo(
    () => ({
      frame: mats.brushedGold({ color: '#D9CAB0', roughness: 0.28, anisotropy: 0.85 }),
      glass: new THREE.MeshPhysicalMaterial({ color: '#0B1522', roughness: 0.06, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.03 }),
      back: mats.brushedGold({ color: '#D4C3A6', roughness: 0.45 }),
      lens: new THREE.MeshPhysicalMaterial({ color: '#0E1624', roughness: 0.05, metalness: 0.4, clearcoat: 1 }),
      ring: mats.polishedGold({ color: '#CBB794' }),
    }),
    []
  );

  useFrame((s, dt) => {
    const g = group.current;
    if (!g) return;
    const t = s.clock.elapsedTime;
    const p = progress.get();
    // Enters from the right as scrolling begins.
    enter.current = damp(enter.current, smooth(p, 0.0, 0.08), 3.2, dt);
    const e = enter.current;
    if (!awake && e > 0.85) setAwake(true);

    g.position.x = (mobile ? 0 : -0.25) + (1 - e) * 4.6;
    g.position.y = Math.sin(t * 0.45) * 0.02;
    // Rotation stays within a readable range.
    const ry = THREE.MathUtils.clamp(-0.32 + p * 0.38 + (mobile ? 0 : pointer.current.x * 0.035) - (1 - e) * 0.45, -0.45, 0.12);
    g.rotation.y = damp(g.rotation.y, ry, 3, dt);
    g.rotation.x = damp(g.rotation.x, 0.03 - (mobile ? 0 : pointer.current.y * 0.02), 3, dt);
    g.rotation.z = damp(g.rotation.z, (1 - e) * -0.1, 3, dt);

    cardT.current = damp(cardT.current, step >= 4 ? 1 : 0, 3.2, dt);
    const c = cardT.current;
    if (card.current) {
      card.current.position.set(c * 0.98, -0.48 + c * 0.16, 0.08 + c * 0.45);
      card.current.rotation.y = c * 0.08;
      card.current.scale.setScalar(0.55 + 0.45 * c);
    }
  });

  return (
    <group ref={group} position={[4.6, 0, 0]}>
      <RoundedBox args={[1.66, 3.36, 0.19]} radius={0.24} smoothness={8} material={m.frame} castShadow receiveShadow />
      <RoundedBox args={[1.58, 3.28, 0.02]} radius={0.2} smoothness={6} position={[0, 0, 0.088]} material={m.glass} />
      <RoundedBox args={[1.58, 3.28, 0.02]} radius={0.2} smoothness={6} position={[0, 0, -0.088]} material={m.back} />
      {/* Side buttons */}
      {[
        [0.845, 0.82, 0.42],
        [-0.845, 0.95, 0.22],
        [-0.845, 0.56, 0.36],
      ].map(([x, y, h], i) => (
        <RoundedBox key={i} args={[0.035, h, 0.07]} radius={0.015} position={[x, y, 0]} material={m.frame} castShadow />
      ))}
      {/* Camera island on the back */}
      <RoundedBox args={[0.7, 0.7, 0.06]} radius={0.16} position={[-0.38, 1.16, -0.12]} material={m.back} castShadow />
      {[
        [-0.53, 1.3],
        [-0.23, 1.3],
        [-0.53, 1.0],
      ].map(([x, y], i) => (
        <group key={i} position={[x, y, -0.16]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh material={m.ring}>
            <cylinderGeometry args={[0.11, 0.11, 0.05, 32]} />
          </mesh>
          <mesh material={m.lens} position={[0, -0.03, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 0.02, 32]} />
          </mesh>
        </group>
      ))}

      <PhoneDisplay step={step} awake={awake} dialogue={dialogue} />

      <group ref={card}>
        <Html transform distanceFactor={2} style={{ pointerEvents: 'none' }} zIndexRange={[30, 21]}>
          <GrievanceCard show={step >= 4} />
        </Html>
      </group>
    </group>
  );
};

export default function PhoneScene(props: Props) {
  return (
    <StudioCanvas active={props.active} mobile={props.mobile} camera={{ position: [0, 0, 8], fov: 30 }} shadow={{ y: -2.1, scale: 6, opacity: 0.32 }} extent={2.8}>
      <Device mobile={props.mobile} progress={props.progress} step={props.step} dialogue={props.dialogue} />
    </StudioCanvas>
  );
}
