import React from 'react';
import {
  ArrowRight,
  CalendarClock,
  Check,
  Clock,
  Flame,
  Plus,
  Target,
  Timer,
} from 'lucide-react';
import {useStudyFlow} from '../context/StudyFlowContext';
import {
  DAY_NAMES_ID,
  formatLongDate,
  formatMinutesHuman,
  formatRelativeTime,
  formatShortDate,
  isOverdueISO,
  isTodayISO,
  toISODate,
} from '../lib/dateUtils';

export const DashboardPage: React.FC = () => {
  const {
    tasks,
    subjects,
    schedules,
    goals,
    pomodoroLogs,
    activities,
    settings,
    toggleTaskStatus,
    setActivePage,
    openQuickTaskModal,
  } = useStudyFlow();

  const today = new Date();
  const todayISO = toISODate(today);
  const todayDow = today.getDay();

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'done').length;
  const pendingTasks = tasks.filter((t) => t.status !== 'done');
  const urgentTasks = pendingTasks.filter(
    (t) => t.priority === 'high' || isOverdueISO(t.dueDate) || isTodayISO(t.dueDate),
  );

  const todayFocusMinutes = pomodoroLogs
    .filter((l) => l.date === todayISO && l.phase === 'focus')
    .reduce((acc, cur) => acc + cur.durationMinutes, 0);

  const focusTargetPercent = Math.min(
    100,
    Math.round((todayFocusMinutes / Math.max(1, settings.profile.dailyFocusTargetMinutes)) * 100),
  );

  const activeGoals = goals.filter((g) => g.currentValue < g.targetValue);
  const overallGoalProgress =
    goals.length === 0
      ? 0
      : Math.round(
          (goals.reduce((acc, g) => acc + Math.min(1, g.currentValue / Math.max(1, g.targetValue)), 0) /
            goals.length) *
            100,
        );

  const upcomingDeadlines = [...pendingTasks]
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 5);

  const todaySchedules = schedules
    .filter((s) => s.dayOfWeek === todayDow)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const getSubject = (id: string | null) => subjects.find((s) => s.id === id);

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {formatLongDate(todayISO)}
          </p>
          <h2 className="text-balance mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Halo, {settings.profile.name}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {pendingTasks.length === 0
              ? 'Semua tugas sudah selesai. Gunakan waktu untuk mengulas catatan atau memulai sesi fokus baru.'
              : `Anda memiliki ${pendingTasks.length} tugas aktif dengan ${urgentTasks.length} prioritas terdekat hari ini.`}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setActivePage('pomodoro')}
            className="flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-[#12151C] dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Timer className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Mulai Fokus</span>
          </button>
          <button
            type="button"
            onClick={() => openQuickTaskModal(todayISO)}
            className="flex min-h-[40px] items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-700 whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Tambah Tugas</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Row */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#12151C]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Tugas Selesai
            </span>
            <CalendarClock className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {completedTasks}
            <span className="text-sm font-normal text-slate-400"> / {totalTasks}</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {totalTasks === 0
              ? 'Belum ada tugas'
              : `${Math.round((completedTasks / totalTasks) * 100)}% tingkat penyelesaian`}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#12151C]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Fokus Hari Ini
            </span>
            <Flame className="h-4 w-4 text-indigo-500" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {formatMinutesHuman(todayFocusMinutes)}
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-300"
              style={{width: `${focusTargetPercent}%`}}
            />
          </div>
          <p className="mt-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {focusTargetPercent}% dari target {settings.profile.dailyFocusTargetMinutes} mnt
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#12151C]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Progress Target
            </span>
            <Target className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {overallGoalProgress}%
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {activeGoals.length} target belajar aktif
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#12151C]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Jadwal Hari Ini
            </span>
            <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {todaySchedules.length}
            <span className="text-sm font-normal text-slate-400"> sesi</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {DAY_NAMES_ID[todayDow]} · {subjects.length} mata pelajaran
          </p>
        </div>
      </div>

      {/* Main 2-column Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Upcoming Deadlines & Study Goals */}
        <div className="space-y-6 lg:col-span-7">
          {/* Deadline Terdekat */}
          <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#12151C]">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Deadline Terdekat
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Tugas yang perlu segera diselesaikan
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActivePage('tasks')}
                className="flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 whitespace-nowrap"
              >
                <span>Lihat Semua</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {upcomingDeadlines.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Tidak ada deadline tertunda
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Tambahkan tugas baru untuk mulai melacak tenggat waktu Anda.
                </p>
                <button
                  type="button"
                  onClick={() => openQuickTaskModal(todayISO)}
                  className="mt-3 inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Buat Tugas Pertama</span>
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {upcomingDeadlines.map((task) => {
                  const subject = getSubject(task.subjectId);
                  const overdue = isOverdueISO(task.dueDate);
                  const dueToday = isTodayISO(task.dueDate);
                  return (
                    <div
                      key={task.id}
                      className="flex items-start gap-3 px-5 py-3.5 transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
                    >
                      <button
                        type="button"
                        onClick={() => toggleTaskStatus(task.id)}
                        aria-label={`Tandai "${task.title}" selesai`}
                        className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-slate-300 text-transparent transition-colors hover:border-indigo-500 dark:border-slate-600"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                          {task.title}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {(subject || task.customSubjectName) && (
                            <span className="inline-flex items-center gap-1.5">
                              {subject && (
                                <span
                                  className="inline-block h-2 w-2 rounded-xs"
                                  style={{backgroundColor: subject.color}}
                                />
                              )}
                              <span>{subject ? subject.name : task.customSubjectName}</span>
                            </span>
                          )}
                          {(subject || task.customSubjectName) && <span aria-hidden="true">·</span>}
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
                                ? `Hari ini${task.dueTime ? ` · ${task.dueTime}` : ''}`
                                : formatShortDate(task.dueDate)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            Prioritas{' '}
                            {task.priority === 'high'
                              ? 'Tinggi'
                              : task.priority === 'medium'
                                ? 'Sedang'
                                : 'Rendah'}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Progress Belajar (Goals) */}
          <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#12151C]">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Progress Target Belajar
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Pantau capaian target belajar Anda
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActivePage('goals')}
                className="flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 whitespace-nowrap"
              >
                <span>Kelola Target</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {goals.length === 0 ? (
              <div className="px-5 py-8 text-center">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Belum ada target belajar. Buat target di halaman Study Goals.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {goals.slice(0, 4).map((goal) => {
                  const pct = Math.min(
                    100,
                    Math.round((goal.currentValue / Math.max(1, goal.targetValue)) * 100),
                  );
                  const subject = getSubject(goal.subjectId);
                  return (
                    <div key={goal.id} className="px-5 py-3.5">
                      <div className="flex items-baseline justify-between gap-3">
                        <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                          {goal.title}
                        </p>
                        <span className="font-mono text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-300 shrink-0">
                          {goal.currentValue}/{goal.targetValue} {goal.unit}
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            pct >= 100 ? 'bg-emerald-600' : 'bg-indigo-600'
                          }`}
                          style={{width: `${pct}%`}}
                        />
                      </div>
                      <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span>{subject ? subject.name : goal.customSubjectName || 'Target Umum'}</span>
                        <span className="tabular-nums">
                          {pct}% · Tenggat {formatShortDate(goal.deadline)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Today's Schedule & Recent Activity */}
        <div className="space-y-6 lg:col-span-5">
          {/* Jadwal Pelajaran Hari Ini */}
          <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#12151C]">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Jadwal Pelajaran Hari Ini
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {DAY_NAMES_ID[todayDow]}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActivePage('schedule')}
                className="flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 whitespace-nowrap"
              >
                <span>Atur Jadwal</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {todaySchedules.length === 0 ? (
              <div className="px-5 py-8 text-center">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Tidak ada jadwal pelajaran hari ini
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Tambahkan jadwal pelajaran pada halaman Schedule.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {todaySchedules.map((sch) => {
                  const subject = getSubject(sch.subjectId);
                  const subjectName = subject?.name || sch.customSubjectName || '';
                  const primaryTitle = subjectName || sch.title || 'Mata Pelajaran';
                  const topic =
                    sch.title.trim() && sch.title.trim().toLowerCase() !== primaryTitle.toLowerCase()
                      ? sch.title.trim()
                      : '';
                  const meta = [topic, sch.location].filter(Boolean).join(' · ');

                  return (
                    <div key={sch.id} className="flex items-start gap-3 px-5 py-3.5">
                      <div className="w-16 shrink-0 font-mono text-xs font-medium tabular-nums text-slate-700 dark:text-slate-300">
                        <div>{sch.startTime}</div>
                        <div className="text-slate-400">{sch.endTime}</div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          {subject && (
                            <span
                              className="inline-block h-2 w-2 shrink-0 rounded-xs"
                              style={{backgroundColor: subject.color}}
                            />
                          )}
                          <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                            {primaryTitle}
                          </p>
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

          {/* Aktivitas Terbaru */}
          <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#12151C]">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Aktivitas Terbaru
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Riwayat aksi belajar terakhir
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActivePage('analytics')}
                className="flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 whitespace-nowrap"
              >
                <span>Analitik</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {activities.length === 0 ? (
              <div className="px-5 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                Aktivitas belajar Anda akan muncul di sini.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {activities.slice(0, 6).map((act) => (
                  <div key={act.id} className="flex items-start justify-between gap-3 px-5 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-slate-900 dark:text-slate-100">
                        {act.title}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                        {act.detail}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] tabular-nums text-slate-400 dark:text-slate-500">
                      {formatRelativeTime(act.timestamp)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
