import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowDown, ArrowRight, Mic, ShieldCheck } from 'lucide-react';
import heroImg from '../../assets/landing/hero-citizen.webp';
import { LanguageCode } from '../../types/cipher';
import { LANDING_COPY } from '../copy';
import { DrawnFingerprint, EASE, JaaliPattern, MonoTag } from '../primitives';
import { Scene3D } from '../three/Scene3D';
import { FingerprintScene } from '../three/lazy';

interface HeroProps {
  language: LanguageCode;
  onReport: () => void;
  onDiscover: () => void;
}

const TRAILS = [
  'M -40 520 C 260 420, 520 640, 820 470 S 1300 360, 1520 440',
  'M -40 300 C 300 360, 560 180, 900 260 S 1280 420, 1520 300',
  'M 600 980 C 760 760, 980 720, 1180 560 S 1420 380, 1520 360',
];

export const HeroChapter: React.FC<HeroProps> = ({ language, onReport, onDiscover }) => {
  const copy = LANDING_COPY[language];
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });

  // Hero recedes gently as Chapter 02 approaches.
  const imgY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 60]);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 1.04]);
  const blur = useTransform(scrollYProgress, [0.35, 1], ['blur(0px)', reduce ? 'blur(0px)' : 'blur(4px)']);
  const fade = useTransform(scrollYProgress, [0.4, 1], [1, reduce ? 1 : 0.4]);
  const patternY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -36]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -28]);

  const words = copy.heroHeadline;

  return (
    <section
      id="home"
      ref={ref}
      aria-labelledby="hero-title"
      className="relative min-h-[100svh] overflow-x-clip bg-[#F8F7F3] pt-28 lg:pt-32 pb-20"
    >
      <motion.div style={{ y: patternY }} className="absolute inset-0">
        <JaaliPattern className="absolute inset-0 w-full h-full" opacity={0.55} />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_40%,#F8F7F3_35%,transparent_75%)]" />
      </motion.div>

      {/* Subtle architectural curves */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1440 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {TRAILS.map((d, i) => (
          <motion.path
            key={i}
            d={d}
            stroke="#D8BD91"
            strokeOpacity={0.35}
            strokeWidth={1}
            fill="none"
            initial={reduce ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 2.0, delay: 0.3 + i * 0.2, ease: EASE }}
          />
        ))}
      </svg>

      <div className="relative max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-12 lg:gap-10 items-center">
        <motion.div style={{ y: textY }}>
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE }}
            className="flex flex-wrap items-center gap-3"
          >
            <MonoTag tone="brass">CHAPTER 01 · EVERY VOICE MATTERS</MonoTag>
          </motion.div>

          <h1
            id="hero-title"
            className="mt-7 font-heading font-extrabold text-[#17283E] text-[44px] leading-[1.04] sm:text-[64px] xl:text-[80px] tracking-[-0.035em] devanagari-safe"
          >
            {words.map((line, i) => (
              <span key={i} className="block overflow-hidden pb-[0.08em]">
                <motion.span
                  className={`block ${i === 1 ? 'text-[#17283E]/90' : ''}`}
                  initial={reduce ? false : { y: '105%' }}
                  animate={{ y: '0%' }}
                  transition={{ duration: 1.1, delay: 0.25 + i * 0.16, ease: EASE }}
                >
                  {i === 1 ? (
                    <>
                      {line.split(' ').slice(0, -1).join(' ')}{' '}
                      <span className="relative inline-block">
                        {line.split(' ').slice(-1)}
                        <motion.span
                          aria-hidden="true"
                          className="absolute left-0 right-0 bottom-[0.06em] h-[0.08em] origin-left rounded-full bg-[#B38B52]"
                          initial={reduce ? false : { scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: 1, delay: 1.1, ease: EASE }}
                        />
                      </span>
                    </>
                  ) : (
                    line
                  )}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35, ease: EASE }}
            className="mt-7 max-w-[540px] text-[17px] sm:text-[19px] leading-relaxed text-[#697586] devanagari-safe"
          >
            {copy.heroBody}
          </motion.p>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5, ease: EASE }}
            className="mt-9 flex flex-col sm:flex-row gap-3"
          >
            <button
              type="button"
              onClick={onReport}
              className="group inline-flex items-center justify-center gap-2.5 px-7 min-h-[56px] rounded-2xl bg-[#17283E] hover:bg-[#293D53] text-white text-[15px] font-semibold shadow-[0_12px_30px_rgba(23,40,62,0.18)] transition-colors devanagari-safe"
            >
              {copy.report}
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
            <button
              type="button"
              onClick={onDiscover}
              className="group inline-flex items-center justify-center gap-2.5 px-7 min-h-[56px] rounded-2xl border border-[#E8E4DC] bg-white/80 hover:bg-white text-[#17283E] text-[15px] font-semibold transition-colors devanagari-safe"
            >
              {copy.heroSecondary}
              <ArrowDown className="w-4 h-4 text-[#B38B52] transition-transform group-hover:translate-y-0.5" />
            </button>
          </motion.div>

          <motion.p
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.4 }}
            className="mt-10 max-w-md font-mono text-[11px] leading-relaxed tracking-wide text-[#697586] uppercase devanagari-safe"
          >
            {copy.heroEyebrow}
          </motion.p>
        </motion.div>

        {/* Hero visual */}
        <div className="relative mx-auto w-full max-w-[580px] h-[480px] sm:h-[580px] lg:h-[620px]">
          {/* Signature 3D fingerprint, behind the citizen */}
          <div className="absolute inset-x-0 -top-6 bottom-0">
            <Scene3D
              label="A sculptural champagne-gold fingerprint slowly rotating"
              className="h-full w-full"
              render={(p) => <FingerprintScene {...p} progress={scrollYProgress} />}
              fallback={
                <div className="relative h-full w-full">
                  <DrawnFingerprint className="absolute right-0 top-2 w-[78%]" animate={!reduce} />
                </div>
              }
            />
          </div>

          <motion.div
            style={{ y: imgY, filter: blur, opacity: fade }}
            initial={reduce ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.4, delay: 0.2, ease: EASE }}
            className="absolute left-0 bottom-0 z-10 w-[44%] sm:w-[40%]"
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-[24px] border border-[#E8E4DC] bg-[#F0EDE6] shadow-[0_32px_64px_-28px_rgba(23,40,62,0.32)]">
              <motion.img
                src={heroImg}
                alt="A young woman on a tree-lined street in Pune calmly using her smartphone at golden hour"
                style={{ scale: imgScale }}
                className="h-full w-full object-cover"
                fetchPriority="high"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#17283E]/30 via-transparent to-transparent" />
            </div>
          </motion.div>

          {/* Floating signal cards */}
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.4, ease: EASE }}
            className="absolute z-20 left-0 sm:-left-4 top-[4%] w-[210px] sm:w-[224px] rounded-2xl border border-[#E8E4DC] bg-white/95 p-3.5 shadow-[0_16px_36px_-18px_rgba(23,40,62,0.24)]"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F6F1E7] text-[#B38B52]">
                <Mic className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[12.5px] font-semibold text-[#17283E]">Voice note received</p>
                <p className="font-mono text-[10.5px] text-[#697586]">मराठी · 00:42</p>
              </div>
            </div>
            <div className="mt-3 flex h-6 items-center gap-[3px]" aria-hidden="true">
              {[6, 12, 18, 10, 22, 14, 8, 16, 20, 12, 6, 14, 18, 9, 13, 7].map((h, i) => (
                <span
                  key={i}
                  style={{ height: h, animationDelay: `${i * 0.08}s` }}
                  className="w-[3px] rounded-full bg-[#B38B52]/80 waveform-bar"
                />
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={reduce ? false : { opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, delay: 2.2, ease: EASE }}
            className="absolute z-20 right-0 sm:right-2 bottom-[1%] w-[236px] rounded-2xl border border-[#E8E4DC] bg-white/95 p-3.5 shadow-[0_18px_40px_-18px_rgba(23,40,62,0.3)]"
          >
            <div className="flex items-center justify-between">
              <MonoTag tone="teal">REGISTERED</MonoTag>
              <ShieldCheck className="h-4 w-4 text-[#287B69]" />
            </div>
            <p className="mt-2 font-mono text-[13px] font-semibold text-[#17283E]">CIP-2026-00125</p>
            <p className="mt-0.5 text-[11.5px] text-[#697586]">Confirmed by citizen · Evidence preserved</p>
          </motion.div>
        </div>
      </div>

      <motion.button
        type="button"
        onClick={onDiscover}
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.4, duration: 1 }}
        className="hidden lg:flex absolute left-1/2 -translate-x-1/2 bottom-8 flex-col items-center gap-2 text-[#697586]"
        aria-label="Scroll to Chapter 02"
      >
        <span className="font-mono text-[10px] tracking-[0.22em] uppercase">Scroll the journey</span>
        <span className="relative h-10 w-px overflow-hidden bg-[#E8E4DC]">
          {!reduce && (
            <motion.span
              className="absolute inset-x-0 top-0 h-4 bg-[#B38B52]"
              animate={{ y: [-16, 40] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            />
          )}
        </span>
      </motion.button>
    </section>
  );
};
