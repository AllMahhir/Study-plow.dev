import React, {createContext, useCallback, useContext, useEffect, useRef, useState} from 'react';
import {createId, toISODate} from '../lib/dateUtils';
import {createSeedData, DEFAULT_SETTINGS} from '../lib/seedData';
import {
  applyThemeToDocument,
  downloadJSONFile,
  playTimerChime,
  readStorage,
  STORAGE_KEYS,
  validateBackupPayload,
  writeStorage,
} from '../lib/storage';
import {
  ActivityItem,
  ActivityType,
  AppSettings,
  Note,
  PageId,
  PomodoroPhase,
  PomodoroSessionLog,
  ScheduleBlock,
  StudyFlowBackup,
  StudyGoal,
  Subject,
  Task,
  TaskStatus,
  ThemeMode,
  ToastMessage,
} from '../types/studyflow';

const VALID_PAGES: PageId[] = ['dashboard', 'tasks', 'schedule', 'notes', 'settings'];

function getInitialPage(): PageId {
  if (typeof window === 'undefined') return 'dashboard';
  const hash = window.location.hash.replace(/^#\/?/, '').trim() as PageId;
  return VALID_PAGES.includes(hash) ? hash : 'dashboard';
}

interface ConfirmState {
  title: string;
  message: string;
  confirmLabel?: string;
  variant?: 'danger' | 'primary';
  onConfirm: () => void;
}

interface PomodoroRuntimeState {
  phase: PomodoroPhase;
  secondsLeft: number;
  isRunning: boolean;
  completedFocusCount: number;
  selectedSubjectId: string | null;
  selectedTaskId: string | null;
}

interface StudyFlowContextValue {
  activePage: PageId;
  setActivePage: (page: PageId) => void;
  subjects: Subject[];
  tasks: Task[];
  schedules: ScheduleBlock[];
  notes: Note[];
  goals: StudyGoal[];
  pomodoroLogs: PomodoroSessionLog[];
  activities: ActivityItem[];
  settings: AppSettings;
  toasts: ToastMessage[];
  confirmState: ConfirmState | null;
  quickTaskModalOpen: boolean;
  quickTaskDefaultDate: string | null;
  openQuickTaskModal: (defaultDate?: string | null) => void;
  closeQuickTaskModal: () => void;
  showToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  requestConfirm: (state: ConfirmState) => void;
  closeConfirm: () => void;
  // Subjects CRUD
  addSubject: (data: Omit<Subject, 'id' | 'createdAt'>) => Subject;
  updateSubject: (id: string, data: Partial<Omit<Subject, 'id' | 'createdAt'>>) => void;
  deleteSubject: (id: string) => void;
  // Tasks CRUD
  addTask: (data: Omit<Task, 'id' | 'createdAt' | 'completedAt'>) => void;
  updateTask: (id: string, data: Partial<Omit<Task, 'id' | 'createdAt'>>) => void;
  toggleTaskStatus: (id: string, nextStatus?: TaskStatus) => void;
  deleteTask: (id: string) => void;
  clearCompletedTasks: () => void;
  // Schedule CRUD
  addSchedule: (data: Omit<ScheduleBlock, 'id'>) => void;
  updateSchedule: (id: string, data: Partial<Omit<ScheduleBlock, 'id'>>) => void;
  deleteSchedule: (id: string) => void;
  // Notes CRUD
  addNote: (data: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => Note;
  updateNote: (id: string, data: Partial<Omit<Note, 'id' | 'createdAt'>>) => void;
  deleteNote: (id: string) => void;
  // Goals CRUD
  addGoal: (data: Omit<StudyGoal, 'id' | 'createdAt' | 'completedAt'>) => void;
  updateGoal: (id: string, data: Partial<Omit<StudyGoal, 'id' | 'createdAt'>>) => void;
  adjustGoalProgress: (id: string, delta: number) => void;
  deleteGoal: (id: string) => void;
  // Settings & Data management
  setTheme: (theme: ThemeMode) => void;
  updateSettings: (partial: Partial<AppSettings>) => void;
  exportData: () => void;
  importData: (rawJson: string) => {success: boolean; message: string};
  resetToDemoData: () => void;
  clearAllData: () => void;
  // Pomodoro
  pomodoro: PomodoroRuntimeState;
  startPomodoro: () => void;
  pausePomodoro: () => void;
  resetPomodoro: () => void;
  skipPomodoroPhase: () => void;
  switchPomodoroPhase: (phase: PomodoroPhase) => void;
  setPomodoroSubject: (subjectId: string | null) => void;
  setPomodoroTask: (taskId: string | null) => void;
}

const StudyFlowContext = createContext<StudyFlowContextValue | null>(null);

function loadInitialState() {
  const initialized = readStorage<boolean>(STORAGE_KEYS.INITIALIZED, false);
  if (!initialized) {
    const seed = createSeedData();
    writeStorage(STORAGE_KEYS.INITIALIZED, true);
    writeStorage(STORAGE_KEYS.SUBJECTS, seed.subjects);
    writeStorage(STORAGE_KEYS.TASKS, seed.tasks);
    writeStorage(STORAGE_KEYS.SCHEDULES, seed.schedules);
    writeStorage(STORAGE_KEYS.NOTES, seed.notes);
    writeStorage(STORAGE_KEYS.GOALS, seed.goals);
    writeStorage(STORAGE_KEYS.POMODORO_LOGS, seed.pomodoroLogs);
    writeStorage(STORAGE_KEYS.ACTIVITIES, seed.activities);
    writeStorage(STORAGE_KEYS.SETTINGS, seed.settings);
    return seed;
  }

  return {
    subjects: readStorage<Subject[]>(STORAGE_KEYS.SUBJECTS, []),
    tasks: readStorage<Task[]>(STORAGE_KEYS.TASKS, []),
    schedules: readStorage<ScheduleBlock[]>(STORAGE_KEYS.SCHEDULES, []),
    notes: readStorage<Note[]>(STORAGE_KEYS.NOTES, []),
    goals: readStorage<StudyGoal[]>(STORAGE_KEYS.GOALS, []),
    pomodoroLogs: readStorage<PomodoroSessionLog[]>(STORAGE_KEYS.POMODORO_LOGS, []),
    activities: readStorage<ActivityItem[]>(STORAGE_KEYS.ACTIVITIES, []),
    settings: {
      ...DEFAULT_SETTINGS,
      ...readStorage<AppSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS),
      profile: {
        ...DEFAULT_SETTINGS.profile,
        ...readStorage<AppSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS).profile,
      },
      pomodoro: {
        ...DEFAULT_SETTINGS.pomodoro,
        ...readStorage<AppSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS).pomodoro,
      },
    },
  };
}

