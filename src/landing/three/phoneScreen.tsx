import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { damp } from './common';
import type { PhoneDialogue } from './PhoneScene';

// Drawn at 2× the 300 × 632 CSS-pixel design size for a crisp texture.
const W = 600;
const H = 1264;
const S = 2;
const SANS = "'Inter', 'Noto Sans Devanagari', system-ui, sans-serif";
const MONO = "'IBM Plex Mono', ui-monospace, monospace";

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number) {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > max && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number | number[]) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

interface Anim {
  awake: number;
  greet: number;
  wave: number;
  transcript: number;
  reply: number;
}

/** Paints the CIPHER reporting interface. Returns nothing; draws into ctx. */
function paint(ctx: CanvasRenderingContext2D, a: Anim, step: number, d: PhoneDialogue, t: number) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  rr(ctx, 0, 0, W, H, 30 * S);
  ctx.clip();
  ctx.fillStyle = '#0E1928';
  ctx.fillRect(0, 0, W, H);
  ctx.scale(S, S);
  ctx.globalAlpha = a.awake;

  // Base
  ctx.fillStyle = '#F8F7F3';
  ctx.fillRect(0, 0, 300, 632);
  // Status bar
  ctx.fillStyle = '#17283E';
  ctx.font = `600 11px ${SANS}`;
  ctx.textBaseline = 'middle';
  ctx.fillText('9:41', 24, 20);
  ctx.font = `500 10px ${MONO}`;
  ctx.fillText('5G', 262, 20);
  ctx.fillStyle = '#0E1928';
  rr(ctx, 109, 10, 82, 20, 10);
  ctx.fill();
  // Header
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 38, 300, 56);
  ctx.fillStyle = '#E8E4DC';
  ctx.fillRect(0, 93, 300, 1);
  ctx.fillStyle = '#17283E';
  rr(ctx, 16, 50, 32, 32, 10);
  ctx.fill();
  ctx.fillStyle = '#D8BD91';
  ctx.font = `700 13px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.fillText('C', 32, 66.5);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#17283E';
  ctx.font = `600 13px ${SANS}`;
  ctx.fillText('CIPHER Assistant', 58, 60);
  ctx.fillStyle = '#287B69';
  ctx.font = `500 10.5px ${SANS}`;
  ctx.fillText(`● ${step >= 1 ? 'Listening' : 'Ready'} · encrypted`, 58, 76);

  // Language switcher pills inside header
  const langs = ['EN', 'हिं', 'मर'];
  const activeIdx = d.lang === 'English' ? 0 : d.lang === 'हिन्दी' ? 1 : 2;
  let px = 204;
  langs.forEach((lbl, idx) => {
    const pw = 26;
    const isAct = idx === activeIdx;
    ctx.fillStyle = isAct ? '#17283E' : '#F8F7F3';
    rr(ctx, px, 56, pw, 20, 6);
    ctx.fill();
    if (!isAct) {
      ctx.strokeStyle = '#E8E4DC';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.fillStyle = isAct ? '#FFFFFF' : '#697586';
    ctx.font = `600 9.5px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText(lbl, px + pw / 2, 66.5);
    px += pw + 4;
  });
  ctx.textAlign = 'left';

  // Messages
  let y = 110;
  const bubble = (text: string, side: 'l' | 'r', alpha: number, sub?: string) => {
    if (alpha <= 0.01) return;
    ctx.font = `400 12.5px ${SANS}`;
    const lines = wrap(ctx, text, 210);
    const w = Math.min(232, Math.max(...lines.map((l) => ctx.measureText(l).width)) + 24);
    const h = lines.length * 19 + 18 + (sub ? 16 : 0);
    const x = side === 'l' ? 14 : 286 - w;
    ctx.save();
    ctx.globalAlpha = a.awake * alpha;
    ctx.translate(0, (1 - alpha) * 10);
    ctx.fillStyle = side === 'l' ? '#FFFFFF' : '#F0EDE6';
    rr(ctx, x, y, w, h, side === 'l' ? [4, 16, 16, 16] : [16, 4, 16, 16]);
    ctx.fill();
    ctx.strokeStyle = side === 'l' ? '#E8E4DC' : 'rgba(216,189,145,0.6)';
    ctx.stroke();
    ctx.fillStyle = '#17283E';
    lines.forEach((l, i) => ctx.fillText(l, x + 12, y + 18 + i * 19));
    if (sub) {
      ctx.fillStyle = '#697586';
      ctx.font = `400 9.5px ${MONO}`;
      ctx.fillText(sub, x + 12, y + h - 13);
    }
    ctx.restore();
    y += (h + 12) * Math.min(1, alpha * 1.4);
  };

  bubble("Hello, I'm CIPHER. Please tell me what happened — type or speak in your language.", 'l', a.greet);

  if (a.wave > 0.01) {
    ctx.save();
    ctx.globalAlpha = a.awake * a.wave;
    const x = 286 - 196;
    ctx.fillStyle = '#F6F1E7';
    rr(ctx, x, y, 196, 50, [16, 4, 16, 16]);
    ctx.fill();
    ctx.strokeStyle = '#D8BD91';
    ctx.stroke();
    ctx.fillStyle = '#17283E';
    ctx.beginPath();
    ctx.arc(x + 25, y + 25, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(179,139,82,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 25, y + 25, 15 + ((t * 18) % 8), 0, Math.PI * 2);
    ctx.stroke();
    // mic glyph
    ctx.fillStyle = '#FFFFFF';
    rr(ctx, x + 22, y + 17, 6, 11, 3);
    ctx.fill();
    ctx.fillRect(x + 24.2, y + 29, 1.6, 4);
    ctx.fillStyle = '#B38B52';
    for (let i = 0; i < 18; i++) {
      const hh = 5 + Math.abs(Math.sin(t * 5 + i * 0.7)) * 18;
      rr(ctx, x + 50 + i * 6, y + 25 - hh / 2, 3, hh, 1.5);
      ctx.fill();
    }
    ctx.fillStyle = '#17283E';
    ctx.font = `500 10px ${MONO}`;
    ctx.fillText(`00:0${Math.min(9, Math.floor(t % 10))}`, x + 160, y + 25);
    ctx.restore();
    y += 62 * a.wave;
  }

  bubble(d.citizen, 'r', a.transcript, `Transcribed from voice · ${d.lang}`);
  bubble(d.cipher, 'l', a.reply);

  // Composer
  ctx.globalAlpha = a.awake;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 566, 300, 66);
  ctx.fillStyle = '#E8E4DC';
  ctx.fillRect(0, 566, 300, 1);
  ctx.fillStyle = '#F8F7F3';
  rr(ctx, 12, 578, 168, 34, 11);
  ctx.fill();
  ctx.strokeStyle = '#E8E4DC';
  ctx.stroke();
  ctx.fillStyle = '#697586';
  ctx.font = `400 11px ${SANS}`;
  ctx.fillText('Type or speak…', 24, 595);
  [188, 226].forEach((x, i) => {
    const hot = i === 1 && step === 1;
    ctx.fillStyle = hot ? '#F6F1E7' : '#FFFFFF';
    rr(ctx, x, 578, 32, 34, 9);
    ctx.fill();
    ctx.strokeStyle = hot ? '#B38B52' : '#E8E4DC';
    ctx.stroke();
    ctx.fillStyle = hot ? '#B38B52' : '#17283E';
    if (i === 0) {
      ctx.fillRect(x + 12, 588, 2, 14);
      ctx.fillRect(x + 18, 588, 2, 14);
    } else {
      rr(ctx, x + 13, 586, 6, 11, 3);
      ctx.fill();
      ctx.fillRect(x + 15.2, 598, 1.6, 4);
    }
  });
  ctx.fillStyle = '#17283E';
  rr(ctx, 264, 578, 30, 34, 9);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(273, 588);
  ctx.lineTo(286, 595);
  ctx.lineTo(273, 602);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** The phone display: a texture painted with the CIPHER interface, under a reflective glass layer. */
