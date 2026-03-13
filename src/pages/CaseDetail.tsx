import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { mockCases } from '../data/mockData';
import { AIAnalysisResult, CaseDecision } from '../types';
import { DecisionBadge, StatusBadge, PriorityBadge } from '../components/DecisionBadge';

// Simulated analysis result for cases that are "open"
const simulatedAnalysis: AIAnalysisResult = {
  decision: 'OVERTURN DENIAL',
  confidence: 88,
  summary:
    'AI analysis complete. Based on clinical documentation, applicable plan medical policies, and published clinical guidelines, a recommendation has been generated. Review the findings and citations below before making a final determination.',
  reasoning:
    'The clinical evidence submitted supports medical necessity for the requested service. The denial criteria do not appear to be correctly applied given the patient\'s documented clinical history, prior treatment attempts, and functional status. The appeal has strong supporting evidence including compliant clinical documentation and applicable guideline citations.',
  keyFindings: [
    'Clinical documentation meets medical necessity criteria per plan policy',
    'Prior treatment history documented and meets step therapy requirements',
    'Diagnosis codes are consistent with requested procedure',
    'No contraindications or exclusions identified in plan benefits',
    'Supporting clinical literature aligns with treatment approach',
  ],
  citations: [
    {
      id: 'sim1',
      source: 'Plan Medical Policy MP-2024-112',
      title: 'Medical Necessity Criteria - Applicable Procedures',
      excerpt: 'Coverage is approved when clinical documentation demonstrates medical necessity, completion of conservative therapy where applicable, and absence of coverage exclusions.',
      relevance: 92,
    },
    {
      id: 'sim2',
      source: 'Clinical Practice Guidelines 2024',
      title: 'Evidence-Based Treatment Recommendations',
      excerpt: 'Current clinical evidence supports the requested intervention when standard conservative measures have been exhausted and functional impairment is documented.',
      relevance: 85,
    },
  ],
  analyzedAt: new Date().toISOString(),
  processingTimeMs: 4100,
};

