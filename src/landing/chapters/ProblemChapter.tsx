import React from 'react';
import { motion, MotionValue, useTransform } from 'motion/react';
import { AlertCircle, CheckCircle2, FileText, Globe, Image as ImageIcon, Loader, Mail, MessageSquare } from 'lucide-react';
import { CipherLogoMark } from '../../components/BrandMark';
import { StickyChapter } from '../primitives';

interface CardSpec {
  key: string;
  title: string;
  problem: React.ReactNode;
  solution: { title: string; body: string };
  from: { x: number; y: number; r: number };
}

const CARDS: CardSpec[] = [
  {
    key: 'language',
    title: 'Language barriers',
    from: { x: -42, y: -32, r: -4 },
    problem: (
      <div className="space-y-2">
        <div className="rounded-lg border border-[#E8E4DC] bg-[#F8F7F3] px-3 py-2 text-[11px] text-[#697586]">
          Statement form · <span className="font-semibold text-[#17283E]">English only</span>
        </div>
        <div className="ml-auto w-fit rounded-xl rounded-tr-sm bg-[#F0EDE6] px-3 py-1.5 text-[12px] text-[#17283E] devanagari-safe">
          मला मराठीत सांगायचे आहे…
        </div>
      </div>
    ),
    solution: { title: 'Speak your language', body: 'English, हिन्दी and मराठी — by voice or text.' },
  },
  {
    key: 'process',
    title: 'Complicated processes',
    from: { x: 44, y: -36, r: 4 },
    problem: (
      <div className="space-y-1.5">
        {['Applicable section / Act', 'Jurisdiction code', 'Offence classification'].map((f) => (
          <div key={f} className="flex items-center justify-between rounded-md border border-[#E8E4DC] px-2.5 py-1.5 text-[11px] text-[#697586]">
            {f}
            <span className="text-[#B94B47]">*</span>
          </div>
        ))}
      </div>
    ),
    solution: { title: 'A guided conversation', body: 'No legal terminology needed to begin.' },
  },
  {
    key: 'evidence',
    title: 'Scattered evidence',
    from: { x: -44, y: 36, r: 4 },
    problem: (
      <div className="flex items-end gap-2">
        {[
          { icon: <MessageSquare className="h-3.5 w-3.5" />, label: 'Chat', r: -8 },
          { icon: <ImageIcon className="h-3.5 w-3.5" />, label: 'Gallery', r: 5 },
          { icon: <Mail className="h-3.5 w-3.5" />, label: 'Email', r: -3 },
          { icon: <FileText className="h-3.5 w-3.5" />, label: 'Paper', r: 9 },
        ].map((f) => (
          <div
            key={f.label}
            style={{ rotate: `${f.r}deg` }}
            className="flex flex-col items-center gap-1 rounded-lg border border-[#E8E4DC] bg-[#F8F7F3] px-2 py-2 text-[10px] text-[#697586]"
          >
            {f.icon}
            {f.label}
          </div>
        ))}
      </div>
    ),
    solution: { title: 'One evidence vault', body: 'Every file linked to the same report.' },
  },
  {
    key: 'updates',
    title: 'No transparent updates',
    from: { x: 42, y: 38, r: -4 },
    problem: (
      <div className="rounded-lg border border-[#E8E4DC] bg-[#F8F7F3] px-3 py-2.5">
        <div className="flex items-center gap-2 text-[11.5px] font-medium text-[#17283E]">
          <Loader className="h-3.5 w-3.5 text-[#697586]" /> Status: Under process
        </div>
        <p className="mt-1 font-mono text-[10px] text-[#697586]">Last update: —</p>
      </div>
    ),
    solution: { title: 'Traceable progress', body: 'Understandable updates at every step.' },
  },
];

