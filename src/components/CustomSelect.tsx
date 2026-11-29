import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {Check, ChevronDown, X} from 'lucide-react';

export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
  subtitle?: string;
  colorDot?: string;
}

interface CustomSelectProps<T extends string = string> {
  value: T;
  onChange: (value: T) => void;
  options: SelectOption<T>[];
  placeholder?: string;
  label?: string;
  ariaLabel?: string;
  compact?: boolean;
  className?: string;
}

export function CustomSelect<T extends string = string>({
  value,
  onChange,
  options,
  placeholder = 'Pilih opsi',
  label,
  ariaLabel,
  compact = false,
  className = '',
}: CustomSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false,
  );
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState<{top: number; left: number; width: number; openUp: boolean}>({
    top: 0,
    left: 0,
    width: 220,
    openUp: false,
  });

  const selected = options.find((o) => o.value === value);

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
    const openUp = spaceBelow < 240 && rect.top > spaceBelow;
    const menuWidth = Math.max(rect.width, 180);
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
    if (!open) return;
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
  }, [open]);

  const handleSelect = (val: T) => {
    onChange(val);
    setOpen(false);
  };

  const renderMenu = () => {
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
            className="pb-safe w-full max-h-[75vh] overflow-hidden rounded-t-2xl border-t border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#12151C]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-slate-300 dark:bg-slate-700" />
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {label || ariaLabel || placeholder}
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup pilihan"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[58vh] divide-y divide-slate-100 overflow-y-auto p-2 dark:divide-slate-800/70">
              {options.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleSelect(opt.value)}
                    className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors ${
                      isSelected
                        ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                        : 'text-slate-800 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {opt.colorDot && (
                        <span
                          className="h-3 w-3 shrink-0 rounded-sm"
                          style={{backgroundColor: opt.colorDot}}
                        />
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{opt.label}</p>
                        {opt.subtitle && (
                          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                            {opt.subtitle}
                          </p>
                        )}
                      </div>
                    </div>

                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {isSelected && <Check className="h-3 w-3" />}
                    </span>
                  </button>
                );
              })}
            </div>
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
        className="z-70 max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-[#161A23]"
        role="listbox"
      >
        {options.map((opt) => {
          const isSelected = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              role="option"
              aria-selected={isSelected}
              onClick={() => handleSelect(opt.value)}
              className={`flex w-full items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                isSelected
                  ? 'bg-indigo-50 font-medium text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                  : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              <span className="flex min-w-0 items-center gap-2">
                {opt.colorDot && (
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-xs"
                    style={{backgroundColor: opt.colorDot}}
                  />
                )}
                <span className="truncate">{opt.label}</span>
              </span>
              {isSelected && (
                <Check className="h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
              )}
            </button>
          );
        })}
      </div>,
      document.body,
    );
  };

  return (
    <div className={`relative ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={ariaLabel || label || placeholder}
        aria-expanded={open}
        className={`flex w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white text-left text-slate-900 transition-colors hover:border-slate-300 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-600 ${
          compact ? 'min-h-[36px] px-2.5 py-1.5 text-xs' : 'min-h-[42px] px-3 py-2 text-sm'
        }`}
      >
        <span className="flex min-w-0 items-center gap-2">
          {selected?.colorDot && (
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-xs"
              style={{backgroundColor: selected.colorDot}}
            />
          )}
          <span className={`truncate ${!selected ? 'text-slate-400' : ''}`}>
            {selected ? selected.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>
      {renderMenu()}
    </div>
  );
}
