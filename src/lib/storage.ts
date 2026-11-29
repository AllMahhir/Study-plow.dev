import {
  ActivityItem,
  AppSettings,
  Note,
  PomodoroSessionLog,
  ScheduleBlock,
  StudyFlowBackup,
  StudyGoal,
  Subject,
  Task,
  ThemeMode,
} from '../types/studyflow';
import {DEFAULT_SETTINGS} from './seedData';

export const STORAGE_KEYS = {
  INITIALIZED: 'studyflow_pro_v1_initialized',
  SUBJECTS: 'studyflow_pro_v1_subjects',
  TASKS: 'studyflow_pro_v1_tasks',
  SCHEDULES: 'studyflow_pro_v1_schedules',
  NOTES: 'studyflow_pro_v1_notes',
  GOALS: 'studyflow_pro_v1_goals',
  POMODORO_LOGS: 'studyflow_pro_v1_pomodoro_logs',
  ACTIVITIES: 'studyflow_pro_v1_activities',
  SETTINGS: 'studyflow_pro_v1_settings',
} as const;

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota exceeded or unavailable
  }
}

export function applyThemeToDocument(theme: ThemeMode): void {
  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  const shouldBeDark = theme === 'dark' || (theme === 'system' && prefersDark);

  if (shouldBeDark) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}

export function playTimerChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as {webkitAudioContext: typeof AudioContext}).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.14);
      gain.gain.setValueAtTime(0.001, ctx.currentTime + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + idx * 0.14 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + idx * 0.14 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.14);
      osc.stop(ctx.currentTime + idx * 0.14 + 0.48);
    });
  } catch {
    // Ignore audio errors if blocked by browser autoplay policy
  }
}

export function validateBackupPayload(raw: unknown): StudyFlowBackup {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Format file JSON tidak valid.');
  }
  const data = raw as Partial<StudyFlowBackup>;
  if (
    !Array.isArray(data.subjects) ||
    !Array.isArray(data.tasks) ||
    !Array.isArray(data.schedules) ||
    !Array.isArray(data.notes) ||
    !Array.isArray(data.goals)
  ) {
    throw new Error('Struktur data StudyFlow Pro tidak lengkap atau rusak.');
  }

  const mergedSettings: AppSettings = {
    ...DEFAULT_SETTINGS,
    ...(data.settings || {}),
    profile: {
      ...DEFAULT_SETTINGS.profile,
      ...(data.settings?.profile || {}),
    },
    pomodoro: {
      ...DEFAULT_SETTINGS.pomodoro,
      ...(data.settings?.pomodoro || {}),
    },
  };

  return {
    version: typeof data.version === 'number' ? data.version : 1,
    exportedAt: typeof data.exportedAt === 'string' ? data.exportedAt : new Date().toISOString(),
    subjects: data.subjects as Subject[],
    tasks: data.tasks as Task[],
    schedules: data.schedules as ScheduleBlock[],
    notes: data.notes as Note[],
    goals: data.goals as StudyGoal[],
    pomodoroLogs: Array.isArray(data.pomodoroLogs)
      ? (data.pomodoroLogs as PomodoroSessionLog[])
      : [],
    activities: Array.isArray(data.activities) ? (data.activities as ActivityItem[]) : [],
    settings: mergedSettings,
  };
}

export function downloadJSONFile(payload: StudyFlowBackup, filename: string): void {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {type: 'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