export const StudyFlowProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  const initialRef = useRef<ReturnType<typeof loadInitialState> | null>(null);
  if (!initialRef.current) {
    initialRef.current = loadInitialState();
  }
  const initial = initialRef.current;

  const [activePage, setActivePageState] = useState<PageId>(getInitialPage);
  const [subjects, setSubjects] = useState<Subject[]>(initial.subjects);
  const [tasks, setTasks] = useState<Task[]>(initial.tasks);
  const [schedules, setSchedules] = useState<ScheduleBlock[]>(initial.schedules);
  const [notes, setNotes] = useState<Note[]>(initial.notes);
  const [goals, setGoals] = useState<StudyGoal[]>(initial.goals);
  const [pomodoroLogs, setPomodoroLogs] = useState<PomodoroSessionLog[]>(initial.pomodoroLogs);
  const [activities, setActivities] = useState<ActivityItem[]>(initial.activities);
  const [settings, setSettings] = useState<AppSettings>(initial.settings);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);
  const [quickTaskModalOpen, setQuickTaskModalOpen] = useState(false);
  const [quickTaskDefaultDate, setQuickTaskDefaultDate] = useState<string | null>(null);

  const [pomodoro, setPomodoro] = useState<PomodoroRuntimeState>({
    phase: 'focus',
    secondsLeft: initial.settings.pomodoro.focusMinutes * 60,
    isRunning: false,
    completedFocusCount: 0,
    selectedSubjectId: null,
    selectedTaskId: null,
  });

  // Sync hash navigation
  const setActivePage = useCallback((page: PageId) => {
    setActivePageState(page);
    if (window.location.hash !== `#/${page}`) {
      window.location.hash = `#/${page}`;
    }
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setActivePageState(getInitialPage());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Persist slices to LocalStorage
  useEffect(() => writeStorage(STORAGE_KEYS.SUBJECTS, subjects), [subjects]);
  useEffect(() => writeStorage(STORAGE_KEYS.TASKS, tasks), [tasks]);
  useEffect(() => writeStorage(STORAGE_KEYS.SCHEDULES, schedules), [schedules]);
  useEffect(() => writeStorage(STORAGE_KEYS.NOTES, notes), [notes]);
  useEffect(() => writeStorage(STORAGE_KEYS.GOALS, goals), [goals]);
  useEffect(() => writeStorage(STORAGE_KEYS.POMODORO_LOGS, pomodoroLogs), [pomodoroLogs]);
  useEffect(() => writeStorage(STORAGE_KEYS.ACTIVITIES, activities), [activities]);
  useEffect(() => writeStorage(STORAGE_KEYS.SETTINGS, settings), [settings]);

  // Apply theme & listen to system preference changes
  useEffect(() => {
    applyThemeToDocument(settings.theme);
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => {
      if (settings.theme === 'system') {
        applyThemeToDocument('system');
      }
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [settings.theme]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = createId('toast');
      setToasts((prev) => [...prev.slice(-3), {...toast, id}]);
      setTimeout(() => {
        dismissToast(id);
      }, 3600);
    },
    [dismissToast],
  );

  const pushActivity = useCallback((type: ActivityType, title: string, detail: string) => {
    const entry: ActivityItem = {
      id: createId('act'),
      type,
      title,
      detail,
      timestamp: new Date().toISOString(),
    };
    setActivities((prev) => [entry, ...prev].slice(0, 25));
  }, []);

  const requestConfirm = useCallback((state: ConfirmState) => {
    setConfirmState(state);
  }, []);

  const closeConfirm = useCallback(() => {
    setConfirmState(null);
  }, []);

  const openQuickTaskModal = useCallback((defaultDate: string | null = null) => {
    setQuickTaskDefaultDate(defaultDate);
    setQuickTaskModalOpen(true);
  }, []);

  const closeQuickTaskModal = useCallback(() => {
    setQuickTaskModalOpen(false);
    setQuickTaskDefaultDate(null);
  }, []);

  // Subjects CRUD
  const addSubject = useCallback(
    (data: Omit<Subject, 'id' | 'createdAt'>): Subject => {
      const next: Subject = {
        ...data,
        id: createId('sub'),
        createdAt: new Date().toISOString(),
      };
      setSubjects((prev) => [...prev, next]);
      pushActivity('subject_created', 'Mata pelajaran ditambahkan', next.name);
      showToast({type: 'success', title: 'Mata pelajaran ditambahkan', description: next.name});
      return next;
    },
    [pushActivity, showToast],
  );

  const updateSubject = useCallback(
    (id: string, data: Partial<Omit<Subject, 'id' | 'createdAt'>>) => {
      setSubjects((prev) => prev.map((s) => (s.id === id ? {...s, ...data} : s)));
      showToast({type: 'success', title: 'Mata pelajaran diperbarui'});
    },
    [showToast],
  );

  const deleteSubject = useCallback(
    (id: string) => {
      setSubjects((prev) => prev.filter((s) => s.id !== id));
      setTasks((prev) => prev.map((t) => (t.subjectId === id ? {...t, subjectId: null} : t)));
      setSchedules((prev) => prev.map((s) => (s.subjectId === id ? {...s, subjectId: null} : s)));
      setNotes((prev) => prev.map((n) => (n.subjectId === id ? {...n, subjectId: null} : n)));
      setGoals((prev) => prev.map((g) => (g.subjectId === id ? {...g, subjectId: null} : g)));
      showToast({type: 'info', title: 'Mata pelajaran dihapus'});
    },
    [showToast],
  );

  // Tasks CRUD
  const addTask = useCallback(
    (data: Omit<Task, 'id' | 'createdAt' | 'completedAt'>) => {
      const next: Task = {
        ...data,
        id: createId('tsk'),
        createdAt: new Date().toISOString(),
        completedAt: data.status === 'done' ? new Date().toISOString() : undefined,
      };
      setTasks((prev) => [next, ...prev]);
      pushActivity('task_created', 'Tugas baru dibuat', next.title);
      showToast({type: 'success', title: 'Tugas berhasil ditambahkan', description: next.title});
    },
    [pushActivity, showToast],
  );

  const updateTask = useCallback(
    (id: string, data: Partial<Omit<Task, 'id' | 'createdAt'>>) => {
      setTasks((prev) =>
        prev.map((t) => {
          if (t.id !== id) return t;
          const updatedStatus = data.status ?? t.status;
          return {
            ...t,
            ...data,
            completedAt:
              updatedStatus === 'done'
                ? t.completedAt || new Date().toISOString()
                : undefined,
          };
        }),
      );
      showToast({type: 'success', title: 'Tugas diperbarui'});
    },
    [showToast],
  );

  const toggleTaskStatus = useCallback(
    (id: string, nextStatus?: TaskStatus) => {
      setTasks((prev) =>
        prev.map((t) => {
          if (t.id !== id) return t;
          const target: TaskStatus = nextStatus ?? (t.status === 'done' ? 'todo' : 'done');
          if (target === 'done' && t.status !== 'done') {
            pushActivity('task_completed', 'Tugas diselesaikan', t.title);
            showToast({type: 'success', title: 'Tugas selesai', description: t.title});
          }
          return {
            ...t,
            status: target,
            completedAt: target === 'done' ? new Date().toISOString() : undefined,
          };
        }),
      );
    },
    [pushActivity, showToast],
  );

  const deleteTask = useCallback(
    (id: string) => {
      setTasks((prev) => prev.filter((t) => t.id !== id));
      showToast({type: 'info', title: 'Tugas dihapus'});
    },
    [showToast],
  );

  const clearCompletedTasks = useCallback(() => {
    const doneCount = tasks.filter((t) => t.status === 'done').length;
    if (doneCount === 0) return;
    setTasks((prev) => prev.filter((t) => t.status !== 'done'));
    showToast({type: 'info', title: `${doneCount} tugas selesai dibersihkan`});
  }, [showToast, tasks]);

  // Schedule CRUD
  const addSchedule = useCallback(
    (data: Omit<ScheduleBlock, 'id'>) => {
      const next: ScheduleBlock = {...data, id: createId('sch')};
      setSchedules((prev) => [...prev, next]);
      const subjectLabel =
        subjects.find((s) => s.id === next.subjectId)?.name ||
        next.customSubjectName ||
        next.title ||
        'Mata Pelajaran';
      pushActivity('schedule_created', 'Jadwal pelajaran ditambahkan', subjectLabel);
      showToast({type: 'success', title: 'Jadwal pelajaran ditambahkan'});
    },
    [pushActivity, showToast, subjects],
  );

  const updateSchedule = useCallback(
    (id: string, data: Partial<Omit<ScheduleBlock, 'id'>>) => {
      setSchedules((prev) => prev.map((s) => (s.id === id ? {...s, ...data} : s)));
      showToast({type: 'success', title: 'Jadwal diperbarui'});
    },
    [showToast],
  );

  const deleteSchedule = useCallback(
    (id: string) => {
      setSchedules((prev) => prev.filter((s) => s.id !== id));
      showToast({type: 'info', title: 'Jadwal dihapus'});
    },
    [showToast],
  );

  // Notes CRUD
  const addNote = useCallback(
    (data: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>): Note => {
      const nowISO = new Date().toISOString();
      const next: Note = {
        ...data,
        id: createId('note'),
        createdAt: nowISO,
        updatedAt: nowISO,
      };
      setNotes((prev) => [next, ...prev]);
      pushActivity('note_saved', 'Catatan baru dibuat', next.title);
      showToast({type: 'success', title: 'Catatan disimpan'});
      return next;
    },
    [pushActivity, showToast],
  );

  const updateNote = useCallback(
    (id: string, data: Partial<Omit<Note, 'id' | 'createdAt'>>) => {
      setNotes((prev) =>
        prev.map((n) =>
          n.id === id ? {...n, ...data, updatedAt: new Date().toISOString()} : n,
        ),
      );
    },
    [],
  );

  const deleteNote = useCallback(
    (id: string) => {
      setNotes((prev) => prev.filter((n) => n.id !== id));
      showToast({type: 'info', title: 'Catatan dihapus'});
    },
    [showToast],
  );

  // Goals CRUD
  const addGoal = useCallback(
    (data: Omit<StudyGoal, 'id' | 'createdAt' | 'completedAt'>) => {
      const isDone = data.currentValue >= data.targetValue && data.targetValue > 0;
      const next: StudyGoal = {
        ...data,
        id: createId('goal'),
        createdAt: new Date().toISOString(),
        completedAt: isDone ? new Date().toISOString() : undefined,
      };
      setGoals((prev) => [next, ...prev]);
      pushActivity('goal_updated', 'Target belajar baru dibuat', next.title);
      showToast({type: 'success', title: 'Target belajar ditambahkan'});
    },
    [pushActivity, showToast],
  );

  const updateGoal = useCallback(
    (id: string, data: Partial<Omit<StudyGoal, 'id' | 'createdAt'>>) => {
      setGoals((prev) =>
        prev.map((g) => {
          if (g.id !== id) return g;
          const nextCur = data.currentValue ?? g.currentValue;
          const nextTarget = data.targetValue ?? g.targetValue;
          const done = nextCur >= nextTarget && nextTarget > 0;
          return {
            ...g,
            ...data,
            completedAt: done ? g.completedAt || new Date().toISOString() : undefined,
          };
        }),
      );
      showToast({type: 'success', title: 'Target belajar diperbarui'});
    },
    [showToast],
  );

  const adjustGoalProgress = useCallback(
    (id: string, delta: number) => {
      setGoals((prev) =>
        prev.map((g) => {
          if (g.id !== id) return g;
          const nextVal = Math.max(0, Math.min(g.targetValue, g.currentValue + delta));
          const wasDone = g.currentValue >= g.targetValue;
          const isNowDone = nextVal >= g.targetValue && g.targetValue > 0;
          if (!wasDone && isNowDone) {
            pushActivity('goal_completed', 'Target belajar tercapai', g.title);
            showToast({
              type: 'success',
              title: 'Target belajar tercapai!',
              description: g.title,
            });
          } else if (nextVal !== g.currentValue) {
            pushActivity(
              'goal_updated',
              'Progress target diperbarui',
              `${g.title} (${nextVal}/${g.targetValue} ${g.unit})`,
            );
          }
          return {
            ...g,
            currentValue: nextVal,
            completedAt: isNowDone ? new Date().toISOString() : undefined,
          };
        }),
      );
    },
    [pushActivity, showToast],
  );

  const deleteGoal = useCallback(
    (id: string) => {
      setGoals((prev) => prev.filter((g) => g.id !== id));
      showToast({type: 'info', title: 'Target belajar dihapus'});
    },
    [showToast],
  );

  // Settings & Data management
  const setTheme = useCallback((theme: ThemeMode) => {
    setSettings((prev) => ({...prev, theme}));
  }, []);

  const updateSettings = useCallback(
    (partial: Partial<AppSettings>) => {
      setSettings((prev) => ({
        ...prev,
        ...partial,
        profile: partial.profile ? {...prev.profile, ...partial.profile} : prev.profile,
        pomodoro: partial.pomodoro ? {...prev.pomodoro, ...partial.pomodoro} : prev.pomodoro,
      }));
      showToast({type: 'success', title: 'Pengaturan disimpan'});
    },
    [showToast],
  );

  const exportData = useCallback(() => {
    const payload: StudyFlowBackup = {
      version: 1,
      exportedAt: new Date().toISOString(),
      subjects,
      tasks,
      schedules,
      notes,
      goals,
      pomodoroLogs,
      activities,
      settings,
    };
    downloadJSONFile(payload, `studyflow-pro-backup-${toISODate(new Date())}.json`);
    showToast({type: 'success', title: 'Data berhasil diekspor (JSON)'});
  }, [activities, goals, notes, pomodoroLogs, schedules, settings, showToast, subjects, tasks]);

  const importData = useCallback(
    (rawJson: string): {success: boolean; message: string} => {
      try {
        const parsed = JSON.parse(rawJson);
        const validated = validateBackupPayload(parsed);
        setSubjects(validated.subjects);
        setTasks(validated.tasks);
        setSchedules(validated.schedules);
        setNotes(validated.notes);
        setGoals(validated.goals);
        setPomodoroLogs(validated.pomodoroLogs);
        setActivities(validated.activities);
        setSettings(validated.settings);
        writeStorage(STORAGE_KEYS.INITIALIZED, true);
        showToast({
          type: 'success',
          title: 'Data berhasil diimpor',
          description: `${validated.tasks.length} tugas & ${validated.notes.length} catatan dipulihkan.`,
        });
        return {success: true, message: 'Impor berhasil.'};
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Gagal membaca file JSON.';
        showToast({type: 'error', title: 'Impor gagal', description: msg});
        return {success: false, message: msg};
      }
    },
    [showToast],
  );

  const resetToDemoData = useCallback(() => {
    const seed = createSeedData();
    setSubjects(seed.subjects);
    setTasks(seed.tasks);
    setSchedules(seed.schedules);
    setNotes(seed.notes);
    setGoals(seed.goals);
    setPomodoroLogs(seed.pomodoroLogs);
    setActivities(seed.activities);
    setSettings(seed.settings);
    writeStorage(STORAGE_KEYS.INITIALIZED, true);
    showToast({type: 'info', title: 'Data contoh berhasil dipulihkan'});
  }, [showToast]);

  const clearAllData = useCallback(() => {
    setSubjects([]);
    setTasks([]);
    setSchedules([]);
    setNotes([]);
    setGoals([]);
    setPomodoroLogs([]);
    setActivities([]);
    setSettings(DEFAULT_SETTINGS);
    writeStorage(STORAGE_KEYS.INITIALIZED, true);
    showToast({type: 'info', title: 'Seluruh data telah dikosongkan'});
  }, [showToast]);

  // Pomodoro Timer Logic
  const getPhaseSeconds = useCallback(
    (phase: PomodoroPhase) => {
      if (phase === 'focus') return settings.pomodoro.focusMinutes * 60;
      if (phase === 'short_break') return settings.pomodoro.shortBreakMinutes * 60;
      return settings.pomodoro.longBreakMinutes * 60;
    },
    [settings.pomodoro],
  );

  const completePhase = useCallback(
    (currentState: PomodoroRuntimeState) => {
      if (settings.pomodoro.soundEnabled) {
        playTimerChime();
      }

      if (currentState.phase === 'focus') {
        const logEntry: PomodoroSessionLog = {
          id: createId('pom'),
          date: toISODate(new Date()),
          durationMinutes: settings.pomodoro.focusMinutes,
          phase: 'focus',
          subjectId: currentState.selectedSubjectId,
          taskId: currentState.selectedTaskId,
          completedAt: new Date().toISOString(),
        };
        setPomodoroLogs((prev) => [logEntry, ...prev]);
        const subjectName =
          subjects.find((s) => s.id === currentState.selectedSubjectId)?.name || 'Sesi Mandiri';
        pushActivity(
          'pomodoro_completed',
          `Sesi fokus ${settings.pomodoro.focusMinutes} menit selesai`,
          subjectName,
        );
        showToast({
          type: 'success',
          title: 'Sesi Fokus Selesai!',
          description: 'Saatnya beristirahat sejenak.',
        });

        const nextCount = currentState.completedFocusCount + 1;
        const nextPhase: PomodoroPhase =
          nextCount % settings.pomodoro.sessionsBeforeLongBreak === 0
            ? 'long_break'
            : 'short_break';

        return {
          ...currentState,
          phase: nextPhase,
          secondsLeft: getPhaseSeconds(nextPhase),
          isRunning: settings.pomodoro.autoStartBreaks,
          completedFocusCount: nextCount,
        };
      } else {
        showToast({
          type: 'info',
          title: 'Istirahat Selesai',
          description: 'Siap kembali ke sesi fokus berikutnya.',
        });
        return {
          ...currentState,
          phase: 'focus' as PomodoroPhase,
          secondsLeft: getPhaseSeconds('focus'),
          isRunning: false,
        };
      }
    },
    [getPhaseSeconds, pushActivity, settings.pomodoro, showToast, subjects],
  );

  useEffect(() => {
    if (!pomodoro.isRunning) return;
    const interval = window.setInterval(() => {
      setPomodoro((prev) => {
        if (!prev.isRunning) return prev;
        if (prev.secondsLeft <= 1) {
          return completePhase(prev);
        }
        return {...prev, secondsLeft: prev.secondsLeft - 1};
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [completePhase, pomodoro.isRunning]);

  // Keep document title updated when timer runs
  useEffect(() => {
    if (pomodoro.isRunning) {
      const m = String(Math.floor(pomodoro.secondsLeft / 60)).padStart(2, '0');
      const s = String(pomodoro.secondsLeft % 60).padStart(2, '0');
      const label = pomodoro.phase === 'focus' ? 'Fokus' : 'Istirahat';
      document.title = `${m}:${s} (${label}) — StudyFlow Pro`;
    } else {
      document.title = 'StudyFlow Pro — Manajemen Belajar & Produktivitas Pelajar';
    }
  }, [pomodoro.isRunning, pomodoro.secondsLeft, pomodoro.phase]);

  const startPomodoro = useCallback(() => {
    setPomodoro((prev) => ({...prev, isRunning: true}));
  }, []);

  const pausePomodoro = useCallback(() => {
    setPomodoro((prev) => ({...prev, isRunning: false}));
  }, []);

  const resetPomodoro = useCallback(() => {
    setPomodoro((prev) => ({
      ...prev,
      isRunning: false,
      secondsLeft: getPhaseSeconds(prev.phase),
    }));
  }, [getPhaseSeconds]);

  const switchPomodoroPhase = useCallback(
    (phase: PomodoroPhase) => {
      setPomodoro((prev) => ({
        ...prev,
        phase,
        isRunning: false,
        secondsLeft: getPhaseSeconds(phase),
      }));
    },
    [getPhaseSeconds],
  );

  const skipPomodoroPhase = useCallback(() => {
    setPomodoro((prev) => {
      const nextPhase: PomodoroPhase = prev.phase === 'focus' ? 'short_break' : 'focus';
      return {
        ...prev,
        phase: nextPhase,
        isRunning: false,
        secondsLeft: getPhaseSeconds(nextPhase),
      };
    });
  }, [getPhaseSeconds]);

  const setPomodoroSubject = useCallback((subjectId: string | null) => {
    setPomodoro((prev) => ({...prev, selectedSubjectId: subjectId}));
  }, []);

  const setPomodoroTask = useCallback((taskId: string | null) => {
    setPomodoro((prev) => ({...prev, selectedTaskId: taskId}));
  }, []);

  // Sync timer seconds if pomodoro settings change while idle
  useEffect(() => {
    setPomodoro((prev) => {
      if (prev.isRunning) return prev;
      return {
        ...prev,
        secondsLeft: getPhaseSeconds(prev.phase),
      };
    });
  }, [
    settings.pomodoro.focusMinutes,
    settings.pomodoro.shortBreakMinutes,
    settings.pomodoro.longBreakMinutes,
    getPhaseSeconds,
  ]);

  return (
    <StudyFlowContext.Provider
      value={{
        activePage,
        setActivePage,
        subjects,
        tasks,
        schedules,
        notes,
        goals,
        pomodoroLogs,
        activities,
        settings,
        toasts,
        confirmState,
        quickTaskModalOpen,
        quickTaskDefaultDate,
        openQuickTaskModal,
        closeQuickTaskModal,
        showToast,
        dismissToast,
        requestConfirm,
        closeConfirm,
        addSubject,
        updateSubject,
        deleteSubject,
        addTask,
        updateTask,
        toggleTaskStatus,
        deleteTask,
        clearCompletedTasks,
        addSchedule,
        updateSchedule,
        deleteSchedule,
        addNote,
        updateNote,
        deleteNote,
        addGoal,
        updateGoal,
        adjustGoalProgress,
        deleteGoal,
        setTheme,
        updateSettings,
        exportData,
        importData,
        resetToDemoData,
        clearAllData,
        pomodoro,
        startPomodoro,
        pausePomodoro,
        resetPomodoro,
        skipPomodoroPhase,
        switchPomodoroPhase,
        setPomodoroSubject,
        setPomodoroTask,
      }}
    >
      {children}
    </StudyFlowContext.Provider>
  );
};

export function useStudyFlow(): StudyFlowContextValue {
  const ctx = useContext(StudyFlowContext);
  if (!ctx) {
    throw new Error('useStudyFlow must be used inside StudyFlowProvider');
  }
  return ctx;
}
