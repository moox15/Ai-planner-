import { exerciseCatalog } from './exerciseCatalog.ts';
import type {
  EquipmentSelectionKey,
  ExerciseEquipment,
  GeminiWorkoutPlanResponse,
  TraineeQuestionnaire,
  ValidationResult,
} from './types.ts';

const SEVERE_PAIN_RED_FLAGS = [
  'chest pain',
  'shortness of breath',
  'dizziness',
  'fainting',
  'numbness',
  'tingling',
  'radiating pain',
  'fracture',
  'dislocation',
  'acute tear',
  'unexplained pain',
  'severe sharp pain',
  'ألم في الصدر',
  'ضيق تنفس',
  'دوخة',
  'إغماء',
  'تنميل',
  'خدر',
  'ألم يمتد',
  'كسر',
  'خلع',
  'تمزق حاد',
  'ألم حاد شديد',
  'ألم شديد غير مفسر',
  'ألم غير مفسر',
];

function normalizeText(value: string | undefined | null): string {
  return (value ?? '')
    .toLowerCase()
    .replace(/[\u064B-\u065F]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function detectSevereMedicalRisk(q: TraineeQuestionnaire): {
  requiresMedicalRefusal: boolean;
  reasons: string[];
} {
  const reasons: string[] = [];
  if (!q.injuriesAndLimitations.has_injuries) {
    return { requiresMedicalRefusal: false, reasons };
  }

  for (const issue of q.injuriesAndLimitations.issues) {
    if (issue.severity === 'severe_or_acute' && issue.status === 'current') {
      reasons.push(
        `إصابة حالية مصنفة كشديدة أو حادة في (${issue.body_area || 'منطقة غير محددة'}).`
      );
    }
    const combinedText = `${issue.body_area} ${issue.description} ${issue.exercises_to_avoid ?? ''}`.toLowerCase();
    for (const flag of SEVERE_PAIN_RED_FLAGS) {
      if (combinedText.includes(flag.toLowerCase())) {
        reasons.push(`وُجدت علامة تحذير طبية تستدعي التقييم المختص: "${flag}".`);
        break;
      }
    }
  }

  const notesLower = (q.injuriesAndLimitations.additional_notes ?? '').toLowerCase();
  for (const flag of SEVERE_PAIN_RED_FLAGS) {
    if (notesLower.includes(flag.toLowerCase())) {
      reasons.push(`وُجدت علامة تحذير طبية في الملاحظات: "${flag}".`);
      break;
    }
  }

  return {
    requiresMedicalRefusal: reasons.length > 0,
    reasons: Array.from(new Set(reasons)),
  };
}

export function getAllowedEquipmentTokens(
  selected: EquipmentSelectionKey[],
  customEquipment: string[]
): {
  allowedCanonical: Set<ExerciseEquipment>;
  hasPullupBar: boolean;
  customNormalized: string[];
} {
  const allowed = new Set<ExerciseEquipment>(['bodyweight']);
  let hasPullupBar = false;

  for (const key of selected) {
    switch (key) {
      case 'full_gym':
        allowed.add('barbell');
        allowed.add('dumbbell');
        allowed.add('machine');
        allowed.add('cable');
        allowed.add('kettlebell');
        allowed.add('resistance_band');
        hasPullupBar = true;
        break;
      case 'dumbbells':
        allowed.add('dumbbell');
        break;
      case 'barbell':
        allowed.add('barbell');
        break;
      case 'resistance_bands':
        allowed.add('resistance_band');
        break;
      case 'weight_machines':
        allowed.add('machine');
        break;
      case 'cable_machines':
        allowed.add('cable');
        break;
      case 'pullup_bar':
        hasPullupBar = true;
        break;
      case 'home_equipment':
        allowed.add('dumbbell');
        allowed.add('resistance_band');
        allowed.add('kettlebell');
        break;
      case 'bodyweight_only':
      default:
        break;
    }
  }

  const customNormalized = customEquipment.map((c) => normalizeText(c)).filter(Boolean);
  for (const item of customNormalized) {
    if (item.includes('kettlebell') || item.includes('كيتل')) allowed.add('kettlebell');
    if (item.includes('dumbbell') || item.includes('دمبل')) allowed.add('dumbbell');
    if (item.includes('barbell') || item.includes('بار')) allowed.add('barbell');
    if (item.includes('band') || item.includes('مقاوم')) allowed.add('resistance_band');
    if (item.includes('cable') || item.includes('كابل')) allowed.add('cable');
    if (item.includes('machine') || item.includes('جهاز')) allowed.add('machine');
    if (item.includes('pull') || item.includes('عقل')) hasPullupBar = true;
  }

  return { allowedCanonical: allowed, hasPullupBar, customNormalized };
}

function detectEquipmentRequirementFromText(text: string): ExerciseEquipment | null {
  const n = normalizeText(text);
  if (!n) return null;
  if (n.includes('bodyweight') || n.includes('وزن الجسم') || n.includes('حر بدون ادوات') || n.includes('none')) {
    return 'bodyweight';
  }
  if (n.includes('resistance band') || n.includes('band') || n.includes('حبل مقاوم') || n.includes('شريط مقاوم')) {
    return 'resistance_band';
  }
  if (n.includes('cable') || n.includes('كابل') || n.includes('pulldown') || n.includes('face pull')) {
    return 'cable';
  }
  if (
    n.includes('machine') ||
    n.includes('leg press') ||
    n.includes('leg extension') ||
    n.includes('leg curl') ||
    n.includes('smith') ||
    n.includes('جهاز') ||
    n.includes('ماكينه')
  ) {
    return 'machine';
  }
  if (n.includes('barbell') || n.includes('بالبار') || n.includes('بار حديد') || n.includes('باربل')) {
    return 'barbell';
  }
  if (n.includes('dumbbell') || n.includes('دمبل')) {
    return 'dumbbell';
  }
  if (n.includes('kettlebell') || n.includes('كيتل بل')) {
    return 'kettlebell';
  }
  return null;
}

export function validateQuestionnaireInput(q: TraineeQuestionnaire): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!q || typeof q !== 'object') {
    return { valid: false, errors: ['بيانات الاستبيان غير صالحة.'], warnings };
  }

  const age = Number(q.personalInfo?.age);
  if (!Number.isFinite(age) || age < 13 || age > 95) {
    errors.push('يرجى إدخال عمر صحيح بين 13 و 95 سنة.');
  }

  const height = Number(q.personalInfo?.height_cm);
  if (!Number.isFinite(height) || height < 100 || height > 240) {
    errors.push('يرجى إدخال طول صحيح بالسنتيمتر (100 - 240).');
  }

  const weight = Number(q.personalInfo?.weight_kg);
  if (!Number.isFinite(weight) || weight < 30 || weight > 280) {
    errors.push('يرجى إدخال وزن صحيح بالكيلوجرام (30 - 280).');
  }

  if (!q.fitnessGoals?.primary_goal) {
    errors.push('يرجى تحديد الهدف الأساسي للتمرين.');
  }

  const days = Number(q.workoutPreferences?.days_per_week);
  if (!Number.isInteger(days) || days < 1 || days > 7) {
    errors.push('عدد أيام التمرين الأسبوعية يجب أن يكون بين 1 و 7.');
  }

  const duration = Number(q.workoutPreferences?.max_session_duration_minutes);
  if (!Number.isFinite(duration) || duration < 15 || duration > 180) {
    errors.push('الحد الأقصى لمدة الجلسة يجب أن يكون بين 15 و 180 دقيقة.');
  }

  if (
    (!q.equipment?.selected_equipment || q.equipment.selected_equipment.length === 0) &&
    (!q.equipment?.custom_equipment || q.equipment.custom_equipment.length === 0)
  ) {
    errors.push('يرجى اختيار خيار واحد على الأقل للمعدات المتاحة (أو وزن الجسم فقط).');
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Strict Reject-Only Validator for Gemini's generated workout plan.
 * NEVER rewrites, repairs, or generates replacement exercises.
 */
export function validateGeminiWorkoutPlan(
  rawPlan: unknown,
  q: TraineeQuestionnaire
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!rawPlan || typeof rawPlan !== 'object') {
    return {
      valid: false,
      errors: ['استجابة Gemini ليست كائن JSON صالحاً.'],
      warnings,
    };
  }

  const plan = rawPlan as Partial<GeminiWorkoutPlanResponse>;

  if (plan.generation_status !== 'approved' && plan.generation_status !== 'refused') {
    errors.push('الحقل generation_status يجب أن يكون approved أو refused.');
    return { valid: false, errors, warnings };
  }

  const medicalRisk = detectSevereMedicalRisk(q);

  if (plan.generation_status === 'refused') {
    if (!plan.refusal_reason_ar?.trim() && !plan.medical_recommendation_ar?.trim()) {
      errors.push('تم رفض الخطة لأسباب السلامة دون توضيح السبب أو التوصية الطبية.');
    }
    return { valid: errors.length === 0, errors, warnings };
  }

  // If severe acute medical risk was explicitly reported, Gemini must refuse rather than generate a normal workout plan
  if (medicalRisk.requiresMedicalRefusal) {
    errors.push(
      `تم رصد مؤشرات إصابة شديدة أو حادة تستوجب التقييم الطبي (${medicalRisk.reasons.join(' ')})، ومع ذلك لم يلتزم الرد برفض توليد برنامج تدريبي اعتيادي.`
    );
    return { valid: false, errors, warnings };
  }

  // Required top-level fields for approved plans
  if (!plan.plan_title?.trim()) errors.push('عنوان الخطة مفقود.');
  if (!plan.trainee_profile_summary?.trim()) errors.push('ملخص ملف المتدرب مفقود.');
  if (!plan.primary_goal?.trim()) errors.push('الهدف الأساسي مفقود.');
  if (!plan.training_approach?.trim()) errors.push('أسلوب التدريب مفقود.');
  if (!plan.training_split?.trim()) errors.push('نظام التقسيم التدريبي مفقود.');

  if (!Array.isArray(plan.weekly_schedule) || plan.weekly_schedule.length === 0) {
    errors.push('الجدول الأسبوعي مفقود أو فارغ.');
    return { valid: false, errors, warnings };
  }

  const requestedDays = q.workoutPreferences.days_per_week;
  const workoutDays = plan.weekly_schedule.filter((d) => d?.day_type === 'workout');
  if (workoutDays.length !== requestedDays) {
    errors.push(
      `عدد أيام التمرين في الخطة (${workoutDays.length}) لا يطابق العدد المطلوب (${requestedDays}).`
    );
  }

  if (plan.training_days_per_week !== requestedDays) {
    errors.push(
      `قيمة training_days_per_week (${plan.training_days_per_week}) لا تطابق المطلوب (${requestedDays}).`
    );
  }

  // Prepare equipment & disliked/avoid constraints
  const { allowedCanonical, hasPullupBar, customNormalized } = getAllowedEquipmentTokens(
    q.equipment.selected_equipment,
    q.equipment.custom_equipment
  );

  const dislikedTokens: Array<{ label: string; norm: string; id?: string }> = [];
  for (const item of q.exercisePreferences.exercises_disliked) {
    if (item.name_en.trim()) {
      dislikedTokens.push({ label: item.name_en, norm: normalizeText(item.name_en), id: item.id });
    }
    if (item.name_ar.trim()) {
      dislikedTokens.push({ label: item.name_ar, norm: normalizeText(item.name_ar), id: item.id });
    }
  }

  // Also parse doctor-avoided exercises from injuries step
  if (q.injuriesAndLimitations.has_injuries) {
    for (const issue of q.injuriesAndLimitations.issues) {
      if (issue.exercises_to_avoid?.trim()) {
        const parts = issue.exercises_to_avoid
          .split(/[,،\n]+/)
          .map((s) => s.trim())
          .filter((s) => s.length >= 3);
        for (const p of parts) {
          dislikedTokens.push({ label: p, norm: normalizeText(p) });
        }
      }
    }
  }

  const maxSessionLimit = q.workoutPreferences.max_session_duration_minutes + 20;

  for (let i = 0; i < plan.weekly_schedule.length; i++) {
    const day = plan.weekly_schedule[i];
    if (!day || typeof day !== 'object') {
      errors.push(`بيانات اليوم رقم ${i + 1} غير صالحة.`);
      continue;
    }

    if (day.day_type !== 'workout' && day.day_type !== 'rest') {
      errors.push(`نوع اليوم غير صالح في ${day.day_name_ar || i + 1}.`);
      continue;
    }

    if (day.day_type === 'rest') {
      if (Array.isArray(day.exercises) && day.exercises.length > 0) {
        errors.push(`يوم الراحة (${day.day_name_ar}) يجب ألا يحتوي على تمارين مقاومة.`);
      }
      continue;
    }

    if (!Array.isArray(day.exercises) || day.exercises.length === 0) {
      errors.push(`يوم التمرين (${day.day_name_ar || day.session_title}) لا يحتوي على أي تمارين.`);
      continue;
    }

    if (day.exercises.length > 12) {
      errors.push(
        `عدد التمارين في (${day.day_name_ar}) هو ${day.exercises.length} وهو يتجاوز الحد الآمن للجلسة.`
      );
    }

    if (
      typeof day.estimated_duration_minutes === 'number' &&
      day.estimated_duration_minutes > maxSessionLimit
    ) {
      errors.push(
        `المدة المقدرة ليوم (${day.day_name_ar}) هي ${day.estimated_duration_minutes} دقيقة وتفوق الحد الأقصى (${q.workoutPreferences.max_session_duration_minutes} دقيقة).`
      );
    }

    for (const ex of day.exercises) {
      if (!ex || typeof ex !== 'object') {
        errors.push(`يوجد تمرين غير صالح في يوم ${day.day_name_ar}.`);
        continue;
      }

      if (!ex.name_ar?.trim() || !ex.name_en?.trim()) {
        errors.push(`أحد التمارين في يوم ${day.day_name_ar} يفتقر إلى الاسم العربي أو الإنجليزي.`);
      }

      if (!Number.isInteger(ex.sets) || ex.sets < 1 || ex.sets > 10) {
        errors.push(
          `عدد المجموعات (${ex.sets}) للتمرين "${ex.name_ar || ex.name_en}" غير منطقي (يجب أن يكون بين 1 و 10).`
        );
      }

      if (!ex.rep_range || String(ex.rep_range).trim().length === 0) {
        errors.push(`نطاق التكرارات مفقود للتمرين "${ex.name_ar || ex.name_en}".`);
      }

      if (typeof ex.rest_seconds !== 'number' || ex.rest_seconds < 15 || ex.rest_seconds > 420) {
        errors.push(
          `مدة الراحة (${ex.rest_seconds} ثانية) للتمرين "${ex.name_ar || ex.name_en}" خارج النطاق المنطقي.`
        );
      }

      // Check disliked / doctor-avoided exercises
      const exEnNorm = normalizeText(ex.name_en);
      const exArNorm = normalizeText(ex.name_ar);
      for (const dis of dislikedTokens) {
        if (dis.id && ex.exercise_id && ex.exercise_id === dis.id) {
          errors.push(
            `انتهاك تفضيل المتدرب: التمرين المستبعد "${dis.label}" ظهر في الخطة (${ex.name_ar}).`
          );
          break;
        }
        if (dis.norm.length >= 4) {
          if (
            (exEnNorm && (exEnNorm === dis.norm || exEnNorm.includes(dis.norm) || dis.norm.includes(exEnNorm))) ||
            (exArNorm && (exArNorm === dis.norm || exArNorm.includes(dis.norm) || dis.norm.includes(exArNorm)))
          ) {
            errors.push(
              `انتهاك تفضيل المتدرب: التمرين المستبعد "${dis.label}" ظهر في الخطة (${ex.name_ar} / ${ex.name_en}).`
            );
            break;
          }
        }
      }

      // Check equipment compatibility
      const catalogMatch = ex.exercise_id ? exerciseCatalog.getById(ex.exercise_id) : undefined;
      if (catalogMatch) {
        if (!allowedCanonical.has(catalogMatch.equipment)) {
          errors.push(
            `عدم توافق المعدات: التمرين "${ex.name_ar}" يتطلب (${catalogMatch.equipment}) غير المتاح لدى المتدرب.`
          );
        }
        if (catalogMatch.id === 'PULLUP_013' && !hasPullupBar && !q.equipment.selected_equipment.includes('full_gym')) {
          errors.push(`عدم توافق المعدات: تمرين العقلة يتطلب بار عقلة غير محدد ضمن المعدات.`);
        }
      } else {
        const reqFromEquip = detectEquipmentRequirementFromText(ex.equipment_used ?? '');
        const reqFromName = detectEquipmentRequirementFromText(`${ex.name_en} ${ex.name_ar}`);
        const inferredEquip = reqFromEquip ?? reqFromName;
        if (inferredEquip && !allowedCanonical.has(inferredEquip)) {
          const matchesCustom = customNormalized.some(
            (c) => normalizeText(ex.equipment_used).includes(c) || c.includes(normalizeText(ex.equipment_used))
          );
          if (!matchesCustom) {
            errors.push(
              `عدم توافق المعدات: التمرين "${ex.name_ar}" يعتمد على (${inferredEquip}) غير المتاح ضمن معدات المتدرب.`
            );
          }
        }
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}
