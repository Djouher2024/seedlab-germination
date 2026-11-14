import {
  DailyObservation,
  DailySeriesPoint,
  Experiment,
  ExperimentDraft,
  GerminationMetrics,
  MetricSummary,
  Replicate,
  ReplicateDraft,
  ReplicateResultRow,
  TreatmentDraft,
  TreatmentGroup,
  TreatmentSummary,
  TreatmentValidationErrors,
  ValidationErrors,
  ValidationResult,
} from '../types/experiment';

export const CHART_PALETTE = [
  '#14532D', // Dark Green (Primary)
  '#16A34A', // Green 600
  '#0D9488', // Teal 600
  '#2563EB', // Cobalt 600
  '#D97706', // Amber 600
  '#65A30D', // Lime 600
  '#7C3AED', // Violet 600
  '#DC2626', // Red 600
];

/**
 * Verified multi-treatment, multi-accession, biological-replicate example datasets
 * loaded strictly when the researcher clicks "Load Example Data".
 */
export const EXAMPLE_EXPERIMENTS: Experiment[] = [
  {
    id: 'example-v2-wheat-osmotic',
    experimentName: 'Wheat Osmotic Germination Screen',
    species: 'Triticum aestivum',
    durationDays: 7,
    isExample: true,
    createdAt: '2026-11-10T09:00:00.000Z',
    treatments: [
      {
        id: 'ex-tr-wheat-ctrl-pi51842',
        treatmentName: 'Control (Distilled H2O)',
        accessionId: 'PI-51842',
        replicates: [
          {
            id: 'ex-rep-wc-1',
            replicateName: 'Bio Rep 1',
            replicateType: 'biological',
            seedsTested: 50,
            meanSeedlingLengthCm: 14.5,
            observations: [
              { day: 1, newlyGerminated: 4 },
              { day: 2, newlyGerminated: 18 },
              { day: 3, newlyGerminated: 16 },
              { day: 4, newlyGerminated: 7 },
              { day: 5, newlyGerminated: 2 },
              { day: 6, newlyGerminated: 1 },
              { day: 7, newlyGerminated: 0 },
            ],
          },
          {
            id: 'ex-rep-wc-2',
            replicateName: 'Bio Rep 2',
            replicateType: 'biological',
            seedsTested: 50,
            meanSeedlingLengthCm: 13.8,
            observations: [
              { day: 1, newlyGerminated: 3 },
              { day: 2, newlyGerminated: 17 },
              { day: 3, newlyGerminated: 15 },
              { day: 4, newlyGerminated: 8 },
              { day: 5, newlyGerminated: 3 },
              { day: 6, newlyGerminated: 0 },
              { day: 7, newlyGerminated: 0 },
            ],
          },
          {
            id: 'ex-rep-wc-3',
            replicateName: 'Bio Rep 3',
            replicateType: 'biological',
            seedsTested: 50,
            meanSeedlingLengthCm: 15.1,
            observations: [
              { day: 1, newlyGerminated: 5 },
              { day: 2, newlyGerminated: 19 },
              { day: 3, newlyGerminated: 14 },
              { day: 4, newlyGerminated: 6 },
              { day: 5, newlyGerminated: 3 },
              { day: 6, newlyGerminated: 1 },
              { day: 7, newlyGerminated: 0 },
            ],
          },
          {
            id: 'ex-rep-wc-tech',
            replicateName: 'Tech Re-count 1a',
            replicateType: 'technical',
            seedsTested: 50,
            meanSeedlingLengthCm: 14.4,
            observations: [
              { day: 1, newlyGerminated: 4 },
              { day: 2, newlyGerminated: 18 },
              { day: 3, newlyGerminated: 16 },
              { day: 4, newlyGerminated: 7 },
              { day: 5, newlyGerminated: 2 },
              { day: 6, newlyGerminated: 1 },
              { day: 7, newlyGerminated: 0 },
            ],
          },
        ],
      },
      {
        id: 'ex-tr-wheat-peg-pi51842',
        treatmentName: '15% PEG-6000 Drought',
        accessionId: 'PI-51842',
        replicates: [
          {
            id: 'ex-rep-wp-1',
            replicateName: 'Bio Rep 1',
            replicateType: 'biological',
            seedsTested: 50,
            meanSeedlingLengthCm: 8.2,
            observations: [
              { day: 1, newlyGerminated: 0 },
              { day: 2, newlyGerminated: 3 },
              { day: 3, newlyGerminated: 9 },
              { day: 4, newlyGerminated: 11 },
              { day: 5, newlyGerminated: 6 },
              { day: 6, newlyGerminated: 3 },
              { day: 7, newlyGerminated: 1 },
            ],
          },
          {
            id: 'ex-rep-wp-2',
            replicateName: 'Bio Rep 2',
            replicateType: 'biological',
            seedsTested: 50,
            meanSeedlingLengthCm: 7.6,
            observations: [
              { day: 1, newlyGerminated: 0 },
              { day: 2, newlyGerminated: 2 },
              { day: 3, newlyGerminated: 8 },
              { day: 4, newlyGerminated: 12 },
              { day: 5, newlyGerminated: 5 },
              { day: 6, newlyGerminated: 3 },
              { day: 7, newlyGerminated: 1 },
            ],
          },
          {
            id: 'ex-rep-wp-3',
            replicateName: 'Bio Rep 3',
            replicateType: 'biological',
            seedsTested: 50,
            meanSeedlingLengthCm: 8.7,
            observations: [
              { day: 1, newlyGerminated: 1 },
              { day: 2, newlyGerminated: 4 },
              { day: 3, newlyGerminated: 9 },
              { day: 4, newlyGerminated: 10 },
              { day: 5, newlyGerminated: 7 },
              { day: 6, newlyGerminated: 3 },
              { day: 7, newlyGerminated: 1 },
            ],
          },
        ],
      },
      {
        id: 'ex-tr-wheat-peg-pi61209',
        treatmentName: '15% PEG-6000 Drought',
        accessionId: 'PI-61209',
        replicates: [
          {
            id: 'ex-rep-wp2-1',
            replicateName: 'Bio Rep 1',
            replicateType: 'biological',
            seedsTested: 50,
            meanSeedlingLengthCm: 10.6,
            observations: [
              { day: 1, newlyGerminated: 2 },
              { day: 2, newlyGerminated: 7 },
              { day: 3, newlyGerminated: 14 },
              { day: 4, newlyGerminated: 11 },
              { day: 5, newlyGerminated: 5 },
              { day: 6, newlyGerminated: 2 },
              { day: 7, newlyGerminated: 1 },
            ],
          },
          {
            id: 'ex-rep-wp2-2',
            replicateName: 'Bio Rep 2',
            replicateType: 'biological',
            seedsTested: 50,
            meanSeedlingLengthCm: 11.2,
            observations: [
              { day: 1, newlyGerminated: 1 },
              { day: 2, newlyGerminated: 9 },
              { day: 3, newlyGerminated: 15 },
              { day: 4, newlyGerminated: 10 },
              { day: 5, newlyGerminated: 4 },
              { day: 6, newlyGerminated: 2 },
              { day: 7, newlyGerminated: 0 },
            ],
          },
          {
            id: 'ex-rep-wp2-3',
            replicateName: 'Bio Rep 3',
            replicateType: 'biological',
            seedsTested: 50,
            meanSeedlingLengthCm: 10.1,
            observations: [
              { day: 1, newlyGerminated: 2 },
              { day: 2, newlyGerminated: 8 },
              { day: 3, newlyGerminated: 13 },
              { day: 4, newlyGerminated: 12 },
              { day: 5, newlyGerminated: 5 },
              { day: 6, newlyGerminated: 1 },
              { day: 7, newlyGerminated: 0 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'example-v2-arabidopsis-salinity',
    experimentName: 'Arabidopsis NaCl Tolerance Assay',
    species: 'Arabidopsis thaliana',
    durationDays: 8,
    isExample: true,
    createdAt: '2026-11-11T10:30:00.000Z',
    treatments: [
      {
        id: 'ex-tr-arab-ctrl-col0',
        treatmentName: 'Control (0 mM NaCl)',
        accessionId: 'Col-0',
        replicates: [
          {
            id: 'ex-rep-ac-1',
            replicateName: 'Bio Rep 1',
            replicateType: 'biological',
            seedsTested: 100,
            meanSeedlingLengthCm: 3.4,
            observations: [
              { day: 1, newlyGerminated: 4 },
              { day: 2, newlyGerminated: 34 },
              { day: 3, newlyGerminated: 40 },
              { day: 4, newlyGerminated: 14 },
              { day: 5, newlyGerminated: 4 },
              { day: 6, newlyGerminated: 1 },
              { day: 7, newlyGerminated: 0 },
              { day: 8, newlyGerminated: 0 },
            ],
          },
          {
            id: 'ex-rep-ac-2',
            replicateName: 'Bio Rep 2',
            replicateType: 'biological',
            seedsTested: 100,
            meanSeedlingLengthCm: 3.2,
            observations: [
              { day: 1, newlyGerminated: 5 },
              { day: 2, newlyGerminated: 30 },
              { day: 3, newlyGerminated: 42 },
              { day: 4, newlyGerminated: 13 },
              { day: 5, newlyGerminated: 4 },
              { day: 6, newlyGerminated: 1 },
              { day: 7, newlyGerminated: 0 },
              { day: 8, newlyGerminated: 0 },
            ],
          },
          {
            id: 'ex-rep-ac-3',
            replicateName: 'Bio Rep 3',
            replicateType: 'biological',
            seedsTested: 100,
            meanSeedlingLengthCm: 3.6,
            observations: [
              { day: 1, newlyGerminated: 6 },
              { day: 2, newlyGerminated: 35 },
              { day: 3, newlyGerminated: 38 },
              { day: 4, newlyGerminated: 14 },
              { day: 5, newlyGerminated: 3 },
              { day: 6, newlyGerminated: 0 },
              { day: 7, newlyGerminated: 0 },
              { day: 8, newlyGerminated: 0 },
            ],
          },
        ],
      },
      {
        id: 'ex-tr-arab-nacl-col0',
        treatmentName: '100 mM NaCl',
        accessionId: 'Col-0',
        replicates: [
          {
            id: 'ex-rep-an1-1',
            replicateName: 'Bio Rep 1',
            replicateType: 'biological',
            seedsTested: 100,
            meanSeedlingLengthCm: 2.4,
            observations: [
              { day: 1, newlyGerminated: 0 },
              { day: 2, newlyGerminated: 6 },
              { day: 3, newlyGerminated: 22 },
              { day: 4, newlyGerminated: 27 },
              { day: 5, newlyGerminated: 15 },
              { day: 6, newlyGerminated: 6 },
              { day: 7, newlyGerminated: 2 },
              { day: 8, newlyGerminated: 0 },
            ],
          },
          {
            id: 'ex-rep-an1-2',
            replicateName: 'Bio Rep 2',
            replicateType: 'biological',
            seedsTested: 100,
            meanSeedlingLengthCm: 2.2,
            observations: [
              { day: 1, newlyGerminated: 0 },
              { day: 2, newlyGerminated: 5 },
              { day: 3, newlyGerminated: 19 },
              { day: 4, newlyGerminated: 28 },
              { day: 5, newlyGerminated: 14 },
              { day: 6, newlyGerminated: 7 },
              { day: 7, newlyGerminated: 2 },
              { day: 8, newlyGerminated: 0 },
            ],
          },
          {
            id: 'ex-rep-an1-3',
            replicateName: 'Bio Rep 3',
            replicateType: 'biological',
            seedsTested: 100,
            meanSeedlingLengthCm: 2.5,
            observations: [
              { day: 1, newlyGerminated: 0 },
              { day: 2, newlyGerminated: 7 },
              { day: 3, newlyGerminated: 23 },
              { day: 4, newlyGerminated: 25 },
              { day: 5, newlyGerminated: 16 },
              { day: 6, newlyGerminated: 7 },
              { day: 7, newlyGerminated: 2 },
              { day: 8, newlyGerminated: 0 },
            ],
          },
        ],
      },
      {
        id: 'ex-tr-arab-nacl-ler0',
        treatmentName: '100 mM NaCl',
        accessionId: 'Ler-0',
        replicates: [
          {
            id: 'ex-rep-an2-1',
            replicateName: 'Bio Rep 1',
            replicateType: 'biological',
            seedsTested: 100,
            meanSeedlingLengthCm: 1.7,
            observations: [
              { day: 1, newlyGerminated: 0 },
              { day: 2, newlyGerminated: 2 },
              { day: 3, newlyGerminated: 10 },
              { day: 4, newlyGerminated: 18 },
              { day: 5, newlyGerminated: 15 },
              { day: 6, newlyGerminated: 9 },
              { day: 7, newlyGerminated: 4 },
              { day: 8, newlyGerminated: 1 },
            ],
          },
          {
            id: 'ex-rep-an2-2',
            replicateName: 'Bio Rep 2',
            replicateType: 'biological',
            seedsTested: 100,
            meanSeedlingLengthCm: 1.6,
            observations: [
              { day: 1, newlyGerminated: 0 },
              { day: 2, newlyGerminated: 1 },
              { day: 3, newlyGerminated: 9 },
              { day: 4, newlyGerminated: 17 },
              { day: 5, newlyGerminated: 16 },
              { day: 6, newlyGerminated: 8 },
              { day: 7, newlyGerminated: 4 },
              { day: 8, newlyGerminated: 1 },
            ],
          },
          {
            id: 'ex-rep-an2-3',
            replicateName: 'Bio Rep 3',
            replicateType: 'biological',
            seedsTested: 100,
            meanSeedlingLengthCm: 1.9,
            observations: [
              { day: 1, newlyGerminated: 0 },
              { day: 2, newlyGerminated: 3 },
              { day: 3, newlyGerminated: 12 },
              { day: 4, newlyGerminated: 19 },
              { day: 5, newlyGerminated: 14 },
              { day: 6, newlyGerminated: 10 },
              { day: 7, newlyGerminated: 4 },
              { day: 8, newlyGerminated: 1 },
            ],
          },
        ],
      },
    ],
  },
];

/**
 * Normalizes stored Version 1 flat Experiment records into Version 2 multi-treatment,
 * replicate-level Experiment objects without losing or altering any measurements.
 */
export function normalizeExperimentRecord(raw: unknown): Experiment | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  if (Array.isArray(obj.treatments)) {
    return obj as unknown as Experiment;
  }

  // Version 1 legacy shape: single treatmentName, accessionId, seedsTested, observations
  if (
    typeof obj.id === 'string' &&
    typeof obj.experimentName === 'string' &&
    typeof obj.species === 'string' &&
    typeof obj.treatmentName === 'string' &&
    typeof obj.seedsTested === 'number' &&
    typeof obj.durationDays === 'number' &&
    Array.isArray(obj.observations)
  ) {
    return {
      id: obj.id,
      experimentName: obj.experimentName,
      species: obj.species,
      durationDays: obj.durationDays,
      isExample: Boolean(obj.isExample),
      createdAt:
        typeof obj.createdAt === 'string'
          ? obj.createdAt
          : new Date().toISOString(),
      treatments: [
        {
          id: `${obj.id}-tr-1`,
          treatmentName: obj.treatmentName,
          accessionId:
            typeof obj.accessionId === 'string' ? obj.accessionId : 'Unknown',
          replicates: [
            {
              id: `${obj.id}-rep-1`,
              replicateName: 'Bio Rep 1',
              replicateType: 'biological',
              seedsTested: obj.seedsTested,
              meanSeedlingLengthCm:
                typeof obj.meanSeedlingLengthCm === 'number'
                  ? obj.meanSeedlingLengthCm
                  : undefined,
              observations: obj.observations as DailyObservation[],
            },
          ],
        },
      ],
    };
  }

  return null;
}

export function normalizeStoredExperiments(rawList: unknown[]): Experiment[] {
  return rawList
    .map(normalizeExperimentRecord)
    .filter((exp): exp is Experiment => exp !== null);
}

/**
 * Sorts daily observations chronologically by day number (t_i).
 */
export function sortObservations(
  observations: DailyObservation[]
): DailyObservation[] {
  return [...observations].sort((a, b) => a.day - b.day);
}

/**
 * Calculates Time to 50% Germination (T₅₀, Coolbear et al. 1984 / Farooq et al. 2005)
 * by linear interpolation between adjacent observation days bracketing N_g / 2:
 *   T₅₀ = tᵢ + [((N_g / 2 - Nᵢ) × (tⱼ - tᵢ)) / (Nⱼ - Nᵢ)]
 */
export function calculateTimeTo50Germination(
  dailySeries: DailySeriesPoint[],
  totalGerminated: number
): number | null {
  if (totalGerminated <= 0 || dailySeries.length === 0) {
    return null;
  }

  const halfGerminated = totalGerminated / 2;
  let prevDay = 0;
  let prevCum = 0;

  for (const point of dailySeries) {
    if (point.cumulativeGerminated >= halfGerminated) {
      const deltaCum = point.cumulativeGerminated - prevCum;
      if (deltaCum > 0) {
        return (
          prevDay +
          ((halfGerminated - prevCum) * (point.day - prevDay)) / deltaCum
        );
      }
      return point.day;
    }
    prevDay = point.day;
    prevCum = point.cumulativeGerminated;
  }

  return null;
}

/**
 * Calculates Seedling Vigour Index I (Abdul-Baki & Anderson, 1973):
 *   SVI = Final Germination Percentage (GP%) × Mean Seedling Length (cm)
 */
export function calculateSeedlingVigourIndex(
  finalGerminationPercentage: number | null,
  meanSeedlingLengthCm?: number
): number | null {
  if (
    finalGerminationPercentage === null ||
    meanSeedlingLengthCm === undefined ||
    !Number.isFinite(meanSeedlingLengthCm) ||
    meanSeedlingLengthCm < 0
  ) {
    return null;
  }
  return finalGerminationPercentage * meanSeedlingLengthCm;
}

/**
 * Calculates all germination metrics independently for a single replicate.
 * Never pools observations across replicates.
 */
export function calculateReplicateMetrics(
  replicate: Replicate,
  durationDays: number
): GerminationMetrics {
  const sorted = sortObservations(replicate.observations);
  const observationDaysCount = sorted.length;
  const hasMissingObservations = observationDaysCount === 0;
  const isPartialDuration =
    observationDaysCount > 0 && observationDaysCount < durationDays;

  if (hasMissingObservations) {
    return {
      totalGerminated: null,
      observationDaysCount: 0,
      finalGerminationPercentage: null,
      meanGerminationTime: null,
      meanDailyGermination: null,
      germinationIndex: null,
      t50: null,
      seedlingVigourIndex: null,
      hasMissingObservations: true,
      isPartialDuration: true,
      dailySeries: [],
    };
  }

  let totalGerminated = 0;
  let weightedDaySum = 0;
  let germinationIndex = 0;
  const dailySeries: DailySeriesPoint[] = [];

  for (const obs of sorted) {
    const ni = obs.newlyGerminated;
    const ti = obs.day;

    totalGerminated += ni;
    weightedDaySum += ni * ti;
    germinationIndex += ti > 0 ? ni / ti : 0;

    dailySeries.push({
      day: ti,
      newlyGerminated: ni,
      cumulativeGerminated: totalGerminated,
      cumulativePercentage:
        replicate.seedsTested > 0
          ? (totalGerminated / replicate.seedsTested) * 100
          : 0,
    });
  }

  const finalGerminationPercentage =
    replicate.seedsTested > 0
      ? (totalGerminated / replicate.seedsTested) * 100
      : null;

  const meanGerminationTime =
    totalGerminated > 0 ? weightedDaySum / totalGerminated : null;

  const meanDailyGermination =
    observationDaysCount > 0 ? totalGerminated / observationDaysCount : null;

  const t50 = calculateTimeTo50Germination(dailySeries, totalGerminated);

  const seedlingVigourIndex = calculateSeedlingVigourIndex(
    finalGerminationPercentage,
    replicate.meanSeedlingLengthCm
  );

  return {
    totalGerminated,
    observationDaysCount,
    finalGerminationPercentage,
    meanGerminationTime,
    meanDailyGermination,
    germinationIndex,
    t50,
    seedlingVigourIndex,
    hasMissingObservations: false,
    isPartialDuration,
    dailySeries,
  };
}

/**
 * Computes arithmetic mean and sample standard deviation (n - 1 denominator)
 * across replicate-level values. Returns sd = null when n < 2.
 */
export function calculateMeanAndSd(
  values: Array<number | null | undefined>
): MetricSummary {
  const valid = values.filter(
    (v): v is number => typeof v === 'number' && Number.isFinite(v)
  );
  const n = valid.length;
  if (n === 0) {
    return { mean: null, sd: null, n: 0 };
  }

  const mean = valid.reduce((sum, v) => sum + v, 0) / n;
  if (n < 2) {
    return { mean, sd: null, n };
  }

  const variance =
    valid.reduce((acc, v) => acc + (v - mean) ** 2, 0) / (n - 1);
  return {
    mean,
    sd: Math.sqrt(variance),
    n,
  };
}

/**
 * Calculates treatment-level summary statistics (Mean ± SD) STRICTLY by
 * aggregating already-calculated biological replicate metrics.
 *
 * Scientific guarantees:
 * 1. Never pools raw observations across replicates to compute treatment metrics.
 * 2. Technical replicates are calculated individually for inspection, but
 *    excluded from biological Mean ± SD to prevent pseudoreplication.
 */
export function calculateTreatmentSummary(
  treatment: TreatmentGroup,
  durationDays: number
): TreatmentSummary {
  const replicateResults: ReplicateResultRow[] = treatment.replicates.map(
    (replicate) => ({
      replicate,
      metrics: calculateReplicateMetrics(replicate, durationDays),
    })
  );

  const biologicalRows = replicateResults.filter(
    (r) => r.replicate.replicateType === 'biological'
  );
  const technicalRows = replicateResults.filter(
    (r) => r.replicate.replicateType === 'technical'
  );

  const meansAndSd = {
    finalGerminationPercentage: calculateMeanAndSd(
      biologicalRows.map((r) => r.metrics.finalGerminationPercentage)
    ),
    meanGerminationTime: calculateMeanAndSd(
      biologicalRows.map((r) => r.metrics.meanGerminationTime)
    ),
    meanDailyGermination: calculateMeanAndSd(
      biologicalRows.map((r) => r.metrics.meanDailyGermination)
    ),
    germinationIndex: calculateMeanAndSd(
      biologicalRows.map((r) => r.metrics.germinationIndex)
    ),
    t50: calculateMeanAndSd(biologicalRows.map((r) => r.metrics.t50)),
    meanSeedlingLengthCm: calculateMeanAndSd(
      biologicalRows.map((r) => r.replicate.meanSeedlingLengthCm ?? null)
    ),
    seedlingVigourIndex: calculateMeanAndSd(
      biologicalRows.map((r) => r.metrics.seedlingVigourIndex)
    ),
  };

  // Daily cumulative germination curve averaged across biological replicate series
  const allDays = Array.from(
    new Set(
      biologicalRows.flatMap((r) => r.metrics.dailySeries.map((pt) => pt.day))
    )
  ).sort((a, b) => a - b);

  const dailyCurveSummary = allDays
    .map((day) => {
      const pcts = biologicalRows
        .map(
          (r) =>
            r.metrics.dailySeries.find((pt) => pt.day === day)
              ?.cumulativePercentage ?? null
        )
        .filter((v): v is number => v !== null);
      const summary = calculateMeanAndSd(pcts);
      if (summary.mean === null) return null;
      return {
        day,
        meanCumulativePercentage: summary.mean,
        sdCumulativePercentage: summary.sd,
        n: summary.n,
      };
    })
    .filter((pt): pt is NonNullable<typeof pt> => pt !== null);

  return {
    treatmentId: treatment.id,
    treatmentName: treatment.treatmentName,
    accessionId: treatment.accessionId,
    biologicalReplicateCount: biologicalRows.length,
    technicalReplicateCount: technicalRows.length,
    replicateResults,
    meansAndSd,
    dailyCurveSummary,
  };
}

/**
 * Validates Version 2 experiment draft across all treatments, replicates, and
 * daily germination observation rows.
 */
export function validateExperimentDraft(
  draft: ExperimentDraft
): ValidationResult {
  const errors: ValidationErrors = { treatmentErrors: {} };
  const warnings: string[] = [];

  if (!draft.experimentName.trim()) {
    errors.experimentName = 'Experiment name is required.';
  }
  if (!draft.species.trim()) {
    errors.species = 'Plant species is required.';
  }

  const durationDays = Number(draft.durationDays);
  const validDuration =
    draft.durationDays.trim() !== '' &&
    Number.isInteger(durationDays) &&
    durationDays >= 1 &&
    durationDays <= 365;
  if (!validDuration) {
    errors.durationDays =
      'Experimental duration must be a whole integer between 1 and 365 days.';
  }

  if (draft.treatments.length === 0) {
    errors.treatmentsGeneral =
      'At least one experimental treatment must be added.';
  }

  const seenTreatmentKeys = new Map<string, number[]>();
  let anyTreatmentHasErrors = false;

  draft.treatments.forEach((tr: TreatmentDraft, tIdx: number) => {
    const trErr: TreatmentValidationErrors = { replicateErrors: {} };

    if (!tr.treatmentName.trim()) {
      trErr.treatmentName = 'Treatment name is required.';
    }
    if (!tr.accessionId.trim()) {
      trErr.accessionId = 'Accession ID is required.';
    }

    if (tr.treatmentName.trim() && tr.accessionId.trim()) {
      const key = `${tr.treatmentName.trim().toLowerCase()}::${tr.accessionId.trim().toLowerCase()}`;
      const list = seenTreatmentKeys.get(key) ?? [];
      list.push(tIdx);
      seenTreatmentKeys.set(key, list);
    }

    if (tr.replicates.length === 0) {
      trErr.replicatesGeneral =
        'Each treatment requires at least one replicate.';
    }

    const bioCount = tr.replicates.filter(
      (r) => r.replicateType === 'biological'
    ).length;
    if (tr.replicates.length > 0 && bioCount === 0) {
      warnings.push(
        `${tr.treatmentName || `Treatment ${tIdx + 1}`} (${tr.accessionId || '—'}) has only technical replicates. Biological replicates are required to calculate treatment Mean ± SD.`
      );
    } else if (bioCount === 1) {
      warnings.push(
        `${tr.treatmentName || `Treatment ${tIdx + 1}`} (${tr.accessionId || '—'}) has only 1 biological replicate. Standard deviation (SD) requires n ≥ 2 biological replicates.`
      );
    }

    tr.replicates.forEach((rep: ReplicateDraft, rIdx: number) => {
      const repErr: TreatmentValidationErrors['replicateErrors'][number] = {
        rowErrors: {},
      };

      if (!rep.replicateName.trim()) {
        repErr.replicateName = 'Replicate label is required.';
      }

      const seedsTested = Number(rep.seedsTested);
      const validSeedsTested =
        rep.seedsTested.trim() !== '' &&
        Number.isInteger(seedsTested) &&
        seedsTested >= 1;
      if (!validSeedsTested) {
        repErr.seedsTested =
          'Seeds tested (N) must be a positive whole integer (≥ 1).';
      }

      const rawLength = rep.meanSeedlingLengthCm.trim();
      if (rawLength !== '') {
        const lengthVal = Number(rawLength);
        if (!Number.isFinite(lengthVal) || lengthVal < 0) {
          repErr.meanSeedlingLengthCm =
            'Mean seedling length must be a non-negative number (≥ 0 cm).';
        }
      }

      const seenDays = new Map<number, number[]>();
      let totalNewlyGerminated = 0;
      let hasInvalidRows = false;

      rep.observations.forEach((row, rowIdx) => {
        const rowErr: { day?: string; newlyGerminated?: string } = {};
        const rawDay = row.day.trim();
        const rawCount = row.newlyGerminated.trim();

        const dayNum = Number(rawDay);
        if (rawDay === '' || !Number.isInteger(dayNum) || dayNum < 1) {
          rowErr.day = 'Day number must be a positive integer (≥ 1).';
        } else if (validDuration && dayNum > durationDays) {
          rowErr.day = `Day ${dayNum} exceeds duration (${durationDays} d).`;
        } else {
          const existing = seenDays.get(dayNum) ?? [];
          existing.push(rowIdx);
          seenDays.set(dayNum, existing);
        }

        const countNum = Number(rawCount);
        if (rawCount === '' || !Number.isInteger(countNum) || countNum < 0) {
          rowErr.newlyGerminated =
            'Newly germinated count must be a non-negative integer (≥ 0).';
        } else {
          totalNewlyGerminated += countNum;
        }

        if (rowErr.day || rowErr.newlyGerminated) {
          repErr.rowErrors[rowIdx] = rowErr;
          hasInvalidRows = true;
        }
      });

      seenDays.forEach((indices, dayNum) => {
        if (indices.length > 1) {
          hasInvalidRows = true;
          indices.forEach((idx) => {
            repErr.rowErrors[idx] = {
              ...repErr.rowErrors[idx],
              day: `Duplicate entry for Day ${dayNum}.`,
            };
          });
        }
      });

      if (hasInvalidRows) {
        repErr.observationsGeneral =
          'One or more daily observations contain invalid day numbers, negative values, or duplicate days.';
      } else if (validSeedsTested && totalNewlyGerminated > seedsTested) {
        repErr.observationsGeneral = `Sum of newly germinated seeds (${totalNewlyGerminated}) exceeds seeds tested (${seedsTested}). Enter newly germinated seeds per day (nᵢ), not cumulative totals.`;
      }

      if (rep.observations.length === 0) {
        warnings.push(
          `${tr.treatmentName || `Treatment ${tIdx + 1}`} / ${rep.replicateName || `Rep ${rIdx + 1}`} has no observations yet and will show Missing.`
        );
      }

      const repHasErr = Boolean(
        repErr.replicateName ||
          repErr.seedsTested ||
          repErr.meanSeedlingLengthCm ||
          repErr.observationsGeneral
      );
      if (repHasErr) {
        trErr.replicateErrors[rIdx] = repErr;
        anyTreatmentHasErrors = true;
      }
    });

    const trHasErr = Boolean(
      trErr.treatmentName ||
        trErr.accessionId ||
        trErr.replicatesGeneral ||
        Object.keys(trErr.replicateErrors).length > 0
    );
    if (trHasErr) {
      errors.treatmentErrors[tIdx] = trErr;
      anyTreatmentHasErrors = true;
    }
  });

  seenTreatmentKeys.forEach((indices) => {
    if (indices.length > 1) {
      warnings.push(
        'Multiple treatment blocks share the same Treatment Name and Accession ID. Consider combining their replicates inside one treatment arm.'
      );
    }
  });

  const hasErrors = Boolean(
    errors.experimentName ||
      errors.species ||
      errors.durationDays ||
      errors.treatmentsGeneral ||
      anyTreatmentHasErrors
  );

  return {
    isValid: !hasErrors,
    errors,
    warnings,
  };
}

function escapeCSV(value: string | number | null | undefined): string {
  const str =
    value === null || value === undefined ? 'Missing' : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function formatStat(val: number | null, decimals: number, zeroNa = false): string {
  if (val === null) return zeroNa ? 'N/A' : 'Missing';
  return val.toFixed(decimals);
}

/**
 * Exports Treatment Summary Means ± SD (computed from biological replicates only).
 */
export function exportTreatmentSummaryCSV(experiments: Experiment[]): string {
  const headers = [
    'Experiment_Name',
    'Plant_Species',
    'Treatment_Name',
    'Accession_ID',
    'Duration_Days',
    'Biological_Replicates_n',
    'Technical_Replicates_Excluded_From_SD',
    'GP_Mean_Percent',
    'GP_SD_Percent',
    'MGT_Mean_Days',
    'MGT_SD_Days',
    'MDG_Mean_Seeds_Per_Day',
    'MDG_SD_Seeds_Per_Day',
    'GI_Mean',
    'GI_SD',
    'T50_Mean_Days',
    'T50_SD_Days',
    'Seedling_Length_Mean_cm',
    'Seedling_Length_SD_cm',
    'SVI_Mean',
    'SVI_SD',
  ];

  const rows: string[] = [];
  for (const exp of experiments) {
    for (const tr of exp.treatments) {
      const s = calculateTreatmentSummary(tr, exp.durationDays);
      const m = s.meansAndSd;
      rows.push(
        [
          exp.experimentName,
          exp.species,
          tr.treatmentName,
          tr.accessionId,
          exp.durationDays,
          s.biologicalReplicateCount,
          s.technicalReplicateCount,
          formatStat(m.finalGerminationPercentage.mean, 2),
          m.finalGerminationPercentage.sd !== null
            ? m.finalGerminationPercentage.sd.toFixed(2)
            : 'N/A',
          formatStat(m.meanGerminationTime.mean, 3, true),
          m.meanGerminationTime.sd !== null
            ? m.meanGerminationTime.sd.toFixed(3)
            : 'N/A',
          formatStat(m.meanDailyGermination.mean, 3),
          m.meanDailyGermination.sd !== null
            ? m.meanDailyGermination.sd.toFixed(3)
            : 'N/A',
          formatStat(m.germinationIndex.mean, 3),
          m.germinationIndex.sd !== null
            ? m.germinationIndex.sd.toFixed(3)
            : 'N/A',
          formatStat(m.t50.mean, 3, true),
          m.t50.sd !== null ? m.t50.sd.toFixed(3) : 'N/A',
          formatStat(m.meanSeedlingLengthCm.mean, 2),
          m.meanSeedlingLengthCm.sd !== null
            ? m.meanSeedlingLengthCm.sd.toFixed(2)
            : 'N/A',
          formatStat(m.seedlingVigourIndex.mean, 2),
          m.seedlingVigourIndex.sd !== null
            ? m.seedlingVigourIndex.sd.toFixed(2)
            : 'N/A',
        ]
          .map(escapeCSV)
          .join(',')
      );
    }
  }

  return [headers.join(','), ...rows].join('\n');
}

/**
 * Exports Replicate-Level Metrics (1 row per biological or technical replicate).
 */
export function exportReplicateLevelCSV(experiments: Experiment[]): string {
  const headers = [
    'Experiment_Name',
    'Plant_Species',
    'Treatment_Name',
    'Accession_ID',
    'Replicate_Name',
    'Replicate_Type',
    'Seeds_Tested',
    'Duration_Days',
    'Mean_Seedling_Length_cm',
    'Observation_Days',
    'Total_Germinated',
    'Final_Germination_Percent',
    'Mean_Germination_Time_Days',
    'Mean_Daily_Germination_Seeds_Per_Day',
    'Germination_Index',
    'T50_Days',
    'Seedling_Vigour_Index',
  ];

  const rows: string[] = [];
  for (const exp of experiments) {
    for (const tr of exp.treatments) {
      for (const rep of tr.replicates) {
        const m = calculateReplicateMetrics(rep, exp.durationDays);
        rows.push(
          [
            exp.experimentName,
            exp.species,
            tr.treatmentName,
            tr.accessionId,
            rep.replicateName,
            rep.replicateType,
            rep.seedsTested,
            exp.durationDays,
            rep.meanSeedlingLengthCm !== undefined
              ? rep.meanSeedlingLengthCm.toFixed(2)
              : 'Missing',
            m.observationDaysCount,
            m.totalGerminated,
            m.finalGerminationPercentage !== null
              ? m.finalGerminationPercentage.toFixed(2)
              : 'Missing',
            m.meanGerminationTime !== null
              ? m.meanGerminationTime.toFixed(3)
              : m.hasMissingObservations
                ? 'Missing'
                : 'N/A',
            m.meanDailyGermination !== null
              ? m.meanDailyGermination.toFixed(3)
              : 'Missing',
            m.germinationIndex !== null
              ? m.germinationIndex.toFixed(3)
              : 'Missing',
            m.t50 !== null
              ? m.t50.toFixed(3)
              : m.hasMissingObservations
                ? 'Missing'
                : 'N/A',
            m.seedlingVigourIndex !== null
              ? m.seedlingVigourIndex.toFixed(2)
              : 'Missing',
          ]
            .map(escapeCSV)
            .join(',')
        );
      }
    }
  }

  return [headers.join(','), ...rows].join('\n');
}

/**
 * Exports complete structured experiment data (long format: 1 row per daily
 * observation, or 1 row with blank observation fields if a replicate has no
 * observations yet), including experiment, treatment, replicate, daily counts,
 * cumulative germination, and replicate-level AOSA metrics.
 *
 * Column names are compatible with SeedLab's CSV importer for round-trip use.
 */
export function exportExperimentDataCSV(experiments: Experiment[]): string {
  const headers = [
    'Experiment_Name',
    'Plant_Species',
    'Created_At',
    'Duration_Days',
    'Treatment_Name',
    'Accession_ID',
    'Replicate_Name',
    'Replicate_Type',
    'Seeds_Tested',
    'Mean_Seedling_Length_cm',
    'Day',
    'Newly_Germinated',
    'Cumulative_Germinated',
    'Cumulative_Germination_Percent',
    'Replicate_Total_Germinated',
    'Replicate_Final_GP_Percent',
    'Replicate_MGT_Days',
    'Replicate_MDG_Seeds_Per_Day',
    'Replicate_GI',
    'Replicate_T50_Days',
    'Replicate_SVI',
  ];

  const rows: string[] = [];

  for (const exp of experiments) {
    for (const tr of exp.treatments) {
      for (const rep of tr.replicates) {
        const m = calculateReplicateMetrics(rep, exp.durationDays);
        const repMetricCells: Array<string | number | null> = [
          m.totalGerminated,
          m.finalGerminationPercentage !== null
            ? m.finalGerminationPercentage.toFixed(2)
            : 'Missing',
          m.meanGerminationTime !== null
            ? m.meanGerminationTime.toFixed(3)
            : m.hasMissingObservations
              ? 'Missing'
              : 'N/A',
          m.meanDailyGermination !== null
            ? m.meanDailyGermination.toFixed(3)
            : 'Missing',
          m.germinationIndex !== null
            ? m.germinationIndex.toFixed(3)
            : 'Missing',
          m.t50 !== null
            ? m.t50.toFixed(3)
            : m.hasMissingObservations
              ? 'Missing'
              : 'N/A',
          m.seedlingVigourIndex !== null
            ? m.seedlingVigourIndex.toFixed(2)
            : 'Missing',
        ];

        const baseCells: Array<string | number | null> = [
          exp.experimentName,
          exp.species,
          exp.createdAt,
          exp.durationDays,
          tr.treatmentName,
          tr.accessionId,
          rep.replicateName,
          rep.replicateType,
          rep.seedsTested,
          rep.meanSeedlingLengthCm !== undefined
            ? rep.meanSeedlingLengthCm.toFixed(2)
            : '',
        ];

        if (m.dailySeries.length === 0) {
          rows.push(
            [...baseCells, '', '', '', '', ...repMetricCells]
              .map(escapeCSV)
              .join(',')
          );
        } else {
          for (const pt of m.dailySeries) {
            rows.push(
              [
                ...baseCells,
                pt.day,
                pt.newlyGerminated,
                pt.cumulativeGerminated,
                pt.cumulativePercentage.toFixed(2),
                ...repMetricCells,
              ]
                .map(escapeCSV)
                .join(',')
            );
          }
        }
      }
    }
  }

  return [headers.join(','), ...rows].join('\n');
}
