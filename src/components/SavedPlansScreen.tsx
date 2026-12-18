import { useState } from 'react';
import { Bookmark, Calendar, Check, Edit2, Eye, Plus, Trash2, X } from 'lucide-react';
import type { SavedWorkoutPlanRecord } from '../../shared/types.ts';

interface SavedPlansScreenProps {
  plans: SavedWorkoutPlanRecord[];
  isLoading: boolean;
  error: string | null;
  onOpenPlan: (record: SavedWorkoutPlanRecord) => void;
  onRenamePlan: (id: string, newTitle: string) => Promise<void>;
  onDeletePlan: (id: string) => Promise<void>;
  onStartNew: () => void;
}

function formatArabicDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function SavedPlansScreen({
  plans,
  isLoading,
  error,
  onOpenPlan,
  onRenamePlan,
  onDeletePlan,
  onStartNew,
}: SavedPlansScreenProps) {
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);

  const startRename = (record: SavedWorkoutPlanRecord) => {
    setConfirmDeleteId(null);
    setRenamingId(record.id);
    setRenameValue(record.custom_title);
  };

  const commitRename = async (id: string) => {
    if (!renameValue.trim()) return;
    setActionBusyId(id);
    try {
      await onRenamePlan(id, renameValue.trim());
      setRenamingId(null);
    } finally {
      setActionBusyId(null);
    }
  };

  const commitDelete = async (id: string) => {
    setActionBusyId(id);
    try {
      await onDeletePlan(id);
      setConfirmDeleteId(null);
    } finally {
      setActionBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 py-2">
      <section className="rounded-xl border border-slate-800 bg-[#0B1324] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <p className="text-xs font-medium text-sky-400">IndexedDB · التخزين المحلي الدائم</p>
            <h1 className="mt-1 text-2xl font-bold text-white">خطط التمرين المحفوظة</h1>
            <p className="mt-1 text-sm text-slate-400">
              جميع الخطط التي قمت بحفظها تبقى متوفرة على جهازك لعرضها أو تعديل اسمها أو حذفها.
            </p>
          </div>

          <button
            type="button"
            onClick={onStartNew}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>إنشاء خطة جديدة</span>
          </button>
        </div>

        {error && (
          <div className="mt-5 rounded-lg border border-rose-500/40 bg-rose-950/40 px-4 py-3 text-xs text-rose-200">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="py-12 text-center text-sm text-slate-400">جاري تحميل الخطط المحفوظة...</div>
        ) : plans.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-slate-700 bg-[#060B16]/50 p-10 text-center">
            <Bookmark className="mx-auto h-9 w-9 text-slate-500" />
            <h2 className="mt-3 text-base font-semibold text-white">لا توجد خطط محفوظة بعد</h2>
            <p className="mt-1.5 text-xs text-slate-400">
              ابدأ استبيان الخطة الجديدة، وبعد أن يقوم Gemini بإنشاء خطتك اضغط على زر «حفظ الخطة في جهازي».
            </p>
            <button
              type="button"
              onClick={onStartNew}
              className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
            >
              <span>بدء استبيان جديد</span>
            </button>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {plans.map((record) => {
              const isRenaming = renamingId === record.id;
              const isConfirmingDelete = confirmDeleteId === record.id;
              const isBusy = actionBusyId === record.id;

              return (
                <article
                  key={record.id}
                  className="rounded-xl border border-slate-800 bg-[#060B16]/75 p-5 transition-colors hover:border-slate-700"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1 space-y-2">
                      {isRenaming ? (
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            value={renameValue}
                            onChange={(e) => setRenameValue(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                void commitRename(record.id);
                              }
                            }}
                            className="min-w-[220px] flex-1 rounded-lg border border-sky-500 bg-[#0B1324] px-3 py-1.5 text-sm text-white focus:outline-none"
                          />
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void commitRename(record.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-500"
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span>حفظ</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setRenamingId(null)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
                          >
                            <X className="h-3.5 w-3.5" />
                            <span>إلغاء</span>
                          </button>
                        </div>
                      ) : (
                        <h2 className="text-base font-bold text-white sm:text-lg">
                          {record.custom_title}
                        </h2>
                      )}

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-sky-400" />
                          <span>{formatArabicDate(record.created_at)}</span>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-sky-300">{record.plan.primary_goal}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {record.plan.training_days_per_week} أيام/أسبوع
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{record.plan.training_split}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenPlan(record)}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 whitespace-nowrap shrink-0"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>عرض الخطة</span>
                      </button>

                      {!isRenaming && (
                        <button
                          type="button"
                          onClick={() => startRename(record)}
                          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B1324] px-3 py-2 text-xs font-medium text-slate-200 hover:border-slate-500 whitespace-nowrap shrink-0"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                          <span>إعادة تسمية</span>
                        </button>
                      )}

                      {!isConfirmingDelete ? (
                        <button
                          type="button"
                          onClick={() => {
                            setRenamingId(null);
                            setConfirmDeleteId(record.id);
                          }}
                          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-950/30 px-3 py-2 text-xs font-medium text-rose-300 hover:bg-rose-950/60 whitespace-nowrap shrink-0"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>حذف</span>
                        </button>
                      ) : (
                        <div className="flex items-center gap-1.5 rounded-lg border border-rose-500/50 bg-rose-950/60 px-2.5 py-1">
                          <span className="text-[11px] text-rose-200">تأكيد الحذف؟</span>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void commitDelete(record.id)}
                            className="rounded bg-rose-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-rose-500"
                          >
                            نعم، احذف
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded px-2 py-1 text-[11px] text-slate-300 hover:text-white"
                          >
                            تراجع
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
