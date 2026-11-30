import React, {useMemo, useState} from 'react';
import {Check, Pencil, Plus, Search, Trash2} from 'lucide-react';
import {TaskFormModal} from '../components/TaskFormModal';
import {useStudyFlow} from '../context/StudyFlowContext';
import {formatShortDate, isOverdueISO, isTodayISO} from '../lib/dateUtils';
import {Task, TaskPriority} from '../types/studyflow';

const PRIORITY_LABELS: Record<TaskPriority, string> = {
  high: 'Tinggi',
  medium: 'Sedang',
  low: 'Rendah',
};

export const TasksPage: React.FC = () => {
  const {
    tasks,
    subjects,
    toggleTaskStatus,
    deleteTask,
    clearCompletedTasks,
    requestConfirm,
  } = useStudyFlow();

  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'done'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks
      .filter((t) => {
        if (filter === 'active' && t.status === 'done') return false;
        if (filter === 'done' && t.status !== 'done') return false;
        if (q) {
          const subjectName = subjects.find((s) => s.id === t.subjectId)?.name || t.customSubjectName || '';
          const hay = `${t.title} ${t.description} ${subjectName}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.status === 'done' && b.status !== 'done') return 1;
        if (a.status !== 'done' && b.status === 'done') return -1;
        return a.dueDate.localeCompare(b.dueDate);
      });
  }, [tasks, subjects, searchQuery, filter]);

  const handleDelete = (task: Task) => {
    requestConfirm({
      title: 'Hapus Tugas',
      message: `Hapus tugas "${task.title}"?`,
      confirmLabel: 'Hapus',
      onConfirm: () => deleteTask(task.id),
    });
  };

  const getSubject = (id: string | null) => subjects.find((s) => s.id === id);

  const activeCount = tasks.filter((t) => t.status !== 'done').length;
  const doneCount = tasks.filter((t) => t.status === 'done').length;

  const handleClearCompleted = () => {
    if (doneCount === 0) return;
    requestConfirm({
      title: 'Bersihkan Tugas Selesai',
      message: `Hapus ${doneCount} tugas yang sudah selesai? Tindakan ini tidak dapat dibatalkan.`,
      confirmLabel: 'Bersihkan',
      variant: 'danger',
      onConfirm: clearCompletedTasks,
    });
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Tugas
          </h2>
          <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {activeCount} aktif · {doneCount} selesai
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {doneCount > 0 && (
            <button
              type="button"
              onClick={handleClearCompleted}
              className="flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-[#12151C] dark:text-slate-300 dark:hover:border-red-900/60 dark:hover:bg-red-950/40 dark:hover:text-red-400"
            >
              <Trash2 className="h-3.5 w-3.5 shrink-0" />
              <span>Bersihkan yang Selesai</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setEditingTask(null);
              setModalOpen(true);
            }}
            className="flex min-h-[38px] items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-700 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4 shrink-0" />
            <span>Tambah</span>
          </button>
        </div>
      </div>

      {/* Search & Simple Tabs */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari tugas..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-800 dark:bg-[#12151C] dark:text-slate-100"
          />
        </div>

        <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1 sm:w-auto dark:bg-slate-800/80">
          {(
            [
              {id: 'all', label: 'Semua'},
              {id: 'active', label: 'Aktif'},
              {id: 'done', label: 'Selesai'},
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[34px] rounded-md px-3.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                filter === tab.id
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-[#12151C] dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Task List */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#12151C]">
        {filteredTasks.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {tasks.length === 0 ? 'Belum ada tugas' : 'Tidak ada tugas ditemukan'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {filteredTasks.map((task) => {
              const subject = getSubject(task.subjectId);
              const subjectName = subject?.name || task.customSubjectName;
              const isDone = task.status === 'done';
              const overdue = !isDone && isOverdueISO(task.dueDate);
              const dueToday = !isDone && isTodayISO(task.dueDate);

              return (
                <div
                  key={task.id}
                  className="flex items-start justify-between gap-3 px-4 py-3 transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/25"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <button
                      type="button"
                      onClick={() => toggleTaskStatus(task.id)}
                      aria-label={isDone ? 'Tandai belum selesai' : 'Tandai selesai'}
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        isDone
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-slate-300 text-transparent hover:border-indigo-500 dark:border-slate-600'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>

                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-medium ${
                          isDone
                            ? 'text-slate-400 line-through dark:text-slate-500'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {task.title}
                      </p>
                      {task.description && (
                        <p className="mt-0.5 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                          {task.description}
                        </p>
                      )}
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400">
                        {subjectName && (
                          <>
                            <span>{subjectName}</span>
                            <span aria-hidden="true">·</span>
                          </>
                        )}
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
                            ? `Terlewat ${formatShortDate(task.dueDate)}`
                            : dueToday
                              ? 'Hari ini'
                              : formatShortDate(task.dueDate)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            task.priority === 'high'
                              ? 'font-medium text-red-600 dark:text-red-400'
                              : ''
                          }
                        >
                          {PRIORITY_LABELS[task.priority]}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTask(task);
                        setModalOpen(true);
                      }}
                      aria-label={`Edit ${task.title}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(task)}
                      aria-label={`Hapus ${task.title}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <TaskFormModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        editingTask={editingTask}
      />
    </div>
  );
};
