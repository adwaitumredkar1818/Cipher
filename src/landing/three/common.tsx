import React, { Suspense, useEffect, useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, type ThreeElements } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';

/** Sculpted in light — shared palette. Champagne gold is deliberately desaturated. */
export const C = {
  gold: '#CDB898',
  goldDeep: '#A8895E',
  goldSoft: '#E4D7C1',
  ivory: '#F3EEE5',
  sand: '#E9DFCD',
  sandDeep: '#D8CBB2',
  paper: '#FBF9F4',
  navy: '#17283E',
  navyCeramic: '#1C2D43',
  teal: '#287B69',
};

export const damp = THREE.MathUtils.damp;
export const smooth = (v: number, a: number, b: number) => THREE.MathUtils.smoothstep(v, a, b);
export const clamp01 = (v: number) => THREE.MathUtils.clamp(v, 0, 1);
export const easeOut = (v: number) => 1 - Math.pow(1 - clamp01(v), 3);

/** Physically based material library shared by every scene. */
export const mats = {
  brushedGold: (extra: THREE.MeshPhysicalMaterialParameters = {}) =>
    new THREE.MeshPhysicalMaterial({
      color: C.gold,
      metalness: 1,
      roughness: 0.34,
      anisotropy: 0.7,
      clearcoat: 0.2,
      clearcoatRoughness: 0.4,
      ...extra,
    }),
  polishedGold: (extra: THREE.MeshPhysicalMaterialParameters = {}) =>
    new THREE.MeshPhysicalMaterial({ color: C.gold, metalness: 1, roughness: 0.2, clearcoat: 0.5, clearcoatRoughness: 0.2, ...extra }),
  navyCeramic: (extra: THREE.MeshPhysicalMaterialParameters = {}) =>
    new THREE.MeshPhysicalMaterial({ color: C.navyCeramic, metalness: 0, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.12, ...extra }),
  ivory: (extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: C.ivory, roughness: 0.8, ...extra }),
  sandstone: (extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: C.sand, roughness: 0.92, ...extra }),
  paper: () => new THREE.MeshStandardMaterial({ color: C.paper, roughness: 0.88 }),
  glass: (mobile: boolean, extra: THREE.MeshPhysicalMaterialParameters = {}) =>
    mobile
      ? new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.32, roughness: 0.08, clearcoat: 1, ...extra })
      : new THREE.MeshPhysicalMaterial({
          color: '#FFFFFF',
          transmission: 1,
          thickness: 0.6,
          roughness: 0.07,
          ior: 1.45,
          clearcoat: 1,
          clearcoatRoughness: 0.05,
          attenuationColor: new THREE.Color('#EFE5D4'),
          attenuationDistance: 3,
          ...extra,
        }),
};

/** Window-level pointer so canvases can stay pointer-events: none. */
export function usePointer() {
  const ref = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      ref.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      ref.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);
  return ref;
}

/** Every mesh beneath the group casts and receives shadows. */
export const Shadowed: React.FC<{ children: React.ReactNode } & ThreeElements['group']> = ({ children, ...props }) => {
  const ref = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    ref.current?.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
  });
  return (
    <group ref={ref} {...props}>
      {children}
    </group>
  );
};

/** Reveal a tube along its length (TubeGeometry indices are ordered along the path). */
export function setTubeReveal(geo: THREE.BufferGeometry, t: number) {
  const total = geo.index ? geo.index.count : 0;
  geo.setDrawRange(0, Math.floor((total * clamp01(t)) / 6) * 6);
}

interface ShadowSpec {
  y: number;
  scale: number;
  opacity?: number;
}

