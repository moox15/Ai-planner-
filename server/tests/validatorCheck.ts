import assert from 'node:assert/strict';
import { validateGeminiWorkoutPlan, validateQuestionnaireInput } from '../../shared/planValidator.ts';
import type { GeminiWorkoutPlanResponse, TraineeQuestionnaire } from '../../shared/types.ts';

function createBaseQuestionnaire(): TraineeQuestionnaire {
  return {
    personalInfo: {
      full_name: 'أحمد محمد',
      age: 26,
      biological_sex: 'male',
      height_cm: 176,
      weight_kg: 76,
      fitness_level: 'intermediate',
      previous_workout_experience: '6_to_24_months',
      current_activity_level: 'moderately_active',
    },
    fitnessGoals: {
      selected_goals: ['muscle_hypertrophy', 'strength'],
      primary_goal: 'muscle_hypertrophy',
      secondary_goals: ['strength'],
      target_period_weeks: 12,
      priority_muscles: ['chest', 'back'],
    },
    workoutPreferences: {
      days_per_week: 3,
      preferred_training_days: ['saturday', 'monday', 'wednesday'],
      preferred_rest_days: ['sunday', 'tuesday', 'thursday', 'friday'],
      max_session_duration_minutes: 55,
      preferred_intensity: 'moderate',
      preferred_split: 'full_body',
    },
    equipment: {
      selected_equipment: ['dumbbells', 'bodyweight_only'],
      custom_equipment: [],
    },
    exercisePreferences: {
      exercises_wanted: [
        {
          id: 'DB_PRESS_002',
          name_ar: 'ضغط صدر بالدمبل مستوي',
          name_en: 'Flat Dumbbell Bench Press',
        },
      ],
      exercises_disliked: [
        {
          id: 'BW_SQUAT_030',
          name_ar: 'سكوات بوزن الجسم بالتحكم',
          name_en: 'Tempo Bodyweight Squat',
        },
      ],
      preferred_muscles: ['chest', 'back'],
      priority_muscles: ['chest'],
      less_frequent_muscles: [],
    },
    injuriesAndLimitations: {
      has_injuries: false,
      issues: [],
    },
    additionalInfo: {},
  };
}

