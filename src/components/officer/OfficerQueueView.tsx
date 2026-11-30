import React, { useState } from 'react';
import { Filter, RotateCcw, Search } from 'lucide-react';
import {
  GrievancePriority,
  GrievanceRecord,
  GrievanceSearchFilter,
  GrievanceWorkflowStatus,
} from '../../types/cipher-intelligence';
import {
  formatShortTimestamp,
  PriorityBadge,
  StatusBadge,
} from './OfficerBadges';

interface OfficerQueueViewProps {
  title: string;
  subtitle: string;
  grievances: GrievanceRecord[];
  allCategories: string[];
  allDepartments: string[];
  filter: GrievanceSearchFilter;
  onChangeFilter: (next: GrievanceSearchFilter) => void;
  onResetFilters: () => void;
  onSelectGrievance: (grievanceId: string) => void;
}

const STATUS_OPTIONS: GrievanceWorkflowStatus[] = [
  'SUBMITTED',
  'TRIAGED',
  'HUMAN_REVIEW',
  'ASSIGNED',
  'IN_PROGRESS',
  'RESOLUTION_PROPOSED',
  'VERIFIED',
  'REOPENED',
];

const PAGE_SIZE = 10;

export const OfficerQueueView: React.FC<OfficerQueueViewProps> = ({
  title,
  subtitle,
  grievances,
  allCategories,
  allDepartments,
  filter,
  onChangeFilter,
  onResetFilters,
  onSelectGrievance,
}) => {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(grievances.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedGrievances = grievances.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="font-brand text-[22px] sm:text-[24px] font-bold text-[#17283E]">
            {title}
          </h1>
          <p className="text-[13px] text-[#697586] mt-0.5">{subtitle}</p>
        </div>
        <span className="font-mono text-[12px] text-[#697586]">
          {grievances.length} record{grievances.length === 1 ? '' : 's'}
        </span>
      </div>

      {/* Compact Search & Filter Bar */}
      <div className="rounded-xl border border-[#E8E4DC] bg-white p-3.5 space-y-2.5">
        <div className="flex flex-col lg:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#697586] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={filter.query || ''}
              onChange={(e) => {
                setPage(1);
                onChangeFilter({ ...filter, query: e.target.value });
              }}
              placeholder="Search by Grievance ID, narrative, category, or officer..."
              aria-label="Search grievances"
              className="w-full min-h-[38px] pl-9 pr-3 rounded-lg border border-[#E8E4DC] bg-[#F8F7F3]/50 text-[13px] text-[#17283E] placeholder:text-[#697586]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by status"
              value={filter.status || 'ALL'}
              onChange={(e) => {
                setPage(1);
                onChangeFilter({
                  ...filter,
                  status: e.target.value as GrievanceWorkflowStatus | 'ALL',
                });
              }}
              className="min-h-[38px] px-2.5 rounded-lg border border-[#E8E4DC] bg-white text-[12.5px] text-[#17283E]"
            >
              <option value="ALL">Status: All</option>
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st.replace(/_/g, ' ')}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by category"
              value={filter.category || 'ALL'}
              onChange={(e) => {
                setPage(1);
                onChangeFilter({ ...filter, category: e.target.value });
              }}
              className="min-h-[38px] px-2.5 rounded-lg border border-[#E8E4DC] bg-white text-[12.5px] text-[#17283E] max-w-[180px]"
            >
              <option value="ALL">Category: All</option>
              {allCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by priority"
              value={filter.priority || 'ALL'}
              onChange={(e) => {
                setPage(1);
                onChangeFilter({
                  ...filter,
                  priority: e.target.value as GrievancePriority | 'ALL',
                });
              }}
              className="min-h-[38px] px-2.5 rounded-lg border border-[#E8E4DC] bg-white text-[12.5px] text-[#17283E]"
            >
              <option value="ALL">Priority: All</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>

            <select
              aria-label="Filter by department"
              value={filter.department || 'ALL'}
              onChange={(e) => {
                setPage(1);
                onChangeFilter({ ...filter, department: e.target.value });
              }}
              className="min-h-[38px] px-2.5 rounded-lg border border-[#E8E4DC] bg-white text-[12.5px] text-[#17283E] max-w-[180px]"
            >
              <option value="ALL">Department: All</option>
              {allDepartments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by date"
              value={filter.dateRange || 'ALL'}
              onChange={(e) => {
                setPage(1);
                onChangeFilter({
                  ...filter,
                  dateRange: e.target.value as GrievanceSearchFilter['dateRange'],
                });
              }}
              className="min-h-[38px] px-2.5 rounded-lg border border-[#E8E4DC] bg-white text-[12.5px] text-[#17283E]"
            >
              <option value="ALL">Date: All</option>
              <option value="TODAY">Last 24h</option>
              <option value="LAST_7_DAYS">Last 7d</option>
            </select>

            <select
              aria-label="Sort grievances"
              value={filter.sortBy || 'newest'}
              onChange={(e) =>
                onChangeFilter({
                  ...filter,
                  sortBy: e.target.value as GrievanceSearchFilter['sortBy'],
                })
              }
              className="min-h-[38px] px-2.5 rounded-lg border border-[#E8E4DC] bg-white text-[12.5px] text-[#17283E]"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="priority">Priority</option>
              <option value="last_updated">Updated</option>
            </select>

            <button
              type="button"
              onClick={() => {
                setPage(1);
                onResetFilters();
              }}
              className="inline-flex items-center gap-1 px-2.5 min-h-[38px] rounded-lg border border-[#E8E4DC] hover:bg-[#F8F7F3] text-[12.5px] text-[#697586] hover:text-[#17283E]"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>
        </div>
      </div>

      {/* Clean 7-Column Operational Table */}
      {pagedGrievances.length === 0 ? (
        <div className="rounded-xl border border-[#E8E4DC] bg-white p-10 text-center space-y-2">
          <Filter className="w-6 h-6 text-[#697586] mx-auto" />
          <p className="font-brand text-[15px] font-bold text-[#17283E]">No matching grievances</p>
          <button
            type="button"
            onClick={() => {
              setPage(1);
              onResetFilters();
            }}
            className="mt-2 inline-flex items-center px-3.5 min-h-[36px] rounded-lg bg-[#17283E] text-white text-[12.5px] font-semibold"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="rounded-xl border border-[#E8E4DC] bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[820px]">
              <thead>
                <tr className="border-b border-[#E8E4DC] bg-[#F8F7F3] text-[11px] font-semibold uppercase tracking-wider text-[#697586]">
                  <th className="py-3 px-4">Grievance ID</th>
                  <th className="py-3 px-4">Complaint Summary</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Assigned Officer</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Submitted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E4DC] text-[13px]">
                {pagedGrievances.map((g) => {
                  const isHumanConfirmed = Boolean(g.humanConfirmedCategory);
                  const catLabel = g.humanConfirmedCategory || g.categorySuggestion.categoryLabel;
                  return (
                    <tr
                      key={g.grievanceId}
                      onClick={() => onSelectGrievance(g.grievanceId)}
                      className="hover:bg-[#F8F7F3]/75 cursor-pointer transition-colors"
                    >
                      <td className="py-3.5 px-4 align-top font-mono text-[12.5px] font-semibold text-[#17283E] whitespace-nowrap">
                        {g.grievanceId}
                      </td>
                      <td className="py-3.5 px-4 align-top max-w-[260px]">
                        <p className="text-[#17283E] line-clamp-2 devanagari-safe">
                          {g.proposedFields.description || g.citizenNarrative}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 align-top max-w-[210px]">
                        <p className="font-medium text-[#17283E]">{catLabel}</p>
                        <p className="text-[11px] text-[#697586] mt-0.5">
                          {isHumanConfirmed
                            ? 'Officer-confirmed'
                            : g.categorySuggestion.classifierAbstained
                            ? 'Abstained · Human review'
                            : 'AI-predicted'}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <PriorityBadge priority={g.priority} />
                      </td>
                      <td className="py-3.5 px-4 align-top text-[12.5px] text-[#17283E]">
                        {g.assignedOfficer || <span className="text-[#697586]">Unassigned</span>}
                      </td>
                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <StatusBadge status={g.workflowStatus} />
                      </td>
                      <td className="py-3.5 px-4 align-top text-right font-mono text-[11.5px] text-[#697586] whitespace-nowrap">
                        {formatShortTimestamp(g.submittedAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="border-t border-[#E8E4DC] px-4 py-3 flex items-center justify-between text-[12px] text-[#697586]">
              <span>
                Page {safePage} of {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 min-h-[32px] rounded-lg border border-[#E8E4DC] disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 min-h-[32px] rounded-lg border border-[#E8E4DC] disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
