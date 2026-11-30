import React, { useState, useEffect } from 'react';
import {
  ChannelId,
  ChatMessage,
  EvidenceCategory,
  EvidenceItem,
  FieldOrigin,
  IncidentDraft,
  LanguageCode,
  PortalNotification,
  ReportStep,
  SubmittedReport,
  TopNavSection,
} from './types/cipher';
import { UI_COPY } from './data/translations';
import { Header } from './components/Header';
import { WorkflowBar } from './components/WorkflowBar';
import { ChannelSelectionScreen } from './components/screens/ChannelSelectionScreen';
import { ConversationalIntakeScreen } from './components/screens/ConversationalIntakeScreen';
import { VoiceReportingScreen } from './components/screens/VoiceReportingScreen';
import { EvidenceUploadScreen } from './components/screens/EvidenceUploadScreen';
import { ReviewReportScreen } from './components/screens/ReviewReportScreen';
import { SubmissionSuccessScreen } from './components/screens/SubmissionSuccessScreen';
import { CaseWorkspaceView } from './components/screens/CaseWorkspaceView';
import {
  HelpView,
  HomeView,
  NotificationsView,
  ProfileView,
} from './components/screens/PortalSecondaryViews';
import { CipherLogoMark } from './components/BrandMark';
import { PhoneCall } from 'lucide-react';
import { LandingPage } from './landing/LandingPage';
import { cipherDataService } from './services/cipherDataService';
import { OfficerConsoleApp } from './components/officer/OfficerConsoleApp';

const formatLocalTimestamp = (iso: string) => {
  try {
    return new Date(iso).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
};

const getFormattedNowTime = () => {
  const now = new Date();
  return now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

const INITIAL_DRAFT: IncidentDraft = {
  draftId: 'CIP-DRAFT-842',
  lastSaved: 'Just now',
  selectedChannel: 'ai-chat',
  category: {
    value: 'Theft — Proposed',
    origin: 'proposed',
  },
  location: {
    value: 'Pune Station bus stop',
    origin: 'proposed',
  },
  date: {
    value: 'Yesterday',
    origin: 'proposed',
  },
  time: {
    value: 'Approximately 7:30 PM',
    origin: 'proposed',
  },
  description: {
    value: 'Mobile phone reportedly stolen at a bus stop.',
    origin: 'proposed',
  },
  additionalInfo: {
    value: 'Pending.',
    origin: 'pending',
  },
  contactPreference: {
    sms: true,
    whatsapp: true,
    email: false,
    phone: '+91 ••••• •4820',
    emailAddress: 'aarav.k@example.in',
    preferredLanguage: 'en',
  },
};

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'm-1',
    sender: 'assistant',
    text: "Hello! I'm CIPHER, your reporting assistant. Please tell me what happened. You can type or speak in your preferred language.",
    timestamp: '07:32 PM',
  },
  {
    id: 'm-2',
    sender: 'citizen',
    text: 'My phone was stolen at a bus stop yesterday.',
    timestamp: '07:33 PM',
  },
  {
    id: 'm-3',
    sender: 'assistant',
    text: "I'm sorry this happened. I'll help you record the incident. Which bus stop and area did this happen in?",
    timestamp: '07:33 PM',
    extractedNote: 'Draft updated: Incident date (Yesterday) & proposed category',
  },
  {
    id: 'm-4',
    sender: 'citizen',
    text: 'Pune Station bus stop.',
    timestamp: '07:34 PM',
  },
  {
    id: 'm-5',
    sender: 'assistant',
    text: 'Approximately what time did the incident occur?',
    timestamp: '07:34 PM',
    extractedNote: 'Draft updated: Location (Pune Station bus stop)',
  },
  {
    id: 'm-6',
    sender: 'citizen',
    text: 'Around 7:30 PM while boarding a crowded bus.',
    timestamp: '07:35 PM',
  },
  {
    id: 'm-7',
    sender: 'assistant',
    text: 'Thank you. I have recorded approximately 7:30 PM in your incident draft. Would you like to share any additional details—such as the handset model or IMEI—or upload supporting documents when ready?',
    timestamp: '07:35 PM',
    extractedNote: 'Draft updated: Incident time (Approximately 7:30 PM)',
  },
];

