import React, {useState} from 'react';
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  CheckSquare,
  Clock,
  FileText,
  LayoutDashboard,
  Menu,
  Monitor,
  Moon,
  Plus,
  Settings,
  Sun,
  Target,
  Timer,
  X,
} from 'lucide-react';
import {useStudyFlow} from '../context/StudyFlowContext';
import {PageId, ThemeMode} from '../types/studyflow';
import {PWAInstallButton} from './PWAComponents';

interface NavItem {
  id: PageId;
  label: string;
  group: 'Utama' | 'Belajar' | 'Wawasan';
  icon: React.ComponentType<{className?: string}>;
}

export const NAV_ITEMS: NavItem[] = [
  {id: 'dashboard', label: 'Dashboard', group: 'Utama', icon: LayoutDashboard},
  {id: 'tasks', label: 'Tasks', group: 'Utama', icon: CheckSquare},
  {id: 'calendar', label: 'Calendar', group: 'Utama', icon: CalendarDays},
  {id: 'schedule', label: 'Schedule', group: 'Utama', icon: Clock},
  {id: 'subjects', label: 'Subjects', group: 'Belajar', icon: BookOpen},
  {id: 'notes', label: 'Notes', group: 'Belajar', icon: FileText},
  {id: 'goals', label: 'Study Goals', group: 'Belajar', icon: Target},
  {id: 'pomodoro', label: 'Pomodoro', group: 'Belajar', icon: Timer},
  {id: 'analytics', label: 'Analytics', group: 'Wawasan', icon: BarChart3},
  {id: 'settings', label: 'Settings', group: 'Wawasan', icon: Settings},
];

const MOBILE_PRIMARY_TABS: PageId[] = ['dashboard', 'tasks', 'schedule', 'pomodoro'];

const THEME_LABELS: Record<ThemeMode, string> = {
  light: 'Terang',
  dark: 'Gelap',
  system: 'Sistem',
};

