export type CaseStatus = 'open' | 'processing' | 'analyzed';
export type CaseDecision = 'UPHOLD DENIAL' | 'OVERTURN DENIAL' | 'HOLD';
export type CasePriority = 'high' | 'medium' | 'low';

export interface Citation {
  id: string;
  source: string;
  title: string;
  excerpt: string;
  relevance: number; // 0-100
  url?: string;
}

export interface AIAnalysisResult {
  decision: CaseDecision;
  confidence: number; // 0-100
  summary: string;
  reasoning: string;
  keyFindings: string[];
  citations: Citation[];
  analyzedAt: string;
  processingTimeMs: number;
}

export interface Case {
  id: string;
  caseNumber: string;
  patientName: string;
  patientDOB: string;
  memberId: string;
  insurancePlan: string;
  denialReason: string;
  denialCode: string;
  serviceType: string;
  serviceDate: string;
  denialDate: string;
  appealDeadline: string;
  requestedProcedure: string;
  icdCodes: string[];
  cptCodes: string[];
  estimatedCost: number;
  priority: CasePriority;
  status: CaseStatus;
  assignedTo?: string;
  notes?: string;
  analysis?: AIAnalysisResult;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardMetrics {
  totalCases: number;
  openCases: number;
  analyzedCases: number;
  processingCases: number;
  upheldDenials: number;
  overturnedDenials: number;
  onHold: number;
  avgConfidence: number;
  appealDeadlineSoon: number; // within 7 days
}
