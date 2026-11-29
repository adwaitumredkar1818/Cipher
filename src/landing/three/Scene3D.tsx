import React, { Component, Suspense, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { useIsDesktop } from '../primitives';

let webglSupport: boolean | null = null;
function hasWebGL() {
  if (webglSupport !== null) return webglSupport;
  try {
    const canvas = document.createElement('canvas');
    webglSupport = Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    webglSupport = false;
  }
  return webglSupport;
}

class SceneBoundary extends Component<{ fallback: React.ReactNode; children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export interface ThreeRenderProps {
  /** True while the scene is on screen; off-screen canvases stop rendering. */
  active: boolean;
  mobile: boolean;
}

interface Scene3DProps {
  label: string;
  className?: string;
  /** Static illustration for reduced motion, no WebGL or a render failure. */
  fallback: React.ReactNode;
  /** DOM information shown alongside the 3D scene (always readable). */
  overlay?: React.ReactNode;
  render: (props: ThreeRenderProps) => React.ReactNode;
}

/** Lazy, intersection-aware host for a 3D scene with a static fallback. */
export const Scene3D: React.FC<Scene3DProps> = ({ label, className = '', fallback, overlay, render }) => {
  const reduce = useReducedMotion();
  const desktop = useIsDesktop();
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const use3D = !reduce && hasWebGL();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        if (entry.isIntersecting) setNear(true);
      },
      { rootMargin: '300px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [use3D]);

  if (!use3D) return <>{fallback}</>;

  return (
    <>
      <div ref={ref} role="img" aria-label={label} className={`relative ${className}`}>
        {near && (
          <SceneBoundary fallback={fallback}>
            <Suspense fallback={null}>{render({ active: visible, mobile: !desktop })}</Suspense>
          </SceneBoundary>
        )}
      </div>
      {overlay}
    </>
  );
};
