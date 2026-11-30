import React from 'react';
import {
  BookOpen,
  CheckSquare,
  Clock,
  FileText,
  LayoutDashboard,
  Monitor,
  Moon,
  Plus,
  Settings,
  Sun,
} from 'lucide-react';
import {useStudyFlow} from '../context/StudyFlowContext';
import {PageId, ThemeMode} from '../types/studyflow';
import {PWAInstallButton} from './PWAComponents';

interface NavItem {
  id: PageId;
  label: string;
  icon: React.ComponentType<{className?: string}>;
}

export const NAV_ITEMS: NavItem[] = [
  {id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard},
  {id: 'tasks', label: 'Tasks', icon: CheckSquare},
  {id: 'schedule', label: 'Schedule', icon: Clock},
  {id: 'notes', label: 'Notes', icon: FileText},
  {id: 'settings', label: 'Settings', icon: Settings},
];

const THEME_LABELS: Record<ThemeMode, string> = {
  light: 'Terang',
  dark: 'Gelap',
  system: 'Sistem',
};

export const AppShell: React.FC<{children: React.ReactNode}> = ({children}) => {
  const {activePage, setActivePage, settings, setTheme, openQuickTaskModal, tasks} =
    useStudyFlow();

  const activeNav = NAV_ITEMS.find((n) => n.id === activePage) || NAV_ITEMS[0];
  const pendingTaskCount = tasks.filter((t) => t.status !== 'done').length;

  const cycleTheme = () => {
    const order: ThemeMode[] = ['light', 'dark', 'system'];
    const next = order[(order.indexOf(settings.theme) + 1) % order.length];
    setTheme(next);
  };

  const ThemeIcon =
    settings.theme === 'light' ? Sun : settings.theme === 'dark' ? Moon : Monitor;

  return (
    <div className="flex min-h-screen bg-[#FAFAFB] text-slate-900 dark:bg-[#0B0D11] dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-[220px] shrink-0 flex-col border-r border-slate-200 bg-white md:flex md:sticky md:top-0 md:h-screen dark:border-slate-800/90 dark:bg-[#101319]">
        <div className="flex h-14 items-center gap-2.5 border-b border-slate-200 px-4 dark:border-slate-800/90">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <BookOpen className="h-4 w-4" />
          </div>
          <span className="text-sm font-bold tracking-tight text-slate-900 whitespace-nowrap dark:text-slate-100">
            StudyFlow
          </span>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActivePage(item.id)}
                className={`flex w-full min-h-[40px] items-center justify-between rounded-lg px-3 py-2 text-[13px] font-medium transition-colors whitespace-nowrap ${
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
              </button>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-slate-200 p-3 dark:border-slate-800/90">
          <PWAInstallButton />
          <button
            type="button"
            onClick={cycleTheme}
            aria-label={`Ganti tema, saat ini ${THEME_LABELS[settings.theme]}`}
            className="flex w-full min-h-[38px] items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800/60"
          >
            <span className="flex items-center gap-2">
              <ThemeIcon className="h-3.5 w-3.5" />
              <span>Tema</span>
            </span>
            <span className="text-slate-400">{THEME_LABELS[settings.theme]}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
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
            <div className="md:hidden">
              <PWAInstallButton compact />
            </div>

            <button
              type="button"
              onClick={cycleTheme}
              title={`Tema: ${THEME_LABELS[settings.theme]}`}
              aria-label={`Mode tema: ${THEME_LABELS[settings.theme]}`}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 md:hidden dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ThemeIcon className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => openQuickTaskModal(null)}
              className="flex min-h-[38px] items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-700 whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4 shrink-0" />
              <span>Tugas</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-5 pb-24 md:px-6 md:py-6 md:pb-8">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation (5 pages directly) */}
      <nav
        aria-label="Navigasi mobile"
        className="pb-safe fixed right-0 bottom-0 left-0 z-40 grid h-16 grid-cols-5 items-center border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden dark:border-slate-800 dark:bg-[#101319]/95"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActivePage(item.id)}
              className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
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
      </nav>
    </div>
  );
};
