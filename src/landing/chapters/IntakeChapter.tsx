import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Calendar, Image as ImageIcon, MapPin, Mic, Paperclip, Send, Tag } from 'lucide-react';
import busStopImg from '../../assets/landing/evidence-bus-stop.webp';
import { CipherAssistantMark } from '../../components/BrandMark';
import { LanguageCode } from '../../types/cipher';
import { LANGUAGES } from '../../data/translations';
import { EASE, MonoTag, StickyChapter } from '../primitives';
import { Scene3D } from '../three/Scene3D';
import { PhoneScene } from '../three/lazy';

const DIALOGUE: Record<LanguageCode, { citizen: string; cipher: string; lang: string }> = {
  en: {
    citizen: 'My phone was stolen at the bus stop yesterday.',
    cipher: "I'm sorry this happened. I'll help you record the incident. Can you tell me which bus stop this happened at?",
    lang: 'English',
  },
  hi: {
    citizen: 'कल बस स्टॉप पर मेरा फ़ोन चोरी हो गया।',
    cipher: 'यह सुनकर दुख हुआ। मैं घटना दर्ज करने में आपकी मदद करूँगा। क्या आप बता सकते हैं कि यह किस बस स्टॉप पर हुआ?',
    lang: 'हिन्दी',
  },
  mr: {
    citizen: 'काल बस थांब्यावर माझा फोन चोरीला गेला.',
    cipher: 'हे ऐकून वाईट वाटले. घटना नोंदवण्यासाठी मी तुम्हाला मदत करेन. हे कोणत्या बस थांब्यावर घडले ते सांगू शकाल का?',
    lang: 'मराठी',
  },
};

const appear = {
  initial: { opacity: 0, y: 14, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -6 },
  transition: { duration: 0.55, ease: EASE },
};

