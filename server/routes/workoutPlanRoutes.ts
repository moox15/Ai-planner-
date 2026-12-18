import { Router } from 'express';
import { exerciseCatalog } from '../../shared/exerciseCatalog.ts';
import { validateQuestionnaireInput } from '../../shared/planValidator.ts';
import type { TraineeQuestionnaire } from '../../shared/types.ts';
import {
  GeminiPlannerError,
  generateWorkoutPlanWithGemini,
  isGeminiConfigured,
} from '../geminiClient.ts';

export const workoutPlanRouter = Router();

/**
 * GET /api/exercises
 * Serves bilingual exercise list for the Step 5 searchable "Exercises I WANT / DON'T WANT" selectors.
 */
workoutPlanRouter.get('/exercises', (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const items = exerciseCatalog.search({ query: q });
  res.json({
    total: items.length,
    exercises: items.map((ex) => ({
      id: ex.id,
      name_en: ex.name_en,
      name_ar: ex.name_ar,
      primary_muscle: ex.primary_muscle,
      equipment: ex.equipment,
    })),
  });
});

/**
 * POST /api/workout-plan/generate
 * Validates questionnaire input -> sends real request to Google Gemini -> runs reject-only safety validation.
 * Zero fallback: any error or validation rejection returns a clear HTTP error without fabricating a plan.
 */
workoutPlanRouter.post('/workout-plan/generate', async (req, res) => {
  try {
    const questionnaire = req.body?.questionnaire as TraineeQuestionnaire | undefined;
    const inputCheck = validateQuestionnaireInput(questionnaire as TraineeQuestionnaire);

    if (!inputCheck.valid) {
      res.status(400).json({
        error: 'يرجى استكمال البيانات الأساسية المطلوبة في الاستبيان بشكل صحيح.',
        code: 'INVALID_QUESTIONNAIRE',
        details: inputCheck.errors,
      });
      return;
    }

    if (!isGeminiConfigured()) {
      res.status(503).json({
        error:
          'مفتاح Google Gemini API غير متاح على الخادم (GEMINI_API_KEY). أضف المفتاح في إعدادات الأسرار (Settings > Secrets) ثم أعد المحاولة.',
        code: 'GEMINI_API_KEY_MISSING',
        details: [],
      });
      return;
    }

    const result = await generateWorkoutPlanWithGemini(questionnaire!);
    res.status(200).json(result);
  } catch (err) {
    if (err instanceof GeminiPlannerError) {
      res.status(err.statusCode).json({
        error: err.message,
        code: err.code,
        details: err.details,
      });
      return;
    }

    const message = err instanceof Error ? err.message : 'حدث خطأ غير متوقع أثناء إنشاء الخطة.';
    res.status(500).json({
      error: message,
      code: 'INTERNAL_GENERATION_ERROR',
      details: [],
    });
  }
});