const STORAGE_KEY = 'cipher_portal_state_v1';
const MAX_FILE_BYTES = 50 * 1024 * 1024;
const ALLOWED_EXT = /\.(jpg|jpeg|png|webp|gif|mp4|mov|webm|mp3|wav|m4a|ogg|pdf|doc|docx|txt)$/i;

const INITIAL_NOTIFICATIONS: PortalNotification[] = [
  {
    id: 'notif-1',
    title: 'Draft saved locally in your browser',
    body: 'Your incident draft is stored in this browser session. Backend sync is pending API connection.',
    timestamp: 'Just now',
    read: false,
    kind: 'draft',
  },
];

const INITIAL_SAMPLE_CASE: SubmittedReport = {
  referenceId: 'CIP-2026-00125',
  submittedDate: '18 Apr 2026',
  submittedTime: '10:42 AM IST',
  status: 'Registered — Pending Preliminary Review',
  department: 'Pune City Grievance Cell — Shivajinagar / Railway Station Desk (Subject to verification)',
  draftSnapshot: INITIAL_DRAFT,
  evidenceCount: 0,
  evidenceSnapshot: [],
};

export default function App() {
  const savedState = (() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  })();

  const [language, setLanguage] = useState<LanguageCode>(savedState?.language || 'en');
  const [activeNav, setActiveNav] = useState<TopNavSection>('home');
  const [reportStep, setReportStep] = useState<ReportStep>(savedState?.reportStep || 'channel-selection');
  const [draft, setDraft] = useState<IncidentDraft>(savedState?.draft || INITIAL_DRAFT);
  const [messages, setMessages] = useState<ChatMessage[]>(savedState?.messages || INITIAL_MESSAGES);
  const [isAssistantTyping, setIsAssistantTyping] = useState(false);
  const [evidenceItems, setEvidenceItems] = useState<EvidenceItem[]>([]);
  const [submittedReports, setSubmittedReports] = useState<SubmittedReport[]>(
    savedState?.submittedReports?.length ? savedState.submittedReports : [INITIAL_SAMPLE_CASE]
  );
  const [notifications, setNotifications] = useState<PortalNotification[]>(
    savedState?.notifications || INITIAL_NOTIFICATIONS
  );
  const [officerSyncTick, setOfficerSyncTick] = useState(0);
  const [view, setView] = useState<'landing' | 'portal' | 'officer'>(() => {
    if (typeof window === 'undefined') return 'landing';
    if (window.location.hash.startsWith('#/officer')) return 'officer';
    return window.location.hash.startsWith('#/portal') ? 'portal' : 'landing';
  });

  // Persist draft, messages, submitted cases, and notifications locally
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ language, reportStep, draft, messages, submittedReports, notifications })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [language, reportStep, draft, messages, submittedReports, notifications]);

  // Keep the browser back button working between landing, portal, and officer console.
  useEffect(() => {
    const onPop = () => {
      if (window.location.hash.startsWith('#/officer')) {
        setView('officer');
      } else if (window.location.hash.startsWith('#/portal')) {
        setView('portal');
      } else {
        setView('landing');
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const goToView = (next: 'landing' | 'portal' | 'officer') => {
    const hash = next === 'officer' ? '#/officer' : next === 'portal' ? '#/portal' : '#';
    if (window.location.hash !== hash) {
      window.history.pushState(null, '', next === 'landing' ? window.location.pathname : hash);
    }
    setView(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  useEffect(() => {
    document.title =
      view === 'officer'
        ? 'CIPHER — Officer Operations Console (Demo Mode)'
        : view === 'landing'
        ? 'CIPHER — Justice begins with being heard.'
        : 'CIPHER — Citizen Portal | Report an Incident';
    document.documentElement.lang = language;
  }, [language, view]);

  // Progressively animate any uploading evidence items to completion
  useEffect(() => {
    const hasUploading = evidenceItems.some((i) => i.status === 'uploading');
    if (!hasUploading) return;

    const timer = setInterval(() => {
      setEvidenceItems((prev) =>
        prev.map((item) => {
          if (item.status !== 'uploading') return item;
          const nextProg = item.progress + 22;
          if (nextProg >= 100) {
            return {
              ...item,
              progress: 100,
              status: 'complete',
              aiSuggestedSummary:
                item.aiSuggestedSummary ||
                'Detected document text containing device purchase details and date stamp.',
            };
          }
          return { ...item, progress: nextProg };
        })
      );
    }, 550);

    return () => clearInterval(timer);
  }, [evidenceItems]);

  const handleLanguageChange = (nextLang: LanguageCode) => {
    setLanguage(nextLang);
    setDraft((prev) => ({
      ...prev,
      contactPreference: {
        ...prev.contactPreference,
        preferredLanguage: nextLang,
      },
    }));
  };

  const handleUpdateDraftField = (
    field: keyof Pick<
      IncidentDraft,
      'category' | 'location' | 'date' | 'time' | 'description' | 'additionalInfo'
    >,
    value: string,
    origin: FieldOrigin = 'confirmed'
  ) => {
    setDraft((prev) => ({
      ...prev,
      lastSaved: getFormattedNowTime(),
      [field]: {
        value,
        origin,
        updatedAt: getFormattedNowTime(),
      },
    }));
  };

  const handleSendChatMessage = (text: string) => {
    const nowLabel = getFormattedNowTime();
    const citizenMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'citizen',
      text,
      timestamp: nowLabel,
      language,
    };
    setMessages((prev) => [...prev, citizenMsg]);
    setIsAssistantTyping(true);

    setTimeout(() => {
      const lower = text.toLowerCase();
      let extractedNote = 'Draft auto-saved with your additional statement';

      setDraft((prev) => {
        const next = { ...prev, lastSaved: getFormattedNowTime() };
        next.additionalInfo = {
          value:
            prev.additionalInfo.origin === 'pending'
              ? text
              : `${prev.additionalInfo.value}; ${text}`,
          origin: 'proposed',
        };
        if (lower.includes('samsung') || lower.includes('iphone') || lower.includes('फोन')) {
          next.description = {
            value: `Mobile phone (${text.slice(0, 68)}${text.length > 68 ? '...' : ''}) reportedly stolen at Pune Station bus stop.`,
            origin: 'proposed',
          };
          extractedNote = 'Draft updated: Additional information & description enriched';
        }
        return next;
      });

      const replyByLang: Record<LanguageCode, string> = {
        en: lower.includes('upload') || lower.includes('bill') || lower.includes('invoice')
          ? "I've noted that in your incident draft. You can click 'Supporting Evidence' on the right panel whenever you're ready to attach the invoice, or review your report to submit."
          : "Thank you—I've added those details under Additional Information in your report draft. Please feel free to share anything else, attach a document, or click 'Review My Report' when ready.",
        hi: 'धन्यवाद—मैंने यह विवरण आपकी ड्राफ्ट रिपोर्ट में जोड़ दिया है। आप चाहें तो सहायक दस्तावेज़ अपलोड कर सकते हैं या अपनी रिपोर्ट की समीक्षा कर सकते हैं।',
        mr: 'धन्यवाद—मी हा तपशील तुमच्या मसुद्यात जोडला आहे. तुम्ही पूरक कागदपत्रे जोडू शकता किंवा तुमच्या अहवालाचे पुनरावलोकन करू शकता.',
      };

      const assistantReply: ChatMessage = {
        id: `msg-ai-${Date.now()}`,
        sender: 'assistant',
        text: replyByLang[language],
        timestamp: getFormattedNowTime(),
        extractedNote,
      };

      setMessages((prev) => [...prev, assistantReply]);
      setIsAssistantTyping(false);
    }, 800);
  };

  const handleApplyVoiceTranscript = (transcript: string, langUsed: LanguageCode) => {
    const nowLabel = getFormattedNowTime();
    setDraft((prev) => ({
      ...prev,
      lastSaved: nowLabel,
      description: {
        value: transcript,
        origin: 'confirmed',
      },
      additionalInfo: {
        value:
          prev.additionalInfo.origin === 'pending'
            ? 'SIM card blocked immediately after incident (from citizen-reviewed voice statement).'
            : prev.additionalInfo.value,
        origin: 'confirmed',
      },
    }));

    setMessages((prev) => [
      ...prev,
      {
        id: `voice-${Date.now()}`,
        sender: 'citizen',
        text: transcript,
        timestamp: nowLabel,
        language: langUsed,
      },
      {
        id: `voice-ack-${Date.now() + 1}`,
        sender: 'assistant',
        text: 'Your reviewed voice transcript has been added to your incident report as confirmed by you. Would you like to attach any supporting evidence or proceed to review your report?',
        timestamp: nowLabel,
        extractedNote: 'Voice transcript confirmed & added to Incident Description',
      },
    ]);

    setReportStep('ai-chat');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const inferCategory = (mime: string, name: string): EvidenceCategory => {
    if (mime.startsWith('image/')) return 'photo';
    if (mime.startsWith('video/')) return 'video';
    if (mime.startsWith('audio/')) return 'audio';
    if (mime === 'application/pdf' || name.toLowerCase().endsWith('.pdf')) return 'pdf';
    return 'document';
  };

  const validateFile = (file: File): string | null => {
    if (file.size > MAX_FILE_BYTES) {
      return `"${file.name}" exceeds the 50 MB per-file limit.`;
    }
    const mimeOk =
      file.type.startsWith('image/') ||
      file.type.startsWith('video/') ||
      file.type.startsWith('audio/') ||
      file.type === 'application/pdf' ||
      file.type.includes('word') ||
      file.type === 'text/plain';
    if (!mimeOk && !ALLOWED_EXT.test(file.name)) {
      return `"${file.name}" is not a supported format (images, video, audio, PDF, DOC/DOCX, TXT).`;
    }
    return null;
  };

  const buildEvidenceItem = (file: File, idx: number): EvidenceItem => {
    const cat = inferCategory(file.type, file.name);
    const sizeKB = Math.max(12, Math.round(file.size / 1024));
    const sizeLabel =
      sizeKB >= 1024 ? `${(sizeKB / 1024).toFixed(1)} MB` : `${sizeKB} KB`;
    const previewable = cat === 'photo' || cat === 'video' || cat === 'audio';

    return {
      id: `ev-${Date.now()}-${idx}`,
      name: file.name,
      category: cat,
      mimeLabel: file.type ? file.type.split('/')[1].toUpperCase() : 'DOCUMENT',
      sizeLabel,
      progress: 28,
      status: 'uploading',
      citizenDescription: '',
      uploadedAt: getFormattedNowTime(),
      previewUrl: previewable ? URL.createObjectURL(file) : undefined,
    };
  };

  const handleAddFiles = (files: FileList): string | null => {
    const nowLabel = getFormattedNowTime();
    const errors: string[] = [];
    const created: EvidenceItem[] = [];

    Array.from(files).forEach((file, idx) => {
      const err = validateFile(file);
      if (err) errors.push(err);
      else created.push(buildEvidenceItem(file, idx));
    });

    if (created.length > 0) {
      setEvidenceItems((prev) => [...created, ...prev]);
      setDraft((prev) => ({ ...prev, lastSaved: nowLabel }));
    }
    return errors.length > 0 ? errors.join(' ') : null;
  };

  const handleReplaceEvidenceItem = (id: string, file: File): string | null => {
    const err = validateFile(file);
    if (err) return err;
    const replacement = buildEvidenceItem(file, 0);
    setEvidenceItems((prev) =>
      prev.map((item) => (item.id === id ? { ...replacement, id } : item))
    );
    setDraft((prev) => ({ ...prev, lastSaved: getFormattedNowTime() }));
    return null;
  };

  const handleSimulateUploadState = (preset: 'progress' | 'complete' | 'error') => {
    const nowLabel = getFormattedNowTime();
    if (preset === 'complete') {
      const item: EvidenceItem = {
        id: `ev-sample-${Date.now()}`,
        name: 'Samsung_Galaxy_S23_Tax_Invoice_IMEI.pdf',
        category: 'pdf',
        mimeLabel: 'PDF DOCUMENT',
        sizeLabel: '420 KB',
        progress: 100,
        status: 'complete',
        citizenDescription: 'Retail purchase invoice showing handset model and IMEI',
        aiSuggestedSummary:
          'Retail invoice dated 14 Nov 2025 for Samsung Galaxy S23 (128GB, Phantom Black) with 15-digit IMEI reference.',
        uploadedAt: nowLabel,
      };
      setEvidenceItems((prev) => [item, ...prev]);
    } else if (preset === 'progress') {
      const item: EvidenceItem = {
        id: `ev-prog-${Date.now()}`,
        name: 'Pune_Station_Bus_Bay_Photo.jpg',
        category: 'photo',
        mimeLabel: 'JPEG IMAGE',
        sizeLabel: '1.8 MB',
        progress: 24,
        status: 'uploading',
        citizenDescription: '',
        aiSuggestedSummary:
          'Daylight photograph showing PMPML bus boarding shelter near Pune Railway Station entrance.',
        uploadedAt: nowLabel,
      };
      setEvidenceItems((prev) => [item, ...prev]);
    } else {
      const item: EvidenceItem = {
        id: `ev-err-${Date.now()}`,
        name: 'Bus_Stop_Clip_Raw.mov',
        category: 'video',
        mimeLabel: 'MOV VIDEO',
        sizeLabel: '64.2 MB',
        progress: 45,
        status: 'error',
        errorMessage:
          'File exceeds 50 MB portal single-file limit or connection timed out. Click Retry to compress-free chunk upload.',
        citizenDescription: '',
        uploadedAt: nowLabel,
      };
      setEvidenceItems((prev) => [item, ...prev]);
    }
    setDraft((prev) => ({ ...prev, lastSaved: nowLabel }));
  };

  const handleRetryEvidenceItem = (id: string) => {
    setEvidenceItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: 'uploading', progress: 34, errorMessage: undefined }
          : item
      )
    );
  };

  const handleRemoveEvidenceItem = (id: string) => {
    setEvidenceItems((prev) => prev.filter((item) => item.id !== id));
    setDraft((prev) => ({ ...prev, lastSaved: getFormattedNowTime() }));
  };

  const handleUpdateEvidenceDescription = (id: string, citizenDescription: string) => {
    setEvidenceItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, citizenDescription } : item))
    );
  };

  const handleQuickAttachFromChat = () => {
    if (evidenceItems.length === 0) {
      handleSimulateUploadState('complete');
    }
    setReportStep('evidence-upload');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmAndSubmitReport = () => {
    const now = new Date();
    const submittedDate = now.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const submittedTime = now.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    const nextNum = 125 + submittedReports.length;
    const refId = `CIP-2026-${String(nextNum).padStart(5, '0')}`;
    const completedEv = evidenceItems.filter((i) => i.status === 'complete');

    const reportRecord: SubmittedReport = {
      referenceId: refId,
      submittedDate,
      submittedTime: `${submittedTime} IST`,
      status: 'Registered (Local Session) — Pending Backend Sync',
      department:
        'Pune City Grievance Cell — Shivajinagar / Railway Station Desk (Subject to verification)',
      draftSnapshot: draft,
      evidenceCount: completedEv.length,
      evidenceSnapshot: completedEv,
      communications: [
        {
          id: `comm-${Date.now()}`,
          sender: 'system',
          author: 'CIPHER Intake System (Local Session)',
          message: `Acknowledgement issued for ${refId}. Backend submission API is not connected in this environment; record saved locally.`,
          timestamp: `${submittedDate} • ${submittedTime} IST`,
        },
      ],
    };

    try {
      cipherDataService.syncCitizenSubmission(reportRecord);
    } catch {
      setNotifications((prev) => [
        {
          id: `notif-err-${Date.now()}`,
          title: `Submission Not Saved · ${refId}`,
          body: 'Unable to record grievance in local session storage. Your draft remains preserved.',
          timestamp: `${submittedDate} • ${submittedTime}`,
          read: false,
          kind: 'system',
          referenceId: refId,
        },
        ...prev,
      ]);
      return;
    }

    setSubmittedReports((prev) =>
      prev.some((r) => r.referenceId === refId) ? prev : [reportRecord, ...prev]
    );
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: `Grievance Recorded · ${refId}`,
        body: 'Your local intake acknowledgement is ready. Track status or attach supplemental files in My Grievances.',
        timestamp: `${submittedDate} • ${submittedTime}`,
        read: false,
        kind: 'official',
        referenceId: refId,
      },
      ...prev,
    ]);
    setReportStep('submission-success');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectChannel = (channel: ChannelId) => {
    setDraft((prev) => ({
      ...prev,
      selectedChannel: channel,
      lastSaved: getFormattedNowTime(),
    }));
  };

  const navigateToStep = (step: ReportStep) => {
    setActiveNav('report');
    setReportStep(step);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const copy = UI_COPY[language];

  if (view === 'officer') {
    return (
      <OfficerConsoleApp
        onOpenCitizenPortal={() => {
          setActiveNav('grievances');
          goToView('portal');
        }}
        onOpenLanding={() => goToView('landing')}
        onDataMutated={() => setOfficerSyncTick((t) => t + 1)}
      />
    );
  }

  if (view === 'landing') {
    return (
      <LandingPage
        language={language}
        onChangeLanguage={handleLanguageChange}
        onReport={() => {
          setActiveNav('report');
          setReportStep('channel-selection');
          goToView('portal');
        }}
        onSignIn={() => {
          setActiveNav('home');
          goToView('portal');
        }}
        onOpenPortal={() => {
          setActiveNav('help');
          goToView('portal');
        }}
        onOpenOfficer={() => goToView('officer')}
      />
    );
  }

  const latestSubmitted = submittedReports[0] || INITIAL_SAMPLE_CASE;
  const unreadCount = notifications.filter((n) => !n.read).length;

  const enrichCitizenReport = (r: SubmittedReport): SubmittedReport => {
    void officerSyncTick;
    const safe = cipherDataService.getCitizenSafeView(r.referenceId);
    if (!safe) return r;
    const officerComms = safe.citizenCommunications
      .filter((evt) => evt.actorType === 'HUMAN_OFFICER')
      .map((evt) => ({
        id: evt.eventId,
        sender: 'department' as const,
        author: evt.actorName,
        message: `[${evt.nextStatus?.replace(/_/g, ' ') || evt.actionType}] ${evt.summary}`,
        timestamp: formatLocalTimestamp(evt.timestamp),
      }));
    const existingIds = new Set((r.communications || []).map((c) => c.id));
    const mergedComms = [
      ...(r.communications || []),
      ...officerComms.filter((c) => !existingIds.has(c.id)),
    ];
    return {
      ...r,
      status: `${safe.workflowStatus.replace(/_/g, ' ')} (Shared Record)`,
      department: safe.assignedDesk || r.department,
      communications: mergedComms,
    };
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F3] text-[#17283E]">
      {/* Sticky Citizen Portal Header */}
      <Header
        activeNav={activeNav}
        onSelectNav={(nav) => {
          setActiveNav(nav);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onLogoClick={() => goToView('landing')}
        language={language}
        onChangeLanguage={handleLanguageChange}
        unreadNotifications={unreadCount}
      />

      {/* Workflow Stepper & Channel Continuity Bar (Shown inside Report a Grievance) */}
      {activeNav === 'report' && (
        <WorkflowBar
          currentStep={reportStep}
          onSelectStep={navigateToStep}
          onSaveAndExit={() => {
            setDraft((prev) => ({ ...prev, lastSaved: getFormattedNowTime() }));
            setActiveNav('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          draftId={draft.draftId}
          lastSaved={draft.lastSaved}
          evidenceCount={evidenceItems.length}
        />
      )}

      {/* Main View Canvas */}
      <main className="flex-1">
        {activeNav === 'home' && (
          <HomeView
            language={language}
            draft={draft}
            submittedReport={enrichCitizenReport(latestSubmitted)}
            onStartReporting={(step = 'channel-selection') => navigateToStep(step)}
            onNavigateNav={setActiveNav}
          />
        )}

        {activeNav === 'report' && (
          <>
            {reportStep === 'channel-selection' && (
              <ChannelSelectionScreen
                language={language}
                selectedChannel={draft.selectedChannel}
                draftId={draft.draftId}
                onSelectChannel={handleSelectChannel}
                onNavigateStep={navigateToStep}
              />
            )}

            {reportStep === 'ai-chat' && (
              <ConversationalIntakeScreen
                language={language}
                onChangeLanguage={handleLanguageChange}
                messages={messages}
                onSendMessage={handleSendChatMessage}
                isAssistantTyping={isAssistantTyping}
                draft={draft}
                onUpdateDraftField={handleUpdateDraftField}
                evidenceItems={evidenceItems}
                onNavigateStep={navigateToStep}
                onQuickAttachSample={handleQuickAttachFromChat}
              />
            )}

            {reportStep === 'voice-report' && (
              <VoiceReportingScreen
                language={language}
                onChangeLanguage={handleLanguageChange}
                onApplyTranscript={handleApplyVoiceTranscript}
                onNavigateStep={navigateToStep}
              />
            )}

            {reportStep === 'evidence-upload' && (
              <EvidenceUploadScreen
                language={language}
                evidenceItems={evidenceItems}
                onAddFiles={handleAddFiles}
                onReplaceItem={handleReplaceEvidenceItem}
                onSimulateUploadState={handleSimulateUploadState}
                onRetryItem={handleRetryEvidenceItem}
                onRemoveItem={handleRemoveEvidenceItem}
                onUpdateDescription={handleUpdateEvidenceDescription}
                onNavigateStep={navigateToStep}
              />
            )}

            {reportStep === 'review-report' && (
              <ReviewReportScreen
                language={language}
                draft={draft}
                evidenceItems={evidenceItems}
                onUpdateDraftField={handleUpdateDraftField}
                onUpdateContactPrefs={(prefs) =>
                  setDraft((prev) => ({ ...prev, contactPreference: prefs }))
                }
                onNavigateStep={navigateToStep}
                onConfirmSubmit={handleConfirmAndSubmitReport}
              />
            )}

            {reportStep === 'submission-success' && (
              <SubmissionSuccessScreen
                language={language}
                submittedReport={latestSubmitted}
                onTrackReport={() => {
                  setActiveNav('grievances');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onStartNewReport={() => {
                  setDraft({ ...INITIAL_DRAFT, draftId: `CIP-DRAFT-${Math.floor(850 + Math.random() * 140)}` });
                  setEvidenceItems([]);
                  setReportStep('channel-selection');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}
          </>
        )}

        {activeNav === 'grievances' && (
          <CaseWorkspaceView
            reports={submittedReports.map(enrichCitizenReport)}
            onAddCommunication={(refId, message) => {
              const ts = getFormattedNowTime();
              cipherDataService.recordWorkflowAction(refId, {
                actionType: 'REQUEST_CLARIFICATION',
                actorRole: 'CITIZEN',
                actorName: 'Aarav Kulkarni (Citizen)',
                visibility: 'CITIZEN_VISIBLE',
                note: message,
              });
              setOfficerSyncTick((t) => t + 1);
              setSubmittedReports((prev) =>
                prev.map((r) =>
                  r.referenceId === refId
                    ? {
                        ...r,
                        communications: [
                          ...(r.communications || []),
                          {
                            id: `c-${Date.now()}`,
                            sender: 'citizen',
                            author: 'Aarav Kulkarni (Citizen)',
                            message,
                            timestamp: ts,
                          },
                        ],
                      }
                    : r
                )
              );
            }}
            onSubmitCaseAction={(refId, actionType, detail) => {
              const ts = getFormattedNowTime();
              const label =
                actionType === 'additional-info'
                  ? 'Additional Information'
                  : actionType === 'record-concern'
                  ? 'Record Concern'
                  : 'Reopen Request';
              cipherDataService.recordWorkflowAction(refId, {
                actionType:
                  actionType === 'reopen-request'
                    ? 'CITIZEN_DISPUTE_REOPEN'
                    : 'REQUEST_CLARIFICATION',
                actorRole: 'CITIZEN',
                actorName: `Citizen Action · ${label}`,
                visibility: 'CITIZEN_VISIBLE',
                note: detail,
              });
              setOfficerSyncTick((t) => t + 1);
              setSubmittedReports((prev) =>
                prev.map((r) =>
                  r.referenceId === refId
                    ? {
                        ...r,
                        communications: [
                          ...(r.communications || []),
                          {
                            id: `act-${Date.now()}`,
                            sender: 'citizen',
                            author: `Citizen Action · ${label}`,
                            message: detail,
                            timestamp: ts,
                          },
                        ],
                      }
                    : r
                )
              );
            }}
            onOpenEvidenceUpload={() => navigateToStep('evidence-upload')}
            onStartNewReport={() => navigateToStep('channel-selection')}
          />
        )}

        {activeNav === 'notifications' && (
          <NotificationsView
            notifications={(() => {
              void officerSyncTick;
              const citizenIds = submittedReports.map((r) => r.referenceId);
              const sharedNotifs = cipherDataService
                .listNotifications({
                  visibility: 'CITIZEN_VISIBLE',
                  grievanceIds: citizenIds,
                })
                .map((n) => ({
                  id: n.notificationId,
                  title: `${n.title} · Simulated Delivery`,
                  body: n.body,
                  timestamp: formatLocalTimestamp(n.timestamp),
                  read: n.read,
                  kind: 'official' as const,
                  referenceId: n.grievanceId,
                }));
              const existingIds = new Set(notifications.map((n) => n.id));
              return [
                ...sharedNotifs.filter((n) => !existingIds.has(n.id)),
                ...notifications,
              ];
            })()}
            onMarkAllRead={() =>
              setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
            }
            onOpenGrievance={() => setActiveNav('grievances')}
          />
        )}

        {activeNav === 'help' && <HelpView />}

        {activeNav === 'profile' && (
          <ProfileView
            language={language}
            onChangeLanguage={handleLanguageChange}
            draft={draft}
            onUpdateContactPrefs={(prefs) =>
              setDraft((prev) => ({ ...prev, contactPreference: prefs, lastSaved: getFormattedNowTime() }))
            }
          />
        )}
      </main>

      {/* Calm Public-Service Footer */}
      <footer className="border-t border-[#E8E4DC] bg-white/75 mt-12">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#697586]">
          <div className="flex items-center gap-3">
            <CipherLogoMark size={26} />
            <div>
              <span className="font-brand font-bold text-[#17283E] tracking-wider">
                CIPHER
              </span>
              <span className="mx-2 text-[#E8E4DC]">|</span>
              <span className="devanagari-safe">{copy.tagline}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href="tel:112"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FCF3F2] text-[#B94B47] font-semibold border border-[#B94B47]/25"
            >
              <PhoneCall className="w-3 h-3" />
              Emergency: 112
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
