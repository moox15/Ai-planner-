import { Router } from 'express';
import { analyzeMealImage, NutritionAnalysisError } from '../nutritionClient.ts';

export const nutritionRouter = Router();

nutritionRouter.post('/nutrition/analyze-meal', async (req, res) => {
  try {
    const imageBase64 = req.body?.imageBase64;
    const mimeType = req.body?.mimeType;
    if (typeof imageBase64 !== 'string' || typeof mimeType !== 'string') {
      res.status(400).json({ error: 'بيانات الصورة مطلوبة.', code: 'IMAGE_REQUIRED' });
      return;
    }
    const result = await analyzeMealImage({ imageBase64, mimeType });
    res.status(200).json(result);
  } catch (error) {
    if (error instanceof NutritionAnalysisError) {
      res.status(error.statusCode).json({ error: error.message, code: error.code });
      return;
    }
    res.status(500).json({ error: 'حدث خطأ غير متوقع أثناء تحليل الوجبة.', code: 'NUTRITION_ANALYSIS_FAILED' });
  }
});
