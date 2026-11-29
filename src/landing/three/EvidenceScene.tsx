import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html, RoundedBox, useTexture } from '@react-three/drei';
import { damp, mats, setTubeReveal, Shadowed, StudioCanvas } from './common';

/** 0 photo · 1 document unfolds · 2 video frames · 3 audio · 4 metadata · 5 threads connect */
interface Props {
  active: boolean;
  mobile: boolean;
  step: number;
  photo: string;
}

type Lib = ReturnType<typeof useLib>;
function useLib(mobile: boolean) {
  return useMemo(
    () => ({
      glass: mats.glass(mobile, { thickness: 0.35 }),
      panel: mats.glass(mobile, { thickness: 0.15, roughness: 0.18 }),
      gold: mats.brushedGold(),
      polished: mats.polishedGold(),
      navy: mats.navyCeramic(),
      paper: mats.paper(),
      paperEdge: new THREE.MeshStandardMaterial({ color: '#EFE9DD', roughness: 0.9 }),
      ink: new THREE.MeshStandardMaterial({ color: '#C7BFB0', roughness: 0.8 }),
    }),
    [mobile]
  );
}

const Tag: React.FC<{ kind: 'original' | 'ai'; text?: string }> = ({ kind, text }) => (
  <div
    className={`whitespace-nowrap rounded-md border px-1.5 py-0.5 font-mono text-[9.5px] font-semibold tracking-wide ${
      kind === 'original' ? 'border-[#287B69]/30 bg-[#EDF6F4] text-[#287B69]' : 'border-[#D8BD91] bg-[#F6F1E7] text-[#8A6836]'
    }`}
  >
    {text ?? (kind === 'original' ? 'ORIGINAL' : 'AI EXTRACTED · UNVERIFIED')}
  </div>
);

/** Shared entrance + gentle drift for each evidence object. */
function useEvidenceMotion(home: THREE.Vector3, rot: THREE.Euler, shown: boolean, from: THREE.Vector3, idx: number) {
  const ref = useRef<THREE.Group>(null);
  useFrame((s, dt) => {
    const g = ref.current;
    if (!g) return;
    const t = s.clock.elapsedTime;
    const target = shown ? home : from;
    g.position.x = damp(g.position.x, target.x, 2.6, dt);
    g.position.y = damp(g.position.y, target.y + (shown ? Math.sin(t * 0.55 + idx) * 0.035 : 0), 2.6, dt);
    g.position.z = damp(g.position.z, target.z, 2.6, dt);
    g.scale.setScalar(Math.max(0.001, damp(g.scale.x, shown ? 1 : 0, 3, dt)));
    g.rotation.set(rot.x, rot.y + (shown ? Math.sin(t * 0.3 + idx) * 0.05 : 0.6), rot.z);
  });
  return ref;
}

export const SLOTS = {
  photo: new THREE.Vector3(-2.35, 0.95, 0.25),
  doc: new THREE.Vector3(2.3, 0.95, -0.15),
  video: new THREE.Vector3(-2.25, -1.1, 0.0),
  audio: new THREE.Vector3(2.25, -1.15, 0.3),
};

