import { useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  Bookmark,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Dumbbell,
  PlusCircle,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import type { GeminiWorkoutPlanResponse, GenerationMetadata } from '../../shared/types.ts';

interface GeneratedPlanScreenProps {
  plan: GeminiWorkoutPlanResponse;
  metadata: GenerationMetadata;
  isSaved: boolean;
  savedTitle?: string;
  isSaving: boolean;
  saveError: string | null;
  onSavePlan: () => void;
  onCreateNewPlan: () => void;
  onEditAnswers: () => void;
  onBackHome: () => void;
}

export function GeneratedPlanScreen({
  plan,
  metadata,
  isSaved,
  savedTitle,
  isSaving,
  saveError,
  onSavePlan,
  onCreateNewPlan,
  onEditAnswers,
  onBackHome,
}: GeneratedPlanScreenProps) {
  const [expandedDays, setExpandedDays] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    plan.weekly_schedule.forEach((day) => {
      initial[day.day_key] = day.day_type === 'workout';
    });
    return initial;
  });

  const toggleDay = (dayKey: string) => {
    setExpandedDays((prev) => ({ ...prev, [dayKey]: !prev[dayKey] }));
  };

  const scrollToDay = (dayKey: string) => {
    setExpandedDays((prev) => ({ ...prev, [dayKey]: true }));
    const el = document.getElementById(`plan-day-${dayKey}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Refused / Medical Safety Referral View
  if (plan.generation_status === 'refused') {
    return (
      <div className="mx-auto max-w-4xl space-y-6 py-4">
        <section className="rounded-xl border border-amber-500/50 bg-[#0B1324] p-7 sm:p-9">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-amber-500/40 bg-amber-500/15 text-amber-300">
              <AlertOctagon className="h-6 w-6" />
            </div>
            <div className="space-y-2">
              <p className="text-xs font-medium text-amber-300">
                توقف وقائي للسلامة · تم التقييم عبر Google Gemini ({metadata.model})
              </p>
              <h1 className="text-2xl font-bold text-white">
                {plan.plan_title || 'توصية بمراجعة طبية قبل بدء التمرين'}
              </h1>
              <p className="text-sm leading-relaxed text-slate-300">
                {plan.refusal_reason_ar ||
                  'بناءً على المعطيات الصحية والأعراض المذكورة، لا يمكن إصدار جدول تمرين اعتيادي بأمان في الوقت الحالي.'}
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-amber-500/30 bg-[#060B16] p-5">
            <h2 className="text-sm font-bold text-amber-200">التوصية الوقائية:</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-200">
              {plan.medical_recommendation_ar ||
                'يرجى مراجعة طبيب مختص أو أخصائي علاج طبيعي لتقييم الحالة بدقة قبل ممارسة التمارين الرياضية.'}
            </p>
          </div>

          {plan.safety_warnings.length > 0 && (
            <div className="mt-5 rounded-xl border border-slate-800 bg-[#060B16]/70 p-5">
              <h2 className="text-xs font-bold text-slate-200">تنبيهات السلامة:</h2>
              <ul className="mt-2 list-disc space-y-1.5 pr-5 text-xs leading-relaxed text-slate-300">
                {plan.safety_warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-slate-800 pt-5">
            <button
              type="button"
              onClick={onEditAnswers}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 whitespace-nowrap shrink-0"
            >
              <span>تعديل بيانات الإصابات والمحاولة مجدداً</span>
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-700 bg-[#060B16] px-5 py-2.5 text-sm font-medium text-slate-200 hover:border-slate-500 whitespace-nowrap shrink-0"
            >
              <span>العودة للرئيسية</span>
            </button>
          </div>
        </section>
      </div>
    );
  }

  // Approved Personalized Workout Plan View
  return (
    <div className="mx-auto max-w-6xl space-y-7 py-2">
      {/* Plan Header & Overview */}
      <section className="rounded-xl border border-slate-800 bg-[#0B1324] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-6">
          <div className="max-w-3xl space-y-2.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-sky-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span>خطة مُولدة بالذكاء الاصطناعي عبر Google Gemini</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="font-mono text-slate-300">{metadata.model}</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="font-mono tabular-nums text-slate-400">
                {(metadata.latency_ms / 1000).toFixed(1)} ثانية
              </span>
            </div>

            <h1 className="text-2xl font-bold text-white sm:text-3xl">{plan.plan_title}</h1>
            <p className="text-sm leading-relaxed text-slate-300">{plan.trainee_profile_summary}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={isSaved || isSaving}
              onClick={onSavePlan}
              className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isSaved
                  ? 'border border-emerald-500/40 bg-emerald-950/50 text-emerald-200 cursor-default'
                  : 'bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-60'
              }`}
            >
              {isSaved ? <Check className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
              <span>
                {isSaved
                  ? `تم الحفظ${savedTitle ? ` (${savedTitle})` : ''}`
                  : isSaving
                    ? 'جاري الحفظ...'
                    : 'حفظ الخطة في جهازي'}
              </span>
            </button>

            <button
              type="button"
              onClick={onCreateNewPlan}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-700 bg-[#060B16] px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-slate-500 whitespace-nowrap shrink-0"
            >
              <PlusCircle className="h-4 w-4 text-sky-400" />
              <span>إنشاء خطة جديدة</span>
            </button>
          </div>
        </div>

        {saveError && (
          <div className="mt-4 rounded-lg border border-rose-500/40 bg-rose-950/40 px-4 py-2.5 text-xs text-rose-200">
            {saveError}
          </div>
        )}

        {/* Key Plan Summary Metrics */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-800/90 bg-[#060B16]/75 p-4">
            <div className="text-xs text-slate-400">الهدف الأساسي</div>
            <div className="mt-1 text-sm font-bold text-white">{plan.primary_goal}</div>
            {plan.secondary_goals.length > 0 && (
              <div className="mt-1 text-[11px] text-slate-400">
                الثانوية: {plan.secondary_goals.join(' · ')}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-800/90 bg-[#060B16]/75 p-4">
            <div className="text-xs text-slate-400">التقسيم التدريبي</div>
            <div className="mt-1 text-sm font-bold text-sky-300">{plan.training_split}</div>
          </div>

          <div className="rounded-xl border border-slate-800/90 bg-[#060B16]/75 p-4">
            <div className="text-xs text-slate-400">أيام التدريب الأسبوعية</div>
            <div className="mt-1 font-mono text-lg font-bold tabular-nums text-white">
              {plan.training_days_per_week} أيام / أسبوع
            </div>
          </div>

          <div className="rounded-xl border border-slate-800/90 bg-[#060B16]/75 p-4">
            <div className="text-xs text-slate-400">المنهجية التدريبية</div>
            <div className="mt-1 text-xs leading-relaxed text-slate-200">{plan.training_approach}</div>
          </div>
        </div>
      </section>

      {/* 7-Day Weekly Overview Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-white">الجدول الأسبوعي (7 أيام)</h2>
          <span className="text-xs text-slate-400">اضغط على أي يوم للانتقال إلى تفاصيله</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-7">
          {plan.weekly_schedule.map((day) => {
            const isWorkout = day.day_type === 'workout';
            return (
              <button
                key={day.day_key}
                type="button"
                onClick={() => scrollToDay(day.day_key)}
                className={`flex flex-col justify-between rounded-xl border p-3.5 text-start transition-colors ${
                  isWorkout
                    ? 'border-sky-500/40 bg-[#0B1324] hover:border-sky-400'
                    : 'border-slate-800/80 bg-[#0B1324]/45 hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white">{day.day_name_ar}</span>
                    <span
                      className={`text-[11px] font-medium ${
                        isWorkout ? 'text-sky-400' : 'text-slate-500'
                      }`}
                    >
                      {isWorkout ? 'تمرين' : 'راحة'}
                    </span>
                  </div>
                  <div className="mt-1.5 line-clamp-2 text-xs font-medium text-slate-200">
                    {day.session_title}
                  </div>
                </div>

                <div className="mt-3 border-t border-slate-800/70 pt-2 text-[11px] text-slate-400 tabular-nums">
                  {isWorkout
                    ? `${day.exercises.length} تمارين · ${day.estimated_duration_minutes} د`
                    : 'استشفاء وراحة'}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Collapsible / Expandable Day-by-Day Breakdown */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-white">تفاصيل الجلسات والتمارين</h2>

        {plan.weekly_schedule.map((day) => {
          const isWorkout = day.day_type === 'workout';
          const isExpanded = Boolean(expandedDays[day.day_key]);

          return (
            <article
              key={day.day_key}
              id={`plan-day-${day.day_key}`}
              className="overflow-hidden rounded-xl border border-slate-800 bg-[#0B1324]"
            >
              <button
                type="button"
                onClick={() => toggleDay(day.day_key)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-start transition-colors hover:bg-slate-900/50 sm:px-6"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-sky-400">{day.day_name_ar}</span>
                    <span aria-hidden="true" className="text-slate-600">·</span>
                    <span className="font-mono text-slate-400">{day.day_name_en}</span>
                    <span aria-hidden="true" className="text-slate-600">·</span>
                    <span className={isWorkout ? 'text-emerald-400' : 'text-slate-400'}>
                      {isWorkout ? 'يوم تمرين' : 'يوم راحة'}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white sm:text-lg">{day.session_title}</h3>
                  {day.target_muscle_groups.length > 0 && (
                    <p className="text-xs text-slate-400">
                      العضلات المستهدفة: {day.target_muscle_groups.join(' · ')}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-4">
                  {isWorkout && (
                    <div className="hidden items-center gap-3 text-xs text-slate-300 tabular-nums sm:flex">
                      <span className="inline-flex items-center gap-1">
                        <Dumbbell className="h-3.5 w-3.5 text-sky-400" />
                        {day.exercises.length} تمارين
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-sky-400" />
                        {day.estimated_duration_minutes} د
                      </span>
                    </div>
                  )}
                  {isExpanded ? (
                    <ChevronUp className="h-5 w-5 text-slate-400" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-slate-400" />
                  )}
                </div>
              </button>

              {isExpanded && (
                <div className="space-y-5 border-t border-slate-800/90 bg-[#060B16]/55 p-5 sm:p-6">
                  {!isWorkout ? (
                    <div className="rounded-lg border border-slate-800 bg-[#0B1324]/70 p-4 text-sm leading-relaxed text-slate-300">
                      {day.rest_day_guidance ||
                        'يوم مخصص للاستشفاء العضلي والعصبي، مع الحفاظ على شرب الماء والنوم الجيد والحركة الخفيفة كالمشي.'}
                    </div>
                  ) : (
                    <>
                      {/* Day Warmup */}
                      {day.warmup_recommendations.length > 0 && (
                        <div className="rounded-lg border border-slate-800/80 bg-[#0B1324]/70 p-4">
                          <h4 className="text-xs font-bold text-sky-300">توصيات الإحماء قبل الجلسة</h4>
                          <ul className="mt-2 list-disc space-y-1 pr-4 text-xs leading-relaxed text-slate-300">
                            {day.warmup_recommendations.map((w, idx) => (
                              <li key={idx}>{w}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Exercises List */}
                      <div className="space-y-3.5">
                        {day.exercises.map((ex, idx) => (
                          <div
                            key={`${day.day_key}-${idx}`}
                            className="rounded-xl border border-slate-800 bg-[#0B1324] p-4 sm:p-5"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800/80 pb-3">
                              <div>
                                <div className="text-xs font-mono text-sky-400">
                                  تمرين #{idx + 1}
                                  {ex.exercise_id ? ` · ${ex.exercise_id}` : ''}
                                </div>
                                <h4 className="mt-0.5 text-base font-bold text-white">{ex.name_ar}</h4>
                                <div className="text-xs font-medium text-slate-400" dir="ltr">
                                  {ex.name_en}
                                </div>
                              </div>

                              <div className="flex flex-wrap gap-2 text-xs tabular-nums">
                                <div className="rounded-lg border border-slate-700 bg-[#060B16] px-3 py-1.5 text-slate-200">
                                  <span className="text-slate-400">المجموعات: </span>
                                  <strong className="text-white">{ex.sets}</strong>
                                </div>
                                <div className="rounded-lg border border-slate-700 bg-[#060B16] px-3 py-1.5 text-slate-200">
                                  <span className="text-slate-400">التكرارات: </span>
                                  <strong className="text-white">{ex.rep_range}</strong>
                                </div>
                                <div className="rounded-lg border border-slate-700 bg-[#060B16] px-3 py-1.5 text-slate-200">
                                  <span className="text-slate-400">الراحة: </span>
                                  <strong className="text-white">{ex.rest_seconds} ث</strong>
                                </div>
                              </div>
                            </div>

                            <div className="mt-3 grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
                              <div>
                                <span className="text-slate-400">العضلة المستهدفة: </span>
                                <span className="font-medium text-slate-100">{ex.target_muscle}</span>
                              </div>
                              <div>
                                <span className="text-slate-400">الأداة المستخدمة: </span>
                                <span className="font-medium text-slate-100">{ex.equipment_used}</span>
                              </div>
                              <div>
                                <span className="text-slate-400">الشدة / المجهود: </span>
                                <span className="font-medium text-sky-300">{ex.intensity_guidance}</span>
                              </div>
                            </div>

                            <p className="mt-3 text-xs leading-relaxed text-slate-200">
                              <span className="font-semibold text-slate-400">طريقة الأداء: </span>
                              {ex.instructions}
                            </p>

                            {ex.safety_notes && (
                              <p className="mt-2 rounded-lg border border-amber-500/25 bg-amber-950/20 px-3 py-2 text-xs text-amber-200">
                                <span className="font-semibold">ملاحظة أمان: </span>
                                {ex.safety_notes}
                              </p>
                            )}

                            {ex.alternative_exercise && (
                              <div className="mt-2.5 rounded-lg border border-slate-800 bg-[#060B16]/75 px-3 py-2 text-xs text-slate-300">
                                <span className="font-semibold text-sky-300">البديل الآمن المقترح: </span>
                                {ex.alternative_exercise.name_ar} ({ex.alternative_exercise.name_en}) —{' '}
                                <span className="text-slate-400">{ex.alternative_exercise.reason}</span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* Day Cooldown */}
                      {day.cooldown_recommendations.length > 0 && (
                        <div className="rounded-lg border border-slate-800/80 bg-[#0B1324]/70 p-4">
                          <h4 className="text-xs font-bold text-emerald-300">توصيات التهدئة والإطالة</h4>
                          <ul className="mt-2 list-disc space-y-1 pr-4 text-xs leading-relaxed text-slate-300">
                            {day.cooldown_recommendations.map((c, idx) => (
                              <li key={idx}>{c}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </section>

      {/* Bottom Guidance, Safety Warnings, Exclusions, and Assumptions */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-[#0B1324] p-5">
          <h3 className="text-sm font-bold text-white">توصيات الاستشفاء والإحماء العام</h3>
          <ul className="mt-3 list-disc space-y-1.5 pr-5 text-xs leading-relaxed text-slate-300">
            {plan.recovery_guidance.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
            {plan.warmup_recommendations.slice(0, 2).map((item, idx) => (
              <li key={`w-${idx}`}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0B1324] p-5">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-amber-400" />
            <h3 className="text-sm font-bold text-white">تنبيهات السلامة</h3>
          </div>
          {plan.safety_warnings.length > 0 ? (
            <ul className="mt-3 list-disc space-y-1.5 pr-5 text-xs leading-relaxed text-amber-100/90">
              {plan.safety_warnings.map((w, idx) => (
                <li key={idx}>{w}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-xs text-slate-400">لا توجد تنبيهات إضافية مسجلة.</p>
          )}
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0B1324] p-5">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-rose-400" />
            <h3 className="text-sm font-bold text-white">التمارين المستبعدة وأسباب استبعادها</h3>
          </div>
          {plan.excluded_exercises_and_reasons.length > 0 ? (
            <ul className="mt-3 space-y-2 text-xs">
              {plan.excluded_exercises_and_reasons.map((ex, idx) => (
                <li
                  key={idx}
                  className="rounded-lg border border-slate-800 bg-[#060B16]/75 px-3 py-2 text-slate-200"
                >
                  <span className="font-semibold text-white">{ex.exercise_name}: </span>
                  <span className="text-slate-300">{ex.reason}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-xs text-slate-400">لم تُسجل استبعادات محددة لهذه الجلسة.</p>
          )}
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0B1324] p-5">
          <h3 className="text-sm font-bold text-white">الافتراضات البرمجية الشفافة</h3>
          {plan.assumptions.length > 0 ? (
            <ul className="mt-3 list-disc space-y-1.5 pr-5 text-xs leading-relaxed text-slate-300">
              {plan.assumptions.map((a, idx) => (
                <li key={idx}>{a}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-xs text-slate-400">
              اعتمدت الخطة بالكامل على البيانات المُدخلة صراحة في الاستبيان.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
