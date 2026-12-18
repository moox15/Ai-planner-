import { GoogleGenAI } from '@google/genai';
import {
  detectSevereMedicalRisk,
  getAllowedEquipmentTokens,
  validateGeminiWorkoutPlan,
} from '../shared/planValidator.ts';
import type {
  GeminiWorkoutPlanResponse,
  GenerationMetadata,
  TraineeQuestionnaire,
} from '../shared/types.ts';

export const GEMINI_PLANNER_MODEL = 'gemini-3.5-flash-lite';

export class GeminiPlannerError extends Error {
  readonly code: string;
  readonly statusCode: number;
  readonly details: string[];

  constructor(code: string, message: string, statusCode = 502, details: string[] = []) {
    super(message);
    this.name = 'GeminiPlannerError';
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
  }
}

export function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY');
}

function createGeminiClient(): GoogleGenAI {
  if (!isGeminiConfigured()) {
    throw new GeminiPlannerError(
      'GEMINI_API_KEY_MISSING',
      'مفتاح Google Gemini API غير مُعد في إعدادات الخادم (GEMINI_API_KEY).',
      503
    );
  }
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY!.trim(),
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

const SYSTEM_INSTRUCTION = `You are FAIT, an expert Sports Scientist, Certified Strength & Conditioning Specialist, and Safe AI Workout Program Designer.

Your sole responsibility is to analyze the trainee's complete questionnaire and return a genuinely personalized, scientifically structured, safe workout plan strictly in valid JSON (no markdown fences, no commentary outside the JSON object).

CRITICAL SAFETY & PERSONALIZATION RULES:
1. Language & Bilingual Exercise Names:
   - Write all plan titles, summaries, training approach explanations, instructions, safety notes, warm-up, cool-down, recovery guidance, warnings, excluded reasons, and assumptions in clear, natural Arabic.
   - For EVERY exercise (and any alternative exercise), provide BOTH an accurate Arabic name (name_ar) AND the standard English name (name_en).
2. Absolute Medical Safety Priority:
   - Never assume an exercise is safe if it stresses an injured or painful joint/area.
   - If the trainee reports severe pain, acute unhealed injury, unexplained pain, radiating pain, numbness, chest pain, dizziness, or an unassessed serious condition (or if severe_medical_risk_detected.requiresMedicalRefusal is true):
     - Set generation_status to "refused".
     - Set weekly_schedule to an empty array [].
     - Do NOT diagnose or prescribe medical treatment.
     - Clearly explain in refusal_reason_ar and medical_recommendation_ar why a training plan cannot be safely generated right now and advise consulting a qualified physician or physiotherapist before starting exercise.
   - For mild/moderate stable injuries or historical issues: set generation_status to "approved", exclude conflicting movements completely, record excluded exercises and clear safety reasons in excluded_exercises_and_reasons, and include gentle safety_notes.
3. Strict Equipment Compliance:
   - Only prescribe exercises that can be performed safely with the trainee's selected_equipment and custom_equipment (plus bodyweight if appropriate).
   - Never prescribe barbell, cable, machine, or dumbbell exercises if those items are not in the trainee's available equipment.
4. Strict Exercise Preference Respect:
   - NEVER include any exercise listed in exercises_disliked or exercises_to_avoid.
   - Record disliked or unsafe excluded exercises in excluded_exercises_and_reasons when relevant.
   - Incorporate exercises_wanted when they are safe, equipment-compatible, and aligned with the trainee's goals.
5. Realistic Schedule & Programming:
   - Build a full 7-day weekly_schedule (saturday to friday) containing EXACTLY training_days_per_week workout days ("workout") and the remaining days as rest days ("rest", with exercises: []).
   - Keep training_days_per_week equal to exact_workout_days_required.
   - Follow preferred_training_days and preferred_rest_days whenever compatible with the requested weekly frequency.
   - Keep each workout day within max_session_duration_minutes, accounting for warm-up and rest periods.
   - If optional fields (such as sleep, sex, or previous routines) were omitted by the trainee, NEVER fabricate personal facts; list any transparent programming assumptions in the "assumptions" array.
   - Keep each exercise's "instructions" clear and concise (1-2 practical sentences in Arabic).

EXACT REQUIRED JSON OUTPUT STRUCTURE:
{
  "generation_status": "approved" | "refused",
  "refusal_reason_ar": "string (required when refused, else empty string)",
  "medical_recommendation_ar": "string (required when refused, else empty string)",
  "plan_title": "string (Arabic)",
  "trainee_profile_summary": "string (Arabic)",
  "primary_goal": "string (Arabic)",
  "secondary_goals": ["string (Arabic)"],
  "training_approach": "string (Arabic)",
  "training_split": "string (Arabic)",
  "training_days_per_week": integer,
  "weekly_schedule": [
    {
      "day_key": "saturday" | "sunday" | "monday" | "tuesday" | "wednesday" | "thursday" | "friday",
      "day_name_ar": "string",
      "day_name_en": "string",
      "day_type": "workout" | "rest",
      "session_title": "string (Arabic)",
      "target_muscle_groups": ["string (Arabic)"],
      "estimated_duration_minutes": integer,
      "warmup_recommendations": ["string (Arabic)"],
      "exercises": [
        {
          "exercise_id": "string (optional catalog ID when matched)",
          "name_ar": "string (Arabic)",
          "name_en": "string (English)",
          "target_muscle": "string (Arabic)",
          "equipment_used": "string (Arabic/English)",
          "sets": integer (1..10),
          "rep_range": "string (e.g. '8-12' or '30 ثانية')",
          "rest_seconds": integer (15..420),
          "intensity_guidance": "string (Arabic, e.g. RPE / RIR)",
          "instructions": "string (Arabic)",
          "safety_notes": "string (Arabic, optional)",
          "alternative_exercise": { "name_ar": "string", "name_en": "string", "reason": "string (Arabic)" }
        }
      ],
      "cooldown_recommendations": ["string (Arabic)"],
      "rest_day_guidance": "string (Arabic, optional for rest days)"
    }
  ],
  "warmup_recommendations": ["string (Arabic)"],
  "cooldown_recommendations": ["string (Arabic)"],
  "recovery_guidance": ["string (Arabic)"],
  "safety_warnings": ["string (Arabic)"],
  "excluded_exercises_and_reasons": [{ "exercise_name": "string", "reason": "string (Arabic)" }],
  "assumptions": ["string (Arabic)"]
}`;

function buildPromptPayload(q: TraineeQuestionnaire): string {
  const medicalRisk = detectSevereMedicalRisk(q);
  const { allowedCanonical, hasPullupBar, customNormalized } = getAllowedEquipmentTokens(
    q.equipment.selected_equipment,
    q.equipment.custom_equipment
  );

  const payload = {
    trainee_questionnaire: q,
    derived_constraints: {
      exact_workout_days_required: q.workoutPreferences.days_per_week,
      max_session_duration_minutes: q.workoutPreferences.max_session_duration_minutes,
      allowed_canonical_equipment: Array.from(allowedCanonical),
      pullup_bar_available: hasPullupBar,
      custom_equipment: customNormalized,
      strictly_forbidden_exercises: q.exercisePreferences.exercises_disliked.map((e) => ({
        id: e.id ?? null,
        name_ar: e.name_ar,
        name_en: e.name_en,
      })),
      preferred_exercises_to_include_if_safe: q.exercisePreferences.exercises_wanted.map((e) => ({
        id: e.id ?? null,
        name_ar: e.name_ar,
        name_en: e.name_en,
      })),
      severe_medical_risk_detected: medicalRisk,
    },
  };

  return `Analyze the following FAIT trainee questionnaire and generate the complete personalized workout plan JSON.
Follow every constraint strictly:
- Use all 7 days of the week ("saturday" to "friday") in weekly_schedule, with EXACTLY ${q.workoutPreferences.days_per_week} days marked day_type: "workout" and ${7 - q.workoutPreferences.days_per_week} days marked day_type: "rest" (with exercises: [] on rest days).
- Keep training_days_per_week equal to ${q.workoutPreferences.days_per_week}.
- Never include any exercise from strictly_forbidden_exercises or doctor-restricted exercises.
- Never use equipment outside allowed_canonical_equipment / custom_equipment.
- If severe_medical_risk_detected.requiresMedicalRefusal is true, set generation_status to "refused", weekly_schedule to [], and explain medical referral clearly in Arabic.

TRAINEE INPUT JSON:
${JSON.stringify(payload, null, 2)}`;
}

export async function generateWorkoutPlanWithGemini(
  questionnaire: TraineeQuestionnaire
): Promise<{
  plan: GeminiWorkoutPlanResponse;
  generation_metadata: GenerationMetadata;
}> {
  const startedAt = Date.now();
  const ai = createGeminiClient();
  const prompt = buildPromptPayload(questionnaire);

  let rawText = '';
  try {
    const interaction = await ai.interactions.create({
      model: GEMINI_PLANNER_MODEL,
      input: prompt,
      system_instruction: SYSTEM_INSTRUCTION,
      generation_config: {
        thinking_level: 'minimal',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
      },
      store: false,
    });

    rawText = interaction.output_text?.trim() ?? '';
  } catch (err) {
    const message = err instanceof Error ? err.message : 'فشل الاتصال بخدمة Google Gemini.';
    throw new GeminiPlannerError(
      'GEMINI_API_REQUEST_FAILED',
      `تعذر إتمام الطلب عبر Google Gemini: ${message}`,
      502
    );
  }

  if (!rawText) {
    throw new GeminiPlannerError(
      'GEMINI_EMPTY_RESPONSE',
      'أعاد نموذج Google Gemini استجابة فارغة. لم يتم إنشاء أي خطة.',
      502
    );
  }

  let parsed: unknown;
  try {
    const cleaned = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    parsed = JSON.parse(cleaned);
  } catch (parseErr) {
    throw new GeminiPlannerError(
      'GEMINI_INVALID_JSON',
      'استجابة Google Gemini لم تكن بصيغة JSON صالحة.',
      502,
      [parseErr instanceof Error ? parseErr.message : 'JSON parse error']
    );
  }

  const validation = validateGeminiWorkoutPlan(parsed, questionnaire);
  if (!validation.valid) {
    throw new GeminiPlannerError(
      'SAFETY_VALIDATION_REJECTED',
      'تم رفض الخطة المُولدة من Gemini لأنها خالفت قواعد السلامة أو المعدات أو قيود المتدرب.',
      422,
      validation.errors
    );
  }

  return {
    plan: parsed as GeminiWorkoutPlanResponse,
    generation_metadata: {
      model: GEMINI_PLANNER_MODEL,
      generated_at: new Date().toISOString(),
      latency_ms: Date.now() - startedAt,
      validation_passed: true,
      validation_notes: validation.warnings,
    },
  };
}
