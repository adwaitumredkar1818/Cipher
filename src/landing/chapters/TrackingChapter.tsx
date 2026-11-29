import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Bell, Check, MessageCircle } from 'lucide-react';
import { CipherAssistantMark } from '../../components/BrandMark';
import { EASE, MonoTag, StickyChapter } from '../primitives';

const MILESTONES = [
  { title: 'Report submitted', meta: 'Confirmed by citizen', time: '17 Apr · 20:12' },
  { title: 'Initial assessment completed', meta: 'Category proposed for review', time: '18 Apr · 09:40' },
  { title: 'Responsible department assigned', meta: 'Local police station, Pune', time: '18 Apr · 11:05' },
  { title: 'Action in progress', meta: 'Preliminary review underway', time: '19 Apr · 10:20' },
  { title: 'Department response received', meta: 'Update shared with citizen', time: 'Pending' },
  { title: 'Citizen review', meta: 'Your feedback on the outcome', time: 'Pending' },
];

const QA: { q: string; a: string }[] = [
  {
    q: 'Which department is handling it?',
    a: 'Your report is assigned to the local police station covering the Pune Railway Station area. A linked IMEI request has been shared with the cybercrime cell.',
  },
  {
    q: 'Why is my report delayed?',
    a: 'Your report is in preliminary review. Timelines vary by case and department; I will notify you as soon as the department records an update.',
  },
  {
    q: 'What happens next?',
    a: 'The officer may contact you for clarification or ask you to visit in person. Any request will appear here and on your selected channels.',
  },
  {
    q: 'Is any information required from me?',
    a: 'Nothing is required right now. Adding your handset IMEI, if available, may help the cybercrime cell with tracing.',
  },
];

export const TrackingChapter: React.FC = () => {
  const [picked, setPicked] = useState<number | null>(null);

  return (
    <StickyChapter
      id="tracking"
      num="07"
      label="The journey"
      tone="stone"
      headline="Never be left wondering what happens next."
      body="Track progress, understand updates, receive notifications and ask questions about your report through CIPHER's Case Companion."
      steps={['Report submitted', 'Assessment and assignment', 'A status update arrives', 'Ask the Case Companion', 'The journey moves forward']}
      footnote={
        <div className="space-y-3">
          <MonoTag tone="brass">TRANSPARENT CASE TRACKING</MonoTag>
          <p className="text-[14px] text-[#17283E]">Every important update should be understandable and traceable.</p>
        </div>
      }
    >
      {({ step }) => <TrackingVisual step={step} picked={picked} setPicked={setPicked} />}
    </StickyChapter>
  );
};

const STEP_TO_MILESTONE = [0, 2, 3, 3, 4];

const TrackingVisual: React.FC<{ step: number; picked: number | null; setPicked: (i: number) => void }> = ({ step, picked, setPicked }) => {
  const reached = STEP_TO_MILESTONE[step] ?? 4;
  const autoQ = step >= 3 ? 0 : null;
  const active = picked ?? autoQ;
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    if (active === null) return;
    setTyping(true);
    const t = setTimeout(() => setTyping(false), 650);
    return () => clearTimeout(t);
  }, [active]);

  return (
    <div className="relative mx-auto grid max-w-[700px] grid-cols-1 md:grid-cols-[1fr_1fr] gap-4">
      {/* Timeline */}
      <div className="rounded-[24px] border border-[#E8E4DC] bg-white p-5 shadow-[0_20px_48px_-28px_rgba(23,40,62,0.22)]">
        <div className="mb-4 flex items-center justify-between">
          <span className="font-mono text-[12px] font-semibold text-[#17283E]">CIP-2026-00125</span>
          <MonoTag tone="teal">ACTIVE</MonoTag>
        </div>
        <ol className="relative">
          {MILESTONES.map((m, i) => {
            const done = i < reached;
            const current = i === reached;
            return (
              <li key={m.title} className="relative flex gap-3 pb-4 last:pb-0">
                {i < MILESTONES.length - 1 && (
                  <span className="absolute left-[11px] top-6 bottom-0 w-px bg-[#E8E4DC]">
                    <motion.span className="block w-px origin-top bg-[#287B69]" initial={false} animate={{ height: done ? '100%' : '0%' }} transition={{ duration: 0.6, ease: EASE }} />
                  </span>
                )}
                <motion.span
                  initial={false}
                  animate={{ scale: current ? 1.08 : 1 }}
                  className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors duration-500 ${
                    done ? 'border-[#287B69] bg-[#287B69] text-white' : current ? 'border-[#B38B52] bg-[#F6F1E7]' : 'border-[#E8E4DC] bg-white'
                  }`}
                >
                  {done ? <Check className="h-3.5 w-3.5" /> : current ? <span className="h-2 w-2 rounded-full bg-[#B38B52]" /> : null}
                </motion.span>
                <div className="min-w-0">
                  <p className={`text-[13px] font-semibold transition-colors duration-500 ${i <= reached ? 'text-[#17283E]' : 'text-[#697586]/70'}`}>{m.title}</p>
                  <p className="text-[11.5px] text-[#697586]">{m.meta}</p>
                  <p className="font-mono text-[10px] text-[#697586]/80">{i <= reached ? m.time : '—'}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Companion */}
      <div className="relative flex flex-col rounded-[24px] border border-[#E8E4DC] bg-white p-5 shadow-[0_20px_48px_-28px_rgba(23,40,62,0.22)]">
        <AnimatePresence>
          {step >= 2 && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="mb-4 flex items-start gap-2.5 rounded-xl border border-[#D8BD91] bg-[#F6F1E7] p-3"
              role="status"
            >
              <Bell className="mt-0.5 h-4 w-4 shrink-0 text-[#B38B52]" />
              <div>
                <p className="text-[12px] font-semibold text-[#17283E]">Status update</p>
                <p className="text-[11.5px] text-[#697586]">Preliminary review has started at your local police station.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center gap-2">
          <CipherAssistantMark size={28} />
          <div>
            <p className="text-[13px] font-semibold text-[#17283E]">Case Companion</p>
            <p className="text-[11px] text-[#697586]">Ask about your report</p>
          </div>
        </div>

        <div className="mt-4 flex-1 min-h-[120px]" aria-live="polite">
          {active !== null && (
            <div className="space-y-2.5">
              <div className="ml-auto w-fit max-w-[90%] rounded-2xl rounded-tr-md bg-[#F0EDE6] px-3 py-2 text-[12.5px] text-[#17283E]">{QA[active].q}</div>
              {typing ? (
                <div className="flex w-fit gap-1 rounded-2xl rounded-tl-md border border-[#E8E4DC] px-3 py-2.5">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#B38B52]" style={{ animationDelay: `${i * 0.12}s` }} />
                  ))}
                </div>
              ) : (
                <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="max-w-[95%] rounded-2xl rounded-tl-md border border-[#E8E4DC] px-3 py-2 text-[12.5px] leading-relaxed text-[#17283E]">
                  {QA[active].a}
                </motion.div>
              )}
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {QA.map((qa, i) => (
            <button
              key={qa.q}
              type="button"
              onClick={() => setPicked(i)}
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 min-h-[32px] text-[11.5px] transition-colors ${
                active === i ? 'border-[#17283E] bg-[#17283E] text-white' : 'border-[#E8E4DC] bg-[#F8F7F3] text-[#17283E] hover:border-[#B38B52]'
              }`}
            >
              <MessageCircle className="h-3 w-3" />
              {qa.q}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
