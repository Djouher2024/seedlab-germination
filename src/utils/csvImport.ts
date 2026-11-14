import {
  ExperimentDraft,
  ObservationDraftRow,
  ReplicateDraft,
  ReplicateType,
  TreatmentDraft,
} from '../types/experiment';

export interface CsvImportResult {
  success: boolean;
  draft?: ExperimentDraft;
  error?: string;
  warnings: string[];
  summary?: {
    format: 'long' | 'wide';
    treatmentsCount: number;
    replicatesCount: number;
    observationsCount: number;
  };
}

/**
 * Parses raw CSV text into a 2D array of trimmed strings, handling BOM,
 * CRLF/LF line endings, quoted fields, and escaped double quotes ("").
 */
export function parseRawCsv(csvText: string): string[][] {
  const cleaned = csvText.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    const next = cleaned[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentField += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentField += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      currentRow.push(currentField.trim());
      currentField = '';
    } else if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && next === '\n') {
        i++;
      }
      currentRow.push(currentField.trim());
      if (currentRow.some((cell) => cell !== '')) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentField = '';
    } else {
      currentField += ch;
    }
  }

  currentRow.push(currentField.trim());
  if (currentRow.some((cell) => cell !== '')) {
    rows.push(currentRow);
  }

  return rows;
}

