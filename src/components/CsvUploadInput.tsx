import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileUp,
} from 'lucide-react';
import { ExperimentDraft } from '../types/experiment';
import {
  CsvImportResult,
  generateCsvImportTemplate,
  parseExperimentCsvToDraft,
} from '../utils/csvImport';
import { validateExperimentDraft } from '../utils/germinationCalculations';

interface CsvUploadInputProps {
  draft: ExperimentDraft;
  onDraftPopulated: (nextDraft: ExperimentDraft, hasValidationErrors: boolean) => void;
  resetCounter: number;
}

export const CsvUploadInput: React.FC<CsvUploadInputProps> = ({
  draft,
  onDraftPopulated,
  resetCounter,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [feedback, setFeedback] = useState<
    (CsvImportResult & { fileName: string }) | null
  >(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setFeedback(null);
  }, [resetCounter]);

  const processFile = async (file: File) => {
    try {
      const text = await file.text();
      const result = parseExperimentCsvToDraft(text, draft);
      setFeedback({ ...result, fileName: file.name });

      if (result.success && result.draft) {
        const validation = validateExperimentDraft(result.draft);
        onDraftPopulated(result.draft, !validation.isValid);
      }
    } catch {
      setFeedback({
        success: false,
        fileName: file.name,
        error:
          'Unable to read the selected file. Please upload a valid UTF-8 CSV file.',
        warnings: [],
      });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void processFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  const handleDownloadTemplate = () => {
    const csv = generateCsvImportTemplate();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'seedlab-import-template.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <FileUp className="h-4 w-4 text-[#166534]" />
            <span>Bulk Upload from CSV</span>
          </h2>
          <p className="text-xs text-slate-500">
            Import treatments, accessions, biological/technical replicates, and daily counts (nᵢ) directly into this form.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download Template CSV</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-1.5 text-xs font-semibold text-[#14532D] hover:bg-[#DCFCE7]"
          >
            <FileUp className="h-3.5 w-3.5" />
            <span>Upload CSV File</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileChange}
            className="hidden"
            aria-label="Upload CSV experimental data"
          />
        </div>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        className={`mt-4 cursor-pointer rounded-lg border border-dashed px-4 py-4 text-center transition-colors ${
          isDragging
            ? 'border-[#166534] bg-[#F0FDF4]'
            : 'border-slate-300 bg-[#F8FAFC] hover:border-[#166534] hover:bg-[#F0FDF4]/40'
        }`}
      >
        <p className="text-xs font-medium text-slate-700">
          Drag and drop a <span className="font-mono">.csv</span> file here, or click to browse
        </p>
        <p className="mt-1 text-[11px] text-slate-500">
          Supports <strong>Long format</strong> (
          <span className="font-mono">
            Treatment_Name, Accession_ID, Replicate_Name, Replicate_Type, Seeds_Tested, Day, Newly_Germinated
          </span>
          ) and <strong>Wide format</strong> (
          <span className="font-mono">Day_1, Day_2, ...</span> columns).
        </p>
      </div>

      {feedback && !feedback.success && (
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <strong>{feedback.fileName}:</strong> {feedback.error}
          </div>
        </div>
      )}

      {feedback && feedback.success && feedback.summary && (
        <div className="mt-3 space-y-2">
          <div className="flex items-start gap-2 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] px-3.5 py-2.5 text-xs text-[#14532D]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#166534]" />
            <div>
              <strong>{feedback.fileName}</strong> parsed (
              {feedback.summary.format === 'long'
                ? 'long observation rows'
                : 'wide day columns'}
              ): loaded{' '}
              <span className="font-mono font-semibold">
                {feedback.summary.treatmentsCount}
              </span>{' '}
              treatment(s),{' '}
              <span className="font-mono font-semibold">
                {feedback.summary.replicatesCount}
              </span>{' '}
              replicate(s), and{' '}
              <span className="font-mono font-semibold">
                {feedback.summary.observationsCount}
              </span>{' '}
              daily observation(s). Review below and click{' '}
              <strong>Save Experiment</strong>.
            </div>
          </div>
          {feedback.warnings.length > 0 && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs text-amber-800">
              {feedback.warnings.map((w, idx) => (
                <div key={idx}>{w}</div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