function ConfidenceMeter({ value }: { value: number }) {
  const color = value >= 80 ? 'bg-emerald-500' : value >= 60 ? 'bg-amber-500' : 'bg-red-500';
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all duration-700`} style={{ width: `${value}%` }} />
      </div>
      <span className="text-sm font-semibold text-slate-700 w-10 text-right">{value}%</span>
    </div>
  );
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="card mb-4">
      <div className="px-5 py-3.5 border-b border-slate-100">
        <h3 className="text-xs font-semibold text-slate-600 uppercase tracking-wide">{title}</h3>
      </div>
      <div className="px-5 py-4">{children}</div>
    </div>
  );
}

export default function CaseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AIAnalysisResult | null>(null);
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState('');

  const caseData = mockCases.find((c) => c.id === id);

  if (!caseData) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-500">
        <p className="text-lg font-medium">Case not found</p>
        <button className="btn-secondary mt-4" onClick={() => navigate('/cases')}>Back to Cases</button>
      </div>
    );
  }

  const currentAnalysis = analysisResult ?? caseData.analysis ?? null;

  const runAnalysis = async () => {
    setAnalyzing(true);
    setProgress(0);

    const steps = [
      { label: 'Retrieving case documents…', pct: 15 },
      { label: 'Querying medical knowledge base…', pct: 35 },
      { label: 'Analyzing clinical guidelines…', pct: 55 },
      { label: 'Reviewing plan medical policies…', pct: 72 },
      { label: 'Generating AI recommendation…', pct: 88 },
      { label: 'Compiling citations…', pct: 95 },
    ];

    for (const step of steps) {
      setProgressLabel(step.label);
      setProgress(step.pct);
      await new Promise((r) => setTimeout(r, 600));
    }

    setProgress(100);
    setProgressLabel('Complete');
    await new Promise((r) => setTimeout(r, 300));
    setAnalysisResult(simulatedAnalysis);
    setAnalyzing(false);
  };

  const decisionColor: Record<CaseDecision, string> = {
    'OVERTURN DENIAL': 'border-l-emerald-500',
    'UPHOLD DENIAL': 'border-l-red-500',
    HOLD: 'border-l-amber-500',
  };

  return (
    <div className="px-8 py-8 max-w-7xl mx-auto w-full">
      {/* Back + Header */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => navigate('/cases')}
          className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Cases
        </button>
        <span className="text-slate-300">/</span>
        <span className="text-sm font-mono text-slate-600">{caseData.caseNumber}</span>
      </div>

      {/* Case Title Bar */}
      <div className="card p-5 mb-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-1">
              <h1 className="text-lg font-semibold text-slate-900">{caseData.patientName}</h1>
              <PriorityBadge priority={caseData.priority} />
              <StatusBadge status={analysisResult ? 'analyzed' : caseData.status} />
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span className="font-mono">{caseData.caseNumber}</span>
              <span>·</span>
              <span>{caseData.memberId}</span>
              <span>·</span>
              <span>{caseData.insurancePlan}</span>
              <span>·</span>
              <span>Appeal deadline: <strong className={
                Math.ceil((new Date(caseData.appealDeadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) <= 7
                  ? 'text-red-600'
                  : 'text-slate-700'
              }>{caseData.appealDeadline}</strong></span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {!currentAnalysis && !analyzing && (
              <button className="btn-primary" onClick={runAnalysis}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                Run AI Analysis
              </button>
            )}
            {currentAnalysis && !analyzing && (
              <button className="btn-secondary" onClick={runAnalysis}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Re-analyze
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Analyzing Progress */}
      {analyzing && (
        <div className="card p-6 mb-6 border-l-4 border-l-blue-500">
          <div className="flex items-center gap-3 mb-3">
            <svg className="w-5 h-5 text-blue-500 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <span className="text-sm font-medium text-slate-700">AI Analysis in Progress</span>
            <span className="text-sm text-slate-500">{progress}%</span>
          </div>
          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mb-2">
            <div
              className="h-full bg-blue-500 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs text-slate-500">{progressLabel}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* LEFT COLUMN — Case Details */}
        <div>
          <SectionCard title="Denial Information">
            <dl className="space-y-3">
              <div>
                <dt className="text-xs font-medium text-slate-500 mb-0.5">Denial Reason</dt>
                <dd className="text-sm text-slate-800">{caseData.denialReason}</dd>
              </div>
              <div className="flex gap-6">
                <div>
                  <dt className="text-xs font-medium text-slate-500 mb-0.5">Denial Code</dt>
                  <dd className="text-sm font-mono text-slate-700">{caseData.denialCode}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500 mb-0.5">Denial Date</dt>
                  <dd className="text-sm text-slate-700">{caseData.denialDate}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500 mb-0.5">Service Date</dt>
                  <dd className="text-sm text-slate-700">{caseData.serviceDate}</dd>
                </div>
              </div>
            </dl>
          </SectionCard>

          <SectionCard title="Requested Procedure">
            <div className="space-y-3">
              <p className="text-sm text-slate-800">{caseData.requestedProcedure}</p>
              <div className="flex gap-6">
                <div>
                  <div className="text-xs font-medium text-slate-500 mb-1">ICD Codes</div>
                  <div className="flex flex-wrap gap-1.5">
                    {caseData.icdCodes.map((code) => (
                      <span key={code} className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs font-mono rounded">{code}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-medium text-slate-500 mb-1">CPT Codes</div>
                  <div className="flex flex-wrap gap-1.5">
                    {caseData.cptCodes.map((code) => (
                      <span key={code} className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs font-mono rounded">{code}</span>
                    ))}
                  </div>
                </div>
              </div>
              <div>
                <span className="text-xs font-medium text-slate-500">Estimated Cost: </span>
                <span className="text-sm font-semibold text-slate-800">${caseData.estimatedCost.toLocaleString()}</span>
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Patient & Plan Info">
            <dl className="grid grid-cols-2 gap-3">
              <div>
                <dt className="text-xs font-medium text-slate-500 mb-0.5">Patient</dt>
                <dd className="text-sm text-slate-800">{caseData.patientName}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500 mb-0.5">Date of Birth</dt>
                <dd className="text-sm text-slate-700">{caseData.patientDOB}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500 mb-0.5">Member ID</dt>
                <dd className="text-sm font-mono text-slate-700">{caseData.memberId}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500 mb-0.5">Insurance Plan</dt>
                <dd className="text-sm text-slate-700">{caseData.insurancePlan}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500 mb-0.5">Service Type</dt>
                <dd className="text-sm text-slate-700">{caseData.serviceType}</dd>
              </div>
              {caseData.assignedTo && (
                <div>
                  <dt className="text-xs font-medium text-slate-500 mb-0.5">Assigned To</dt>
                  <dd className="text-sm text-slate-700">{caseData.assignedTo}</dd>
                </div>
              )}
            </dl>
          </SectionCard>
        </div>

        {/* RIGHT COLUMN — AI Analysis */}
        <div>
          {!currentAnalysis && !analyzing && (
            <div className="card h-full flex flex-col items-center justify-center p-12 text-center border-dashed border-2 border-slate-200 bg-slate-50">
              <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <p className="text-sm font-medium text-slate-600 mb-1">AI Analysis Not Run</p>
              <p className="text-xs text-slate-400 mb-6 max-w-xs">
                Click "Run AI Analysis" to initiate the agentic RAG orchestrator and generate an appeal recommendation.
              </p>
              <button className="btn-primary" onClick={runAnalysis}>
                Run AI Analysis
              </button>
            </div>
          )}

          {currentAnalysis && !analyzing && (
            <>
              {/* Decision Card */}
              <div className={`card p-5 mb-4 border-l-4 ${decisionColor[currentAnalysis.decision]}`}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="text-xs font-medium text-slate-500 mb-1.5">AI Recommendation</div>
                    <DecisionBadge decision={currentAnalysis.decision} />
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-medium text-slate-500 mb-1">Confidence</div>
                    <div className="w-36">
                      <ConfidenceMeter value={currentAnalysis.confidence} />
                    </div>
                  </div>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">{currentAnalysis.summary}</p>
                <div className="mt-2.5 flex items-center gap-3 text-xs text-slate-400">
                  <span>Analyzed: {new Date(currentAnalysis.analyzedAt).toLocaleString()}</span>
                  <span>·</span>
                  <span>{(currentAnalysis.processingTimeMs / 1000).toFixed(1)}s</span>
                </div>
              </div>

              {/* Key Findings */}
              <SectionCard title="Key Findings">
                <ul className="space-y-2">
                  {currentAnalysis.keyFindings.map((finding, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <svg className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="text-sm text-slate-600">{finding}</span>
                    </li>
                  ))}
                </ul>
              </SectionCard>

              {/* Reasoning */}
              <SectionCard title="AI Reasoning">
                <p className="text-sm text-slate-600 leading-relaxed">{currentAnalysis.reasoning}</p>
              </SectionCard>

              {/* Citations */}
              <SectionCard title={`Citations (${currentAnalysis.citations.length})`}>
                <div className="space-y-3">
                  {currentAnalysis.citations.map((citation) => (
                    <div key={citation.id} className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <div>
                          <div className="text-xs font-semibold text-slate-700">{citation.title}</div>
                          <div className="text-xs text-slate-400 mt-0.5">{citation.source}</div>
                        </div>
                        <div className="shrink-0">
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                            citation.relevance >= 90
                              ? 'bg-emerald-100 text-emerald-700'
                              : citation.relevance >= 75
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}>
                            {citation.relevance}% match
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-slate-500 leading-relaxed italic">"{citation.excerpt}"</p>
                    </div>
                  ))}
                </div>
              </SectionCard>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
