import React from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, BookCheck, FileSearch, Gauge, Languages, Network, Tags } from 'lucide-react';
import { EASE, MonoTag, StickyChapter, TrustNote } from '../primitives';

const MODULES = [
  { name: 'Language understanding', out: 'मराठी → structured · original kept', icon: Languages, pos: { x: 14, y: 15 } },
  { name: 'Classification', out: 'Proposed: Theft — not a finding', icon: Tags, pos: { x: 86, y: 15 } },
  { name: 'Policy validation', out: '1 optional field: IMEI', icon: BookCheck, pos: { x: 88, y: 50 } },
  { name: 'Historical retrieval', out: 'Relevant past guidance found', icon: FileSearch, pos: { x: 86, y: 85 } },
  { name: 'Duplicate detection', out: 'No duplicate report found', icon: Network, pos: { x: 14, y: 85 } },
  { name: 'Priority & SLA', out: 'Standard workflow · indicative', icon: Gauge, pos: { x: 12, y: 50 } },
];

const FIELDS = [
  { k: 'Incident', v: 'Mobile phone theft' },
  { k: 'Category', v: 'Proposed classification', proposed: true },
  { k: 'Date', v: 'Citizen-provided date' },
  { k: 'Evidence', v: 'Two uploaded files' },
  { k: 'Location', v: 'Pune Station bus stop' },
  { k: 'Time', v: 'Approximately 7:30 PM' },
];

export const IntelligenceChapter: React.FC = () => (
  <StickyChapter
    id="intelligence"
    num="04"
    label="The intelligence"
    headline="Intelligence that understands the bigger picture."
    body="CIPHER's AI agents help identify relevant details, organise information, detect missing fields and assess the appropriate workflow."
    steps={[...MODULES.map((m) => m.name), 'A structured grievance emerges']}
    footnote={
      <TrustNote>
        AI assists with understanding and processing. Citizens remain in control of their report, and consequential decisions follow authorised procedures.
      </TrustNote>
    }
  >
    {({ step }) => (
      <div className="relative mx-auto w-full max-w-[700px]">
        {/* Desktop architectural network */}
        <div className="relative hidden sm:block aspect-[1.28/1]">
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <circle cx="50" cy="50" r="34" fill="none" stroke="#E8E4DC" strokeWidth="0.25" strokeDasharray="0.8 1.2" vectorEffect="non-scaling-stroke" />
            {MODULES.map((m, i) => (
              <g key={m.name}>
                <line x1="50" y1="50" x2={m.pos.x} y2={m.pos.y} stroke="#E8E4DC" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                <motion.line
                  x1="50"
                  y1="50"
                  x2={m.pos.x}
                  y2={m.pos.y}
                  stroke="#B38B52"
                  strokeWidth="1.4"
                  vectorEffect="non-scaling-stroke"
                  initial={false}
                  animate={{ pathLength: i <= step ? 1 : 0, opacity: i <= step ? 1 : 0 }}
                  transition={{ duration: 0.8, ease: EASE }}
                />
              </g>
            ))}
            {/* Lateral links forming the graph */}
            {MODULES.map((m, i) => {
              const n = MODULES[(i + 1) % MODULES.length];
              const on = step >= MODULES.length - 1 || (i < step && i + 1 <= step);
              return (
                <motion.line
                  key={`l-${i}`}
                  x1={m.pos.x}
                  y1={m.pos.y}
                  x2={n.pos.x}
                  y2={n.pos.y}
                  stroke="#D8BD91"
                  strokeWidth="0.8"
                  strokeDasharray="2 3"
                  vectorEffect="non-scaling-stroke"
                  initial={false}
                  animate={{ opacity: on ? 0.9 : 0 }}
                  transition={{ duration: 0.6 }}
                />
              );
            })}
          </svg>

          {MODULES.map((m, i) => {
            const Icon = m.icon;
            const active = i === step;
            const lit = i <= step;
            return (
              <motion.div
                key={m.name}
                style={{ left: `${m.pos.x}%`, top: `${m.pos.y}%` }}
                className="absolute w-[158px] -translate-x-1/2 -translate-y-1/2"
                initial={false}
                animate={{ scale: active ? 1.04 : 1, opacity: lit ? 1 : 0.55 }}
                transition={{ duration: 0.5, ease: EASE }}
              >
                <div
                  className={`rounded-2xl border bg-white p-3 transition-[border-color,box-shadow] duration-500 ${
                    active ? 'border-[#B38B52] shadow-[0_14px_34px_-14px_rgba(179,139,82,0.6)]' : lit ? 'border-[#D8BD91]/70' : 'border-[#E8E4DC]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors duration-500 ${lit ? 'bg-[#17283E] text-white' : 'bg-[#F0EDE6] text-[#697586]'}`}>
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <span className="text-[11.5px] font-semibold leading-tight text-[#17283E]">{m.name}</span>
                  </div>
                  <motion.p
                    initial={false}
                    animate={{ opacity: lit ? 1 : 0, height: lit ? 'auto' : 0 }}
                    className="overflow-hidden font-mono text-[10px] leading-snug text-[#697586] devanagari-safe"
                  >
                    <span className="block pt-2">{m.out}</span>
                  </motion.p>
                </div>
              </motion.div>
            );
          })}

          <IncidentCard step={step} className="absolute left-1/2 top-1/2 w-[248px] -translate-x-1/2 -translate-y-1/2" />
        </div>

        {/* Mobile stacked */}
        <div className="sm:hidden space-y-4">
          <IncidentCard step={step} />
          <div className="grid grid-cols-2 gap-2.5">
            {MODULES.map((m) => {
              const Icon = m.icon;
              return (
                <div key={m.name} className="rounded-xl border border-[#D8BD91]/70 bg-white p-3">
                  <Icon className="h-4 w-4 text-[#B38B52]" />
                  <p className="mt-1.5 text-[12px] font-semibold text-[#17283E]">{m.name}</p>
                  <p className="mt-1 font-mono text-[10px] text-[#697586] devanagari-safe">{m.out}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    )}
  </StickyChapter>
);

const IncidentCard: React.FC<{ step: number; className?: string }> = ({ step, className = '' }) => (
  <div className={`z-10 rounded-[22px] border border-[#E8E4DC] bg-white p-4 shadow-[0_30px_60px_-28px_rgba(23,40,62,0.45)] ${className}`}>
    <div className="flex items-center justify-between">
      <span className="font-mono text-[10px] tracking-wider text-[#697586]">INCIDENT DRAFT</span>
      <MonoTag tone="teal">LIVE</MonoTag>
    </div>
    <p className="mt-2 text-[12px] leading-relaxed text-[#697586] italic">“My phone was stolen at the bus stop yesterday…”</p>
    <dl className="mt-3 space-y-1.5">
      {FIELDS.map((f, i) => (
        <motion.div
          key={f.k}
          initial={false}
          animate={{ opacity: i <= step ? 1 : 0.35, x: i <= step ? 0 : 6 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="flex items-center justify-between gap-2 rounded-lg bg-[#F8F7F3] px-2.5 py-1.5"
        >
          <dt className="text-[10.5px] text-[#697586]">{f.k}</dt>
          <dd className={`text-right text-[11.5px] font-semibold ${f.proposed ? 'text-[#8A6836]' : 'text-[#17283E]'}`}>{i <= step ? f.v : '—'}</dd>
        </motion.div>
      ))}
    </dl>
    <p className="mt-3 flex items-center gap-1.5 text-[10px] text-[#697586]">
      <AlertTriangle className="h-3 w-3 text-[#B38B52]" /> Category is a routing suggestion, not a legal finding.
    </p>
  </div>
);
