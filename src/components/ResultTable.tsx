import React, { useState } from 'react';
import { Download, Pencil, Trash2 } from 'lucide-react';
import {
  Experiment,
  MetricSummary,
  TreatmentGroup,
  TreatmentSummary,
} from '../types/experiment';

export interface EnrichedTreatmentRow {
  exp: Experiment;
  treatment: TreatmentGroup;
  summary: TreatmentSummary;
  color: string;
}

interface ResultTableProps {
  rows: EnrichedTreatmentRow[];
  onEditExperiment: (experiment: Experiment) => void;
  onDeleteExperiment: (id: string) => void;
  onExportExperiment?: (experiment: Experiment) => void;
}

function renderMeanSdCell(
  stat: MetricSummary,
  decimals: number,
  suffix = '',
  zeroNa = false
) {
  if (stat.mean === null) {
    return (
      <span className="font-normal text-amber-700">
        {zeroNa ? 'N/A' : 'Missing'}
      </span>
    );
  }
  return (
    <div>
      <span>
        {stat.mean.toFixed(decimals)}
        {suffix}
      </span>
      {stat.sd !== null ? (
        <span className="ml-1 text-[11px] font-normal text-slate-500">
          ± {stat.sd.toFixed(decimals)}
        </span>
      ) : (
        <span className="ml-1 text-[11px] font-normal text-slate-400">
          (n={stat.n})
        </span>
      )}
    </div>
  );
}

