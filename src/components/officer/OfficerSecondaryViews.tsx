import React from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Bell,
  Building2,
  Clock,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  GrievanceNotificationItem,
  GrievanceRecord,
  OfficerDashboardMetrics,
  WorkflowAuditEvent,
} from '../../types/cipher-intelligence';
import {
  formatShortTimestamp,
  OriginBadge,
  PriorityBadge,
  SlaBadge,
  StatusBadge,
} from './OfficerBadges';

interface AssignmentsViewProps {
  grievances: GrievanceRecord[];
  metrics: OfficerDashboardMetrics;
  officers: readonly string[];
  onOpenGrievance: (grievanceId: string) => void;
}

export const OfficerAssignmentsView: React.FC<AssignmentsViewProps> = ({
  grievances,
  metrics,
  officers,
  onOpenGrievance,
}) => {
  const unassigned = grievances.filter((g) => !g.assignedOfficer);
  const assigned = grievances.filter((g) => Boolean(g.assignedOfficer));

  const officerWorkload = officers.map((name) => ({
    name,
    count: assigned.filter((g) => g.assignedOfficer === name).length,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-brand text-[22px] sm:text-[24px] font-bold text-[#17283E]">
          Assignments & Workload
        </h1>
        <p className="text-[13.5px] text-[#697586] mt-0.5">
          Pending assignments, active officer caseloads, and department distribution.
        </p>
      </div>

      {/* Workload & Department Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="rounded-xl border border-[#E8E4DC] bg-white p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#B38B52]" />
            <h2 className="font-brand text-[15px] font-bold text-[#17283E]">
              Officer Workload (Demo Roster)
            </h2>
          </div>
          <div className="space-y-2">
            {officerWorkload.map((o) => (
              <div
                key={o.name}
                className="flex items-center justify-between rounded-lg border border-[#E8E4DC] bg-[#F8F7F3]/50 px-3 py-2 text-[13px]"
              >
                <span className="font-medium text-[#17283E]">{o.name}</span>
                <span className="font-mono font-bold text-[#17283E]">{o.count} case(s)</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-[#E8E4DC] bg-white p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#B38B52]" />
            <h2 className="font-brand text-[15px] font-bold text-[#17283E]">
              Department Distribution
            </h2>
          </div>
          <div className="space-y-2">
            {Object.entries(metrics.byDepartment).map(([dept, count]) => (
              <div
                key={dept}
                className="flex items-center justify-between rounded-lg border border-[#E8E4DC] bg-[#F8F7F3]/50 px-3 py-2 text-[13px]"
              >
                <span className="text-[#17283E] truncate pr-2">{dept}</span>
                <span className="font-mono font-bold text-[#17283E] shrink-0">{count}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Pending Assignments */}
      <section className="rounded-xl border border-[#E8E4DC] bg-white p-5 space-y-3">
        <h2 className="font-brand text-[16px] font-bold text-[#17283E]">
          Pending Assignments ({unassigned.length})
        </h2>
        {unassigned.length === 0 ? (
          <p className="text-[13px] text-[#697586]">All grievances currently have an assigned officer.</p>
        ) : (
          <div className="space-y-2.5">
            {unassigned.map((g) => (
              <div
                key={g.grievanceId}
                className="rounded-xl border border-[#E8E4DC] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[13px] font-bold text-[#17283E]">
                      {g.grievanceId}
                    </span>
                    <OriginBadge isSynthetic={g.isSynthetic} />
                    <PriorityBadge priority={g.priority} />
                    <StatusBadge status={g.workflowStatus} />
                  </div>
                  <p className="text-[13px] text-[#17283E]">{g.assignedDesk}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenGrievance(g.grievanceId)}
                  className="inline-flex items-center gap-1.5 px-3.5 min-h-[38px] rounded-xl bg-[#17283E] text-white text-[12.5px] font-semibold shrink-0"
                >
                  Assign in Workspace <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Assigned Cases */}
      <section className="rounded-xl border border-[#E8E4DC] bg-white p-5 space-y-3">
        <h2 className="font-brand text-[16px] font-bold text-[#17283E]">
          Assigned Cases ({assigned.length})
        </h2>
        <div className="space-y-2.5">
          {assigned.map((g) => (
            <div
              key={g.grievanceId}
              className="rounded-xl border border-[#E8E4DC] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[13px] font-bold text-[#17283E]">
                    {g.grievanceId}
                  </span>
                  <StatusBadge status={g.workflowStatus} />
                  <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#17283E]">
                    <UserCheck className="w-3.5 h-3.5 text-[#287B69]" /> {g.assignedOfficer}
                  </span>
                </div>
                <p className="text-[12.5px] text-[#697586]">{g.assignedDesk}</p>
              </div>
              <button
                type="button"
                onClick={() => onOpenGrievance(g.grievanceId)}
                className="inline-flex items-center gap-1 px-3 min-h-[36px] rounded-xl border border-[#E8E4DC] hover:border-[#B38B52] text-[12.5px] font-semibold text-[#17283E] shrink-0"
              >
                Open <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

interface SlaViewProps {
  grievances: GrievanceRecord[];
  activityLog: WorkflowAuditEvent[];
  onOpenGrievance: (grievanceId: string) => void;
}

export const OfficerSlaView: React.FC<SlaViewProps> = ({
  grievances,
  activityLog,
  onOpenGrievance,
}) => {
  const breached = grievances.filter((g) => g.slaState === 'BREACHED');
  const atRisk = grievances.filter((g) => g.slaState === 'AT_RISK');
  const onTrack = grievances.filter((g) => !g.slaState || g.slaState === 'ON_TRACK');
  const escalations = activityLog.filter(
    (e) => e.actionType === 'ESCALATE' || e.actionType === 'RECORD_HUMAN_REVIEW'
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-brand text-[22px] sm:text-[24px] font-bold text-[#17283E]">
          SLA & Escalations
        </h1>
        <p className="text-[13.5px] text-[#697586] mt-0.5">
          Prototype SLA target tracking, at-risk cases, breached deadlines, and escalation history.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-[#E8E4DC] bg-white p-4">
          <p className="text-[12px] text-[#697586]">Breached Deadlines</p>
          <p className="mt-1 font-brand text-[26px] font-bold text-[#B94B47]">{breached.length}</p>
        </div>
        <div className="rounded-xl border border-[#E8E4DC] bg-white p-4">
          <p className="text-[12px] text-[#697586]">At-Risk Cases</p>
          <p className="mt-1 font-brand text-[26px] font-bold text-[#9A6A16]">{atRisk.length}</p>
        </div>
        <div className="rounded-xl border border-[#E8E4DC] bg-white p-4">
          <p className="text-[12px] text-[#697586]">Upcoming / On Track</p>
          <p className="mt-1 font-brand text-[26px] font-bold text-[#287B69]">{onTrack.length}</p>
        </div>
      </div>

      <section className="rounded-xl border border-[#E8E4DC] bg-white p-5 space-y-3">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-[#C58A25]" />
          <h2 className="font-brand text-[16px] font-bold text-[#17283E]">
            Cases by SLA State
          </h2>
        </div>
        <div className="space-y-2.5">
          {[...breached, ...atRisk, ...onTrack].map((g) => (
            <div
              key={g.grievanceId}
              className="rounded-xl border border-[#E8E4DC] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[13px] font-bold text-[#17283E]">
                    {g.grievanceId}
                  </span>
                  <SlaBadge slaState={g.slaState} />
                  <PriorityBadge priority={g.priority} />
                  <StatusBadge status={g.workflowStatus} />
                </div>
                <p className="text-[12.5px] text-[#697586]">
                  Target window:{' '}
                  <span className="font-mono text-[#17283E]">
                    {g.slaDueAt ? formatShortTimestamp(g.slaDueAt) : 'Standard 24h prototype SLA'}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenGrievance(g.grievanceId)}
                className="inline-flex items-center gap-1 px-3 min-h-[36px] rounded-xl border border-[#E8E4DC] hover:border-[#B38B52] text-[12.5px] font-semibold text-[#17283E] shrink-0"
              >
                Review <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-[#E8E4DC] bg-white p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#B38B52]" />
          <h2 className="font-brand text-[16px] font-bold text-[#17283E]">
            Escalation & Human-Review History ({escalations.length})
          </h2>
        </div>
        {escalations.length === 0 ? (
          <p className="text-[13px] text-[#697586]">No escalation events recorded.</p>
        ) : (
          <div className="space-y-2">
            {escalations.map((evt) => (
              <div key={evt.eventId} className="rounded-xl border border-[#E8E4DC] p-3 text-[12.5px] space-y-1">
                <div className="flex justify-between gap-2">
                  <span className="font-mono font-bold text-[#17283E]">{evt.grievanceId}</span>
                  <span className="font-mono text-[11px] text-[#697586]">
                    {formatShortTimestamp(evt.timestamp)}
                  </span>
                </div>
                <p className="text-[#17283E]">{evt.summary}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

interface OfficerNotificationsViewProps {
  notifications: GrievanceNotificationItem[];
  onOpenGrievance: (grievanceId: string) => void;
}

export const OfficerNotificationsView: React.FC<OfficerNotificationsViewProps> = ({
  notifications,
  onOpenGrievance,
}) => {
  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="font-brand text-[22px] sm:text-[24px] font-bold text-[#17283E]">
            Notifications & Communications
          </h1>
          <p className="text-[13.5px] text-[#697586] mt-0.5">
            Simulated citizen updates, officer alerts, and workflow notifications. No real SMS, WhatsApp, or email is sent.
          </p>
        </div>
        <span className="font-mono text-[12px] text-[#697586]">
          {notifications.length} simulated event(s)
        </span>
      </div>

      {notifications.length === 0 ? (
        <div className="rounded-xl border border-[#E8E4DC] bg-white p-10 text-center space-y-2">
          <Bell className="w-7 h-7 text-[#B38B52] mx-auto" />
          <p className="font-brand text-[15px] font-bold text-[#17283E]">
            No simulated notifications yet
          </p>
          <p className="text-[13px] text-[#697586]">
            Submit a citizen grievance or record an officer workflow action to generate simulated delivery receipts.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-[#E8E4DC] bg-white divide-y divide-[#E8E4DC]">
          {notifications.map((n) => (
            <div
              key={n.notificationId}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[12px] font-bold text-[#17283E]">
                    {n.grievanceId}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10.5px] font-semibold border ${
                      n.visibility === 'CITIZEN_VISIBLE'
                        ? 'bg-[#EDF6F4] text-[#287B69] border-[#287B69]/30'
                        : 'bg-[#EAE6DE] text-[#697586] border-[#E8E4DC]'
                    }`}
                  >
                    {n.visibility === 'CITIZEN_VISIBLE' ? 'Citizen Update' : 'Officer Alert'}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#F6F1E7] text-[#8E6933] border border-[#B38B52]/30 font-mono text-[10.5px]">
                    Simulated Delivery ({n.channel})
                  </span>
                </div>
                <p className="text-[13.5px] font-semibold text-[#17283E]">{n.title}</p>
                <p className="text-[12.5px] text-[#697586]">{n.body}</p>
                <p className="font-mono text-[11px] text-[#697586]">
                  {formatShortTimestamp(n.timestamp)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenGrievance(n.grievanceId)}
                className="inline-flex items-center gap-1 px-3 min-h-[36px] rounded-xl border border-[#E8E4DC] hover:border-[#B38B52] text-[12.5px] font-semibold text-[#17283E] shrink-0"
              >
                Open Case <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
