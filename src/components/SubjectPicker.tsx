import React, {useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {Check, ChevronDown, PenLine, Plus, Search, X} from 'lucide-react';
import {useStudyFlow} from '../context/StudyFlowContext';

const QUICK_COLORS = [
  '#4F46E5',
  '#0D9488',
  '#D97706',
  '#E11D48',
  '#0284C7',
  '#7C3AED',
  '#059669',
];

interface SubjectPickerProps {
  subjectId: string | null;
  customSubjectName?: string;
  onChange: (next: {subjectId: string | null; customSubjectName?: string}) => void;
  emptyLabel?: string;
  label?: string;
  compact?: boolean;
  allowManual?: boolean;
}

export const SubjectPicker: React.FC<SubjectPickerProps> = ({
  subjectId,
  customSubjectName,
  onChange,
  emptyLabel = 'Umum / Tanpa Mapel',
  label = 'Pilih Mata Pelajaran',
  compact = false,
  allowManual = true,
}) => {
  const {subjects, addSubject} = useStudyFlow();

  const [open, setOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false,
  );
  const [query, setQuery] = useState('');
  const [selectedColor, setSelectedColor] = useState(
    QUICK_COLORS[subjects.length % QUICK_COLORS.length],
  );

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const [coords, setCoords] = useState<{top: number; left: number; width: number; openUp: boolean}>({
    top: 0,
    left: 0,
    width: 280,
    openUp: false,
  });

  const activeSubject = subjects.find((s) => s.id === subjectId) || null;

  const filteredSubjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return subjects;
    return subjects.filter((s) =>
      `${s.name} ${s.code} ${s.category}`.toLowerCase().includes(q),
    );
  }, [subjects, query]);

  const trimmedQuery = query.trim();
  const exactMatchExists = useMemo(
    () => subjects.some((s) => s.name.toLowerCase() === trimmedQuery.toLowerCase()),
    [subjects, trimmedQuery],
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const updatePosition = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < 320 && rect.top > spaceBelow;
    const menuWidth = Math.max(rect.width, 280);
    const left = Math.min(rect.left, window.innerWidth - menuWidth - 12);
    setCoords({
      top: openUp ? rect.top - 6 : rect.bottom + 6,
      left: Math.max(12, left),
      width: menuWidth,
      openUp,
    });
  };

  useLayoutEffect(() => {
    if (!open || isMobile) return;
    updatePosition();
    const onResize = () => updatePosition();
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onResize, true);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onResize, true);
    };
  }, [open, isMobile]);

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    setSelectedColor(QUICK_COLORS[subjects.length % QUICK_COLORS.length]);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current &&
        !triggerRef.current.contains(target) &&
        menuRef.current &&
        !menuRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open, subjects.length]);

  const handleSelectExisting = (id: string | null) => {
    onChange({subjectId: id, customSubjectName: undefined});
    setOpen(false);
  };

  const handleCreateAndSelect = () => {
    if (!trimmedQuery) return;
    const created = addSubject({
      name: trimmedQuery,
      code: trimmedQuery
        .split(/\s+/)
        .map((w) => w[0])
        .join('')
        .slice(0, 4)
        .toUpperCase(),
      category: 'Umum',
      color: selectedColor,
      instructor: '',
      targetHoursPerWeek: 3,
      description: '',
    });
    onChange({subjectId: created.id, customSubjectName: undefined});
    setOpen(false);
  };

  const handleUseManualOnly = () => {
    if (!trimmedQuery) return;
    onChange({subjectId: null, customSubjectName: trimmedQuery});
    setOpen(false);
  };

  const displayLabel = activeSubject
    ? activeSubject.name
    : customSubjectName
      ? customSubjectName
      : emptyLabel;

  const pickerBody = (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Search / Manual Input */}
      <div className="border-b border-slate-200 p-3 dark:border-slate-800">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            ref={searchInputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && allowManual && trimmedQuery && !exactMatchExists) {
                e.preventDefault();
                handleCreateAndSelect();
              }
            }}
            placeholder={
              allowManual
                ? 'Cari atau ketik mapel manual...'
                : 'Cari mata pelajaran...'
            }
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pr-9 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none sm:py-2 sm:text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:bg-slate-900"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                searchInputRef.current?.focus();
              }}
              aria-label="Bersihkan pencarian"
              className="absolute top-1/2 right-2.5 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Options List */}
      <div className="max-h-56 space-y-0.5 overflow-y-auto p-2 sm:max-h-60 sm:p-1.5">
        {/* Empty / General option */}
        <button
          type="button"
          onClick={() => handleSelectExisting(null)}
          className={`flex min-h-[44px] w-full items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors sm:min-h-[38px] sm:text-xs ${
            subjectId === null && !customSubjectName
              ? 'bg-indigo-50 font-medium text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
              : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
          }`}
        >
          <span>{emptyLabel}</span>
          {subjectId === null && !customSubjectName && (
            <Check className="h-4 w-4 shrink-0 text-indigo-600 sm:h-3.5 sm:w-3.5 dark:text-indigo-400" />
          )}
        </button>

        {/* Active custom manual name if set */}
        {customSubjectName && !activeSubject && (
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="flex min-h-[44px] w-full items-center justify-between gap-2.5 rounded-lg bg-indigo-50 px-3 py-2 text-left text-sm font-medium text-indigo-700 sm:min-h-[38px] sm:text-xs dark:bg-indigo-950/60 dark:text-indigo-300"
          >
            <span className="flex min-w-0 items-center gap-2">
              <PenLine className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{customSubjectName}</span>
              <span className="text-[11px] opacity-75">· Manual</span>
            </span>
            <Check className="h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5" />
          </button>
        )}

        {/* Existing Subjects */}
        {filteredSubjects.map((sub) => {
          const isSelected = sub.id === subjectId;
          return (
            <button
              key={sub.id}
              type="button"
              onClick={() => handleSelectExisting(sub.id)}
              className={`flex min-h-[44px] w-full items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors sm:min-h-[38px] sm:text-xs ${
                isSelected
                  ? 'bg-indigo-50 font-medium text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                  : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-xs"
                  style={{backgroundColor: sub.color}}
                />
                <span className="truncate">{sub.name}</span>
                {sub.code && (
                  <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500">
                    {sub.code}
                  </span>
                )}
              </span>
              {isSelected && (
                <Check className="h-4 w-4 shrink-0 text-indigo-600 sm:h-3.5 sm:w-3.5 dark:text-indigo-400" />
              )}
            </button>
          );
        })}

        {filteredSubjects.length === 0 && !trimmedQuery && (
          <p className="px-3 py-4 text-center text-xs text-slate-500 dark:text-slate-400">
            Belum ada mata pelajaran. Ketik di atas untuk menulis manual.
          </p>
        )}
      </div>

      {/* Manual / Custom Creation Footer */}
      {allowManual && (
        <div className="border-t border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/50">
          {trimmedQuery && !exactMatchExists ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Warna mapel baru:
                </span>
                <div className="flex items-center gap-1.5">
                  {QUICK_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setSelectedColor(c)}
                      aria-label={`Pilih warna ${c}`}
                      className={`h-5 w-5 rounded-sm sm:h-4 sm:w-4 ${
                        selectedColor === c
                          ? 'ring-2 ring-slate-900 ring-offset-1 dark:ring-white dark:ring-offset-slate-900'
                          : ''
                      }`}
                      style={{backgroundColor: c}}
                    />
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={handleCreateAndSelect}
                className="flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-700 sm:min-h-[38px]"
              >
                <Plus className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Simpan & pilih "{trimmedQuery}"</span>
              </button>

              <button
                type="button"
                onClick={handleUseManualOnly}
                className="flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 sm:min-h-[36px] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <PenLine className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Tulis manual di sini saja</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => searchInputRef.current?.focus()}
              className="flex min-h-[36px] w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs font-medium text-indigo-600 hover:bg-indigo-50/70 dark:text-indigo-400 dark:hover:bg-indigo-950/40"
            >
              <PenLine className="h-3.5 w-3.5 shrink-0" />
              <span>Ketik di kolom cari untuk tambah atau tulis manual</span>
            </button>
          )}
        </div>
      )}
    </div>
  );

  const renderOverlay = () => {
    if (!open) return null;

    if (isMobile) {
      return createPortal(
        <div
          className="fixed inset-0 z-70 flex items-end justify-center bg-slate-950/60 backdrop-blur-xs"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            ref={menuRef}
            className="pb-safe flex w-full max-h-[85vh] flex-col overflow-hidden rounded-t-2xl border-t border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#12151C]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-slate-300 dark:bg-slate-700" />
            <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {label}
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup pilihan mata pelajaran"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {pickerBody}
          </div>
        </div>,
        document.body,
      );
    }

    return createPortal(
      <div
        ref={menuRef}
        style={{
          position: 'fixed',
          top: coords.openUp ? undefined : coords.top,
          bottom: coords.openUp ? window.innerHeight - coords.top : undefined,
          left: coords.left,
          width: coords.width,
        }}
        className="z-70 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-[#161A23]"
      >
        {pickerBody}
      </div>,
      document.body,
    );
  };

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={label}
        aria-expanded={open}
        className={`flex w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white text-left text-slate-900 transition-colors hover:border-slate-300 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-600 ${
          compact ? 'min-h-[36px] px-2.5 py-1.5 text-xs' : 'min-h-[42px] px-3 py-2 text-sm'
        }`}
      >
        <span className="flex min-w-0 items-center gap-2">
          {activeSubject ? (
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-xs"
              style={{backgroundColor: activeSubject.color}}
            />
          ) : customSubjectName ? (
            <PenLine className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
          ) : null}
          <span className="truncate">{displayLabel}</span>
          {customSubjectName && !activeSubject && (
            <span className="text-[10px] text-slate-400 shrink-0">· Manual</span>
          )}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {renderOverlay()}
    </div>
  );
};
