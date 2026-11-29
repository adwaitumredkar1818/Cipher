import React, { useRef, useState } from 'react';
import { motion, MotionValue, useMotionValue, useMotionValueEvent, useScroll, useTransform } from 'motion/react';
import { ArrowRight, PhoneCall } from 'lucide-react';
import jaaliImg from '../../assets/landing/jaali-architecture.webp';
import { CipherLogoMark } from '../../components/BrandMark';
import { LanguageCode } from '../../types/cipher';
import { LANDING_COPY } from '../copy';
import { ChapterLabel, Reveal, useCinematic } from '../primitives';
import { milestoneAt, RING_MILESTONES, RING_STATUS } from '../copy';

const reachedAt = (v: number) => RING_MILESTONES.filter((_, i) => v >= milestoneAt(i)).length;

/** DOM status cards kept in sync with the 3D milestones. */
const JourneyStatus: React.FC<{ progress: MotionValue<number> }> = ({ progress }) => {
  const [reached, setReached] = useState(() => reachedAt(progress.get()));
  useMotionValueEvent(progress, 'change', (v) => setReached(reachedAt(v)));
  const wordmark = useTransform(progress, [0.84, 0.94], [0, 1]);
  const wordmarkY = useTransform(progress, [0.84, 0.94], [10, 0]);
  return (
    <div className="relative">
      <motion.div style={{ opacity: wordmark, y: wordmarkY }} className="-mt-2 mb-4 flex items-center justify-center gap-3" aria-hidden={reached < 6}>
        <CipherLogoMark size={34} />
        <span className="font-brand text-[26px] font-extrabold tracking-[0.18em] text-[#17283E]">CIPHER</span>
      </motion.div>
      <ol className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2" aria-label="Accountability journey">
        {RING_MILESTONES.map((m, i) => {
          const done = i < reached;
          const current = i === reached - 1;
          return (
            <li
              key={m}
              aria-current={current ? 'step' : undefined}
              className={`rounded-xl border px-3 py-2 transition-colors duration-500 ${
                current ? 'border-[#17283E] bg-white' : done ? 'border-[#D8BD91] bg-white/90' : 'border-[#E8E4DC] bg-white/50'
              }`}
            >
              <p className={`font-mono text-[10px] ${done ? 'text-[#A8895E]' : 'text-[#697586]/70'}`}>0{i + 1}</p>
              <p className={`text-[12.5px] font-semibold ${done ? 'text-[#17283E]' : 'text-[#697586]'}`}>{m}</p>
              <p className="text-[11px] leading-snug text-[#697586]">{RING_STATUS[i]}</p>
            </li>
          );
        })}
      </ol>
      <p className="mt-2 text-center text-[11px] text-[#697586]">Illustrative journey — steps and timelines vary by case and department.</p>
    </div>
  );
};

const STAGES = ['Voice', 'Understanding', 'Evidence', 'Routing', 'Action', 'Accountability'];
const XS = [70, 250, 430, 610, 790, 970];

// One continuous ridge-like line weaving through every stage toward the mark.
const JOURNEY_PATH = (() => {
  let d = 'M 0 130';
  const pts = [...XS, 1120];
  let prev = 0;
  pts.forEach((x, i) => {
    const amp = i % 2 === 0 ? -46 : 46;
    const mid = (prev + x) / 2;
    d += ` C ${mid - 30} ${130 + amp}, ${mid + 30} ${130 + amp}, ${x} 130`;
    prev = x;
  });
  return d;
})();

const Stage: React.FC<{ i: number; progress: MotionValue<number> }> = ({ i, progress }) => {
  const at = 0.12 + (i / STAGES.length) * 0.62;
  const opacity = useTransform(progress, [at - 0.04, at + 0.04], [0.3, 1]);
  const scale = useTransform(progress, [at - 0.04, at + 0.04], [0.85, 1]);
  const fill = useTransform(progress, [at - 0.02, at + 0.03], ['#FFFFFF', '#17283E']);
  return (
    <motion.div style={{ left: `${(XS[i] / 1200) * 100}%`, opacity }} className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
      <motion.span style={{ scale, backgroundColor: fill }} className="block h-4 w-4 rotate-45 border-2 border-[#17283E]" />
      <span className="absolute top-8 whitespace-nowrap font-mono text-[11px] tracking-[0.16em] uppercase text-[#17283E]">{STAGES[i]}</span>
      <span className="absolute -top-9 font-mono text-[10px] text-[#B38B52]">0{i + 1}</span>
    </motion.div>
  );
};

interface OutcomeProps {
  language: LanguageCode;
  onReport: () => void;
  onExplore: () => void;
}

