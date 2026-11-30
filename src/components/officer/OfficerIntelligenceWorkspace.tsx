import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import {
  CommunicationVisibility,
  ConsolidatedIntelligenceReport,
  GrievancePriority,
  GrievanceRecord,
  GrievanceWorkflowStatus,
  IntelligenceModuleKey,
  IntelligenceReviewDecision,
  IntelligenceReviewRequest,
  IntelligenceReviewResult,
  OfficerWorkflowActionOption,
  WorkflowActionRequest,
  WorkflowActionResult,
} from '../../types/cipher-intelligence';
import { cipherDataService } from '../../services/cipherDataService';
import {
  formatInr,
  formatShortTimestamp,
  OriginBadge,
  PriorityBadge,
  SlaBadge,
  StatusBadge,
} from './OfficerBadges';
import { ProvenanceBadge, ReviewStateBadge } from './ProvenanceBadge';

type CentreModuleId =
  | 'intake'
  | 'classification'
  | 'duplicate'
  | 'grouping'
  | 'memory'
  | 'policy'
  | 'evidence'
  | 'consolidated';

interface OfficerIntelligenceWorkspaceProps {
  record: GrievanceRecord;
  report: ConsolidatedIntelligenceReport | null;
  allGrievances: GrievanceRecord[];
  availableActions: OfficerWorkflowActionOption[];
  demoOfficers: readonly string[];
  demoDesks: readonly string[];
  onBackToQueue: () => void;
  onSelectGrievance: (grievanceId: string) => void;
  onExecuteWorkflowAction: (
    grievanceId: string,
    req: WorkflowActionRequest
  ) => WorkflowActionResult;
  onSubmitReview: (
    grievanceId: string,
    req: IntelligenceReviewRequest
  ) => IntelligenceReviewResult;
}

const CENTRE_MODULES: { id: CentreModuleId; label: string }[] = [
  { id: 'intake', label: 'Intake' },
  { id: 'classification', label: 'Classification' },
  { id: 'duplicate', label: 'Duplicates' },
  { id: 'grouping', label: 'Grouping' },
  { id: 'memory', label: 'Case Memory' },
  { id: 'policy', label: 'Policy' },
  { id: 'evidence', label: 'Evidence' },
  { id: 'consolidated', label: 'Report' },
];

const CATEGORY_CHOICES = [
  'Online Financial Fraud',
  'Identity Theft & Impersonation',
  'Cybersecurity & Account Attacks',
  'Online Harassment & Social Media Crime',
  'Other Cybercrime (Human Review)',
  'General Grievances / Physical Property Theft',
];

