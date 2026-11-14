import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  ChevronDown,
  Database,
  Download,
  FileSpreadsheet,
  Info,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ErrorBar,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Experiment,
  MetricSummary,
  TreatmentSummary,
} from '../types/experiment';
import {
  calculateTreatmentSummary,
  CHART_PALETTE,
  exportExperimentDataCSV,
  exportReplicateLevelCSV,
  exportTreatmentSummaryCSV,
} from '../utils/germinationCalculations';
import { EnrichedTreatmentRow, ResultTable } from './ResultTable';

interface GerminationAnalysisViewProps {
  experiments: Experiment[];
  onEditExperiment: (experiment: Experiment) => void;
  onDeleteExperiment: (id: string) => void;
  onLoadExampleData: () => void;
  onClearAll: () => void;
  onNavigateNew: () => void;
}

type MetricKey =
  | 'finalGerminationPercentage'
  | 'meanGerminationTime'
  | 'meanDailyGermination'
  | 'germinationIndex'
  | 't50'
  | 'seedlingVigourIndex';

const METRIC_META: Record<
  MetricKey,
  { label: string; unit: string; decimals: number }
> = {
  finalGerminationPercentage: {
    label: 'Final Germination Percentage (GP%)',
    unit: '%',
    decimals: 1,
  },
  meanGerminationTime: {
    label: 'Mean Germination Time (MGT)',
    unit: 'days',
    decimals: 2,
  },
  meanDailyGermination: {
    label: 'Mean Daily Germination (MDG)',
    unit: 'seeds/d',
    decimals: 2,
  },
  germinationIndex: {
    label: 'Germination Index (GI)',
    unit: 'index',
    decimals: 2,
  },
  t50: {
    label: 'Time to 50% Germination (T₅₀)',
    unit: 'days',
    decimals: 2,
  },
  seedlingVigourIndex: {
    label: 'Seedling Vigour Index (SVI)',
    unit: 'GP% × cm',
    decimals: 1,
  },
};