export const AppShell: React.FC<{children: React.ReactNode}> = ({children}) => {
  const {
    activePage,
    setActivePage,
    settings,
    setTheme,
    openQuickTaskModal,
    pomodoro,
    tasks,
  } = useStudyFlow();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeNav = NAV_ITEMS.find((n) => n.id === activePage) || NAV_ITEMS[0];
  const pendingTaskCount = tasks.filter((t) => t.status !== 'done').length;

  const cycleTheme = () => {
    const order: ThemeMode[] = ['light', 'dark', 'system'];
    const next = order[(order.indexOf(settings.theme) + 1) % order.length];
    setTheme(next);
  };

  const ThemeIcon =
    settings.theme === 'light' ? Sun : settings.theme === 'dark' ? Moon : Monitor;

  const pomMins = String(Math.floor(pomodoro.secondsLeft / 60)).padStart(2, '0');
  const pomSecs = String(pomodoro.secondsLeft % 60).padStart(2, '0');

  return (
    <div className="flex min-h-screen bg-[#FAFAFB] text-slate-900 dark:bg-[#0B0D11] dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-[252px] shrink-0 flex-col border-r border-slate-200 bg-white md:flex md:sticky md:top-0 md:h-screen dark:border-slate-800/90 dark:bg-[#101319]">
        {/* Brand */}
        <div className="flex h-14 items-center gap-2.5 border-b border-slate-200 px-4 dark:border-slate-800/90">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <BookOpen className="h-4 w-4" />
          </div>
          <span className="text-sm font-bold tracking-tight text-slate-900 whitespace-nowrap dark:text-slate-100">
            StudyFlow Pro
          </span>
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Navigasi utama">
          {(['Utama', 'Belajar', 'Wawasan'] as const).map((group) => {
            const items = NAV_ITEMS.filter((item) => item.group === group);
            return (
              <div key={group} className="mb-5 last:mb-0">
                <p className="mb-1.5 px-2.5 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                  {group}
                </p>
                <div className="space-y-0.5">
                  {items.map((item) => {
                    const Icon = item.icon;
                    const isActive = activePage === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActivePage(item.id)}
                        className={`flex w-full min-h-[38px] items-center justify-between rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors whitespace-nowrap ${
                          isActive
                            ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                            : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 truncate">
                          <Icon className="h-4 w-4 shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.id === 'tasks' && pendingTaskCount > 0 && (
                          <span className="font-mono text-[11px] tabular-nums text-slate-400 dark:text-slate-500">
                            {pendingTaskCount}
                          </span>
                        )}
                        {item.id === 'pomodoro' && pomodoro.isRunning && (
                          <span className="font-mono text-[11px] font-semibold tabular-nums text-indigo-600 dark:text-indigo-400">
                            {pomMins}:{pomSecs}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="space-y-2 border-t border-slate-200 p-3 dark:border-slate-800/90">
          <PWAInstallButton />
          <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 px-2.5 py-2 dark:border-slate-800">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-slate-900 dark:text-slate-100">
                {settings.profile.name}
              </p>
              <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                {settings.profile.institution}
              </p>
            </div>
            <button
              type="button"
              onClick={cycleTheme}
              title={`Tema: ${THEME_LABELS[settings.theme]} (klik untuk ganti)`}
              aria-label={`Ganti tema, saat ini ${THEME_LABELS[settings.theme]}`}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <ThemeIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar (3-zone contract) */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md md:px-6 dark:border-slate-800/90 dark:bg-[#101319]/90">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-indigo-600 text-white md:hidden">
              <BookOpen className="h-3.5 w-3.5" />
            </span>
            <h1 className="truncate text-sm font-semibold tracking-tight text-slate-900 sm:text-base dark:text-slate-100">
              {activeNav.label}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {pomodoro.isRunning && activePage !== 'pomodoro' && (
              <button
                type="button"
                onClick={() => setActivePage('pomodoro')}
                className="hidden items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 font-mono text-xs font-medium tabular-nums text-indigo-700 transition-colors hover:bg-indigo-100 sm:flex dark:border-indigo-900/60 dark:bg-indigo-950/50 dark:text-indigo-300"
              >
                <Timer className="h-3.5 w-3.5" />
                <span>
                  {pomMins}:{pomSecs}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={cycleTheme}
              title={`Tema: ${THEME_LABELS[settings.theme]}`}
              aria-label={`Mode tema: ${THEME_LABELS[settings.theme]}`}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 md:hidden dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ThemeIcon className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => openQuickTaskModal(null)}
              className="flex min-h-[40px] items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-700 whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4 shrink-0" />
              <span>Tugas Baru</span>
            </button>
          </div>
        </header>

        {/* Scrollable Workspace Content */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 pb-24 md:px-6 md:py-6 md:pb-8">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navigasi mobile"
        className="pb-safe fixed right-0 bottom-0 left-0 z-40 grid h-16 grid-cols-5 items-center border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden dark:border-slate-800 dark:bg-[#101319]/95"
      >
        {MOBILE_PRIMARY_TABS.map((id) => {
          const item = NAV_ITEMS.find((n) => n.id === id)!;
          const Icon = item.icon;
          const isActive = activePage === id && !mobileMenuOpen;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                setActivePage(id);
                setMobileMenuOpen(false);
              }}
              className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors ${
                isActive
                  ? 'text-indigo-600 dark:text-indigo-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors ${
            mobileMenuOpen || !MOBILE_PRIMARY_TABS.includes(activePage)
              ? 'text-indigo-600 dark:text-indigo-400'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          <span>Menu</span>
        </button>
      </nav>

      {/* Mobile Drawer Sheet for all 10 pages */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-35 bg-slate-950/45 backdrop-blur-xs md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="fixed right-0 bottom-16 left-0 max-h-[75vh] overflow-y-auto rounded-t-2xl border-t border-slate-200 bg-white p-4 shadow-xl dark:border-slate-800 dark:bg-[#12151C]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-300 dark:bg-slate-700" />
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Semua Halaman StudyFlow Pro
              </p>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Tema: {THEME_LABELS[settings.theme]}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActivePage(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex min-h-[44px] items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-colors ${
                      isActive
                        ? 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-900/60 dark:bg-indigo-950/60 dark:text-indigo-300'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-3">
              <PWAInstallButton />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