export const OutcomeChapter: React.FC<OutcomeProps> = ({ language, onReport, onExplore }) => {
  const copy = LANDING_COPY[language];
  const { pinned, reduce } = useCinematic();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const full = useMotionValue(1);
  const progress = pinned ? scrollYProgress : full;
  const pathLength = useTransform(progress, [0.08, 0.82], [0, 1]);
  const logoScale = useTransform(progress, [0.78, 0.92], [0.5, 1]);
  const logoOpacity = useTransform(progress, [0.76, 0.88], [0, 1]);

  const imgRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: imgProgress } = useScroll({ target: imgRef, offset: ['start end', 'end start'] });
  const imgY = useTransform(imgProgress, [0, 1], reduce ? [0, 0] : [-60, 60]);

  return (
    <section id="mission" aria-labelledby="mission-title" className="relative bg-[#F8F7F3] scroll-mt-16">
      <div ref={ref} style={{ height: pinned ? '240vh' : 'auto' }} className="relative">
        <div className={pinned ? 'sticky top-0 h-screen flex items-center overflow-x-clip' : 'py-16 sm:py-24'}>
          <div className="w-full max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12">
            <div className="max-w-3xl">
              <ChapterLabel num="08" label="The outcome" />
              <h2 id="mission-title" className="mt-4 font-heading text-[32px] sm:text-[44px] xl:text-[52px] font-bold leading-[1.08] tracking-[-0.025em] text-[#17283E]">
                Technology should make accountability visible.
              </h2>
              <p className="mt-4 max-w-2xl text-[15.5px] sm:text-[17px] leading-[1.65] text-[#697586]">
                CIPHER brings reporting, evidence, communication and progress tracking together, helping citizens stay informed throughout the grievance journey.
              </p>
            </div>

            <div className="mt-8 space-y-6">
              <div className="relative hidden md:block aspect-[1200/240]">
                <svg viewBox="0 0 1200 240" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
                  <path d={JOURNEY_PATH} stroke="#E8E4DC" strokeWidth="1.5" fill="none" />
                  <motion.path d={JOURNEY_PATH} stroke="#B38B52" strokeWidth="2.2" strokeLinecap="round" fill="none" style={{ pathLength }} />
                  <motion.path d={JOURNEY_PATH} stroke="#D8BD91" strokeWidth="1" fill="none" strokeOpacity="0.55" transform="translate(0 10)" style={{ pathLength }} />
                  <motion.path d={JOURNEY_PATH} stroke="#D8BD91" strokeWidth="1" fill="none" strokeOpacity="0.55" transform="translate(0 -10)" style={{ pathLength }} />
                </svg>
                {STAGES.map((_, i) => (
                  <Stage key={i} i={i} progress={progress} />
                ))}
                <motion.div
                  style={{ left: `${(1120 / 1200) * 100}%`, scale: logoScale, opacity: logoOpacity }}
                  className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-24 w-24 items-center justify-center rounded-[24px] border border-[#D8BD91] bg-white shadow-[0_20px_50px_-20px_rgba(179,139,82,0.55)]"
                >
                  <CipherLogoMark size={56} />
                </motion.div>
              </div>
              <ol className="mt-8 md:hidden relative space-y-5 border-l-2 border-[#D8BD91] pl-6">
                {STAGES.map((s, i) => (
                  <li key={s} className="relative">
                    <span className="absolute -left-[33px] top-1 h-3.5 w-3.5 rotate-45 border-2 border-[#17283E] bg-[#17283E]" />
                    <span className="font-mono text-[10px] text-[#B38B52]">0{i + 1}</span>
                    <p className="font-mono text-[13px] tracking-[0.14em] uppercase text-[#17283E]">{s}</p>
                  </li>
                ))}
                <li className="relative pt-2">
                  <CipherLogoMark size={48} />
                </li>
              </ol>
              <JourneyStatus progress={progress} />
            </div>
          </div>
        </div>
      </div>

      {/* Final call to action */}
      <div ref={imgRef} className="relative overflow-hidden">
        <motion.img
          src={jaaliImg}
          alt=""
          aria-hidden="true"
          loading="lazy"
          style={{ y: imgY }}
          className="absolute inset-0 h-[120%] -top-[10%] w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#F8F7F3] via-[#F8F7F3]/80 to-[#F8F7F3]/90" />
        <div className="relative max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 py-28 sm:py-40 text-center">
          <Reveal>
            <h2 className="mx-auto max-w-4xl font-heading text-[38px] sm:text-[58px] xl:text-[68px] font-extrabold leading-[1.06] tracking-[-0.035em] text-[#17283E] devanagari-safe">
              {copy.finalHeadline}
            </h2>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={onReport}
                className="group inline-flex w-full sm:w-auto items-center justify-center gap-2.5 px-8 min-h-[56px] rounded-2xl bg-[#17283E] hover:bg-[#293D53] text-white text-[15px] font-semibold shadow-[0_12px_30px_rgba(23,40,62,0.2)] transition-colors devanagari-safe"
              >
                {copy.report}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
              <button
                type="button"
                onClick={onExplore}
                className="inline-flex w-full sm:w-auto items-center justify-center px-8 min-h-[56px] rounded-2xl border border-[#E8E4DC] bg-white/90 hover:bg-white text-[#17283E] text-[15px] font-semibold transition-colors devanagari-safe"
              >
                {copy.explore}
              </button>
            </div>
          </Reveal>
          <Reveal delay={0.25}>
            <a href="tel:112" className="mt-10 inline-flex items-center gap-2 rounded-full border border-[#B94B47]/25 bg-white/90 px-4 py-2 text-[13px] font-medium text-[#B94B47] devanagari-safe">
              <PhoneCall className="h-4 w-4" />
              {copy.emergency}
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
};