function downloadCSVFile(csv: string, filename: string) {
  // Prepend UTF-8 BOM so Microsoft Excel and external spreadsheets preserve UTF-8 symbols
  const blob = new Blob(['\uFEFF' + csv], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function slugifyFilename(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'experiment'
  );
}

function getMetricStat(
  summary: TreatmentSummary,
  key: MetricKey
): MetricSummary {
  return summary.meansAndSd[key];
}

export const GerminationAnalysisView: React.FC<GerminationAnalysisViewProps> = ({
  experiments,
  onEditExperiment,
  onDeleteExperiment,
  onLoadExampleData,
  onClearAll,
  onNavigateNew,
}) => {
  const [speciesFilter, setSpeciesFilter] = useState('all');
  const [accessionFilter, setAccessionFilter] = useState('all');
  const [treatmentFilter, setTreatmentFilter] = useState('all');
  const [chartMode, setChartMode] = useState<
    'bar' | 'accession' | 'cumulative'
  >('bar');
  const [selectedMetric, setSelectedMetric] = useState<MetricKey>(
    'finalGerminationPercentage'
  );
  const [showIndividualReps, setShowIndividualReps] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [exportScope, setExportScope] = useState<'filtered' | 'all'>('filtered');
  const [exportFeedback, setExportFeedback] = useState<{
    filename: string;
    label: string;
    rowCount: number;
  } | null>(null);
  const exportMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!exportMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        exportMenuRef.current &&
        !exportMenuRef.current.contains(e.target as Node)
      ) {
        setExportMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setExportMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [exportMenuOpen]);

  const speciesOptions = useMemo(
    () => Array.from(new Set(experiments.map((e) => e.species))).sort(),
    [experiments]
  );

  const accessionOptions = useMemo(
    () =>
      Array.from(
        new Set(
          experiments.flatMap((e) => e.treatments.map((t) => t.accessionId))
        )
      )
        .filter(Boolean)
        .sort(),
    [experiments]
  );

  const treatmentOptions = useMemo(
    () =>
      Array.from(
        new Set(
          experiments.flatMap((e) => e.treatments.map((t) => t.treatmentName))
        )
      )
        .filter(Boolean)
        .sort(),
    [experiments]
  );

  // Flatten and filter at the (Experiment, Treatment) level so accession/treatment comparisons work cleanly
  const enrichedRows: EnrichedTreatmentRow[] = useMemo(() => {
    const items: EnrichedTreatmentRow[] = [];
    let colorIdx = 0;

    for (const exp of experiments) {
      if (speciesFilter !== 'all' && exp.species !== speciesFilter) continue;
      for (const treatment of exp.treatments) {
        if (
          accessionFilter !== 'all' &&
          treatment.accessionId !== accessionFilter
        ) {
          continue;
        }
        if (
          treatmentFilter !== 'all' &&
          treatment.treatmentName !== treatmentFilter
        ) {
          continue;
        }
        items.push({
          exp,
          treatment,
          summary: calculateTreatmentSummary(treatment, exp.durationDays),
          color: CHART_PALETTE[colorIdx % CHART_PALETTE.length],
        });
        colorIdx++;
      }
    }

    return items;
  }, [experiments, speciesFilter, accessionFilter, treatmentFilter]);

  const filteredExperimentsForExport: Experiment[] = useMemo(() => {
    const byExp = new Map<string, Experiment>();
    for (const row of enrichedRows) {
      const existing = byExp.get(row.exp.id);
      if (existing) {
        existing.treatments.push(row.treatment);
      } else {
        byExp.set(row.exp.id, {
          ...row.exp,
          treatments: [row.treatment],
        });
      }
    }
    return Array.from(byExp.values());
  }, [enrichedRows]);

  // Data for Comparative Bar Chart with Error Bars (± SD)
  const comparativeBarData = useMemo(() => {
    return enrichedRows
      .map(({ exp, treatment, summary, color }) => {
        const stat = getMetricStat(summary, selectedMetric);
        if (stat.mean === null) return null;
        return {
          id: treatment.id,
          label: `${treatment.treatmentName} (${treatment.accessionId})`,
          experimentName: exp.experimentName,
          mean: Number(stat.mean.toFixed(3)),
          sdError: stat.sd !== null ? Number(stat.sd.toFixed(3)) : 0,
          sdRaw: stat.sd,
          n: stat.n,
          color,
        };
      })
      .filter((d): d is NonNullable<typeof d> => d !== null);
  }, [enrichedRows, selectedMetric]);

  // Data for Accession Comparison Grouped Bar Chart (Treatment on X-axis, Accession bars ± SD)
  const filteredAccessions = useMemo(
    () =>
      Array.from(
        new Set(enrichedRows.map((r) => r.treatment.accessionId))
      ).sort(),
    [enrichedRows]
  );

  const accessionGroupedData = useMemo(() => {
    const treatmentNames = Array.from(
      new Set(enrichedRows.map((r) => r.treatment.treatmentName))
    );

    return treatmentNames.map((trName) => {
      const row: Record<string, string | number | null> = {
        treatmentName: trName,
      };
      for (const acc of filteredAccessions) {
        const match = enrichedRows.find(
          (r) =>
            r.treatment.treatmentName === trName &&
            r.treatment.accessionId === acc
        );
        if (match) {
          const stat = getMetricStat(match.summary, selectedMetric);
          row[acc] = stat.mean !== null ? Number(stat.mean.toFixed(3)) : null;
          row[`${acc}_sd`] =
            stat.sd !== null ? Number(stat.sd.toFixed(3)) : 0;
          row[`${acc}_n`] = stat.n;
        }
      }
      return row;
    });
  }, [enrichedRows, filteredAccessions, selectedMetric]);

  // Data for Cumulative Germination Time-Course (Mean ± optionally individual bio reps)
  const plottableCumulative = useMemo(
    () => enrichedRows.filter((r) => r.summary.dailyCurveSummary.length > 0),
    [enrichedRows]
  );

  const cumulativeChartData = useMemo(() => {
    if (plottableCumulative.length === 0) return [];
    const maxDay = Math.max(
      1,
      ...plottableCumulative.flatMap((r) =>
        r.summary.dailyCurveSummary.map((d) => d.day)
      )
    );

    const rows: Array<Record<string, number | string | null>> = [];
    for (let day = 1; day <= maxDay; day++) {
      const row: Record<string, number | string | null> = {
        dayLabel: `Day ${day}`,
      };
      plottableCumulative.forEach(({ treatment, summary }) => {
        const pt = summary.dailyCurveSummary.find((p) => p.day === day);
        row[treatment.id] = pt
          ? Number(pt.meanCumulativePercentage.toFixed(1))
          : null;

        if (showIndividualReps) {
          summary.replicateResults
            .filter((repRow) => repRow.replicate.replicateType === 'biological')
            .forEach(({ replicate, metrics }) => {
              const rPt = metrics.dailySeries.find((p) => p.day === day);
              row[replicate.id] = rPt
                ? Number(rPt.cumulativePercentage.toFixed(1))
                : null;
            });
        }
      });
      rows.push(row);
    }
    return rows;
  }, [plottableCumulative, showIndividualReps]);

  const hasActiveFilters =
    speciesFilter !== 'all' ||
    accessionFilter !== 'all' ||
    treatmentFilter !== 'all';

  const exportTargetExperiments = useMemo(() => {
    if (!hasActiveFilters || exportScope === 'all') {
      return experiments;
    }
    return filteredExperimentsForExport;
  }, [hasActiveFilters, exportScope, experiments, filteredExperimentsForExport]);

  const exportTargetCounts = useMemo(() => {
    const treatmentsCount = exportTargetExperiments.reduce(
      (sum, e) => sum + e.treatments.length,
      0
    );
    const replicatesCount = exportTargetExperiments.reduce(
      (sum, e) =>
        sum + e.treatments.reduce((tSum, t) => tSum + t.replicates.length, 0),
      0
    );
    return {
      experimentsCount: exportTargetExperiments.length,
      treatmentsCount,
      replicatesCount,
    };
  }, [exportTargetExperiments]);

  const triggerExport = (
    csv: string,
    filename: string,
    label: string
  ) => {
    downloadCSVFile(csv, filename);
    const lineCount = Math.max(0, csv.split('\n').length - 1);
    setExportFeedback({ filename, label, rowCount: lineCount });
    setExportMenuOpen(false);
  };

  const handleExportCompleteCSV = () => {
    if (exportTargetExperiments.length === 0) return;
    const csv = exportExperimentDataCSV(exportTargetExperiments);
    const dateStr = new Date().toISOString().slice(0, 10);
    const filename =
      exportTargetExperiments.length === 1
        ? `seedlab-${slugifyFilename(exportTargetExperiments[0].experimentName)}-${dateStr}.csv`
        : `seedlab-experiment-data-${dateStr}.csv`;
    triggerExport(csv, filename, 'Complete Experiment Data');
  };

  const handleExportReplicatesCSV = () => {
    if (exportTargetExperiments.length === 0) return;
    const csv = exportReplicateLevelCSV(exportTargetExperiments);
    triggerExport(
      csv,
      `seedlab-replicates-${new Date().toISOString().slice(0, 10)}.csv`,
      'Replicate-Level Metrics'
    );
  };

  const handleExportSummaryCSV = () => {
    if (exportTargetExperiments.length === 0) return;
    const csv = exportTreatmentSummaryCSV(exportTargetExperiments);
    triggerExport(
      csv,
      `seedlab-treatment-summary-${new Date().toISOString().slice(0, 10)}.csv`,
      'Treatment Summary (Means ± SD)'
    );
  };

  const handleExportSingleExperiment = (exp: Experiment) => {
    const csv = exportExperimentDataCSV([exp]);
    const dateStr = new Date().toISOString().slice(0, 10);
    const filename = `seedlab-${slugifyFilename(exp.experimentName)}-${dateStr}.csv`;
    triggerExport(csv, filename, exp.experimentName);
  };

  const metricMeta = METRIC_META[selectedMetric];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Germination Analysis
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Replicate-level metrics, biological Means ± SD, comparative error-bar charts, and accession comparison.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onLoadExampleData}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2 text-xs font-semibold text-[#14532D] hover:bg-[#DCFCE7]"
          >
            <Database className="h-3.5 w-3.5" />
            <span>Load Example Data</span>
          </button>

          <div className="relative" ref={exportMenuRef}>
            <button
              type="button"
              onClick={() => setExportMenuOpen((prev) => !prev)}
              disabled={experiments.length === 0}
              aria-expanded={exportMenuOpen}
              aria-haspopup="menu"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 shadow-xs transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5 text-[#166534]" />
              <span>Export to CSV</span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-slate-400 transition-transform ${
                  exportMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {exportMenuOpen && (
              <div
                role="menu"
                aria-label="Export to CSV options"
                className="absolute right-0 z-30 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-3 shadow-lg"
              >
                <div className="border-b border-slate-100 pb-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-900">
                      Export Experiment Data
                    </span>
                    <span className="font-mono text-[11px] text-slate-500">
                      {exportTargetCounts.treatmentsCount} tr ·{' '}
                      {exportTargetCounts.replicatesCount} rep
                    </span>
                  </div>

                  {hasActiveFilters && (
                    <div className="mt-2 flex items-center gap-1 rounded-lg bg-slate-100 p-0.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setExportScope('filtered')}
                        className={`flex-1 rounded-md px-2 py-1 font-medium transition-colors ${
                          exportScope === 'filtered'
                            ? 'bg-white text-[#14532D] shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Filtered ({filteredExperimentsForExport.length} exp)
                      </button>
                      <button
                        type="button"
                        onClick={() => setExportScope('all')}
                        className={`flex-1 rounded-md px-2 py-1 font-medium transition-colors ${
                          exportScope === 'all'
                            ? 'bg-white text-[#14532D] shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        All Data ({experiments.length} exp)
                      </button>
                    </div>
                  )}
                </div>

                <div className="mt-2 space-y-1">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleExportCompleteCSV}
                    disabled={exportTargetExperiments.length === 0}
                    className="flex w-full items-start gap-2.5 rounded-lg p-2 text-left transition-colors hover:bg-[#F0FDF4] disabled:opacity-40"
                  >
                    <FileSpreadsheet className="mt-0.5 h-4 w-4 shrink-0 text-[#166534]" />
                    <div>
                      <div className="text-xs font-semibold text-slate-900">
                        Complete Experiment Data (.csv)
                      </div>
                      <div className="text-[11px] leading-snug text-slate-500">
                        Treatments, accessions, replicates, daily germination counts, cumulative %, and AOSA metrics.
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleExportReplicatesCSV}
                    disabled={exportTargetExperiments.length === 0}
                    className="flex w-full items-start gap-2.5 rounded-lg p-2 text-left transition-colors hover:bg-slate-50 disabled:opacity-40"
                  >
                    <Download className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                    <div>
                      <div className="text-xs font-semibold text-slate-900">
                        Replicate-Level Metrics (.csv)
                      </div>
                      <div className="text-[11px] leading-snug text-slate-500">
                        1 row per biological/technical replicate with GP%, MGT, MDG, GI, T₅₀, and SVI.
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleExportSummaryCSV}
                    disabled={exportTargetExperiments.length === 0}
                    className="flex w-full items-start gap-2.5 rounded-lg p-2 text-left transition-colors hover:bg-slate-50 disabled:opacity-40"
                  >
                    <Download className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                    <div>
                      <div className="text-xs font-semibold text-slate-900">
                        Treatment Summary Means ± SD (.csv)
                      </div>
                      <div className="text-[11px] leading-snug text-slate-500">
                        1 row per treatment arm aggregated across biological replicates only.
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            )}
          </div>

          {experiments.length > 0 && !confirmClear && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear All</span>
            </button>
          )}
          {confirmClear && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onClearAll();
                  setConfirmClear(false);
                }}
                className="rounded-lg bg-rose-600 px-3 py-2 text-xs font-medium text-white hover:bg-rose-700"
              >
                Confirm Clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {experiments.length === 0 ? (
        <section className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-10 text-center">
          <h2 className="text-lg font-semibold text-slate-900">
            No Experimental Records to Analyze
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600">
            Record a multi-treatment experiment with biological replicates or load the verified Version 2 example dataset to inspect error-bar comparisons and accession differences.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={onNavigateNew}
              className="inline-flex items-center gap-2 rounded-lg bg-[#14532D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#166534]"
            >
              <Plus className="h-4 w-4" />
              <span>New Experiment</span>
            </button>
            <button
              type="button"
              onClick={onLoadExampleData}
              className="inline-flex items-center gap-2 rounded-lg border border-[#BBF7D0] bg-white px-4 py-2 text-sm font-semibold text-[#14532D] hover:bg-[#F0FDF4]"
            >
              <Database className="h-4 w-4" />
              <span>Load Example Data</span>
            </button>
          </div>
        </section>
      ) : (
        <>
          {exportFeedback && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-2.5 text-xs text-[#14532D]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#166534]" />
                <span>
                  Exported <strong>{exportFeedback.label}</strong> as{' '}
                  <span className="font-mono font-semibold">
                    {exportFeedback.filename}
                  </span>{' '}
                  ({exportFeedback.rowCount} data{' '}
                  {exportFeedback.rowCount === 1 ? 'row' : 'rows'}).
                </span>
              </div>
              <button
                type="button"
                onClick={() => setExportFeedback(null)}
                aria-label="Dismiss export confirmation"
                className="rounded p-1 text-[#166534] hover:bg-[#DCFCE7]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Scientific Methodology Notice */}
          <div className="flex items-start gap-2.5 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3 text-xs leading-relaxed text-[#14532D]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#166534]" />
            <div>
              <strong>Replicate-Level Methodology:</strong> Germination metrics are calculated separately for each replicate. Treatment Means ± sample SD (n − 1) aggregate <strong>biological replicates only</strong> (never pooled raw observations; technical replicates are excluded). Descriptive statistics are reported without automated hypothesis tests (ANOVA / t-tests) unless an experimental statistical design is defined.
            </div>
          </div>

          {/* Filter & Chart Mode Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-3.5">
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
                <span>Species</span>
                <select
                  value={speciesFilter}
                  onChange={(e) => setSpeciesFilter(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:border-[#166534] focus:outline-none"
                >
                  <option value="all">All Species</option>
                  {speciesOptions.map((sp) => (
                    <option key={sp} value={sp}>
                      {sp}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
                <span>Accession</span>
                <select
                  value={accessionFilter}
                  onChange={(e) => setAccessionFilter(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:border-[#166534] focus:outline-none"
                >
                  <option value="all">All Accessions</option>
                  {accessionOptions.map((acc) => (
                    <option key={acc} value={acc}>
                      {acc}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
                <span>Treatment</span>
                <select
                  value={treatmentFilter}
                  onChange={(e) => setTreatmentFilter(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:border-[#166534] focus:outline-none"
                >
                  <option value="all">All Treatments</option>
                  {treatmentOptions.map((tr) => (
                    <option key={tr} value={tr}>
                      {tr}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setChartMode('bar')}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  chartMode === 'bar'
                    ? 'bg-white text-[#14532D] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Comparative Bar (± SD)
              </button>
              <button
                type="button"
                onClick={() => setChartMode('accession')}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  chartMode === 'accession'
                    ? 'bg-white text-[#14532D] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Compare Accessions (± SD)
              </button>
              <button
                type="button"
                onClick={() => setChartMode('cumulative')}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  chartMode === 'cumulative'
                    ? 'bg-white text-[#14532D] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Cumulative Curve (%)
              </button>
            </div>
          </div>

          {/* Chart Section */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
                  <BarChart3 className="h-4 w-4 text-[#166534]" />
                  <span>
                    {chartMode === 'bar'
                      ? `Comparative Bar Chart — ${metricMeta.label}`
                      : chartMode === 'accession'
                        ? `Accession Comparison by Treatment — ${metricMeta.label}`
                        : 'Cumulative Germination Time-Course (Biological Mean)'}
                  </span>
                </h2>
                <p className="text-xs text-slate-500">
                  {chartMode === 'cumulative'
                    ? 'Biological replicate mean cumulative germination (%) across observation days.'
                    : 'Bars show biological replicate Means; error bars indicate ±1 sample SD (n ≥ 2 biological replicates).'}
                </p>
              </div>

              {chartMode === 'cumulative' ? (
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={showIndividualReps}
                    onChange={(e) => setShowIndividualReps(e.target.checked)}
                    className="rounded border-slate-300 text-[#14532D] focus:ring-[#166534]"
                  />
                  <span>Overlay individual biological replicates</span>
                </label>
              ) : (
                <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
                  <span>Metric</span>
                  <select
                    value={selectedMetric}
                    onChange={(e) =>
                      setSelectedMetric(e.target.value as MetricKey)
                    }
                    className="rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-slate-900 focus:border-[#166534] focus:outline-none"
                  >
                    {(Object.keys(METRIC_META) as MetricKey[]).map((key) => (
                      <option key={key} value={key}>
                        {METRIC_META[key].label}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>

            {chartMode === 'bar' && (
              <>
                {comparativeBarData.length === 0 ? (
                  <div className="flex h-[260px] items-center justify-center rounded-lg border border-dashed border-slate-200 bg-[#F8FAFC] text-sm text-slate-500">
                    No biological replicate values available for {metricMeta.label} under current filters.
                  </div>
                ) : (
                  <div className="h-[340px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={comparativeBarData}
                        margin={{ top: 18, right: 24, left: 8, bottom: 32 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="#E2E8F0"
                          vertical={false}
                        />
                        <XAxis
                          dataKey="label"
                          tick={{ fontSize: 11, fill: '#475569' }}
                          axisLine={{ stroke: '#CBD5E1' }}
                          interval={0}
                          angle={comparativeBarData.length > 4 ? -14 : 0}
                          textAnchor={
                            comparativeBarData.length > 4 ? 'end' : 'middle'
                          }
                          height={comparativeBarData.length > 4 ? 58 : 36}
                        />
                        <YAxis
                          tick={{ fontSize: 11, fill: '#64748B' }}
                          axisLine={{ stroke: '#CBD5E1' }}
                          width={54}
                          label={{
                            value: metricMeta.unit,
                            angle: -90,
                            position: 'insideLeft',
                            style: { fontSize: 11, fill: '#64748B' },
                          }}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#FFFFFF',
                            borderColor: '#E2E8F0',
                            borderRadius: '8px',
                            fontSize: '12px',
                          }}
                          formatter={(_val, _name, props) => {
                            const payload = props.payload as {
                              mean: number;
                              sdRaw: number | null;
                              n: number;
                            };
                            const sdText =
                              payload.sdRaw !== null
                                ? ` ± ${payload.sdRaw.toFixed(metricMeta.decimals)}`
                                : ' (SD N/A, n=1)';
                            return [
                              `${payload.mean.toFixed(metricMeta.decimals)}${sdText} (n=${payload.n})`,
                              metricMeta.label,
                            ];
                          }}
                        />
                        <Bar
                          dataKey="mean"
                          name={metricMeta.label}
                          radius={[4, 4, 0, 0]}
                          maxBarSize={64}
                          isAnimationActive={false}
                        >
                          {comparativeBarData.map((entry) => (
                            <Cell key={entry.id} fill={entry.color} />
                          ))}
                          <ErrorBar
                            dataKey="sdError"
                            width={6}
                            strokeWidth={1.6}
                            stroke="#0F172A"
                            direction="y"
                          />
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </>
            )}

            {chartMode === 'accession' && (
              <>
                {accessionGroupedData.length === 0 ||
                filteredAccessions.length === 0 ? (
                  <div className="flex h-[260px] items-center justify-center rounded-lg border border-dashed border-slate-200 bg-[#F8FAFC] text-sm text-slate-500">
                    No matching treatments or accessions available to compare.
                  </div>
                ) : (
                  <div className="h-[340px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={accessionGroupedData}
                        margin={{ top: 18, right: 24, left: 8, bottom: 20 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="#E2E8F0"
                          vertical={false}
                        />
                        <XAxis
                          dataKey="treatmentName"
                          tick={{ fontSize: 11, fill: '#475569' }}
                          axisLine={{ stroke: '#CBD5E1' }}
                        />
                        <YAxis
                          tick={{ fontSize: 11, fill: '#64748B' }}
                          axisLine={{ stroke: '#CBD5E1' }}
                          width={54}
                          label={{
                            value: metricMeta.unit,
                            angle: -90,
                            position: 'insideLeft',
                            style: { fontSize: 11, fill: '#64748B' },
                          }}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#FFFFFF',
                            borderColor: '#E2E8F0',
                            borderRadius: '8px',
                            fontSize: '12px',
                          }}
                          formatter={(val, name, props) => {
                            const acc = String(name);
                            const payload = props.payload as Record<
                              string,
                              number | string | null
                            >;
                            const sdVal = payload[`${acc}_sd`];
                            const nVal = payload[`${acc}_n`];
                            if (typeof val !== 'number') return ['Missing', acc];
                            const sdTxt =
                              typeof sdVal === 'number' && Number(nVal) >= 2
                                ? ` ± ${sdVal.toFixed(metricMeta.decimals)}`
                                : '';
                            return [
                              `${val.toFixed(metricMeta.decimals)}${sdTxt} (n=${nVal ?? 0})`,
                              `Accession ${acc}`,
                            ];
                          }}
                        />
                        <Legend wrapperStyle={{ fontSize: '12px' }} />
                        {filteredAccessions.map((acc, idx) => (
                          <Bar
                            key={acc}
                            dataKey={acc}
                            name={acc}
                            fill={CHART_PALETTE[idx % CHART_PALETTE.length]}
                            radius={[4, 4, 0, 0]}
                            maxBarSize={48}
                            isAnimationActive={false}
                          >
                            <ErrorBar
                              dataKey={`${acc}_sd`}
                              width={5}
                              strokeWidth={1.5}
                              stroke="#0F172A"
                              direction="y"
                            />
                          </Bar>
                        ))}
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </>
            )}

            {chartMode === 'cumulative' && (
              <>
                {plottableCumulative.length === 0 ? (
                  <div className="flex h-[260px] items-center justify-center rounded-lg border border-dashed border-slate-200 bg-[#F8FAFC] text-sm text-slate-500">
                    Filtered treatments currently have no biological replicate observations.
                  </div>
                ) : (
                  <div className="h-[340px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={cumulativeChartData}
                        margin={{ top: 10, right: 24, left: 6, bottom: 10 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="#E2E8F0"
                          vertical={false}
                        />
                        <XAxis
                          dataKey="dayLabel"
                          tick={{ fontSize: 11, fill: '#64748B' }}
                          axisLine={{ stroke: '#CBD5E1' }}
                        />
                        <YAxis
                          domain={[0, 100]}
                          tick={{ fontSize: 11, fill: '#64748B' }}
                          axisLine={{ stroke: '#CBD5E1' }}
                          tickFormatter={(v) => `${v}%`}
                          width={46}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#FFFFFF',
                            borderColor: '#E2E8F0',
                            borderRadius: '8px',
                            fontSize: '12px',
                          }}
                        />
                        <Legend wrapperStyle={{ fontSize: '12px' }} />
                        {showIndividualReps &&
                          plottableCumulative.flatMap(({ summary, color }) =>
                            summary.replicateResults
                              .filter(
                                (r) => r.replicate.replicateType === 'biological'
                              )
                              .map(({ replicate }) => (
                                <Line
                                  key={replicate.id}
                                  type="monotone"
                                  dataKey={replicate.id}
                                  name={`${summary.treatmentName} (${summary.accessionId}) · ${replicate.replicateName}`}
                                  stroke={color}
                                  strokeOpacity={0.35}
                                  strokeDasharray="4 3"
                                  strokeWidth={1.3}
                                  dot={false}
                                  legendType="none"
                                  connectNulls
                                  isAnimationActive={false}
                                />
                              ))
                          )}
                        {plottableCumulative.map(({ treatment, color }) => (
                          <Line
                            key={treatment.id}
                            type="monotone"
                            dataKey={treatment.id}
                            name={`${treatment.treatmentName} (${treatment.accessionId})`}
                            stroke={color}
                            strokeWidth={2.5}
                            dot={{ r: 3.5 }}
                            connectNulls
                            isAnimationActive={false}
                          />
                        ))}
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </>
            )}
          </section>

          {/* Scientific Results Table (Treatment Means ± SD & Replicate-Level Details) */}
          <ResultTable
            rows={enrichedRows}
            onEditExperiment={onEditExperiment}
            onDeleteExperiment={onDeleteExperiment}
            onExportExperiment={handleExportSingleExperiment}
          />

          {/* Documented Formulas Strip */}
          <section className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5">
            <h3 className="text-xs font-semibold text-slate-700">
              Calculation Formulas Applied (Version 2)
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border border-slate-200 bg-white p-3">
                <div className="font-medium text-slate-900">Final Germination (%)</div>
                <div className="mt-1 font-mono text-[#14532D]">
                  (Σnᵢ / N) × 100
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-3">
                <div className="font-medium text-slate-900">Mean Germination Time</div>
                <div className="mt-1 font-mono text-[#14532D]">
                  MGT = Σ(nᵢ × tᵢ) / Σnᵢ
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-3">
                <div className="font-medium text-slate-900">Mean Daily Germination</div>
                <div className="mt-1 font-mono text-[#14532D]">
                  MDG = Σnᵢ / obs. days
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-3">
                <div className="font-medium text-slate-900">Germination Index</div>
                <div className="mt-1 font-mono text-[#14532D]">
                  GI = Σ(nᵢ / tᵢ)
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-3">
                <div className="font-medium text-slate-900">Time to 50% Germination</div>
                <div className="mt-1 font-mono text-[#14532D]">
                  T₅₀ = tᵢ + [(N_g/2 − Nᵢ)(tⱼ − tᵢ) / (Nⱼ − Nᵢ)]
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-3">
                <div className="font-medium text-slate-900">Seedling Vigour Index</div>
                <div className="mt-1 font-mono text-[#14532D]">
                  SVI = GP% × Mean Seedling Length (cm)
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-3 sm:col-span-2">
                <div className="font-medium text-slate-900">
                  Biological Replicate Mean & Sample SD (n ≥ 2)
                </div>
                <div className="mt-1 font-mono text-[#14532D]">
                  x̄ = (1/n) Σxᵣ &nbsp;|&nbsp; s = √[ Σ(xᵣ − x̄)² / (n − 1) ]
                </div>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
};
