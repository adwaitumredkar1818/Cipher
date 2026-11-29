import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Camera, FileAudio, FileText, Fingerprint, Lock, MapPin, ScanText, Video } from 'lucide-react';
import busStopImg from '../../assets/landing/evidence-bus-stop.webp';
import { EASE, MonoTag, StickyChapter, TrustNote } from '../primitives';

const CAPTIONS = [
  { title: 'Original photograph', body: 'Preserved exactly as submitted · captured 17 Apr 2026, 19:24 IST' },
  { title: 'Original invoice document', body: 'Purchase invoice · pages kept intact' },
  { title: 'Original video', body: 'Bus shelter clip · reviewed frame by frame, never altered' },
  { title: 'Original voice statement', body: '00:42 in मराठी · audio preserved' },
  { title: 'AI-extracted metadata', body: 'Timestamps, IMEI and transcript · marked unverified, kept separate from originals' },
  { title: 'One connected evidence vault', body: '4 originals and 3 AI extractions linked to CIP-2026-00125' },
];

const TIMELINE = [
  { t: '19:24', label: 'Photograph · bus_stop_evening.jpg', icon: Camera },
  { t: '19:31', label: 'Invoice · samsung_s23_invoice.pdf', icon: FileText },
  { t: '19:52', label: 'Voice statement · 00:42 मराठी', icon: FileAudio },
  { t: '20:05', label: 'Video · shelter_cctv_request.mov', icon: Video },
];

const panel = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.25, ease: EASE },
};

