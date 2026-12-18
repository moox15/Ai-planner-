export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';

export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'quadriceps'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'core';

export type ExerciseEquipment =
  | 'barbell'
  | 'dumbbell'
  | 'machine'
  | 'cable'
  | 'bodyweight'
  | 'kettlebell'
  | 'resistance_band';

export type EquipmentCategory =
  | 'full_gym'
  | 'home_gym'
  | 'dumbbells'
  | 'resistance_bands'
  | 'bodyweight_only';

export interface CatalogExercise {
  id: string;
  name_en: string;
  name_ar: string;
  primary_muscle: MuscleGroup;
  secondary_muscles: MuscleGroup[];
  equipment: ExerciseEquipment;
  difficulty: ExperienceLevel;
  movement_pattern:
    | 'horizontal_push'
    | 'vertical_push'
    | 'horizontal_pull'
    | 'vertical_pull'
    | 'squat'
    | 'hip_hinge'
    | 'lunge'
    | 'core_stability'
    | 'isolation';
  joint_stress_tags: string[];
  contraindications: string[];
  instructions: string;
  tempo_default: string;
  default_rest_seconds: number;
  alternatives: string[];
  is_compound: boolean;
  dataset_source: string;
}

export type BiologicalSex = 'male' | 'female' | 'prefer_not_to_say';

export type WorkoutExperienceHistory =
  | 'none'
  | 'less_than_6_months'
  | '6_to_24_months'
  | 'more_than_2_years';

export type ActivityLevel =
  | 'sedentary'
  | 'lightly_active'
  | 'moderately_active'
  | 'very_active'
  | 'athlete';

export type FitnessGoalOption =
  | 'muscle_hypertrophy'
  | 'fat_loss'
  | 'fitness_conditioning'
  | 'strength'
  | 'endurance'
  | 'rehabilitation'
  | 'toning_recomposition'
  | 'general_health'
  | 'athletic_performance';

export type WeekdayKey =
  | 'saturday'
  | 'sunday'
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday';

export type TrainingIntensity = 'low' | 'moderate' | 'high';

export type PreferredSplitOption =
  | 'full_body'
  | 'upper_lower'
  | 'push_pull_legs'
  | 'bro_split'
  | 'home_workout'
  | 'functional_training'
  | 'gemini_choice';

export type EquipmentSelectionKey =
  | 'full_gym'
  | 'dumbbells'
  | 'barbell'
  | 'resistance_bands'
  | 'weight_machines'
  | 'cable_machines'
  | 'pullup_bar'
  | 'bodyweight_only'
  | 'home_equipment';

export interface SelectedExerciseItem {
  id?: string;
  name_ar: string;
  name_en: string;
  primary_muscle?: MuscleGroup;
  is_custom?: boolean;
}

export type InjurySeverity = 'mild' | 'moderate' | 'severe_or_acute';
export type InjuryStatus = 'current' | 'historical';
export type MedicalAssessmentState = 'yes' | 'no' | 'unsure';

export interface InjuryLimitationEntry {
  id: string;
  body_area: string;
  description: string;
  status: InjuryStatus;
  severity: InjurySeverity;
  medically_assessed: MedicalAssessmentState;
  movement_restrictions: string[];
  exercises_to_avoid?: string;
}

export interface TraineeQuestionnaire {
  personalInfo: {
    full_name?: string;
    age: number | '';
    biological_sex?: BiologicalSex;
    height_cm: number | '';
    weight_kg: number | '';
    fitness_level: ExperienceLevel;
    previous_workout_experience: WorkoutExperienceHistory;
    previous_experience_notes?: string;
    current_activity_level: ActivityLevel;
    previous_training_routines?: string;
  };
  fitnessGoals: {
    selected_goals: FitnessGoalOption[];
    primary_goal: FitnessGoalOption;
    secondary_goals: FitnessGoalOption[];
    target_period_weeks: number;
    expected_results?: string;
    priority_muscles: MuscleGroup[];
  };
  workoutPreferences: {
    days_per_week: number;
    preferred_training_days: WeekdayKey[];
    preferred_rest_days: WeekdayKey[];
    max_session_duration_minutes: number;
    preferred_intensity: TrainingIntensity;
    preferred_split: PreferredSplitOption;
  };
  equipment: {
    selected_equipment: EquipmentSelectionKey[];
    custom_equipment: string[];
  };
  exercisePreferences: {
    exercises_wanted: SelectedExerciseItem[];
    exercises_disliked: SelectedExerciseItem[];
    preferred_muscles: MuscleGroup[];
    priority_muscles: MuscleGroup[];
    less_frequent_muscles: MuscleGroup[];
    difficult_exercises?: string;
    additional_preferences?: string;
  };
  injuriesAndLimitations: {
    has_injuries: boolean;
    issues: InjuryLimitationEntry[];
    additional_notes?: string;
  };
  additionalInfo: {
    sleep_hours_avg?: number | '';
    recovery_availability?: 'poor' | 'moderate' | 'good' | 'excellent' | '';
    current_routine?: string;
    previous_plans?: string;
    extra_preferences?: string;
    notes_for_gemini?: string;
  };
}

export interface PlannedExerciseAlternative {
  name_ar: string;
  name_en: string;
  reason: string;
}

export interface PlannedExercise {
  exercise_id?: string;
  name_ar: string;
  name_en: string;
  target_muscle: string;
  equipment_used: string;
  sets: number;
  rep_range: string;
  rest_seconds: number;
  intensity_guidance: string;
  instructions: string;
  safety_notes?: string;
  alternative_exercise?: PlannedExerciseAlternative | null;
}

export interface WeeklyScheduleDay {
  day_key: WeekdayKey;
  day_name_ar: string;
  day_name_en: string;
  day_type: 'workout' | 'rest';
  session_title: string;
  target_muscle_groups: string[];
  estimated_duration_minutes: number;
  warmup_recommendations: string[];
  exercises: PlannedExercise[];
  cooldown_recommendations: string[];
  rest_day_guidance?: string;
}

export interface ExcludedExerciseNote {
  exercise_name: string;
  reason: string;
}

export interface GeminiWorkoutPlanResponse {
  generation_status: 'approved' | 'refused';
  refusal_reason_ar?: string;
  medical_recommendation_ar?: string;
  plan_title: string;
  trainee_profile_summary: string;
  primary_goal: string;
  secondary_goals: string[];
  training_approach: string;
  training_split: string;
  training_days_per_week: number;
  weekly_schedule: WeeklyScheduleDay[];
  warmup_recommendations: string[];
  cooldown_recommendations: string[];
  recovery_guidance: string[];
  safety_warnings: string[];
  excluded_exercises_and_reasons: ExcludedExerciseNote[];
  assumptions: string[];
}

export interface GenerationMetadata {
  model: string;
  generated_at: string;
  latency_ms: number;
  validation_passed: boolean;
  validation_notes: string[];
}

export interface SavedWorkoutPlanRecord {
  id: string;
  custom_title: string;
  created_at: string;
  updated_at: string;
  questionnaire: TraineeQuestionnaire;
  plan: GeminiWorkoutPlanResponse;
  generation_metadata: GenerationMetadata;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}
