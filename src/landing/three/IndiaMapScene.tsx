import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html, Line, RoundedBox } from '@react-three/drei';
import type { MotionValue } from 'motion/react';
import { damp, mats, setTubeReveal, Shadowed, shapeRing, shieldShape, StudioCanvas } from './common';

/** 0 map rises · 1 nodes illuminate · 2 grievance enters · 3 pathways activate · 4 coordinated workflow */
interface Props {
  active: boolean;
  mobile: boolean;
  step: number;
  progress: MotionValue<number>;
}

// Stylised national outline (lon, lat) — a conceptual sculpture, not a survey map.
const OUTLINE: [number, number][] = [
  [68.4, 23.6], [69.1, 22.4], [70.2, 21.0], [71.2, 20.8], [72.6, 21.2], [72.8, 20.2], [72.85, 19.0], [73.2, 17.5],
  [73.7, 15.9], [74.3, 14.6], [74.8, 13.0], [75.4, 11.7], [76.0, 10.4], [76.5, 9.2], [77.2, 8.3], [77.6, 8.1],
  [78.2, 8.9], [78.9, 9.4], [79.3, 10.3], [79.85, 10.4], [79.85, 11.9], [80.3, 13.2], [80.2, 15.0], [80.9, 15.8],
  [81.6, 16.3], [82.4, 16.8], [83.4, 17.8], [84.6, 19.0], [85.6, 19.8], [86.6, 20.4], [87.0, 21.4], [87.9, 21.7],
  [88.8, 21.6], [89.0, 22.6], [88.7, 23.6], [88.2, 24.4], [88.6, 25.4], [88.3, 26.4], [89.8, 26.0], [90.6, 25.2],
  [92.0, 25.1], [92.3, 23.7], [92.6, 22.0], [93.2, 22.3], [93.4, 23.8], [94.2, 24.2], [94.7, 25.4], [95.2, 26.6],
  [96.2, 27.3], [97.2, 27.9], [96.3, 28.8], [95.3, 29.2], [94.2, 29.3], [93.0, 28.6], [92.0, 27.9], [90.2, 26.9],
  [89.6, 26.8], [88.9, 27.2], [88.9, 27.9], [88.1, 27.9], [88.0, 26.8], [87.0, 26.4], [85.6, 26.9], [84.6, 27.3],
  [83.3, 27.4], [82.0, 27.9], [80.9, 28.6], [80.1, 28.8], [81.0, 30.2], [79.6, 30.9], [78.8, 31.6], [78.6, 32.6],
  [79.4, 33.4], [78.9, 34.3], [80.0, 35.3], [78.0, 35.5], [76.5, 35.8], [75.4, 36.9], [74.0, 36.9], [72.8, 35.8],
  [73.2, 34.4], [74.0, 33.2], [74.6, 32.5], [74.8, 31.8], [74.5, 31.0], [73.9, 30.2], [73.3, 29.4], [72.4, 28.5],
  [71.0, 27.8], [70.2, 27.4], [69.6, 26.7], [70.1, 25.7], [70.8, 25.0], [71.0, 24.4], [69.8, 24.2], [68.8, 24.0],
];

const K = 0.13;
const TOP = 0.19;
const X = (lon: number) => (lon - 82.5) * K;
const Y = (lat: number) => (lat - 22.5) * K;

