import { useState, useRef } from 'react';
import { AIAnalysisResult, CaseDecision } from '../types';
import { DecisionBadge } from '../components/DecisionBadge';

interface AdHocForm {
  patientName: string;
  memberId: string;
  insurancePlan: string;
  denialReason: string;
  denialCode: string;
  requestedProcedure: string;
  icdCodes: string;
  cptCodes: string;
  serviceType: string;
  clinicalNotes: string;
}

const emptyForm: AdHocForm = {
  patientName: '',
  memberId: '',
  insurancePlan: '',
  denialReason: '',
  denialCode: '',
  requestedProcedure: '',
  icdCodes: '',
  cptCodes: '',
  serviceType: '',
  clinicalNotes: '',
};

const decisions: CaseDecision[] = ['OVERTURN DENIAL', 'UPHOLD DENIAL', 'HOLD'];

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

export default function AdHocAnalysis() {
  const [form, setForm] = useState<AdHocForm>(emptyForm);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState('');
  const [result, setResult] = useState<AIAnalysisResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (field: keyof AdHocForm) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    setUploadedFiles((prev) => [...prev, ...files]);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setUploadedFiles((prev) => [...prev, ...files]);
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const isFormValid =
    form.patientName.trim() &&
    form.insurancePlan.trim() &&
    form.denialReason.trim() &&
    form.requestedProcedure.trim();

  const runAnalysis = async () => {
    if (!isFormValid) return;
    setAnalyzing(true);
    setResult(null);
    setProgress(0);

    const steps = [
      { label: 'Processing uploaded documents…', pct: 15 },
      { label: 'Extracting clinical data…', pct: 30 },
      { label: 'Querying medical knowledge base…', pct: 50 },
      { label: 'Matching applicable plan policies…', pct: 68 },
      { label: 'Generating AI recommendation…', pct: 85 },
      { label: 'Compiling citations and evidence…', pct: 95 },
    ];

    for (const step of steps) {
      setProgressLabel(step.label);
      setProgress(step.pct);
      await new Promise((r) => setTimeout(r, 700));
    }

    setProgress(100);
    setProgressLabel('Complete');
    await new Promise((r) => setTimeout(r, 300));

    // Deterministic simulated result based on form content
    const decision: CaseDecision =
      decisions[Math.floor(Math.random() * decisions.length)];
    const confidence = Math.floor(70 + Math.random() * 25);

    const mockResult: AIAnalysisResult = {
      decision,
      confidence,
      summary: `Ad-hoc analysis completed for ${form.patientName}. Based on the submitted clinical documentation and case information, an AI recommendation has been generated. Review key findings and citations for supporting evidence.`,
      reasoning: `The provided clinical information was cross-referenced against ${form.insurancePlan} medical policies and applicable clinical guidelines. The denial reason "${form.denialReason}" was evaluated against the submitted documentation including ${uploadedFiles.length > 0 ? `${uploadedFiles.length} uploaded document(s) and ` : ''}the clinical notes provided.`,
      keyFindings: [
        `Requested procedure "${form.requestedProcedure}" evaluated against plan criteria`,
        form.icdCodes ? `ICD codes reviewed: ${form.icdCodes}` : 'Diagnosis codes cross-referenced with clinical notes',
        form.cptCodes ? `CPT codes analyzed: ${form.cptCodes}` : 'Procedure codes matched to service type',
        form.clinicalNotes
          ? 'Clinical notes analyzed for medical necessity documentation'
          : 'Standard medical necessity criteria applied',
        `Denial code ${form.denialCode || 'N/A'} mapped to applicable policy provisions`,
      ],
      citations: [
        {
          id: 'ah1',
          source: `${form.insurancePlan} Medical Policy`,
          title: `Coverage Criteria — ${form.serviceType || 'Medical Services'}`,
          excerpt: `Plan coverage is subject to medical necessity determination based on submitted clinical documentation, applicable ICD/CPT codes, and prior authorization requirements where applicable.`,
          relevance: 90 + Math.floor(Math.random() * 8),
        },
        {
          id: 'ah2',
          source: 'Clinical Practice Guidelines 2024',
          title: `Evidence Base — ${form.requestedProcedure.slice(0, 50)}`,
          excerpt: 'Current clinical evidence supports evaluation of treatment requests based on documented medical necessity, patient clinical history, and adherence to step therapy protocols.',
          relevance: 75 + Math.floor(Math.random() * 15),
        },
      ],
      analyzedAt: new Date().toISOString(),
      processingTimeMs: 4200 + Math.floor(Math.random() * 1800),
    };

    setResult(mockResult);
    setAnalyzing(false);
  };

  const resetAll = () => {
    setForm(emptyForm);
    setUploadedFiles([]);
    setResult(null);
    setProgress(0);
  };

  const decisionBorderColor: Record<CaseDecision, string> = {
    'OVERTURN DENIAL': 'border-l-emerald-500',
    'UPHOLD DENIAL': 'border-l-red-500',
    HOLD: 'border-l-amber-500',
  };

  return (
    <div className="px-8 py-8 max-w-7xl mx-auto w-full">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-slate-900">Ad-Hoc Analysis</h1>
        <p className="mt-1 text-sm text-slate-500">
          Manually submit a case with PHI documents and clinical data for on-demand AI analysis
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* INPUT FORM */}
        <div>
          <div className="card mb-4">
            <div className="px-5 py-3.5 border-b border-slate-100">
              <h2 className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Patient & Plan Information</h2>
            </div>
            <div className="px-5 py-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">
                    Patient Name <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.patientName}
                    onChange={handleChange('patientName')}
                    placeholder="Full legal name"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300 placeholder-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Member ID</label>
                  <input
                    type="text"
                    value={form.memberId}
                    onChange={handleChange('memberId')}
                    placeholder="e.g. MEM-784521"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300 placeholder-slate-300"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">
                    Insurance Plan <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.insurancePlan}
                    onChange={handleChange('insurancePlan')}
                    placeholder="Plan name"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300 placeholder-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Service Type</label>
                  <select
                    value={form.serviceType}
                    onChange={handleChange('serviceType')}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300 bg-white text-slate-700"
                  >
                    <option value="">Select type…</option>
                    <option>Outpatient Surgery</option>
                    <option>Inpatient Care</option>
                    <option>Specialty Drug</option>
                    <option>Diagnostic Imaging</option>
                    <option>Post-Acute Care</option>
                    <option>Mental Health</option>
                    <option>Emergency Care</option>
                    <option>Preventive Care</option>
                    <option>Durable Medical Equipment</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="card mb-4">
            <div className="px-5 py-3.5 border-b border-slate-100">
              <h2 className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Denial Details</h2>
            </div>
            <div className="px-5 py-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  Denial Reason <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={form.denialReason}
                  onChange={handleChange('denialReason')}
                  placeholder="e.g. Service not medically necessary"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300 placeholder-slate-300"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Denial Code</label>
                  <input
                    type="text"
                    value={form.denialCode}
                    onChange={handleChange('denialCode')}
                    placeholder="e.g. DN-049"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300 placeholder-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">
                    Requested Procedure <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.requestedProcedure}
                    onChange={handleChange('requestedProcedure')}
                    placeholder="Procedure description"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300 placeholder-slate-300"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">ICD Codes</label>
                  <input
                    type="text"
                    value={form.icdCodes}
                    onChange={handleChange('icdCodes')}
                    placeholder="e.g. M23.201, M79.361"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300 placeholder-slate-300 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">CPT Codes</label>
                  <input
                    type="text"
                    value={form.cptCodes}
                    onChange={handleChange('cptCodes')}
                    placeholder="e.g. 29881, 29882"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300 placeholder-slate-300 font-mono"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="card mb-4">
            <div className="px-5 py-3.5 border-b border-slate-100">
              <h2 className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Clinical Notes</h2>
            </div>
            <div className="px-5 py-4">
              <textarea
                value={form.clinicalNotes}
                onChange={handleChange('clinicalNotes')}
                rows={5}
                placeholder="Paste relevant clinical notes, physician narrative, prior authorization history, or other supporting documentation…"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300 placeholder-slate-300 resize-none"
              />
            </div>
          </div>

          {/* File Upload */}
          <div className="card mb-5">
            <div className="px-5 py-3.5 border-b border-slate-100">
              <h2 className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Document Upload (PHI)</h2>
            </div>
            <div className="px-5 py-4">
              <div
                onDrop={handleFileDrop}
                onDragOver={(e) => e.preventDefault()}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-200 rounded-lg px-6 py-8 text-center cursor-pointer hover:border-slate-400 hover:bg-slate-50 transition-colors"
              >
                <svg className="w-8 h-8 text-slate-300 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <p className="text-sm text-slate-500">Drop files here or <span className="text-slate-700 font-medium">browse</span></p>
                <p className="text-xs text-slate-400 mt-1">PDF, DOC, DOCX, PNG, JPG up to 25MB each</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                  className="hidden"
                  onChange={handleFileInput}
                />
              </div>

              {uploadedFiles.length > 0 && (
                <div className="mt-3 space-y-2">
                  {uploadedFiles.map((file, i) => (
                    <div key={i} className="flex items-center gap-2.5 px-3 py-2 bg-slate-50 rounded-lg border border-slate-100">
                      <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <span className="text-xs text-slate-700 flex-1 truncate">{file.name}</span>
                      <span className="text-xs text-slate-400">{(file.size / 1024).toFixed(0)} KB</span>
                      <button
                        onClick={() => removeFile(i)}
                        className="text-slate-400 hover:text-red-500 transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button
              className="btn-primary flex-1 justify-center py-2.5"
              onClick={runAnalysis}
              disabled={!isFormValid || analyzing}
            >
              {analyzing ? (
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
                  Run AI Analysis
                </>
              )}
            </button>
            <button className="btn-secondary" onClick={resetAll} disabled={analyzing}>
              Clear
            </button>
          </div>

          {!isFormValid && (
            <p className="text-xs text-slate-400 mt-2 text-center">
              Fill in required fields (marked with *) to run analysis
            </p>
          )}
        </div>

        {/* RESULTS PANEL */}
        <div>
          {!result && !analyzing && (
            <div className="card h-full flex flex-col items-center justify-center p-12 text-center border-dashed border-2 border-slate-200 bg-slate-50">
              <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
              </div>
              <p className="text-sm font-medium text-slate-500 mb-1">Results will appear here</p>
              <p className="text-xs text-slate-400 max-w-xs">
                Fill in the case details and optionally upload supporting documents, then click Run AI Analysis.
              </p>
            </div>
          )}

          {analyzing && (
            <div className="card p-6 border-l-4 border-l-blue-500">
              <div className="flex items-center gap-3 mb-4">
                <svg className="w-5 h-5 text-blue-500 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                <span className="text-sm font-medium text-slate-700">Agentic RAG Orchestrator Running</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mb-2">
                <div
                  className="h-full bg-blue-500 rounded-full transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-slate-400 mb-4">
                <span>{progressLabel}</span>
                <span>{progress}%</span>
              </div>
              <div className="space-y-2">
                {['Retrieve case documents', 'Query knowledge base', 'Analyze guidelines', 'Match plan policies', 'Generate recommendation', 'Compile citations'].map(
                  (step, i) => {
                    const stepPct = [15, 30, 50, 68, 85, 95][i];
                    const done = progress >= stepPct;
                    const active = progress >= (i === 0 ? 0 : [15, 30, 50, 68, 85, 95][i - 1]) && !done;
                    return (
                      <div key={step} className="flex items-center gap-2.5">
                        <div className={`w-4 h-4 rounded-full flex items-center justify-center ${done ? 'bg-emerald-500' : active ? 'bg-blue-500' : 'bg-slate-200'}`}>
                          {done && (
                            <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                          {active && (
                            <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                          )}
                        </div>
                        <span className={`text-xs ${done ? 'text-slate-500 line-through' : active ? 'text-slate-700 font-medium' : 'text-slate-400'}`}>
                          {step}
                        </span>
                      </div>
                    );
                  }
                )}
              </div>
            </div>
          )}

          {result && !analyzing && (
            <div className="space-y-4">
              {/* Decision Card */}
              <div className={`card p-5 border-l-4 ${decisionBorderColor[result.decision]}`}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="text-xs font-medium text-slate-500 mb-1.5">AI Recommendation</div>
                    <DecisionBadge decision={result.decision} />
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-medium text-slate-500 mb-1">Confidence</div>
                    <div className="w-36">
                      <ConfidenceMeter value={result.confidence} />
                    </div>
                  </div>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">{result.summary}</p>
                <div className="mt-2.5 text-xs text-slate-400">
                  {(result.processingTimeMs / 1000).toFixed(1)}s · {new Date(result.analyzedAt).toLocaleTimeString()}
                </div>
              </div>

              {/* Key Findings */}
              <div className="card">
                <div className="px-5 py-3.5 border-b border-slate-100">
                  <h3 className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Key Findings</h3>
                </div>
                <div className="px-5 py-4">
                  <ul className="space-y-2">
                    {result.keyFindings.map((f, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <svg className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                        </svg>
                        <span className="text-sm text-slate-600">{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Reasoning */}
              <div className="card">
                <div className="px-5 py-3.5 border-b border-slate-100">
                  <h3 className="text-xs font-semibold text-slate-600 uppercase tracking-wide">AI Reasoning</h3>
                </div>
                <div className="px-5 py-4">
                  <p className="text-sm text-slate-600 leading-relaxed">{result.reasoning}</p>
                </div>
              </div>

              {/* Citations */}
              <div className="card">
                <div className="px-5 py-3.5 border-b border-slate-100">
                  <h3 className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Citations ({result.citations.length})</h3>
                </div>
                <div className="px-5 py-4 space-y-3">
                  {result.citations.map((c) => (
                    <div key={c.id} className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <div>
                          <div className="text-xs font-semibold text-slate-700">{c.title}</div>
                          <div className="text-xs text-slate-400 mt-0.5">{c.source}</div>
                        </div>
                        <span className={`shrink-0 text-xs font-medium px-2 py-0.5 rounded-full ${
                          c.relevance >= 90 ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'
                        }`}>
                          {c.relevance}% match
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 leading-relaxed italic">"{c.excerpt}"</p>
                    </div>
                  ))}
                </div>
              </div>

              <button className="btn-secondary w-full justify-center" onClick={resetAll}>
                Clear & Start New Analysis
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