const PhotoFrame: React.FC<{ lib: Lib; tex: THREE.Texture; shown: boolean }> = ({ lib, tex, shown }) => {
  const ref = useEvidenceMotion(SLOTS.photo, new THREE.Euler(0.05, 0.38, -0.04), shown, new THREE.Vector3(-5.5, 1.6, -1), 0);
  return (
    <group ref={ref} position={[-5.5, 1.6, -1]} scale={0.001}>
      <RoundedBox args={[1.56, 1.16, 0.16]} radius={0.06} smoothness={4} material={lib.glass} />
      <mesh position={[0, 0, -0.02]}>
        <planeGeometry args={[1.36, 0.96]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <RoundedBox args={[1.6, 1.2, 0.02]} radius={0.06} smoothness={3} position={[0, 0, -0.1]} material={lib.gold} />
      <Html position={[-0.78, 0.74, 0.1]} zIndexRange={[12, 0]} style={{ pointerEvents: 'none' }}>
        <div style={{ opacity: shown ? 1 : 0, transition: 'opacity .5s' }}>
          <Tag kind="original" text="ORIGINAL · PHOTO" />
        </div>
      </Html>
    </group>
  );
};

const DocumentStack: React.FC<{ lib: Lib; shown: boolean }> = ({ lib, shown }) => {
  const ref = useEvidenceMotion(SLOTS.doc, new THREE.Euler(0.04, -0.42, 0.04), shown, new THREE.Vector3(5.5, 1.6, -1), 1);
  const sheets = useRef<(THREE.Group | null)[]>([]);
  useFrame((_, dt) => {
    sheets.current.forEach((sh, i) => {
      if (!sh) return;
      // Sheets unfold around the left binding edge.
      sh.rotation.y = damp(sh.rotation.y, shown ? -i * 0.28 : 0, 2.2, dt);
      sh.position.z = damp(sh.position.z, shown ? -i * 0.07 : -i * 0.014, 2.2, dt);
    });
  });
  return (
    <group ref={ref} position={[5.5, 1.6, -1]} scale={0.001}>
      {[0, 1, 2].map((i) => (
        <group
          key={i}
          ref={(el) => {
            sheets.current[i] = el;
          }}
          position={[-0.5, 0, -i * 0.014]}
        >
          <group position={[0.5, 0, 0]}>
            <mesh material={[lib.paperEdge, lib.paperEdge, lib.paperEdge, lib.paperEdge, lib.paper, lib.paper]} castShadow receiveShadow>
              <boxGeometry args={[1.0, 1.3, 0.012]} />
            </mesh>
            {i === 0 &&
              [0.7, 0.5, 0.64, 0.42, 0.58, 0.36, 0.52, 0.3].map((w, k) => (
                <mesh key={k} position={[-0.4 + (w * 0.8) / 2, 0.48 - k * 0.12, 0.008]} material={k === 0 ? lib.navy : k === 3 ? lib.gold : lib.ink}>
                  <boxGeometry args={[w * 0.8, k === 0 ? 0.05 : 0.026, 0.004]} />
                </mesh>
              ))}
          </group>
        </group>
      ))}
      <mesh position={[-0.44, 0.6, 0.03]} material={lib.polished}>
        <boxGeometry args={[0.05, 0.22, 0.03]} />
      </mesh>
      <Html position={[-0.5, 0.82, 0.1]} zIndexRange={[12, 0]} style={{ pointerEvents: 'none' }}>
        <div style={{ opacity: shown ? 1 : 0, transition: 'opacity .5s' }}>
          <Tag kind="original" text="ORIGINAL · INVOICE PDF" />
        </div>
      </Html>
    </group>
  );
};

const VideoFrame: React.FC<{ lib: Lib; tex: THREE.Texture; shown: boolean }> = ({ lib, tex, shown }) => {
  const ref = useEvidenceMotion(SLOTS.video, new THREE.Euler(-0.04, 0.32, 0.03), shown, new THREE.Vector3(-5.5, -1.8, -1), 2);
  const frames = useRef<(THREE.Group | null)[]>([]);
  const tri = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.06, -0.08);
    s.lineTo(0.1, 0);
    s.lineTo(-0.06, 0.08);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false });
  }, []);
  useFrame((_, dt) => {
    frames.current.forEach((f, i) => {
      if (!f) return;
      const k = shown ? i + 1 : 0;
      f.position.x = damp(f.position.x, -k * 0.32, 2.4, dt);
      f.position.y = damp(f.position.y, k * 0.1, 2.4, dt);
      f.position.z = damp(f.position.z, -k * 0.24, 2.4, dt);
    });
  });
  return (
    <group ref={ref} position={[-5.5, -1.8, -1]} scale={0.001}>
      {/* Separated frame sequence */}
      {[0, 1, 2].map((i) => (
        <group
          key={i}
          ref={(el) => {
            frames.current[i] = el;
          }}
        >
          <RoundedBox args={[1.2, 0.68, 0.02]} radius={0.03} material={lib.gold} position={[0, 0, -0.012]} />
          <mesh>
            <planeGeometry args={[1.14, 0.62]} />
            <meshBasicMaterial map={tex} toneMapped={false} color="#E6DFD2" transparent opacity={0.85 - i * 0.2} />
          </mesh>
        </group>
      ))}
      {/* Cinematic bezel */}
      <RoundedBox args={[1.5, 0.92, 0.1]} radius={0.05} smoothness={4} material={lib.navy} />
      <mesh position={[0, 0, 0.052]}>
        <planeGeometry args={[1.36, 0.78]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0.06]}>
        <circleGeometry args={[0.17, 48]} />
        <meshPhysicalMaterial color="#FFFFFF" transparent opacity={0.88} roughness={0.2} clearcoat={1} />
      </mesh>
      <mesh geometry={tri} position={[-0.01, 0, 0.065]} material={lib.navy} />
      <Html position={[-0.75, 0.6, 0.1]} zIndexRange={[12, 0]} style={{ pointerEvents: 'none' }}>
        <div style={{ opacity: shown ? 1 : 0, transition: 'opacity .5s' }}>
          <Tag kind="original" text="ORIGINAL · VIDEO" />
        </div>
      </Html>
    </group>
  );
};

