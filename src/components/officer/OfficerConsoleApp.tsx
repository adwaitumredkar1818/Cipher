import React, { useMemo, useState } from 'react';
import {
  Activity,
  Bell,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Clock,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Search,
  Sparkles,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { CipherLogoMark } from '../BrandMark';
import {
  GrievanceSearchFilter,
  IntelligenceReviewRequest,
  IntelligenceReviewResult,
  WorkflowActionRequest,
  WorkflowActionResult,
} from '../../types/cipher-intelligence';
import { cipherDataService } from '../../services/cipherDataService';
import { OfficerDashboardView } from './OfficerDashboardView';
import { OfficerQueueView } from './OfficerQueueView';
import { OfficerActivityLogView } from './OfficerActivityLogView';
import { OfficerIntelligenceWorkspace } from './OfficerIntelligenceWorkspace';
import {
  OfficerAssignmentsView,
  OfficerNotificationsView,
  OfficerSlaView,
} from './OfficerSecondaryViews';

export type OfficerNavSection =
  | 'overview'
  | 'queue'
  | 'intelligence'
  | 'assignments'
  | 'sla'
  | 'notifications'
  | 'audit';

interface OfficerConsoleAppProps {
  onOpenCitizenPortal: () => void;
  onOpenLanding: () => void;
  onDataMutated?: () => void;
}

const DEFAULT_FILTER: GrievanceSearchFilter = {
  query: '',
  status: 'ALL',
  category: 'ALL',
  department: 'ALL',
  priority: 'ALL',
  assignedOfficer: 'ALL',
  requiresHumanReview: 'ALL',
  origin: 'ALL',
  dateRange: 'ALL',
  sortBy: 'newest',
};

const SECTION_LABELS: Record<OfficerNavSection, string> = {
  overview: 'Overview',
  queue: 'Grievances',
  intelligence: 'Intelligence',
  assignments: 'Assignments',
  sla: 'SLA & Escalations',
  notifications: 'Notifications',
  audit: 'Audit',
};

export const OfficerConsoleApp: React.FC<OfficerConsoleAppProps> = ({
  onOpenCitizenPortal,
  onOpenLanding,
  onDataMutated,
}) => {
  const [activeNav, setActiveNav] = useState<OfficerNavSection>('overview');
  const [selectedGrievanceId, setSelectedGrievanceId] = useState<string>('CIP-2026-SYN-001');
  const [filter, setFilter] = useState<GrievanceSearchFilter>(DEFAULT_FILTER);
  const [globalSearch, setGlobalSearch] = useState('');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);
  const [bannerMessage, setBannerMessage] = useState('');

  const allGrievances = useMemo(() => {
    void refreshTick;
    return cipherDataService.listGrievances();
  }, [refreshTick]);

  const metrics = useMemo(() => {
    void refreshTick;
    return cipherDataService.getDashboardMetrics();
  }, [refreshTick]);

  const activityLog = useMemo(() => {
    void refreshTick;
    return cipherDataService.listActivityLog();
  }, [refreshTick]);

  const notifications = useMemo(() => {
    void refreshTick;
    return cipherDataService.listNotifications();
  }, [refreshTick]);

  const demoOfficers = useMemo(() => cipherDataService.listDemoOfficers(), []);
  const demoDesks = useMemo(() => cipherDataService.listDemoDesks(), []);

  const allCategories = useMemo(() => {
    const set = new Set<string>();
    for (const g of allGrievances) {
      set.add(g.humanConfirmedCategory || g.categorySuggestion.categoryLabel);
    }
    return Array.from(set);
  }, [allGrievances]);

  const allDepartments = useMemo(() => {
    const set = new Set<string>();
    for (const g of allGrievances) set.add(g.assignedDesk);
    return Array.from(set);
  }, [allGrievances]);

  const filteredGrievances = useMemo(() => {
    void refreshTick;
    return cipherDataService.listGrievances(filter);
  }, [filter, refreshTick]);

  const activeRecord = useMemo(() => {
    void refreshTick;
    return (
      cipherDataService.getGrievanceById(selectedGrievanceId) ||
      allGrievances[0] ||
      null
    );
  }, [selectedGrievanceId, allGrievances, refreshTick]);

  const handleOpenGrievance = (grievanceId: string) => {
    setSelectedGrievanceId(grievanceId);
    setActiveNav('intelligence');
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExecuteWorkflowAction = (
    grievanceId: string,
    req: WorkflowActionRequest
  ): WorkflowActionResult => {
    const res = cipherDataService.recordWorkflowAction(grievanceId, req);
    if (res.ok) {
      setRefreshTick((t) => t + 1);
      onDataMutated?.();
    }
    return res;
  };

  const handleSubmitReview = (
    grievanceId: string,
    req: IntelligenceReviewRequest
  ): IntelligenceReviewResult => {
    const res = cipherDataService.recordIntelligenceReview(grievanceId, req);
    if (res.ok) {
      setRefreshTick((t) => t + 1);
      onDataMutated?.();
    }
    return res;
  };

  const handleResetDemo = () => {
    const ok = cipherDataService.resetDemoState();
    setRefreshTick((t) => t + 1);
    setSelectedGrievanceId('CIP-2026-SYN-001');
    setProfileMenuOpen(false);
    setMobileNavOpen(false);
    onDataMutated?.();
    setBannerMessage(
      ok
        ? 'Demo seed data restored. Citizen Portal localStorage remains untouched.'
        : 'Unable to reset demo data in local storage.'
    );
  };

  const handleGlobalSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFilter({ ...DEFAULT_FILTER, query: globalSearch.trim() });
    setActiveNav('queue');
  };

  const navItems: {
    id: OfficerNavSection;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4 shrink-0" /> },
    { id: 'queue', label: 'Grievances', icon: <ClipboardList className="w-4 h-4 shrink-0" />, badge: metrics.total },
    { id: 'intelligence', label: 'Intelligence', icon: <Sparkles className="w-4 h-4 shrink-0" /> },
    { id: 'assignments', label: 'Assignments', icon: <Users className="w-4 h-4 shrink-0" />, badge: metrics.unassigned || undefined },
    { id: 'sla', label: 'SLA & Escalations', icon: <Clock className="w-4 h-4 shrink-0" />, badge: metrics.slaAtRisk || undefined },
    { id: 'notifications', label: 'Notifications', icon: <Bell className="w-4 h-4 shrink-0" />, badge: notifications.length || undefined },
    { id: 'audit', label: 'Audit', icon: <Activity className="w-4 h-4 shrink-0" /> },
  ];

  const SidebarContent = (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="px-4 h-16 border-b border-[#E8E4DC] flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            setActiveNav('overview');
            setMobileNavOpen(false);
          }}
          className="flex items-center gap-2.5 text-left min-w-0"
        >
          <CipherLogoMark size={30} className="shrink-0" />
          {!sidebarCollapsed && (
            <div className="min-w-0">
              <p className="font-brand text-[15px] font-extrabold tracking-[0.1em] text-[#17283E] leading-none">
                CIPHER
              </p>
              <p className="text-[11px] text-[#697586] mt-0.5 truncate">Officer Workspace</p>
            </div>
          )}
        </button>
      </div>

      {/* Essential Navigation */}
      <nav aria-label="Officer Portal Navigation" className="flex-1 px-2.5 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const active = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveNav(item.id);
                setMobileNavOpen(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              aria-current={active ? 'page' : undefined}
              title={item.label}
              className={`w-full flex items-center justify-between gap-2 px-3 min-h-[38px] rounded-lg text-[13px] font-medium transition-colors ${
                active
                  ? 'bg-[#17283E] text-white'
                  : 'text-[#697586] hover:text-[#17283E] hover:bg-[#F8F7F3]'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                {item.icon}
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </span>
              {!sidebarCollapsed && item.badge !== undefined && (
                <span
                  className={`font-mono text-[11px] ${
                    active ? 'text-white/80' : 'text-[#697586]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Profile & Exit */}
      <div className="border-t border-[#E8E4DC] p-3 space-y-1.5">
        {!sidebarCollapsed && (
          <div className="px-2 py-1.5">
            <p className="text-[12.5px] font-semibold text-[#17283E] truncate">Insp. R. Deshmukh</p>
            <p className="text-[11px] text-[#697586] truncate">Pune District · Demo</p>
          </div>
        )}

        <button
          type="button"
          onClick={handleResetDemo}
          title="Reset Demo Data"
          className="w-full flex items-center gap-2 px-2.5 min-h-[34px] rounded-lg text-[12px] text-[#697586] hover:text-[#17283E] hover:bg-[#F8F7F3]"
        >
          <RotateCcw className="w-3.5 h-3.5 shrink-0" />
          {!sidebarCollapsed && <span>Reset Demo</span>}
        </button>
        <button
          type="button"
          onClick={onOpenCitizenPortal}
          title="Citizen Portal"
          className="w-full flex items-center gap-2 px-2.5 min-h-[34px] rounded-lg text-[12px] font-medium text-[#17283E] hover:bg-[#F8F7F3]"
        >
          <UserCheck className="w-3.5 h-3.5 text-[#287B69] shrink-0" />
          {!sidebarCollapsed && <span>Citizen Portal</span>}
        </button>
        <button
          type="button"
          onClick={onOpenLanding}
          title="Exit Demo"
          className="w-full flex items-center gap-2 px-2.5 min-h-[34px] rounded-lg text-[12px] text-[#697586] hover:text-[#17283E] hover:bg-[#F8F7F3]"
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" />
          {!sidebarCollapsed && <span>Exit Demo</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F8F7F3] text-[#17283E]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 bg-white border-r border-[#E8E4DC] sticky top-0 h-screen transition-[width] duration-200 ${
          sidebarCollapsed ? 'w-[68px]' : 'w-[228px]'
        }`}
      >
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-[248px] bg-white h-full border-r border-[#E8E4DC] shadow-lg">
            <div className="flex justify-end p-2 border-b border-[#E8E4DC]">
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close sidebar"
                className="p-2 rounded-lg text-[#17283E]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="h-[calc(100%-49px)]">{SidebarContent}</div>
          </div>
          <div className="flex-1 bg-[#17283E]/25" onClick={() => setMobileNavOpen(false)} />
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean Top Header */}
        <header className="sticky top-0 z-30 h-16 bg-[#F8F7F3]/95 backdrop-blur-xs border-b border-[#E8E4DC] px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg border border-[#E8E4DC] bg-white text-[#17283E]"
            >
              <Menu className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden lg:inline-flex p-1.5 rounded-lg text-[#697586] hover:text-[#17283E] hover:bg-white"
            >
              {sidebarCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
            </button>

            <div className="flex items-center gap-1.5 text-[13px] min-w-0">
              <span className="hidden sm:inline text-[#697586]">CIPHER</span>
              <ChevronRight className="hidden sm:inline w-3.5 h-3.5 text-[#697586]" />
              <span className="font-brand font-bold text-[#17283E] truncate">
                {SECTION_LABELS[activeNav]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <form onSubmit={handleGlobalSearchSubmit} className="hidden md:block relative w-56">
              <Search className="w-3.5 h-3.5 text-[#697586] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search grievance ID..."
                aria-label="Global grievance search"
                className="w-full min-h-[36px] pl-8 pr-3 rounded-lg border border-[#E8E4DC] bg-white text-[12.5px] text-[#17283E] placeholder:text-[#697586]"
              />
            </form>

            <button
              type="button"
              onClick={() => setActiveNav('notifications')}
              aria-label="Open notifications"
              className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E8E4DC] bg-white hover:border-[#B38B52]"
            >
              <Bell className="w-4 h-4 text-[#17283E]" />
              {notifications.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#B94B47] text-white text-[10px] font-bold flex items-center justify-center">
                  {notifications.length}
                </span>
              )}
            </button>

            <span className="hidden sm:inline-flex px-2.5 py-1 rounded-md bg-[#EAE6DE] text-[#17283E] text-[11px] font-semibold">
              Demo Mode
            </span>

            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((o) => !o)}
                aria-label="Officer profile menu"
                className="inline-flex items-center gap-1.5 px-2 min-h-[36px] rounded-lg border border-[#E8E4DC] bg-white text-[12px] font-semibold text-[#17283E]"
              >
                <span className="w-6 h-6 rounded bg-[#17283E] text-white text-[10px] flex items-center justify-center font-bold">
                  RD
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#697586]" />
              </button>
              {profileMenuOpen && (
                <div className="absolute right-0 mt-1.5 w-48 rounded-xl border border-[#E8E4DC] bg-white shadow-md p-1.5 z-50 text-[12.5px]">
                  <div className="px-2.5 py-2 border-b border-[#E8E4DC]">
                    <p className="font-semibold text-[#17283E]">Insp. R. Deshmukh</p>
                    <p className="text-[11px] text-[#697586]">Demo Officer (Not RBAC)</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetDemo}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[#F8F7F3] text-[#17283E] mt-1"
                  >
                    Reset Demo Data
                  </button>
                  <button
                    type="button"
                    onClick={onOpenCitizenPortal}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[#F8F7F3] text-[#17283E]"
                  >
                    Citizen Portal
                  </button>
                  <button
                    type="button"
                    onClick={onOpenLanding}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[#F8F7F3] text-[#697586]"
                  >
                    Exit Demo
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 p-5 sm:p-7 max-w-[1380px] w-full mx-auto">
          {bannerMessage && (
            <div
              role="status"
              className="mb-5 rounded-lg border border-[#287B69]/30 bg-[#EDF6F4] px-4 py-2.5 flex items-center justify-between gap-3 text-[13px] text-[#287B69]"
            >
              <span>{bannerMessage}</span>
              <button
                type="button"
                onClick={() => setBannerMessage('')}
                className="font-semibold underline"
              >
                Dismiss
              </button>
            </div>
          )}

          {activeNav === 'overview' && (
            <OfficerDashboardView
              metrics={metrics}
              grievances={allGrievances}
              recentActivity={activityLog}
              onOpenGrievance={handleOpenGrievance}
              onNavigateNav={(nav) => setActiveNav(nav)}
            />
          )}

          {activeNav === 'queue' && (
            <OfficerQueueView
              title="Grievance Queue"
              subtitle="Operational table of prototype grievances across synthetic fixtures and Citizen Portal submissions."
              grievances={filteredGrievances}
              allCategories={allCategories}
              allDepartments={allDepartments}
              filter={filter}
              onChangeFilter={setFilter}
              onResetFilters={() => setFilter(DEFAULT_FILTER)}
              onSelectGrievance={handleOpenGrievance}
            />
          )}

          {activeNav === 'intelligence' && activeRecord && (
            <OfficerIntelligenceWorkspace
              key={`intel-${activeRecord.grievanceId}`}
              record={activeRecord}
              report={cipherDataService.getIntelligenceReport(activeRecord.grievanceId)}
              allGrievances={allGrievances}
              availableActions={cipherDataService.getAvailableWorkflowActions(activeRecord)}
              demoOfficers={demoOfficers}
              demoDesks={demoDesks}
              onBackToQueue={() => setActiveNav('queue')}
              onSelectGrievance={handleOpenGrievance}
              onExecuteWorkflowAction={handleExecuteWorkflowAction}
              onSubmitReview={handleSubmitReview}
            />
          )}

          {activeNav === 'assignments' && (
            <OfficerAssignmentsView
              grievances={allGrievances}
              metrics={metrics}
              officers={demoOfficers}
              onOpenGrievance={handleOpenGrievance}
            />
          )}

          {activeNav === 'sla' && (
            <OfficerSlaView
              grievances={allGrievances}
              activityLog={activityLog}
              onOpenGrievance={handleOpenGrievance}
            />
          )}

          {activeNav === 'notifications' && (
            <OfficerNotificationsView
              notifications={notifications}
              onOpenGrievance={handleOpenGrievance}
            />
          )}

          {activeNav === 'audit' && (
            <OfficerActivityLogView
              events={activityLog}
              onOpenGrievance={handleOpenGrievance}
            />
          )}
        </main>
      </div>
    </div>
  );
};
