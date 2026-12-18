export interface NutritionFoodItem {
  name: string; portion_grams: number; calories_kcal: number; protein_g: number;
  carbohydrates_g: number; fat_g: number; confidence: number; notes: string;
}
export interface NutritionAnalysisResult {
  items: NutritionFoodItem[];
  totals: { calories_kcal: number; protein_g: number; carbohydrates_g: number; fat_g: number };
  uncertainty_notes: string[]; estimation_method: 'gemini_vision_estimate'; is_estimate: true;
}
export class NutritionApiError extends Error {
  constructor(message: string, public readonly code: string) { super(message); this.name = 'NutritionApiError'; }
}
export async function analyzeMealImage(imageBase64: string, mimeType: string): Promise<NutritionAnalysisResult> {
  const response = await fetch('/api/nutrition/analyze-meal', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ imageBase64, mimeType }),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new NutritionApiError(
    typeof body.error === 'string' ? body.error : 'تعذر تحليل الوجبة.',
    typeof body.code === 'string' ? body.code : 'REQUEST_FAILED'
  );
  return body as NutritionAnalysisResult;
}