const AudioSculpture: React.FC<{ lib: Lib; shown: boolean; mobile: boolean }> = ({ lib, shown, mobile }) => {
  const ref = useEvidenceMotion(SLOTS.audio, new THREE.Euler(-0.08, -0.34, -0.03), shown, new THREE.Vector3(5.5, -1.8, -1), 3);
  const bars = useRef<THREE.Group>(null);
  const n = mobile ? 16 : 26;
  const heights = useMemo(() => Array.from({ length: n }, (_, i) => 0.12 + Math.abs(Math.sin(i * 0.9) * Math.cos(i * 0.37)) * 0.5), [n]);
  useFrame((s) => {
    bars.current?.children.forEach((b, i) => {
      b.scale.y = 0.65 + Math.abs(Math.sin(s.clock.elapsedTime * 1.6 + i * 0.5)) * 0.45;
    });
  });
  return (
    <group ref={ref} position={[5.5, -1.8, -1]} scale={0.001}>
      <RoundedBox args={[1.6, 0.14, 0.32]} radius={0.06} smoothness={4} position={[0, -0.36, 0]} material={lib.navy} />
      <group ref={bars} position={[0, -0.29, 0]}>
        {heights.map((h, i) => (
          <mesh key={i} position={[-0.7 + (i * 1.4) / (n - 1), h / 2, 0]} material={lib.gold}>
            <capsuleGeometry args={[0.021, h, 4, 10]} />
          </mesh>
        ))}
      </group>
      <Html position={[-0.8, 0.42, 0.1]} zIndexRange={[12, 0]} style={{ pointerEvents: 'none' }}>
        <div style={{ opacity: shown ? 1 : 0, transition: 'opacity .5s' }}>
          <Tag kind="original" text="ORIGINAL · VOICE 00:42" />
        </div>
      </Html>
    </group>
  );
};

const META = [
  { at: new THREE.Vector3(-0.95, 1.75, 0.7), lines: ['Captured 17 Apr 2026 · 19:24 IST', 'SHA-256 9f3c…a71e'] },
  { at: new THREE.Vector3(1.0, 1.85, 0.6), lines: ['Model Galaxy S23 · IMEI 35•••4821', 'Invoice 14 Nov 2025'] },
  { at: new THREE.Vector3(1.0, -1.95, 0.8), lines: ['Transcript मराठी → English', '“…Pune Station bus stop…”'] },
];

const MetaPanel: React.FC<{ lib: Lib; i: number; shown: boolean }> = ({ lib, i, shown }) => {
  const d = META[i];
  const ref = useEvidenceMotion(d.at, new THREE.Euler(0, (i - 1) * -0.2, 0), shown, d.at.clone().setZ(-2), 4 + i);
  return (
    <group ref={ref} position={[d.at.x, d.at.y, -2]} scale={0.001}>
      <RoundedBox args={[1.12, 0.46, 0.04]} radius={0.04} smoothness={3} material={lib.panel} />
      <Html transform distanceFactor={2.4} position={[0, 0, 0.03]} zIndexRange={[14, 0]} style={{ pointerEvents: 'none' }}>
        <div style={{ width: 180, opacity: shown ? 1 : 0, transition: 'opacity .5s' }} className="font-sans">
          <Tag kind="ai" />
          {d.lines.map((l) => (
            <p key={l} className="mt-1 font-mono text-[9.5px] leading-snug text-[#17283E] devanagari-safe">
              {l}
            </p>
          ))}
        </div>
      </Html>
    </group>
  );
};

