import { useEffect, useState } from 'react';
import { AboutSeedLabView } from './components/AboutSeedLabView';
import { DashboardView } from './components/DashboardView';
import { GerminationAnalysisView } from './components/GerminationAnalysisView';
import { NewExperimentView } from './components/NewExperimentView';
import { Sidebar } from './components/Sidebar';
import {
  ActiveSection,
  Experiment,
  ExperimentDraft,
  ReplicateDraft,
  TreatmentDraft,
} from './types/experiment';
import {
  EXAMPLE_EXPERIMENTS,
  normalizeStoredExperiments,
} from './utils/germinationCalculations';

const STORAGE_KEY_V2 = 'seedlab_v2_experiments';
const STORAGE_KEY_V1 = 'seedlab_v1_experiments';

export function createEmptyReplicateDraft(
  index = 1,
  replicateType: 'biological' | 'technical' = 'biological'
): ReplicateDraft {
  return {
    id: `rep-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    replicateName:
      replicateType === 'biological'
        ? `Bio Rep ${index}`
        : `Tech Rep ${index}`,
    replicateType,
    seedsTested: '50',
    meanSeedlingLengthCm: '',
    observations: [
      { day: '1', newlyGerminated: '0' },
      { day: '2', newlyGerminated: '0' },
      { day: '3', newlyGerminated: '0' },
    ],
  };
}

export function createEmptyTreatmentDraft(index = 1): TreatmentDraft {
  return {
    id: `tr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    treatmentName: index === 1 ? 'Control' : '',
    accessionId: '',
    replicates: [createEmptyReplicateDraft(1, 'biological')],
  };
}

function createEmptyExperimentDraft(): ExperimentDraft {
  return {
    experimentName: '',
    species: '',
    durationDays: '7',
    treatments: [createEmptyTreatmentDraft(1)],
  };
}

export default function App() {
  const [experiments, setExperiments] = useState<Experiment[]>(() => {
    try {
      const rawV2 = localStorage.getItem(STORAGE_KEY_V2);
      if (rawV2 !== null) {
        const parsed = JSON.parse(rawV2);
        if (Array.isArray(parsed)) {
          return normalizeStoredExperiments(parsed);
        }
      }
      // Preserve Version 1 data automatically if present
      const rawV1 = localStorage.getItem(STORAGE_KEY_V1);
      if (rawV1 !== null) {
        const parsedV1 = JSON.parse(rawV1);
        if (Array.isArray(parsedV1)) {
          return normalizeStoredExperiments(parsedV1);
        }
      }
    } catch {
      // Fallback to clean empty state
    }
    return [];
  });

  const [activeSection, setActiveSection] = useState<ActiveSection>('dashboard');
  const [draft, setDraft] = useState<ExperimentDraft>(() =>
    createEmptyExperimentDraft()
  );
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(experiments));
    } catch {
      // Ignore storage quota errors
    }
  }, [experiments]);

  const handleSaveExperiment = (saved: Experiment) => {
    setExperiments((prev) => {
      const exists = prev.some((e) => e.id === saved.id);
      if (exists) {
        return prev.map((e) => (e.id === saved.id ? saved : e));
      }
      return [saved, ...prev];
    });
    setDraft(createEmptyExperimentDraft());
    setActiveSection('analysis');
  };

  const handleEditExperiment = (experiment: Experiment) => {
    setDraft({
      id: experiment.id,
      experimentName: experiment.experimentName,
      species: experiment.species,
      durationDays: String(experiment.durationDays),
      treatments: experiment.treatments.map((tr) => ({
        id: tr.id,
        treatmentName: tr.treatmentName,
        accessionId: tr.accessionId,
        replicates: tr.replicates.map((rep) => ({
          id: rep.id,
          replicateName: rep.replicateName,
          replicateType: rep.replicateType,
          seedsTested: String(rep.seedsTested),
          meanSeedlingLengthCm:
            rep.meanSeedlingLengthCm !== undefined
              ? String(rep.meanSeedlingLengthCm)
              : '',
          observations: rep.observations.map((o) => ({
            day: String(o.day),
            newlyGerminated: String(o.newlyGerminated),
          })),
        })),
      })),
    });
    setActiveSection('new-experiment');
  };

  const handleDeleteExperiment = (id: string) => {
    setExperiments((prev) => prev.filter((e) => e.id !== id));
  };

  const handleLoadExampleData = () => {
    setExperiments((prev) => {
      const existingIds = new Set(prev.map((e) => e.id));
      const additions = EXAMPLE_EXPERIMENTS.filter(
        (ex) => !existingIds.has(ex.id)
      );
      return [...prev, ...additions];
    });
  };

  const handleClearAll = () => {
    setExperiments([]);
  };

  const handleCancelEdit = () => {
    setDraft(createEmptyExperimentDraft());
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 lg:flex">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        experimentCount={experiments.length}
        mobileOpen={mobileOpen}
        onToggleMobile={setMobileOpen}
      />

      <main className="flex-1 bg-[#F8FAFC]/50 px-5 py-6 sm:px-8 lg:px-10 lg:py-8">
        <div className="mx-auto max-w-6xl">
          {activeSection === 'dashboard' && (
            <DashboardView
              experiments={experiments}
              onNavigate={setActiveSection}
              onLoadExampleData={handleLoadExampleData}
              onEditExperiment={handleEditExperiment}
            />
          )}

          {activeSection === 'new-experiment' && (
            <NewExperimentView
              draft={draft}
              onDraftChange={setDraft}
              onSaveExperiment={handleSaveExperiment}
              onCancelEdit={handleCancelEdit}
            />
          )}

          {activeSection === 'analysis' && (
            <GerminationAnalysisView
              experiments={experiments}
              onEditExperiment={handleEditExperiment}
              onDeleteExperiment={handleDeleteExperiment}
              onLoadExampleData={handleLoadExampleData}
              onClearAll={handleClearAll}
              onNavigateNew={() => setActiveSection('new-experiment')}
            />
          )}

          {activeSection === 'about' && <AboutSeedLabView />}
        </div>
      </main>
    </div>
  );
}