export const OfficerIntelligenceWorkspace: React.FC<OfficerIntelligenceWorkspaceProps> = ({
  record,
  report,
  allGrievances,
  availableActions,
  demoOfficers,
  demoDesks,
  onBackToQueue,
  onSelectGrievance,
  onExecuteWorkflowAction,
  onSubmitReview,
}) => {
  const [activeModule, setActiveModule] = useState<CentreModuleId>('intake');
  const [selectedOfficer, setSelectedOfficer] = useState<string>(record.assignedOfficer || '');
  const [selectedDesk, setSelectedDesk] = useState<string>(record.assignedDesk);
  const [selectedPriority, setSelectedPriority] = useState<GrievancePriority>(record.priority);
  const [confirmedCategory, setConfirmedCategory] = useState<string>(
    record.humanConfirmedCategory || record.categorySuggestion.categoryLabel
  );
  const [confirmCatMode, setConfirmCatMode] = useState<'none' | 'confirm' | 'correct'>('none');
  const [selectedTargetStatus, setSelectedTargetStatus] = useState<string>('NO_STATUS_CHANGE');
  const [visibility, setVisibility] = useState<CommunicationVisibility>('OFFICER_ONLY');
  const [auditNote, setAuditNote] = useState('');
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [dupFeedbackMsg, setDupFeedbackMsg] = useState('');

  const handleRightPanelSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActionError('');
    setActionSuccess('');

    if (!auditNote.trim()) {
      setActionError('A non-empty officer audit note is required.');
      return;
    }

    const isStatusChange = selectedTargetStatus !== 'NO_STATUS_CHANGE';
    const chosenOption = availableActions.find((a) => a.targetStatus === selectedTargetStatus);

    const req: WorkflowActionRequest = {
      actionType:
        chosenOption?.actionType ||
        (visibility === 'CITIZEN_VISIBLE'
          ? 'REQUEST_CLARIFICATION'
          : selectedOfficer !== (record.assignedOfficer || '')
          ? 'REASSIGN_OFFICER'
          : selectedDesk !== record.assignedDesk
          ? 'ASSIGN_DESK'
          : 'RECORD_HUMAN_REVIEW'),
      actorRole: 'OFFICER',
      actorName: 'Insp. R. Deshmukh (Demo Officer)',
      targetStatus: isStatusChange ? (selectedTargetStatus as GrievanceWorkflowStatus) : undefined,
      assignedOfficer: selectedOfficer || undefined,
      assignedDesk: selectedDesk,
      priority: selectedPriority,
      confirmedCategory: confirmCatMode !== 'none' ? confirmedCategory : undefined,
      visibility,
      note: auditNote.trim(),
    };

    const res = onExecuteWorkflowAction(record.grievanceId, req);
    if (!res.ok) {
      setActionError(res.reason || 'Workflow action rejected.');
      return;
    }

    setAuditNote('');
    setSelectedTargetStatus('NO_STATUS_CHANGE');
    setConfirmCatMode('none');
    setActionSuccess(`Recorded (${res.record?.workflowStatus.replace(/_/g, ' ')}).`);
  };

  const handleQuickSpecialistReview = () => {
    setActionError('');
    setActionSuccess('');
    const note = auditNote.trim() || 'Marked for specialist human review.';
    const targetHumanReview = availableActions.find((a) => a.targetStatus === 'HUMAN_REVIEW');
    const res = onExecuteWorkflowAction(record.grievanceId, {
      actionType: 'RECORD_HUMAN_REVIEW',
      actorRole: 'OFFICER',
      actorName: 'Insp. R. Deshmukh (Demo Officer)',
      targetStatus: targetHumanReview ? 'HUMAN_REVIEW' : undefined,
      visibility: 'OFFICER_ONLY',
      note,
    });
    if (!res.ok) {
      setActionError(res.reason || 'Unable to mark for specialist review.');
      return;
    }
    setAuditNote('');
    setActionSuccess('Marked for specialist review.');
  };

  const handleInlineFindingFeedback = (
    moduleKey: IntelligenceModuleKey,
    decision: IntelligenceReviewDecision,
    note: string
  ) => {
    const res = onSubmitReview(record.grievanceId, {
      moduleKey,
      decision,
      officerName: 'Insp. R. Deshmukh (Demo Officer)',
      note,
    });
    setDupFeedbackMsg(
      res.ok
        ? `Recorded ${decision.replace(/_/g, ' ')}.`
        : res.reason || 'Unable to record feedback.'
    );
  };

  const renderUnavailable = (title: string) => (
    <div className="rounded-lg border border-[#E8E4DC] bg-[#F8F7F3] p-5 space-y-1.5">
      <h3 className="font-brand text-[15px] font-bold text-[#17283E]">{title}</h3>
      <p className="text-[13px] text-[#697586] leading-relaxed">
        Simulated intelligence unavailable for{' '}
        <span className="font-mono text-[#17283E]">{record.grievanceId}</span>. Live ML inference and external integrations are not connected.
      </p>
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBackToQueue}
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#697586] hover:text-[#17283E]"
          >
            <ArrowLeft className="w-4 h-4" /> Grievances
          </button>
          <span className="text-[#E8E4DC]">/</span>
          <select
            aria-label="Switch active grievance"
            value={record.grievanceId}
            onChange={(e) => onSelectGrievance(e.target.value)}
            className="min-h-[36px] px-2.5 rounded-lg border border-[#E8E4DC] bg-white font-mono text-[12.5px] font-semibold text-[#17283E]"
          >
            {allGrievances.map((g) => (
              <option key={g.grievanceId} value={g.grievanceId}>
                {g.grievanceId}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <OriginBadge isSynthetic={record.isSynthetic} />
          <StatusBadge status={record.workflowStatus} />
          <PriorityBadge priority={record.priority} />
          <SlaBadge slaState={record.slaState} />
        </div>
      </div>

      {/* 3-Column Coordinated Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-[270px_minmax(0,1fr)_305px] gap-5 items-start">
        {/* LEFT: Case Context, Narrative, Signals & Evidence */}
        <aside className="space-y-4">
          <div className="rounded-xl border border-[#E8E4DC] bg-white p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-brand text-[14px] font-bold text-[#17283E]">Citizen Narrative</h2>
              <ProvenanceBadge kind="CITIZEN_PROVIDED" />
            </div>

            <p className="text-[13px] text-[#17283E] leading-relaxed devanagari-safe bg-[#F8F7F3] rounded-lg p-3 border border-[#E8E4DC]">
              {record.citizenNarrative}
            </p>

            <div className="text-[12px] text-[#697586] space-y-1">
              <p>
                <strong className="text-[#17283E]">Location:</strong> {record.confirmedFields.location || 'Not provided'}
              </p>
              <p>
                <strong className="text-[#17283E]">Time:</strong> {record.confirmedFields.date || '—'} · {record.confirmedFields.time || '—'}
              </p>
              {record.financialDetails && (
                <p>
                  <strong className="text-[#17283E]">Reported Loss:</strong>{' '}
                  {formatInr(record.financialDetails.reportedLossInr)} ·{' '}
                  <span className="text-[#287B69]">
                    Recovery: {formatInr(record.financialDetails.verifiedRecoveryInr)}
                  </span>
                </p>
              )}
            </div>

            <details className="pt-2 border-t border-[#E8E4DC] text-[12px]">
              <summary className="cursor-pointer font-medium text-[#697586] hover:text-[#17283E]">
                Submission metadata & provenance
              </summary>
              <div className="mt-2 space-y-1 text-[#697586]">
                <p>Submitted: <span className="font-mono">{formatShortTimestamp(record.submittedAt)}</span></p>
                <p>Channel: {record.intakeChannel} · Lang: {record.language.toUpperCase()}</p>
                <p>Jurisdiction: {record.jurisdiction}</p>
              </div>
            </details>
          </div>

          <div className="rounded-xl border border-[#E8E4DC] bg-white p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-brand text-[14px] font-bold text-[#17283E]">
                Extracted Signals & Evidence
              </h2>
              <span className="font-mono text-[11px] text-[#697586]">
                {record.evidenceRefs.length} file(s)
              </span>
            </div>

            {report ? (
              <div className="space-y-1.5">
                {report.intake.extractedEntities.map((ent) => (
                  <div
                    key={`${ent.label}-${ent.value}`}
                    className="flex items-center justify-between gap-2 text-[12px] py-1 border-b border-[#E8E4DC]/60 last:border-0"
                  >
                    <span className="text-[#697586]">{ent.label}</span>
                    <span className="font-mono font-medium text-[#17283E] truncate max-w-[145px]">
                      {ent.value}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[12px] text-[#697586]">AI extraction unavailable.</p>
            )}

            {record.evidenceRefs.length > 0 && (
              <ul className="pt-2 border-t border-[#E8E4DC] space-y-1.5">
                {record.evidenceRefs.map((ev) => (
                  <li key={ev.evidenceId} className="text-[12px] flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-[#17283E] shrink-0">
                      {ev.evidenceId}
                    </span>
                    <span className="text-[#697586] truncate">{ev.fileName}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>

        {/* CENTRE: 9 Intelligence Modules (A–H) */}
        <section className="rounded-xl border border-[#E8E4DC] bg-white overflow-hidden min-w-0">
          <div
            role="tablist"
            aria-label="Intelligence modules"
            className="flex overflow-x-auto border-b border-[#E8E4DC] bg-[#F8F7F3]/70 px-2 pt-2 gap-1"
          >
            {CENTRE_MODULES.map((m) => {
              const active = activeModule === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveModule(m.id)}
                  className={`px-3 py-2 text-[12.5px] font-semibold whitespace-nowrap border-b-2 transition-colors ${
                    active
                      ? 'border-[#17283E] text-[#17283E] bg-white rounded-t-lg'
                      : 'border-transparent text-[#697586] hover:text-[#17283E]'
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>

          <div className="p-5 sm:p-6 space-y-4">
            {/* A. Intake Intelligence */}
            {activeModule === 'intake' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-brand text-[17px] font-bold text-[#17283E]">
                    Intake Intelligence
                  </h2>
                  {report && <ReviewStateBadge state={report.intake.reviewState} />}
                </div>
                {report ? (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12.5px] text-[#697586]">
                        {report.intake.provenance} · {report.intake.confidenceOrUncertainty}
                      </span>
                      <ProvenanceBadge kind="AI_GENERATED" />
                    </div>
                    {report.intake.missingFields.length > 0 && (
                      <div className="rounded-lg border border-[#E8E4DC] bg-[#F8F7F3] p-4 space-y-1.5">
                        <p className="text-[12.5px] font-semibold text-[#17283E]">
                          Missing Information
                        </p>
                        <ul className="list-disc pl-5 text-[13px] text-[#697586] space-y-1">
                          {report.intake.missingFields.map((f) => (
                            <li key={f}>{f}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </>
                ) : (
                  renderUnavailable('Intake Intelligence')
                )}
              </div>
            )}

            {/* B. Crime Classification */}
            {activeModule === 'classification' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-brand text-[17px] font-bold text-[#17283E]">
                    Crime Classification
                  </h2>
                  <div className="flex gap-1.5">
                    <ProvenanceBadge kind="AI_GENERATED" />
                    {report && <ReviewStateBadge state={report.classification.reviewState} />}
                  </div>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px] rounded-lg border border-[#E8E4DC] p-4 bg-[#F8F7F3]/50">
                  <div>
                    <dt className="text-[11.5px] text-[#697586]">Predicted Category</dt>
                    <dd className="font-semibold text-[#17283E] mt-0.5">
                      {record.categorySuggestion.categoryLabel}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11.5px] text-[#697586]">Confidence</dt>
                    <dd className="font-mono text-[#17283E] mt-0.5">
                      {record.categorySuggestion.confidence !== null
                        ? `${Math.round(record.categorySuggestion.confidence * 100)}% (Uncalibrated)`
                        : 'N/A — Classifier Abstained'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11.5px] text-[#697586]">Scope & Routing</dt>
                    <dd className="text-[#17283E] mt-0.5">
                      {record.categorySuggestion.classifierAbstained
                        ? 'Abstained — Outside V1 cybercrime scope (General Grievances)'
                        : 'Within V1 cybercrime scope'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11.5px] text-[#697586]">Human-Confirmed Category</dt>
                    <dd className="font-semibold text-[#287B69] mt-0.5">
                      {record.humanConfirmedCategory || 'Pending officer confirmation'}
                    </dd>
                  </div>
                </dl>

                <p className="text-[13px] text-[#697586]">
                  <strong className="text-[#17283E]">Rationale:</strong> {record.categorySuggestion.rationale}
                </p>
              </div>
            )}

            {/* C. Duplicate Detection */}
            {activeModule === 'duplicate' &&
              (report ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-brand text-[17px] font-bold text-[#17283E]">
                      Duplicate Detection
                    </h2>
                    <div className="flex gap-1.5">
                      <ProvenanceBadge kind="AI_GENERATED" />
                      <ReviewStateBadge state={report.duplicateDetection.reviewState} />
                    </div>
                  </div>
                  {dupFeedbackMsg && (
                    <p className="text-[12px] text-[#287B69] bg-[#EDF6F4] px-3 py-2 rounded-lg">
                      {dupFeedbackMsg}
                    </p>
                  )}
                  {report.duplicateDetection.candidates.length === 0 ? (
                    <p className="text-[13px] text-[#697586]">No candidate duplicate grievances detected.</p>
                  ) : (
                    <div className="space-y-3">
                      {report.duplicateDetection.candidates.map((cand) => {
                        const target = cipherDataService.getGrievanceById(cand.candidateGrievanceId);
                        return (
                          <div key={cand.candidateGrievanceId} className="rounded-lg border border-[#E8E4DC] p-4 space-y-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-[13px] font-bold text-[#17283E]">
                                  {cand.candidateGrievanceId}
                                </span>
                                <span className="px-2 py-0.5 rounded bg-[#F6F1E7] text-[#7B5D2F] font-mono text-[11px] font-medium">
                                  Simulated · Uncalibrated: {Math.round(cand.similarityScore * 100)}% (Not Proof of Duplication)
                                </span>
                                <span className="text-[11px] text-[#9A6A16] font-medium">
                                  Auto-Merge Disabled
                                </span>
                              </div>
                              {target && (
                                <button
                                  type="button"
                                  onClick={() => onSelectGrievance(target.grievanceId)}
                                  className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#17283E] hover:underline"
                                >
                                  Inspect <ArrowUpRight className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                            <p className="text-[13px] text-[#697586]">{cand.basis}</p>
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  handleInlineFindingFeedback(
                                    'duplicateDetection',
                                    'ACCEPT_REVIEWED',
                                    `Reviewed candidate match ${cand.candidateGrievanceId} (no auto-merge).`
                                  )
                                }
                                className="px-2.5 min-h-[30px] rounded-lg border border-[#E8E4DC] hover:border-[#287B69] text-[11.5px] font-medium text-[#17283E]"
                              >
                                Mark Reviewed
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleInlineFindingFeedback(
                                    'duplicateDetection',
                                    'REJECT_FINDING',
                                    `Rejected candidate match ${cand.candidateGrievanceId} as distinct incident.`
                                  )
                                }
                                className="px-2.5 min-h-[30px] rounded-lg border border-[#E8E4DC] hover:border-[#B94B47] text-[11.5px] font-medium text-[#B94B47]"
                              >
                                Not a Duplicate
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                renderUnavailable('Duplicate Detection')
              ))}

            {/* D. Incident Grouping */}
            {activeModule === 'grouping' &&
              (report ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-brand text-[17px] font-bold text-[#17283E]">
                      Incident Grouping
                    </h2>
                    <div className="flex gap-1.5">
                      <ProvenanceBadge kind="AI_GENERATED" />
                      <ReviewStateBadge state={report.incidentGrouping.reviewState} />
                    </div>
                  </div>
                  <div className="rounded-lg border border-[#E8E4DC] bg-[#F8F7F3] p-4 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
                      <span className="font-mono font-semibold text-[#17283E]">
                        {report.incidentGrouping.candidateIncidentId || 'Standalone (No Cluster)'}
                      </span>
                      <span className="text-[#9A6A16] font-medium">
                        Candidate Relationship · Unconfirmed
                      </span>
                    </div>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3 py-1">
                      {report.incidentGrouping.memberGrievanceIds.map((gid, i) => (
                        <React.Fragment key={gid}>
                          <button
                            type="button"
                            onClick={() => onSelectGrievance(gid)}
                            className={`px-3.5 py-2 rounded-lg border text-left ${
                              gid === record.grievanceId
                                ? 'border-[#17283E] bg-[#17283E] text-white'
                                : 'border-[#E8E4DC] bg-white hover:border-[#B38B52] text-[#17283E]'
                            }`}
                          >
                            <span className="font-mono text-[12px] font-semibold">{gid}</span>
                          </button>
                          {i < report.incidentGrouping.memberGrievanceIds.length - 1 && (
                            <span className="font-mono text-[11px] text-[#697586]">┄ candidate link ┄</span>
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                    <p className="text-[12px] text-[#697586]">
                      {report.incidentGrouping.confidenceOrUncertainty}. Association does not infer guilt.
                    </p>
                  </div>
                </div>
              ) : (
                renderUnavailable('Incident Grouping')
              ))}

            {/* E. Case Memory */}
            {activeModule === 'memory' &&
              (report ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-brand text-[17px] font-bold text-[#17283E]">
                      Case Memory
                    </h2>
                    <ProvenanceBadge kind="HISTORICAL_CONTEXTUAL" />
                  </div>
                  <p className="text-[12.5px] text-[#697586] bg-[#F6F1E7]/70 px-3.5 py-2.5 rounded-lg">
                    {report.caseMemory.authorityDisclaimer}
                  </p>
                  {report.caseMemory.precedents.length === 0 ? (
                    <p className="text-[13px] text-[#697586]">
                      Insufficient local precedent cohort. {report.caseMemory.confidenceOrUncertainty}.
                    </p>
                  ) : (
                    report.caseMemory.precedents.map((p) => (
                      <div key={p.precedentId} className="rounded-lg border border-[#E8E4DC] p-4 space-y-1.5">
                        <div className="flex justify-between gap-2">
                          <span className="font-mono text-[12px] font-semibold text-[#17283E]">
                            {p.precedentId} · {p.sourceLabel}
                          </span>
                          <ProvenanceBadge kind="HISTORICAL_CONTEXTUAL" />
                        </div>
                        <p className="text-[13px] text-[#17283E]">{p.summary}</p>
                        <p className="text-[12px] text-[#697586]">
                          Action: {p.recordedAction} · Duration:{' '}
                          {p.observedDurationDays !== null ? `${p.observedDurationDays}d` : 'Not recorded'}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              ) : (
                renderUnavailable('Case Memory')
              ))}

            {/* F. Policy Assistant */}
            {activeModule === 'policy' &&
              (report ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-brand text-[17px] font-bold text-[#17283E]">
                      Policy Assistant (Advisory)
                    </h2>
                    <ProvenanceBadge kind="AI_GENERATED" />
                  </div>
                  <div className="divide-y divide-[#E8E4DC] border border-[#E8E4DC] rounded-lg">
                    {report.policyAssistant.applicableClauses.map((clause) => (
                      <div key={clause.clauseId} className="p-4 space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-[12px] font-semibold text-[#17283E]">
                            {clause.clauseId} · {clause.title}
                          </span>
                          <span className="text-[11px] text-[#7B5D2F] font-medium">
                            {clause.isPrototypeRule !== false ? 'Prototype Rule' : 'Source Clause'}
                          </span>
                        </div>
                        <p className="text-[13px] text-[#17283E]">{clause.summary}</p>
                        <p className="font-mono text-[11px] text-[#697586] break-words">
                          Source: {clause.sourceDocument || 'Internal Prototype Guidance'}
                          {clause.sourceLocation ? ` · ${clause.sourceLocation}` : ''}
                        </p>
                      </div>
                    ))}
                  </div>
                  <details className="text-[12px] text-[#697586]">
                    <summary className="cursor-pointer font-medium hover:text-[#17283E]">
                      Prohibited autonomous actions & limitations
                    </summary>
                    <p className="mt-1.5 font-mono text-[#B94B47]">
                      {report.policyAssistant.prohibitedAutonomousActions.join(' · ')}
                    </p>
                    <p className="mt-1">
                      Policy guidance does not authorize enforcement or legal conclusions.
                    </p>
                  </details>
                </div>
              ) : (
                renderUnavailable('Policy Assistant')
              ))}

            {/* G. Evidence Intelligence */}
            {activeModule === 'evidence' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-brand text-[17px] font-bold text-[#17283E]">
                    Evidence Intelligence
                  </h2>
                  {report && <ReviewStateBadge state={report.evidenceIntelligence.reviewState} />}
                </div>
                {record.evidenceRefs.length === 0 ? (
                  <p className="text-[13px] text-[#697586]">No evidence files attached.</p>
                ) : (
                  <div className="divide-y divide-[#E8E4DC] border border-[#E8E4DC] rounded-lg">
                    {record.evidenceRefs.map((ev) => {
                      const summary = report?.evidenceIntelligence.extractedSummaries.find(
                        (s) => s.evidenceId === ev.evidenceId
                      );
                      return (
                        <div key={ev.evidenceId} className="p-4 space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="px-1.5 py-0.5 rounded bg-[#17283E] text-white font-mono text-[11px] font-semibold">
                                {ev.evidenceId}
                              </span>
                              <span className="text-[13px] font-semibold text-[#17283E]">
                                {ev.fileName}
                              </span>
                              <span className="font-mono text-[11px] text-[#697586]">
                                {ev.mimeLabel} · {ev.sizeLabel}
                              </span>
                            </div>
                            <span className="font-mono text-[11px] text-[#697586]">
                              {ev.preservationStatus}
                            </span>
                          </div>
                          {summary && (
                            <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-[#697586] pt-1">
                              <span>{summary.summary}</span>
                              <ProvenanceBadge kind="AI_GENERATED" />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* H. Consolidated Report */}
            {activeModule === 'consolidated' &&
              (report ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8E4DC] pb-3">
                    <h2 className="font-brand text-[17px] font-bold text-[#17283E]">
                      Consolidated Intelligence Report
                    </h2>
                    <ProvenanceBadge kind="AI_GENERATED" />
                  </div>
                  <dl className="space-y-3 text-[13px]">
                    <div>
                      <dt className="text-[11.5px] font-semibold uppercase tracking-wider text-[#697586]">
                        Reported Facts (Citizen)
                      </dt>
                      <dd className="text-[#17283E] mt-0.5 devanagari-safe">{record.citizenNarrative}</dd>
                    </div>
                    <div>
                      <dt className="text-[11.5px] font-semibold uppercase tracking-wider text-[#697586]">
                        AI Interpretations (Simulated)
                      </dt>
                      <dd className="text-[#17283E] mt-0.5">
                        {report.classification.proposedCategoryLabel} ·{' '}
                        {report.duplicateDetection.candidates.length} duplicate candidate(s) ·{' '}
                        {report.caseMemory.precedents.length} precedent(s) ·{' '}
                        {report.policyAssistant.applicableClauses.length} policy clause(s)
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11.5px] font-semibold uppercase tracking-wider text-[#697586]">
                        Human-Confirmed Facts
                      </dt>
                      <dd className="text-[#287B69] font-medium mt-0.5">
                        {record.humanConfirmedCategory || 'Pending officer confirmation'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11.5px] font-semibold uppercase tracking-wider text-[#697586]">
                        Uncertainties & Limitations
                      </dt>
                      <dd className="text-[#697586] mt-0.5">{report.limitations.join(' ')}</dd>
                    </div>
                  </dl>
                </div>
              ) : (
                renderUnavailable('Consolidated Intelligence Report')
              ))}
          </div>
        </section>

        {/* RIGHT: I. Officer Review Panel */}
        <aside className="rounded-xl border border-[#E8E4DC] bg-white p-5 space-y-4 xl:sticky xl:top-20">
          <div className="border-b border-[#E8E4DC] pb-3">
            <h2 className="font-brand text-[15px] font-bold text-[#17283E]">Officer Review</h2>
            <p className="text-[11.5px] text-[#697586]">Insp. R. Deshmukh · Demo Officer</p>
          </div>

          <form onSubmit={handleRightPanelSubmit} className="space-y-3">
            <div className="space-y-1.5">
              <p className="text-[12px] font-medium text-[#697586]">Category Review</p>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmCatMode('confirm');
                    setConfirmedCategory(record.categorySuggestion.categoryLabel);
                  }}
                  className={`flex-1 min-h-[32px] rounded-lg text-[11.5px] font-semibold border ${
                    confirmCatMode === 'confirm'
                      ? 'bg-[#287B69] text-white border-[#287B69]'
                      : 'bg-white text-[#17283E] border-[#E8E4DC]'
                  }`}
                >
                  Confirm AI
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmCatMode('correct')}
                  className={`flex-1 min-h-[32px] rounded-lg text-[11.5px] font-semibold border ${
                    confirmCatMode === 'correct'
                      ? 'bg-[#17283E] text-white border-[#17283E]'
                      : 'bg-white text-[#17283E] border-[#E8E4DC]'
                  }`}
                >
                  Correct
                </button>
              </div>
              {confirmCatMode !== 'none' && (
                <select
                  aria-label="Confirmed category"
                  value={confirmedCategory}
                  onChange={(e) => setConfirmedCategory(e.target.value)}
                  className="w-full min-h-[36px] px-2.5 rounded-lg border border-[#E8E4DC] bg-white text-[12px] text-[#17283E]"
                >
                  {CATEGORY_CHOICES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                  {!CATEGORY_CHOICES.includes(confirmedCategory) && (
                    <option value={confirmedCategory}>{confirmedCategory}</option>
                  )}
                </select>
              )}
            </div>

            <div>
              <label htmlFor="rw-desk" className="block text-[12px] font-medium text-[#697586] mb-1">
                Department
              </label>
              <select
                id="rw-desk"
                value={selectedDesk}
                onChange={(e) => setSelectedDesk(e.target.value)}
                className="w-full min-h-[36px] px-2.5 rounded-lg border border-[#E8E4DC] bg-white text-[12.5px] text-[#17283E]"
              >
                {demoDesks.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
                {!demoDesks.includes(selectedDesk) && (
                  <option value={selectedDesk}>{selectedDesk}</option>
                )}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="rw-officer" className="block text-[12px] font-medium text-[#697586] mb-1">
                  Officer
                </label>
                <select
                  id="rw-officer"
                  value={selectedOfficer}
                  onChange={(e) => setSelectedOfficer(e.target.value)}
                  className="w-full min-h-[36px] px-2 rounded-lg border border-[#E8E4DC] bg-white text-[12px] text-[#17283E]"
                >
                  <option value="">Unassigned</option>
                  {demoOfficers.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="rw-priority" className="block text-[12px] font-medium text-[#697586] mb-1">
                  Priority
                </label>
                <select
                  id="rw-priority"
                  value={selectedPriority}
                  onChange={(e) => setSelectedPriority(e.target.value as GrievancePriority)}
                  className="w-full min-h-[36px] px-2 rounded-lg border border-[#E8E4DC] bg-white text-[12px] text-[#17283E]"
                >
                  <option value="HIGH">High</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="LOW">Low</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="rw-status" className="block text-[12px] font-medium text-[#697586] mb-1">
                Workflow Status
              </label>
              <select
                id="rw-status"
                value={selectedTargetStatus}
                onChange={(e) => setSelectedTargetStatus(e.target.value)}
                className="w-full min-h-[36px] px-2.5 rounded-lg border border-[#E8E4DC] bg-white text-[12.5px] text-[#17283E]"
              >
                <option value="NO_STATUS_CHANGE">
                  Keep {record.workflowStatus.replace(/_/g, ' ')}
                </option>
                {availableActions.map((a) => (
                  <option key={a.id} value={a.targetStatus}>
                    {a.label} (→ {a.targetStatus.replace(/_/g, ' ')})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="rw-visibility" className="block text-[12px] font-medium text-[#697586] mb-1">
                Visibility
              </label>
              <select
                id="rw-visibility"
                value={visibility}
                onChange={(e) => setVisibility(e.target.value as CommunicationVisibility)}
                className="w-full min-h-[36px] px-2.5 rounded-lg border border-[#E8E4DC] bg-white text-[12.5px] text-[#17283E]"
              >
                <option value="OFFICER_ONLY">Officer-Only Audit Note</option>
                <option value="CITIZEN_VISIBLE">Citizen-Visible Update</option>
              </select>
            </div>

            <div>
              <label htmlFor="rw-note" className="block text-[12px] font-medium text-[#697586] mb-1">
                Officer Note <span className="text-[#B94B47]">*</span>
              </label>
              <textarea
                id="rw-note"
                rows={3}
                value={auditNote}
                onChange={(e) => {
                  setAuditNote(e.target.value);
                  if (actionError) setActionError('');
                }}
                placeholder="Verification rationale or clarification request..."
                className="w-full p-2.5 rounded-lg border border-[#E8E4DC] bg-[#F8F7F3]/40 text-[12.5px] text-[#17283E]"
              />
            </div>

            {actionError && (
              <div role="alert" className="rounded-lg bg-[#FCF3F2] p-2.5 flex items-start gap-2 text-[12px] text-[#B94B47]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{actionError}</span>
              </div>
            )}

            {actionSuccess && (
              <div role="status" className="rounded-lg bg-[#EDF6F4] p-2.5 flex items-start gap-2 text-[12px] text-[#287B69]">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{actionSuccess}</span>
              </div>
            )}

            <div className="space-y-2">
              <button
                type="submit"
                className="w-full min-h-[38px] px-3 rounded-lg bg-[#17283E] hover:bg-[#293D53] text-white text-[13px] font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4" /> Record Action Taken
              </button>
              <button
                type="button"
                onClick={handleQuickSpecialistReview}
                className="w-full min-h-[34px] px-3 rounded-lg border border-[#E8E4DC] hover:border-[#B38B52] text-[12px] font-medium text-[#17283E]"
              >
                Mark for Specialist Review
              </button>
            </div>
          </form>

          {/* Compact Timeline */}
          <div className="border-t border-[#E8E4DC] pt-3 space-y-2">
            <p className="text-[12px] font-semibold text-[#17283E]">
              Timeline ({record.workflowEvents.length})
            </p>
            <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1">
              {[...record.workflowEvents].reverse().map((evt) => (
                <div key={evt.eventId} className="text-[11.5px] border-l-2 border-[#E8E4DC] pl-2.5 space-y-0.5">
                  <div className="flex items-center justify-between gap-1 font-mono text-[10.5px] text-[#697586]">
                    <span className="font-semibold text-[#17283E]">{evt.nextStatus || evt.actionType}</span>
                    <span>{evt.visibility === 'CITIZEN_VISIBLE' ? 'Citizen' : 'Internal'}</span>
                  </div>
                  <p className="text-[#17283E]">{evt.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
