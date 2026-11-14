import React, { useMemo } from 'react';
import {
  ArrowRight,
  Beaker,
  Database,
  Layers,
  Plus,
  Sprout,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ActiveSection, Experiment } from '../types/experiment';
import {
  calculateTreatmentSummary,
  CHART_PALETTE,
} from '../utils/germinationCalculations';

interface DashboardViewProps {
  experiments: Experiment[];
  onNavigate: (section: ActiveSection) => void;
  onLoadExampleData: () => void;
  onEditExperiment: (experiment: Experiment) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  experiments,
  onNavigate,
  onLoadExampleData,
  onEditExperiment,
}) => {
  const uniqueSpecies = useMemo(
    () => Array.from(new Set(experiments.map((e) => e.species.trim()))).sort(),
    [experiments]
  );

  const treatmentEntries = useMemo(
    () =>
      experiments.flatMap((exp) =>
        exp.treatments.map((tr) => ({
          exp,
          tr,
          summary: calculateTreatmentSummary(tr, exp.durationDays),
        }))
      ),
    [experiments]
  );

  const uniqueAccessions = useMemo(
    () =>
      Array.from(
        new Set(treatmentEntries.map((item) => item.tr.accessionId.trim()))
      )
        .filter(Boolean)
        .sort(),
    [treatmentEntries]
  );

  const totalBiologicalReplicates = useMemo(
    () =>
      treatmentEntries.reduce(
        (sum, item) => sum + item.summary.biologicalReplicateCount,
        0
      ),
    [treatmentEntries]
  );

  const totalTechnicalReplicates = useMemo(
    () =>
      treatmentEntries.reduce(
        (sum, item) => sum + item.summary.technicalReplicateCount,
        0
      ),
    [treatmentEntries]
  );

  const recentExperiments = useMemo(() => {
    return [...experiments]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, 6);
  }, [experiments]);

  const plottableTreatments = useMemo(
    () =>
      treatmentEntries
        .map((item, idx) => ({
          ...item,
          color: CHART_PALETTE[idx % CHART_PALETTE.length],
        }))
        .filter((item) => item.summary.dailyCurveSummary.length > 0),
    [treatmentEntries]
  );

  const overviewChartData = useMemo(() => {
    if (plottableTreatments.length === 0) return [];
    const maxDay = Math.max(
      1,
      ...plottableTreatments.flatMap((item) =>
        item.summary.dailyCurveSummary.map((d) => d.day)
      )
    );
    const rows: Array<Record<string, number | string | null>> = [];
    for (let day = 1; day <= maxDay; day++) {
      const row: Record<string, number | string | null> = {
        dayLabel: `Day ${day}`,
      };
      plottableTreatments.forEach(({ tr, summary }) => {
        const point = summary.dailyCurveSummary.find((p) => p.day === day);
        row[tr.id] = point
          ? Number(point.meanCumulativePercentage.toFixed(1))
          : null;
      });
      rows.push(row);
    }
    return rows;
  }, [plottableTreatments]);

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Laboratory Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Multi-treatment, biological-replicate germination assays and accession comparison overview.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onLoadExampleData}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] px-3.5 py-2 text-xs font-semibold text-[#14532D] transition-colors hover:bg-[#DCFCE7]"
          >
            <Database className="h-3.5 w-3.5" />
            <span>Load Example Data</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('new-experiment')}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#14532D] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#166534]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Experiment</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Experiments</span>
            <Beaker className="h-4 w-4 text-[#166534]" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold text-slate-900">
            {experiments.length}
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            {experiments.length === 0
              ? 'No experiments recorded yet'
              : `${uniqueSpecies.length} species studied`}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Treatment Arms</span>
            <Layers className="h-4 w-4 text-[#166534]" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold text-slate-900">
            {treatmentEntries.length}
          </div>
          <p className="mt-1.5 truncate text-xs text-slate-500">
            {treatmentEntries.length > 0
              ? `${Array.from(new Set(treatmentEntries.map((t) => t.tr.treatmentName))).length} unique treatments`
              : 'Treatments appear as added'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Biological Replicates</span>
            <span className="h-2.5 w-2.5 rounded-sm bg-[#22C55E]" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold text-[#14532D]">
            {totalBiologicalReplicates}
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            {totalTechnicalReplicates > 0
              ? `+ ${totalTechnicalReplicates} technical replicate(s) separated`
              : 'Used for treatment Mean ± SD'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Accessions Tested</span>
            <Sprout className="h-4 w-4 text-[#166534]" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold text-slate-900">
            {uniqueAccessions.length}
          </div>
          <p className="mt-1.5 truncate text-xs text-slate-500">
            {uniqueAccessions.length > 0
              ? uniqueAccessions.join(' · ')
              : 'Accessions appear as added'}
          </p>
        </div>
      </div>

      {/* Empty State vs Populated Overview */}
      {experiments.length === 0 ? (
        <section className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-10 text-center">
          <h2 className="text-lg font-semibold text-slate-900">
            Your SeedLab Version 2 Workspace Is Ready
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
            Record multi-treatment experiments with independent biological replicates to compute treatment Means ± SD, compare accessions, and generate bar charts with error bars—or load our verified example dataset to explore.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('new-experiment')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#14532D] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#166534]"
            >
              <Plus className="h-4 w-4" />
              <span>Record New Experiment</span>
            </button>
            <button
              type="button"
              onClick={onLoadExampleData}
              className="inline-flex items-center gap-2 rounded-lg border border-[#BBF7D0] bg-white px-5 py-2.5 text-sm font-semibold text-[#14532D] transition-colors hover:bg-[#F0FDF4]"
            >
              <Database className="h-4 w-4" />
              <span>Load Example Experiments</span>
            </button>
          </div>
        </section>
      ) : (
        <>
          {/* Quick Cumulative Germination Overview Chart (Biological Mean) */}
          {overviewChartData.length > 0 && (
            <section className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Mean Cumulative Germination Progress (Biological Replicates)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Treatment means averaged across individual biological replicate cumulative curves (never pooled raw counts).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('analysis')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#166534] hover:underline"
                >
                  <span>Full Analysis, Error Bars & Accessions</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={overviewChartData}
                    margin={{ top: 10, right: 20, left: 4, bottom: 10 }}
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
                    {plottableTreatments.map(({ tr, color }) => (
                      <Line
                        key={tr.id}
                        type="monotone"
                        dataKey={tr.id}
                        name={`${tr.treatmentName} (${tr.accessionId})`}
                        stroke={color}
                        strokeWidth={2.2}
                        dot={{ r: 3 }}
                        connectNulls
                        isAnimationActive={false}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </section>
          )}

          {/* Recent Experiments Table */}
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Recent Experiments
                </h2>
                <p className="text-xs text-slate-500">
                  Experiments with grouped treatments and biological/technical replicates stored locally.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('analysis')}
                className="text-xs font-semibold text-[#166534] hover:underline"
              >
                View All ({experiments.length})
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#F8FAFC] text-xs font-medium text-slate-600">
                    <th className="px-5 py-3">Experiment Name</th>
                    <th className="px-4 py-3">Species</th>
                    <th className="px-4 py-3">Accessions</th>
                    <th className="px-4 py-3 text-right">Treatments</th>
                    <th className="px-4 py-3 text-right">Bio. Reps</th>
                    <th className="px-4 py-3 text-right">Duration</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentExperiments.map((exp) => {
                    const accessions = Array.from(
                      new Set(exp.treatments.map((t) => t.accessionId))
                    );
                    const bioReps = exp.treatments.reduce(
                      (sum, tr) =>
                        sum +
                        tr.replicates.filter(
                          (r) => r.replicateType === 'biological'
                        ).length,
                      0
                    );
                    const techReps = exp.treatments.reduce(
                      (sum, tr) =>
                        sum +
                        tr.replicates.filter(
                          (r) => r.replicateType === 'technical'
                        ).length,
                      0
                    );

                    return (
                      <tr key={exp.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3.5">
                          <div className="font-medium text-slate-900">
                            {exp.experimentName}
                          </div>
                          {exp.isExample && (
                            <div className="text-xs text-slate-500">
                              Example Dataset
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-xs italic text-slate-700">
                          {exp.species}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-slate-600">
                          {accessions.join(', ')}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono text-xs text-slate-700">
                          {exp.treatments.length}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono text-xs text-[#14532D]">
                          {bioReps}
                          {techReps > 0 && (
                            <span className="text-slate-400">
                              {' '}
                              (+{techReps} tech)
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono text-xs text-slate-700">
                          {exp.durationDays} d
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => onEditExperiment(exp)}
                            className="text-xs font-semibold text-[#166534] hover:underline"
                          >
                            Edit
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
};