function normalizeHeader(header: string): string {
  return header
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function findColumnIndex(
  normalizedHeaders: string[],
  aliases: string[]
): number {
  for (const alias of aliases) {
    const idx = normalizedHeaders.indexOf(alias);
    if (idx !== -1) return idx;
  }
  return -1;
}

function parseWideDayHeader(rawHeader: string): number | null {
  const trimmed = rawHeader.trim();
  const match = trimmed.match(/^(?:day|d)[\s_-]*(\d+)$/i);
  if (!match) return null;
  const dayNum = Number(match[1]);
  return Number.isInteger(dayNum) && dayNum >= 1 ? dayNum : null;
}

function parseReplicateType(
  raw: string,
  rowNumber: number,
  warnings: string[]
): ReplicateType {
  const val = raw.trim().toLowerCase();
  if (val === '' || val === 'biological' || val === 'bio') {
    return 'biological';
  }
  if (val === 'technical' || val === 'tech') {
    return 'technical';
  }
  warnings.push(
    `Row ${rowNumber}: Unrecognized Replicate_Type "${raw}". Defaulted to "biological" — please verify.`
  );
  return 'biological';
}

/**
 * Parses a researcher's CSV file into an ExperimentDraft ready for the
 * New Experiment form. Automatically supports both:
 *  - Long format: one row per (Treatment, Accession, Replicate, Day, Newly_Germinated)
 *  - Wide format: one row per replicate with Day_1, Day_2, ... columns
 */
export function parseExperimentCsvToDraft(
  csvText: string,
  existingDraft: ExperimentDraft
): CsvImportResult {
  const rows = parseRawCsv(csvText);
  if (rows.length < 2) {
    return {
      success: false,
      error:
        'CSV file must contain a header row and at least one data row.',
      warnings: [],
    };
  }

  const rawHeaders = rows[0];
  const headers = rawHeaders.map(normalizeHeader);
  const warnings: string[] = [];

  const expNameIdx = findColumnIndex(headers, [
    'experiment_name',
    'experiment',
  ]);
  const speciesIdx = findColumnIndex(headers, [
    'plant_species',
    'species',
  ]);
  const durationIdx = findColumnIndex(headers, [
    'duration_days',
    'duration',
    'experimental_duration',
  ]);
  const treatmentIdx = findColumnIndex(headers, [
    'treatment_name',
    'treatment',
  ]);
  const accessionIdx = findColumnIndex(headers, [
    'accession_id',
    'accession',
    'accession_name',
  ]);
  const replicateIdx = findColumnIndex(headers, [
    'replicate_name',
    'replicate',
    'rep',
    'replicate_id',
  ]);
  const replicateTypeIdx = findColumnIndex(headers, [
    'replicate_type',
    'rep_type',
    'type',
  ]);
  const seedsIdx = findColumnIndex(headers, [
    'seeds_tested',
    'seeds',
    'total_seeds',
    'n',
  ]);
  const lengthIdx = findColumnIndex(headers, [
    'mean_seedling_length_cm',
    'seedling_length_cm',
    'seedling_length',
    'length_cm',
  ]);

  // Detect format: Long vs Wide
  const dayIdx = findColumnIndex(headers, ['day', 'day_number', 'ti']);
  const countIdx = findColumnIndex(headers, [
    'newly_germinated',
    'newly_germinated_seeds',
    'germinated_count',
    'germinated',
    'count',
    'ni',
  ]);

  const wideDayCols = rawHeaders
    .map((h, idx) => ({ idx, day: parseWideDayHeader(h) }))
    .filter((c): c is { idx: number; day: number } => c.day !== null);

  const isLong = dayIdx !== -1 && countIdx !== -1;
  const isWide = !isLong && wideDayCols.length > 0;

  if (!isLong && !isWide) {
    return {
      success: false,
      error:
        'Could not detect observation columns. Provide either "Day" and "Newly_Germinated" columns (long format) or "Day_1", "Day_2", ... columns (wide format).',
      warnings: [],
    };
  }

  if (treatmentIdx === -1) {
    warnings.push(
      'No "Treatment_Name" column found. Rows will be grouped under "Control" unless edited.'
    );
  }
  if (accessionIdx === -1) {
    warnings.push(
      'No "Accession_ID" column found. Accession ID will need to be filled before saving.'
    );
  }
  if (seedsIdx === -1) {
    warnings.push(
      'No "Seeds_Tested" column found. Defaulted to 50 seeds per replicate — verify before saving.'
    );
  }

  let parsedExpName = existingDraft.experimentName;
  let parsedSpecies = existingDraft.species;
  let parsedDuration = Number(existingDraft.durationDays) || 7;
  let maxObservedDay = 0;

  // Map key: `${treatmentName}:::${accessionId}` -> Treatment accumulator
  interface RepAcc {
    replicateName: string;
    replicateType: ReplicateType;
    seedsTested: string;
    meanSeedlingLengthCm: string;
    observations: ObservationDraftRow[];
  }
  interface TrAcc {
    treatmentName: string;
    accessionId: string;
    replicates: Map<string, RepAcc>;
  }

  const treatmentMap = new Map<string, TrAcc>();
  let totalObservationsCount = 0;
  let hasMultipleExpNames = false;
  let hasMultipleSpecies = false;
  let firstExpName = '';
  let firstSpecies = '';

  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    const rowNum = r + 1;

    if (expNameIdx !== -1 && row[expNameIdx]) {
      if (!firstExpName) {
        firstExpName = row[expNameIdx];
        parsedExpName = firstExpName;
      } else if (row[expNameIdx] !== firstExpName && !hasMultipleExpNames) {
        hasMultipleExpNames = true;
        warnings.push(
          `Multiple Experiment_Name values detected in CSV; using "${firstExpName}".`
        );
      }
    }

    if (speciesIdx !== -1 && row[speciesIdx]) {
      if (!firstSpecies) {
        firstSpecies = row[speciesIdx];
        parsedSpecies = firstSpecies;
      } else if (row[speciesIdx] !== firstSpecies && !hasMultipleSpecies) {
        hasMultipleSpecies = true;
        warnings.push(
          `Multiple Plant_Species values detected in CSV; using "${firstSpecies}".`
        );
      }
    }

    if (durationIdx !== -1 && row[durationIdx]) {
      const d = Number(row[durationIdx]);
      if (Number.isInteger(d) && d >= 1 && d <= 365) {
        parsedDuration = Math.max(parsedDuration, d);
      }
    }

    const treatmentName =
      treatmentIdx !== -1 && row[treatmentIdx]
        ? row[treatmentIdx]
        : 'Control';
    const accessionId =
      accessionIdx !== -1 && row[accessionIdx] ? row[accessionIdx] : '';

    const trKey = `${treatmentName.toLowerCase()}:::${accessionId.toLowerCase()}`;
    let trAcc = treatmentMap.get(trKey);
    if (!trAcc) {
      trAcc = {
        treatmentName,
        accessionId,
        replicates: new Map(),
      };
      treatmentMap.set(trKey, trAcc);
    }

    const replicateName =
      replicateIdx !== -1 && row[replicateIdx]
        ? row[replicateIdx]
        : isWide
          ? `Bio Rep ${trAcc.replicates.size + 1}`
          : 'Bio Rep 1';

    const replicateType =
      replicateTypeIdx !== -1 && row[replicateTypeIdx]
        ? parseReplicateType(row[replicateTypeIdx], rowNum, warnings)
        : 'biological';

    const repKey = `${replicateName.toLowerCase()}:::${replicateType}`;
    let repAcc = trAcc.replicates.get(repKey);
    if (!repAcc) {
      repAcc = {
        replicateName,
        replicateType,
        seedsTested:
          seedsIdx !== -1 && row[seedsIdx] !== undefined && row[seedsIdx] !== ''
            ? row[seedsIdx]
            : '50',
        meanSeedlingLengthCm:
          lengthIdx !== -1 && row[lengthIdx] !== undefined
            ? row[lengthIdx]
            : '',
        observations: [],
      };
      trAcc.replicates.set(repKey, repAcc);
    } else {
      // Update optional length if first row lacked it
      if (
        !repAcc.meanSeedlingLengthCm &&
        lengthIdx !== -1 &&
        row[lengthIdx]
      ) {
        repAcc.meanSeedlingLengthCm = row[lengthIdx];
      }
    }

    if (isLong) {
      const rawDay = row[dayIdx] ?? '';
      const rawCount = row[countIdx] ?? '';
      if (rawDay !== '' || rawCount !== '') {
        const dayNum = Number(rawDay);
        if (Number.isInteger(dayNum) && dayNum > maxObservedDay) {
          maxObservedDay = dayNum;
        }
        repAcc.observations.push({
          day: rawDay,
          newlyGerminated: rawCount === '' ? '0' : rawCount,
        });
        totalObservationsCount++;
      }
    } else {
      // Wide format
      for (const col of wideDayCols) {
        const cell = row[col.idx];
        if (cell !== undefined && cell !== '') {
          if (col.day > maxObservedDay) {
            maxObservedDay = col.day;
          }
          repAcc.observations.push({
            day: String(col.day),
            newlyGerminated: cell,
          });
          totalObservationsCount++;
        }
      }
    }
  }

  if (treatmentMap.size === 0) {
    return {
      success: false,
      error: 'No valid treatment or replicate rows were found in the CSV.',
      warnings,
    };
  }

  const finalDuration = Math.min(
    365,
    Math.max(parsedDuration, maxObservedDay, 1)
  );

  const now = Date.now();
  let tSeq = 0;
  let rSeq = 0;
  let totalReplicatesCount = 0;

  const treatments: TreatmentDraft[] = Array.from(treatmentMap.values()).map(
    (trAcc) => {
      tSeq++;
      const replicates: ReplicateDraft[] = Array.from(
        trAcc.replicates.values()
      ).map((repAcc) => {
        rSeq++;
        totalReplicatesCount++;
        const sortedObs = [...repAcc.observations].sort(
          (a, b) => Number(a.day) - Number(b.day)
        );
        return {
          id: `rep-csv-${now}-${rSeq}`,
          replicateName: repAcc.replicateName,
          replicateType: repAcc.replicateType,
          seedsTested: repAcc.seedsTested,
          meanSeedlingLengthCm: repAcc.meanSeedlingLengthCm,
          observations: sortedObs,
        };
      });

      return {
        id: `tr-csv-${now}-${tSeq}`,
        treatmentName: trAcc.treatmentName,
        accessionId: trAcc.accessionId,
        replicates,
      };
    }
  );

  return {
    success: true,
    warnings,
    summary: {
      format: isLong ? 'long' : 'wide',
      treatmentsCount: treatments.length,
      replicatesCount: totalReplicatesCount,
      observationsCount: totalObservationsCount,
    },
    draft: {
      ...existingDraft,
      experimentName: parsedExpName,
      species: parsedSpecies,
      durationDays: String(finalDuration),
      treatments,
    },
  };
}