export const ResultTable: React.FC<ResultTableProps> = ({
  rows,
  onEditExperiment,
  onDeleteExperiment,
  onExportExperiment,
}) => {
  const [tableView, setTableView] = useState<'summary' | 'replicates'>('summary');

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            {tableView === 'summary'
              ? 'Treatment Summary Table (Biological Mean ± SD)'
              : 'Replicate-Level Results Table'}
          </h2>
          <p className="text-xs text-slate-500">
            {tableView === 'summary'
              ? 'Means and sample standard deviations (n − 1) calculated strictly from biological replicate metrics (never pooled raw observations). Technical replicates are excluded from Mean ± SD.'
              : 'Each biological and technical replicate scored independently. Technical replicates are labeled explicitly.'}
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setTableView('summary')}
            className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              tableView === 'summary'
                ? 'bg-white text-[#14532D] shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Treatment Means ± SD
          </button>
          <button
            type="button"
            onClick={() => setTableView('replicates')}
            className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              tableView === 'replicates'
                ? 'bg-white text-[#14532D] shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Replicate-Level Details
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        {tableView === 'summary' ? (
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-[#F8FAFC] text-xs font-medium text-slate-600">
                <th className="px-4 py-3">Experiment / Treatment</th>
                <th className="px-3 py-3">Species & Accession</th>
                <th className="px-3 py-3 text-right">Bio. Reps</th>
                <th className="px-3 py-3 text-right">GP (%)</th>
                <th className="px-3 py-3 text-right">MGT (d)</th>
                <th className="px-3 py-3 text-right">MDG (/d)</th>
                <th className="px-3 py-3 text-right">GI</th>
                <th className="px-3 py-3 text-right">T₅₀ (d)</th>
                <th className="px-3 py-3 text-right">Length (cm)</th>
                <th className="px-3 py-3 text-right">SVI</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map(({ exp, treatment, summary, color }) => {
                const m = summary.meansAndSd;
                const noBio = summary.biologicalReplicateCount === 0;
                return (
                  <tr key={treatment.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <div className="flex items-start gap-2.5">
                        <span
                          className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-sm"
                          style={{ backgroundColor: color }}
                        />
                        <div>
                          <div className="font-medium text-slate-900">
                            {treatment.treatmentName}
                          </div>
                          <div className="text-xs text-slate-500">
                            {exp.experimentName}
                            {exp.isExample && (
                              <>
                                <span className="mx-1.5" aria-hidden="true">
                                  ·
                                </span>
                                <span>Example Data</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3.5 text-xs text-slate-700">
                      <div className="italic">{exp.species}</div>
                      <div className="font-mono font-semibold text-slate-700">
                        {treatment.accessionId}
                      </div>
                    </td>
                    <td className="px-3 py-3.5 text-right font-mono text-xs text-slate-700">
                      {noBio ? (
                        <span className="text-amber-700">
                          0 ({summary.technicalReplicateCount} tech)
                        </span>
                      ) : (
                        <div>
                          <span className="font-semibold text-[#14532D]">
                            n = {summary.biologicalReplicateCount}
                          </span>
                          {summary.technicalReplicateCount > 0 && (
                            <div className="text-[10px] text-slate-400">
                              +{summary.technicalReplicateCount} tech excl.
                            </div>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-3.5 text-right font-mono text-xs font-semibold text-[#14532D]">
                      {noBio ? (
                        <span className="font-normal text-amber-700">
                          No Bio Reps
                        </span>
                      ) : (
                        renderMeanSdCell(m.finalGerminationPercentage, 1, '%')
                      )}
                    </td>
                    <td className="px-3 py-3.5 text-right font-mono text-xs text-slate-700">
                      {noBio
                        ? '—'
                        : renderMeanSdCell(m.meanGerminationTime, 2, '', true)}
                    </td>
                    <td className="px-3 py-3.5 text-right font-mono text-xs text-slate-700">
                      {noBio ? '—' : renderMeanSdCell(m.meanDailyGermination, 2)}
                    </td>
                    <td className="px-3 py-3.5 text-right font-mono text-xs font-medium text-slate-900">
                      {noBio ? '—' : renderMeanSdCell(m.germinationIndex, 2)}
                    </td>
                    <td className="px-3 py-3.5 text-right font-mono text-xs text-slate-700">
                      {noBio ? '—' : renderMeanSdCell(m.t50, 2, '', true)}
                    </td>
                    <td className="px-3 py-3.5 text-right font-mono text-xs text-slate-600">
                      {noBio
                        ? '—'
                        : renderMeanSdCell(m.meanSeedlingLengthCm, 1)}
                    </td>
                    <td className="px-3 py-3.5 text-right font-mono text-xs font-semibold text-[#14532D]">
                      {noBio
                        ? '—'
                        : renderMeanSdCell(m.seedlingVigourIndex, 1)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {onExportExperiment && (
                          <button
                            type="button"
                            onClick={() => onExportExperiment(exp)}
                            aria-label={`Export ${exp.experimentName} to CSV`}
                            title="Export experiment to CSV"
                            className="rounded p-1.5 text-slate-500 hover:bg-[#F0FDF4] hover:text-[#14532D]"
                          >
                            <Download className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onEditExperiment(exp)}
                          aria-label={`Edit ${exp.experimentName}`}
                          title="Edit experiment"
                          className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteExperiment(exp.id)}
                          aria-label={`Delete ${exp.experimentName}`}
                          title="Delete experiment"
                          className="rounded p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-[#F8FAFC] text-xs font-medium text-slate-600">
                <th className="px-4 py-3">Treatment & Accession</th>
                <th className="px-3 py-3">Replicate & Type</th>
                <th className="px-3 py-3 text-right">Seeds (N)</th>
                <th className="px-3 py-3 text-right">Obs. Days</th>
                <th className="px-3 py-3 text-right">Σnᵢ</th>
                <th className="px-3 py-3 text-right">GP (%)</th>
                <th className="px-3 py-3 text-right">MGT (d)</th>
                <th className="px-3 py-3 text-right">MDG (/d)</th>
                <th className="px-3 py-3 text-right">GI</th>
                <th className="px-3 py-3 text-right">T₅₀ (d)</th>
                <th className="px-3 py-3 text-right">Length (cm)</th>
                <th className="px-3 py-3 text-right">SVI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.flatMap(({ exp, treatment, summary, color }) =>
                summary.replicateResults.map(({ replicate, metrics }) => {
                  const isBio = replicate.replicateType === 'biological';
                  return (
                    <tr
                      key={replicate.id}
                      className={`hover:bg-slate-50/70 ${
                        !isBio ? 'bg-slate-50/50' : ''
                      }`}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-start gap-2">
                          <span
                            className="mt-1.5 h-2 w-2 shrink-0 rounded-sm"
                            style={{ backgroundColor: color }}
                          />
                          <div>
                            <div className="text-xs font-medium text-slate-900">
                              {treatment.treatmentName}
                            </div>
                            <div className="font-mono text-[11px] text-slate-500">
                              {treatment.accessionId} · {exp.experimentName}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-xs">
                        <div className="font-medium text-slate-800">
                          {replicate.replicateName}
                        </div>
                        <div
                          className={`font-mono text-[11px] ${
                            isBio ? 'text-[#166534]' : 'text-amber-700'
                          }`}
                        >
                          {isBio
                            ? 'Biological Replicate'
                            : 'Technical Replicate (excl. from SD)'}
                        </div>
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-xs text-slate-700">
                        {replicate.seedsTested}
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-xs">
                        {metrics.hasMissingObservations ? (
                          <span className="text-amber-700">
                            0 / {exp.durationDays} (Missing)
                          </span>
                        ) : metrics.isPartialDuration ? (
                          <span className="text-amber-700">
                            {metrics.observationDaysCount} / {exp.durationDays}
                          </span>
                        ) : (
                          <span className="text-slate-700">
                            {metrics.observationDaysCount} / {exp.durationDays}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-xs text-slate-700">
                        {metrics.totalGerminated !== null ? (
                          metrics.totalGerminated
                        ) : (
                          <span className="text-amber-700">Missing</span>
                        )}
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-xs font-semibold text-[#14532D]">
                        {metrics.finalGerminationPercentage !== null ? (
                          `${metrics.finalGerminationPercentage.toFixed(1)}%`
                        ) : (
                          <span className="font-normal text-amber-700">
                            Missing
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-xs text-slate-700">
                        {metrics.meanGerminationTime !== null ? (
                          metrics.meanGerminationTime.toFixed(2)
                        ) : metrics.hasMissingObservations ? (
                          <span className="text-amber-700">Missing</span>
                        ) : (
                          'N/A'
                        )}
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-xs text-slate-700">
                        {metrics.meanDailyGermination !== null ? (
                          metrics.meanDailyGermination.toFixed(2)
                        ) : (
                          <span className="text-amber-700">Missing</span>
                        )}
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-xs font-medium text-slate-900">
                        {metrics.germinationIndex !== null ? (
                          metrics.germinationIndex.toFixed(2)
                        ) : (
                          <span className="font-normal text-amber-700">
                            Missing
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-xs text-slate-700">
                        {metrics.t50 !== null ? (
                          metrics.t50.toFixed(2)
                        ) : metrics.hasMissingObservations ? (
                          <span className="text-amber-700">Missing</span>
                        ) : (
                          'N/A'
                        )}
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-xs text-slate-600">
                        {replicate.meanSeedlingLengthCm !== undefined ? (
                          replicate.meanSeedlingLengthCm.toFixed(1)
                        ) : (
                          <span className="text-amber-700">Missing</span>
                        )}
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-xs font-semibold text-[#14532D]">
                        {metrics.seedlingVigourIndex !== null ? (
                          metrics.seedlingVigourIndex.toFixed(1)
                        ) : (
                          <span className="font-normal text-amber-700">
                            Missing
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
};
