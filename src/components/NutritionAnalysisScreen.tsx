import { useMemo, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, ImagePlus, LoaderCircle, Save, ScanLine, Trash2, Utensils } from 'lucide-react';
import { analyzeMealImage, NutritionApiError, type NutritionAnalysisResult, type NutritionFoodItem } from '../api/nutritionApi.ts';

const HISTORY_KEY = 'fait_nutrition_history_v1';

function readDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('تعذرت قراءة الصورة.'));
    reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('ملف الصورة غير صالح.'));
    reader.readAsDataURL(file);
  });
}

export function NutritionAnalysisScreen() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [image, setImage] = useState<{ preview: string; base64: string; mimeType: string; name: string } | null>(null);
  const [result, setResult] = useState<NutritionAnalysisResult | null>(null);
  const [items, setItems] = useState<NutritionFoodItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [historyCount, setHistoryCount] = useState(() => {
    try { return (JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]') as unknown[]).length; } catch { return 0; }
  });

  const totals = useMemo(() => items.reduce((sum, item) => ({
    calories_kcal: sum.calories_kcal + item.calories_kcal,
    protein_g: sum.protein_g + item.protein_g,
    carbohydrates_g: sum.carbohydrates_g + item.carbohydrates_g,
    fat_g: sum.fat_g + item.fat_g,
  }), { calories_kcal: 0, protein_g: 0, carbohydrates_g: 0, fat_g: 0 }), [items]);

  const chooseImage = async (file?: File) => {
    if (!file) return;
    setError(''); setResult(null); setItems([]); setSaved(false);
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('صيغة غير مدعومة. اختر JPG أو PNG أو WEBP.'); return;
    }
    if (file.size > 8 * 1024 * 1024) { setError('حجم الصورة يتجاوز 8 ميجابايت.'); return; }
    try {
      const dataUrl = await readDataUrl(file);
      setImage({ preview: dataUrl, base64: dataUrl.split(',')[1], mimeType: file.type, name: file.name });
    } catch (e) { setError(e instanceof Error ? e.message : 'تعذرت قراءة الصورة.'); }
  };

  const runAnalysis = async () => {
    if (!image) { setError('اختر صورة الوجبة أولاً.'); return; }
    setLoading(true); setError(''); setSaved(false);
    try {
      const response = await analyzeMealImage(image.base64, image.mimeType);
      setResult(response); setItems(response.items);
    } catch (e) {
      setError(e instanceof NutritionApiError ? e.message : e instanceof Error ? e.message : 'حدث خطأ أثناء التحليل.');
    } finally { setLoading(false); }
  };

  const updateItem = (index: number, patch: Partial<NutritionFoodItem>) =>
    setItems(current => current.map((item, i) => i === index ? { ...item, ...patch } : item));

  const confirmAndSave = () => {
    if (!result || items.length === 0) return;
    const record = {
      id: typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : String(Date.now()),
      savedAt: new Date().toISOString(),
      imageName: image?.name ?? 'meal-image',
      items,
      totals: Object.fromEntries(Object.entries(totals).map(([key, value]) => [key, Math.round(value * 10) / 10])),
      source: 'Gemini image estimate; user confirmed',
    };
    try {
      const history = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]') as unknown[];
      localStorage.setItem(HISTORY_KEY, JSON.stringify([record, ...history].slice(0, 100)));
      setHistoryCount(Math.min(history.length + 1, 100)); setSaved(true);
    } catch { setError('تعذر الحفظ في المتصفح. تحقق من المساحة المتاحة.'); }
  };

  const reset = () => {
    setImage(null); setResult(null); setItems([]); setError(''); setSaved(false);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <section className="space-y-6" dir="rtl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-sky-400">FAIT / التغذية الذكية</p>
          <h1 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">تحليل الوجبات</h1>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-400">ارفع صورة وجبتك، وسيتعرف Gemini على الأطعمة الظاهرة ويقدّر السعرات والعناصر الغذائية. راجع الكميات قبل اعتماد النتيجة.</p>
        </div>
        <div className="rounded-xl border border-slate-700 bg-slate-900/70 px-4 py-3">
          <div className="text-xs text-slate-400">وجبات مؤكدة على هذا المتصفح</div>
          <div className="mt-1 text-2xl font-bold tabular-nums text-white">{historyCount}</div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 sm:p-5">
          <div className="mb-4 flex items-center gap-2 text-white"><ImagePlus className="h-5 w-5 text-sky-400"/><h2 className="font-bold">صورة الوجبة</h2></div>
          <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={e => void chooseImage(e.target.files?.[0])}/>
          {image ? (
            <div className="space-y-3">
              <img src={image.preview} alt="معاينة الوجبة" className="max-h-[360px] w-full rounded-xl border border-slate-700 object-contain bg-slate-950"/>
              <div className="flex items-center justify-between gap-2 text-xs text-slate-400"><span className="truncate">{image.name}</span><button type="button" onClick={reset} className="inline-flex items-center gap-1 text-rose-300"><Trash2 className="h-4 w-4"/> إزالة</button></div>
            </div>
          ) : (
            <button type="button" onClick={() => inputRef.current?.click()} className="flex min-h-64 w-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-600 bg-slate-950/60 px-5 text-center transition hover:border-sky-500 hover:bg-slate-900">
              <div className="mb-3 rounded-2xl bg-sky-500/10 p-4 text-sky-300"><ImagePlus className="h-8 w-8"/></div>
              <span className="font-bold text-white">اختر صورة الوجبة</span>
              <span className="mt-2 text-xs text-slate-500">JPG أو PNG أو WEBP · حتى 8 MB</span>
            </button>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" disabled={!image || loading} onClick={() => void runAnalysis()} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50">
              {loading ? <><LoaderCircle className="h-4 w-4 animate-spin"/> جارٍ التحليل...</> : <><ScanLine className="h-4 w-4"/> حلّل الوجبة</>}
            </button>
            <button type="button" onClick={reset} className="rounded-xl border border-slate-700 px-4 py-3 text-sm text-slate-300 hover:bg-slate-800">مسح</button>
          </div>
          {error && <div role="alert" className="mt-4 flex gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm leading-6 text-rose-200"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0"/>{error}</div>}
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-2"><div className="flex items-center gap-2 text-white"><Utensils className="h-5 w-5 text-emerald-400"/><h2 className="font-bold">نتيجة التحليل</h2></div>{result && <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs text-amber-200">تقديري</span>}</div>
          {!result ? (
            <div className="flex min-h-64 flex-col items-center justify-center text-center text-slate-500"><ScanLine className="mb-3 h-10 w-10 opacity-40"/><p className="font-semibold text-slate-300">نتيجة التحليل ستظهر هنا</p><p className="mt-2 max-w-sm text-xs leading-6">اختر صورة واضحة لوجبة واحدة. يفضّل أن تكون الأطعمة ظاهرة وغير متداخلة.</p></div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  ['السعرات', totals.calories_kcal, 'kcal'], ['البروتين', totals.protein_g, 'g'],
                  ['الكربوهيدرات', totals.carbohydrates_g, 'g'], ['الدهون', totals.fat_g, 'g'],
                ].map(([label, value, unit]) => <div key={String(label)} className="rounded-xl border border-slate-800 bg-slate-950/70 p-3"><div className="text-xs text-slate-400">{label}</div><div className="mt-1 text-xl font-extrabold tabular-nums text-white">{Math.round(Number(value))}<span className="mr-1 text-xs font-medium text-slate-500">{unit}</span></div></div>)}
              </div>
              <div className="space-y-3">
                {items.map((item, index) => (
                  <div key={index} className="rounded-xl border border-slate-800 bg-slate-950/50 p-3">
                    <div className="grid gap-2 sm:grid-cols-2">
                      <label className="text-xs text-slate-400">اسم الطعام<input value={item.name} onChange={e => updateItem(index, {name:e.target.value})} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-sky-500"/></label>
                      <label className="text-xs text-slate-400">الكمية (جرام)<input type="number" min="0" value={item.portion_grams} onChange={e => { const next = Math.max(0, Number(e.target.value)); const ratio = item.portion_grams > 0 ? next / item.portion_grams : 1; updateItem(index, {portion_grams:next, calories_kcal:item.calories_kcal * ratio, protein_g:item.protein_g * ratio, carbohydrates_g:item.carbohydrates_g * ratio, fat_g:item.fat_g * ratio}); }} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-sky-500"/></label>
                    </div>
                    <div className="mt-2 grid grid-cols-4 gap-2 text-center text-xs">
                      {[['kcal',item.calories_kcal,'calories_kcal'],['P',item.protein_g,'protein_g'],['C',item.carbohydrates_g,'carbohydrates_g'],['F',item.fat_g,'fat_g']].map(([label,value,key]) => <label key={String(key)} className="text-slate-500">{label}<input type="number" min="0" value={Number(value)} onChange={e => updateItem(index, {[String(key)]:Math.max(0,Number(e.target.value))} as Partial<NutritionFoodItem>)} className="mt-1 w-full rounded-md border border-slate-800 bg-slate-900 px-1 py-1.5 text-center text-sm text-white"/></label>)}
                    </div>
                    <p className="mt-2 text-xs text-slate-500">ثقة التعرّف: {Math.round(item.confidence * 100)}% {item.notes ? ' · ' + item.notes : ''}</p>
                    <button type="button" onClick={() => setItems(current => current.filter((_, i) => i !== index))} className="mt-2 text-xs text-rose-300">حذف العنصر</button>
                  </div>
                ))}
              </div>
              {result.uncertainty_notes.length > 0 && <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-xs leading-6 text-amber-100"><strong>ملاحظات الدقة:</strong><ul className="mr-4 list-disc">{result.uncertainty_notes.map((note,i)=><li key={i}>{note}</li>)}</ul></div>}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
                <p className="text-xs text-slate-500">المراجعة والتأكيد مطلوبان قبل الحفظ.</p>
                <button type="button" disabled={items.length === 0 || saved} onClick={confirmAndSave} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-500 disabled:opacity-50">{saved ? <CheckCircle2 className="h-4 w-4"/> : <Save className="h-4 w-4" />}{saved ? 'تم التأكيد والحفظ' : 'تأكيد وحفظ محلياً'}</button>
              </div>
            </div>
          )}
        </div>
      </div>
      <p className="text-xs leading-6 text-slate-500">تنبيه: نتائج الصورة تقديرية وليست قياساً غذائياً دقيقاً. النموذج لا يستطيع تأكيد المكونات المخفية أو الزيوت أو مسببات الحساسية. الحفظ الحالي محلي في هذا المتصفح ولا يُزامَن مع حساب أو قاعدة بيانات.</p>
    </section>
  );
}
