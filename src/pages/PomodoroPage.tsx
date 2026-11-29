import React, {useState} from 'react';
import {Pause, Play, RotateCcw, SkipForward, SlidersHorizontal, Volume2, VolumeX} from 'lucide-react';
import {CustomSelect} from '../components/CustomSelect';
import {SubjectPicker} from '../components/SubjectPicker';
import {useStudyFlow} from '../context/StudyFlowContext';
import {formatMinutesHuman, toISODate} from '../lib/dateUtils';
import {PomodoroPhase} from '../types/studyflow';

const PHASE_LABELS: Record<PomodoroPhase, string> = {
  focus: 'Fokus',
  short_break: 'Istirahat Singkat',
  long_break: 'Istirahat Panjang',
};

export const PomodoroPage: React.FC = () => {
  const {
    pomodoro,
    settings,
    subjects,
    tasks,
    pomodoroLogs,
    startPomodoro,
    pausePomodoro,
    resetPomodoro,
    skipPomodoroPhase,
    switchPomodoroPhase,
    setPomodoroSubject,
    setPomodoroTask,
    updateSettings,
  } = useStudyFlow();

  const [showDurations, setShowDurations] = useState(false);

  const totalPhaseSeconds =
    (pomodoro.phase === 'focus'
      ? settings.pomodoro.focusMinutes
      : pomodoro.phase === 'short_break'
        ? settings.pomodoro.shortBreakMinutes
        : settings.pomodoro.longBreakMinutes) * 60;

  const progress =
    totalPhaseSeconds > 0 ? (totalPhaseSeconds - pomodoro.secondsLeft) / totalPhaseSeconds : 0;

  const mins = String(Math.floor(pomodoro.secondsLeft / 60)).padStart(2, '0');
  const secs = String(pomodoro.secondsLeft % 60).padStart(2, '0');

  const todayISO = toISODate(new Date());
  const todayLogs = pomodoroLogs.filter((l) => l.date === todayISO && l.phase === 'focus');
  const todayMinutes = todayLogs.reduce((acc, l) => acc + l.durationMinutes, 0);

  const activeTasks = tasks.filter((t) => t.status !== 'done');

  const radius = 108;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - Math.max(0, Math.min(1, progress)));

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Timer Fokus Pomodoro
          </h2>
          <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
            Hari ini: {todayLogs.length} sesi fokus · {formatMinutesHuman(todayMinutes)} terkumpul
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              updateSettings({
                pomodoro: {
                  ...settings.pomodoro,
                  soundEnabled: !settings.pomodoro.soundEnabled,
                },
              })
            }
            aria-label={settings.pomodoro.soundEnabled ? 'Matikan suara alarm' : 'Nyalakan suara alarm'}
            className="flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#12151C] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {settings.pomodoro.soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-slate-400" />
            )}
            <span>{settings.pomodoro.soundEnabled ? 'Suara Aktif' : 'Suara Mati'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowDurations((prev) => !prev)}
            className="flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#12151C] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Atur Durasi</span>
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Timer Card */}
        <section className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-7 dark:border-slate-800 dark:bg-[#12151C]">
          {/* Phase Switcher */}
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800/80">
            {(['focus', 'short_break', 'long_break'] as const).map((phase) => (
              <button
                key={phase}
                type="button"
                onClick={() => switchPomodoroPhase(phase)}
                className={`min-h-[36px] rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  pomodoro.phase === phase
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-[#12151C] dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {PHASE_LABELS[phase]}
              </button>
            ))}
          </div>

          {/* Circular Progress Timer */}
          <div className="relative my-8 flex h-64 w-64 items-center justify-center">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 240 240">
              <circle
                cx="120"
                cy="120"
                r={radius}
                fill="none"
                strokeWidth="10"
                className="stroke-slate-100 dark:stroke-slate-800"
              />
              <circle
                cx="120"
                cy="120"
                r={radius}
                fill="none"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className={`transition-all duration-500 ${
                  pomodoro.phase === 'focus'
                    ? 'stroke-indigo-600 dark:stroke-indigo-500'
                    : 'stroke-emerald-600 dark:stroke-emerald-500'
                }`}
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {PHASE_LABELS[pomodoro.phase]}
              </span>
              <span className="mt-1 font-mono text-5xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-slate-100">
                {mins}:{secs}
              </span>
              <span className="mt-2 font-mono text-xs tabular-nums text-slate-400">
                Sesi ke-{pomodoro.completedFocusCount + 1}
              </span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={resetPomodoro}
              aria-label="Reset timer"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={pomodoro.isRunning ? pausePomodoro : startPomodoro}
              className="flex min-h-[44px] min-w-[140px] items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              {pomodoro.isRunning ? (
                <>
                  <Pause className="h-4 w-4" />
                  <span>Jeda</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  <span>Mulai</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={skipPomodoroPhase}
              aria-label="Lewati fase"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <SkipForward className="h-4 w-4" />
            </button>
          </div>
        </section>

        {/* Right Side: Context Linking, Duration Config, & Today's Log */}
        <div className="space-y-5 lg:col-span-5">
          {/* Duration Settings Panel */}
          {showDurations && (
            <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#12151C]">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Pengaturan Durasi (Menit)
              </h3>
              <div className="mt-3 grid grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="pom-focus"
                    className="mb-1 block text-xs text-slate-500 dark:text-slate-400"
                  >
                    Fokus
                  </label>
                  <input
                    id="pom-focus"
                    type="number"
                    min={5}
                    max={120}
                    value={settings.pomodoro.focusMinutes}
                    onChange={(e) =>
                      updateSettings({
                        pomodoro: {
                          ...settings.pomodoro,
                          focusMinutes: Math.max(5, Math.min(120, Number(e.target.value) || 25)),
                        },
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label
                    htmlFor="pom-short"
                    className="mb-1 block text-xs text-slate-500 dark:text-slate-400"
                  >
                    Istirahat
                  </label>
                  <input
                    id="pom-short"
                    type="number"
                    min={1}
                    max={30}
                    value={settings.pomodoro.shortBreakMinutes}
                    onChange={(e) =>
                      updateSettings({
                        pomodoro: {
                          ...settings.pomodoro,
                          shortBreakMinutes: Math.max(
                            1,
                            Math.min(30, Number(e.target.value) || 5),
                          ),
                        },
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label
                    htmlFor="pom-long"
                    className="mb-1 block text-xs text-slate-500 dark:text-slate-400"
                  >
                    Ist. Panjang
                  </label>
                  <input
                    id="pom-long"
                    type="number"
                    min={5}
                    max={60}
                    value={settings.pomodoro.longBreakMinutes}
                    onChange={(e) =>
                      updateSettings({
                        pomodoro: {
                          ...settings.pomodoro,
                          longBreakMinutes: Math.max(
                            5,
                            Math.min(60, Number(e.target.value) || 15),
                          ),
                        },
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <label className="mt-3 flex cursor-pointer items-center justify-between gap-2 text-xs text-slate-700 dark:text-slate-300">
                <span>Mulai istirahat otomatis saat fokus selesai</span>
                <input
                  type="checkbox"
                  checked={settings.pomodoro.autoStartBreaks}
                  onChange={(e) =>
                    updateSettings({
                      pomodoro: {
                        ...settings.pomodoro,
                        autoStartBreaks: e.target.checked,
                      },
                    })
                  }
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
              </label>
            </section>
          )}

          {/* Subject & Task Context */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#12151C]">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Fokus Pada Materi
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Tautkan sesi ini agar tercatat dalam analitik mata pelajaran
            </p>

            <div className="mt-3.5 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Mata Pelajaran
                </label>
                <SubjectPicker
                  subjectId={pomodoro.selectedSubjectId}
                  onChange={(next) => setPomodoroSubject(next.subjectId)}
                  emptyLabel="Sesi Belajar Umum"
                  label="Pilih Mata Pelajaran Fokus"
                  compact
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Tugas Terkait (Opsional)
                </label>
                <CustomSelect
                  value={pomodoro.selectedTaskId || ''}
                  onChange={(val) => setPomodoroTask(val || null)}
                  label="Pilih Tugas Terkait"
                  compact
                  options={[
                    {value: '', label: 'Tanpa tugas spesifik'},
                    ...activeTasks.map((t) => ({
                      value: t.id,
                      label: t.title,
                    })),
                  ]}
                />
              </div>
            </div>
          </section>

          {/* Today's Pomodoro Logs */}
          <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#12151C]">
            <div className="border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Riwayat Fokus Hari Ini ({todayLogs.length})
              </h3>
            </div>

            {todayLogs.length === 0 ? (
              <div className="px-5 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                Belum ada sesi fokus selesai hari ini. Tekan Mulai untuk memulai.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {todayLogs.slice(0, 6).map((log) => {
                  const sub = subjects.find((s) => s.id === log.subjectId);
                  const tsk = tasks.find((t) => t.id === log.taskId);
                  return (
                    <div key={log.id} className="flex items-center justify-between gap-3 px-5 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-slate-900 dark:text-slate-100">
                          {sub ? sub.name : 'Sesi Belajar Umum'}
                        </p>
                        {tsk && (
                          <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                            {tsk.title}
                          </p>
                        )}
                      </div>
                      <span className="font-mono text-xs font-semibold tabular-nums text-indigo-600 dark:text-indigo-400 shrink-0">
                        +{log.durationMinutes} mnt
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
