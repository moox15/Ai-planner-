import { GoogleGenAI } from '@google/genai';

export interface NutritionFoodItem {
  name: string;
  portion_grams: number;
  calories_kcal: number;
  protein_g: number;
  carbohydrates_g: number;
  fat_g: number;
  confidence: number;
  notes: string;
}
export interface NutritionAnalysisResult {
  items: NutritionFoodItem[];
  totals: { calories_kcal: number; protein_g: number; carbohydrates_g: number; fat_g: number };
  uncertainty_notes: string[];
  estimation_method: 'gemini_vision_estimate';
  is_estimate: true;
}
export class NutritionAnalysisError extends Error {
  constructor(public readonly code: string, message: string, public readonly statusCode = 502) {
    super(message);
    this.name = 'NutritionAnalysisError';
  }
}
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

function numberField(value: unknown, field: string, max: number): number {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0 || n > max) {
    throw new NutritionAnalysisError('INVALID_AI_RESULT', 'قيمة غير صالحة: ' + field, 502);
  }
  return Math.round(n * 10) / 10;
}

function parseResult(raw: string): NutritionAnalysisResult {
  let value: any;
  try { value = JSON.parse(raw.trim()); }
  catch { throw new NutritionAnalysisError('INVALID_AI_JSON', 'تعذر قراءة نتيجة تحليل الطعام.', 502); }
  if (!value || !Array.isArray(value.items) || value.items.length === 0 || value.items.length > 20) {
    throw new NutritionAnalysisError('NO_FOOD_DETECTED', 'لم يتم التعرف على مكونات واضحة في الصورة.', 422);
  }
  const items: NutritionFoodItem[] = value.items.map((item: any, index: number) => {
    if (!item || typeof item.name !== 'string' || !item.name.trim()) {
      throw new NutritionAnalysisError('INVALID_AI_RESULT', 'اسم عنصر الطعام رقم ' + (index + 1) + ' غير صالح.', 502);
    }
    return {
      name: item.name.trim().slice(0, 100),
      portion_grams: numberField(item.portion_grams, 'portion_grams', 5000),
      calories_kcal: numberField(item.calories_kcal, 'calories_kcal', 10000),
      protein_g: numberField(item.protein_g, 'protein_g', 1000),
      carbohydrates_g: numberField(item.carbohydrates_g, 'carbohydrates_g', 1000),
      fat_g: numberField(item.fat_g, 'fat_g', 1000),
      confidence: Math.min(1, numberField(item.confidence ?? 0.5, 'confidence', 1)),
      notes: typeof item.notes === 'string' ? item.notes.slice(0, 300) : '',
    };
  });
  const sum = (key: 'calories_kcal' | 'protein_g' | 'carbohydrates_g' | 'fat_g') =>
    Math.round(items.reduce((total, item) => total + item[key], 0) * 10) / 10;
  return {
    items,
    totals: {
      calories_kcal: sum('calories_kcal'),
      protein_g: sum('protein_g'),
      carbohydrates_g: sum('carbohydrates_g'),
      fat_g: sum('fat_g'),
    },
    uncertainty_notes: Array.isArray(value.uncertainty_notes)
      ? value.uncertainty_notes.filter((n: unknown) => typeof n === 'string').slice(0, 10)
      : ['القيم تقديرية من صورة وقد تتأثر بحجم الحصة والمكونات المخفية وطريقة التحضير.'],
    estimation_method: 'gemini_vision_estimate',
    is_estimate: true,
  };
}

export async function analyzeMealImage(input: { imageBase64: string; mimeType: string }): Promise<NutritionAnalysisResult> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new NutritionAnalysisError('GEMINI_API_KEY_MISSING', 'مفتاح Gemini غير مُعد على الخادم.', 503);
  }
  if (!ALLOWED_TYPES.has(input.mimeType)) {
    throw new NutritionAnalysisError('UNSUPPORTED_IMAGE', 'استخدم صورة JPG أو PNG أو WEBP.', 415);
  }
  if (typeof input.imageBase64 !== 'string' || !input.imageBase64.trim()) {
    throw new NutritionAnalysisError('IMAGE_REQUIRED', 'ارفع صورة الوجبة أولاً.', 400);
  }
  const base64 = input.imageBase64.replace(/^data:image\/[^;]+;base64,/i, '');
  if (Math.floor(base64.length * 0.75) > MAX_IMAGE_BYTES || !/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) {
    throw new NutritionAnalysisError('INVALID_IMAGE_DATA', 'الصورة أكبر من 8 ميجابايت أو بياناتها غير صالحة.', 413);
  }

  const ai = new GoogleGenAI({ apiKey });
  const prompt = [
    'Analyze this meal photograph for a consumer nutrition-estimation feature.',
    'Identify only foods that are reasonably visible. Do not claim to know hidden ingredients, cooking oil, exact weights, or brands.',
    'Estimate each visible food portion in grams and estimate calories, protein, carbohydrates, and fat for that portion.',
    'Use conservative plausible estimates. Lower confidence and explain uncertainty when identification or portion is unclear.',
    'Do not provide medical advice, diagnose conditions, or infer allergies.',
    'Return JSON only: {"items":[{"name":"food name","portion_grams":100,"calories_kcal":150,"protein_g":10,"carbohydrates_g":15,"fat_g":5,"confidence":0.65,"notes":"uncertainty"}],"uncertainty_notes":["..."]}.',
    'Nutrient values must correspond to the estimated portion, not per 100 grams.'
  ].join(String.fromCharCode(10));
  try {
    const response = await ai.models.generateContent({
      model: process.env.GEMINI_NUTRITION_MODEL?.trim() || 'gemini-2.5-flash',
      contents: [{ role: 'user', parts: [{ text: prompt }, { inlineData: { mimeType: input.mimeType, data: base64 } }] }],
      config: { responseMimeType: 'application/json', temperature: 0.2 },
    });
    const raw = response.text?.trim();
    if (!raw) throw new NutritionAnalysisError('EMPTY_AI_RESPONSE', 'لم يُرجع Gemini نتيجة للتحليل.', 502);
    return parseResult(raw);
  } catch (error) {
    if (error instanceof NutritionAnalysisError) throw error;
    throw new NutritionAnalysisError('GEMINI_REQUEST_FAILED', 'تعذر تحليل الصورة باستخدام Gemini. تحقق من المفتاح واتصال الخدمة.', 502);
  }
}
