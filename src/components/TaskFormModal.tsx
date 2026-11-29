import React, {useEffect, useState} from 'react';
import {useStudyFlow} from '../context/StudyFlowContext';
import {toISODate} from '../lib/dateUtils';
import {Task, TaskPriority, TaskStatus} from '../types/studyflow';
import {CustomSelect} from './CustomSelect';
import {Modal} from './Modal';
import {SubjectPicker} from './SubjectPicker';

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
  const [description, setDescription] = useState('');
  const [subjectId, setSubjectId] = useState<string | null>(null);
  const [customSubjectName, setCustomSubjectName] = useState<string | undefined>(undefined);
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [dueDate, setDueDate] = useState(toISODate(new Date()));
  const [dueTime, setDueTime] = useState('');
  const [estimatedMinutes, setEstimatedMinutes] = useState('45');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description);
      setSubjectId(editingTask.subjectId);
      setCustomSubjectName(editingTask.customSubjectName);
      setPriority(editingTask.priority);
      setStatus(editingTask.status);
      setDueDate(editingTask.dueDate);
      setDueTime(editingTask.dueTime || '');
      setEstimatedMinutes(String(editingTask.estimatedMinutes));
    } else {
      setTitle('');
      setDescription('');
      setSubjectId(subjects[0]?.id || null);
      setCustomSubjectName(undefined);
      setPriority('medium');
      setStatus('todo');
      setDueDate(defaultDate || toISODate(new Date()));
      setDueTime('');
      setEstimatedMinutes('45');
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
      setError('Tanggal tenggat wajib dipilih.');
      return;
    }
    const mins = Math.max(5, Math.min(600, Number(estimatedMinutes) || 30));

    const payload = {
      title: trimmed,
      description: description.trim(),
      subjectId,
      customSubjectName: subjectId ? undefined : customSubjectName,
      priority,
      status,
      dueDate,
      dueTime: dueTime || undefined,
      estimatedMinutes: mins,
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
      title={editingTask ? 'Edit Tugas' : 'Tambah Tugas Baru'}
      subtitle="Atur detail, prioritas, dan tenggat waktu tugas belajar."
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
            placeholder="Contoh: Selesaikan Soal Latihan Bab 5"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            autoFocus
          />
        </div>

        <div>
          <label
            htmlFor="task-desc"
            className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Deskripsi / Catatan
          </label>
          <textarea
            id="task-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Detail materi, halaman buku, atau kriteria penilaian..."
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Mata Pelajaran
            </label>
            <SubjectPicker
              subjectId={subjectId}
              customSubjectName={customSubjectName}
              onChange={(next) => {
                setSubjectId(next.subjectId);
                setCustomSubjectName(next.customSubjectName);
              }}
              emptyLabel="Umum / Tanpa Mapel"
              label="Pilih Mata Pelajaran"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Prioritas
            </label>
            <CustomSelect
              value={priority}
              onChange={(val) => setPriority(val as TaskPriority)}
              label="Pilih Prioritas"
              options={[
                {value: 'high', label: 'Tinggi', colorDot: '#DC2626'},
                {value: 'medium', label: 'Sedang', colorDot: '#D97706'},
                {value: 'low', label: 'Rendah', colorDot: '#64748B'},
              ]}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label
              htmlFor="task-date"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Tanggal Tenggat *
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
            <label
              htmlFor="task-time"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Jam (Opsional)
            </label>
            <input
              id="task-time"
              type="time"
              value={dueTime}
              onChange={(e) => setDueTime(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="task-est"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Estimasi (Menit)
            </label>
            <input
              id="task-est"
              type="number"
              min={5}
              max={600}
              step={5}
              value={estimatedMinutes}
              onChange={(e) => setEstimatedMinutes(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
            Status Pengerjaan
          </label>
          <div className="grid grid-cols-3 gap-1.5 rounded-lg bg-slate-100 p-1 dark:bg-slate-800/80">
            {(
              [
                {value: 'todo', label: 'Belum Mulai'},
                {value: 'in_progress', label: 'Dikerjakan'},
                {value: 'done', label: 'Selesai'},
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setStatus(opt.value)}
                className={`min-h-[36px] rounded-md px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  status === opt.value
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-[#12151C] dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Batal
          </button>
          <button
            type="submit"
            className="min-h-[40px] rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-700"
          >
            {editingTask ? 'Simpan Perubahan' : 'Simpan Tugas'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
