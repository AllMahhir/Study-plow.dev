import React, {useEffect, useMemo, useState} from 'react';
import {BookOpen, Pencil, Plus, Search, Trash2} from 'lucide-react';
import {Modal} from '../components/Modal';
import {useStudyFlow} from '../context/StudyFlowContext';
import {formatMinutesHuman, getDurationMinutes} from '../lib/dateUtils';
import {Subject} from '../types/studyflow';

const SUBJECT_COLORS = [
  '#4F46E5',
  '#0D9488',
  '#D97706',
  '#E11D48',
  '#0284C7',
  '#7C3AED',
  '#059669',
  '#EA580C',
];

const DEFAULT_CATEGORIES = [
  'Sains & Matematika',
  'Teknologi & Pemrograman',
  'Bahasa & Humaniora',
  'Proyek & Praktikum',
  'Umum',
];

export const SubjectsPage: React.FC = () => {
  const {
    subjects,
    tasks,
    schedules,
    notes,
    addSubject,
    updateSubject,
    deleteSubject,
    requestConfirm,
  } = useStudyFlow();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [category, setCategory] = useState(DEFAULT_CATEGORIES[0]);
  const [color, setColor] = useState(SUBJECT_COLORS[0]);
  const [instructor, setInstructor] = useState('');
  const [targetHoursPerWeek, setTargetHoursPerWeek] = useState('4');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const categories = useMemo(() => {
    const set = new Set<string>(subjects.map((s) => s.category).filter(Boolean));
    return Array.from(set);
  }, [subjects]);

  const filteredSubjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return subjects.filter((s) => {
      if (selectedCategory !== 'all' && s.category !== selectedCategory) return false;
      if (q) {
        const hay = `${s.name} ${s.code} ${s.instructor} ${s.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [subjects, selectedCategory, searchQuery]);

  // Group subjects by category for organized display
  const groupedSubjects = useMemo(() => {
    const map = new Map<string, Subject[]>();
    filteredSubjects.forEach((s) => {
      const cat = s.category || 'Lainnya';
      const arr = map.get(cat) || [];
      arr.push(s);
      map.set(cat, arr);
    });
    return Array.from(map.entries());
  }, [filteredSubjects]);

  useEffect(() => {
    if (!modalOpen) return;
    if (editingSubject) {
      setName(editingSubject.name);
      setCode(editingSubject.code);
      setCategory(editingSubject.category);
      setColor(editingSubject.color);
      setInstructor(editingSubject.instructor);
      setTargetHoursPerWeek(String(editingSubject.targetHoursPerWeek));
      setDescription(editingSubject.description);
    } else {
      setName('');
      setCode('');
      setCategory(DEFAULT_CATEGORIES[0]);
      setColor(SUBJECT_COLORS[subjects.length % SUBJECT_COLORS.length]);
      setInstructor('');
      setTargetHoursPerWeek('4');
      setDescription('');
    }
    setError('');
  }, [modalOpen, editingSubject, subjects.length]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Nama mata pelajaran wajib diisi.');
      return;
    }

    const payload = {
      name: name.trim(),
      code: code.trim().toUpperCase(),
      category: category.trim() || 'Umum',
      color,
      instructor: instructor.trim(),
      targetHoursPerWeek: Math.max(1, Math.min(40, Number(targetHoursPerWeek) || 3)),
      description: description.trim(),
    };

    if (editingSubject) {
      updateSubject(editingSubject.id, payload);
    } else {
      addSubject(payload);
    }
    setModalOpen(false);
    setEditingSubject(null);
  };

  const handleDelete = (sub: Subject) => {
    requestConfirm({
      title: 'Hapus Mata Pelajaran',
      message: `Hapus "${sub.name}"? Tugas dan catatan terkait akan tetap disimpan sebagai kategori Umum.`,
      confirmLabel: 'Hapus',
      onConfirm: () => deleteSubject(sub.id),
    });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Mata Pelajaran
          </h2>
          <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {subjects.length} mata pelajaran dalam {categories.length} kelompok
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingSubject(null);
            setModalOpen(true);
          }}
          className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-700 whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah Mapel</span>
        </button>
      </div>

      {/* Search & Category Filter */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#12151C]">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari mata pelajaran, kode, atau pengajar..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>

        <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1 dark:bg-slate-800/80">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
              selectedCategory === 'all'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-[#12151C] dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            Semua
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-[#12151C] dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grouped Subject Cards */}
      {groupedSubjects.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center dark:border-slate-800 dark:bg-[#12151C]">
          <BookOpen className="mx-auto h-8 w-8 text-slate-300 dark:text-slate-600" />
          <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-200">
            Belum ada mata pelajaran
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Kelompokkan mata pelajaran agar tugas, jadwal, dan catatan lebih terstruktur.
          </p>
          <button
            type="button"
            onClick={() => {
              setEditingSubject(null);
              setModalOpen(true);
            }}
            className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Mata Pelajaran</span>
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedSubjects.map(([groupName, groupItems]) => (
            <section key={groupName} className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {groupName} · {groupItems.length}
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {groupItems.map((sub) => {
                  const subTasks = tasks.filter((t) => t.subjectId === sub.id);
                  const pendingCount = subTasks.filter((t) => t.status !== 'done').length;
                  const subNotesCount = notes.filter((n) => n.subjectId === sub.id).length;
                  const scheduledMinutes = schedules
                    .filter((s) => s.subjectId === sub.id)
                    .reduce((acc, s) => acc + getDurationMinutes(s.startTime, s.endTime), 0);

                  return (
                    <article
                      key={sub.id}
                      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-[#12151C] dark:hover:border-slate-700"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span
                              className="h-3.5 w-3.5 shrink-0 rounded-sm"
                              style={{backgroundColor: sub.color}}
                            />
                            <div className="min-w-0">
                              <h4 className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                                {sub.name}
                              </h4>
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                {sub.code || 'Tanpa Kode'}
                                {sub.instructor ? ` · ${sub.instructor}` : ''}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-0.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingSubject(sub);
                                setModalOpen(true);
                              }}
                              aria-label={`Edit ${sub.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(sub)}
                              aria-label={`Hapus ${sub.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        {sub.description && (
                          <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                            {sub.description}
                          </p>
                        )}
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-slate-100 pt-3 text-xs tabular-nums text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
                        <span>{pendingCount} tugas aktif</span>
                        <span aria-hidden="true">·</span>
                        <span>{subNotesCount} catatan</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {scheduledMinutes > 0
                            ? `${formatMinutesHuman(scheduledMinutes)}/mgg`
                            : `Target ${sub.targetHoursPerWeek}j/mgg`}
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Add/Edit Subject Modal */}
      <Modal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingSubject(null);
        }}
        title={editingSubject ? 'Edit Mata Pelajaran' : 'Tambah Mata Pelajaran'}
        subtitle="Kelompokkan mata pelajaran agar lebih mudah dipantau."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="sub-name"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Nama Mata Pelajaran *
              </label>
              <input
                id="sub-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Contoh: Kalkulus Lanjut"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                autoFocus
              />
            </div>

            <div>
              <label
                htmlFor="sub-code"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Kode
              </label>
              <input
                id="sub-code"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="MA102"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 font-mono text-sm uppercase text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="sub-category"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Kelompok / Kategori
              </label>
              <input
                id="sub-category"
                list="subject-category-suggestions"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Pilih atau ketik kelompok baru"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <datalist id="subject-category-suggestions">
                {Array.from(new Set([...DEFAULT_CATEGORIES, ...categories])).map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </div>

            <div>
              <label
                htmlFor="sub-hours"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Target Belajar (Jam/Minggu)
              </label>
              <input
                id="sub-hours"
                type="number"
                min={1}
                max={40}
                value={targetHoursPerWeek}
                onChange={(e) => setTargetHoursPerWeek(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="sub-instructor"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Dosen / Guru Pengampu
            </label>
            <input
              id="sub-instructor"
              type="text"
              value={instructor}
              onChange={(e) => setInstructor(e.target.value)}
              placeholder="Contoh: Prof. Ratna Sari"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Warna Penanda
            </label>
            <div className="flex flex-wrap gap-2">
              {SUBJECT_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  aria-label={`Pilih warna ${c}`}
                  className={`h-8 w-8 rounded-lg transition-transform ${
                    color === c
                      ? 'ring-2 ring-slate-900 ring-offset-2 dark:ring-white dark:ring-offset-[#12151C]'
                      : 'hover:scale-105'
                  }`}
                  style={{backgroundColor: c}}
                />
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="sub-desc"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Silabus / Ringkasan Materi
            </label>
            <textarea
              id="sub-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Topik utama yang dipelajari pada mata pelajaran ini..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                setModalOpen(false);
                setEditingSubject(null);
              }}
              className="min-h-[40px] rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-[40px] rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
            >
              {editingSubject ? 'Simpan Perubahan' : 'Simpan Mapel'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