const Studio: React.FC<{ mobile: boolean; shadow: ShadowSpec | false; extent: number }> = ({ mobile, shadow, extent }) => (
  <>
    <ambientLight intensity={0.42} color="#FFF8EE" />
    {/* Large soft key light with real shadows */}
    <directionalLight
      position={[4.5, 7, 6]}
      intensity={1.55}
      color="#FFF4E3"
      castShadow={!mobile}
      shadow-mapSize={[2048, 2048]}
      shadow-bias={-0.0002}
      shadow-normalBias={0.02}
      shadow-radius={6}
      shadow-camera-left={-extent}
      shadow-camera-right={extent}
      shadow-camera-top={extent}
      shadow-camera-bottom={-extent}
      shadow-camera-near={0.5}
      shadow-camera-far={30}
    />
    {/* Gentle fill and a subtle rim */}
    <directionalLight position={[-6, 2, 4]} intensity={0.38} color="#EEF1F6" />
    <directionalLight position={[0, 4, -7]} intensity={0.9} color="#FFF1DC" />
    <Environment resolution={mobile ? 64 : 256} frames={1}>
      <Lightformer form="rect" intensity={2.6} color="#FFF6E8" position={[0, 5, 6]} scale={[12, 5, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={1.1} color="#F4EADB" position={[-7, 1, 2]} scale={[4, 8, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={1.4} color="#FFFFFF" position={[7, 2, 1]} scale={[3, 8, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={0.8} color="#FFF0D8" position={[0, 2, -8]} scale={[10, 2, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={0.35} color="#2A3B52" position={[0, -5, 0]} scale={[12, 12, 1]} target={[0, 0, 0]} />
    </Environment>
    {shadow && (
      <ContactShadows
        position={[0, shadow.y, 0]}
        scale={shadow.scale}
        opacity={shadow.opacity ?? 0.34}
        blur={2.4}
        far={6}
        resolution={mobile ? 256 : 512}
        color="#4A3B24"
      />
    )}
  </>
);

interface StudioCanvasProps {
  active: boolean;
  mobile: boolean;
  camera: { position: [number, number, number]; fov: number };
  lookAt?: [number, number, number];
  shadow?: ShadowSpec | false;
  /** Half-size of the key light's shadow frustum. */
  extent?: number;
  children: React.ReactNode;
}

export const StudioCanvas: React.FC<StudioCanvasProps> = ({ active, mobile, camera, lookAt, shadow = false, extent = 4, children }) => (
  <Canvas
    frameloop={active ? 'always' : 'never'}
    dpr={mobile ? [1, 1.3] : [1, 1.75]}
    shadows={mobile ? false : { type: THREE.PCFShadowMap }}
    gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    camera={{ position: camera.position, fov: camera.fov, near: 0.1, far: 100 }}
    resize={{ offsetSize: true }}
    onCreated={({ camera: cam, gl }) => {
      if (lookAt) cam.lookAt(...lookAt);
      gl.toneMappingExposure = 1.02;
    }}
    style={{ pointerEvents: 'none' }}
  >
    <Studio mobile={mobile} shadow={shadow} extent={extent} />
    <Suspense fallback={null}>{children}</Suspense>
  </Canvas>
);

/** Small extruded 2D shape helpers for engraved icons and emblems. */
export const shapeRect = (x: number, y: number, w: number, h: number) => {
  const s = new THREE.Shape();
  s.moveTo(x, y);
  s.lineTo(x + w, y);
  s.lineTo(x + w, y + h);
  s.lineTo(x, y + h);
  s.closePath();
  return s;
};
export const shapeRing = (r1: number, r2: number, cx = 0, cy = 0) => {
  const s = new THREE.Shape();
  s.absarc(cx, cy, r2, 0, Math.PI * 2, false);
  const h = new THREE.Path();
  h.absarc(cx, cy, r1, 0, Math.PI * 2, true);
  s.holes.push(h);
  return s;
};
export const shieldShape = (w = 0.5, h = 0.6) => {
  const s = new THREE.Shape();
  s.moveTo(0, h / 2);
  s.quadraticCurveTo(w * 0.28, h * 0.44, w / 2, h * 0.38);
  s.lineTo(w / 2, h * 0.02);
  s.quadraticCurveTo(w * 0.44, -h * 0.32, 0, -h / 2);
  s.quadraticCurveTo(-w * 0.44, -h * 0.32, -w / 2, h * 0.02);
  s.lineTo(-w / 2, h * 0.38);
  s.quadraticCurveTo(-w * 0.28, h * 0.44, 0, h / 2);
  return s;
};
export const checkShape = (sc = 1) => {
  const s = new THREE.Shape();
  const p: [number, number][] = [[-0.5, 0.02], [-0.32, 0.2], [-0.12, 0.0], [0.34, 0.46], [0.52, 0.28], [-0.12, -0.36]];
  s.moveTo(p[0][0] * sc, p[0][1] * sc);
  p.slice(1).forEach(([x, y]) => s.lineTo(x * sc, y * sc));
  s.closePath();
  return s;
};
