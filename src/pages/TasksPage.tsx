import React, {useMemo, useState} from 'react';
import {Check, Pencil, Plus, Search, Trash2} from 'lucide-react';
import {CustomSelect} from '../components/CustomSelect';
import {TaskFormModal} from '../components/TaskFormModal';
import {useStudyFlow} from '../context/StudyFlowContext';
import {formatShortDate, isOverdueISO, isTodayISO} from '../lib/dateUtils';
import {Task, TaskPriority, TaskStatus} from '../types/studyflow';

const PRIORITY_LABELS: Record<TaskPriority, string> = {
  high: 'Tinggi',
  medium: 'Sedang',
  low: 'Rendah',
};

const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'Belum Mulai',
  in_progress: 'Dikerjakan',
  done: 'Selesai',
};

export const TasksPage: React.FC = () => {
  const {tasks, subjects, toggleTaskStatus, deleteTask, requestConfirm} = useStudyFlow();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | TaskStatus>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | TaskPriority>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'dueDate' | 'priority' | 'recent'>('dueDate');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const priorityRank: Record<TaskPriority, number> = {high: 0, medium: 1, low: 2};

    return tasks
      .filter((t) => {
        if (statusFilter === 'active' && t.status === 'done') return false;
        if (
          statusFilter !== 'all' &&
          statusFilter !== 'active' &&
          t.status !== statusFilter
        ) {
          return false;
        }
        if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
        if (subjectFilter !== 'all' && (t.subjectId || 'none') !== subjectFilter) return false;
        if (q) {
          const hay = `${t.title} ${t.description}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'dueDate') {
          if (a.status === 'done' && b.status !== 'done') return 1;
          if (a.status !== 'done' && b.status === 'done') return -1;
          return a.dueDate.localeCompare(b.dueDate);
        }
        if (sortBy === 'priority') {
          return priorityRank[a.priority] - priorityRank[b.priority];
        }
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [tasks, searchQuery, statusFilter, priorityFilter, subjectFilter, sortBy]);

  const handleDelete = (task: Task) => {
    requestConfirm({
      title: 'Hapus Tugas',
      message: `Apakah Anda yakin ingin menghapus tugas "${task.title}"? Tindakan ini tidak dapat dibatalkan.`,
      confirmLabel: 'Hapus Tugas',
      onConfirm: () => deleteTask(task.id),
    });
  };

  const getSubject = (id: string | null) => subjects.find((s) => s.id === id);

  const activeCount = tasks.filter((t) => t.status !== 'done').length;
  const doneCount = tasks.filter((t) => t.status === 'done').length;

  return (
    <div className="space-y-5">
      {/* Header & Summary */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Daftar Tugas
          </h2>
          <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {activeCount} tugas aktif · {doneCount} selesai · {tasks.length} total
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingTask(null);
            setModalOpen(true);
          }}
          className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-700 whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah Tugas</span>
        </button>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#12151C]">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul atau detail tugas..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:bg-slate-900"
            />
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 md:col-span-7">
            <CustomSelect
              ariaLabel="Filter prioritas"
              compact
              value={priorityFilter}
              onChange={(val) => setPriorityFilter(val as 'all' | TaskPriority)}
              options={[
                {value: 'all', label: 'Semua Prioritas'},
                {value: 'high', label: 'Prioritas Tinggi', colorDot: '#DC2626'},
                {value: 'medium', label: 'Prioritas Sedang', colorDot: '#D97706'},
                {value: 'low', label: 'Prioritas Rendah', colorDot: '#64748B'},
              ]}
            />

            <CustomSelect
              ariaLabel="Filter mata pelajaran"
              compact
              value={subjectFilter}
              onChange={(val) => setSubjectFilter(val)}
              options={[
                {value: 'all', label: 'Semua Mapel'},
                {value: 'none', label: 'Umum / Manual'},
                ...subjects.map((sub) => ({
                  value: sub.id,
                  label: sub.name,
                  colorDot: sub.color,
                })),
              ]}
            />

            <CustomSelect
              ariaLabel="Urutkan tugas"
              compact
              value={sortBy}
              onChange={(val) => setSortBy(val as 'dueDate' | 'priority' | 'recent')}
              options={[
                {value: 'dueDate', label: 'Urut: Deadline'},
                {value: 'priority', label: 'Urut: Prioritas'},
                {value: 'recent', label: 'Urut: Terbaru'},
              ]}
            />
          </div>
        </div>

        {/* Status Segmented Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-100 p-1 dark:bg-slate-800/70">
          {(
            [
              {id: 'all', label: 'Semua'},
              {id: 'active', label: 'Belum Selesai'},
              {id: 'todo', label: 'Belum Mulai'},
              {id: 'in_progress', label: 'Dikerjakan'},
              {id: 'done', label: 'Selesai'},
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                statusFilter === tab.id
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
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              {tasks.length === 0
                ? 'Belum ada tugas tercatat'
                : 'Tidak ada tugas yang cocok dengan filter'}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {tasks.length === 0
                ? 'Tambahkan tugas pertama Anda untuk mulai mengatur prioritas belajar.'
                : 'Coba ubah kata kunci pencarian atau setel ulang filter.'}
            </p>
            {tasks.length === 0 && (
              <button
                type="button"
                onClick={() => {
                  setEditingTask(null);
                  setModalOpen(true);
                }}
                className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" />
                <span>Tambah Tugas Pertama</span>
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {filteredTasks.map((task) => {
              const subject = getSubject(task.subjectId);
              const isDone = task.status === 'done';
              const overdue = !isDone && isOverdueISO(task.dueDate);
              const dueToday = !isDone && isTodayISO(task.dueDate);

              return (
                <div
                  key={task.id}
                  className="flex flex-col gap-3 px-4 py-3.5 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between sm:px-5 dark:hover:bg-slate-800/25"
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
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                        {(subject || task.customSubjectName) && (
                          <>
                            <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                              {subject && (
                                <span
                                  className="inline-block h-2 w-2 rounded-xs"
                                  style={{backgroundColor: subject.color}}
                                />
                              )}
                              <span>{subject ? subject.name : task.customSubjectName}</span>
                            </span>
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
                              ? `Hari ini${task.dueTime ? ` ${task.dueTime}` : ''}`
                              : `${formatShortDate(task.dueDate)}${task.dueTime ? ` ${task.dueTime}` : ''}`}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            task.priority === 'high'
                              ? 'font-medium text-red-600 dark:text-red-400'
                              : task.priority === 'medium'
                                ? 'font-medium text-amber-600 dark:text-amber-400'
                                : 'text-slate-500 dark:text-slate-400'
                          }
                        >
                          Prioritas {PRIORITY_LABELS[task.priority]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{task.estimatedMinutes} mnt</span>
                      </div>
                    </div>
                  </div>

                  {/* Row Actions */}
                  <div className="flex items-center justify-end gap-1.5 pl-8 sm:pl-0 shrink-0">
                    <CustomSelect
                      ariaLabel={`Ubah status ${task.title}`}
                      compact
                      className="w-32"
                      value={task.status}
                      onChange={(val) => toggleTaskStatus(task.id, val as TaskStatus)}
                      options={[
                        {value: 'todo', label: STATUS_LABELS.todo},
                        {value: 'in_progress', label: STATUS_LABELS.in_progress},
                        {value: 'done', label: STATUS_LABELS.done},
                      ]}
                    />

                    <button
                      type="button"
                      onClick={() => {
                        setEditingTask(task);
                        setModalOpen(true);
                      }}
                      aria-label={`Edit ${task.title}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(task)}
                      aria-label={`Hapus ${task.title}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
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