export const EvidenceChapter: React.FC = () => (
  <StickyChapter
    id="evidence"
    num="05"
    label="The evidence"
    tone="stone"
    headline={
      <>
        Evidence, organised.
        <br />
        Context, preserved.
      </>
    }
    body="Photographs, videos, audio and documents can be brought together in one secure, traceable evidence workflow."
    steps={['A photograph enters', 'A document unfolds', 'Video separates into frames', 'The audio waveform appears', 'AI metadata is extracted', 'Golden threads connect everything']}
    footnote={
      <div className="space-y-3">
        <MonoTag tone="brass">SECURE EVIDENCE MANAGEMENT</MonoTag>
        <TrustNote>Original evidence is preserved. AI-generated descriptions remain distinguishable from verified information.</TrustNote>
      </div>
    }
  >
    {({ step, pinned }) => {
      const fs = [0, 1, 2, 3, 3, 4][step] ?? 4;
      return (
      <div className="mx-auto max-w-[640px] space-y-3">
        <div className="rounded-[24px] border border-[#E8E4DC] bg-white shadow-[0_28px_60px_-32px_rgba(23,40,62,0.28)] overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E8E4DC] px-5 py-3.5">
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-[#287B69]" />
              <span className="text-[13px] font-semibold text-[#17283E]">Evidence vault</span>
              <span className="font-mono text-[11px] text-[#697586]">CIP-2026-00125</span>
            </div>
            <MonoTag tone="teal">ORIGINALS PRESERVED</MonoTag>
          </div>

          <div className="relative min-h-[300px] p-5">
            <AnimatePresence mode="wait">
              {(pinned ? fs === 0 : false) && (
                <motion.div key="photo" {...panel} className="grid grid-cols-1 sm:grid-cols-[1.2fr_1fr] gap-4">
                  <img src={busStopImg} alt="Bus shelter photograph submitted as evidence" loading="lazy" className="h-56 w-full rounded-2xl object-cover border border-[#E8E4DC]" />
                  <dl className="space-y-2 text-[12px]">
                    {[
                      ['Captured', '17 Apr 2026 · 19:24 IST'],
                      ['Device', 'Citizen smartphone'],
                      ['Location', 'Near Pune Station'],
                      ['SHA-256', '9f3c…a71e'],
                    ].map(([k, v]) => (
                      <div key={k} className="rounded-xl bg-[#F8F7F3] px-3 py-2">
                        <dt className="text-[10.5px] text-[#697586]">{k}</dt>
                        <dd className="font-mono text-[12px] text-[#17283E]">{v}</dd>
                      </div>
                    ))}
                    <p className="flex items-center gap-1.5 pt-1 text-[11px] text-[#287B69]">
                      <Fingerprint className="h-3.5 w-3.5" /> Provenance recorded
                    </p>
                  </dl>
                </motion.div>
              )}
              {pinned && fs === 1 && (
                <motion.div key="doc" {...panel} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="relative rounded-2xl border border-[#E8E4DC] bg-[#F8F7F3] p-4">
                    <div className="flex items-center justify-between">
                      <p className="font-mono text-[10px] text-[#697586]">samsung_s23_invoice.pdf</p>
                      <MonoTag tone="teal">ORIGINAL</MonoTag>
                    </div>
                    <div className="mt-4 space-y-2">
                      {[90, 70, 85, 55, 78, 40, 66].map((w, i) => (
                        <div key={i} className="h-2 rounded bg-[#E8E4DC]" style={{ width: `${w}%` }} />
                      ))}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-[#D8BD91] bg-[#F6F1E7]/60 p-4">
                    <p className="flex items-center gap-1.5 text-[12px] font-semibold text-[#17283E]">
                      <ScanText className="h-4 w-4 text-[#B38B52]" /> Extracted text
                    </p>
                    <div className="mt-3 space-y-1.5 font-mono text-[11px] text-[#17283E]">
                      <p>Model: Galaxy S23 · 128 GB</p>
                      <p>IMEI: 35•••••••••4821</p>
                      <p>Invoice date: 14 Nov 2025</p>
                    </div>
                    <div className="mt-4"><MonoTag tone="brass">AI EXTRACTED · UNVERIFIED</MonoTag></div>
                  </div>
                </motion.div>
              )}
              {pinned && fs === 2 && (
                <motion.div key="video" {...panel} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] text-[#697586]">shelter_cctv_request.mov · 00:18</span>
                    <MonoTag tone="teal">ORIGINAL · UNALTERED</MonoTag>
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    {['00:04', '00:09', '00:14'].map((ts) => (
                      <div key={ts} className="overflow-hidden rounded-xl border border-[#E8E4DC] bg-[#F8F7F3]">
                        <img src={busStopImg} alt={`Video frame at ${ts}`} className="h-28 w-full object-cover" />
                        <p className="px-2.5 py-1.5 font-mono text-[10px] text-[#697586]">Frame {ts}</p>
                      </div>
                    ))}
                  </div>
                  <p className="text-[12px] text-[#697586]">Reviewed frame by frame; original video stream remains sealed with SHA-256 checksum.</p>
                </motion.div>
              )}
              {pinned && fs === 3 && (
                <motion.div key="audio" {...panel} className="space-y-4">
                  <div className="flex items-center gap-3 rounded-2xl border border-[#E8E4DC] bg-[#F8F7F3] px-4 py-4">
                    <FileAudio className="h-5 w-5 text-[#B38B52]" />
                    <div className="flex h-10 flex-1 items-center gap-[3px]" aria-hidden="true">
                      {Array.from({ length: 48 }, (_, i) => (
                        <span key={i} className="w-[3px] flex-1 rounded-full bg-[#17283E]/70 waveform-bar" style={{ height: 6 + ((i * 37) % 30), animationDelay: `${i * 0.04}s` }} />
                      ))}
                    </div>
                    <span className="font-mono text-[11px] text-[#697586]">00:42</span>
                  </div>
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.5, ease: EASE }} className="rounded-2xl border border-[#D8BD91] bg-white p-4">
                    <p className="text-[12px] font-semibold text-[#17283E]">Transcript · मराठी → English</p>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-[#17283E] devanagari-safe">
                      “काल संध्याकाळी साधारण ७:३० वाजता पुणे स्टेशन बस थांब्यावर…”
                    </p>
                    <p className="mt-1.5 text-[12.5px] text-[#697586]">“Yesterday around 7:30 PM at the Pune Station bus stop…”</p>
                    <div className="mt-3 flex flex-wrap gap-2"><MonoTag tone="brass">AI TRANSCRIPT</MonoTag><MonoTag tone="teal">REVIEWED BY CITIZEN</MonoTag></div>
                  </motion.div>
                </motion.div>
              )}
              {(!pinned || fs === 4) && (
                <motion.div key="timeline" {...panel}>
                  <div className="mb-4 flex items-center justify-between">
                    <p className="text-[13px] font-semibold text-[#17283E]">Evidence timeline</p>
                    <span className="flex items-center gap-1 text-[11px] text-[#697586]"><MapPin className="h-3 w-3" /> Pune Station</span>
                  </div>
                  <ol className="relative space-y-2.5 pl-6">
                    <motion.span
                      aria-hidden="true"
                      className="absolute left-[7px] top-2 bottom-2 w-px origin-top bg-gradient-to-b from-[#B38B52] to-[#D8BD91]"
                      initial={pinned ? { scaleY: 0 } : false}
                      animate={{ scaleY: 1 }}
                      transition={{ duration: 0.8, ease: EASE }}
                    />
                    {TIMELINE.map((e, i) => {
                      const Icon = e.icon;
                      return (
                        <motion.li
                          key={e.t}
                          initial={pinned ? { opacity: 0, x: 12 } : false}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.1 + i * 0.1, duration: 0.45, ease: EASE }}
                          className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-[#E8E4DC] bg-[#F8F7F3] px-3.5 py-2.5"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="absolute -left-[22px] h-2.5 w-2.5 rotate-45 border border-[#B38B52] bg-white" />
                            <span className="font-mono text-[11px] shrink-0 text-[#697586]">{e.t}</span>
                            <Icon className="h-4 w-4 shrink-0 text-[#B38B52]" />
                            <span className="text-[12.5px] text-[#17283E] break-words devanagari-safe">{e.label}</span>
                          </div>
                          <div className="shrink-0 pl-7 sm:pl-0">
                            <MonoTag tone="teal">ORIGINAL</MonoTag>
                          </div>
                        </motion.li>
                      );
                    })}
                  </ol>
                  <p className="mt-4 font-mono text-[10.5px] text-[#697586]">4 originals · 3 AI extractions · upload history recorded</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex flex-wrap gap-2 border-t border-[#E8E4DC] px-5 py-3">
            {TIMELINE.map((e, i) => {
              const Icon = e.icon;
              const on = !pinned || i <= Math.max(fs, 0) || fs === 4;
              return (
                <span key={e.t} className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] transition-colors duration-500 ${on ? 'border-[#D8BD91] bg-[#F6F1E7] text-[#17283E]' : 'border-[#E8E4DC] text-[#697586]/60'}`}>
                  <Icon className="h-3.5 w-3.5" /> {e.t}
                </span>
              );
            })}
          </div>
        </div>

        <div aria-live="polite" className="flex items-start gap-3 rounded-2xl border border-[#E8E4DC] bg-white/95 px-4 py-3">
          <span className="mt-0.5 font-mono text-[11px] text-[#B38B52]">0{step + 1}</span>
          <div>
            <p className="text-[13px] font-semibold text-[#17283E]">{CAPTIONS[step].title}</p>
            <p className="text-[12px] text-[#697586] devanagari-safe">{CAPTIONS[step].body}</p>
          </div>
        </div>
      </div>
      );
    }}
  </StickyChapter>
);
