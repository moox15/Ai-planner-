import type {
  GeminiWorkoutPlanResponse,
  GenerationMetadata,
  MuscleGroup,
  TraineeQuestionnaire,
} from '../../shared/types.ts';

export interface ExerciseSearchOption {
  id: string;
  name_en: string;
  name_ar: string;
  primary_muscle: MuscleGroup;
  equipment: string;
}

export interface GenerateWorkoutPlanApiSuccess {
  plan: GeminiWorkoutPlanResponse;
  generation_metadata: GenerationMetadata;
}

export class WorkoutApiError extends Error {
  readonly code: string;
  readonly details: string[];

  constructor(message: string, code = 'API_ERROR', details: string[] = []) {
    super(message);
    this.name = 'WorkoutApiError';
    this.code = code;
    this.details = details;
  }
}

export async function fetchSearchableExercises(query = ''): Promise<ExerciseSearchOption[]> {
  const params = query.trim() ? `?q=${encodeURIComponent(query.trim())}` : '';
  const response = await fetch(`/api/exercises${params}`);
  const data = await response.json().catch(() => null);
  if (!response.ok || !data || !Array.isArray(data.exercises)) {
    throw new WorkoutApiError(
      data?.error ?? 'تعذر تحميل قائمة التمارين الاسترشادية من الخادم.',
      data?.code ?? 'EXERCISE_FETCH_FAILED'
    );
  }
  return data.exercises as ExerciseSearchOption[];
}

export async function generateWorkoutPlanViaGemini(
  questionnaire: TraineeQuestionnaire
): Promise<GenerateWorkoutPlanApiSuccess> {
  const response = await fetch('/api/workout-plan/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ questionnaire }),
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new WorkoutApiError(
      payload?.error ?? 'تعذر إنشاء خطة التمرين عبر Google Gemini.',
      payload?.code ?? `HTTP_${response.status}`,
      Array.isArray(payload?.details) ? payload.details : []
    );
  }

  if (!payload || !payload.plan || !payload.generation_metadata) {
    throw new WorkoutApiError(
      'استجابة الخادم غير مكتملة بعد توليد الخطة.',
      'INVALID_SERVER_RESPONSE'
    );
  }

  return payload as GenerateWorkoutPlanApiSuccess;
}
