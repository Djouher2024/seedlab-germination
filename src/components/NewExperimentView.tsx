import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarPlus,
  CopyPlus,
  Info,
  Layers,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import {
  createEmptyReplicateDraft,
  createEmptyTreatmentDraft,
} from '../App';
import {
  Experiment,
  ExperimentDraft,
  Replicate,
  ReplicateDraft,
  ReplicateType,
  TreatmentDraft,
  TreatmentGroup,
} from '../types/experiment';
import {
  calculateReplicateMetrics,
  calculateTreatmentSummary,
  validateExperimentDraft,
} from '../utils/germinationCalculations';
import { CsvUploadInput } from './CsvUploadInput';

interface NewExperimentViewProps {
  draft: ExperimentDraft;
  onDraftChange: (draft: ExperimentDraft) => void;
  onSaveExperiment: (experiment: Experiment) => void;
  onCancelEdit: () => void;
}

const SPECIES_LIST = [
  'Arabidopsis thaliana',
  'Triticum aestivum',
  'Oryza sativa',
  'Zea mays',
  'Solanum lycopersicum',
  'Glycine max',
  'Brassica napus',
];

function formatMeanSd(
  mean: number | null,
  sd: number | null,
  decimals: number,
  suffix = ''
): string {
  if (mean === null) return 'Missing';
  const mStr = `${mean.toFixed(decimals)}${suffix}`;
  if (sd === null) return mStr;
  return `${mStr} ± ${sd.toFixed(decimals)}`;
}

