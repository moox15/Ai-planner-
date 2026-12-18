import { useCallback, useEffect, useState } from 'react';
import { BookmarkCheck, Dumbbell, Home, PlusCircle, Utensils } from 'lucide-react';
import type {
  GeminiWorkoutPlanResponse,
  GenerationMetadata,
  SavedWorkoutPlanRecord,
  TraineeQuestionnaire,
} from '../shared/types.ts';
import {
  fetchSearchableExercises,
  generateWorkoutPlanViaGemini,
  WorkoutApiError,
  type ExerciseSearchOption,
} from './api/geminiWorkoutApi.ts';
import { createEmptyQuestionnaire } from './data/questionnaireOptions.ts';
import { savedPlansDb } from './storage/savedPlansDb.ts';
import { HomeStartScreen } from './components/HomeStartScreen.tsx';
import {
  QuestionnaireSteps,
  type QuestionnaireStepNumber,
} from './components/QuestionnaireSteps.tsx';
import { ReviewAnswersScreen } from './components/ReviewAnswersScreen.tsx';
import { GeneratingScreen, type GenerationErrorState } from './components/GeneratingScreen.tsx';
import { GeneratedPlanScreen } from './components/GeneratedPlanScreen.tsx';
import { SavedPlansScreen } from './components/SavedPlansScreen.tsx';
import { NutritionAnalysisScreen } from './components/NutritionAnalysisScreen.tsx';

type ActiveScreen = 'home' | 'step' | 'review' | 'generating' | 'plan' | 'saved' | 'nutrition';

interface GeneratedPlanViewState {
  plan: GeminiWorkoutPlanResponse;
  metadata: GenerationMetadata;
  questionnaireSnapshot: TraineeQuestionnaire;
  savedRecordId?: string;
  savedTitle?: string;
}

const DRAFT_STORAGE_KEY = 'fait_questionnaire_draft_v1';

function loadDraftFromStorage(): { questionnaire: TraineeQuestionnaire; hasDraft: boolean } {
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return { questionnaire: createEmptyQuestionnaire(), hasDraft: false };
    const parsed = JSON.parse(raw) as TraineeQuestionnaire;
    if (!parsed || typeof parsed !== 'object' || !parsed.personalInfo) {
      return { questionnaire: createEmptyQuestionnaire(), hasDraft: false };
    }
    const meaningful =
      parsed.personalInfo.age !== '' ||
      parsed.personalInfo.height_cm !== '' ||
      parsed.personalInfo.weight_kg !== '' ||
      parsed.equipment?.selected_equipment?.length > 0;
    return { questionnaire: parsed, hasDraft: meaningful };
  } catch {
    return { questionnaire: createEmptyQuestionnaire(), hasDraft: false };
  }
}

