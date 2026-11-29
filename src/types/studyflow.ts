export type PageId =
  | 'dashboard'
  | 'tasks'
  | 'calendar'
  | 'schedule'
  | 'subjects'
  | 'notes'
  | 'goals'
  | 'analytics'
  | 'pomodoro'
  | 'settings';

export type ThemeMode = 'light' | 'dark' | 'system';

export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskStatus = 'todo' | 'in_progress' | 'done';

export interface Subject {
  id: string;
  name: string;
  code: string;
  category: string;
  color: string;
  instructor: string;
  targetHoursPerWeek: number;
  description: string;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  subjectId: string | null;
  customSubjectName?: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string; // YYYY-MM-DD
  dueTime?: string; // HH:mm
  estimatedMinutes: number;
  createdAt: string;
  completedAt?: string;
}

export interface ScheduleBlock {
  id: string;
  title: string;
  subjectId: string | null;
  customSubjectName?: string;
  dayOfWeek: number; // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  location: string;
  notes: string;
}

export type NoteCategory = 'Ringkasan Materi' | 'Latihan Soal' | 'Referensi' | 'Ide Proyek' | 'Lainnya';

export interface Note {
  id: string;
  title: string;
  content: string;
  subjectId: string | null;
  customSubjectName?: string;
  category: NoteCategory;
  pinned: boolean;
  updatedAt: string;
  createdAt: string;
}

export interface StudyGoal {
  id: string;
  title: string;
  description: string;
  subjectId: string | null;
  customSubjectName?: string;
  currentValue: number;
  targetValue: number;
  unit: string;
  deadline: string; // YYYY-MM-DD
  createdAt: string;
  completedAt?: string;
}

export type PomodoroPhase = 'focus' | 'short_break' | 'long_break';

export interface PomodoroSettings {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  sessionsBeforeLongBreak: number;
  autoStartBreaks: boolean;
  soundEnabled: boolean;
}

export interface PomodoroSessionLog {
  id: string;
  date: string; // YYYY-MM-DD
  durationMinutes: number;
  phase: PomodoroPhase;
  subjectId: string | null;
  taskId: string | null;
  completedAt: string;
}

export type ActivityType =
  | 'task_created'
  | 'task_completed'
  | 'note_saved'
  | 'goal_updated'
  | 'goal_completed'
  | 'pomodoro_completed'
  | 'subject_created'
  | 'schedule_created';

export interface ActivityItem {
  id: string;
  type: ActivityType;
  title: string;
  detail: string;
  timestamp: string;
}

export interface UserProfile {
  name: string;
  institution: string;
  major: string;
  dailyFocusTargetMinutes: number;
}

export interface AppSettings {
  theme: ThemeMode;
  weekStartsOnMonday: boolean;
  enableNotifications: boolean;
  profile: UserProfile;
  pomodoro: PomodoroSettings;
}

export interface StudyFlowBackup {
  version: number;
  exportedAt: string;
  subjects: Subject[];
  tasks: Task[];
  schedules: ScheduleBlock[];
  notes: Note[];
  goals: StudyGoal[];
  pomodoroLogs: PomodoroSessionLog[];
  activities: ActivityItem[];
  settings: AppSettings;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}
