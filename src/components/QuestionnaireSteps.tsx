import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Plus, Trash2 } from 'lucide-react';
import type {
  ActivityLevel,
  BiologicalSex,
  EquipmentSelectionKey,
  ExperienceLevel,
  FitnessGoalOption,
  InjuryLimitationEntry,
  InjurySeverity,
  InjuryStatus,
  MedicalAssessmentState,
  MuscleGroup,
  PreferredSplitOption,
  TraineeQuestionnaire,
  TrainingIntensity,
  WeekdayKey,
  WorkoutExperienceHistory,
} from '../../shared/types.ts';
import type { ExerciseSearchOption } from '../api/geminiWorkoutApi.ts';
import {
  ACTIVITY_LEVEL_LABELS,
  BIOLOGICAL_SEX_LABELS,
  COMMON_INJURY_AREAS,
  COMMON_MOVEMENT_RESTRICTIONS,
  EQUIPMENT_OPTIONS,
  EXPERIENCE_HISTORY_LABELS,
  FITNESS_GOAL_OPTIONS,
  FITNESS_LEVEL_LABELS,
  INTENSITY_LABELS,
  MUSCLE_GROUP_OPTIONS,
  SPLIT_OPTIONS,
  WEEKDAY_OPTIONS,
} from '../data/questionnaireOptions.ts';
import { SearchableExercisePicker } from './SearchableExercisePicker.tsx';

export type QuestionnaireStepNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7;

const STEP_TITLES: Array<{ step: QuestionnaireStepNumber; title: string }> = [
  { step: 1, title: 'البيانات الشخصية' },
  { step: 2, title: 'الأهداف البدنية' },
  { step: 3, title: 'تفضيلات التمرين' },
  { step: 4, title: 'المعدات المتاحة' },
  { step: 5, title: 'تفضيلات التمارين' },
  { step: 6, title: 'الإصابات والقيود' },
  { step: 7, title: 'معلومات إضافية' },
];

interface QuestionnaireStepsProps {
  currentStep: QuestionnaireStepNumber;
  questionnaire: TraineeQuestionnaire;
  catalogExercises: ExerciseSearchOption[];
  fromReview: boolean;
  onChange: (updated: TraineeQuestionnaire) => void;
  onStepChange: (step: QuestionnaireStepNumber) => void;
  onFinishToReview: () => void;
  onBackToHome: () => void;
}