const GrievanceCore: React.FC<{ lib: Lib; linked: boolean }> = ({ lib, linked }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame((s) => {
    if (ref.current) {
      ref.current.rotation.y = -0.12 + Math.sin(s.clock.elapsedTime * 0.25) * 0.08;
      ref.current.position.y = Math.sin(s.clock.elapsedTime * 0.5) * 0.03;
    }
  });
  return (
    <group ref={ref}>
      <RoundedBox args={[1.72, 1.02, 0.26]} radius={0.12} smoothness={6} material={lib.navy} />
      <RoundedBox args={[1.78, 1.08, 0.08]} radius={0.12} smoothness={4} position={[0, 0, -0.12]} material={lib.gold} />
      <Html transform distanceFactor={2} position={[0, 0, 0.135]} zIndexRange={[16, 0]} style={{ pointerEvents: 'none' }}>
        <div style={{ width: 300 }} className="text-center font-sans">
          <p className="font-mono text-[11px] tracking-[0.24em] text-[#D8BD91]/80">GRIEVANCE</p>
          <p className="mt-1 font-heading text-[30px] font-bold tracking-tight text-[#D8BD91]">CIP-2026-00125</p>
          <p className="mt-1 font-mono text-[11px] text-[#D8BD91]/75">{linked ? '4 originals · 3 AI extractions linked' : 'collecting evidence…'}</p>
        </div>
      </Html>
    </group>
  );
};

const Threads: React.FC<{ lib: Lib; on: boolean }> = ({ lib, on }) => {
  const ends = [SLOTS.photo, SLOTS.doc, SLOTS.video, SLOTS.audio, ...META.map((m) => m.at)];
  const geos = useMemo(
    () =>
      ends.map((e, i) => {
        const start = new THREE.Vector3(Math.sign(e.x) * 0.75, Math.sign(e.y) * 0.35, 0.05);
        const mid = start.clone().lerp(e, 0.5).add(new THREE.Vector3(0, 0, 0.45 + (i % 3) * 0.1));
        return new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(start, mid, e), 60, 0.009, 6, false);
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const reveal = useRef(0);
  useFrame((_, dt) => {
    reveal.current = damp(reveal.current, on ? 1 : 0, 1.8, dt);
    geos.forEach((g, i) => setTubeReveal(g, reveal.current * 1.4 - i * 0.05));
  });
  return (
    <>
      {geos.map((g, i) => (
        <mesh key={i} geometry={g} material={lib.polished} />
      ))}
    </>
  );
};

const Constellation: React.FC<{ step: number; mobile: boolean; photo: string }> = ({ step, mobile, photo }) => {
  const lib = useLib(mobile);
  const tex = useTexture(photo);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const root = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (root.current) root.current.rotation.y = damp(root.current.rotation.y, step >= 5 ? 0.12 : -0.08, 1.5, dt);
  });
  return (
    <group ref={root} scale={mobile ? 0.82 : 1}>
      <GrievanceCore lib={lib} linked={step >= 5} />
      <PhotoFrame lib={lib} tex={tex} shown={step >= 0} />
      <DocumentStack lib={lib} shown={step >= 1} />
      <VideoFrame lib={lib} tex={tex} shown={step >= 2} />
      <AudioSculpture lib={lib} shown={step >= 3} mobile={mobile} />
      {META.map((_, i) => (
        <MetaPanel key={i} lib={lib} i={i} shown={step >= 4} />
      ))}
      <Threads lib={lib} on={step >= 5} />
    </group>
  );
};

export default function EvidenceScene({ active, mobile, step, photo }: Props) {
  return (
    <StudioCanvas active={active} mobile={mobile} camera={{ position: [0, 0.2, mobile ? 11.5 : 10], fov: 34 }} shadow={{ y: -2.6, scale: 11, opacity: 0.22 }} extent={4.2}>
      <Shadowed>
        <Constellation step={step} mobile={mobile} photo={photo} />
      </Shadowed>
    </StudioCanvas>
  );
}
