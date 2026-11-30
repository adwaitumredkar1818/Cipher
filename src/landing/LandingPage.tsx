import React, { useEffect, useState } from 'react';
import { LanguageCode } from '../types/cipher';
import { CHAPTERS, ChapterId } from './copy';
import { LandingNav, scrollToChapter } from './LandingNav';
import { LandingFooter } from './LandingFooter';
import { HeroChapter } from './chapters/HeroChapter';
import { ProblemChapter } from './chapters/ProblemChapter';
import { IntakeChapter } from './chapters/IntakeChapter';
import { IntelligenceChapter } from './chapters/IntelligenceChapter';
import { EvidenceChapter } from './chapters/EvidenceChapter';
import { RoutingChapter } from './chapters/RoutingChapter';
import { TrackingChapter } from './chapters/TrackingChapter';
import { OutcomeChapter } from './chapters/OutcomeChapter';

interface LandingPageProps {
  language: LanguageCode;
  onChangeLanguage: (l: LanguageCode) => void;
  onReport: () => void;
  onSignIn: () => void;
  onOpenPortal: (section: 'help' | 'awareness') => void;
  onOpenOfficer?: () => void;
}

function useActiveChapter(): ChapterId {
  const [active, setActive] = useState<ChapterId>('home');
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.4;
      let current: ChapterId = 'home';
      for (const c of CHAPTERS) {
        const el = document.getElementById(c.id);
        if (el && el.getBoundingClientRect().top <= line) current = c.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return active;
}

export const LandingPage: React.FC<LandingPageProps> = ({ language, onChangeLanguage, onReport, onSignIn, onOpenPortal, onOpenOfficer }) => {
  const active = useActiveChapter();

  return (
    <div className="bg-[#F8F7F3] text-[#17283E]">
      <a href="#problem" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">
        Skip to how CIPHER works
      </a>
      <LandingNav language={language} onChangeLanguage={onChangeLanguage} activeChapter={active} onReport={onReport} onSignIn={onSignIn} onOpenOfficer={onOpenOfficer} />
      <main>
        <HeroChapter language={language} onReport={onReport} onDiscover={() => scrollToChapter('problem')} />
        <ProblemChapter />
        <IntakeChapter language={language} />
        <IntelligenceChapter />
        <EvidenceChapter />
        <RoutingChapter />
        <TrackingChapter />
        <OutcomeChapter language={language} onReport={onReport} onExplore={() => scrollToChapter('problem')} />
      </main>
      <LandingFooter onOpenPortal={onOpenPortal} />
    </div>
  );
};
