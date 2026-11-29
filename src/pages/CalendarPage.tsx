import React, {useMemo, useState} from 'react';
import {Check, ChevronLeft, ChevronRight, Clock, Plus} from 'lucide-react';
import {useStudyFlow} from '../context/StudyFlowContext';
import {
  addDays,
  DAY_NAMES_ID,
  DAY_SHORT_ID,
  formatLongDate,
  getMonthCalendarCells,
  getWeekDays,
  MONTH_NAMES_ID,
  toISODate,
} from '../lib/dateUtils';

export const CalendarPage: React.FC = () => {
  const {tasks, schedules, subjects, settings, toggleTaskStatus, openQuickTaskModal} =
    useStudyFlow();

  const [viewMode, setViewMode] = useState<'month' | 'week'>('month');
  const [anchorDate, setAnchorDate] = useState<Date>(() => new Date());
  const [selectedISO, setSelectedISO] = useState<string>(() => toISODate(new Date()));

  const todayISO = toISODate(new Date());

  const dayHeaders = useMemo(() => {
    const arr = [...DAY_SHORT_ID];
    if (settings.weekStartsOnMonday) {
      const sun = arr.shift()!;
      arr.push(sun);
    }
    return arr;
  }, [settings.weekStartsOnMonday]);

  const monthCells = useMemo(
    () =>
      getMonthCalendarCells(
        anchorDate.getFullYear(),
        anchorDate.getMonth(),
        settings.weekStartsOnMonday,
      ),
    [anchorDate, settings.weekStartsOnMonday],
  );

  const weekDates = useMemo(
    () => getWeekDays(anchorDate, settings.weekStartsOnMonday),
    [anchorDate, settings.weekStartsOnMonday],
  );

  const handleNavigate = (direction: -1 | 1) => {
    if (viewMode === 'month') {
      setAnchorDate(
        (prev) => new Date(prev.getFullYear(), prev.getMonth() + direction, 1),
      );
    } else {
      setAnchorDate((prev) => addDays(prev, direction * 7));
    }
  };

  const handleToday = () => {
    const now = new Date();
    setAnchorDate(now);
    setSelectedISO(toISODate(now));
  };

  const getSubject = (id: string | null) => subjects.find((s) => s.id === id);

  const selectedDateObj = useMemo(() => {
    const [y, m, d] = selectedISO.split('-').map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
  }, [selectedISO]);

  const selectedTasks = tasks.filter((t) => t.dueDate === selectedISO);
  const selectedSchedules = schedules
    .filter((s) => s.dayOfWeek === selectedDateObj.getDay())
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const headerTitle =
    viewMode === 'month'
      ? `${MONTH_NAMES_ID[anchorDate.getMonth()]} ${anchorDate.getFullYear()}`
      : `Minggu ${weekDates[0].getDate()} ${MONTH_NAMES_ID[weekDates[0].getMonth()].slice(0, 3)} – ${weekDates[6].getDate()} ${MONTH_NAMES_ID[weekDates[6].getMonth()].slice(0, 3)} ${weekDates[6].getFullYear()}`;

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleNavigate(-1)}
            aria-label="Periode sebelumnya"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#12151C] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleToday}
            className="min-h-[36px] rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#12151C] dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            Hari Ini
          </button>
          <button
            type="button"
            onClick={() => handleNavigate(1)}
            aria-label="Periode berikutnya"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#12151C] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <h2 className="ml-2 text-sm font-bold tracking-tight text-slate-900 sm:text-base dark:text-slate-100">
            {headerTitle}
          </h2>
        </div>

        {/* View Switcher */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800/80">
            <button
              type="button"
              onClick={() => setViewMode('month')}
              className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                viewMode === 'month'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-[#12151C] dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Bulanan
            </button>
            <button
              type="button"
              onClick={() => setViewMode('week')}
              className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                viewMode === 'week'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-[#12151C] dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Mingguan
            </button>
          </div>
        </div>
      </div>

      {/* Calendar + Detail Split */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Main Calendar Grid */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white lg:col-span-8 dark:border-slate-800 dark:bg-[#12151C]">
          {/* Day Headers */}
          <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-900/40">
            {dayHeaders.map((day) => (
              <div
                key={day}
                className="py-2.5 text-center text-xs font-medium text-slate-500 dark:text-slate-400"
              >
                {day}
              </div>
            ))}
          </div>

          {viewMode === 'month' ? (
            <div className="grid grid-cols-7 divide-x divide-y divide-slate-100 dark:divide-slate-800/80">
              {monthCells.map(({date, isCurrentMonth}) => {
                const iso = toISODate(date);
                const dow = date.getDay();
                const dayTasks = tasks.filter((t) => t.dueDate === iso);
                const daySchedules = schedules.filter((s) => s.dayOfWeek === dow);
                const isSelected = selectedISO === iso;
                const isToday = todayISO === iso;

                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => setSelectedISO(iso)}
                    className={`flex min-h-[78px] flex-col items-stretch p-1.5 text-left transition-colors sm:min-h-[96px] sm:p-2 ${
                      isSelected
                        ? 'bg-indigo-50/70 dark:bg-indigo-950/35'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/30'
                    } ${!isCurrentMonth ? 'opacity-45' : ''}`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex h-6 w-6 items-center justify-center rounded-md font-mono text-xs tabular-nums ${
                          isToday
                            ? 'bg-indigo-600 font-semibold text-white'
                            : isSelected
                              ? 'font-semibold text-indigo-700 dark:text-indigo-300'
                              : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {date.getDate()}
                      </span>
                      {(dayTasks.length > 0 || daySchedules.length > 0) && (
                        <span className="font-mono text-[10px] tabular-nums text-slate-400 sm:hidden">
                          {dayTasks.length + daySchedules.length}
                        </span>
                      )}
                    </div>

                    <div className="mt-1 hidden space-y-1 sm:block">
                      {dayTasks.slice(0, 2).map((t) => {
                        const sub = getSubject(t.subjectId);
                        return (
                          <div
                            key={t.id}
                            className={`truncate rounded px-1.5 py-0.5 text-[10px] font-medium ${
                              t.status === 'done'
                                ? 'bg-slate-100 text-slate-400 line-through dark:bg-slate-800 dark:text-slate-500'
                                : 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                            }`}
                          >
                            {sub ? `${sub.code}: ` : ''}
                            {t.title}
                          </div>
                        );
                      })}
                      {daySchedules.slice(0, 1).map((s) => {
                        const sub = getSubject(s.subjectId);
                        const label = sub?.name || s.customSubjectName || s.title || 'Pelajaran';
                        return (
                          <div
                            key={s.id}
                            className="truncate rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                          >
                            {s.startTime} {label}
                          </div>
                        );
                      })}
                      {dayTasks.length + daySchedules.length > 3 && (
                        <div className="px-1 text-[10px] text-slate-400">
                          +{dayTasks.length + daySchedules.length - 3} lainnya
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 divide-y divide-slate-100 sm:grid-cols-7 sm:divide-x sm:divide-y-0 dark:divide-slate-800/80">
              {weekDates.map((date) => {
                const iso = toISODate(date);
                const dow = date.getDay();
                const dayTasks = tasks.filter((t) => t.dueDate === iso);
                const daySchedules = schedules
                  .filter((s) => s.dayOfWeek === dow)
                  .sort((a, b) => a.startTime.localeCompare(b.startTime));
                const isSelected = selectedISO === iso;
                const isToday = todayISO === iso;

                return (
                  <div
                    key={iso}
                    onClick={() => setSelectedISO(iso)}
                    className={`min-h-[140px] cursor-pointer p-2.5 transition-colors sm:min-h-[340px] ${
                      isSelected
                        ? 'bg-indigo-50/50 dark:bg-indigo-950/25'
                        : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/20'
                    }`}
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-500 sm:hidden">
                        {DAY_NAMES_ID[dow]}
                      </span>
                      <span
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-md font-mono text-xs tabular-nums ${
                          isToday
                            ? 'bg-indigo-600 font-semibold text-white'
                            : 'font-semibold text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {date.getDate()}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      {daySchedules.map((s) => {
                        const sub = getSubject(s.subjectId);
                        const label = sub?.name || s.customSubjectName || s.title || 'Pelajaran';
                        return (
                          <div
                            key={s.id}
                            className="rounded-md border border-emerald-200/80 bg-emerald-50/70 p-1.5 text-[11px] text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200"
                          >
                            <div className="font-mono text-[10px] tabular-nums opacity-80">
                              {s.startTime}–{s.endTime}
                            </div>
                            <div className="truncate font-medium">{label}</div>
                          </div>
                        );
                      })}

                      {dayTasks.map((t) => (
                        <div
                          key={t.id}
                          className={`rounded-md border p-1.5 text-[11px] ${
                            t.status === 'done'
                              ? 'border-slate-200 bg-slate-50 text-slate-400 line-through dark:border-slate-800 dark:bg-slate-900 dark:text-slate-500'
                              : 'border-indigo-200/80 bg-indigo-50/70 text-indigo-900 dark:border-indigo-900/50 dark:bg-indigo-950/40 dark:text-indigo-200'
                          }`}
                        >
                          <div className="truncate font-medium">{t.title}</div>
                          {t.dueTime && (
                            <div className="font-mono text-[10px] tabular-nums opacity-80">
                              Deadline {t.dueTime}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Selected Date Agenda Panel */}
        <aside className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-4 dark:border-slate-800 dark:bg-[#12151C]">
          <div className="flex items-start justify-between gap-2 border-b border-slate-200 pb-3.5 dark:border-slate-800">
            <div>
              <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                Agenda Tanggal Terpilih
              </p>
              <h3 className="mt-0.5 text-sm font-bold text-slate-900 dark:text-slate-100">
                {formatLongDate(selectedISO)}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => openQuickTaskModal(selectedISO)}
              className="flex min-h-[36px] items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Tugas</span>
            </button>
          </div>

          <div className="mt-4 space-y-5">
            {/* Tasks for selected date */}
            <div>
              <h4 className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                Deadline Tugas ({selectedTasks.length})
              </h4>
              {selectedTasks.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Tidak ada deadline tugas pada tanggal ini.
                </p>
              ) : (
                <div className="space-y-2">
                  {selectedTasks.map((t) => {
                    const sub = getSubject(t.subjectId);
                    const done = t.status === 'done';
                    return (
                      <div
                        key={t.id}
                        className="flex items-start gap-2.5 rounded-lg border border-slate-200 p-2.5 dark:border-slate-800"
                      >
                        <button
                          type="button"
                          onClick={() => toggleTaskStatus(t.id)}
                          aria-label={`Ubah status ${t.title}`}
                          className={`mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border ${
                            done
                              ? 'border-emerald-600 bg-emerald-600 text-white'
                              : 'border-slate-300 text-transparent dark:border-slate-600'
                          }`}
                        >
                          <Check className="h-3 w-3" />
                        </button>
                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-xs font-medium ${
                              done
                                ? 'text-slate-400 line-through dark:text-slate-500'
                                : 'text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            {t.title}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                            {sub ? sub.name : t.customSubjectName || 'Umum'}
                            {t.dueTime ? ` · ${t.dueTime}` : ''}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Schedule for selected day of week */}
            <div>
              <h4 className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                Jadwal Pelajaran ({selectedSchedules.length})
              </h4>
              {selectedSchedules.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Tidak ada jadwal pelajaran di hari {DAY_NAMES_ID[selectedDateObj.getDay()]}.
                </p>
              ) : (
                <div className="space-y-2">
                  {selectedSchedules.map((s) => {
                    const sub = getSubject(s.subjectId);
                    const subjectName = sub?.name || s.customSubjectName || '';
                    const primaryTitle = subjectName || s.title || 'Mata Pelajaran';
                    const topic =
                      s.title.trim() && s.title.trim().toLowerCase() !== primaryTitle.toLowerCase()
                        ? s.title.trim()
                        : '';
                    const meta = [topic, s.location].filter(Boolean).join(' · ');

                    return (
                      <div
                        key={s.id}
                        className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-800"
                      >
                        <div className="flex items-center gap-1.5 font-mono text-[11px] tabular-nums text-emerald-700 dark:text-emerald-400">
                          <Clock className="h-3 w-3" />
                          <span>
                            {s.startTime} – {s.endTime}
                          </span>
                        </div>
                        <p className="mt-1 text-xs font-medium text-slate-900 dark:text-slate-100">
                          {primaryTitle}
                        </p>
                        {meta && (
                          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                            {meta}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
