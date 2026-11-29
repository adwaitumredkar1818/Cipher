import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { mats } from './common';

/**
 * The CIPHER fingerprint — one sculpture reused across the whole experience.
 * Ridges are level sets of a warped flow field: loops around a core, flowing
 * near-horizontal ridges below, with organic islands, breaks and variable height.
 */
export const FP = { RX: 1.35, RY: 1.65, DOME: 0.14 };
export type FPDetail = 'high' | 'low';

export const surfaceZ = (x: number, y: number) =>
  FP.DOME * Math.sqrt(Math.max(0, 1 - (x / FP.RX) ** 2 - (y / FP.RY) ** 2));

function field(x: number, y: number) {
  const dx = x - 0.05;
  const dy = y - 0.2;
  const s = dy < 0 ? Math.exp(-3 * dy * dy) : 1;
  let f = Math.hypot(dx * s, dy / 1.18);
  f += 0.022 * Math.sin(7.1 * x + 3.3 * y) + 0.017 * Math.sin(5.3 * y - 8.7 * x + 1.3) + 0.011 * Math.sin(11 * x - 6 * y + 0.4);
  return f;
}

/** Marching squares with exact edge stitching → polylines for one contour level. */
function contour(level: number, vals: Float32Array, nx: number, ny: number, x0: number, y0: number, step: number) {
  const P = new Map<number, THREE.Vector2>();
  const adj = new Map<number, number[]>();
  const V = (i: number, j: number) => vals[j * nx + i];
  const kH = (i: number, j: number) => (j * nx + i) * 2;
  const kV = (i: number, j: number) => (j * nx + i) * 2 + 1;
  const pt = (key: number, ax: number, ay: number, av: number, bx: number, by: number, bv: number) => {
    if (!P.has(key)) {
      const t = (level - av) / (bv - av);
      P.set(key, new THREE.Vector2(ax + (bx - ax) * t, ay + (by - ay) * t));
    }
    return key;
  };
  const link = (a: number, b: number) => {
    if (!adj.has(a)) adj.set(a, []);
    if (!adj.has(b)) adj.set(b, []);
    adj.get(a)!.push(b);
    adj.get(b)!.push(a);
  };
  for (let j = 0; j < ny - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      const v0 = V(i, j), v1 = V(i + 1, j), v2 = V(i + 1, j + 1), v3 = V(i, j + 1);
      const b0 = v0 > level, b1 = v1 > level, b2 = v2 > level, b3 = v3 > level;
      if (b0 === b1 && b1 === b2 && b2 === b3) continue;
      const xA = x0 + i * step, xB = xA + step, yA = y0 + j * step, yB = yA + step;
      const e = [
        b0 !== b1 ? pt(kH(i, j), xA, yA, v0, xB, yA, v1) : -1,
        b1 !== b2 ? pt(kV(i + 1, j), xB, yA, v1, xB, yB, v2) : -1,
        b3 !== b2 ? pt(kH(i, j + 1), xA, yB, v3, xB, yB, v2) : -1,
        b0 !== b3 ? pt(kV(i, j), xA, yA, v0, xA, yB, v3) : -1,
      ];
      const cross = e.filter((k) => k >= 0);
      if (cross.length === 2) link(cross[0], cross[1]);
      else if (cross.length === 4) {
        const centre = (v0 + v1 + v2 + v3) / 4 > level;
        if (centre === b0) {
          link(e[0], e[1]);
          link(e[2], e[3]);
        } else {
          link(e[3], e[0]);
          link(e[1], e[2]);
        }
      }
    }
  }
  const seen = new Set<number>();
  const lines: THREE.Vector2[][] = [];
  const walk = (start: number) => {
    const line = [P.get(start)!];
    seen.add(start);
    let prev = -1;
    let cur = start;
    for (;;) {
      const nb = adj.get(cur)!.find((n) => n !== prev && !seen.has(n));
      if (nb === undefined) break;
      line.push(P.get(nb)!);
      seen.add(nb);
      prev = cur;
      cur = nb;
    }
    return line;
  };
  for (const [k, n] of adj) if (n.length === 1 && !seen.has(k)) lines.push(walk(k));
  for (const k of adj.keys()) if (!seen.has(k)) lines.push(walk(k));
  return lines;
}

const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const cache = new Map<FPDetail, THREE.BufferGeometry>();

