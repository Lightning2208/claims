import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { mockCases } from '../data/mockData';
import { CaseStatus } from '../types';
import { DecisionBadge, StatusBadge, PriorityBadge } from '../components/DecisionBadge';

type FilterStatus = 'all' | CaseStatus;

export default function CaseList() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkRunning, setBulkRunning] = useState(false);
  const [bulkDone, setBulkDone] = useState<Set<string>>(new Set());

  const filtered = mockCases.filter((c) => {
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      c.caseNumber.toLowerCase().includes(q) ||
      c.patientName.toLowerCase().includes(q) ||
      c.denialReason.toLowerCase().includes(q) ||
      c.insurancePlan.toLowerCase().includes(q) ||
      c.memberId.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filtered.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map((c) => c.id)));
    }
  };

  const openCasesForBulk = filtered.filter(
    (c) => selectedIds.has(c.id) && c.status === 'open'
  );

  const runBulkAnalysis = async () => {
    if (openCasesForBulk.length === 0) return;
    setBulkRunning(true);
    // Simulate async analysis
    for (const c of openCasesForBulk) {
      await new Promise((r) => setTimeout(r, 800));
      setBulkDone((prev) => new Set([...prev, c.id]));
    }
    setBulkRunning(false);
    setTimeout(() => navigate('/cases'), 600);
  };

  const counts = {
    all: mockCases.length,
    open: mockCases.filter((c) => c.status === 'open').length,
    processing: mockCases.filter((c) => c.status === 'processing').length,
    analyzed: mockCases.filter((c) => c.status === 'analyzed').length,
  };

  const tabs: { key: FilterStatus; label: string; count: number }[] = [
    { key: 'all', label: 'All Cases', count: counts.all },
    { key: 'open', label: 'Open', count: counts.open },
    { key: 'processing', label: 'Processing', count: counts.processing },
    { key: 'analyzed', label: 'Analyzed', count: counts.analyzed },
  ];

  return (
    <div className="px-8 py-8 max-w-7xl mx-auto w-full">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Case List</h1>
          <p className="mt-1 text-sm text-slate-500">
            {filtered.length} case{filtered.length !== 1 ? 's' : ''} found
          </p>
        </div>

        {selectedIds.size > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-500">
              {selectedIds.size} selected
              {openCasesForBulk.length > 0 && (
                <span className="text-slate-400"> · {openCasesForBulk.length} eligible for analysis</span>
              )}
            </span>
            <button
              className="btn-primary"
              onClick={runBulkAnalysis}
              disabled={openCasesForBulk.length === 0 || bulkRunning}
            >
              {bulkRunning ? (
                <>
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Analyzing…
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                  Run Bulk Analysis ({openCasesForBulk.length})
                </>
              )}
            </button>
            <button className="btn-secondary" onClick={() => setSelectedIds(new Set())}>
              Clear
            </button>
          </div>
        )}
      </div>

      {/* Search + Tabs */}
      <div className="card mb-5">
        <div className="px-5 pt-4 pb-0">
          {/* Search */}
          <div className="relative mb-4">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search by case #, patient name, denial reason, plan…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-lg bg-slate-50 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300 focus:bg-white transition"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>

          {/* Tabs */}
          <div className="flex gap-1 border-b border-slate-100">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setStatusFilter(tab.key)}
                className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
                  statusFilter === tab.key
                    ? 'border-slate-800 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
              >
                {tab.label}
                <span
                  className={`ml-1.5 px-1.5 py-0.5 rounded text-xs ${
                    statusFilter === tab.key ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        {filtered.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <svg className="w-8 h-8 text-slate-300 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-sm text-slate-500">No cases match your search</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="pl-5 pr-2 py-3 text-left">
                  <input
                    type="checkbox"
                    className="rounded border-slate-300 text-slate-800 focus:ring-slate-400"
                    checked={selectedIds.size === filtered.length && filtered.length > 0}
                    onChange={toggleSelectAll}
                  />
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">Case</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">Patient</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">Service</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">Denial Reason</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">Priority</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">Decision</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">Deadline</th>
                <th className="pr-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map((c) => {
                const deadlineDays = Math.ceil(
                  (new Date(c.appealDeadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
                );
                const isBulkDone = bulkDone.has(c.id);
                return (
                  <tr
                    key={c.id}
                    className={`hover:bg-slate-50 transition-colors cursor-pointer ${
                      selectedIds.has(c.id) ? 'bg-slate-50' : ''
                    } ${isBulkDone ? 'opacity-60' : ''}`}
                    onClick={() => navigate(`/cases/${c.id}`)}
                  >
                    <td className="pl-5 pr-2 py-3.5" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        className="rounded border-slate-300 text-slate-800 focus:ring-slate-400"
                        checked={selectedIds.has(c.id)}
                        onChange={() => toggleSelect(c.id)}
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="text-xs font-mono font-medium text-slate-600">{c.caseNumber}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="text-sm font-medium text-slate-800">{c.patientName}</div>
                      <div className="text-xs text-slate-400">{c.memberId}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="text-xs text-slate-600">{c.serviceType}</div>
                      <div className="text-xs text-slate-400">{c.insurancePlan}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-xs text-slate-600 max-w-[200px] truncate" title={c.denialReason}>
                        {c.denialReason}
                      </p>
                      <span className="text-xs font-mono text-slate-400">{c.denialCode}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <PriorityBadge priority={c.priority} />
                    </td>
                    <td className="px-4 py-3.5">
                      {isBulkDone ? (
                        <span className="badge-processing">Queued</span>
                      ) : (
                        <StatusBadge status={c.status} />
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      {c.analysis ? (
                        <DecisionBadge decision={c.analysis.decision} />
                      ) : (
                        <span className="text-xs text-slate-300">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`text-xs font-medium ${
                          deadlineDays <= 7
                            ? 'text-red-600'
                            : deadlineDays <= 14
                            ? 'text-amber-600'
                            : 'text-slate-500'
                        }`}
                      >
                        {deadlineDays}d
                      </span>
                    </td>
                    <td className="pr-5 py-3.5">
                      <svg className="w-4 h-4 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
