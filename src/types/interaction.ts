export type SeverityLevel = 'Nghiêm trọng' | 'Trung bình' | 'Nhẹ';

export interface DrugInteractionItem {
  id: string;
  drugA: string;
  drugB: string;
  severity: SeverityLevel;
  mechanismType: string;
  mechanism: string;
  clinicalEffect: string;
  management: string;
}

export interface InteractionAnalysisResponse {
  medications: string[];
  totalPairsChecked: number;
  summary: string;
  interactions: DrugInteractionItem[];
  safeNotes: string[];
  disclaimer: string;
}

export interface AnalyzeRequestPayload {
  medications: string[];
  patientContext?: string;
}