function inside(lon: number, lat: number) {
  let c = false;
  for (let i = 0, j = OUTLINE.length - 1; i < OUTLINE.length; j = i++) {
    const [xi, yi] = OUTLINE[i];
    const [xj, yj] = OUTLINE[j];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

function distToPolyline(px: number, py: number, pts: [number, number][], closed = false) {
  let best = Infinity;
  const n = closed ? pts.length : pts.length - 1;
  for (let i = 0; i < n; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[(i + 1) % pts.length];
    const dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
    best = Math.min(best, Math.hypot(px - (ax + t * dx), py - (ay + t * dy)));
  }
  return best;
}

const HIMALAYA: [number, number][] = [[74.2, 34.6], [76.5, 33.2], [78.5, 31.6], [81, 30.0], [84.5, 28.4], [88, 27.9], [92, 27.9], [95.5, 28.6]];
const W_GHATS: [number, number][] = [[73.4, 20.5], [73.8, 17.2], [74.6, 14.2], [76.4, 10.6], [77.2, 8.9]];
const E_GHATS: [number, number][] = [[84.4, 19.6], [81.5, 16.8], [79.2, 13.6]];
const ARAVALLI: [number, number][] = [[72.9, 24.6], [74.5, 26.2], [76.2, 28.2]];
const g = (d: number, s: number) => Math.exp(-(d * d) / (2 * s * s));
const gp = (lon: number, lat: number, cx: number, cy: number, s: number) => g(Math.hypot(lon - cx, lat - cy), s);

/** Conceptual relief in world units. */
function relief(lon: number, lat: number) {
  const h =
    0.3 * g(distToPolyline(lon, lat, HIMALAYA), 1.2) +
    0.11 * g(distToPolyline(lon, lat, W_GHATS), 0.55) +
    0.06 * g(distToPolyline(lon, lat, E_GHATS), 0.8) +
    0.05 * g(distToPolyline(lon, lat, ARAVALLI), 0.55) +
    0.05 * gp(lon, lat, 77, 18, 4) +
    0.045 * gp(lon, lat, 79, 23.5, 2.2) +
    0.1 * gp(lon, lat, 93.6, 25.4, 1.1);
  const edge = THREE.MathUtils.smoothstep(distToPolyline(lon, lat, OUTLINE, true), 0, 0.9);
  return h * edge;
}

function buildRelief(stepDeg: number) {
  const lon0 = 68, lon1 = 97.5, lat0 = 7.5, lat1 = 37.5;
  const nx = Math.round((lon1 - lon0) / stepDeg) + 1;
  const ny = Math.round((lat1 - lat0) / stepDeg) + 1;
  const pos = new Float32Array(nx * ny * 3);
  const col = new Float32Array(nx * ny * 3);
  const ins = new Uint8Array(nx * ny);
  const low = new THREE.Color('#E3D5BC');
  const high = new THREE.Color('#FBF8F2');
  const c = new THREE.Color();
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const lon = lon0 + i * stepDeg, lat = lat0 + j * stepDeg;
      const k = j * nx + i;
      const isIn = inside(lon, lat);
      ins[k] = isIn ? 1 : 0;
      const h = isIn ? relief(lon, lat) : 0;
      pos.set([X(lon), Y(lat), h], k * 3);
      c.copy(low).lerp(high, Math.min(1, h / 0.22));
      col.set([c.r, c.g, c.b], k * 3);
    }
  }
  const idx: number[] = [];
  for (let j = 0; j < ny - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      const a = j * nx + i, b = a + 1, d = a + nx, e = d + 1;
      if (ins[a] && ins[b] && ins[d]) idx.push(a, b, d);
      if (ins[b] && ins[e] && ins[d]) idx.push(b, e, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

const HUBS: Record<string, [number, number]> = {
  delhi: [77.2, 28.6], mumbai: [72.88, 19.08], pune: [73.86, 18.52], bengaluru: [77.59, 12.97], chennai: [80.27, 13.08],
  kolkata: [88.36, 22.57], hyderabad: [78.49, 17.39], ahmedabad: [72.57, 23.02], lucknow: [80.95, 26.85], guwahati: [91.74, 26.14],
  bhopal: [77.41, 23.26], jaipur: [75.79, 26.91], bhubaneswar: [85.82, 20.3], kochi: [76.27, 9.93], chandigarh: [76.78, 30.73],
  patna: [85.14, 25.59], nagpur: [79.09, 21.15],
};
const NETWORK: [string, string][] = [
  ['delhi', 'jaipur'], ['delhi', 'lucknow'], ['delhi', 'chandigarh'], ['jaipur', 'ahmedabad'], ['ahmedabad', 'mumbai'], ['mumbai', 'pune'],
  ['pune', 'hyderabad'], ['pune', 'nagpur'], ['nagpur', 'bhopal'], ['bhopal', 'delhi'], ['hyderabad', 'bengaluru'], ['bengaluru', 'chennai'],
  ['bengaluru', 'kochi'], ['hyderabad', 'chennai'], ['nagpur', 'bhubaneswar'], ['bhubaneswar', 'kolkata'], ['kolkata', 'patna'],
  ['patna', 'lucknow'], ['kolkata', 'guwahati'],
];

type Emblem = 'shield' | 'cyber' | 'care' | 'admin';
const DEPTS: { key: string; title: string; task: string; emblem: Emblem; at: THREE.Vector3; active: boolean }[] = [
  { key: 'police', title: 'Local police', task: 'Preliminary review · in progress', emblem: 'shield', at: new THREE.Vector3(-2.35, -0.35, 1.25), active: true },
  { key: 'cyber', title: 'Cybercrime cell', task: 'IMEI trace · queued', emblem: 'cyber', at: new THREE.Vector3(2.3, 1.15, 1.35), active: true },
  { key: 'care', title: 'Women & child safety', task: 'Not applicable', emblem: 'care', at: new THREE.Vector3(-1.9, 1.75, 1.15), active: false },
  { key: 'admin', title: 'Transport administration', task: 'CCTV request · queued', emblem: 'admin', at: new THREE.Vector3(2.15, -1.25, 1.2), active: true },
];

type Lib = ReturnType<typeof useLib>;
function useLib() {
  return useMemo(
    () => ({
      stone: new THREE.MeshStandardMaterial({ color: '#EADFCB', roughness: 0.93 }),
      relief: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }),
      ivory: mats.ivory({ color: '#F5F1E9' }),
      gold: mats.brushedGold(),
      polished: mats.polishedGold(),
      navy: mats.navyCeramic(),
      dim: new THREE.MeshStandardMaterial({ color: '#D9D0C0', roughness: 0.8 }),
    }),
    []
  );
}

const Pavilion: React.FC<{ lib: Lib; emblem: Emblem; lit: boolean }> = ({ lib, emblem, lit }) => {
  const e = useMemo(() => {
    if (emblem === 'shield') return new THREE.ExtrudeGeometry(shieldShape(0.2, 0.24), { depth: 0.03, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }).center();
    if (emblem === 'cyber') return new THREE.ExtrudeGeometry(shapeRing(0.06, 0.1), { depth: 0.03, bevelEnabled: false }).center();
    return null;
  }, [emblem]);
  const body = lit ? lib.navy : lib.dim;
  return (
    <group rotation={[Math.PI / 2, 0, 0]}>
      <RoundedBox args={[0.62, 0.07, 0.62]} radius={0.02} material={lib.ivory} />
      {[[-0.21, -0.21], [0.21, -0.21], [-0.21, 0.21], [0.21, 0.21]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.19, z]} material={body}>
          <cylinderGeometry args={[0.035, 0.04, 0.32, 16]} />
        </mesh>
      ))}
      <RoundedBox args={[0.66, 0.06, 0.66]} radius={0.02} position={[0, 0.38, 0]} material={lit ? lib.gold : lib.dim} />
      <RoundedBox args={[0.44, 0.05, 0.44]} radius={0.02} position={[0, 0.435, 0]} material={body} />
      <group position={[0, 0.58, 0]}>
        {e && <mesh geometry={e} material={lit ? lib.polished : lib.dim} />}
        {emblem === 'care' && (
          <>
            <mesh position={[-0.05, 0, 0]} material={lib.dim}><sphereGeometry args={[0.05, 16, 16]} /></mesh>
            <mesh position={[0.06, -0.02, 0]} material={lib.dim}><sphereGeometry args={[0.04, 16, 16]} /></mesh>
          </>
        )}
        {emblem === 'admin' && (
          <RoundedBox args={[0.22, 0.12, 0.1]} radius={0.03} material={lit ? lib.polished : lib.dim} />
        )}
      </group>
    </group>
  );
};

