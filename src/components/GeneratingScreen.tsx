import { AlertTriangle, ArrowRight, Loader2, RefreshCw } from 'lucide-react';

export interface GenerationErrorState {
  message: string;
  code: string;
  details: string[];
}

interface GeneratingScreenProps {
  isLoading: boolean;
  error: GenerationErrorState | null;
  onRetry: () => void;
  onEditAnswers: () => void;
}

export function GeneratingScreen({
  isLoading,
  error,
  onRetry,
  onEditAnswers,
}: GeneratingScreenProps) {
  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl py-10">
        <section className="rounded-xl border border-slate-800 bg-[#0B1324] p-8 text-center sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl border border-sky-500/30 bg-blue-600/15 text-sky-400">
            <Loader2 className="h-7 w-7 animate-spin" />
          </div>

          <h1 className="mt-5 text-2xl font-bold text-white">
            جاري إرسال بياناتك وبناء خطتك عبر Google Gemini
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            يقوم خادم التطبيق الآن بإرسال إجاباتك إلى نموذج Google Gemini لتحليل أهدافك ومعداتك
            وقيودك الصحية، ثم التحقق من مطابقة الخطة لقواعد السلامة قبل عرضها لك.
          </p>
          <p className="mt-4 text-xs text-slate-400">
            لا يتم استخدام أي قوالب جاهزة أو توليد محلي — ننتظر الاستجابة الفعلية من Gemini.
          </p>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl py-8">
      <section className="rounded-xl border border-rose-500/40 bg-[#0B1324] p-8 sm:p-10">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-rose-500/40 bg-rose-500/15 text-rose-400">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div className="min-w-0 flex-1 space-y-2">
            <p className="text-xs font-medium text-rose-300">
              تعذر إتمام التوليد عبر Google Gemini · {error?.code ?? 'ERROR'}
            </p>
            <h1 className="text-xl font-bold text-white">لم يتم إنشاء الخطة</h1>
            <p className="text-sm leading-relaxed text-slate-200">
              {error?.message ?? 'حدث خطأ أثناء الاتصال بنموذج Google Gemini.'}
            </p>
          </div>
        </div>

        {error && error.details.length > 0 && (
          <div className="mt-5 rounded-lg border border-rose-500/30 bg-[#060B16] p-4">
            <h2 className="text-xs font-semibold text-rose-300">تفاصيل التحقق أو الخطأ:</h2>
            <ul className="mt-2 list-disc space-y-1 pr-5 text-xs leading-relaxed text-slate-300">
              {error.details.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-5 rounded-lg border border-slate-800 bg-[#060B16]/70 px-4 py-3 text-xs text-slate-300">
          جميع إجاباتك محفوظة كما أدخلتها ولم تُفقد. يمكنك إعادة المحاولة يدوياً أو العودة لتعديل إجاباتك.
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0"
          >
            <RefreshCw className="h-4 w-4" />
            <span>إعادة المحاولة</span>
          </button>

          <button
            type="button"
            onClick={onEditAnswers}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-700 bg-[#060B16] px-5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-slate-500 whitespace-nowrap shrink-0"
          >
            <ArrowRight className="h-4 w-4" />
            <span>تعديل الإجابات</span>
          </button>
        </div>
      </section>
    </div>
  );
}
