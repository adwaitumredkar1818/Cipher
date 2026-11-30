import React from 'react';
import {
  IntelligenceReviewState,
  ProvenanceKind,
} from '../../types/cipher-intelligence';

const PROVENANCE_META: Record<
  ProvenanceKind,
  { label: string; className: string }
> = {
  CITIZEN_PROVIDED: {
    label: 'Citizen-Provided',
    className: 'bg-[#EDF6F4] text-[#287B69]',
  },
  AI_GENERATED: {
    label: 'AI-Generated (Simulated)',
    className: 'bg-[#F6F1E7] text-[#7B5D2F]',
  },
  HISTORICAL_CONTEXTUAL: {
    label: 'Historical / Contextual',
    className: 'bg-[#EAE6DE] text-[#17283E]',
  },
  OFFICER_CONFIRMED: {
    label: 'Officer-Reviewed',
    className: 'bg-[#EFF3F8] text-[#17283E]',
  },
  VERIFIED_FACT: {
    label: 'Verified Fact',
    className: 'bg-[#EDF6F4] text-[#287B69] font-semibold',
  },
};

const REVIEW_STATE_META: Record<
  IntelligenceReviewState,
  { label: string; className: string }
> = {
  PENDING_REVIEW: {
    label: 'Pending Review',
    className: 'bg-[#FBF5EA] text-[#9A6A16]',
  },
  CONFIRMED_BY_OFFICER: {
    label: 'Officer-Reviewed (AI Unverified)',
    className: 'bg-[#EFF3F8] text-[#17283E]',
  },
  CORRECTED_BY_OFFICER: {
    label: 'Corrected by Officer',
    className: 'bg-[#EFF3F8] text-[#293D53]',
  },
  REJECTED_SUGGESTION: {
    label: 'Rejected by Officer',
    className: 'bg-[#FCF3F2] text-[#B94B47]',
  },
  DEFERRED_BY_OFFICER: {
    label: 'Deferred',
    className: 'bg-[#EAE6DE] text-[#697586]',
  },
  ABSTAINED: {
    label: 'Classifier Abstained',
    className: 'bg-[#FBF5EA] text-[#9A6A16]',
  },
};

export const ProvenanceBadge: React.FC<{ kind: ProvenanceKind }> = ({ kind }) => {
  const meta = PROVENANCE_META[kind];
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium ${meta.className}`}
    >
      {meta.label}
    </span>
  );
};

export const ReviewStateBadge: React.FC<{ state: IntelligenceReviewState }> = ({
  state,
}) => {
  const meta = REVIEW_STATE_META[state];
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium ${meta.className}`}
    >
      {meta.label}
    </span>
  );
};
