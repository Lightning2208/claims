import { useNavigate } from 'react-router-dom';
import { mockCases, mockMetrics, recentActivity } from '../data/mockData';
import { DecisionBadge, StatusBadge, PriorityBadge } from '../components/DecisionBadge';

function MetricCard({
  title,
  value,
  sub,
  accent,
  icon,
}: {
  title: string;
  value: string | number;
  sub?: string;
  accent?: 'blue' | 'emerald' | 'amber' | 'red' | 'slate';
  icon: React.ReactNode;
}) {
  const accentClasses: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    red: 'bg-red-50 text-red-600',
    slate: 'bg-slate-100 text-slate-600',
  };
  const cls = accentClasses[accent ?? 'slate'];
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{title}</p>
          <p className="mt-1.5 text-2xl font-semibold text-slate-900">{value}</p>
          {sub && <p className="mt-0.5 text-xs text-slate-400">{sub}</p>}
        </div>
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${cls}`}>{icon}</div>
      </div>
    </div>
  );
}

function ActivityDot({ type }: { type: string }) {
  const map: Record<string, string> = {
    analyzed: 'bg-emerald-500',
    new: 'bg-blue-500',
    processing: 'bg-amber-500',
  };
  return <span className={`inline-block w-2 h-2 rounded-full ${map[type] ?? 'bg-slate-400'}`} />;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const urgentCases = mockCases.filter((c) => c.priority === 'high' && c.status === 'open');
  const deadlineSoon = mockCases
    .filter((c) => {
      const d = new Date(c.appealDeadline);
      const diff = (d.getTime() - Date.now()) / (1000 * 60 * 60 * 24);
      return diff <= 14 && diff >= 0;
    })
    .sort((a, b) => new Date(a.appealDeadline).getTime() - new Date(b.appealDeadline).getTime());

  return (
    <div className="px-8 py-8 max-w-7xl mx-auto w-full">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-xl font-semibold text-slate-900">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">Healthcare denial case appeal overview</p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <MetricCard
          title="Total Cases"
          value={mockMetrics.totalCases}
          sub="All time"
          accent="slate"
          icon={
            <svg className="w-4.5 h-4.5 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          }
        />
        <MetricCard
          title="Open Cases"
          value={mockMetrics.openCases}
          sub="Pending AI review"
          accent="blue"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <MetricCard
          title="AI Analyzed"
          value={mockMetrics.analyzedCases}
          sub={`Avg confidence: ${mockMetrics.avgConfidence}%`}
          accent="emerald"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <MetricCard
          title="Deadline Alert"
          value={mockMetrics.appealDeadlineSoon}
          sub="Cases due within 14 days"
          accent="red"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          }
        />
      </div>

      {/* Decision Summary Row */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="card p-5 border-l-4 border-l-emerald-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Overturn Denial</p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">{mockMetrics.overturnedDenials}</p>
            </div>
            <span className="decision-overturn text-sm px-3 py-1">Overturn</span>
          </div>
        </div>
        <div className="card p-5 border-l-4 border-l-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Uphold Denial</p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">{mockMetrics.upheldDenials}</p>
            </div>
            <span className="decision-uphold text-sm px-3 py-1">Uphold</span>
          </div>
        </div>
        <div className="card p-5 border-l-4 border-l-amber-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">On Hold</p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">{mockMetrics.onHold}</p>
            </div>
            <span className="decision-hold text-sm px-3 py-1">Hold</span>
          </div>
        </div>
      </div>

      {/* Two columns: Recent Activity + Urgent Cases */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Recent Activity */}
        <div className="card">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-800">Recent Activity</h2>
          </div>
          <div className="divide-y divide-slate-50">
            {recentActivity.map((item) => (
              <div key={item.id} className="px-5 py-3.5 flex items-start gap-3">
                <div className="mt-1.5">
                  <ActivityDot type={item.type} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-medium text-slate-600">{item.caseNumber}</span>
                    {item.decision && <DecisionBadge decision={item.decision as any} />}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{item.message}</p>
                </div>
                <span className="text-xs text-slate-400 shrink-0">{item.time}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Deadlines */}
        <div className="card">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-800">Appeal Deadlines</h2>
            <p className="text-xs text-slate-400 mt-0.5">Cases with upcoming appeal deadlines</p>
          </div>
          <div className="divide-y divide-slate-50">
            {deadlineSoon.length === 0 && (
              <div className="px-5 py-8 text-center text-sm text-slate-400">No upcoming deadlines</div>
            )}
            {deadlineSoon.map((c) => {
              const days = Math.ceil(
                (new Date(c.appealDeadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
              );
              const urgent = days <= 7;
              return (
                <div
                  key={c.id}
                  className="px-5 py-3.5 flex items-center gap-3 hover:bg-slate-50 cursor-pointer transition-colors"
                  onClick={() => navigate(`/cases/${c.id}`)}
                >
                  <div className={`w-1.5 h-8 rounded-full ${urgent ? 'bg-red-400' : 'bg-amber-400'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-slate-700 truncate">{c.patientName}</p>
                    <p className="text-xs text-slate-400 font-mono">{c.caseNumber}</p>
                  </div>
                  <div className="text-right">
                    <p className={`text-xs font-semibold ${urgent ? 'text-red-600' : 'text-amber-600'}`}>
                      {days}d left
                    </p>
                    <StatusBadge status={c.status} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* High Priority Open Cases */}
      {urgentCases.length > 0 && (
        <div className="card">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-800">High Priority — Pending Analysis</h2>
              <p className="text-xs text-slate-400 mt-0.5">These cases need immediate AI review</p>
            </div>
            <button className="btn-secondary text-xs" onClick={() => navigate('/cases')}>
              View all cases
            </button>
          </div>
          <div className="divide-y divide-slate-50">
            {urgentCases.map((c) => (
              <div
                key={c.id}
                className="px-5 py-4 flex items-center gap-4 hover:bg-slate-50 cursor-pointer transition-colors"
                onClick={() => navigate(`/cases/${c.id}`)}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs font-mono text-slate-500">{c.caseNumber}</span>
                    <PriorityBadge priority={c.priority} />
                  </div>
                  <p className="text-sm font-medium text-slate-800">{c.patientName}</p>
                  <p className="text-xs text-slate-500 truncate mt-0.5">{c.denialReason}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs text-slate-500">{c.insurancePlan}</p>
                  <p className="text-xs font-medium text-slate-700 mt-0.5">${c.estimatedCost.toLocaleString()}</p>
                </div>
                <svg className="w-4 h-4 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
