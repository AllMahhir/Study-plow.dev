import React, {useEffect, useMemo, useState} from 'react';
import {CheckCircle2, Minus, Pencil, Plus, Target, Trash2} from 'lucide-react';
import {Modal} from '../components/Modal';
import {SubjectPicker} from '../components/SubjectPicker';
import {useStudyFlow} from '../context/StudyFlowContext';
import {addDays, formatShortDate, toISODate} from '../lib/dateUtils';
import {StudyGoal} from '../types/studyflow';

export const StudyGoalsPage: React.FC = () => {
  const {
    goals,
    subjects,
    addGoal,
    updateGoal,
    adjustGoalProgress,
    deleteGoal,
    requestConfirm,
  } = useStudyFlow();

  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'completed'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<StudyGoal | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [subjectId, setSubjectId] = useState<string | null>(null);
  const [customSubjectName, setCustomSubjectName] = useState<string | undefined>(undefined);
  const [currentValue, setCurrentValue] = useState('0');
  const [targetValue, setTargetValue] = useState('10');
  const [unit, setUnit] = useState('bab');
  const [deadline, setDeadline] = useState(toISODate(addDays(new Date(), 7)));
  const [error, setError] = useState('');

  const filteredGoals = useMemo(() => {
    return goals.filter((g) => {
      const done = g.currentValue >= g.targetValue && g.targetValue > 0;
      if (filterStatus === 'active' && done) return false;
      if (filterStatus === 'completed' && !done) return false;
      return true;
    });
  }, [goals, filterStatus]);

  useEffect(() => {
    if (!modalOpen) return;
    if (editingGoal) {
      setTitle(editingGoal.title);
      setDescription(editingGoal.description);
      setSubjectId(editingGoal.subjectId);
      setCustomSubjectName(editingGoal.customSubjectName);
      setCurrentValue(String(editingGoal.currentValue));
      setTargetValue(String(editingGoal.targetValue));
      setUnit(editingGoal.unit);
      setDeadline(editingGoal.deadline);
    } else {
      setTitle('');
      setDescription('');
      setSubjectId(null);
      setCustomSubjectName(undefined);
      setCurrentValue('0');
      setTargetValue('10');
      setUnit('soal');
      setDeadline(toISODate(addDays(new Date(), 7)));
    }
    setError('');
  }, [modalOpen, editingGoal]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Judul target belajar wajib diisi.');
      return;
    }
    const targetNum = Math.max(1, Number(targetValue) || 1);
    const currentNum = Math.max(0, Math.min(targetNum, Number(currentValue) || 0));

    const payload = {
      title: title.trim(),
      description: description.trim(),
      subjectId,
      customSubjectName: subjectId ? undefined : customSubjectName,
      currentValue: currentNum,
      targetValue: targetNum,
      unit: unit.trim() || 'unit',
      deadline,
    };

    if (editingGoal) {
      updateGoal(editingGoal.id, payload);
    } else {
      addGoal(payload);
    }
    setModalOpen(false);
    setEditingGoal(null);
  };

  const handleDelete = (goal: StudyGoal) => {
    requestConfirm({
      title: 'Hapus Target Belajar',
      message: `Hapus target "${goal.title}"?`,
      confirmLabel: 'Hapus',
      onConfirm: () => deleteGoal(goal.id),
    });
  };

  const getSubject = (id: string | null) => subjects.find((s) => s.id === id);

  const completedCount = goals.filter((g) => g.currentValue >= g.targetValue).length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Target Belajar
          </h2>
          <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {completedCount} tercapai dari {goals.length} target belajar
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800/80">
            {(
              [
                {id: 'all', label: 'Semua'},
                {id: 'active', label: 'Aktif'},
                {id: 'completed', label: 'Tercapai'},
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterStatus(tab.id)}
                className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  filterStatus === tab.id
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-[#12151C] dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingGoal(null);
              setModalOpen(true);
            }}
            className="flex min-h-[40px] items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-700 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Target</span>
          </button>
        </div>
      </div>

      {/* Goals Grid */}
      {filteredGoals.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center dark:border-slate-800 dark:bg-[#12151C]">
          <Target className="mx-auto h-8 w-8 text-slate-300 dark:text-slate-600" />
          <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-200">
            Belum ada target belajar
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Tetapkan target belajar terukur seperti jumlah bab, soal latihan, atau jam fokus.
          </p>
          <button
            type="button"
            onClick={() => {
              setEditingGoal(null);
              setModalOpen(true);
            }}
            className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            <span>Buat Target Pertama</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredGoals.map((goal) => {
            const subject = getSubject(goal.subjectId);
            const pct = Math.min(
              100,
              Math.round((goal.currentValue / Math.max(1, goal.targetValue)) * 100),
            );
            const isDone = goal.currentValue >= goal.targetValue;

            return (
              <article
                key={goal.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#12151C]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        {isDone && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        )}
                        <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {goal.title}
                        </h3>
                      </div>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {subject ? subject.name : goal.customSubjectName || 'Target Umum'} · Tenggat{' '}
                        <span className="tabular-nums">{formatShortDate(goal.deadline)}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingGoal(goal);
                          setModalOpen(true);
                        }}
                        aria-label={`Edit ${goal.title}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(goal)}
                        aria-label={`Hapus ${goal.title}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {goal.description && (
                    <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {goal.description}
                    </p>
                  )}

                  {/* Progress Bar */}
                  <div className="mt-4">
                    <div className="mb-1.5 flex items-baseline justify-between">
                      <span className="font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {goal.currentValue} / {goal.targetValue} {goal.unit}
                      </span>
                      <span
                        className={`font-mono text-xs font-semibold tabular-nums ${
                          isDone
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-indigo-600 dark:text-indigo-400'
                        }`}
                      >
                        {pct}%
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isDone ? 'bg-emerald-600' : 'bg-indigo-600'
                        }`}
                        style={{width: `${pct}%`}}
                      />
                    </div>
                  </div>
                </div>

                {/* Quick Progress Stepper */}
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800/80">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {isDone ? 'Target tercapai' : 'Perbarui progress cepat'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => adjustGoalProgress(goal.id, -1)}
                      disabled={goal.currentValue <= 0}
                      aria-label="Kurangi 1"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => adjustGoalProgress(goal.id, 1)}
                      disabled={goal.currentValue >= goal.targetValue}
                      aria-label="Tambah 1"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-700 transition-colors hover:bg-indigo-100 disabled:opacity-40 dark:border-indigo-900/60 dark:bg-indigo-950/50 dark:text-indigo-300"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Goal Form Modal */}
      <Modal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingGoal(null);
        }}
        title={editingGoal ? 'Edit Target Belajar' : 'Tambah Target Belajar'}
        subtitle="Tetapkan sasaran belajar yang terukur dengan batas waktu yang jelas."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="goal-title"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Judul Target *
            </label>
            <input
              id="goal-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="Contoh: Selesaikan 25 Soal Algoritma Graf"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              autoFocus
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
                emptyLabel="Target Umum"
                label="Pilih Mata Pelajaran"
              />
            </div>

            <div>
              <label
                htmlFor="goal-deadline"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Tenggat Waktu
              </label>
              <input
                id="goal-deadline"
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="goal-cur"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Capaian Saat Ini
              </label>
              <input
                id="goal-cur"
                type="number"
                min={0}
                value={currentValue}
                onChange={(e) => setCurrentValue(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="goal-target"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Target Total *
              </label>
              <input
                id="goal-target"
                type="number"
                min={1}
                value={targetValue}
                onChange={(e) => setTargetValue(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="goal-unit"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Satuan
              </label>
              <input
                id="goal-unit"
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="soal / bab / jam"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="goal-desc"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Deskripsi / Strategi
            </label>
            <textarea
              id="goal-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Catatan cara mencapai target ini..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                setModalOpen(false);
                setEditingGoal(null);
              }}
              className="min-h-[40px] rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-[40px] rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
            >
              {editingGoal ? 'Simpan Perubahan' : 'Simpan Target'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
