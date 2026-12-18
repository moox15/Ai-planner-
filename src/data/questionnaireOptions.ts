import type {
  ActivityLevel,
  BiologicalSex,
  EquipmentSelectionKey,
  ExperienceLevel,
  FitnessGoalOption,
  MuscleGroup,
  PreferredSplitOption,
  TraineeQuestionnaire,
  TrainingIntensity,
  WeekdayKey,
  WorkoutExperienceHistory,
} from '../../shared/types.ts';

export const FITNESS_GOAL_OPTIONS: Array<{
  key: FitnessGoalOption;
  label_ar: string;
  description_ar: string;
}> = [
  { key: 'muscle_hypertrophy', label_ar: 'بناء العضلات والتضخيم', description_ar: 'زيادة الكتلة العضلية وتحسين الحجم العضلي' },
  { key: 'fat_loss', label_ar: 'خسارة الدهون', description_ar: 'حرق الدهون مع الحفاظ على الكتلة العضلية' },
  { key: 'fitness_conditioning', label_ar: 'تحسين اللياقة البدنية', description_ar: 'رفع الكفاءة البدنية اليومية والقدرة الحركية' },
  { key: 'strength', label_ar: 'زيادة القوة البدنية', description_ar: 'رفع الأوزان القصوى وتحسين القوة العصبية' },
  { key: 'endurance', label_ar: 'التحمل العضلي والقلبي', description_ar: 'القدرة على الأداء لفترات أطول دون إجهاد سريع' },
  { key: 'rehabilitation', label_ar: 'التمرين الآمن حول الإصابات', description_ar: 'تأهيل تدريجي وتقوية متوازنة مع مراعاة القيود' },
  { key: 'toning_recomposition', label_ar: 'التناسق والشد البدني', description_ar: 'تحسين تكوين الجسم وتحديد العضلات' },
  { key: 'general_health', label_ar: 'الصحة العامة والمرونة', description_ar: 'نمط حياة نشيط وصحة مفاصل مستدامة' },
  { key: 'athletic_performance', label_ar: 'الأداء الرياضي', description_ar: 'تطوير الانفجار العضلي والتوازن الحركي' },
];

export const MUSCLE_GROUP_OPTIONS: Array<{ key: MuscleGroup; label_ar: string }> = [
  { key: 'chest', label_ar: 'الصدر' },
  { key: 'back', label_ar: 'الظهر' },
  { key: 'shoulders', label_ar: 'الأكتاف' },
  { key: 'biceps', label_ar: 'البايسبس' },
  { key: 'triceps', label_ar: 'الترايسبس' },
  { key: 'quadriceps', label_ar: 'الفخذ الأمامي' },
  { key: 'hamstrings', label_ar: 'الفخذ الخلفي' },
  { key: 'glutes', label_ar: 'الألوية (Glutes)' },
  { key: 'calves', label_ar: 'السمانة' },
  { key: 'core', label_ar: 'الجذع والبطن' },
];

export const WEEKDAY_OPTIONS: Array<{ key: WeekdayKey; label_ar: string; short_ar: string }> = [
  { key: 'saturday', label_ar: 'السبت', short_ar: 'سبت' },
  { key: 'sunday', label_ar: 'الأحد', short_ar: 'أحد' },
  { key: 'monday', label_ar: 'الاثنين', short_ar: 'اثنين' },
  { key: 'tuesday', label_ar: 'الثلاثاء', short_ar: 'ثلاثاء' },
  { key: 'wednesday', label_ar: 'الأربعاء', short_ar: 'أربعاء' },
  { key: 'thursday', label_ar: 'الخميس', short_ar: 'خميس' },
  { key: 'friday', label_ar: 'الجمعة', short_ar: 'جمعة' },
];

export const EQUIPMENT_OPTIONS: Array<{
  key: EquipmentSelectionKey;
  label_ar: string;
  hint_ar: string;
}> = [
  { key: 'full_gym', label_ar: 'نادي رياضي متكامل (Full Gym)', hint_ar: 'أوزان حرة وأجهزة وكابلات' },
  { key: 'dumbbells', label_ar: 'دمبل (Dumbbells)', hint_ar: 'أوزان يدوية ثنائية أو قابلة للتعديل' },
  { key: 'barbell', label_ar: 'بار حديد (Barbell)', hint_ar: 'بار وأقراص أوزان' },
  { key: 'resistance_bands', label_ar: 'حبال مقاومة (Resistance Bands)', hint_ar: 'أشرطة مطاطية بدرجات مقاومة' },
  { key: 'weight_machines', label_ar: 'أجهزة أوزان (Weight Machines)', hint_ar: 'أجهزة الدفع والسحب والأرجل' },
  { key: 'cable_machines', label_ar: 'أجهزة الكابل (Cable Machines)', hint_ar: 'بكرة سحب عالية ومنخفضة' },
  { key: 'pullup_bar', label_ar: 'عقلة (Pull-Up Bar)', hint_ar: 'بار تعليق علوي أو بابي' },
  { key: 'bodyweight_only', label_ar: 'وزن الجسم فقط', hint_ar: 'بدون أي أدوات إضافية' },
  { key: 'home_equipment', label_ar: 'معدات تمرين منزلي متنوعة', hint_ar: 'مقعد منزلي أو أدوات خفيفة' },
];

