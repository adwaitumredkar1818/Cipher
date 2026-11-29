import { LanguageCode } from '../types/cipher';

export const LANDING_COPY: Record<
  LanguageCode,
  {
    nav: { home: string; how: string; features: string; mission: string };
    signIn: string;
    report: string;
    heroEyebrow: string;
    heroHeadline: string[];
    heroBody: string;
    heroSecondary: string;
    finalHeadline: string;
    explore: string;
    emergency: string;
  }
> = {
  en: {
    nav: { home: 'Home', how: 'How It Works', features: 'Features', mission: 'Our Mission' },
    signIn: 'Sign In',
    report: 'Report an Incident',
    heroEyebrow: 'Criminal Intelligence, Processing, Handling & Evidence Response',
    heroHeadline: ['Justice begins', 'with being heard.'],
    heroBody:
      'Every incident has a story. Every citizen deserves to be heard. CIPHER brings intelligence, evidence and accountability together to make reporting simpler.',
    heroSecondary: 'Discover How CIPHER Works',
    finalHeadline: 'Your voice. Your evidence. Your right to be heard.',
    explore: 'Explore CIPHER',
    emergency: 'For immediate danger in India, contact 112.',
  },
  hi: {
    nav: { home: 'मुख्य पृष्ठ', how: 'यह कैसे काम करता है', features: 'विशेषताएँ', mission: 'हमारा उद्देश्य' },
    signIn: 'साइन इन',
    report: 'घटना दर्ज करें',
    heroEyebrow: 'क्रिमिनल इंटेलिजेंस, प्रोसेसिंग, हैंडलिंग एवं एविडेंस रिस्पॉन्स',
    heroHeadline: ['न्याय की शुरुआत', 'आपकी बात सुने जाने से।'],
    heroBody:
      'हर घटना की एक कहानी होती है। हर नागरिक को सुने जाने का अधिकार है। CIPHER इंटेलिजेंस, साक्ष्य और जवाबदेही को एक साथ लाकर रिपोर्टिंग को सरल बनाता है।',
    heroSecondary: 'जानें CIPHER कैसे काम करता है',
    finalHeadline: 'आपकी आवाज़। आपके साक्ष्य। सुने जाने का आपका अधिकार।',
    explore: 'CIPHER देखें',
    emergency: 'भारत में तत्काल ख़तरे की स्थिति में 112 पर संपर्क करें।',
  },
  mr: {
    nav: { home: 'मुख्यपृष्ठ', how: 'हे कसे कार्य करते', features: 'वैशिष्ट्ये', mission: 'आमचे ध्येय' },
    signIn: 'साइन इन',
    report: 'तक्रार नोंदवा',
    heroEyebrow: 'क्रिमिनल इंटेलिजन्स, प्रोसेसिंग, हँडलिंग आणि एव्हिडन्स रिस्पॉन्स',
    heroHeadline: ['न्यायाची सुरुवात', 'तुमचे ऐकून घेण्यातून.'],
    heroBody:
      'प्रत्येक घटनेमागे एक कहाणी असते. प्रत्येक नागरिकाचे म्हणणे ऐकले गेले पाहिजे. CIPHER बुद्धिमत्ता, पुरावे आणि उत्तरदायित्व एकत्र आणून तक्रार नोंदवणे सोपे करते.',
    heroSecondary: 'CIPHER कसे कार्य करते ते पहा',
    finalHeadline: 'तुमचा आवाज. तुमचे पुरावे. ऐकले जाण्याचा तुमचा हक्क.',
    explore: 'CIPHER पहा',
    emergency: 'भारतात तातडीच्या धोक्यासाठी 112 वर संपर्क साधा.',
  },
};

export const CHAPTERS = [
  { id: 'home', num: '01', title: 'Every voice matters' },
  { id: 'problem', num: '02', title: 'The problem' },
  { id: 'intake', num: '03', title: 'Your voice, your language' },
  { id: 'intelligence', num: '04', title: 'The intelligence' },
  { id: 'evidence', num: '05', title: 'The evidence' },
  { id: 'routing', num: '06', title: 'The connection' },
  { id: 'tracking', num: '07', title: 'The journey' },
  { id: 'mission', num: '08', title: 'The outcome' },
] as const;

export type ChapterId = (typeof CHAPTERS)[number]['id'];

export const RING_MILESTONES = ['Reported', 'Understood', 'Assessed', 'Assigned', 'Processed', 'Citizen review'];
/** Scroll progress at which each Chapter 08 milestone activates (shared by 3D and DOM). */
export const milestoneAt = (i: number) => 0.08 + i * 0.1;
export const RING_STATUS = [
  'Received and confirmed by the citizen',
  'Statement structured into a report',
  'Category proposed for authorised review',
  'Responsible department identified',
  'Department action recorded',
  'Citizen reviews the outcome',
];