export default function App() {
  const initialDraft = loadDraftFromStorage();
  const [screen, setScreen] = useState<ActiveScreen>('home');
  const [currentStep, setCurrentStep] = useState<QuestionnaireStepNumber>(1);
  const [fromReview, setFromReview] = useState(false);

  const [questionnaire, setQuestionnaire] = useState<TraineeQuestionnaire>(
    initialDraft.questionnaire
  );
  const [hasDraft, setHasDraft] = useState<boolean>(initialDraft.hasDraft);

  const [catalogExercises, setCatalogExercises] = useState<ExerciseSearchOption[]>([]);

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<GenerationErrorState | null>(null);
  const [generatedResult, setGeneratedResult] = useState<GeneratedPlanViewState | null>(null);

  const [savedPlans, setSavedPlans] = useState<SavedWorkoutPlanRecord[]>([]);
  const [isSavedLoading, setIsSavedLoading] = useState(true);
  const [savedListError, setSavedListError] = useState<string | null>(null);

  const [isSavingPlan, setIsSavingPlan] = useState(false);
  const [savePlanError, setSavePlanError] = useState<string | null>(null);

  const loadSavedPlans = useCallback(async () => {
    setIsSavedLoading(true);
    setSavedListError(null);
    try {
      const items = await savedPlansDb.listPlans();
      setSavedPlans(items);
    } catch (err) {
      setSavedListError(
        err instanceof Error ? err.message : 'تعذر قراءة الخطط المحفوظة من قاعدة البيانات المحلية.'
      );
    } finally {
      setIsSavedLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSavedPlans();
    void fetchSearchableExercises()
      .then((items) => setCatalogExercises(items))
      .catch(() => {
        // Optional helper pool for Step 5 pickers; users can still add custom exercises if fetch fails.
      });
  }, [loadSavedPlans]);

  const updateQuestionnaire = (updated: TraineeQuestionnaire) => {
    setQuestionnaire(updated);
    setHasDraft(true);
    try {
      window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota issues for draft persistence
    }
  };

  const handleStartNew = () => {
    const fresh = createEmptyQuestionnaire();
    setQuestionnaire(fresh);
    setHasDraft(false);
    setFromReview(false);
    setCurrentStep(1);
    setGenerationError(null);
    setSavePlanError(null);
    try {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // Ignore
    }
    setScreen('step');
  };

  const handleResumeDraft = () => {
    setFromReview(false);
    setCurrentStep(1);
    setGenerationError(null);
    setScreen('step');
  };

  const handleEditSectionFromReview = (step: QuestionnaireStepNumber) => {
    setFromReview(true);
    setCurrentStep(step);
    setScreen('step');
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setGenerationError(null);
    setSavePlanError(null);
    setScreen('generating');

    try {
      const snapshot = structuredClone(questionnaire);
      const res = await generateWorkoutPlanViaGemini(snapshot);
      setGeneratedResult({
        plan: res.plan,
        metadata: res.generation_metadata,
        questionnaireSnapshot: snapshot,
      });
      setScreen('plan');
    } catch (err) {
      if (err instanceof WorkoutApiError) {
        setGenerationError({
          message: err.message,
          code: err.code,
          details: err.details,
        });
      } else {
        setGenerationError({
          message: err instanceof Error ? err.message : 'فشل الاتصال بخدمة التوليد.',
          code: 'REQUEST_FAILED',
          details: [],
        });
      }
      setScreen('generating');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveCurrentPlan = async () => {
    if (!generatedResult || generatedResult.savedRecordId) return;
    setIsSavingPlan(true);
    setSavePlanError(null);
    try {
      const record = await savedPlansDb.savePlan({
        questionnaire: generatedResult.questionnaireSnapshot,
        plan: generatedResult.plan,
        generation_metadata: generatedResult.metadata,
      });
      setGeneratedResult((prev) =>
        prev
          ? {
              ...prev,
              savedRecordId: record.id,
              savedTitle: record.custom_title,
            }
          : prev
      );
      await loadSavedPlans();
    } catch (err) {
      setSavePlanError(err instanceof Error ? err.message : 'تعذر حفظ الخطة محلياً.');
    } finally {
      setIsSavingPlan(false);
    }
  };

  const handleOpenSavedPlan = (record: SavedWorkoutPlanRecord) => {
    setSavePlanError(null);
    setGeneratedResult({
      plan: record.plan,
      metadata: record.generation_metadata,
      questionnaireSnapshot: record.questionnaire,
      savedRecordId: record.id,
      savedTitle: record.custom_title,
    });
    setScreen('plan');
  };

  const handleRenameSavedPlan = async (id: string, newTitle: string) => {
    const updated = await savedPlansDb.renamePlan(id, newTitle);
    setSavedPlans((prev) => prev.map((item) => (item.id === id ? updated : item)));
    setGeneratedResult((prev) =>
      prev && prev.savedRecordId === id ? { ...prev, savedTitle: updated.custom_title } : prev
    );
  };

  const handleDeleteSavedPlan = async (id: string) => {
    await savedPlansDb.deletePlan(id);
    setSavedPlans((prev) => prev.filter((item) => item.id !== id));
    setGeneratedResult((prev) =>
      prev && prev.savedRecordId === id
        ? { ...prev, savedRecordId: undefined, savedTitle: undefined }
        : prev
    );
  };

  return (
    <div dir="rtl" className="fait-surface-bg min-h-screen text-slate-100 flex flex-col">
      {/* Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#060B16]/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setScreen('home')}
            className="flex items-center gap-2.5 text-start focus:outline-none"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Dumbbell className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-white">FAIT</div>
              <div className="text-[11px] text-sky-400">مُولّد خطط التمرين بالذكاء الاصطناعي</div>
            </div>
          </button>

          {/* Zone 2: Primary Navigation */}
          <nav aria-label="التنقل الرئيسي" className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setScreen('home')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                screen === 'home'
                  ? 'bg-blue-600/20 text-white border border-sky-500/40'
                  : 'text-slate-300 hover:bg-slate-800/70 hover:text-white border border-transparent'
              }`}
            >
              <Home className="h-3.5 w-3.5" />
              <span>الرئيسية</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (screen === 'step' || screen === 'review') return;
                if (hasDraft) {
                  setScreen('step');
                } else {
                  handleStartNew();
                }
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                screen === 'step' || screen === 'review' || screen === 'generating'
                  ? 'bg-blue-600/20 text-white border border-sky-500/40'
                  : 'text-slate-300 hover:bg-slate-800/70 hover:text-white border border-transparent'
              }`}
            >
              <PlusCircle className="h-3.5 w-3.5" />
              <span>الاستبيان</span>
            </button>

            <button
              type="button"
              onClick={() => setScreen('nutrition')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                screen === 'nutrition'
                  ? 'bg-blue-600/20 text-white border border-sky-500/40'
                  : 'text-slate-300 hover:bg-slate-800/70 hover:text-white border border-transparent'
              }`}
            >
              <Utensils className="h-3.5 w-3.5 text-emerald-400" />
              <span>تحليل التغذية</span>
            </button>

            <button
              type="button"
              onClick={() => setScreen('saved')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                screen === 'saved'
                  ? 'bg-blue-600/20 text-white border border-sky-500/40'
                  : 'text-slate-300 hover:bg-slate-800/70 hover:text-white border border-transparent'
              }`}
            >
              <BookmarkCheck className="h-3.5 w-3.5 text-sky-400" />
              <span>الخطط المحفوظة ({savedPlans.length})</span>
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div>
            <button
              type="button"
              onClick={handleStartNew}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0"
            >
              <span>ابدأ خطة جديدة</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {screen === 'nutrition' && <NutritionAnalysisScreen />}

        {screen === 'home' && (
          <HomeStartScreen
            savedCount={savedPlans.length}
            hasDraft={hasDraft}
            onStartNew={handleStartNew}
            onResumeDraft={handleResumeDraft}
            onOpenSaved={() => setScreen('saved')}
          />
        )}

        {screen === 'step' && (
          <QuestionnaireSteps
            currentStep={currentStep}
            questionnaire={questionnaire}
            catalogExercises={catalogExercises}
            fromReview={fromReview}
            onChange={updateQuestionnaire}
            onStepChange={(step) => setCurrentStep(step)}
            onFinishToReview={() => {
              setFromReview(false);
              setScreen('review');
            }}
            onBackToHome={() => setScreen('home')}
          />
        )}

        {screen === 'review' && (
          <ReviewAnswersScreen
            questionnaire={questionnaire}
            onEditSection={handleEditSectionFromReview}
            onBackToStep7={() => {
              setFromReview(false);
              setCurrentStep(7);
              setScreen('step');
            }}
            onGenerate={() => void handleGenerate()}
          />
        )}

        {screen === 'generating' && (
          <GeneratingScreen
            isLoading={isGenerating}
            error={generationError}
            onRetry={() => void handleGenerate()}
            onEditAnswers={() => setScreen('review')}
          />
        )}

        {screen === 'plan' && generatedResult && (
          <GeneratedPlanScreen
            plan={generatedResult.plan}
            metadata={generatedResult.metadata}
            isSaved={Boolean(generatedResult.savedRecordId)}
            savedTitle={generatedResult.savedTitle}
            isSaving={isSavingPlan}
            saveError={savePlanError}
            onSavePlan={() => void handleSaveCurrentPlan()}
            onCreateNewPlan={handleStartNew}
            onEditAnswers={() => setScreen('review')}
            onBackHome={() => setScreen('home')}
          />
        )}

        {screen === 'saved' && (
          <SavedPlansScreen
            plans={savedPlans}
            isLoading={isSavedLoading}
            error={savedListError}
            onOpenPlan={handleOpenSavedPlan}
            onRenamePlan={handleRenameSavedPlan}
            onDeletePlan={handleDeleteSavedPlan}
            onStartNew={handleStartNew}
          />
        )}
      </main>
    </div>
  );
}
