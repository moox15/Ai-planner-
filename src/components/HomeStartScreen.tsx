import { ArrowLeft, BookmarkCheck, ShieldCheck, Sparkles, SlidersHorizontal, HardDrive } from 'lucide-react';

interface HomeStartScreenProps {
  savedCount: number;
  hasDraft: boolean;
  onStartNew: () => void;
  onResumeDraft: () => void;
  onOpenSaved: () => void;
}

export function HomeStartScreen({
  savedCount,
  hasDraft,
  onStartNew,
  onResumeDraft,
  onOpenSaved,
}: HomeStartScreenProps) {
  return (
    <div className="mx-auto max-w-6xl space-y-12 py-6">
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-xl border border-slate-800/90 bg-[#0B1324] p-8 lg:col-span-7">
          <div className="space-y-5">
            <p className="text-xs font-medium text-sky-400">
              FAIT · مُولّد خطط التمرين بالذكاء الاصطناعي
            </p>
            <h1 className="text-3xl font-bold leading-tight text-white sm:text-4xl">
              خطة تمرين مخصصة بالكامل لبياناتك، أهدافك، معداتك، وسلامتك الجسدية
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-slate-300">
              أجب عن استبيان واضح من 7 خطوات ليقوم Google Gemini بتحليل ملفك وبناء جدول تمرين أسبوعي مخصص
              يحترم الإصابات والمعدات المتوفرة والتمارين التي تفضلها أو تستبعدها، مع إمكانية الحفظ المباشر
              على جهازك.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3 pt-4">
            <button
              type="button"
              onClick={onStartNew}
              className="inline-flex min-h-11 items-center gap-2.5 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 whitespace-nowrap shrink-0"
            >
              <span>ابدأ استبيان الخطة الجديدة</span>
              <ArrowLeft className="h-4 w-4" />
            </button>

            {hasDraft && (
              <button
                type="button"
                onClick={onResumeDraft}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-sky-500/40 bg-sky-500/10 px-5 py-3 text-sm font-medium text-sky-300 transition-colors hover:bg-sky-500/20 whitespace-nowrap shrink-0"
              >
                <span>متابعة المسودة الحالية</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenSaved}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/70 px-5 py-3 text-sm font-medium text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <BookmarkCheck className="h-4 w-4 text-sky-400" />
              <span>الخطط المحفوظة ({savedCount})</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-slate-800/90 bg-[#0B1324]/80 p-8 lg:col-span-5">
          <div className="space-y-6">
            <h2 className="text-lg font-bold text-white">كيف يعمل مُولّد FAIT؟</h2>

            <div className="space-y-5 divide-y divide-slate-800/80">
              <div className="flex items-start gap-3.5 pt-0">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600/15 text-sky-400">
                  <SlidersHorizontal className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">1. جمع معطياتك بدقة</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    المستوى، الأهداف، عدد الأيام، المعدات، التمارين المرغوبة والمستبعدة، وأي إصابات أو قيود حركية.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 pt-5">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600/15 text-sky-400">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">2. تحليل وبناء فعلي عبر Gemini</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    تُرسل بياناتك مباشرة إلى Google Gemini لتصميم جدول أسبوعي مخصص بدون أي قوالب جاهزة أو توليد محلي.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 pt-5">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600/15 text-sky-400">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">3. فحص السلامة وتوافق المعدات</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    التحقق الصارم من خلو الخطة من التمارين المستبعدة أو المعدات غير المتوفرة، وإيقاف التوليد عند وجود آلام خطيرة.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 pt-5">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600/15 text-sky-400">
                  <HardDrive className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">4. حفظ دائم في متصفحك</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    احفظ خططك داخل قاعدة بيانات IndexedDB في جهازك لعرضها أو إعادة تسميتها أو حذفها في أي وقت.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
