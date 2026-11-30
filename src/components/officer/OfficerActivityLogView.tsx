import React from 'react';
import { ArrowUpRight, Clock } from 'lucide-react';
import { WorkflowAuditEvent } from '../../types/cipher-intelligence';
import { formatShortTimestamp } from './OfficerBadges';

interface OfficerActivityLogViewProps {
  events: WorkflowAuditEvent[];
  onOpenGrievance: (grievanceId: string) => void;
}

export const OfficerActivityLogView: React.FC<OfficerActivityLogViewProps> = ({
  events,
  onOpenGrievance,
}) => {
  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="font-brand text-[22px] sm:text-[24px] font-bold text-[#17283E]">
            Workflow Activity Log
          </h1>
          <p className="text-[13.5px] text-[#697586] mt-0.5">
            Chronological audit trail across all prototype grievance records.
          </p>
        </div>
        <span className="font-mono text-[12px] text-[#697586]">{events.length} events</span>
      </div>

      {events.length === 0 ? (
        <div className="rounded-2xl border border-[#E8E4DC] bg-white p-10 text-center">
          <Clock className="w-7 h-7 text-[#B38B52] mx-auto mb-2" />
          <p className="text-[14px] font-semibold text-[#17283E]">No workflow events recorded</p>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E8E4DC] bg-white divide-y divide-[#E8E4DC]">
          {events.map((evt) => (
            <div
              key={evt.eventId}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[12.5px] font-semibold text-[#17283E]">
                    {evt.grievanceId}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#EAE6DE] text-[#17283E] text-[11px] font-medium">
                    {evt.actionType.replace(/_/g, ' ')}
                  </span>
                  {evt.previousStatus && evt.nextStatus && (
                    <span className="font-mono text-[11.5px] text-[#697586]">
                      {evt.previousStatus} → {evt.nextStatus}
                    </span>
                  )}
                  {!evt.previousStatus && evt.nextStatus && (
                    <span className="font-mono text-[11.5px] text-[#697586]">
                      → {evt.nextStatus}
                    </span>
                  )}
                  {evt.isSimulated && (
                    <span className="px-1.5 py-0.5 rounded bg-[#F6F1E7] text-[#8E6933] border border-[#B38B52]/30 text-[10.5px] font-mono uppercase">
                      Simulated
                    </span>
                  )}
                </div>
                <p className="text-[13.5px] text-[#17283E]">{evt.summary}</p>
                <p className="text-[12px] text-[#697586]">
                  Actor: <strong className="font-medium text-[#17283E]">{evt.actorName}</strong> (
                  {evt.actorType}) ·{' '}
                  <span className="font-mono">{formatShortTimestamp(evt.timestamp)}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenGrievance(evt.grievanceId)}
                className="inline-flex items-center gap-1 px-3 min-h-[38px] rounded-xl border border-[#E8E4DC] hover:border-[#B38B52] text-[12.5px] font-semibold text-[#17283E] shrink-0"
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
