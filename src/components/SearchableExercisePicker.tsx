import { useMemo, useState } from 'react';
import { Check, Plus, Search, X } from 'lucide-react';
import type { SelectedExerciseItem } from '../../shared/types.ts';
import type { ExerciseSearchOption } from '../api/geminiWorkoutApi.ts';
import { MUSCLE_GROUP_OPTIONS } from '../data/questionnaireOptions.ts';

interface SearchableExercisePickerProps {
  title: string;
  subtitle: string;
  variant: 'wanted' | 'disliked';
  catalogExercises: ExerciseSearchOption[];
  selected: SelectedExerciseItem[];
  conflictingItems: SelectedExerciseItem[];
  onChange: (items: SelectedExerciseItem[]) => void;
}

export function SearchableExercisePicker({
  title,
  subtitle,
  variant,
  catalogExercises,
  selected,
  conflictingItems,
  onChange,
}: SearchableExercisePickerProps) {
  const [query, setQuery] = useState('');
  const [customName, setCustomName] = useState('');

  const muscleLabelMap = useMemo(
    () => new Map(MUSCLE_GROUP_OPTIONS.map((m) => [m.key, m.label_ar])),
    []
  );

  const selectedIds = useMemo(
    () => new Set(selected.map((s) => s.id ?? `${s.name_en}::${s.name_ar}`.toLowerCase())),
    [selected]
  );

  const conflictIds = useMemo(
    () => new Set(conflictingItems.map((s) => s.id ?? `${s.name_en}::${s.name_ar}`.toLowerCase())),
    [conflictingItems]
  );

  const filteredCatalog = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? catalogExercises.filter((ex) => {
          const muscleAr = muscleLabelMap.get(ex.primary_muscle) ?? '';
          const hay = `${ex.name_ar} ${ex.name_en} ${ex.primary_muscle} ${muscleAr} ${ex.equipment}`.toLowerCase();
          return hay.includes(q);
        })
      : catalogExercises;
    return list.slice(0, 12);
  }, [catalogExercises, muscleLabelMap, query]);

  const toggleCatalogItem = (option: ExerciseSearchOption) => {
    const key = option.id;
    if (selectedIds.has(key)) {
      onChange(selected.filter((item) => item.id !== option.id));
      return;
    }
    if (conflictIds.has(key)) {
      return;
    }
    onChange([
      ...selected,
      {
        id: option.id,
        name_ar: option.name_ar,
        name_en: option.name_en,
        primary_muscle: option.primary_muscle,
        is_custom: false,
      },
    ]);
  };

  const handleAddCustom = () => {
    const trimmed = customName.trim();
    if (!trimmed) return;
    const key = `${trimmed}::${trimmed}`.toLowerCase();
    if (selectedIds.has(key) || conflictIds.has(key)) return;
    onChange([
      ...selected,
      {
        name_ar: trimmed,
        name_en: trimmed,
        is_custom: true,
      },
    ]);
    setCustomName('');
  };

  const removeItem = (idx: number) => {
    onChange(selected.filter((_, i) => i !== idx));
  };

  const accentBorder =
    variant === 'wanted' ? 'border-sky-500/40 bg-sky-500/10 text-sky-200' : 'border-rose-500/40 bg-rose-500/10 text-rose-200';
  const activeOptionStyle =
    variant === 'wanted'
      ? 'border-sky-500 bg-sky-500/15 text-white'
      : 'border-rose-500 bg-rose-500/15 text-white';

  return (
    <div className="space-y-4 rounded-xl border border-slate-800 bg-[#0B1324] p-5">
      <div>
        <h3 className="text-base font-bold text-white">{title}</h3>
        <p className="mt-1 text-xs text-slate-400">{subtitle}</p>
      </div>

      {/* Selected exercises list */}
      {selected.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-slate-400">المختارة حالياً ({selected.length}):</p>
          <div className="flex flex-wrap gap-2">
            {selected.map((item, idx) => (
              <div
                key={`${item.id ?? item.name_en}-${idx}`}
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs ${accentBorder}`}
              >
                <span className="font-medium">
                  {item.name_ar === item.name_en
                    ? item.name_ar
                    : `${item.name_ar} · ${item.name_en}`}
                </span>
                <button
                  type="button"
                  onClick={() => removeItem(idx)}
                  aria-label={`إزالة ${item.name_ar}`}
                  className="rounded p-0.5 text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search input */}
      <div className="relative">
        <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث بالعربية أو الإنجليزية أو اسم العضلة (مثال: Squat، صدر، دمبل)..."
          className="w-full rounded-lg border border-slate-700 bg-[#060B16] py-2.5 pe-3 ps-10 text-sm text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
        />
      </div>

      {/* Search results grid */}
      <div className="grid max-h-60 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
        {filteredCatalog.map((option) => {
          const isSelected = selectedIds.has(option.id);
          const isConflicting = conflictIds.has(option.id);
          const muscleAr = muscleLabelMap.get(option.primary_muscle) ?? option.primary_muscle;

          return (
            <button
              key={option.id}
              type="button"
              disabled={isConflicting}
              onClick={() => toggleCatalogItem(option)}
              className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-start transition-colors ${
                isConflicting
                  ? 'cursor-not-allowed border-slate-800/60 bg-slate-900/30 opacity-45'
                  : isSelected
                    ? activeOptionStyle
                    : 'border-slate-800 bg-[#060B16]/70 text-slate-200 hover:border-slate-600'
              }`}
            >
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-white">{option.name_ar}</div>
                <div className="truncate text-[11px] text-slate-400">
                  {option.name_en} · {muscleAr}
                </div>
              </div>
              <span className="shrink-0">
                {isSelected ? (
                  <Check className="h-4 w-4 text-sky-400" />
                ) : isConflicting ? (
                  <span className="text-[11px] text-slate-500">في القائمة الأخرى</span>
                ) : (
                  <Plus className="h-4 w-4 text-slate-500" />
                )}
              </span>
            </button>
          );
        })}
        {filteredCatalog.length === 0 && (
          <p className="col-span-full py-3 text-center text-xs text-slate-400">
            لا توجد نتائج مطابقة في القائمة الاسترشادية. يمكنك إضافة أي تمرين مخصص أدناه.
          </p>
        )}
      </div>

      {/* Add custom exercise */}
      <div className="flex items-center gap-2 border-t border-slate-800/80 pt-3">
        <input
          type="text"
          value={customName}
          onChange={(e) => setCustomName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAddCustom();
            }
          }}
          placeholder="أو اكتب اسم تمرين غير موجود في القائمة..."
          className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
        />
        <button
          type="button"
          onClick={handleAddCustom}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-700 whitespace-nowrap shrink-0"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>إضافة</span>
        </button>
      </div>
    </div>
  );
}