/**
 * Generates a ready-to-edit CSV template in long format demonstrating
 * multiple treatments, accessions, biological replicates, and daily counts (n_i).
 */
export function generateCsvImportTemplate(): string {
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
    'Day',
    'Newly_Germinated',
  ];

  const sampleRows = [
    ['Salt Stress Germination Trial', 'Triticum aestivum', 'Control (H2O)', 'PI-51842', 'Bio Rep 1', 'biological', '50', '5', '13.2', '1', '4'],
    ['Salt Stress Germination Trial', 'Triticum aestivum', 'Control (H2O)', 'PI-51842', 'Bio Rep 1', 'biological', '50', '5', '13.2', '2', '20'],
    ['Salt Stress Germination Trial', 'Triticum aestivum', 'Control (H2O)', 'PI-51842', 'Bio Rep 1', 'biological', '50', '5', '13.2', '3', '18'],
    ['Salt Stress Germination Trial', 'Triticum aestivum', 'Control (H2O)', 'PI-51842', 'Bio Rep 1', 'biological', '50', '5', '13.2', '4', '4'],
    ['Salt Stress Germination Trial', 'Triticum aestivum', 'Control (H2O)', 'PI-51842', 'Bio Rep 1', 'biological', '50', '5', '13.2', '5', '1'],
    ['Salt Stress Germination Trial', 'Triticum aestivum', 'Control (H2O)', 'PI-51842', 'Bio Rep 2', 'biological', '50', '5', '12.8', '1', '5'],
    ['Salt Stress Germination Trial', 'Triticum aestivum', 'Control (H2O)', 'PI-51842', 'Bio Rep 2', 'biological', '50', '5', '12.8', '2', '18'],
    ['Salt Stress Germination Trial', 'Triticum aestivum', 'Control (H2O)', 'PI-51842', 'Bio Rep 2', 'biological', '50', '5', '12.8', '3', '17'],
    ['Salt Stress Germination Trial', 'Triticum aestivum', 'Control (H2O)', 'PI-51842', 'Bio Rep 2', 'biological', '50', '5', '12.8', '4', '5'],
    ['Salt Stress Germination Trial', 'Triticum aestivum', 'Control (H2O)', 'PI-51842', 'Bio Rep 2', 'biological', '50', '5', '12.8', '5', '0'],
    ['Salt Stress Germination Trial', 'Triticum aestivum', '150 mM NaCl', 'PI-51842', 'Bio Rep 1', 'biological', '50', '5', '7.9', '1', '0'],
    ['Salt Stress Germination Trial', 'Triticum aestivum', '150 mM NaCl', 'PI-51842', 'Bio Rep 1', 'biological', '50', '5', '7.9', '2', '6'],
    ['Salt Stress Germination Trial', 'Triticum aestivum', '150 mM NaCl', 'PI-51842', 'Bio Rep 1', 'biological', '50', '5', '7.9', '3', '14'],
    ['Salt Stress Germination Trial', 'Triticum aestivum', '150 mM NaCl', 'PI-51842', 'Bio Rep 1', 'biological', '50', '5', '7.9', '4', '9'],
    ['Salt Stress Germination Trial', 'Triticum aestivum', '150 mM NaCl', 'PI-51842', 'Bio Rep 1', 'biological', '50', '5', '7.9', '5', '3'],
    ['Salt Stress Germination Trial', 'Triticum aestivum', '150 mM NaCl', 'PI-51842', 'Bio Rep 2', 'biological', '50', '5', '8.1', '1', '0'],
    ['Salt Stress Germination Trial', 'Triticum aestivum', '150 mM NaCl', 'PI-51842', 'Bio Rep 2', 'biological', '50', '5', '8.1', '2', '5'],
    ['Salt Stress Germination Trial', 'Triticum aestivum', '150 mM NaCl', 'PI-51842', 'Bio Rep 2', 'biological', '50', '5', '8.1', '3', '12'],
    ['Salt Stress Germination Trial', 'Triticum aestivum', '150 mM NaCl', 'PI-51842', 'Bio Rep 2', 'biological', '50', '5', '8.1', '4', '10'],
    ['Salt Stress Germination Trial', 'Triticum aestivum', '150 mM NaCl', 'PI-51842', 'Bio Rep 2', 'biological', '50', '5', '8.1', '5', '4'],
  ];

  return [headers.join(','), ...sampleRows.map((r) => r.join(','))].join('\n');
}
