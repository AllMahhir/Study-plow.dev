import React, {useEffect, useState} from 'react';
import {useStudyFlow} from '../context/StudyFlowContext';
import {toISODate} from '../lib/dateUtils';
import {Task, TaskPriority} from '../types/studyflow';
import {Modal} from './Modal';

interface TaskFormModalProps {
  open: boolean;
  onClose: () => void;
  editingTask?: Task | null;
  defaultDate?: string | null;
}

export const TaskFormModal: React.FC<TaskFormModalProps> = ({
  open,
  onClose,
  editingTask,
  defaultDate,
}) => {
  const {subjects, addTask, updateTask} = useStudyFlow();

  const [title, setTitle] = useState('');
  const [subjectText, setSubjectText] = useState('');
  const [dueDate, setDueDate] = useState(toISODate(new Date()));
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingTask) {
      const existingSub = subjects.find((s) => s.id === editingTask.subjectId);
      setTitle(editingTask.title);
      setSubjectText(existingSub?.name || editingTask.customSubjectName || '');
      setDueDate(editingTask.dueDate);
      setPriority(editingTask.priority);
      setDescription(editingTask.description);
    } else {
      setTitle('');
      setSubjectText('');
      setDueDate(defaultDate || toISODate(new Date()));
      setPriority('medium');
      setDescription('');
    }
    setError('');
  }, [open, editingTask, defaultDate, subjects]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Judul tugas wajib diisi.');
      return;
    }
    if (!dueDate) {
      setError('Tanggal wajib diisi.');
      return;
    }

    const trimmedSub = subjectText.trim();
    const matchedSub = trimmedSub
      ? subjects.find((s) => s.name.toLowerCase() === trimmedSub.toLowerCase())
      : undefined;

    const payload = {
      title: trimmed,
      description: description.trim(),
      subjectId: matchedSub ? matchedSub.id : null,
      customSubjectName: matchedSub ? undefined : trimmedSub || undefined,
      priority,
      status: editingTask ? editingTask.status : ('todo' as const),
      dueDate,
      estimatedMinutes: editingTask ? editingTask.estimatedMinutes : 30,
    };

    if (editingTask) {
      updateTask(editingTask.id, payload);
    } else {
      addTask(payload);
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingTask ? 'Edit Tugas' : 'Tambah Tugas'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="task-title"
            className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Judul Tugas *
          </label>
          <input
            id="task-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError('');
            }}
            placeholder="Contoh: Kerjakan latihan bab 5"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            autoFocus
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="task-date"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Tenggat *
            </label>
            <input
              id="task-date"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Prioritas
            </label>
            <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800/80">
              {(
                [
                  {value: 'low', label: 'Rendah'},
                  {value: 'medium', label: 'Sedang'},
                  {value: 'high', label: 'Tinggi'},
                ] as const
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setPriority(opt.value)}
                  className={`min-h-[34px] rounded-md px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    priority === opt.value
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-[#12151C] dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="task-subject"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Mata Pelajaran (Opsional)
            </label>
            <input
              id="task-subject"
              type="text"
              value={subjectText}
              onChange={(e) => setSubjectText(e.target.value)}
              placeholder="Contoh: Matematika"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="task-desc"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Catatan (Opsional)
            </label>
            <input
              id="task-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detail singkat..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[38px] rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Batal
          </button>
          <button
            type="submit"
            className="min-h-[38px] rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-700"
          >
            Simpan
          </button>
        </div>
      </form>
    </Modal>
  );
};