export const PhoneDisplay: React.FC<{ step: number; awake: boolean; dialogue: PhoneDialogue }> = ({ step, awake, dialogue }) => {
  const { canvas, ctx, tex } = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return { canvas: c, ctx: c.getContext('2d')!, tex: t };
  }, []);
  const anim = useRef<Anim>({ awake: 0, greet: 0, wave: 0, transcript: 0, reply: 0 });
  const dirty = useRef(true);
  const last = useRef(0);

  // Repaint once web fonts are ready (Devanagari included).
  useEffect(() => {
    document.fonts?.ready.then(() => (dirty.current = true));
  }, []);
  useEffect(() => {
    dirty.current = true;
  }, [step, awake, dialogue]);

  useFrame((s, dt) => {
    const a = anim.current;
    const targets: Anim = {
      awake: awake ? 1 : 0,
      greet: awake ? 1 : 0,
      wave: step === 1 ? 1 : 0,
      transcript: step >= 2 ? 1 : 0,
      reply: step >= 3 ? 1 : 0,
    };
    let moving = false;
    (Object.keys(targets) as (keyof Anim)[]).forEach((k) => {
      const next = damp(a[k], targets[k], 4, dt);
      if (Math.abs(next - targets[k]) > 0.002) moving = true;
      a[k] = Math.abs(next - targets[k]) < 0.002 ? targets[k] : next;
    });
    const t = s.clock.elapsedTime;
    // ~30fps repaint while animating; idle otherwise.
    if ((moving || a.wave > 0 || dirty.current) && t - last.current > 1 / 30) {
      paint(ctx, a, step, dialogue, t);
      tex.needsUpdate = true;
      dirty.current = false;
      last.current = t;
    }
  });

  useEffect(() => () => tex.dispose(), [tex]);
  void canvas;

  return (
    <>
      <mesh position={[0, 0, 0.1]}>
        <planeGeometry args={[1.5, 3.16]} />
        <meshBasicMaterial map={tex} toneMapped={false} transparent />
      </mesh>
      {/* Glass over the display catches subtle studio reflections */}
      <mesh position={[0, 0, 0.104]}>
        <planeGeometry args={[1.5, 3.16]} />
        <meshPhysicalMaterial color="#FFFFFF" transparent opacity={0.04} roughness={0.04} metalness={0} clearcoat={0.8} depthWrite={false} />
      </mesh>
    </>
  );
};
