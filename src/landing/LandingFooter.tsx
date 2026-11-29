import React from 'react';
import { Mail, MapPin, PhoneCall } from 'lucide-react';
import { CipherLogoMark } from '../components/BrandMark';
import { scrollToChapter } from './LandingNav';

interface FooterProps {
  onOpenPortal: (section: 'help' | 'awareness') => void;
}

export const LandingFooter: React.FC<FooterProps> = ({ onOpenPortal }) => {
  const linkCls = 'text-[13.5px] text-[#697586] hover:text-[#17283E] transition-colors text-left min-h-[32px]';
  return (
    <footer className="border-t border-[#E8E4DC] bg-white pb-24 sm:pb-0">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 py-16 grid grid-cols-1 md:grid-cols-[1.4fr_1fr_1fr_1.2fr] gap-10">
        <div>
          <div className="flex items-center gap-2.5">
            <CipherLogoMark size={36} />
            <span className="font-brand text-[18px] font-extrabold tracking-[0.14em] text-[#17283E]">CIPHER</span>
          </div>
          <p className="mt-4 max-w-xs text-[13.5px] leading-relaxed text-[#697586]">
            Criminal Intelligence, Processing, Handling & Evidence Response. A citizen-first platform for reporting, evidence and transparent follow-through.
          </p>
        </div>

        <div className="flex flex-col gap-1">
          <p className="mb-2 font-mono text-[11px] tracking-[0.16em] uppercase text-[#17283E]">CIPHER</p>
          <button type="button" className={linkCls} onClick={() => scrollToChapter('mission')}>About CIPHER</button>
          <button type="button" className={linkCls} onClick={() => scrollToChapter('problem')}>How It Works</button>
          <button type="button" className={linkCls} onClick={() => onOpenPortal('awareness')}>Awareness</button>
        </div>

        <div className="flex flex-col gap-1">
          <p className="mb-2 font-mono text-[11px] tracking-[0.16em] uppercase text-[#17283E]">Trust</p>
          <button type="button" className={linkCls} onClick={() => onOpenPortal('help')}>Accessibility</button>
          <button type="button" className={linkCls} onClick={() => onOpenPortal('help')}>Privacy and Security</button>
          <button type="button" className={linkCls} onClick={() => onOpenPortal('help')}>Help</button>
        </div>

        <div>
          <p className="mb-3 font-mono text-[11px] tracking-[0.16em] uppercase text-[#17283E]">Emergency & contact</p>
          <a href="tel:112" className="flex items-center gap-3 rounded-2xl border border-[#B94B47]/25 bg-[#FCF3F2] p-3.5">
            <PhoneCall className="h-5 w-5 shrink-0 text-[#B94B47]" />
            <span className="text-[13px] font-semibold text-[#17283E]">For immediate danger in India, contact 112.</span>
          </a>
          <div className="mt-4 space-y-2 text-[13px] text-[#697586]">
            <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-[#B38B52]" /> support@cipher-portal.in</p>
            <p className="flex items-center gap-2"><PhoneCall className="h-4 w-4 text-[#B38B52]" /> 1800-112-4400 (helpline)</p>
            <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-[#B38B52]" /> Pune, Maharashtra</p>
          </div>
        </div>
      </div>
      <div className="border-t border-[#E8E4DC]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[12.5px] text-[#697586]">
          <p>
            <span className="font-brand font-bold tracking-wider text-[#17283E]">CIPHER</span> — Justice begins with being heard.
          </p>
          <p className="font-mono text-[11px]">English · हिन्दी · मराठी · WCAG 2.2 AA target</p>
        </div>
      </div>
    </footer>
  );
};