export const SPLIT_OPTIONS: Array<{ key: PreferredSplitOption; label_ar: string; desc_ar: string }> = [
  { key: 'gemini_choice', label_ar: 'دَع Gemini يختار الأنسب', desc_ar: 'يختار الذكاء الاصطناعي التقسيم الأمثل لأيامك وهدفك' },
  { key: 'full_body', label_ar: 'كامل الجسم (Full Body)', desc_ar: 'تدريب شامل للجسم في كل حصة' },
  { key: 'upper_lower', label_ar: 'علوي / سفلي (Upper / Lower)', desc_ar: 'توزيع متوازن بين الجزء العلوي والسفلي' },
  { key: 'push_pull_legs', label_ar: 'دفع / سحب / أرجل (PPL)', desc_ar: 'تقسيم الحركات حسب الدفع والسحب والأرجل' },
  { key: 'bro_split', label_ar: 'عضلة محددة يومياً (Bro Split)', desc_ar: 'تركيز يومي على مجموعة عضلية رئيسية' },
  { key: 'home_workout', label_ar: 'برنامج منزلي (Home Workout)', desc_ar: 'مُصمم لمرونة التمرين في المنزل' },
  { key: 'functional_training', label_ar: 'تدريب وظيفي (Functional)', desc_ar: 'حركات مركبة وتوازن وكفاءة حركية' },
];

export const BIOLOGICAL_SEX_LABELS: Record<BiologicalSex, string> = {
  male: 'ذكر',
  female: 'أنثى',
  prefer_not_to_say: 'أفضل عدم التحديد',
};

export const FITNESS_LEVEL_LABELS: Record<ExperienceLevel, string> = {
  beginner: 'مبتدئ',
  intermediate: 'متوسط',
  advanced: 'متقدم',
};

export const EXPERIENCE_HISTORY_LABELS: Record<WorkoutExperienceHistory, string> = {
  none: 'لم أتدرب من قبل',
  less_than_6_months: 'أقل من 6 أشهر',
  '6_to_24_months': 'من 6 أشهر إلى سنتين',
  more_than_2_years: 'أكثر من سنتين',
};

export const ACTIVITY_LEVEL_LABELS: Record<ActivityLevel, string> = {
  sedentary: 'خامل (عمل مكتبي وقليل الحركة)',
  lightly_active: 'نشاط خفيف (مشي بسيط يومياً)',
  moderately_active: 'نشاط متوسط (حركة منتظمة)',
  very_active: 'نشيط جداً (عمل بدني أو رياضة متكررة)',
  athlete: 'رياضي بمجهود يومي مرتفع',
};

export const INTENSITY_LABELS: Record<TrainingIntensity, string> = {
  low: 'منخفضة (مريحة وآمنة)',
  moderate: 'متوسطة (متوازنة)',
  high: 'عالية (تحدٍ بدني مرتفع)',
};

export const COMMON_INJURY_AREAS = [
  'الركبة',
  'أسفل الظهر',
  'الكتف',
  'الرقبة',
  'المعصم',
  'الكوع',
  'الكاحل',
  'الورك',
];

export const COMMON_MOVEMENT_RESTRICTIONS = [
  'ثني الركبة العميق أو القرفصاء العميق',
  'الضغط فوق الرأس (Overhead Pressing)',
  'تحميل العمود الفقري بأوزان حرة ثقيلة',
  'القفز أو التمارين عالية الصدمة',
  'الارتكاز على المعصم بزاوية حادة',
  'ثني الجذع للأمام تحت حمل',
];

export function createEmptyQuestionnaire(): TraineeQuestionnaire {
  return {
    personalInfo: {
      full_name: '',
      age: '',
      biological_sex: 'prefer_not_to_say',
      height_cm: '',
      weight_kg: '',
      fitness_level: 'beginner',
      previous_workout_experience: 'none',
      previous_experience_notes: '',
      current_activity_level: 'moderately_active',
      previous_training_routines: '',
    },
    fitnessGoals: {
      selected_goals: ['muscle_hypertrophy'],
      primary_goal: 'muscle_hypertrophy',
      secondary_goals: [],
      target_period_weeks: 12,
      expected_results: '',
      priority_muscles: [],
    },
    workoutPreferences: {
      days_per_week: 3,
      preferred_training_days: ['saturday', 'monday', 'wednesday'],
      preferred_rest_days: ['sunday', 'tuesday', 'thursday', 'friday'],
      max_session_duration_minutes: 60,
      preferred_intensity: 'moderate',
      preferred_split: 'gemini_choice',
    },
    equipment: {
      selected_equipment: [],
      custom_equipment: [],
    },
    exercisePreferences: {
      exercises_wanted: [],
      exercises_disliked: [],
      preferred_muscles: [],
      priority_muscles: [],
      less_frequent_muscles: [],
      difficult_exercises: '',
      additional_preferences: '',
    },
    injuriesAndLimitations: {
      has_injuries: false,
      issues: [],
      additional_notes: '',
    },
    additionalInfo: {
      sleep_hours_avg: '',
      recovery_availability: '',
      current_routine: '',
      previous_plans: '',
      extra_preferences: '',
      notes_for_gemini: '',
    },
  };
}
