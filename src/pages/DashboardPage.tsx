import React, {useEffect, useState} from 'react';
import {ArrowRight, Check, CheckSquare, Clock, FileText, Pin, Plus} from 'lucide-react';
import {useStudyFlow} from '../context/StudyFlowContext';
import {
  DAY_NAMES_ID,
  formatLongDate,
  formatShortDate,
  isOverdueISO,
  isScheduleOngoing,
  isTodayISO,
  toISODate,
} from '../lib/dateUtils';

export const DashboardPage: React.FC = () => {
  const {
    tasks,
    subjects,
    schedules,
    notes,
    toggleTaskStatus,
    setActivePage,
    openQuickTaskModal,
  } = useStudyFlow();

  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const today = now;
  const todayISO = toISODate(today);
  const todayDow = today.getDay();

  const pendingTasks = tasks.filter((t) => t.status !== 'done');
  const upcomingTasks = [...pendingTasks]
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 6);

  const todaySchedules = schedules
    .filter((s) => s.dayOfWeek === todayDow)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const recentNotes = [...notes]
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.updatedAt.localeCompare(a.updatedAt);
    })
    .slice(0, 3);

  const getSubject = (id: string | null) => subjects.find((s) => s.id === id);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {formatLongDate(todayISO)}
          </p>
          <h2 className="mt-0.5 text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Ringkasan Hari Ini
          </h2>
        </div>

        <button
          type="button"
          onClick={() => openQuickTaskModal(todayISO)}
          className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-700 whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Tambah Tugas</span>
        </button>
      </div>

      {/* 3 Simple Summary Cards */}
      <div className="grid grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => setActivePage('tasks')}
          className="rounded-xl border border-slate-200 bg-white p-3.5 text-left transition-colors hover:border-slate-300 sm:p-4 dark:border-slate-800 dark:bg-[#12151C] dark:hover:border-slate-700"
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Tugas Aktif
            </span>
            <CheckSquare className="hidden h-4 w-4 sm:block" />
          </div>
          <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {pendingTasks.length}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActivePage('schedule')}
          className="rounded-xl border border-slate-200 bg-white p-3.5 text-left transition-colors hover:border-slate-300 sm:p-4 dark:border-slate-800 dark:bg-[#12151C] dark:hover:border-slate-700"
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Jadwal {DAY_NAMES_ID[todayDow]}
            </span>
            <Clock className="hidden h-4 w-4 sm:block" />
          </div>
          <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {todaySchedules.length}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActivePage('notes')}
          className="rounded-xl border border-slate-200 bg-white p-3.5 text-left transition-colors hover:border-slate-300 sm:p-4 dark:border-slate-800 dark:bg-[#12151C] dark:hover:border-slate-700"
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Catatan
            </span>
            <FileText className="hidden h-4 w-4 sm:block" />
          </div>
          <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {notes.length}
          </p>
        </button>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Upcoming Tasks */}
        <section className="rounded-xl border border-slate-200 bg-white lg:col-span-7 dark:border-slate-800 dark:bg-[#12151C]">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5 dark:border-slate-800">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Tugas Terdekat
            </h3>
            <button
              type="button"
              onClick={() => setActivePage('tasks')}
              className="flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
            >
              <span>Semua</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {upcomingTasks.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tidak ada tugas aktif saat ini.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {upcomingTasks.map((task) => {
                const subject = getSubject(task.subjectId);
                const subjectName = subject?.name || task.customSubjectName;
                const overdue = isOverdueISO(task.dueDate);
                const dueToday = isTodayISO(task.dueDate);

                return (
                  <div
                    key={task.id}
                    className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/25"
                  >
                    <button
                      type="button"
                      onClick={() => toggleTaskStatus(task.id)}
                      aria-label={`Selesaikan "${task.title}"`}
                      className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-slate-300 text-transparent transition-colors hover:border-indigo-500 dark:border-slate-600"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                        {task.title}
                      </p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400">
                        {subjectName && <span>{subjectName}</span>}
                        {subjectName && <span aria-hidden="true">·</span>}
                        <span
                          className={`tabular-nums ${
                            overdue
                              ? 'font-medium text-red-600 dark:text-red-400'
                              : dueToday
                                ? 'font-medium text-amber-600 dark:text-amber-400'
                                : ''
                          }`}
                        >
                          {overdue
                            ? `Terlewat (${formatShortDate(task.dueDate)})`
                            : dueToday
                              ? 'Hari ini'
                              : formatShortDate(task.dueDate)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Right Column: Schedule & Notes */}
        <div className="space-y-5 lg:col-span-5">
          {/* Today's Schedule */}
          <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#12151C]">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5 dark:border-slate-800">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Jadwal {DAY_NAMES_ID[todayDow]}
              </h3>
              <button
                type="button"
                onClick={() => setActivePage('schedule')}
                className="flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
              >
                <span>Atur</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {todaySchedules.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Tidak ada pelajaran hari ini.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {todaySchedules.map((sch) => {
                  const subject = getSubject(sch.subjectId);
                  const primaryTitle =
                    subject?.name || sch.customSubjectName || sch.title || 'Mata Pelajaran';
                  const topic =
                    sch.title.trim() && sch.title.trim().toLowerCase() !== primaryTitle.toLowerCase()
                      ? sch.title.trim()
                      : '';
                  const meta = [topic, sch.location].filter(Boolean).join(' · ');
                  const ongoing = isScheduleOngoing(sch.dayOfWeek, sch.startTime, sch.endTime, now);

                  return (
                    <div
                      key={sch.id}
                      className={`flex items-start gap-3 px-4 py-3 transition-colors ${
                        ongoing ? 'bg-indigo-50/75 dark:bg-indigo-950/35' : ''
                      }`}
                    >
                      <div
                        className={`w-14 shrink-0 font-mono text-xs tabular-nums ${
                          ongoing
                            ? 'font-medium text-indigo-600 dark:text-indigo-400'
                            : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <div>{sch.startTime}</div>
                        <div className={ongoing ? 'text-indigo-500/80 dark:text-indigo-400/80' : 'text-slate-400'}>
                          {sch.endTime}
                        </div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                          <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                            {primaryTitle}
                          </p>
                          {ongoing && (
                            <span className="text-[11px] font-semibold text-indigo-600 whitespace-nowrap dark:text-indigo-400">
                              Sedang berlangsung
                            </span>
                          )}
                        </div>
                        {meta && (
                          <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                            {meta}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Recent Notes */}
          <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#12151C]">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5 dark:border-slate-800">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Catatan Terbaru
              </h3>
              <button
                type="button"
                onClick={() => setActivePage('notes')}
                className="flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
              >
                <span>Buka</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {recentNotes.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Belum ada catatan tersimpan.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {recentNotes.map((note) => (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => setActivePage('notes')}
                    className="w-full px-4 py-3 text-left transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/25"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                        {note.title}
                      </p>
                      {note.pinned && (
                        <Pin className="h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
                      )}
                    </div>
                    <p className="mt-0.5 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                      {note.content || 'Belum ada isi catatan...'}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