export const IntakeChapter: React.FC<{ language: LanguageCode }> = ({ language }) => {
  const [lang, setLang] = useState<LanguageCode>(language);
  useEffect(() => setLang(language), [language]);
  const d = DIALOGUE[lang];

  return (
    <StickyChapter
      id="intake"
      num="03"
      label="Your voice, your language"
      headline="Just tell us what happened."
      body="No complicated forms. No need to understand legal terminology. Speak or write naturally in the language you're comfortable with."
      steps={['The device enters and its screen wakes', 'The microphone listens', 'Speech becomes text', 'CIPHER asks a follow-up', 'A structured grievance emerges']}
      footnote={
        <div className="space-y-3">
          <MonoTag tone="brass">MULTILINGUAL AI INTAKE</MonoTag>
          <p className="font-heading text-[19px] font-bold text-[#17283E]">From natural conversation to structured information.</p>
        </div>
      }
    >
      {({ step, progress }) => (
        <div className="relative">
          <div className="mb-2 flex justify-center">
            <div role="radiogroup" aria-label="Demo conversation language" className="inline-flex rounded-xl border border-[#E8E4DC] bg-white/95 p-1 shadow-[0_6px_18px_-12px_rgba(23,40,62,0.2)]">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  role="radio"
                  aria-checked={lang === l.code}
                  onClick={() => setLang(l.code)}
                  className={`px-3 min-h-[34px] rounded-lg text-[12.5px] font-semibold transition-colors devanagari-safe ${
                    lang === l.code ? 'bg-[#17283E] text-white' : 'text-[#697586] hover:text-[#17283E]'
                  }`}
                >
                  {l.nativeLabel}
                </button>
              ))}
            </div>
          </div>
          <Scene3D
            label={`A floating smartphone showing the CIPHER assistant conversation in ${d.lang}`}
            className="h-[480px] lg:h-[64vh] lg:max-h-[600px] w-full"
            render={(p) => <PhoneScene {...p} progress={progress} step={step} dialogue={d} photo={busStopImg} />}
          fallback={
        <div className="relative mx-auto max-w-[600px]">
          <div className="rounded-[28px] border border-[#E8E4DC] bg-white shadow-[0_40px_80px_-40px_rgba(23,40,62,0.35)] overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-[#E8E4DC] px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <CipherAssistantMark size={32} />
                <div>
                  <p className="text-[13.5px] font-semibold text-[#17283E]">CIPHER Assistant</p>
                  <p className="flex items-center gap-1.5 text-[11px] text-[#287B69]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#287B69]" /> Listening · auto-saved
                  </p>
                </div>
              </div>
              <div role="radiogroup" aria-label="Demo conversation language" className="flex rounded-xl border border-[#E8E4DC] bg-[#F8F7F3] p-1">
                {LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    role="radio"
                    aria-checked={lang === l.code}
                    onClick={() => setLang(l.code)}
                    className={`relative px-2.5 min-h-[32px] rounded-lg text-[12px] font-semibold devanagari-safe ${
                      lang === l.code ? 'text-[#17283E]' : 'text-[#697586] hover:text-[#17283E]'
                    }`}
                  >
                    {lang === l.code && (
                      <motion.span layoutId="intake-lang" className="absolute inset-0 rounded-lg border border-[#D8BD91] bg-white" transition={{ duration: 0.35, ease: EASE }} />
                    )}
                    <span className="relative">{l.nativeLabel}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Conversation */}
            <div className="min-h-[360px] space-y-4 bg-[#F8F7F3]/60 px-5 py-6" aria-live="polite">
              <div className="flex justify-end">
                <AnimatePresence mode="wait">
                  {step <= 1 ? (
                    <motion.div key="rec" {...appear} className="flex items-center gap-3 rounded-2xl rounded-tr-md border border-[#D8BD91] bg-[#F6F1E7] px-4 py-3">
                      <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[#17283E] text-white">
                        <span className="absolute inset-0 animate-ping rounded-full bg-[#B38B52]/40" />
                        <Mic className="relative h-4 w-4" />
                      </span>
                      <div className="flex h-7 items-center gap-[3px]" aria-hidden="true">
                        {[8, 16, 24, 12, 28, 18, 10, 22, 26, 14, 8, 18, 24, 12, 20, 9].map((h, i) => (
                          <span key={i} style={{ height: h, animationDelay: `${i * 0.07}s` }} className="w-[3px] rounded-full bg-[#B38B52] waveform-bar" />
                        ))}
                      </div>
                      <span className="font-mono text-[11px] text-[#17283E]">00:04</span>
                    </motion.div>
                  ) : (
                    <motion.div key={`t-${lang}`} {...appear} className="max-w-[82%] rounded-2xl rounded-tr-md border border-[#D8BD91]/60 bg-[#F0EDE6] px-4 py-3">
                      <p className="text-[14.5px] leading-relaxed text-[#17283E] devanagari-safe">{d.citizen}</p>
                      <p className="mt-1.5 flex items-center gap-1.5 font-mono text-[10px] text-[#697586]">
                        <Mic className="h-3 w-3" /> Transcribed from voice · {d.lang}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <AnimatePresence mode="wait">
                {step >= 3 && (
                  <motion.div key={`a-${lang}`} {...appear} className="flex items-start gap-2.5">
                    <CipherAssistantMark size={28} />
                    <div className="max-w-[82%] rounded-2xl rounded-tl-md border border-[#E8E4DC] bg-white px-4 py-3">
                      <p className="text-[14.5px] leading-relaxed text-[#17283E] devanagari-safe">{d.cipher}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {step >= 3 && (
                  <motion.div key="img" {...appear} className="flex justify-end">
                    <div className="w-[220px] overflow-hidden rounded-2xl border border-[#E8E4DC] bg-white">
                      <img src={busStopImg} alt="Photo of the bus shelter shared by the citizen" loading="lazy" className="h-28 w-full object-cover" />
                      <div className="flex items-center gap-2 px-3 py-2 text-[11px] text-[#697586]">
                        <ImageIcon className="h-3.5 w-3.5 text-[#B38B52]" /> bus_stop_evening.jpg
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Composer */}
            <div className="flex items-center gap-2 border-t border-[#E8E4DC] px-4 py-3">
              <span className="flex-1 rounded-xl border border-[#E8E4DC] bg-[#F8F7F3] px-3.5 py-2.5 text-[13px] text-[#697586]">Type or speak naturally…</span>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E8E4DC] text-[#17283E]"><Paperclip className="h-4 w-4" /></span>
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors duration-500 ${step <= 1 ? 'border-[#B38B52] bg-[#F6F1E7] text-[#B38B52]' : 'border-[#E8E4DC] text-[#17283E]'}`}><Mic className="h-4 w-4" /></span>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#17283E] text-white"><Send className="h-4 w-4" /></span>
            </div>
          </div>

          {/* Structured extraction cards */}
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 lg:absolute lg:-bottom-6 lg:-left-16 lg:right-auto lg:mt-0 lg:w-[540px]">
            {[
              { icon: <Tag className="h-3.5 w-3.5" />, k: 'Incident', v: 'Phone theft', tag: 'Proposed' },
              { icon: <Calendar className="h-3.5 w-3.5" />, k: 'When', v: 'Yesterday', tag: 'From citizen' },
              { icon: <MapPin className="h-3.5 w-3.5" />, k: 'Where', v: 'Bus stop — asking', tag: 'Pending' },
            ].map((c, i) => (
              <motion.div
                key={c.k}
                initial={false}
                animate={step >= 4 ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
                transition={{ duration: 0.6, delay: step >= 4 ? i * 0.1 : 0, ease: EASE }}
                className="rounded-2xl border border-[#E8E4DC] bg-white p-3.5 shadow-[0_18px_36px_-20px_rgba(23,40,62,0.35)]"
              >
                <p className="flex items-center gap-1.5 text-[11px] text-[#697586]">
                  <span className="text-[#B38B52]">{c.icon}</span>
                  {c.k}
                </p>
                <p className="mt-1 text-[14px] font-semibold text-[#17283E]">{c.v}</p>
                <div className="mt-2">
                  <MonoTag tone={c.tag === 'Proposed' ? 'brass' : c.tag === 'Pending' ? 'slate' : 'teal'}>{c.tag}</MonoTag>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
          }
        />
        </div>
      )}
    </StickyChapter>
  );
};
