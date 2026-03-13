import { CaseDecision, CaseStatus } from '../types';

export function DecisionBadge({ decision }: { decision: CaseDecision }) {
  if (decision === 'OVERTURN DENIAL') {
    return <span className="decision-overturn">Overturn Denial</span>;
  }
  if (decision === 'UPHOLD DENIAL') {
    return <span className="decision-uphold">Uphold Denial</span>;
  }
  return <span className="decision-hold">Hold</span>;
}

export function StatusBadge({ status }: { status: CaseStatus }) {
  if (status === 'open') return <span className="badge-open">Open</span>;
  if (status === 'analyzed') return <span className="badge-analyzed">Analyzed</span>;
  return <span className="badge-processing">Processing</span>;
}

export function PriorityBadge({ priority }: { priority: string }) {
  const map: Record<string, string> = {
    high: 'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-50 text-red-700',
    medium: 'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-50 text-amber-700',
    low: 'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-600',
  };
  return <span className={map[priority] ?? map.low}>{priority.charAt(0).toUpperCase() + priority.slice(1)}</span>;
}