export function QuestionnaireSteps({
  currentStep,
  questionnaire,
  catalogExercises,
  fromReview,
  onChange,
  onStepChange,
  onFinishToReview,
  onBackToHome,
}: QuestionnaireStepsProps) {
  const [stepError, setStepError] = useState<string | null>(null);
  const [customEquipmentInput, setCustomEquipmentInput] = useState('');

  const updatePersonal = (patch: Partial<TraineeQuestionnaire['personalInfo']>) => {
    onChange({ ...questionnaire, personalInfo: { ...questionnaire.personalInfo, ...patch } });
    setStepError(null);
  };

  const updateGoals = (patch: Partial<TraineeQuestionnaire['fitnessGoals']>) => {
    onChange({ ...questionnaire, fitnessGoals: { ...questionnaire.fitnessGoals, ...patch } });
    setStepError(null);
  };

  const updatePrefs = (patch: Partial<TraineeQuestionnaire['workoutPreferences']>) => {
    onChange({
      ...questionnaire,
      workoutPreferences: { ...questionnaire.workoutPreferences, ...patch },
    });
    setStepError(null);
  };

  const updateEquipment = (patch: Partial<TraineeQuestionnaire['equipment']>) => {
    onChange({ ...questionnaire, equipment: { ...questionnaire.equipment, ...patch } });
    setStepError(null);
  };

  const updateExercisePrefs = (patch: Partial<TraineeQuestionnaire['exercisePreferences']>) => {
    onChange({
      ...questionnaire,
      exercisePreferences: { ...questionnaire.exercisePreferences, ...patch },
    });
    setStepError(null);
  };

  const updateInjuries = (patch: Partial<TraineeQuestionnaire['injuriesAndLimitations']>) => {
    onChange({
      ...questionnaire,
      injuriesAndLimitations: { ...questionnaire.injuriesAndLimitations, ...patch },
    });
    setStepError(null);
  };

  const updateAdditional = (patch: Partial<TraineeQuestionnaire['additionalInfo']>) => {
    onChange({ ...questionnaire, additionalInfo: { ...questionnaire.additionalInfo, ...patch } });
    setStepError(null);
  };

  const validateCurrentStep = (): boolean => {
    if (currentStep === 1) {
      const age = Number(questionnaire.personalInfo.age);
      const height = Number(questionnaire.personalInfo.height_cm);
      const weight = Number(questionnaire.personalInfo.weight_kg);
      if (!Number.isFinite(age) || age < 13 || age > 95) {
        setStepError('يرجى إدخال العمر بين 13 و 95 سنة للمتابعة.');
        return false;
      }
      if (!Number.isFinite(height) || height < 100 || height > 240) {
        setStepError('يرجى إدخال الطول الصحيح بالسنتيمتر (100 - 240).');
        return false;
      }
      if (!Number.isFinite(weight) || weight < 30 || weight > 280) {
        setStepError('يرجى إدخال الوزن الصحيح بالكيلوجرام (30 - 280).');
        return false;
      }
    }

    if (currentStep === 2) {
      if (questionnaire.fitnessGoals.selected_goals.length === 0) {
        setStepError('يرجى اختيار هدف لياقي واحد على الأقل.');
        return false;
      }
      if (!questionnaire.fitnessGoals.primary_goal) {
        setStepError('يرجى تحديد الهدف الأساسي.');
        return false;
      }
    }

    if (currentStep === 3) {
      const dur = Number(questionnaire.workoutPreferences.max_session_duration_minutes);
      if (!Number.isFinite(dur) || dur < 15 || dur > 180) {
        setStepError('يرجى تحديد مدة الجلسة بين 15 و 180 دقيقة.');
        return false;
      }
    }

    if (currentStep === 4) {
      if (
        questionnaire.equipment.selected_equipment.length === 0 &&
        questionnaire.equipment.custom_equipment.length === 0
      ) {
        setStepError('يرجى اختيار المعدات المتوفرة لديك (أو اختيار وزن الجسم فقط).');
        return false;
      }
    }

    if (currentStep === 6 && questionnaire.injuriesAndLimitations.has_injuries) {
      if (questionnaire.injuriesAndLimitations.issues.length === 0) {
        setStepError('أضف تفاصيل الإصابة أو القيود الجسدية، أو اختر عدم وجود إصابات.');
        return false;
      }
      const missingArea = questionnaire.injuriesAndLimitations.issues.some(
        (iss) => !iss.body_area.trim() || !iss.description.trim()
      );
      if (missingArea) {
        setStepError('يرجى تحديد المنطقة المصابة ووصف الألم أو القيد لكل بند مضاف.');
        return false;
      }
    }

    setStepError(null);
    return true;
  };

  const handleNext = () => {
    if (!validateCurrentStep()) return;
    if (fromReview) {
      onFinishToReview();
      return;
    }
    if (currentStep < 7) {
      onStepChange((currentStep + 1) as QuestionnaireStepNumber);
    } else {
      onFinishToReview();
    }
  };

  const handleBack = () => {
    setStepError(null);
    if (currentStep === 1) {
      onBackToHome();
    } else {
      onStepChange((currentStep - 1) as QuestionnaireStepNumber);
    }
  };

  const toggleGoal = (goalKey: FitnessGoalOption) => {
    const current = questionnaire.fitnessGoals.selected_goals;
    const exists = current.includes(goalKey);
    const nextSelected = exists ? current.filter((g) => g !== goalKey) : [...current, goalKey];

    let nextPrimary = questionnaire.fitnessGoals.primary_goal;
    if (!nextSelected.includes(nextPrimary)) {
      nextPrimary = nextSelected[0] ?? goalKey;
    }
    const nextSecondary = nextSelected.filter((g) => g !== nextPrimary);

    updateGoals({
      selected_goals: nextSelected,
      primary_goal: nextPrimary,
      secondary_goals: nextSecondary,
    });
  };

  const setPrimaryGoal = (goalKey: FitnessGoalOption) => {
    const nextSelected = questionnaire.fitnessGoals.selected_goals.includes(goalKey)
      ? questionnaire.fitnessGoals.selected_goals
      : [...questionnaire.fitnessGoals.selected_goals, goalKey];
    updateGoals({
      selected_goals: nextSelected,
      primary_goal: goalKey,
      secondary_goals: nextSelected.filter((g) => g !== goalKey),
    });
  };

  const toggleMuscle = (
    field: 'priority_muscles' | 'preferred_muscles' | 'less_frequent_muscles',
    muscle: MuscleGroup,
    source: 'goals' | 'prefs'
  ) => {
    if (source === 'goals') {
      const list = questionnaire.fitnessGoals.priority_muscles;
      const next = list.includes(muscle) ? list.filter((m) => m !== muscle) : [...list, muscle];
      updateGoals({ priority_muscles: next });
    } else {
      const list = questionnaire.exercisePreferences[field];
      const next = list.includes(muscle) ? list.filter((m) => m !== muscle) : [...list, muscle];
      updateExercisePrefs({ [field]: next });
    }
  };

  const toggleWeekday = (day: WeekdayKey) => {
    const training = questionnaire.workoutPreferences.preferred_training_days;
    const exists = training.includes(day);
    const nextTraining = exists ? training.filter((d) => d !== day) : [...training, day];
    const nextRest = WEEKDAY_OPTIONS.map((w) => w.key).filter((k) => !nextTraining.includes(k));
    updatePrefs({
      preferred_training_days: nextTraining,
      preferred_rest_days: nextRest,
    });
  };

  const toggleEquipment = (key: EquipmentSelectionKey) => {
    const list = questionnaire.equipment.selected_equipment;
    const next = list.includes(key) ? list.filter((k) => k !== key) : [...list, key];
    updateEquipment({ selected_equipment: next });
  };

  const addCustomEquipment = () => {
    const val = customEquipmentInput.trim();
    if (!val) return;
    if (!questionnaire.equipment.custom_equipment.includes(val)) {
      updateEquipment({
        custom_equipment: [...questionnaire.equipment.custom_equipment, val],
      });
    }
    setCustomEquipmentInput('');
  };

  const addInjuryEntry = () => {
    const entry: InjuryLimitationEntry = {
      id: `inj_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      body_area: 'الركبة',
      description: '',
      status: 'current',
      severity: 'mild',
      medically_assessed: 'no',
      movement_restrictions: [],
      exercises_to_avoid: '',
    };
    updateInjuries({
      has_injuries: true,
      issues: [...questionnaire.injuriesAndLimitations.issues, entry],
    });
  };

  const updateInjuryEntry = (id: string, patch: Partial<InjuryLimitationEntry>) => {
    updateInjuries({
      issues: questionnaire.injuriesAndLimitations.issues.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    });
  };

  const removeInjuryEntry = (id: string) => {
    const next = questionnaire.injuriesAndLimitations.issues.filter((i) => i.id !== id);
    updateInjuries({
      issues: next,
      has_injuries: next.length > 0 ? questionnaire.injuriesAndLimitations.has_injuries : false,
    });
  };

  const toggleInjuryRestriction = (id: string, restriction: string) => {
    const entry = questionnaire.injuriesAndLimitations.issues.find((i) => i.id === id);
    if (!entry) return;
    const exists = entry.movement_restrictions.includes(restriction);
    const next = exists
      ? entry.movement_restrictions.filter((r) => r !== restriction)
      : [...entry.movement_restrictions, restriction];
    updateInjuryEntry(id, { movement_restrictions: next });
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 py-2">
      {/* Step Navigation Strip */}
      <nav aria-label="خطوات الاستبيان" className="overflow-x-auto pb-1">
        <ol className="flex min-w-max items-center gap-2">
          {STEP_TITLES.map((item) => {
            const isActive = item.step === currentStep;
            const isPast = item.step < currentStep;
            return (
              <li key={item.step}>
                <button
                  type="button"
                  onClick={() => {
                    setStepError(null);
                    onStepChange(item.step);
                  }}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-sky-500 bg-blue-600/20 text-white'
                      : isPast
                        ? 'border-slate-700 bg-[#0B1324] text-sky-300 hover:border-slate-500'
                        : 'border-slate-800/80 bg-[#0B1324]/50 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span className="font-mono tabular-nums text-[11px] opacity-80">0{item.step}</span>
                  <span>{item.title}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Main Step Card */}
      <section className="rounded-xl border border-slate-800 bg-[#0B1324] p-6 sm:p-8">
        {/* STEP 1: PERSONAL INFORMATION */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div>
              <p className="text-xs font-medium text-sky-400">الخطوة 1 من 7</p>
              <h2 className="mt-1 text-2xl font-bold text-white">المعلومات الشخصية والمستوى البدني</h2>
              <p className="mt-1 text-sm text-slate-400">
                تُستخدم هذه المعطيات لحساب الأحمال الآمنة وعدد الجلسات المناسب دون افتراض أي بيانات غير مدخلة.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  الاسم الكامل (اختياري)
                </label>
                <input
                  type="text"
                  value={questionnaire.personalInfo.full_name ?? ''}
                  onChange={(e) => updatePersonal({ full_name: e.target.value })}
                  placeholder="مثال: سارة أحمد"
                  className="w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  العمر (بالسنوات) <span className="text-rose-400">*</span>
                </label>
                <input
                  type="number"
                  min={13}
                  max={95}
                  value={questionnaire.personalInfo.age}
                  onChange={(e) =>
                    updatePersonal({ age: e.target.value === '' ? '' : Number(e.target.value) })
                  }
                  placeholder="مثال: 25"
                  className="w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white tabular-nums placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  الجنس البيولوجي (اختياري)
                </label>
                <select
                  value={questionnaire.personalInfo.biological_sex ?? 'prefer_not_to_say'}
                  onChange={(e) => updatePersonal({ biological_sex: e.target.value as BiologicalSex })}
                  className="w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white focus:border-sky-500 focus:outline-none"
                >
                  {Object.entries(BIOLOGICAL_SEX_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  الطول (سم) <span className="text-rose-400">*</span>
                </label>
                <input
                  type="number"
                  min={100}
                  max={240}
                  value={questionnaire.personalInfo.height_cm}
                  onChange={(e) =>
                    updatePersonal({
                      height_cm: e.target.value === '' ? '' : Number(e.target.value),
                    })
                  }
                  placeholder="مثال: 175"
                  className="w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white tabular-nums placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  الوزن (كجم) <span className="text-rose-400">*</span>
                </label>
                <input
                  type="number"
                  min={30}
                  max={280}
                  value={questionnaire.personalInfo.weight_kg}
                  onChange={(e) =>
                    updatePersonal({
                      weight_kg: e.target.value === '' ? '' : Number(e.target.value),
                    })
                  }
                  placeholder="مثال: 74"
                  className="w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white tabular-nums placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  مستوى النشاط اليومي الحالي
                </label>
                <select
                  value={questionnaire.personalInfo.current_activity_level}
                  onChange={(e) =>
                    updatePersonal({ current_activity_level: e.target.value as ActivityLevel })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white focus:border-sky-500 focus:outline-none"
                >
                  {Object.entries(ACTIVITY_LEVEL_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2.5">
              <label className="block text-xs font-medium text-slate-300">مستوى اللياقة الحالي</label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {(Object.keys(FITNESS_LEVEL_LABELS) as ExperienceLevel[]).map((lvl) => {
                  const active = questionnaire.personalInfo.fitness_level === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => updatePersonal({ fitness_level: lvl })}
                      className={`rounded-lg border px-4 py-3 text-start text-sm font-medium transition-colors ${
                        active
                          ? 'border-sky-500 bg-blue-600/20 text-white'
                          : 'border-slate-800 bg-[#060B16]/70 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      {FITNESS_LEVEL_LABELS[lvl]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5">
              <label className="block text-xs font-medium text-slate-300">خبرتك السابقة في التمرين</label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {(Object.keys(EXPERIENCE_HISTORY_LABELS) as WorkoutExperienceHistory[]).map((hist) => {
                  const active = questionnaire.personalInfo.previous_workout_experience === hist;
                  return (
                    <button
                      key={hist}
                      type="button"
                      onClick={() => updatePersonal({ previous_workout_experience: hist })}
                      className={`rounded-lg border px-3.5 py-2.5 text-start text-xs font-medium transition-colors ${
                        active
                          ? 'border-sky-500 bg-blue-600/20 text-white'
                          : 'border-slate-800 bg-[#060B16]/70 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      {EXPERIENCE_HISTORY_LABELS[hist]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  الأنظمة التدريبية السابقة (اختياري)
                </label>
                <input
                  type="text"
                  value={questionnaire.personalInfo.previous_training_routines ?? ''}
                  onChange={(e) => updatePersonal({ previous_training_routines: e.target.value })}
                  placeholder="مثال: جربت علوي/سفلي لمدة شهرين ثم توقفت"
                  className="w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  ملاحظات إضافية عن الخبرة السابقة (اختياري)
                </label>
                <input
                  type="text"
                  value={questionnaire.personalInfo.previous_experience_notes ?? ''}
                  onChange={(e) => updatePersonal({ previous_experience_notes: e.target.value })}
                  placeholder="مثال: ألتزم جيداً بالتمارين الصباحية"
                  className="w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: FITNESS GOALS */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div>
              <p className="text-xs font-medium text-sky-400">الخطوة 2 من 7</p>
              <h2 className="mt-1 text-2xl font-bold text-white">الأهداف البدنية والفترة المستهدفة</h2>
              <p className="mt-1 text-sm text-slate-400">
                اختر هدفاً واحداً أو أكثر من القائمة، ثم حدد الهدف الأساسي الأهم لتركيز الخطة عليه.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {FITNESS_GOAL_OPTIONS.map((goal) => {
                const isSelected = questionnaire.fitnessGoals.selected_goals.includes(goal.key);
                const isPrimary = questionnaire.fitnessGoals.primary_goal === goal.key;
                return (
                  <div
                    key={goal.key}
                    className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                      isPrimary
                        ? 'border-sky-500 bg-blue-600/20'
                        : isSelected
                          ? 'border-blue-500/50 bg-blue-950/30'
                          : 'border-slate-800 bg-[#060B16]/70'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleGoal(goal.key)}
                      className="text-start"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-white">{goal.label_ar}</span>
                        {isSelected && <Check className="h-4 w-4 shrink-0 text-sky-400" />}
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                        {goal.description_ar}
                      </p>
                    </button>

                    {isSelected && (
                      <div className="mt-3 border-t border-slate-800/80 pt-2.5">
                        <button
                          type="button"
                          onClick={() => setPrimaryGoal(goal.key)}
                          className={`text-xs font-medium transition-colors ${
                            isPrimary ? 'text-sky-300' : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {isPrimary ? '✓ هذا هو الهدف الأساسي' : 'تعيين كهدف أساسي'}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  المدة الزمنية المستهدفة (بالأسابيع)
                </label>
                <input
                  type="number"
                  min={2}
                  max={52}
                  value={questionnaire.fitnessGoals.target_period_weeks}
                  onChange={(e) =>
                    updateGoals({
                      target_period_weeks: Math.max(2, Math.min(52, Number(e.target.value) || 8)),
                    })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white tabular-nums focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  النتائج المحددة التي تتطلع إليها (اختياري)
                </label>
                <input
                  type="text"
                  value={questionnaire.fitnessGoals.expected_results ?? ''}
                  onChange={(e) => updateGoals({ expected_results: e.target.value })}
                  placeholder="مثال: خسارة 4 كجم مع الحفاظ على قوة الذراعين والظهر"
                  className="w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-300">
                مجموعات عضلية ذات أولوية (اختياري)
              </label>
              <div className="flex flex-wrap gap-2">
                {MUSCLE_GROUP_OPTIONS.map((m) => {
                  const active = questionnaire.fitnessGoals.priority_muscles.includes(m.key);
                  return (
                    <button
                      key={m.key}
                      type="button"
                      onClick={() => toggleMuscle('priority_muscles', m.key, 'goals')}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? 'border-sky-500 bg-blue-600/20 text-white'
                          : 'border-slate-800 bg-[#060B16] text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      {m.label_ar}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: WORKOUT PREFERENCES */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div>
              <p className="text-xs font-medium text-sky-400">الخطوة 3 من 7</p>
              <h2 className="mt-1 text-2xl font-bold text-white">جدول التمرين وأسلوب التدريب</h2>
              <p className="mt-1 text-sm text-slate-400">
                حدد عدد أيام التدريب الأسبوعية ومدة الحصة والأيام المفضلة لديك.
              </p>
            </div>

            <div className="space-y-2.5">
              <label className="block text-xs font-medium text-slate-300">
                عدد أيام التمرين في الأسبوع: <span className="font-mono text-sky-400">{questionnaire.workoutPreferences.days_per_week}</span> أيام
              </label>
              <div className="grid grid-cols-7 gap-2">
                {[1, 2, 3, 4, 5, 6, 7].map((d) => {
                  const active = questionnaire.workoutPreferences.days_per_week === d;
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => updatePrefs({ days_per_week: d })}
                      className={`min-h-11 rounded-lg border font-mono text-sm font-semibold tabular-nums transition-colors ${
                        active
                          ? 'border-sky-500 bg-blue-600/25 text-white'
                          : 'border-slate-800 bg-[#060B16] text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5">
              <label className="block text-xs font-medium text-slate-300">
                الأيام المفضلة للتمرين (باقي الأيام ستُعامل كأيام راحة)
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-7">
                {WEEKDAY_OPTIONS.map((w) => {
                  const isWorkout = questionnaire.workoutPreferences.preferred_training_days.includes(w.key);
                  return (
                    <button
                      key={w.key}
                      type="button"
                      onClick={() => toggleWeekday(w.key)}
                      className={`rounded-lg border px-2.5 py-2.5 text-center text-xs font-medium transition-colors ${
                        isWorkout
                          ? 'border-sky-500 bg-blue-600/20 text-white'
                          : 'border-slate-800 bg-[#060B16] text-slate-400 hover:border-slate-600'
                      }`}
                    >
                      <div>{w.label_ar}</div>
                      <div className="mt-0.5 text-[11px] opacity-80">
                        {isWorkout ? 'تمرين' : 'راحة'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  الحد الأقصى لمدة الجلسة (بالدقائق)
                </label>
                <input
                  type="number"
                  min={15}
                  max={180}
                  step={5}
                  value={questionnaire.workoutPreferences.max_session_duration_minutes}
                  onChange={(e) =>
                    updatePrefs({
                      max_session_duration_minutes: Number(e.target.value) || 45,
                    })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white tabular-nums focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">الشدة التدريبية المفضلة</label>
                <div className="grid grid-cols-3 gap-2">
                  {(Object.keys(INTENSITY_LABELS) as TrainingIntensity[]).map((intKey) => {
                    const active = questionnaire.workoutPreferences.preferred_intensity === intKey;
                    return (
                      <button
                        key={intKey}
                        type="button"
                        onClick={() => updatePrefs({ preferred_intensity: intKey })}
                        className={`rounded-lg border px-2 py-2.5 text-center text-xs font-medium transition-colors ${
                          active
                            ? 'border-sky-500 bg-blue-600/20 text-white'
                            : 'border-slate-800 bg-[#060B16] text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        {INTENSITY_LABELS[intKey].split(' ')[0]}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <label className="block text-xs font-medium text-slate-300">نظام التقسيم التدريبي المفضل</label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {SPLIT_OPTIONS.map((sp) => {
                  const active = questionnaire.workoutPreferences.preferred_split === sp.key;
                  return (
                    <button
                      key={sp.key}
                      type="button"
                      onClick={() => updatePrefs({ preferred_split: sp.key as PreferredSplitOption })}
                      className={`rounded-xl border p-3.5 text-start transition-colors ${
                        active
                          ? 'border-sky-500 bg-blue-600/20 text-white'
                          : 'border-slate-800 bg-[#060B16]/70 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <div className="text-sm font-semibold text-white">{sp.label_ar}</div>
                      <div className="mt-1 text-xs text-slate-400">{sp.desc_ar}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: EQUIPMENT SELECTION */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div>
              <p className="text-xs font-medium text-sky-400">الخطوة 4 من 7</p>
              <h2 className="mt-1 text-2xl font-bold text-white">المعدات والأدوات المتاحة للتمرين</h2>
              <p className="mt-1 text-sm text-slate-400">
                سيقتصر Gemini حصرياً على التمارين الممكن أداؤها بالمعدات التي تحددها هنا.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {EQUIPMENT_OPTIONS.map((eq) => {
                const active = questionnaire.equipment.selected_equipment.includes(eq.key);
                return (
                  <button
                    key={eq.key}
                    type="button"
                    onClick={() => toggleEquipment(eq.key)}
                    className={`rounded-xl border p-4 text-start transition-colors ${
                      active
                        ? 'border-sky-500 bg-blue-600/20 text-white'
                        : 'border-slate-800 bg-[#060B16]/70 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-white">{eq.label_ar}</span>
                      {active && <Check className="h-4 w-4 shrink-0 text-sky-400" />}
                    </div>
                    <p className="mt-1 text-xs text-slate-400">{eq.hint_ar}</p>
                  </button>
                );
              })}
            </div>

            <div className="space-y-3 rounded-xl border border-slate-800/90 bg-[#060B16]/60 p-4">
              <label className="block text-xs font-medium text-slate-300">
                إضافة معدات مخصصة أخرى (اختياري، مثل: Kettlebell، TRX، دراجة ثابتة)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={customEquipmentInput}
                  onChange={(e) => setCustomEquipmentInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustomEquipment();
                    }
                  }}
                  placeholder="اكتب اسم الأداة ثم اضغط إضافة..."
                  className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-[#0B1324] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={addCustomEquipment}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-medium text-white hover:bg-slate-700 whitespace-nowrap shrink-0"
                >
                  <Plus className="h-4 w-4" />
                  <span>إضافة</span>
                </button>
              </div>

              {questionnaire.equipment.custom_equipment.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {questionnaire.equipment.custom_equipment.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() =>
                        updateEquipment({
                          custom_equipment: questionnaire.equipment.custom_equipment.filter(
                            (x) => x !== item
                          ),
                        })
                      }
                      className="inline-flex items-center gap-2 rounded-lg border border-sky-500/40 bg-sky-500/10 px-3 py-1 text-xs text-sky-200 hover:bg-sky-500/20"
                    >
                      <span>{item}</span>
                      <span aria-hidden="true">×</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* STEP 5: EXERCISE PREFERENCES (TWO SEARCHABLE SELECTORS) */}
        {currentStep === 5 && (
          <div className="space-y-6">
            <div>
              <p className="text-xs font-medium text-sky-400">الخطوة 5 من 7</p>
              <h2 className="mt-1 text-2xl font-bold text-white">تفضيلات التمارين والعضلات</h2>
              <p className="mt-1 text-sm text-slate-400">
                اختر التمارين التي ترغب بوجودها، وحدد أي تمارين لا ترغب بوجودها إطلاقاً في خطتك.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <SearchableExercisePicker
                title="أ. التمارين التي أريدها (Exercises I WANT)"
                subtitle="سيحرص Gemini على إدراجها متى ما كانت آمنة ومناسبة لمعداتك."
                variant="wanted"
                catalogExercises={catalogExercises}
                selected={questionnaire.exercisePreferences.exercises_wanted}
                conflictingItems={questionnaire.exercisePreferences.exercises_disliked}
                onChange={(items) => updateExercisePrefs({ exercises_wanted: items })}
              />

              <SearchableExercisePicker
                title="ب. التمارين التي لا أريدها (Exercises I DON'T WANT)"
                subtitle="سيتم استبعاد هذه التمارين تماماً ولن تظهر في خطتك."
                variant="disliked"
                catalogExercises={catalogExercises}
                selected={questionnaire.exercisePreferences.exercises_disliked}
                conflictingItems={questionnaire.exercisePreferences.exercises_wanted}
                onChange={(items) => updateExercisePrefs({ exercises_disliked: items })}
              />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="block text-xs font-medium text-slate-300">عضلات مفضلة للتدريب</label>
                <div className="flex flex-wrap gap-2">
                  {MUSCLE_GROUP_OPTIONS.map((m) => {
                    const active = questionnaire.exercisePreferences.preferred_muscles.includes(m.key);
                    return (
                      <button
                        key={m.key}
                        type="button"
                        onClick={() => toggleMuscle('preferred_muscles', m.key, 'prefs')}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
                          active
                            ? 'border-sky-500 bg-blue-600/20 text-white'
                            : 'border-slate-800 bg-[#060B16] text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        {m.label_ar}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-medium text-slate-300">
                  عضلات ترغب بتدريبها بتكرار أقل (اختياري)
                </label>
                <div className="flex flex-wrap gap-2">
                  {MUSCLE_GROUP_OPTIONS.map((m) => {
                    const active = questionnaire.exercisePreferences.less_frequent_muscles.includes(
                      m.key
                    );
                    return (
                      <button
                        key={m.key}
                        type="button"
                        onClick={() => toggleMuscle('less_frequent_muscles', m.key, 'prefs')}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
                          active
                            ? 'border-amber-500/70 bg-amber-500/15 text-amber-200'
                            : 'border-slate-800 bg-[#060B16] text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        {m.label_ar}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  تمارين تجدها صعبة أو غير مريحة (اختياري)
                </label>
                <input
                  type="text"
                  value={questionnaire.exercisePreferences.difficult_exercises ?? ''}
                  onChange={(e) => updateExercisePrefs({ difficult_exercises: e.target.value })}
                  placeholder="مثال: الاندفاع الخلفي أو العقلة بدون مساعدة"
                  className="w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  تفضيلات إضافية للتمارين (اختياري)
                </label>
                <input
                  type="text"
                  value={questionnaire.exercisePreferences.additional_preferences ?? ''}
                  onChange={(e) => updateExercisePrefs({ additional_preferences: e.target.value })}
                  placeholder="مثال: أفضل التمارين البسيطة عالية الأمان"
                  className="w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 6: INJURIES AND LIMITATIONS */}
        {currentStep === 6 && (
          <div className="space-y-6">
            <div>
              <p className="text-xs font-medium text-sky-400">الخطوة 6 من 7</p>
              <h2 className="mt-1 text-2xl font-bold text-white">الإصابات والآلام والقيود الحركية</h2>
              <p className="mt-1 text-sm text-slate-400">
                السلامة أولاً: سيتم استبعاد أي تمرين قد يضغط على منطقة مصابة. في حال وجود ألم شديد أو حاد أو
                غير مقيم طبياً، سيتوقف النظام عن إصدار خطة اعتيادية وينصحك بمراجعة مختص.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => updateInjuries({ has_injuries: false, issues: [] })}
                className={`rounded-xl border p-4 text-start transition-colors ${
                  !questionnaire.injuriesAndLimitations.has_injuries
                    ? 'border-sky-500 bg-blue-600/20 text-white'
                    : 'border-slate-800 bg-[#060B16]/70 text-slate-300 hover:border-slate-600'
                }`}
              >
                <div className="text-sm font-semibold text-white">لا توجد إصابات أو قيود جسدية حالياً</div>
                <div className="mt-1 text-xs text-slate-400">أتمتع بجاهزية حركية طبيعية دون آلام مفاصل</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (questionnaire.injuriesAndLimitations.issues.length === 0) {
                    addInjuryEntry();
                  } else {
                    updateInjuries({ has_injuries: true });
                  }
                }}
                className={`rounded-xl border p-4 text-start transition-colors ${
                  questionnaire.injuriesAndLimitations.has_injuries
                    ? 'border-amber-500 bg-amber-500/15 text-white'
                    : 'border-slate-800 bg-[#060B16]/70 text-slate-300 hover:border-slate-600'
                }`}
              >
                <div className="text-sm font-semibold text-white">لدي إصابة أو ألم أو قيد حركي</div>
                <div className="mt-1 text-xs text-slate-400">إضافة تفاصيل كل إصابة لضمان تكييف البرنامج بأمان</div>
              </button>
            </div>

            {questionnaire.injuriesAndLimitations.has_injuries && (
              <div className="space-y-4">
                {questionnaire.injuriesAndLimitations.issues.map((issue, idx) => (
                  <div
                    key={issue.id}
                    className="space-y-4 rounded-xl border border-slate-700/80 bg-[#060B16]/80 p-5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-white">إصابة / قيد #{idx + 1}</h3>
                      <button
                        type="button"
                        onClick={() => removeInjuryEntry(issue.id)}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs text-rose-300 hover:bg-rose-950/50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>حذف</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-300">المنطقة المصابة</label>
                        <select
                          value={COMMON_INJURY_AREAS.includes(issue.body_area) ? issue.body_area : 'أخرى'}
                          onChange={(e) =>
                            updateInjuryEntry(issue.id, {
                              body_area: e.target.value === 'أخرى' ? '' : e.target.value,
                            })
                          }
                          className="w-full rounded-lg border border-slate-700 bg-[#0B1324] px-3 py-2 text-xs text-white focus:border-sky-500 focus:outline-none"
                        >
                          {COMMON_INJURY_AREAS.map((area) => (
                            <option key={area} value={area}>
                              {area}
                            </option>
                          ))}
                          <option value="أخرى">منطقة أخرى</option>
                        </select>
                        {!COMMON_INJURY_AREAS.includes(issue.body_area) && (
                          <input
                            type="text"
                            value={issue.body_area}
                            onChange={(e) => updateInjuryEntry(issue.id, { body_area: e.target.value })}
                            placeholder="اكتب اسم المنطقة..."
                            className="mt-2 w-full rounded-lg border border-slate-700 bg-[#0B1324] px-3 py-2 text-xs text-white focus:border-sky-500 focus:outline-none"
                          />
                        )}
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-300">الحالة</label>
                        <select
                          value={issue.status}
                          onChange={(e) =>
                            updateInjuryEntry(issue.id, { status: e.target.value as InjuryStatus })
                          }
                          className="w-full rounded-lg border border-slate-700 bg-[#0B1324] px-3 py-2 text-xs text-white focus:border-sky-500 focus:outline-none"
                        >
                          <option value="current">حالية</option>
                          <option value="historical">سابقة / متعافية</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-300">درجة الألم / الشدة</label>
                        <select
                          value={issue.severity}
                          onChange={(e) =>
                            updateInjuryEntry(issue.id, { severity: e.target.value as InjurySeverity })
                          }
                          className="w-full rounded-lg border border-slate-700 bg-[#0B1324] px-3 py-2 text-xs text-white focus:border-sky-500 focus:outline-none"
                        >
                          <option value="mild">خفيفة ومستقرة</option>
                          <option value="moderate">متوسطة تحتاج تجنب الضغط</option>
                          <option value="severe_or_acute">شديدة أو حادة أو غير مفسرة</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-300">هل تم تقييمها طبياً؟</label>
                        <select
                          value={issue.medically_assessed}
                          onChange={(e) =>
                            updateInjuryEntry(issue.id, {
                              medically_assessed: e.target.value as MedicalAssessmentState,
                            })
                          }
                          className="w-full rounded-lg border border-slate-700 bg-[#0B1324] px-3 py-2 text-xs text-white focus:border-sky-500 focus:outline-none"
                        >
                          <option value="yes">نعم، تم التقييم الطبي</option>
                          <option value="no">لا، لم يتم تقييمها طبياً</option>
                          <option value="unsure">غير متأكد</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-300">
                        وصف المشكلة أو متى يظهر الألم <span className="text-rose-400">*</span>
                      </label>
                      <textarea
                        rows={2}
                        value={issue.description}
                        onChange={(e) => updateInjuryEntry(issue.id, { description: e.target.value })}
                        placeholder="مثال: انزعاج خفيف في الركبة اليمنى عند النزول العميق في السكوات..."
                        className="w-full rounded-lg border border-slate-700 bg-[#0B1324] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-slate-300">
                        قيود حركية معروفة (اختر ما ينطبق)
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {COMMON_MOVEMENT_RESTRICTIONS.map((rest) => {
                          const active = issue.movement_restrictions.includes(rest);
                          return (
                            <button
                              key={rest}
                              type="button"
                              onClick={() => toggleInjuryRestriction(issue.id, rest)}
                              className={`rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
                                active
                                  ? 'border-amber-500 bg-amber-500/20 text-amber-200'
                                  : 'border-slate-800 bg-[#0B1324] text-slate-300 hover:border-slate-600'
                              }`}
                            >
                              {rest}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-300">
                        تمارين أوصى الطبيب أو المختص بتجنبها (اختياري)
                      </label>
                      <input
                        type="text"
                        value={issue.exercises_to_avoid ?? ''}
                        onChange={(e) =>
                          updateInjuryEntry(issue.id, { exercises_to_avoid: e.target.value })
                        }
                        placeholder="مثال: Barbell Back Squat، القفز، الديدلفت الثقيل"
                        className="w-full rounded-lg border border-slate-700 bg-[#0B1324] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
                      />
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addInjuryEntry}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#060B16] px-4 py-2 text-xs font-medium text-sky-300 hover:border-sky-500"
                >
                  <Plus className="h-4 w-4" />
                  <span>إضافة إصابة أو قيد آخر</span>
                </button>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                ملاحظات إضافية عن السلامة الجسدية (اختياري)
              </label>
              <textarea
                rows={2}
                value={questionnaire.injuriesAndLimitations.additional_notes ?? ''}
                onChange={(e) => updateInjuries({ additional_notes: e.target.value })}
                placeholder="أي تفاصيل أخرى تساعد Gemini على مراعاة سلامتك..."
                className="w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* STEP 7: ADDITIONAL INFORMATION */}
        {currentStep === 7 && (
          <div className="space-y-6">
            <div>
              <p className="text-xs font-medium text-sky-400">الخطوة 7 من 7</p>
              <h2 className="mt-1 text-2xl font-bold text-white">معلومات إضافية اختيارية</h2>
              <p className="mt-1 text-sm text-slate-400">
                جميع الحقول في هذه الخطوة اختيارية، وتساعد في تخصيص الاستشفاء والأحمال بشكل أدق.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  متوسط ساعات النوم يومياً
                </label>
                <input
                  type="number"
                  min={3}
                  max={14}
                  step={0.5}
                  value={questionnaire.additionalInfo.sleep_hours_avg ?? ''}
                  onChange={(e) =>
                    updateAdditional({
                      sleep_hours_avg: e.target.value === '' ? '' : Number(e.target.value),
                    })
                  }
                  placeholder="مثال: 7"
                  className="w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white tabular-nums placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  جودة الاستشفاء وتوفر الراحة
                </label>
                <select
                  value={questionnaire.additionalInfo.recovery_availability ?? ''}
                  onChange={(e) =>
                    updateAdditional({
                      recovery_availability: e.target.value as
                        | ''
                        | 'poor'
                        | 'moderate'
                        | 'good'
                        | 'excellent',
                    })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white focus:border-sky-500 focus:outline-none"
                >
                  <option value="">غير محدد</option>
                  <option value="poor">ضعيف (ضغط عمل أو نوم متقطع)</option>
                  <option value="moderate">متوسط</option>
                  <option value="good">جيد</option>
                  <option value="excellent">ممتاز</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  الروتين التدريبي الحالي (إن وجد)
                </label>
                <input
                  type="text"
                  value={questionnaire.additionalInfo.current_routine ?? ''}
                  onChange={(e) => updateAdditional({ current_routine: e.target.value })}
                  placeholder="مثال: مشي 3 مرات أسبوعياً"
                  className="w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  خطط تمرين سابقة جربتها
                </label>
                <input
                  type="text"
                  value={questionnaire.additionalInfo.previous_plans ?? ''}
                  onChange={(e) => updateAdditional({ previous_plans: e.target.value })}
                  placeholder="مثال: Push Pull Legs لمدة 8 أسابيع"
                  className="w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                تفضيلات أخرى أو ملاحظات إضافية ترسل إلى Gemini
              </label>
              <textarea
                rows={3}
                value={questionnaire.additionalInfo.notes_for_gemini ?? ''}
                onChange={(e) => updateAdditional({ notes_for_gemini: e.target.value })}
                placeholder="أضف أي تفاصيل إضافية مثل أوقات التمرين أو تفضيل إحماء معين..."
                className="w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Inline Step Error */}
        {stepError && (
          <div className="mt-5 rounded-lg border border-rose-500/40 bg-rose-950/40 px-4 py-3 text-xs font-medium text-rose-200">
            {stepError}
          </div>
        )}

        {/* Footer Actions */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-5">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-700 bg-[#060B16] px-5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-slate-500 whitespace-nowrap shrink-0"
          >
            <ArrowRight className="h-4 w-4" />
            <span>{currentStep === 1 ? 'العودة للرئيسية' : 'السابق'}</span>
          </button>

          <div className="flex items-center gap-3">
            {fromReview && (
              <button
                type="button"
                onClick={() => {
                  if (validateCurrentStep()) onFinishToReview();
                }}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0"
              >
                <span>حفظ والعودة للمراجعة</span>
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}

            {!fromReview && (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0"
              >
                <span>{currentStep === 7 ? 'مراجعة جميع الإجابات' : 'التالي'}</span>
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