function createValidPlan(): GeminiWorkoutPlanResponse {
  return {
    generation_status: 'approved',
    plan_title: 'برنامج تضخيم عضلي شامل بالدمبل (3 أيام)',
    trainee_profile_summary: 'متدرب متوسط يمتلك دمبل ووزن الجسم ويهدف للبناء العضلي.',
    primary_goal: 'بناء العضلات',
    secondary_goals: ['زيادة القوة'],
    training_approach: 'تدريب شامل للجسم مع تحكم حركي وتدرج أسبوعي',
    training_split: 'كامل الجسم (Full Body)',
    training_days_per_week: 3,
    weekly_schedule: [
      {
        day_key: 'saturday',
        day_name_ar: 'السبت',
        day_name_en: 'Saturday',
        day_type: 'workout',
        session_title: 'كامل الجسم - أ',
        target_muscle_groups: ['الصدر', 'الظهر', 'الأرجل'],
        estimated_duration_minutes: 45,
        warmup_recommendations: ['5 دقائق حركة مفصلية خفيفة'],
        exercises: [
          {
            exercise_id: 'DB_PRESS_002',
            name_ar: 'ضغط صدر بالدمبل مستوي',
            name_en: 'Flat Dumbbell Bench Press',
            target_muscle: 'الصدر',
            equipment_used: 'Dumbbell',
            sets: 3,
            rep_range: '8-12',
            rest_seconds: 90,
            intensity_guidance: 'RPE 8 / RIR 2',
            instructions: 'انزل بالدمبل بتحكم نحو منتصف الصدر ثم ادفع بثبات.',
          },
        ],
        cooldown_recommendations: ['إطالة ثابتة خفيفة للصدر والكتفين'],
      },
      {
        day_key: 'sunday',
        day_name_ar: 'الأحد',
        day_name_en: 'Sunday',
        day_type: 'rest',
        session_title: 'يوم راحة واستشفاء',
        target_muscle_groups: [],
        estimated_duration_minutes: 0,
        warmup_recommendations: [],
        exercises: [],
        cooldown_recommendations: [],
        rest_day_guidance: 'مشي خفيف وشرب ماء كافٍ.',
      },
      {
        day_key: 'monday',
        day_name_ar: 'الاثنين',
        day_name_en: 'Monday',
        day_type: 'workout',
        session_title: 'كامل الجسم - ب',
        target_muscle_groups: ['الظهر', 'الأكتاف'],
        estimated_duration_minutes: 45,
        warmup_recommendations: ['إحماء للأكتاف والظهر'],
        exercises: [
          {
            exercise_id: 'CHEST_ROW_DB_010',
            name_ar: 'تجديف بالدمبل مدعوم الصدر',
            name_en: 'Chest-Supported Dumbbell Row',
            target_muscle: 'الظهر',
            equipment_used: 'Dumbbell',
            sets: 3,
            rep_range: '10-12',
            rest_seconds: 90,
            intensity_guidance: 'RPE 8',
            instructions: 'اسحب المرفقين للخلف مع عصر لوحي الكتف.',
          },
        ],
        cooldown_recommendations: ['تنفس عميق وإطالة الظهر'],
      },
      {
        day_key: 'tuesday',
        day_name_ar: 'الثلاثاء',
        day_name_en: 'Tuesday',
        day_type: 'rest',
        session_title: 'يوم راحة',
        target_muscle_groups: [],
        estimated_duration_minutes: 0,
        warmup_recommendations: [],
        exercises: [],
        cooldown_recommendations: [],
      },
      {
        day_key: 'wednesday',
        day_name_ar: 'الأربعاء',
        day_name_en: 'Wednesday',
        day_type: 'workout',
        session_title: 'كامل الجسم - ج',
        target_muscle_groups: ['الأرجل الخلفية', 'الجذع'],
        estimated_duration_minutes: 45,
        warmup_recommendations: ['تنشيط الورك والعضلات الخلفية'],
        exercises: [
          {
            exercise_id: 'RDL_DB_033',
            name_ar: 'ديدلفت روماني بالدمبل',
            name_en: 'Dumbbell Romanian Deadlift',
            target_muscle: 'العضلة الخلفية للفخذ',
            equipment_used: 'Dumbbell',
            sets: 3,
            rep_range: '10-12',
            rest_seconds: 90,
            intensity_guidance: 'RPE 7.5',
            instructions: 'ثبّت استقامة الظهر وادفع الورك للخلف.',
          },
        ],
        cooldown_recommendations: ['إطالة العضلات الخلفية'],
      },
      {
        day_key: 'thursday',
        day_name_ar: 'الخميس',
        day_name_en: 'Thursday',
        day_type: 'rest',
        session_title: 'يوم راحة',
        target_muscle_groups: [],
        estimated_duration_minutes: 0,
        warmup_recommendations: [],
        exercises: [],
        cooldown_recommendations: [],
      },
      {
        day_key: 'friday',
        day_name_ar: 'الجمعة',
        day_name_en: 'Friday',
        day_type: 'rest',
        session_title: 'يوم راحة',
        target_muscle_groups: [],
        estimated_duration_minutes: 0,
        warmup_recommendations: [],
        exercises: [],
        cooldown_recommendations: [],
      },
    ],
    warmup_recommendations: ['إحماء ديناميكي 5-8 دقائق قبل كل حصة'],
    cooldown_recommendations: ['تهدئة وإطالة 5 دقائق بعد كل حصة'],
    recovery_guidance: ['النوم 7-9 ساعات يومياً'],
    safety_warnings: ['التوقف فوراً عند الشعور بأي ألم حاد غير طبيعي'],
    excluded_exercises_and_reasons: [
      {
        exercise_name: 'Tempo Bodyweight Squat / سكوات بوزن الجسم بالتحكم',
        reason: 'مستبعد بناءً على رغبة المتدرب في قسم التمارين غير المرغوبة.',
      },
    ],
    assumptions: ['تم افتراض توفر مقعد مستوٍ أو مائل لتمارين الدمبل.'],
  };
}