const MapSculpture: React.FC<Omit<Props, 'active'>> = ({ step, progress, mobile }) => {
  const lib = useLib();
  const spin = useRef<THREE.Group>(null);
  const map = useRef<THREE.Group>(null);
  const reliefMesh = useRef<THREE.Mesh>(null);
  const token = useRef<THREE.Group>(null);
  const rings = useRef<THREE.Group>(null);
  const pavilions = useRef<(THREE.Group | null)[]>([]);
  const hubRefs = useRef<(THREE.Mesh | null)[]>([]);
  const rise = useRef(0);
  const depth = useRef(0);
  const pathReveal = useRef(0);
  const linkReveal = useRef(0);

  const slab = useMemo(() => {
    const shape = new THREE.Shape(OUTLINE.map(([lo, la]) => new THREE.Vector2(X(lo), Y(la))));
    return new THREE.ExtrudeGeometry(shape, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.022, bevelSegments: mobile ? 2 : 4 });
  }, [mobile]);
  const reliefGeo = useMemo(() => buildRelief(mobile ? 0.5 : 0.22), [mobile]);
  const edge = useMemo(() => [...OUTLINE, OUTLINE[0]].map(([lo, la]) => [X(lo), Y(la), TOP + 0.004] as [number, number, number]), []);
  const hubs = useMemo(
    () => Object.entries(HUBS).map(([k, [lo, la]]) => ({ k, v: new THREE.Vector3(X(lo), Y(la), TOP), h: relief(lo, la) })),
    []
  );
  const hub = (k: string) => hubs.find((h) => h.k === k)!;
  const network = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const arr: number[] = [];
    NETWORK.forEach(([a, b]) => {
      const A = hub(a), B = hub(b);
      arr.push(A.v.x, A.v.y, TOP + A.h + 0.02, B.v.x, B.v.y, TOP + B.h + 0.02);
    });
    geo.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
    return geo;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hubs]);
  const pune = hub('pune');
  const origin = useMemo(() => new THREE.Vector3(pune.v.x, pune.v.y, TOP + pune.h + 0.06), [pune]);
  const paths = useMemo(
    () =>
      DEPTS.map((d) => {
        const mid = origin.clone().lerp(d.at, 0.5).add(new THREE.Vector3(0, 0, 0.7));
        return new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(origin, mid, d.at.clone().setZ(d.at.z - 0.05)), 80, 0.014, 8, false);
      }),
    [origin]
  );
  const links = useMemo(
    () =>
      [
        [0, 1],
        [0, 3],
      ].map(([a, b]) => {
        const A = DEPTS[a].at.clone().setZ(DEPTS[a].at.z + 0.55);
        const B = DEPTS[b].at.clone().setZ(DEPTS[b].at.z + 0.55);
        const mid = A.clone().lerp(B, 0.5).add(new THREE.Vector3(0, 0, 0.6));
        return new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(A, mid, B), 80, 0.009, 6, false);
      }),
    []
  );
  const hubMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#D8C9AE', emissive: '#F2D9A6', emissiveIntensity: 0, roughness: 0.35, metalness: 0.4 }), []);

  useFrame((s, dt) => {
    const t = s.clock.elapsedTime;
    const p = progress.get();
    rise.current = damp(rise.current, 1, 2.2, dt);
    depth.current = damp(depth.current, rise.current > 0.7 ? 1 : 0, 1.8, dt);
    if (map.current) map.current.position.z = -0.55 * (1 - rise.current);
    if (reliefMesh.current) reliefMesh.current.scale.z = Math.max(0.001, depth.current);
    if (spin.current) spin.current.rotation.z = damp(spin.current.rotation.z, -0.1 + p * 0.2, 2.5, dt);

    hubMat.emissiveIntensity = damp(hubMat.emissiveIntensity, step >= 1 ? 0.9 : 0, 3, dt);
    hubRefs.current.forEach((m, i) => m && (m.position.z = TOP + hubs[i].h * depth.current + 0.035));

    if (token.current) {
      const tz = step >= 2 ? origin.z + 0.07 : origin.z + 1.8;
      token.current.position.z = damp(token.current.position.z, tz, 3, dt);
      token.current.scale.setScalar(Math.max(0.001, damp(token.current.scale.x, step >= 2 ? 1 : 0, 4, dt)));
      token.current.rotation.z = t * 0.4;
    }
    if (rings.current) {
      rings.current.rotation.z = -t * 0.6;
      rings.current.scale.setScalar(Math.max(0.001, damp(rings.current.scale.x, step === 2 ? 1 : 0, 4, dt)));
    }
    pathReveal.current = damp(pathReveal.current, step >= 3 ? 1 : 0, 2, dt);
    paths.forEach((geo, i) => setTubeReveal(geo, DEPTS[i].active ? pathReveal.current * 1.2 - i * 0.06 : 0));
    linkReveal.current = damp(linkReveal.current, step >= 4 ? 1 : 0, 2, dt);
    links.forEach((geo) => setTubeReveal(geo, linkReveal.current));
    pavilions.current.forEach((pv, i) => {
      if (!pv) return;
      const shown = step >= 3 || (step >= 2 && i === 0);
      pv.scale.setScalar(Math.max(0.001, damp(pv.scale.x, shown ? 1 : 0, 3, dt)));
      pv.position.z = DEPTS[i].at.z + Math.sin(t * 0.6 + i) * 0.04;
    });
  });

  return (
    <group rotation={[-0.92, 0, 0]} position={[mobile ? 0 : -0.35, -0.35, 0]}>
      <group ref={spin}>
        {/* Ivory surface the map emerges from */}
        <RoundedBox args={[6.2, 5.6, 0.3]} radius={0.14} smoothness={4} position={[0, 0.15, -0.15]} material={lib.ivory} />
        <group ref={map}>
          <mesh geometry={slab} material={lib.stone} />
          <mesh ref={reliefMesh} geometry={reliefGeo} material={lib.relief} position={[0, 0, TOP + 0.002]} />
          <Line points={edge} color="#A8895E" lineWidth={1.6} />
          <lineSegments geometry={network}>
            <lineBasicMaterial color="#A8895E" transparent opacity={0.32} />
          </lineSegments>
          {hubs.map((h, i) => (
            <mesh
              key={h.k}
              ref={(el) => {
                hubRefs.current[i] = el;
              }}
              position={[h.v.x, h.v.y, TOP]}
              material={h.k === 'pune' ? lib.polished : hubMat}
            >
              <sphereGeometry args={[h.k === 'pune' ? 0.055 : 0.034, 16, 16]} />
            </mesh>
          ))}
        </group>

        {/* Grievance token and policy checks at the intake hub */}
        <group ref={token} position={[origin.x, origin.y, origin.z + 1.8]} scale={0.001}>
          <RoundedBox args={[0.22, 0.22, 0.08]} radius={0.03} material={lib.navy} />
          <mesh position={[0, 0, 0.045]} material={lib.polished}>
            <cylinderGeometry args={[0.05, 0.05, 0.01, 24]} />
          </mesh>
        </group>
        <group ref={rings} position={origin} scale={0.001}>
          {[0.2, 0.28, 0.36].map((r) => (
            <mesh key={r}>
              <torusGeometry args={[r, 0.007, 6, 64, Math.PI * 1.5]} />
              <meshStandardMaterial color="#17283E" />
            </mesh>
          ))}
        </group>

        {paths.map((geo, i) => (
          <mesh key={i} geometry={geo} material={lib.polished} />
        ))}
        {links.map((geo, i) => (
          <mesh key={`l${i}`} geometry={geo} material={lib.gold} />
        ))}

        {DEPTS.map((d, i) => (
          <group
            key={d.key}
            ref={(el) => {
              pavilions.current[i] = el;
            }}
            position={d.at}
            scale={0.001}
          >
            <Pavilion lib={lib} emblem={d.emblem} lit={d.active} />
            <Html position={[0, 0, 0.95]} center zIndexRange={[15, 0]} style={{ pointerEvents: 'none' }}>
              <div
                className={`whitespace-nowrap rounded-xl border px-2.5 py-1.5 text-center font-sans shadow-[0_10px_24px_-14px_rgba(23,40,62,0.5)] ${
                  d.active ? 'border-[#D8BD91] bg-white' : 'border-[#E8E4DC] bg-white/80'
                }`}
              >
                <p className={`text-[11px] font-semibold ${d.active ? 'text-[#17283E]' : 'text-[#697586]'}`}>{d.title}</p>
                <p className="font-mono text-[9.5px] text-[#697586]">{step >= 4 ? d.task : d.active ? 'Activated' : 'Not applicable'}</p>
              </div>
            </Html>
          </group>
        ))}

        <Html position={[origin.x, origin.y, origin.z]} zIndexRange={[15, 0]} style={{ pointerEvents: 'none' }}>
          <div
            style={{ opacity: step >= 1 ? 1 : 0, transition: 'opacity .5s' }}
            className="absolute right-3 top-0 -translate-y-1/2 whitespace-nowrap rounded-xl border border-[#17283E] bg-[#17283E] px-2.5 py-1.5 font-sans text-white"
          >
            <p className="text-[11px] font-semibold">Intake hub · Maharashtra</p>
            <p className="text-[9.5px] text-[#D8BD91]">{step >= 2 ? 'Grievance received · checks' : 'Network ready'}</p>
          </div>
        </Html>
      </group>
    </group>
  );
};

export default function IndiaMapScene({ active, mobile, step, progress }: Props) {
  return (
    <StudioCanvas
      active={active}
      mobile={mobile}
      camera={{ position: [0, 0.5, mobile ? 11.2 : 9.6], fov: 32 }}
      shadow={{ y: -2.6, scale: 10, opacity: 0.22 }}
      extent={4.2}
    >
      <Shadowed>
        <MapSculpture mobile={mobile} step={step} progress={progress} />
      </Shadowed>
    </StudioCanvas>
  );
}
