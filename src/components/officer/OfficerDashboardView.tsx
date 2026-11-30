import React from 'react';
import { ArrowRight } from 'lucide-react';
import {
  GrievanceRecord,
  OfficerDashboardMetrics,
  WorkflowAuditEvent,
} from '../../types/cipher-intelligence';
import {
  formatInr,
  formatShortTimestamp,
  OriginBadge,
  PriorityBadge,
  StatusBadge,
} from './OfficerBadges';

interface OfficerDashboardViewProps {
  metrics: OfficerDashboardMetrics;
  grievances: GrievanceRecord[];
  recentActivity: WorkflowAuditEvent[];
  onOpenGrievance: (grievanceId: string) => void;
  onNavigateNav: (
    nav: 'queue' | 'intelligence' | 'assignments' | 'sla' | 'notifications' | 'audit'
  ) => void;
}

export const OfficerDashboardView: React.FC<OfficerDashboardViewProps> = ({
  metrics,
  grievances,
  recentActivity,
  onOpenGrievance,
  onNavigateNav,
}) => {
  const priorityAttentionCases = grievances.filter(
    (g) =>
      g.priority === 'HIGH' ||
      g.workflowStatus === 'HUMAN_REVIEW' ||
      g.slaState === 'AT_RISK' ||
      g.slaState === 'BREACHED'
  );

  const recentGrievances = [...grievances]
    .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
    .slice(0, 4);

  const todayLabel = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const kpis = [
    { label: 'Total Grievances', value: metrics.total, note: 'Active prototype records' },
    { label: 'Pending Review', value: metrics.requiresHumanReview, note: 'Awaiting human decision' },
    { label: 'Unassigned', value: metrics.unassigned, note: 'No officer assigned' },
    { label: 'High Priority', value: metrics.highPriority, note: 'Elevated urgency' },
    { label: 'SLA At Risk', value: metrics.slaAtRisk, note: 'Approaching target window' },
  ];

  const maxStatus = Math.max(1, ...Object.values(metrics.byStatus));

  return (
    <div className="space-y-6">
      {/* Clean Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-brand text-[24px] sm:text-[26px] font-bold text-[#17283E] leading-tight">
            Command Overview
          </h1>
          <p className="text-[13.5px] text-[#697586] mt-1">
            Operational overview of the Pune District grievance desk · {todayLabel} · Synthetic demo data
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigateNav('queue')}
          className="inline-flex items-center gap-2 px-4 min-h-[40px] rounded-lg bg-[#17283E] hover:bg-[#293D53] text-white text-[13px] font-semibold transition-colors self-start sm:self-auto"
        >
          View Grievance Queue <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* 5-KPI Row */}
      <section aria-label="Operational KPIs" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-[#E8E4DC] bg-white p-4"
          >
            <p className="text-[12px] font-medium text-[#697586]">{kpi.label}</p>
            <p className="mt-1.5 font-brand text-[26px] font-bold text-[#17283E] leading-none">
              {kpi.value}
            </p>
            <p className="mt-1.5 text-[11px] text-[#697586]">{kpi.note}</p>
          </div>
        ))}
      </section>

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-6 items-start">
        {/* Left: Priority Attention + Recent Grievances */}
        <div className="space-y-6">
          <section className="rounded-xl border border-[#E8E4DC] bg-white p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-brand text-[15px] font-bold text-[#17283E]">
                Priority Attention
              </h2>
              <button
                type="button"
                onClick={() => onNavigateNav('sla')}
                className="text-[12px] font-medium text-[#697586] hover:text-[#17283E]"
              >
                View SLA
              </button>
            </div>

            {priorityAttentionCases.length === 0 ? (
              <p className="text-[13px] text-[#697586] py-4">No cases currently require immediate attention.</p>
            ) : (
              <div className="divide-y divide-[#E8E4DC]">
                {priorityAttentionCases.map((g) => {
                  const nextAction = g.categorySuggestion.classifierAbstained
                    ? 'Manual routing & category confirmation'
                    : !g.assignedOfficer
                    ? 'Assign officer'
                    : 'Complete officer review';
                  return (
                    <button
                      key={g.grievanceId}
                      type="button"
                      onClick={() => onOpenGrievance(g.grievanceId)}
                      className="w-full text-left py-3 first:pt-1 last:pb-1 hover:bg-[#F8F7F3]/60 rounded-lg px-2 -mx-2 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[12.5px] font-semibold text-[#17283E]">
                            {g.grievanceId}
                          </span>
                          <PriorityBadge priority={g.priority} />
                          <OriginBadge isSynthetic={g.isSynthetic} />
                        </div>
                        <p className="text-[13px] text-[#17283E] truncate">
                          {g.humanConfirmedCategory || g.categorySuggestion.categoryLabel}
                        </p>
                        <p className="text-[11.5px] text-[#697586]">Next: {nextAction}</p>
                      </div>
                      <StatusBadge status={g.workflowStatus} />
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          <section className="rounded-xl border border-[#E8E4DC] bg-white p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-brand text-[15px] font-bold text-[#17283E]">
                Recent Grievances
              </h2>
              <button
                type="button"
                onClick={() => onNavigateNav('queue')}
                className="text-[12px] font-medium text-[#697586] hover:text-[#17283E]"
              >
                All cases
              </button>
            </div>

            <div className="divide-y divide-[#E8E4DC]">
              {recentGrievances.map((g) => (
                <button
                  key={g.grievanceId}
                  type="button"
                  onClick={() => onOpenGrievance(g.grievanceId)}
                  className="w-full text-left py-3 first:pt-1 last:pb-1 hover:bg-[#F8F7F3]/60 rounded-lg px-2 -mx-2 transition-colors flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[12px] font-semibold text-[#17283E]">
                        {g.grievanceId}
                      </span>
                      <span className="font-mono text-[11px] text-[#697586]">
                        {formatShortTimestamp(g.submittedAt)}
                      </span>
                    </div>
                    <p className="text-[13px] text-[#697586] truncate mt-0.5 devanagari-safe">
                      {g.proposedFields.description || g.citizenNarrative}
                    </p>
                  </div>
                  <StatusBadge status={g.workflowStatus} />
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Right: Recent Activity + Compact Status Distribution */}
        <div className="space-y-6">
          <section className="rounded-xl border border-[#E8E4DC] bg-white p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-brand text-[15px] font-bold text-[#17283E]">
                Recent Activity
              </h2>
              <button
                type="button"
                onClick={() => onNavigateNav('audit')}
                className="text-[12px] font-medium text-[#697586] hover:text-[#17283E]"
              >
                Audit log
              </button>
            </div>

            <div className="divide-y divide-[#E8E4DC]">
              {recentActivity.slice(0, 5).map((evt) => (
                <button
                  key={evt.eventId}
                  type="button"
                  onClick={() => onOpenGrievance(evt.grievanceId)}
                  className="w-full text-left py-2.5 first:pt-1 last:pb-1 hover:bg-[#F8F7F3]/60 rounded-lg px-2 -mx-2 transition-colors space-y-0.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11.5px] font-semibold text-[#17283E]">
                      {evt.grievanceId}
                    </span>
                    <span className="font-mono text-[10.5px] text-[#697586]">
                      {formatShortTimestamp(evt.timestamp)}
                    </span>
                  </div>
                  <p className="text-[12.5px] text-[#697586] line-clamp-2">{evt.summary}</p>
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-[#E8E4DC] bg-white p-5 space-y-4">
            <h2 className="font-brand text-[15px] font-bold text-[#17283E]">
              Status Distribution
            </h2>
            <div className="space-y-2.5">
              {Object.entries(metrics.byStatus).map(([st, count]) => (
                <div key={st} className="space-y-1">
                  <div className="flex justify-between text-[12px]">
                    <span className="text-[#17283E]">{st.replace(/_/g, ' ')}</span>
                    <span className="font-mono font-semibold text-[#697586]">{count}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#EAE6DE] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#17283E]"
                      style={{ width: `${Math.round((count / maxStatus) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#E8E4DC] flex flex-col gap-1 text-[12px] text-[#697586]">
              <div className="flex justify-between">
                <span>Reported Loss (Unverified)</span>
                <span className="font-mono font-semibold text-[#17283E]">
                  {formatInr(metrics.totalReportedLossInr)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Verified Recovery</span>
                <span className="font-mono font-semibold text-[#287B69]">
                  {formatInr(metrics.totalVerifiedRecoveryInr)}
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
