import React from 'react';

export const AboutSeedLabView: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          About SeedLab (Version 2)
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Scientific methodology, replicate-level calculation architecture, mathematical formulas, and experimental integrity rules.
        </p>
      </div>

      {/* Purpose */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">
          Scientific Purpose & Version 2 Capabilities
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
          SeedLab Version 2 extends the browser-based laboratory notebook to support multi-treatment experiments, biological and technical replicate tracking, replicate-level parameter calculation, biological treatment Means ± SD, comparative bar charts with ± SD error bars, and side-by-side accession comparison—all stored locally in your browser without external databases or fabricated data.
        </p>
      </section>

      {/* Documented Calculation Formulas */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">
          Documented Calculation Formulas
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Notation: <span className="font-mono">N</span> = seeds tested in a single replicate,{' '}
          <span className="font-mono">tᵢ</span> = observation day number (1, 2, …),{' '}
          <span className="font-mono">nᵢ</span> = <strong>newly germinated</strong> seeds recorded on day <span className="font-mono">tᵢ</span>,{' '}
          <span className="font-mono">xᵣ</span> = calculated metric value for biological replicate <span className="font-mono">r</span>.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-4">
            <h3 className="text-sm font-semibold text-slate-900">
              1. Final Germination Percentage (GP%)
            </h3>
            <div className="mt-2 rounded border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2 font-mono text-sm font-semibold text-[#14532D]">
              GP% = (Total Germinated Seeds / Total Seeds Tested) × 100
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Calculated independently per replicate, where Total Germinated Seeds = Σnᵢ.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-4">
            <h3 className="text-sm font-semibold text-slate-900">
              2. Mean Germination Time (MGT)
            </h3>
            <div className="mt-2 rounded border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2 font-mono text-sm font-semibold text-[#14532D]">
              MGT = Σ(nᵢ × tᵢ) / Σnᵢ
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Average time (days) to germination for each replicate. Displays as N/A when Σnᵢ = 0.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-4">
            <h3 className="text-sm font-semibold text-slate-900">
              3. Mean Daily Germination (MDG)
            </h3>
            <div className="mt-2 rounded border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2 font-mono text-sm font-semibold text-[#14532D]">
              MDG = Total Germinated Seeds / Number of Observation Days
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Average number of newly germinated seeds per recorded observation day in that replicate.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-4">
            <h3 className="text-sm font-semibold text-slate-900">
              4. Germination Index (GI)
            </h3>
            <div className="mt-2 rounded border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2 font-mono text-sm font-semibold text-[#14532D]">
              GI = Σ(nᵢ / tᵢ)
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Speed-weighted viability index (AOSA). Early germination contributes more strongly than late germination.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-4">
            <h3 className="text-sm font-semibold text-slate-900">
              5. Time to 50% Germination (T₅₀)
            </h3>
            <div className="mt-2 rounded border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2 font-mono text-sm font-semibold text-[#14532D]">
              T₅₀ = tᵢ + [((N_g / 2 − Nᵢ) × (tⱼ − tᵢ)) / (Nⱼ − Nᵢ)]
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Coolbear et al. (1984) / Farooq et al. (2005) median germination time, where N_g = Σnᵢ and Nᵢ &lt; N_g/2 ≤ Nⱼ at adjacent days tᵢ &lt; tⱼ.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-4">
            <h3 className="text-sm font-semibold text-slate-900">
              6. Seedling Vigour Index (SVI)
            </h3>
            <div className="mt-2 rounded border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2 font-mono text-sm font-semibold text-[#14532D]">
              SVI = GP% × Mean Seedling Length (cm)
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Abdul-Baki &amp; Anderson (1973) Vigour Index I. Displays as Missing when seedling length is not measured.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-4 md:col-span-2">
            <h3 className="text-sm font-semibold text-slate-900">
              7. Treatment Mean & Sample Standard Deviation (Biological Replicates)
            </h3>
            <div className="mt-2 rounded border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2 font-mono text-sm font-semibold text-[#14532D]">
              x̄ = (1 / n) Σ xᵣ &nbsp;&nbsp;|&nbsp;&nbsp; s = √[ Σ(xᵣ − x̄)² / (n − 1) ]
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Computed strictly across already-calculated biological replicate metrics (n ≥ 2 for SD). Raw daily seed counts are never pooled across replicates prior to calculating treatment means.
            </p>
          </div>
        </div>
      </section>

      {/* Scientific Validation & Statistical Integrity Rules */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">
          Scientific Integrity Guarantees
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-600">
          <li>
            <strong>No Raw Observation Pooling:</strong> Replicate-level metrics (GP%, MGT, MDG, GI, T₅₀, SVI) are always calculated per replicate first, and treatment means/SDs are aggregated across biological replicates.
          </li>
          <li>
            <strong>Biological vs. Technical Replicate Separation:</strong> Biological replicates represent independent experimental units (e.g., separate Petri dishes or seed lots) and contribute to treatment Mean ± SD. Technical replicates represent repeated measurements/counts of the same biological unit and are scored separately without inflating sample size or distorting SD.
          </li>
          <li>
            <strong>No Automated Hypothesis Testing:</strong> SeedLab reports descriptive Mean ± SD and does not automatically execute p-values, t-tests, or ANOVA without a formally specified statistical design (e.g., CRD, RCBD, or factorial model).
          </li>
          <li>
            <strong>Version 1 Backward Compatibility:</strong> Any Version 1 experiments saved in local browser storage are automatically preserved and converted into single-treatment, single-biological-replicate Version 2 entries.
          </li>
        </ul>
      </section>

      {/* Project Structure Guide */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">
          Project Structure & Calculation Code Location
        </h2>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-[#F8FAFC] font-medium text-slate-600">
                <th className="px-3 py-2.5">File</th>
                <th className="px-3 py-2.5">Responsibility</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="px-3 py-2.5 font-mono font-semibold text-[#14532D]">
                  src/utils/germinationCalculations.ts
                </td>
                <td className="px-3 py-2.5">
                  Replicate-level metrics (GP%, MGT, MDG, GI, T₅₀, SVI), biological Mean ± SD aggregation, V1→V2 migration, validation, and Summary/Replicate CSV exports.
                </td>
              </tr>
              <tr>
                <td className="px-3 py-2.5 font-mono">src/utils/csvImport.ts</td>
                <td className="px-3 py-2.5">
                  Parses researcher CSV spreadsheets (long or wide day-column formats) into treatments, biological/technical replicates, and daily observation rows.
                </td>
              </tr>
              <tr>
                <td className="px-3 py-2.5 font-mono">src/types/experiment.ts</td>
                <td className="px-3 py-2.5">
                  Data structures for multi-treatment experiments, biological/technical replicates, treatment summaries, and nested validation errors.
                </td>
              </tr>
              <tr>
                <td className="px-3 py-2.5 font-mono">src/components/NewExperimentView.tsx</td>
                <td className="px-3 py-2.5">
                  Multi-treatment & replicate-level experiment builder with live replicate and treatment Mean ± SD previews.
                </td>
              </tr>
              <tr>
                <td className="px-3 py-2.5 font-mono">src/components/GerminationAnalysisView.tsx</td>
                <td className="px-3 py-2.5">
                  Species/accession/treatment filters, comparative bar charts with ± SD error bars, accession comparison charts, cumulative curves, and CSV export.
                </td>
              </tr>
              <tr>
                <td className="px-3 py-2.5 font-mono">src/components/ResultTable.tsx</td>
                <td className="px-3 py-2.5">
                  Toggleable Treatment Means ± SD table and Replicate-Level Details table clearly distinguishing biological and technical replicates.
                </td>
              </tr>
              <tr>
                <td className="px-3 py-2.5 font-mono">src/components/DashboardView.tsx</td>
                <td className="px-3 py-2.5">
                  Laboratory summary metrics, biological mean cumulative curve overview, and recent multi-treatment experiments.
                </td>
              </tr>
              <tr>
                <td className="px-3 py-2.5 font-mono">src/App.tsx</td>
                <td className="px-3 py-2.5">
                  Root application connecting navigation, Version 1 localStorage migration, and Version 2 persistence.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