export function getRidgeGeometry(detail: FPDetail) {
  const hit = cache.get(detail);
  if (hit) return hit;
  const high = detail === 'high';
  const N = high ? 170 : 90;
  const gap = high ? 0.082 : 0.118;
  const baseR = high ? 0.021 : 0.03;
  const radial = high ? 8 : 5;
  const step = (FP.RY * 2) / (N - 1);
  const nx = Math.ceil((FP.RX * 2) / step) + 1;
  const x0 = -FP.RX;
  const y0 = -FP.RY;
  const vals = new Float32Array(nx * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < nx; i++) vals[j * nx + i] = field(x0 + i * step, y0 + j * step);

  const inside = (p: THREE.Vector2) => (p.x / FP.RX) ** 2 + (p.y / FP.RY) ** 2 < 0.9;
  const geos: THREE.BufferGeometry[] = [];
  let id = 0;

  for (let level = 0.07; level < 2.1; level += gap) {
    for (const line of contour(level, vals, nx, N, x0, y0, step)) {
      // Clip to the sculpted pad.
      const pieces: THREE.Vector2[][] = [];
      let cur: THREE.Vector2[] = [];
      for (const p of line) {
        if (inside(p)) cur.push(p);
        else if (cur.length) {
          pieces.push(cur);
          cur = [];
        }
      }
      if (cur.length) pieces.push(cur);

      for (const piece of pieces) {
        let len = 0;
        for (let k = 1; k < piece.length; k++) len += piece[k].distanceTo(piece[k - 1]);
        if (len < 0.14 || piece.length < 4) continue;
        id++;
        const lift = 0.003 + hash(id) * 0.013;
        const r = baseR * (0.82 + hash(id + 99) * 0.36);
        const pts = piece
          .filter((_, k) => k % 2 === 0 || k === piece.length - 1)
          .map((p) => new THREE.Vector3(p.x, p.y, surfaceZ(p.x, p.y) + lift));
        if (pts.length < 3) continue;
        const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
        const tube = new THREE.TubeGeometry(curve, Math.max(8, Math.floor(len * (high ? 70 : 36))), r, radial, false);
        tube.setAttribute('aPhase', new THREE.Float32BufferAttribute(new Array(tube.attributes.position.count).fill(hash(id + 7)), 1));
        geos.push(tube);
        // Rounded ridge endings.
        for (const end of [pts[0], pts[pts.length - 1]]) {
          const cap = new THREE.SphereGeometry(r, radial, Math.max(3, radial / 2));
          cap.translate(end.x, end.y, end.z);
          cap.setAttribute('aPhase', new THREE.Float32BufferAttribute(new Array(cap.attributes.position.count).fill(-1), 1));
          geos.push(cap);
        }
      }
    }
  }
  const merged = mergeGeometries(geos, false)!;
  geos.forEach((g) => g.dispose());
  cache.set(detail, merged);
  return merged;
}

/** Brushed champagne-brass with a subtle band of light that travels along each ridge. */
export function makeRidgeMaterial() {
  const m = mats.brushedGold({ color: '#B38B52', roughness: 0.28, metalness: 0.92 });
  const u = { uTime: { value: 0 }, uGlow: { value: 0 } };
  m.onBeforeCompile = (s) => {
    s.uniforms.uTime = u.uTime;
    s.uniforms.uGlow = u.uGlow;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aPhase;\nvarying float vPhase;\nvarying float vAlong;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPhase = aPhase;\nvAlong = uv.x;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform float uGlow;\nvarying float vPhase;\nvarying float vAlong;')
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        if (vPhase >= 0.0) {
          float head = fract(uTime * 0.11 + vPhase);
          float d = head - vAlong;
          float band = (1.0 - smoothstep(0.0, 0.16, d)) * step(0.0, d);
          totalEmissiveRadiance += vec3(1.0, 0.89, 0.7) * band * uGlow;
        }`
      );
  };
  m.customProgramCacheKey = () => 'cipher-ridge';
  m.userData.u = u;
  return m;
}

export interface SculptState {
  /** 0 → ridges buried in the ivory pad, 1 → fully raised. */
  rise: number;
  /** Strength of the travelling light. */
  glow: number;
}

export const FingerprintSculpture: React.FC<{
  detail: FPDetail;
  state: React.MutableRefObject<SculptState>;
  base?: boolean;
}> = ({ detail, state, base = true }) => {
  const ridgeGeo = useMemo(() => getRidgeGeometry(detail), [detail]);
  const ridgeMat = useMemo(() => makeRidgeMaterial(), []);
  const ridges = useRef<THREE.Mesh>(null);
  const seg = detail === 'high' ? 128 : 64;
  const g = useMemo(
    () => ({
      plate: new THREE.CylinderGeometry(1, 1, 0.1, seg).rotateX(Math.PI / 2).scale(FP.RX + 0.12, FP.RY + 0.12, 1),
      pad: new THREE.CylinderGeometry(1, 1, 0.1, seg).rotateX(Math.PI / 2).scale(FP.RX, FP.RY, 1),
      dome: new THREE.SphereGeometry(1, seg, seg / 3, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(FP.RX, FP.RY, FP.DOME),
      rim: new THREE.TorusGeometry(1, 0.011, 8, seg * 2).scale(FP.RX + 0.004, FP.RY + 0.004, 1),
      plateRim: new THREE.TorusGeometry(1, 0.013, 8, seg * 2).scale(FP.RX + 0.12, FP.RY + 0.12, 1),
    }),
    [seg]
  );
  const m = useMemo(() => ({ ivory: mats.ivory({ color: '#F4EFE6', roughness: 0.78 }), navy: mats.navyCeramic(), gold: mats.brushedGold() }), []);

  useFrame((s) => {
    const { rise, glow } = state.current;
    if (ridges.current) ridges.current.position.z = -0.06 * (1 - rise);
    ridgeMat.userData.u.uTime.value = s.clock.elapsedTime;
    ridgeMat.userData.u.uGlow.value = glow * 0.85;
  });

  return (
    <group>
      {base && (
        <>
          <mesh geometry={g.plate} material={m.navy} position={[0, 0, -0.11]} castShadow receiveShadow />
          <mesh geometry={g.plateRim} material={m.gold} position={[0, 0, -0.06]} />
          <mesh geometry={g.pad} material={m.ivory} position={[0, 0, -0.05]} castShadow receiveShadow />
          <mesh geometry={g.dome} material={m.ivory} receiveShadow castShadow />
          <mesh geometry={g.rim} material={m.gold} />
        </>
      )}
      <mesh ref={ridges} geometry={ridgeGeo} material={ridgeMat} castShadow receiveShadow />
    </group>
  );
};
