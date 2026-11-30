import React from 'react';
import {
  GrievancePriority,
  GrievanceWorkflowStatus,
  SlaState,
} from '../../types/cipher-intelligence';

const STATUS_META: Record<GrievanceWorkflowStatus, { dot: string; text: string; bg: string }> = {
  DRAFT: { dot: 'bg-[#697586]', text: 'text-[#697586]', bg: 'bg-[#EAE6DE]/70' },
  SUBMITTED: { dot: 'bg-[#B38B52]', text: 'text-[#7B5D2F]', bg: 'bg-[#F6F1E7]' },
  TRIAGED: { dot: 'bg-[#287B69]', text: 'text-[#287B69]', bg: 'bg-[#EDF6F4]' },
  HUMAN_REVIEW: { dot: 'bg-[#C58A25]', text: 'text-[#9A6A16]', bg: 'bg-[#FBF5EA]' },
  ASSIGNED: { dot: 'bg-[#17283E]', text: 'text-[#17283E]', bg: 'bg-[#EAE6DE]/60' },
  IN_PROGRESS: { dot: 'bg-[#293D53]', text: 'text-[#17283E]', bg: 'bg-[#EFF3F8]' },
  RESOLUTION_PROPOSED: { dot: 'bg-[#B38B52]', text: 'text-[#17283E]', bg: 'bg-[#F6F1E7]' },
  VERIFIED: { dot: 'bg-[#287B69]', text: 'text-[#287B69]', bg: 'bg-[#EDF6F4]' },
  CLOSED: { dot: 'bg-[#697586]', text: 'text-[#17283E]', bg: 'bg-[#EAE6DE]' },
  REOPENED: { dot: 'bg-[#B94B47]', text: 'text-[#B94B47]', bg: 'bg-[#FCF3F2]' },
};

const PRIORITY_META: Record<GrievancePriority, string> = {
  HIGH: 'text-[#B94B47]',
  MEDIUM: 'text-[#9A6A16]',
  LOW: 'text-[#697586]',
};

const SLA_META: Record<SlaState, { label: string; className: string }> = {
  ON_TRACK: { label: 'On Track', className: 'text-[#287B69]' },
  AT_RISK: { label: 'At Risk', className: 'text-[#9A6A16]' },
  BREACHED: { label: 'Breached', className: 'text-[#B94B47]' },
};

export const StatusBadge: React.FC<{ status: GrievanceWorkflowStatus }> = ({ status }) => {
  const m = STATUS_META[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium ${m.bg} ${m.text}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${m.dot}`} />
      {status.replace(/_/g, ' ')}
    </span>
  );
};

export const PriorityBadge: React.FC<{ priority: GrievancePriority }> = ({ priority }) => (
  <span className={`inline-flex items-center text-[11.5px] font-semibold ${PRIORITY_META[priority]}`}>
    {priority === 'HIGH' ? 'High' : priority === 'MEDIUM' ? 'Medium' : 'Low'}
  </span>
);

export const OriginBadge: React.FC<{ isSynthetic: boolean }> = ({ isSynthetic }) => (
  <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-[#EAE6DE]/70 text-[#697586] text-[10.5px] font-medium">
    {isSynthetic ? 'Synthetic' : 'Citizen'}
  </span>
);

export const HumanReviewBadge: React.FC<{ required: boolean; outOfScope?: boolean }> = ({
  required,
  outOfScope,
}) => {
  if (!required && !outOfScope) return null;
  return (
    <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-[#FBF5EA] text-[#9A6A16] text-[10.5px] font-medium">
      {outOfScope ? 'Out-of-Scope · Human Review' : 'Review Required'}
    </span>
  );
};

export const SlaBadge: React.FC<{ slaState?: SlaState }> = ({ slaState = 'ON_TRACK' }) => {
  const meta = SLA_META[slaState];
  return <span className={`text-[11.5px] font-medium ${meta.className}`}>{meta.label}</span>;
};

export function formatInr(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) return 'Not Verified';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatShortTimestamp(iso: string): string {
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
}