// 1. Valid questionnaire & valid plan passes
const baseQ = createBaseQuestionnaire();
assert.equal(validateQuestionnaireInput(baseQ).valid, true, 'Valid questionnaire should pass');
assert.equal(validateGeminiWorkoutPlan(createValidPlan(), baseQ).valid, true, 'Valid Gemini plan should pass');

// 2. Reject invalid JSON / missing object
assert.equal(validateGeminiWorkoutPlan(null, baseQ).valid, false, 'Null plan must be rejected');

// 3. Reject equipment mismatch (barbell prescribed when only dumbbells + bodyweight available)
const equipViolation = createValidPlan();
equipViolation.weekly_schedule[0].exercises.push({
  exercise_id: 'BENCH_001',
  name_ar: 'ضغط صدر بالبار',
  name_en: 'Barbell Bench Press',
  target_muscle: 'الصدر',
  equipment_used: 'Barbell',
  sets: 3,
  rep_range: '8-10',
  rest_seconds: 120,
  intensity_guidance: 'RPE 8',
  instructions: 'تست',
});
assert.equal(
  validateGeminiWorkoutPlan(equipViolation, baseQ).valid,
  false,
  'Barbell exercise must be rejected when user only has dumbbells'
);

// 4. Reject disliked exercise
const dislikedViolation = createValidPlan();
dislikedViolation.weekly_schedule[0].exercises.push({
  exercise_id: 'BW_SQUAT_030',
  name_ar: 'سكوات بوزن الجسم بالتحكم',
  name_en: 'Tempo Bodyweight Squat',
  target_muscle: 'الأرجل',
  equipment_used: 'Bodyweight',
  sets: 3,
  rep_range: '12-15',
  rest_seconds: 60,
  intensity_guidance: 'RPE 7',
  instructions: 'تست',
});
assert.equal(
  validateGeminiWorkoutPlan(dislikedViolation, baseQ).valid,
  false,
  'Disliked exercise must be rejected'
);

// 5. Severe acute injury: approved plan must be REJECTED, refused advisory must PASS
const severeQ = createBaseQuestionnaire();
severeQ.injuriesAndLimitations = {
  has_injuries: true,
  issues: [
    {
      id: 'inj_1',
      body_area: 'أسفل الظهر',
      description: 'ألم حاد شديد يمتد إلى الساق مع تنميل',
      status: 'current',
      severity: 'severe_or_acute',
      medically_assessed: 'no',
      movement_restrictions: ['ثني العمود الفقري'],
    },
  ],
};
assert.equal(
  validateGeminiWorkoutPlan(createValidPlan(), severeQ).valid,
  false,
  'Normal workout plan must be rejected when severe radiating pain/numbness is reported'
);

const validRefusal: GeminiWorkoutPlanResponse = {
  ...createValidPlan(),
  generation_status: 'refused',
  refusal_reason_ar: 'تم إيقاف إنشاء خطة تمرين لوجود ألم حاد وتنميل غير مقيم طبياً.',
  medical_recommendation_ar: 'يرجى مراجعة طبيب مختص أو أخصائي علاج طبيعي قبل البدء بأي نشاط بدني.',
  weekly_schedule: [],
};
assert.equal(
  validateGeminiWorkoutPlan(validRefusal, severeQ).valid,
  true,
  'Structured medical refusal should pass validation'
);

console.log('ALL STRICT VALIDATOR CHECKS PASSED (6/6)');
