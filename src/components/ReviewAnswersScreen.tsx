import { ArrowRight, Edit3, Sparkles } from 'lucide-react';
import type { TraineeQuestionnaire } from '../../shared/types.ts';
import {
  ACTIVITY_LEVEL_LABELS,
  BIOLOGICAL_SEX_LABELS,
  EQUIPMENT_OPTIONS,
  EXPERIENCE_HISTORY_LABELS,
  FITNESS_GOAL_OPTIONS,
  FITNESS_LEVEL_LABELS,
  INTENSITY_LABELS,
  MUSCLE_GROUP_OPTIONS,
  SPLIT_OPTIONS,
  WEEKDAY_OPTIONS,
} from '../data/questionnaireOptions.ts';
import type { QuestionnaireStepNumber } from './QuestionnaireSteps.tsx';

interface ReviewAnswersScreenProps {
  questionnaire: TraineeQuestionnaire;
  onEditSection: (step: QuestionnaireStepNumber) => void;
  onBackToStep7: () => void;
  onGenerate: () => void;
}

const UNSET = 'غير محدد';

function textOrUnset(val?: string | number | ''): string {
  if (val === undefined || val === null || val === '') return UNSET;
  const str = String(val).trim();
  return str.length > 0 ? str : UNSET;
}

export function ReviewAnswersScreen({
  questionnaire,
  onEditSection,
  onBackToStep7,
  onGenerate,
}: ReviewAnswersScreenProps) {
  const {
    personalInfo,
    fitnessGoals,
    workoutPreferences,
    equipment,
    exercisePreferences,
    injuriesAndLimitations,
    additionalInfo,
  } = questionnaire;

  const goalLabelMap = new Map(FITNESS_GOAL_OPTIONS.map((g) => [g.key, g.label_ar]));
  const muscleLabelMap = new Map(MUSCLE_GROUP_OPTIONS.map((m) => [m.key, m.label_ar]));
  const weekdayLabelMap = new Map(WEEKDAY_OPTIONS.map((w) => [w.key, w.label_ar]));
  const equipmentLabelMap = new Map(EQUIPMENT_OPTIONS.map((e) => [e.key, e.label_ar]));
  const splitLabelMap = new Map(SPLIT_OPTIONS.map((s) => [s.key, s.label_ar]));

  const recoveryLabelMap: Record<string, string> = {
    poor: 'ضعيف',
    moderate: 'متوسط',
    good: 'جيد',
    excellent: 'ممتاز',
  };

  const severityLabelMap: Record<string, string> = {
    mild: 'خفيفة ومستقرة',
    moderate: 'متوسطة تحتاج تجنب الضغط',
    severe_or_acute: 'شديدة أو حادة أو غير مفسرة',
  };

  const assessmentLabelMap: Record<string, string> = {
    yes: 'تم التقييم الطبي',
    no: 'لم يتم التقييم طبياً',
    unsure: 'غير متأكد',
  };

  const allEquipmentLabels = [
    ...equipment.selected_equipment.map((k) => equipmentLabelMap.get(k) ?? k),
    ...equipment.custom_equipment,
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6 py-2">
      <div className="rounded-xl border border-slate-800 bg-[#0B1324] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <p className="text-xs font-medium text-sky-400">مراجعة البيانات قبل الإرسال إلى Gemini</p>
            <h1 className="mt-1 text-2xl font-bold text-white">مراجعة إجابات الاستبيان</h1>
            <p className="mt-1 text-sm text-slate-400">
              راجع جميع التفاصيل أدناه. يمكنك تعديل أي قسم قبل إرسال بياناتك إلى Google Gemini لإنشاء خطتك.
            </p>
          </div>

          <button
            type="button"
            onClick={onGenerate}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-4 w-4" />
            <span>إنشاء خطة التمرين المخصصة لي</span>
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* 1. Personal Info */}
          <section className="rounded-xl border border-slate-800/90 bg-[#060B16]/75 p-5">
            <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
              <h2 className="text-sm font-bold text-white">1. البيانات الشخصية والمستوى</h2>
              <button
                type="button"
                onClick={() => onEditSection(1)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-2.5 py-1 text-xs font-medium text-sky-300 hover:border-sky-500"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>تعديل</span>
              </button>
            </div>
            <dl className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
              <div>
                <dt className="text-slate-400">الاسم</dt>
                <dd className="mt-0.5 font-medium text-slate-100">{textOrUnset(personalInfo.full_name)}</dd>
              </div>
              <div>
                <dt className="text-slate-400">العمر</dt>
                <dd className="mt-0.5 font-medium tabular-nums text-slate-100">
                  {personalInfo.age !== '' ? `${personalInfo.age} سنة` : UNSET}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">الطول / الوزن</dt>
                <dd className="mt-0.5 font-medium tabular-nums text-slate-100">
                  {personalInfo.height_cm !== '' ? `${personalInfo.height_cm} سم` : UNSET} ·{' '}
                  {personalInfo.weight_kg !== '' ? `${personalInfo.weight_kg} كجم` : UNSET}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">الجنس</dt>
                <dd className="mt-0.5 font-medium text-slate-100">
                  {personalInfo.biological_sex
                    ? BIOLOGICAL_SEX_LABELS[personalInfo.biological_sex]
                    : UNSET}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">مستوى اللياقة</dt>
                <dd className="mt-0.5 font-medium text-slate-100">
                  {FITNESS_LEVEL_LABELS[personalInfo.fitness_level]}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">الخبرة السابقة</dt>
                <dd className="mt-0.5 font-medium text-slate-100">
                  {EXPERIENCE_HISTORY_LABELS[personalInfo.previous_workout_experience]}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-slate-400">مستوى النشاط اليومي</dt>
                <dd className="mt-0.5 font-medium text-slate-100">
                  {ACTIVITY_LEVEL_LABELS[personalInfo.current_activity_level]}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-slate-400">الأنظمة السابقة / ملاحظات الخبرة</dt>
                <dd className="mt-0.5 text-slate-200">
                  {textOrUnset(personalInfo.previous_training_routines)} ·{' '}
                  {textOrUnset(personalInfo.previous_experience_notes)}
                </dd>
              </div>
            </dl>
          </section>

          {/* 2. Fitness Goals */}
          <section className="rounded-xl border border-slate-800/90 bg-[#060B16]/75 p-5">
            <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
              <h2 className="text-sm font-bold text-white">2. الأهداف البدنية</h2>
              <button
                type="button"
                onClick={() => onEditSection(2)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-2.5 py-1 text-xs font-medium text-sky-300 hover:border-sky-500"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>تعديل</span>
              </button>
            </div>
            <dl className="mt-3.5 space-y-2.5 text-xs">
              <div>
                <dt className="text-slate-400">الهدف الأساسي</dt>
                <dd className="mt-0.5 font-semibold text-sky-300">
                  {goalLabelMap.get(fitnessGoals.primary_goal) ?? fitnessGoals.primary_goal}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">الأهداف الثانوية</dt>
                <dd className="mt-0.5 text-slate-100">
                  {fitnessGoals.secondary_goals.length > 0
                    ? fitnessGoals.secondary_goals
                        .map((g) => goalLabelMap.get(g) ?? g)
                        .join(' · ')
                    : UNSET}
                </dd>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <dt className="text-slate-400">المدة المستهدفة</dt>
                  <dd className="mt-0.5 font-medium tabular-nums text-slate-100">
                    {fitnessGoals.target_period_weeks} أسبوع
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400">عضلات ذات أولوية</dt>
                  <dd className="mt-0.5 text-slate-100">
                    {fitnessGoals.priority_muscles.length > 0
                      ? fitnessGoals.priority_muscles
                          .map((m) => muscleLabelMap.get(m) ?? m)
                          .join(' · ')
                      : UNSET}
                  </dd>
                </div>
              </div>
              <div>
                <dt className="text-slate-400">النتائج المتوقعة</dt>
                <dd className="mt-0.5 text-slate-200">{textOrUnset(fitnessGoals.expected_results)}</dd>
              </div>
            </dl>
          </section>

          {/* 3. Workout Preferences */}
          <section className="rounded-xl border border-slate-800/90 bg-[#060B16]/75 p-5">
            <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
              <h2 className="text-sm font-bold text-white">3. جدول وتفضيلات التمرين</h2>
              <button
                type="button"
                onClick={() => onEditSection(3)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-2.5 py-1 text-xs font-medium text-sky-300 hover:border-sky-500"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>تعديل</span>
              </button>
            </div>
            <dl className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
              <div>
                <dt className="text-slate-400">أيام التدريب أسبوعياً</dt>
                <dd className="mt-0.5 font-semibold tabular-nums text-white">
                  {workoutPreferences.days_per_week} أيام
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">الحد الأقصى للجلسة</dt>
                <dd className="mt-0.5 font-medium tabular-nums text-slate-100">
                  {workoutPreferences.max_session_duration_minutes} دقيقة
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">الشدة التدريبية</dt>
                <dd className="mt-0.5 font-medium text-slate-100">
                  {INTENSITY_LABELS[workoutPreferences.preferred_intensity]}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">التقسيم المفضل</dt>
                <dd className="mt-0.5 font-medium text-slate-100">
                  {splitLabelMap.get(workoutPreferences.preferred_split) ??
                    workoutPreferences.preferred_split}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-slate-400">الأيام المفضلة للتمرين</dt>
                <dd className="mt-0.5 text-slate-100">
                  {workoutPreferences.preferred_training_days.length > 0
                    ? workoutPreferences.preferred_training_days
                        .map((d) => weekdayLabelMap.get(d) ?? d)
                        .join(' · ')
                    : UNSET}
                </dd>
              </div>
            </dl>
          </section>

          {/* 4. Equipment */}
          <section className="rounded-xl border border-slate-800/90 bg-[#060B16]/75 p-5">
            <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
              <h2 className="text-sm font-bold text-white">4. المعدات المتاحة</h2>
              <button
                type="button"
                onClick={() => onEditSection(4)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-2.5 py-1 text-xs font-medium text-sky-300 hover:border-sky-500"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>تعديل</span>
              </button>
            </div>
            <div className="mt-3.5 text-xs">
              <p className="text-slate-400">الأدوات التي سيستخدمها Gemini في الخطة:</p>
              <p className="mt-1.5 leading-relaxed font-medium text-slate-100">
                {allEquipmentLabels.length > 0 ? allEquipmentLabels.join(' · ') : UNSET}
              </p>
            </div>
          </section>

          {/* 5. Exercise Preferences */}
          <section className="rounded-xl border border-slate-800/90 bg-[#060B16]/75 p-5">
            <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
              <h2 className="text-sm font-bold text-white">5. تفضيلات التمارين</h2>
              <button
                type="button"
                onClick={() => onEditSection(5)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-2.5 py-1 text-xs font-medium text-sky-300 hover:border-sky-500"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>تعديل</span>
              </button>
            </div>
            <dl className="mt-3.5 space-y-2.5 text-xs">
              <div>
                <dt className="text-emerald-400">التمارين المرغوبة (WANT)</dt>
                <dd className="mt-0.5 text-slate-100">
                  {exercisePreferences.exercises_wanted.length > 0
                    ? exercisePreferences.exercises_wanted
                        .map((e) => `${e.name_ar} (${e.name_en})`)
                        .join(' · ')
                    : UNSET}
                </dd>
              </div>
              <div>
                <dt className="text-rose-400">التمارين المستبعدة (DON&apos;T WANT)</dt>
                <dd className="mt-0.5 text-slate-100">
                  {exercisePreferences.exercises_disliked.length > 0
                    ? exercisePreferences.exercises_disliked
                        .map((e) => `${e.name_ar} (${e.name_en})`)
                        .join(' · ')
                    : UNSET}
                </dd>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <dt className="text-slate-400">عضلات مفضلة</dt>
                  <dd className="mt-0.5 text-slate-200">
                    {exercisePreferences.preferred_muscles.length > 0
                      ? exercisePreferences.preferred_muscles
                          .map((m) => muscleLabelMap.get(m) ?? m)
                          .join(' · ')
                      : UNSET}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400">عضلات بتكرار أقل</dt>
                  <dd className="mt-0.5 text-slate-200">
                    {exercisePreferences.less_frequent_muscles.length > 0
                      ? exercisePreferences.less_frequent_muscles
                          .map((m) => muscleLabelMap.get(m) ?? m)
                          .join(' · ')
                      : UNSET}
                  </dd>
                </div>
              </div>
              <div>
                <dt className="text-slate-400">تمارين صعبة / ملاحظات التمارين</dt>
                <dd className="mt-0.5 text-slate-200">
                  {textOrUnset(exercisePreferences.difficult_exercises)} ·{' '}
                  {textOrUnset(exercisePreferences.additional_preferences)}
                </dd>
              </div>
            </dl>
          </section>

          {/* 6. Injuries & Limitations */}
          <section className="rounded-xl border border-slate-800/90 bg-[#060B16]/75 p-5">
            <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
              <h2 className="text-sm font-bold text-white">6. الإصابات والقيود الجسدية</h2>
              <button
                type="button"
                onClick={() => onEditSection(6)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-2.5 py-1 text-xs font-medium text-sky-300 hover:border-sky-500"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>تعديل</span>
              </button>
            </div>
            <div className="mt-3.5 space-y-2.5 text-xs">
              {!injuriesAndLimitations.has_injuries || injuriesAndLimitations.issues.length === 0 ? (
                <p className="font-medium text-emerald-300">لا توجد إصابات أو قيود حركية مُسجلة.</p>
              ) : (
                <div className="space-y-2.5">
                  {injuriesAndLimitations.issues.map((issue) => (
                    <div
                      key={issue.id}
                      className="rounded-lg border border-amber-500/30 bg-amber-950/20 p-3"
                    >
                      <div className="font-semibold text-amber-200">
                        {issue.body_area} ·{' '}
                        {issue.status === 'current' ? 'حالية' : 'سابقة'} ·{' '}
                        {severityLabelMap[issue.severity] ?? issue.severity}
                      </div>
                      <p className="mt-1 text-slate-200">{issue.description}</p>
                      <p className="mt-1 text-slate-400">
                        التقييم الطبي: {assessmentLabelMap[issue.medically_assessed]}
                        {issue.exercises_to_avoid
                          ? ` · تجنب: ${issue.exercises_to_avoid}`
                          : ''}
                      </p>
                      {issue.movement_restrictions.length > 0 && (
                        <p className="mt-1 text-amber-100/90">
                          القيود: {issue.movement_restrictions.join(' · ')}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
              {injuriesAndLimitations.additional_notes && (
                <p className="text-slate-300">
                  ملاحظات السلامة: {injuriesAndLimitations.additional_notes}
                </p>
              )}
            </div>
          </section>

          {/* 7. Additional Info */}
          <section className="rounded-xl border border-slate-800/90 bg-[#060B16]/75 p-5 lg:col-span-2">
            <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
              <h2 className="text-sm font-bold text-white">7. المعلومات الإضافية</h2>
              <button
                type="button"
                onClick={() => onEditSection(7)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-2.5 py-1 text-xs font-medium text-sky-300 hover:border-sky-500"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>تعديل</span>
              </button>
            </div>
            <dl className="mt-3.5 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <dt className="text-slate-400">متوسط ساعات النوم</dt>
                <dd className="mt-0.5 font-medium tabular-nums text-slate-100">
                  {additionalInfo.sleep_hours_avg !== '' && additionalInfo.sleep_hours_avg !== undefined
                    ? `${additionalInfo.sleep_hours_avg} ساعات`
                    : UNSET}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">جودة الاستشفاء</dt>
                <dd className="mt-0.5 font-medium text-slate-100">
                  {additionalInfo.recovery_availability
                    ? recoveryLabelMap[additionalInfo.recovery_availability] ?? UNSET
                    : UNSET}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">الروتين الحالي</dt>
                <dd className="mt-0.5 text-slate-200">{textOrUnset(additionalInfo.current_routine)}</dd>
              </div>
              <div>
                <dt className="text-slate-400">خطط سابقة</dt>
                <dd className="mt-0.5 text-slate-200">{textOrUnset(additionalInfo.previous_plans)}</dd>
              </div>
              <div className="sm:col-span-2 lg:col-span-4">
                <dt className="text-slate-400">ملاحظات مرسلة إلى Gemini</dt>
                <dd className="mt-0.5 text-slate-200">{textOrUnset(additionalInfo.notes_for_gemini)}</dd>
              </div>
            </dl>
          </section>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-5">
          <button
            type="button"
            onClick={onBackToStep7}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-700 bg-[#060B16] px-5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-slate-500 whitespace-nowrap shrink-0"
          >
            <ArrowRight className="h-4 w-4" />
            <span>العودة للخطوة 7</span>
          </button>

          <button
            type="button"
            onClick={onGenerate}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-blue-600 px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-4 w-4" />
            <span>إنشاء خطة التمرين المخصصة لي</span>
          </button>
        </div>
      </div>
    </div>
  );
}