const ScatterCard: React.FC<{ card: CardSpec; progress: MotionValue<number>; index: number }> = ({ card, progress, index }) => {
  const x = useTransform(progress, [0.05, 0.55], [card.from.x, 0]);
  const y = useTransform(progress, [0.05, 0.55], [card.from.y, 0]);
  const rotate = useTransform(progress, [0.05, 0.55], [card.from.r, 0]);
  const problemOpacity = useTransform(progress, [0.6, 0.72], [1, 0]);
  const solutionOpacity = useTransform(progress, [0.66, 0.8], [0, 1]);
  const border = useTransform(progress, [0.6, 0.8], ['#E8E4DC', '#D8BD91']);

  return (
    <motion.div
      style={{ x, y, rotate, borderColor: border }}
      className="relative min-h-[150px] rounded-2xl border bg-white p-4 shadow-[0_16px_36px_-20px_rgba(23,40,62,0.25)]"
    >
      <motion.div style={{ opacity: problemOpacity }} className="absolute inset-4">
        <div className="mb-3 flex items-center gap-2 text-[12.5px] font-semibold text-[#17283E]">
          <AlertCircle className="h-4 w-4 text-[#B94B47]/80" />
          <span className="font-mono text-[10px] text-[#697586]">0{index + 1}</span>
          {card.title}
        </div>
        {card.problem}
      </motion.div>
      <motion.div style={{ opacity: solutionOpacity }} className="absolute inset-4 flex flex-col justify-end">
        <CheckCircle2 className="mb-auto h-5 w-5 text-[#287B69]" />
        <p className="font-heading text-[16px] font-bold text-[#17283E]">{card.solution.title}</p>
        <p className="mt-1 text-[12.5px] text-[#697586] devanagari-safe">{card.solution.body}</p>
      </motion.div>
    </motion.div>
  );
};

const Connectors: React.FC<{ progress: MotionValue<number> }> = ({ progress }) => {
  const len = useTransform(progress, [0.55, 0.85], [0, 1]);
  const markScale = useTransform(progress, [0.55, 0.8], [0.4, 1]);
  const markOpacity = useTransform(progress, [0.55, 0.75], [0, 1]);
  return (
    <>
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {['M50 50 L25 25', 'M50 50 L75 25', 'M50 50 L25 75', 'M50 50 L75 75'].map((d) => (
          <motion.path key={d} d={d} stroke="#B38B52" strokeWidth="0.35" fill="none" vectorEffect="non-scaling-stroke" style={{ pathLength: len }} />
        ))}
      </svg>
      <motion.div
        style={{ scale: markScale, opacity: markOpacity }}
        className="absolute left-1/2 top-1/2 z-10 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-2xl border border-[#D8BD91] bg-white shadow-[0_10px_30px_-10px_rgba(179,139,82,0.6)]"
      >
        <CipherLogoMark size={38} />
      </motion.div>
    </>
  );
};

export const ProblemChapter: React.FC = () => (
  <StickyChapter
    id="problem"
    num="02"
    label="The problem"
    tone="stone"
    headline="Reporting an incident should never become another struggle."
    body="Citizens need a simpler way to communicate what happened, share information and understand what happens next."
    steps={['Four everyday barriers', 'Disconnected channels align', 'One platform. One connected journey.']}
    footnote={
      <p className="font-heading text-[20px] font-bold text-[#17283E]">
        One platform. <span className="text-[#B38B52]">One connected journey.</span>
      </p>
    }
  >
    {({ progress }) => {
      return (
        <div className="relative mx-auto max-w-[620px]">
          <FrameChrome progress={progress} />
          <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-10 p-5 pt-14 sm:p-9 sm:pt-14">
            {CARDS.map((c, i) => (
              <ScatterCard key={c.key} card={c} progress={progress} index={i} />
            ))}
            <div className="hidden sm:block">
              <Connectors progress={progress} />
            </div>
          </div>
        </div>
      );
    }}
  </StickyChapter>
);

const FrameChrome: React.FC<{ progress: MotionValue<number> }> = ({ progress }) => {
  const opacity = useTransform(progress, [0.45, 0.7], [0, 1]);
  return (
    <motion.div style={{ opacity }} className="absolute inset-0 rounded-[28px] border border-[#E8E4DC] bg-white/60" aria-hidden="true">
      <div className="flex items-center gap-2 border-b border-[#E8E4DC] px-5 py-3">
        <span className="h-2 w-2 rounded-full bg-[#E8E4DC]" />
        <span className="h-2 w-2 rounded-full bg-[#E8E4DC]" />
        <span className="ml-2 flex items-center gap-1.5 font-mono text-[10px] text-[#697586]">
          <Globe className="h-3 w-3" /> cipher · citizen journey
        </span>
      </div>
    </motion.div>
  );
};