export const NewExperimentView: React.FC<NewExperimentViewProps> = ({
  draft,
  onDraftChange,
  onSaveExperiment,
  onCancelEdit,
}) => {
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [activeTreatmentIdx, setActiveTreatmentIdx] = useState(0);
  const [activeRepIdx, setActiveRepIdx] = useState(0);
  const [csvResetCounter, setCsvResetCounter] = useState(0);

  const safeTrIdx = Math.min(
    activeTreatmentIdx,
    Math.max(0, draft.treatments.length - 1)
  );
  const activeTreatment = draft.treatments[safeTrIdx];
  const safeRepIdx = activeTreatment
    ? Math.min(activeRepIdx, Math.max(0, activeTreatment.replicates.length - 1))
    : 0;
  const activeReplicate = activeTreatment?.replicates[safeRepIdx];

  const validation = useMemo(() => validateExperimentDraft(draft), [draft]);

  // Running cumulative sum strictly for the active replicate
  const runningTotals = useMemo(() => {
    if (!activeReplicate) return { cumulativeByIdx: {}, total: 0 };

    const parsedRows = activeReplicate.observations.map((row, idx) => ({
      idx,
      day: Number(row.day),
      count: Number(row.newlyGerminated),
    }));

    const validSorted = parsedRows
      .filter(
        (r) =>
          Number.isInteger(r.day) &&
          r.day >= 1 &&
          Number.isInteger(r.count) &&
          r.count >= 0
      )
      .sort((a, b) => a.day - b.day);

    const cumulativeByIdx: Record<number, number> = {};
    let running = 0;
    for (const r of validSorted) {
      running += r.count;
      cumulativeByIdx[r.idx] = running;
    }

    return { cumulativeByIdx, total: running };
  }, [activeReplicate]);

  // Helper to convert a ReplicateDraft into a Replicate for live preview
  const toPreviewReplicate = (rep: ReplicateDraft): Replicate | null => {
    const N = Number(rep.seedsTested);
    if (!Number.isInteger(N) || N < 1) return null;

    const validObs = rep.observations
      .map((r) => ({
        day: Number(r.day),
        newlyGerminated: Number(r.newlyGerminated),
      }))
      .filter(
        (o) =>
          Number.isInteger(o.day) &&
          o.day >= 1 &&
          Number.isInteger(o.newlyGerminated) &&
          o.newlyGerminated >= 0
      );

    const rawLength = rep.meanSeedlingLengthCm.trim();
    const parsedLength = rawLength !== '' ? Number(rawLength) : undefined;
    const validLength =
      parsedLength !== undefined &&
      Number.isFinite(parsedLength) &&
      parsedLength >= 0
        ? parsedLength
        : undefined;

    return {
      id: rep.id,
      replicateName: rep.replicateName || 'Replicate',
      replicateType: rep.replicateType,
      seedsTested: N,
      meanSeedlingLengthCm: validLength,
      observations: validObs,
    };
  };

  const liveReplicateMetrics = useMemo(() => {
    const D = Number(draft.durationDays);
    if (!activeReplicate || !Number.isInteger(D) || D < 1) return null;
    const parsedRep = toPreviewReplicate(activeReplicate);
    if (!parsedRep) return null;
    return calculateReplicateMetrics(parsedRep, D);
  }, [activeReplicate, draft.durationDays]);

  const liveTreatmentSummary = useMemo(() => {
    const D = Number(draft.durationDays);
    if (!activeTreatment || !Number.isInteger(D) || D < 1) return null;
    const parsedReps = activeTreatment.replicates
      .map(toPreviewReplicate)
      .filter((r): r is Replicate => r !== null);

    const group: TreatmentGroup = {
      id: activeTreatment.id,
      treatmentName: activeTreatment.treatmentName || 'Treatment',
      accessionId: activeTreatment.accessionId || 'Accession',
      replicates: parsedReps,
    };
    return calculateTreatmentSummary(group, D);
  }, [activeTreatment, draft.durationDays]);

  // Treatment mutators
  const updateTreatment = (
    tIdx: number,
    updater: (tr: TreatmentDraft) => TreatmentDraft
  ) => {
    onDraftChange({
      ...draft,
      treatments: draft.treatments.map((tr, i) => (i === tIdx ? updater(tr) : tr)),
    });
  };

  const handleAddTreatment = () => {
    const nextIdx = draft.treatments.length + 1;
    const baseAccession = draft.treatments[0]?.accessionId ?? '';
    const newTr = createEmptyTreatmentDraft(nextIdx);
    newTr.accessionId = baseAccession;
    onDraftChange({
      ...draft,
      treatments: [...draft.treatments, newTr],
    });
    setActiveTreatmentIdx(draft.treatments.length);
    setActiveRepIdx(0);
  };

  const handleDuplicateTreatmentForAccession = () => {
    if (!activeTreatment) return;
    const newTr: TreatmentDraft = {
      ...activeTreatment,
      id: `tr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      accessionId: '',
      replicates: activeTreatment.replicates.map((rep, idx) => ({
        id: `rep-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
        replicateName: rep.replicateName,
        replicateType: rep.replicateType,
        seedsTested: rep.seedsTested,
        meanSeedlingLengthCm: '',
        observations: rep.observations.map((o) => ({
          day: o.day,
          newlyGerminated: '0',
        })),
      })),
    };
    onDraftChange({
      ...draft,
      treatments: [...draft.treatments, newTr],
    });
    setActiveTreatmentIdx(draft.treatments.length);
    setActiveRepIdx(0);
  };

  const handleRemoveTreatment = (tIdx: number) => {
    if (draft.treatments.length <= 1) return;
    const next = draft.treatments.filter((_, i) => i !== tIdx);
    onDraftChange({ ...draft, treatments: next });
    setActiveTreatmentIdx(Math.max(0, Math.min(safeTrIdx, next.length - 1)));
    setActiveRepIdx(0);
  };

  // Replicate mutators
  const updateActiveReplicate = (
    updater: (rep: ReplicateDraft) => ReplicateDraft
  ) => {
    updateTreatment(safeTrIdx, (tr) => ({
      ...tr,
      replicates: tr.replicates.map((r, i) =>
        i === safeRepIdx ? updater(r) : r
      ),
    }));
  };

  const handleAddReplicate = (type: ReplicateType) => {
    if (!activeTreatment) return;
    const sameTypeCount = activeTreatment.replicates.filter(
      (r) => r.replicateType === type
    ).length;
    const newRep = createEmptyReplicateDraft(sameTypeCount + 1, type);
    if (activeReplicate) {
      newRep.seedsTested = activeReplicate.seedsTested;
    }
    const nextLen = activeTreatment.replicates.length;
    updateTreatment(safeTrIdx, (tr) => ({
      ...tr,
      replicates: [...tr.replicates, newRep],
    }));
    setActiveRepIdx(nextLen);
  };

  const handleRemoveReplicate = (rIdx: number) => {
    if (!activeTreatment || activeTreatment.replicates.length <= 1) return;
    const nextLen = activeTreatment.replicates.length - 1;
    updateTreatment(safeTrIdx, (tr) => ({
      ...tr,
      replicates: tr.replicates.filter((_, i) => i !== rIdx),
    }));
    setActiveRepIdx(Math.max(0, Math.min(safeRepIdx, nextLen - 1)));
  };

  // Observation mutators
  const handleAddObservation = () => {
    if (!activeReplicate) return;
    const usedDays = activeReplicate.observations
      .map((r) => Number(r.day))
      .filter((d) => Number.isInteger(d) && d >= 1);
    const maxDay = usedDays.length > 0 ? Math.max(...usedDays) : 0;
    const durationLimit = Number(draft.durationDays) || 30;
    const nextDay = Math.min(maxDay + 1, Math.max(1, durationLimit));

    updateActiveReplicate((rep) => ({
      ...rep,
      observations: [
        ...rep.observations,
        { day: String(nextDay), newlyGerminated: '0' },
      ],
    }));
  };

  const handlePopulateDurationDays = () => {
    if (!activeReplicate) return;
    const D = Number(draft.durationDays);
    if (!Number.isInteger(D) || D < 1 || D > 60) return;

    const existingMap = new Map<number, string>();
    activeReplicate.observations.forEach((row) => {
      const d = Number(row.day);
      if (Number.isInteger(d) && d >= 1 && d <= D && !existingMap.has(d)) {
        existingMap.set(d, row.newlyGerminated);
      }
    });

    const generated = Array.from({ length: D }, (_, i) => {
      const dayNum = i + 1;
      return {
        day: String(dayNum),
        newlyGerminated: existingMap.get(dayNum) ?? '0',
      };
    });

    updateActiveReplicate((rep) => ({ ...rep, observations: generated }));
  };

  const handleUpdateObsRow = (
    rowIdx: number,
    field: 'day' | 'newlyGerminated',
    value: string
  ) => {
    updateActiveReplicate((rep) => ({
      ...rep,
      observations: rep.observations.map((row, i) =>
        i === rowIdx ? { ...row, [field]: value } : row
      ),
    }));
  };

  const handleRemoveObsRow = (rowIdx: number) => {
    updateActiveReplicate((rep) => ({
      ...rep,
      observations: rep.observations.filter((_, i) => i !== rowIdx),
    }));
  };

  const handleReset = () => {
    setHasSubmitted(false);
    setActiveTreatmentIdx(0);
    setActiveRepIdx(0);
    setCsvResetCounter((c) => c + 1);
    onCancelEdit();
  };

  const handleCsvDraftPopulated = (
    nextDraft: ExperimentDraft,
    hasValidationErrors: boolean
  ) => {
    onDraftChange(nextDraft);
    setActiveTreatmentIdx(0);
    setActiveRepIdx(0);
    setHasSubmitted(hasValidationErrors);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setHasSubmitted(true);
    if (!validation.isValid) return;

    const saved: Experiment = {
      id: draft.id ?? `exp-${Date.now()}`,
      experimentName: draft.experimentName.trim(),
      species: draft.species.trim(),
      durationDays: Number(draft.durationDays.trim()),
      isExample: false,
      createdAt: new Date().toISOString(),
      treatments: draft.treatments.map((tr) => ({
        id: tr.id,
        treatmentName: tr.treatmentName.trim(),
        accessionId: tr.accessionId.trim(),
        replicates: tr.replicates.map((rep) => {
          const rawLength = rep.meanSeedlingLengthCm.trim();
          const parsedLength =
            rawLength !== '' && Number.isFinite(Number(rawLength))
              ? Number(rawLength)
              : undefined;

          return {
            id: rep.id,
            replicateName: rep.replicateName.trim(),
            replicateType: rep.replicateType,
            seedsTested: Number(rep.seedsTested.trim()),
            ...(parsedLength !== undefined
              ? { meanSeedlingLengthCm: parsedLength }
              : {}),
            observations: rep.observations
              .map((row) => ({
                day: Number(row.day.trim()),
                newlyGerminated: Number(row.newlyGerminated.trim()),
              }))
              .sort((a, b) => a.day - b.day),
          };
        }),
      })),
    };

    setHasSubmitted(false);
    setActiveTreatmentIdx(0);
    setActiveRepIdx(0);
    onSaveExperiment(saved);
  };

  const activeTrErr = validation.errors.treatmentErrors[safeTrIdx];
  const activeRepErr = activeTrErr?.replicateErrors[safeRepIdx];

  const seedsTestedNum = Number(activeReplicate?.seedsTested ?? 0);
  const exceedsTested =
    Number.isInteger(seedsTestedNum) &&
    seedsTestedNum >= 1 &&
    runningTotals.total > seedsTestedNum;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {draft.id ? 'Edit Germination Experiment' : 'New Experiment'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Configure multiple treatments and accessions, and record replicate-level daily germination observations.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{draft.id ? 'Cancel Edit' : 'Reset Form'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Main Form Column */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-6 lg:col-span-8"
        >
          <CsvUploadInput
            draft={draft}
            onDraftPopulated={handleCsvDraftPopulated}
            resetCounter={csvResetCounter}
          />

          {/* Section 1: Experiment Setup */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="border-b border-slate-100 pb-3 text-base font-semibold text-slate-900">
              1. Experiment Metadata
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700">
                  Experiment Name *
                  <input
                    type="text"
                    value={draft.experimentName}
                    onChange={(e) =>
                      onDraftChange({ ...draft, experimentName: e.target.value })
                    }
                    placeholder="e.g., Wheat PEG-6000 Osmotic Germination Screen"
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#166534] focus:bg-white focus:outline-none"
                  />
                </label>
                {hasSubmitted && validation.errors.experimentName && (
                  <p className="mt-1 text-xs text-rose-600">
                    {validation.errors.experimentName}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Plant Species *
                  <input
                    type="text"
                    list="seedlab-species-list"
                    value={draft.species}
                    onChange={(e) =>
                      onDraftChange({ ...draft, species: e.target.value })
                    }
                    placeholder="e.g., Triticum aestivum"
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#166534] focus:bg-white focus:outline-none"
                  />
                </label>
                <datalist id="seedlab-species-list">
                  {SPECIES_LIST.map((sp) => (
                    <option key={sp} value={sp} />
                  ))}
                </datalist>
                {hasSubmitted && validation.errors.species && (
                  <p className="mt-1 text-xs text-rose-600">
                    {validation.errors.species}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Experimental Duration (Days) *
                  <input
                    type="number"
                    min={1}
                    max={365}
                    step={1}
                    value={draft.durationDays}
                    onChange={(e) =>
                      onDraftChange({ ...draft, durationDays: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3.5 py-2 font-mono text-sm text-slate-900 focus:border-[#166534] focus:bg-white focus:outline-none"
                  />
                </label>
                {hasSubmitted && validation.errors.durationDays && (
                  <p className="mt-1 text-xs text-rose-600">
                    {validation.errors.durationDays}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Section 2: Treatments & Accession Arms */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
                  <Layers className="h-4 w-4 text-[#166534]" />
                  <span>2. Treatments & Accessions</span>
                </h2>
                <p className="text-xs text-slate-500">
                  Add multiple treatments or replicate an existing treatment across different plant accessions.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleDuplicateTreatmentForAccession}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <CopyPlus className="h-3.5 w-3.5" />
                  <span>Clone for Accession</span>
                </button>
                <button
                  type="button"
                  onClick={handleAddTreatment}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-1.5 text-xs font-semibold text-[#14532D] hover:bg-[#DCFCE7]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Treatment</span>
                </button>
              </div>
            </div>

            {/* Treatment Tabs */}
            <div className="mt-4 flex flex-wrap gap-2">
              {draft.treatments.map((tr, idx) => {
                const isSelected = idx === safeTrIdx;
                const hasErr =
                  hasSubmitted && Boolean(validation.errors.treatmentErrors[idx]);
                const bioCount = tr.replicates.filter(
                  (r) => r.replicateType === 'biological'
                ).length;
                return (
                  <button
                    key={tr.id}
                    type="button"
                    onClick={() => {
                      setActiveTreatmentIdx(idx);
                      setActiveRepIdx(0);
                    }}
                    className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                      isSelected
                        ? 'border-[#166534] bg-[#ECFDF5] text-[#14532D]'
                        : hasErr
                          ? 'border-rose-300 bg-rose-50 text-rose-700'
                          : 'border-slate-200 bg-[#F8FAFC] text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span>
                      {tr.treatmentName.trim() || `Treatment ${idx + 1}`}
                      {tr.accessionId.trim() ? ` (${tr.accessionId.trim()})` : ''}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500">
                      n={bioCount}
                    </span>
                  </button>
                );
              })}
            </div>

            {activeTreatment && (
              <div className="mt-5 space-y-5 border-t border-slate-100 pt-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Treatment Name *
                      <input
                        type="text"
                        value={activeTreatment.treatmentName}
                        onChange={(e) =>
                          updateTreatment(safeTrIdx, (tr) => ({
                            ...tr,
                            treatmentName: e.target.value,
                          }))
                        }
                        placeholder="e.g., Control (H2O) or 15% PEG-6000"
                        className="mt-1.5 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#166534] focus:bg-white focus:outline-none"
                      />
                    </label>
                    {hasSubmitted && activeTrErr?.treatmentName && (
                      <p className="mt-1 text-xs text-rose-600">
                        {activeTrErr.treatmentName}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="flex items-end gap-2">
                      <label className="block flex-1 text-xs font-medium text-slate-700">
                        Accession ID *
                        <input
                          type="text"
                          value={activeTreatment.accessionId}
                          onChange={(e) =>
                            updateTreatment(safeTrIdx, (tr) => ({
                              ...tr,
                              accessionId: e.target.value,
                            }))
                          }
                          placeholder="e.g., PI-51842 or Col-0"
                          className="mt-1.5 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#166534] focus:bg-white focus:outline-none"
                        />
                      </label>
                      {draft.treatments.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveTreatment(safeTrIdx)}
                          aria-label="Remove treatment"
                          className="mb-0.5 rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                    {hasSubmitted && activeTrErr?.accessionId && (
                      <p className="mt-1 text-xs text-rose-600">
                        {activeTrErr.accessionId}
                      </p>
                    )}
                  </div>
                </div>

                {/* Biological vs Technical Replicates Explanation */}
                <div className="flex items-start gap-2.5 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3 text-xs leading-relaxed text-[#14532D]">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#166534]" />
                  <div>
                    <strong>Biological vs. Technical Replicates:</strong>{' '}
                    <strong>Biological replicates</strong> (independent dishes or seed lots) are used to calculate treatment Means ± SD.{' '}
                    <strong>Technical replicates</strong> (repeated counts or sub-samples of the same dish) are scored individually for quality control and excluded from biological SD to avoid pseudoreplication.
                  </div>
                </div>

                {/* Replicate Selector & Add Buttons */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-700">
                      Replicates in this Treatment ({activeTreatment.replicates.length})
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleAddReplicate('biological')}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-1.5 text-xs font-semibold text-[#14532D] hover:bg-[#DCFCE7]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Biological Replicate</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAddReplicate('technical')}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Technical Replicate</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {activeTreatment.replicates.map((rep, rIdx) => {
                      const isSel = rIdx === safeRepIdx;
                      const repHasErr =
                        hasSubmitted &&
                        Boolean(activeTrErr?.replicateErrors[rIdx]);
                      return (
                        <button
                          key={rep.id}
                          type="button"
                          onClick={() => setActiveRepIdx(rIdx)}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                            isSel
                              ? 'border-[#14532D] bg-[#14532D] text-white'
                              : repHasErr
                                ? 'border-rose-300 bg-rose-50 text-rose-700'
                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <span>{rep.replicateName.trim() || `Rep ${rIdx + 1}`}</span>
                          <span
                            className={`font-mono text-[10px] ${
                              isSel
                                ? 'text-[#BBF7D0]'
                                : rep.replicateType === 'biological'
                                  ? 'text-[#166534]'
                                  : 'text-slate-400'
                            }`}
                          >
                            [{rep.replicateType === 'biological' ? 'Bio' : 'Tech'}]
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Active Replicate Editor */}
                {activeReplicate && (
                  <div className="rounded-xl border border-slate-200 bg-[#F8FAFC]/70 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                      <h3 className="text-sm font-semibold text-slate-900">
                        Replicate Setup & Daily Germination Counts (nᵢ)
                      </h3>
                      {activeTreatment.replicates.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveReplicate(safeRepIdx)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Remove Replicate</span>
                        </button>
                      )}
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-700">
                          Replicate Label *
                          <input
                            type="text"
                            value={activeReplicate.replicateName}
                            onChange={(e) =>
                              updateActiveReplicate((r) => ({
                                ...r,
                                replicateName: e.target.value,
                              }))
                            }
                            placeholder="e.g., Bio Rep 1"
                            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#166534] focus:outline-none"
                          />
                        </label>
                        {hasSubmitted && activeRepErr?.replicateName && (
                          <p className="mt-1 text-xs text-rose-600">
                            {activeRepErr.replicateName}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-700">
                          Replicate Type *
                          <select
                            value={activeReplicate.replicateType}
                            onChange={(e) =>
                              updateActiveReplicate((r) => ({
                                ...r,
                                replicateType: e.target.value as ReplicateType,
                              }))
                            }
                            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#166534] focus:outline-none"
                          >
                            <option value="biological">
                              Biological (for Mean ± SD)
                            </option>
                            <option value="technical">
                              Technical (QA only)
                            </option>
                          </select>
                        </label>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-700">
                          Seeds Tested (N) *
                          <input
                            type="number"
                            min={1}
                            step={1}
                            value={activeReplicate.seedsTested}
                            onChange={(e) =>
                              updateActiveReplicate((r) => ({
                                ...r,
                                seedsTested: e.target.value,
                              }))
                            }
                            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-[#166534] focus:outline-none"
                          />
                        </label>
                        {hasSubmitted && activeRepErr?.seedsTested && (
                          <p className="mt-1 text-xs text-rose-600">
                            {activeRepErr.seedsTested}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-700">
                          Seedling Length (cm)
                          <input
                            type="number"
                            min={0}
                            step="0.1"
                            value={activeReplicate.meanSeedlingLengthCm}
                            onChange={(e) =>
                              updateActiveReplicate((r) => ({
                                ...r,
                                meanSeedlingLengthCm: e.target.value,
                              }))
                            }
                            placeholder="Optional"
                            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-[#166534] focus:outline-none"
                          />
                        </label>
                        {(hasSubmitted ||
                          activeReplicate.meanSeedlingLengthCm.trim() !== '') &&
                          activeRepErr?.meanSeedlingLengthCm && (
                            <p className="mt-1 text-xs text-rose-600">
                              {activeRepErr.meanSeedlingLengthCm}
                            </p>
                          )}
                      </div>
                    </div>

                    {/* Daily Observations Toolbar */}
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs text-slate-600">
                        Enter <strong>newly germinated seeds (nᵢ)</strong> per day — never cumulative counts.
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={handlePopulateDurationDays}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <CalendarPlus className="h-3.5 w-3.5" />
                          <span>Generate Days 1–{draft.durationDays || 'N'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleAddObservation}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#BBF7D0] bg-white px-3 py-1.5 text-xs font-semibold text-[#14532D] hover:bg-[#F0FDF4]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add Day</span>
                        </button>
                      </div>
                    </div>

                    {/* Observation Rows */}
                    <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-white">
                      {activeReplicate.observations.length === 0 ? (
                        <div className="px-4 py-6 text-center text-xs text-slate-500">
                          No observations recorded for this replicate yet.
                        </div>
                      ) : (
                        <table className="w-full border-collapse text-left text-sm">
                          <thead>
                            <tr className="border-b border-slate-200 bg-[#F8FAFC] text-xs font-medium text-slate-600">
                              <th className="px-3 py-2">Day (tᵢ)</th>
                              <th className="px-3 py-2">Newly Germinated (nᵢ)</th>
                              <th className="px-3 py-2 text-right">
                                Running Cumulative
                              </th>
                              <th className="px-3 py-2 text-right">Remove</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {activeReplicate.observations.map((row, rIdx) => {
                              const rowErr = hasSubmitted
                                ? activeRepErr?.rowErrors[rIdx]
                                : undefined;
                              const cumVal = runningTotals.cumulativeByIdx[rIdx];
                              return (
                                <tr key={rIdx} className="align-top">
                                  <td className="px-3 py-2">
                                    <input
                                      type="number"
                                      min={1}
                                      step={1}
                                      value={row.day}
                                      onChange={(e) =>
                                        handleUpdateObsRow(
                                          rIdx,
                                          'day',
                                          e.target.value
                                        )
                                      }
                                      aria-label={`Day number row ${rIdx + 1}`}
                                      className={`w-24 rounded-lg border px-2.5 py-1.5 font-mono text-sm focus:outline-none ${
                                        rowErr?.day
                                          ? 'border-rose-400 bg-rose-50 text-rose-800'
                                          : 'border-slate-200 bg-[#F8FAFC] text-slate-900 focus:border-[#166534] focus:bg-white'
                                      }`}
                                    />
                                    {rowErr?.day && (
                                      <p className="mt-1 text-[11px] text-rose-600">
                                        {rowErr.day}
                                      </p>
                                    )}
                                  </td>
                                  <td className="px-3 py-2">
                                    <input
                                      type="number"
                                      min={0}
                                      step={1}
                                      value={row.newlyGerminated}
                                      onChange={(e) =>
                                        handleUpdateObsRow(
                                          rIdx,
                                          'newlyGerminated',
                                          e.target.value
                                        )
                                      }
                                      aria-label={`Newly germinated row ${rIdx + 1}`}
                                      className={`w-32 rounded-lg border px-2.5 py-1.5 font-mono text-sm focus:outline-none ${
                                        rowErr?.newlyGerminated
                                          ? 'border-rose-400 bg-rose-50 text-rose-800'
                                          : 'border-slate-200 bg-[#F8FAFC] text-slate-900 focus:border-[#166534] focus:bg-white'
                                      }`}
                                    />
                                    {rowErr?.newlyGerminated && (
                                      <p className="mt-1 text-[11px] text-rose-600">
                                        {rowErr.newlyGerminated}
                                      </p>
                                    )}
                                  </td>
                                  <td className="px-3 py-3 text-right font-mono text-xs text-slate-600">
                                    {cumVal !== undefined
                                      ? `${cumVal} / ${activeReplicate.seedsTested || '—'}`
                                      : '—'}
                                  </td>
                                  <td className="px-3 py-2 text-right">
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveObsRow(rIdx)}
                                      aria-label={`Remove observation row ${rIdx + 1}`}
                                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      )}
                    </div>

                    {(hasSubmitted || exceedsTested) &&
                      activeRepErr?.observationsGeneral && (
                        <div className="mt-3 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                          <span>{activeRepErr.observationsGeneral}</span>
                        </div>
                      )}

                    <div className="mt-3 text-right font-mono text-xs text-slate-600">
                      Replicate Total Germinated:{' '}
                      <span
                        className={`font-semibold ${
                          exceedsTested ? 'text-rose-600' : 'text-[#14532D]'
                        }`}
                      >
                        {runningTotals.total} / {activeReplicate.seedsTested || '—'}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {hasSubmitted && !validation.isValid && (
              <div className="mt-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Please fix the highlighted validation errors across your experiment metadata, treatments, or replicates before saving.
                </span>
              </div>
            )}

            {validation.warnings.length > 0 && (
              <div className="mt-4 space-y-1 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
                {validation.warnings.slice(0, 3).map((w, i) => (
                  <div key={i}>{w}</div>
                ))}
              </div>
            )}

            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
              <div className="text-xs text-slate-500">
                {draft.treatments.length} treatment(s) ·{' '}
                {draft.treatments.reduce(
                  (sum, t) => sum + t.replicates.length,
                  0
                )}{' '}
                total replicate(s)
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-[#14532D] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#166534]"
              >
                <Save className="h-4 w-4" />
                <span>{draft.id ? 'Update Experiment' : 'Save Experiment'}</span>
              </button>
            </div>
          </section>
        </form>

        {/* Right Live Preview Column */}
        <aside className="space-y-5 lg:col-span-4">
          {/* Active Replicate Live Metrics */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-base font-semibold text-slate-900">
              Active Replicate Metrics
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {activeReplicate
                ? `${activeReplicate.replicateName || 'Replicate'} (${activeReplicate.replicateType})`
                : 'Select a replicate'}
            </p>

            <div className="mt-4 space-y-3">
              <div className="flex items-baseline justify-between border-b border-slate-100 pb-2.5">
                <span className="text-xs font-medium text-slate-700">
                  Final Germination (%)
                </span>
                <span className="font-mono text-lg font-bold text-[#14532D]">
                  {liveReplicateMetrics?.finalGerminationPercentage !== null &&
                  liveReplicateMetrics?.finalGerminationPercentage !== undefined
                    ? `${liveReplicateMetrics.finalGerminationPercentage.toFixed(1)}%`
                    : 'Missing'}
                </span>
              </div>

              <div className="flex items-baseline justify-between border-b border-slate-100 pb-2.5">
                <span className="text-xs font-medium text-slate-700">
                  Mean Germination Time (MGT)
                </span>
                <span className="font-mono text-lg font-bold text-slate-900">
                  {liveReplicateMetrics?.meanGerminationTime !== null &&
                  liveReplicateMetrics?.meanGerminationTime !== undefined
                    ? `${liveReplicateMetrics.meanGerminationTime.toFixed(2)} d`
                    : liveReplicateMetrics?.hasMissingObservations
                      ? 'Missing'
                      : 'N/A'}
                </span>
              </div>

              <div className="flex items-baseline justify-between border-b border-slate-100 pb-2.5">
                <span className="text-xs font-medium text-slate-700">
                  Mean Daily Germination (MDG)
                </span>
                <span className="font-mono text-lg font-bold text-slate-900">
                  {liveReplicateMetrics?.meanDailyGermination !== null &&
                  liveReplicateMetrics?.meanDailyGermination !== undefined
                    ? `${liveReplicateMetrics.meanDailyGermination.toFixed(2)} /d`
                    : 'Missing'}
                </span>
              </div>

              <div className="flex items-baseline justify-between border-b border-slate-100 pb-2.5">
                <span className="text-xs font-medium text-slate-700">
                  Germination Index (GI)
                </span>
                <span className="font-mono text-lg font-bold text-[#166534]">
                  {liveReplicateMetrics?.germinationIndex !== null &&
                  liveReplicateMetrics?.germinationIndex !== undefined
                    ? liveReplicateMetrics.germinationIndex.toFixed(2)
                    : 'Missing'}
                </span>
              </div>

              <div className="flex items-baseline justify-between border-b border-slate-100 pb-2.5">
                <span className="text-xs font-medium text-slate-700">
                  Time to 50% Germ. (T₅₀)
                </span>
                <span className="font-mono text-lg font-bold text-slate-900">
                  {liveReplicateMetrics?.t50 !== null &&
                  liveReplicateMetrics?.t50 !== undefined
                    ? `${liveReplicateMetrics.t50.toFixed(2)} d`
                    : liveReplicateMetrics?.hasMissingObservations
                      ? 'Missing'
                      : 'N/A'}
                </span>
              </div>

              <div className="flex items-baseline justify-between">
                <span className="text-xs font-medium text-slate-700">
                  Seedling Vigour Index (SVI)
                </span>
                <span className="font-mono text-lg font-bold text-[#14532D]">
                  {liveReplicateMetrics?.seedlingVigourIndex !== null &&
                  liveReplicateMetrics?.seedlingVigourIndex !== undefined
                    ? liveReplicateMetrics.seedlingVigourIndex.toFixed(1)
                    : 'Missing'}
                </span>
              </div>
            </div>
          </div>

          {/* Active Treatment Biological Mean ± SD */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-base font-semibold text-slate-900">
              Treatment Biological Mean ± SD
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {activeTreatment?.treatmentName.trim() || 'Active Treatment'} (
              {activeTreatment?.accessionId.trim() || 'Accession'}) ·{' '}
              <span className="font-mono">
                n = {liveTreatmentSummary?.biologicalReplicateCount ?? 0} bio.
              </span>
            </p>

            {liveTreatmentSummary &&
            liveTreatmentSummary.biologicalReplicateCount > 0 ? (
              <div className="mt-4 space-y-2.5 text-xs">
                <div className="flex items-baseline justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-600">GP% Mean ± SD</span>
                  <span className="font-mono font-semibold text-[#14532D]">
                    {formatMeanSd(
                      liveTreatmentSummary.meansAndSd.finalGerminationPercentage
                        .mean,
                      liveTreatmentSummary.meansAndSd.finalGerminationPercentage
                        .sd,
                      1,
                      '%'
                    )}
                  </span>
                </div>
                <div className="flex items-baseline justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-600">MGT Mean ± SD</span>
                  <span className="font-mono font-semibold text-slate-900">
                    {formatMeanSd(
                      liveTreatmentSummary.meansAndSd.meanGerminationTime.mean,
                      liveTreatmentSummary.meansAndSd.meanGerminationTime.sd,
                      2,
                      ' d'
                    )}
                  </span>
                </div>
                <div className="flex items-baseline justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-600">GI Mean ± SD</span>
                  <span className="font-mono font-semibold text-slate-900">
                    {formatMeanSd(
                      liveTreatmentSummary.meansAndSd.germinationIndex.mean,
                      liveTreatmentSummary.meansAndSd.germinationIndex.sd,
                      2
                    )}
                  </span>
                </div>
                <div className="flex items-baseline justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-600">T₅₀ Mean ± SD</span>
                  <span className="font-mono font-semibold text-slate-900">
                    {formatMeanSd(
                      liveTreatmentSummary.meansAndSd.t50.mean,
                      liveTreatmentSummary.meansAndSd.t50.sd,
                      2,
                      ' d'
                    )}
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-slate-600">SVI Mean ± SD</span>
                  <span className="font-mono font-semibold text-[#14532D]">
                    {formatMeanSd(
                      liveTreatmentSummary.meansAndSd.seedlingVigourIndex.mean,
                      liveTreatmentSummary.meansAndSd.seedlingVigourIndex.sd,
                      1
                    )}
                  </span>
                </div>
              </div>
            ) : (
              <div className="mt-4 rounded-lg border border-dashed border-slate-200 bg-[#F8FAFC] p-3 text-xs text-slate-500">
                Add at least one biological replicate to compute treatment Mean ± SD.
              </div>
            )}

            <p className="mt-4 border-t border-slate-100 pt-3 text-[11px] leading-relaxed text-slate-500">
              Treatment means average individual biological replicate metrics—raw observations are never pooled.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
