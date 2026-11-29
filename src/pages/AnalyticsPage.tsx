import React, {useMemo, useState} from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {useStudyFlow} from '../context/StudyFlowContext';
import {addDays, formatMinutesHuman, formatShortDate, toISODate} from '../lib/dateUtils';

export const AnalyticsPage: React.FC = () => {
  const {tasks, subjects, goals, pomodoroLogs} = useStudyFlow();
  const [rangeDays, setRangeDays] = useState<7 | 14 | 30>(7);

  const today = new Date();
  const todayISO = toISODate(today);

  // Daily focus & completed tasks series
  const dailySeries = useMemo(() => {
    const days: {date: string; label: string; focusMinutes: number; tasksDone: number}[] = [];
    for (let i = rangeDays - 1; i >= 0; i--) {
      const d = addDays(today, -i);
      const iso = toISODate(d);
      const focusMinutes = pomodoroLogs
        .filter((l) => l.date === iso && l.phase === 'focus')
        .reduce((acc, l) => acc + l.durationMinutes, 0);
      const tasksDone = tasks.filter(
        (t) => t.status === 'done' && t.completedAt && t.completedAt.slice(0, 10) === iso,
      ).length;
      days.push({
        date: iso,
        label: formatShortDate(iso),
        focusMinutes,
        tasksDone,
      });
    }
    return days;
  }, [pomodoroLogs, tasks, rangeDays, todayISO]);

  // Subject breakdown (focus minutes + tasks count)
  const subjectStats = useMemo(() => {
    return subjects
      .map((sub) => {
        const focusMinutes = pomodoroLogs
          .filter((l) => l.subjectId === sub.id && l.phase === 'focus')
          .reduce((acc, l) => acc + l.durationMinutes, 0);
        const totalSubTasks = tasks.filter((t) => t.subjectId === sub.id).length;
        const doneSubTasks = tasks.filter(
          (t) => t.subjectId === sub.id && t.status === 'done',
        ).length;
        return {
          name: sub.code || sub.name.slice(0, 10),
          fullName: sub.name,
          color: sub.color,
          focusMinutes,
          totalSubTasks,
          doneSubTasks,
        };
      })
      .sort((a, b) => b.focusMinutes - a.focusMinutes);
  }, [subjects, pomodoroLogs, tasks]);

  // Task status & priority stats
  const taskStatusData = useMemo(() => {
    return [
      {name: 'Belum Mulai', count: tasks.filter((t) => t.status === 'todo').length, color: '#94A3B8'},
      {name: 'Dikerjakan', count: tasks.filter((t) => t.status === 'in_progress').length, color: '#4F46E5'},
      {name: 'Selesai', count: tasks.filter((t) => t.status === 'done').length, color: '#16A34A'},
    ];
  }, [tasks]);

  // Overall computed metrics
  const totalFocusMinutes = pomodoroLogs
    .filter((l) => l.phase === 'focus')
    .reduce((acc, l) => acc + l.durationMinutes, 0);

  const rangeFocusMinutes = dailySeries.reduce((acc, d) => acc + d.focusMinutes, 0);
  const avgDailyMinutes = Math.round(rangeFocusMinutes / rangeDays);

  const completedTasks = tasks.filter((t) => t.status === 'done').length;
  const completionRate =
    tasks.length === 0 ? 0 : Math.round((completedTasks / tasks.length) * 100);

  // Study streak calculation
  const studyStreak = useMemo(() => {
    const activeDates = new Set(
      pomodoroLogs.filter((l) => l.phase === 'focus' && l.durationMinutes > 0).map((l) => l.date),
    );
    let streak = 0;
    for (let i = 0; i < 365; i++) {
      const iso = toISODate(addDays(today, -i));
      if (activeDates.has(iso)) {
        streak++;
      } else if (i > 0) {
        break;
      }
    }
    return streak;
  }, [pomodoroLogs, todayISO]);

  const goalsAveragePct =
    goals.length === 0
      ? 0
      : Math.round(
          (goals.reduce((acc, g) => acc + Math.min(1, g.currentValue / Math.max(1, g.targetValue)), 0) /
            goals.length) *
            100,
        );

  return (
    <div className="space-y-6">
      {/* Header & Range Selector */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Analitik Produktivitas
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Statistik dihitung langsung dari riwayat tugas, sesi Pomodoro, dan target belajar Anda
          </p>
        </div>

        <div className="flex items-center gap-1 self-start rounded-lg bg-slate-100 p-1 dark:bg-slate-800/80">
          {([7, 14, 30] as const).map((days) => (
            <button
              key={days}
              type="button"
              onClick={() => setRangeDays(days)}
              className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                rangeDays === days
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-[#12151C] dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {days} Hari
            </button>
          ))}
        </div>
      </div>

      {/* Top Metrics */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#12151C]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Fokus ({rangeDays} Hari)
          </p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {formatMinutesHuman(rangeFocusMinutes)}
          </p>
          <p className="mt-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">
            Rata-rata {avgDailyMinutes} mnt/hari · Total {formatMinutesHuman(totalFocusMinutes)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#12151C]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Rasio Penyelesaian Tugas
          </p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {completionRate}%
          </p>
          <p className="mt-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {completedTasks} dari {tasks.length} tugas selesai
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#12151C]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Streak Belajar
          </p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {studyStreak} <span className="text-sm font-normal text-slate-400">hari</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Konsistensi sesi fokus harian
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#12151C]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Rata-Rata Target Belajar
          </p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {goalsAveragePct}%
          </p>
          <p className="mt-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">
            Dari {goals.length} target terdaftar
          </p>
        </div>
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Focus Minutes Area Chart */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-7 dark:border-slate-800 dark:bg-[#12151C]">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Durasi Fokus Harian (Menit)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Rekaman waktu fokus Pomodoro dalam {rangeDays} hari terakhir
            </p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailySeries} margin={{top: 8, right: 8, left: -16, bottom: 0}}>
                <defs>
                  <linearGradient id="focusGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{fontSize: 11, fill: '#94A3B8'}}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{fontSize: 11, fill: '#94A3B8'}}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid rgba(148,163,184,0.25)',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [`${value} menit`, 'Fokus']}
                />
                <Area
                  type="monotone"
                  dataKey="focusMinutes"
                  stroke="#4F46E5"
                  strokeWidth={2}
                  fill="url(#focusGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Task Status Bar Chart */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5 dark:border-slate-800 dark:bg-[#12151C]">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Distribusi Status Tugas
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Perbandingan tugas belum mulai, dikerjakan, dan selesai
            </p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={taskStatusData} margin={{top: 8, right: 8, left: -16, bottom: 0}}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{fontSize: 11, fill: '#94A3B8'}}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{fontSize: 11, fill: '#94A3B8'}}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid rgba(148,163,184,0.25)',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [`${value} tugas`, 'Jumlah']}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={56}>
                  {taskStatusData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Subject Focus Distribution */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-12 dark:border-slate-800 dark:bg-[#12151C]">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Waktu Fokus & Penyelesaian per Mata Pelajaran
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Akumulasi menit belajar dan progres tugas tiap mata pelajaran
            </p>
          </div>

          {subjectStats.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
              Tambahkan mata pelajaran untuk melihat distribusi analitik per mapel.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="h-60 w-full lg:col-span-7">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={subjectStats} margin={{top: 8, right: 8, left: -16, bottom: 0}}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(148,163,184,0.2)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="name"
                      tick={{fontSize: 11, fill: '#94A3B8'}}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{fontSize: 11, fill: '#94A3B8'}}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '10px',
                        border: '1px solid rgba(148,163,184,0.25)',
                        fontSize: '12px',
                      }}
                      formatter={(value) => [`${value} menit`, 'Waktu Fokus']}
                    />
                    <Bar dataKey="focusMinutes" radius={[6, 6, 0, 0]} maxBarSize={48}>
                      {subjectStats.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="divide-y divide-slate-100 lg:col-span-5 dark:divide-slate-800/80">
                {subjectStats.map((s) => (
                  <div key={s.fullName} className="flex items-center justify-between py-2.5">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-xs"
                        style={{backgroundColor: s.color}}
                      />
                      <span className="truncate text-xs font-medium text-slate-800 dark:text-slate-200">
                        {s.fullName}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                      <span>{formatMinutesHuman(s.focusMinutes)}</span>
                      <span>
                        {s.doneSubTasks}/{s.totalSubTasks} tugas
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
