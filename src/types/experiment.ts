export type ActiveSection =
  | 'dashboard'
  | 'new-experiment'
  | 'analysis'
  | 'about';

export type ReplicateType = 'biological' | 'technical';

export interface DailyObservation {
  day: number;
  newlyGerminated: number;
}

export interface Replicate {
  id: string;
  replicateName: string;
  replicateType: ReplicateType;
  seedsTested: number;
  meanSeedlingLengthCm?: number;
  observations: DailyObservation[];
}

export interface TreatmentGroup {
  id: string;
  treatmentName: string;
  accessionId: string;
  replicates: Replicate[];
}

export interface Experiment {
  id: string;
  experimentName: string;
  species: string;
  durationDays: number;
  treatments: TreatmentGroup[];
  isExample?: boolean;
  createdAt: string;
}

export interface ObservationDraftRow {
  day: string;
  newlyGerminated: string;
}

export interface ReplicateDraft {
  id: string;
  replicateName: string;
  replicateType: ReplicateType;
  seedsTested: string;
  meanSeedlingLengthCm: string;
  observations: ObservationDraftRow[];
}

export interface TreatmentDraft {
  id: string;
  treatmentName: string;
  accessionId: string;
  replicates: ReplicateDraft[];
}

export interface ExperimentDraft {
  id?: string;
  experimentName: string;
  species: string;
  durationDays: string;
  treatments: TreatmentDraft[];
}

export interface DailySeriesPoint {
  day: number;
  newlyGerminated: number;
  cumulativeGerminated: number;
  cumulativePercentage: number;
}

export interface GerminationMetrics {
  totalGerminated: number | null;
  observationDaysCount: number;
  finalGerminationPercentage: number | null;
  meanGerminationTime: number | null;
  meanDailyGermination: number | null;
  germinationIndex: number | null;
  t50: number | null;
  seedlingVigourIndex: number | null;
  hasMissingObservations: boolean;
  isPartialDuration: boolean;
  dailySeries: DailySeriesPoint[];
}

export interface MetricSummary {
  mean: number | null;
  sd: number | null;
  n: number;
}

export interface ReplicateResultRow {
  replicate: Replicate;
  metrics: GerminationMetrics;
}

export interface DailyCurveSummaryPoint {
  day: number;
  meanCumulativePercentage: number;
  sdCumulativePercentage: number | null;
  n: number;
}

export interface TreatmentSummary {
  treatmentId: string;
  treatmentName: string;
  accessionId: string;
  biologicalReplicateCount: number;
  technicalReplicateCount: number;
  replicateResults: ReplicateResultRow[];
  meansAndSd: {
    finalGerminationPercentage: MetricSummary;
    meanGerminationTime: MetricSummary;
    meanDailyGermination: MetricSummary;
    germinationIndex: MetricSummary;
    t50: MetricSummary;
    meanSeedlingLengthCm: MetricSummary;
    seedlingVigourIndex: MetricSummary;
  };
  dailyCurveSummary: DailyCurveSummaryPoint[];
}

export interface ReplicateValidationErrors {
  replicateName?: string;
  seedsTested?: string;
  meanSeedlingLengthCm?: string;
  observationsGeneral?: string;
  rowErrors: Record<number, { day?: string; newlyGerminated?: string }>;
}

export interface TreatmentValidationErrors {
  treatmentName?: string;
  accessionId?: string;
  replicatesGeneral?: string;
  replicateErrors: Record<number, ReplicateValidationErrors>;
}

export interface ValidationErrors {
  experimentName?: string;
  species?: string;
  durationDays?: string;
  treatmentsGeneral?: string;
  treatmentErrors: Record<number, TreatmentValidationErrors>;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationErrors;
  warnings: string[];
}
