import React, {useEffect, useMemo, useState} from 'react';
import {Clock, MapPin, Pencil, Plus, Trash2} from 'lucide-react';
import {Modal} from '../components/Modal';
import {useStudyFlow} from '../context/StudyFlowContext';
import {DAY_NAMES_ID, DAY_SHORT_ID, getDurationMinutes, isScheduleOngoing} from '../lib/dateUtils';
import {ScheduleBlock} from '../types/studyflow';

export const SchedulePage: React.FC = () => {
  const {
    schedules,
    subjects,
    addSchedule,
    updateSchedule,
    deleteSchedule,
    requestConfirm,
  } = useStudyFlow();

  const [viewMode, setViewMode] = useState<'week' | 'day'>('week');
  const [selectedDay, setSelectedDay] = useState<number>(() => new Date().getDay());
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBlock, setEditingBlock] = useState<ScheduleBlock | null>(null);

  // Form state: mapel, hari, jam, dan opsional
  const [subjectName, setSubjectName] = useState('');
  const [dayOfWeek, setDayOfWeek] = useState<number>(1);
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('09:30');
  const [location, setLocation] = useState('');
  const [title, setTitle] = useState('');
  const [formError, setFormError] = useState('');

  const orderedDays = [1, 2, 3, 4, 5, 6, 0];

  const getSubject = (id: string | null) => subjects.find((s) => s.id === id);

  const getBlockDisplay = (block: ScheduleBlock) => {
    const subject = getSubject(block.subjectId);
    const primaryTitle = subject?.name || block.customSubjectName || block.title || 'Mata Pelajaran';
    const trimmedTitle = block.title.trim();
    const optionalTopic =
      trimmedTitle && trimmedTitle.toLowerCase() !== primaryTitle.toLowerCase()
        ? trimmedTitle
        : '';
    return {primaryTitle, optionalTopic};
  };

  // Suggested subjects from existing schedule entries or initial subjects
  const subjectSuggestions = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const sch of schedules) {
      const name = getSubject(sch.subjectId)?.name || sch.customSubjectName;
      if (name && !seen.has(name.toLowerCase())) {
        seen.add(name.toLowerCase());
        list.push(name);
      }
    }
    for (const sub of subjects) {
      if (!seen.has(sub.name.toLowerCase())) {
        seen.add(sub.name.toLowerCase());
        list.push(sub.name);
      }
    }
    return list.slice(0, 6);
  }, [schedules, subjects]);

  useEffect(() => {
    if (!modalOpen) return;
    if (editingBlock) {
      const existingSub = getSubject(editingBlock.subjectId);
      setSubjectName(existingSub?.name || editingBlock.customSubjectName || editingBlock.title);
      setDayOfWeek(editingBlock.dayOfWeek);
      setStartTime(editingBlock.startTime);
      setEndTime(editingBlock.endTime);
      setLocation(editingBlock.location);
      setTitle(
        existingSub?.name || editingBlock.customSubjectName ? editingBlock.title : '',
      );
    } else {
      setSubjectName('');
      setDayOfWeek(selectedDay);
      setStartTime('08:00');
      setEndTime('09:30');
      setLocation('');
      setTitle('');
    }
    setFormError('');
  }, [modalOpen, editingBlock, selectedDay]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedSubject = subjectName.trim();
    if (!trimmedSubject) {
      setFormError('Nama mata pelajaran wajib diisi.');
      return;
    }
    if (!startTime || !endTime || getDurationMinutes(startTime, endTime) <= 0) {
      setFormError('Jam selesai harus lebih lambat dari jam mulai.');
      return;
    }

    const matchedSubject = subjects.find(
      (s) => s.name.toLowerCase() === trimmedSubject.toLowerCase(),
    );

    const payload = {
      title: title.trim(),
      subjectId: matchedSubject ? matchedSubject.id : null,
      customSubjectName: matchedSubject ? undefined : trimmedSubject,
      dayOfWeek,
      startTime,
      endTime,
      location: location.trim(),
      notes: '',
    };

    if (editingBlock) {
      updateSchedule(editingBlock.id, payload);
    } else {
      addSchedule(payload);
    }
    setModalOpen(false);
    setEditingBlock(null);
  };

  const handleDelete = (block: ScheduleBlock) => {
    const {primaryTitle} = getBlockDisplay(block);
    requestConfirm({
      title: 'Hapus Jadwal',
      message: `Hapus "${primaryTitle}" pada hari ${DAY_NAMES_ID[block.dayOfWeek]}?`,
      confirmLabel: 'Hapus',
      onConfirm: () => deleteSchedule(block.id),
    });
  };

  const visibleDays = viewMode === 'week' ? orderedDays : [selectedDay];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Jadwal Pelajaran
          </h2>
          <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {schedules.length} pelajaran terjadwal
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800/80">
            <button
              type="button"
              onClick={() => setViewMode('week')}
              className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                viewMode === 'week'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-[#12151C] dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Mingguan
            </button>
            <button
              type="button"
              onClick={() => setViewMode('day')}
              className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                viewMode === 'day'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-[#12151C] dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Harian
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingBlock(null);
              setModalOpen(true);
            }}
            className="flex min-h-[38px] items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-700 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah</span>
          </button>
        </div>
      </div>

      {/* Day selector when in daily view */}
      {viewMode === 'day' && (
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {orderedDays.map((dow) => (
            <button
              key={dow}
              type="button"
              onClick={() => setSelectedDay(dow)}
              className={`min-h-[36px] rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                selectedDay === dow
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#12151C] dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {DAY_NAMES_ID[dow]}
            </button>
          ))}
        </div>
      )}

      {/* Days Grid */}
      <div
        className={`grid gap-4 ${
          viewMode === 'week' ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3' : 'grid-cols-1'
        }`}
      >
        {visibleDays.map((dow) => {
          const dayBlocks = schedules
            .filter((s) => s.dayOfWeek === dow)
            .sort((a, b) => a.startTime.localeCompare(b.startTime));
          const isToday = now.getDay() === dow;

          return (
            <section
              key={dow}
              className="flex flex-col rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#12151C]"
            >
              <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {DAY_NAMES_ID[dow]}
                  </h3>
                  {isToday && (
                    <span className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
                      · Hari Ini
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDay(dow);
                    setEditingBlock(null);
                    setModalOpen(true);
                  }}
                  aria-label={`Tambah jadwal ${DAY_NAMES_ID[dow]}`}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              {dayBlocks.length === 0 ? (
                <div className="flex flex-1 items-center justify-center px-4 py-8 text-center">
                  <p className="text-xs text-slate-400 dark:text-slate-500">Kosong</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {dayBlocks.map((block) => {
                    const {primaryTitle, optionalTopic} = getBlockDisplay(block);
                    const meta = [optionalTopic, block.notes].filter(Boolean).join(' · ');
                    const ongoing = isScheduleOngoing(block.dayOfWeek, block.startTime, block.endTime, now);

                    return (
                      <div
                        key={block.id}
                        className={`flex items-start justify-between gap-3 px-4 py-3 transition-colors ${
                          ongoing
                            ? 'bg-indigo-50/75 dark:bg-indigo-950/35'
                            : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/25'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div
                            className={`flex flex-wrap items-center gap-1.5 font-mono text-xs tabular-nums ${
                              ongoing
                                ? 'font-medium text-indigo-600 dark:text-indigo-400'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            <Clock className="h-3 w-3 shrink-0" />
                            <span>
                              {block.startTime} – {block.endTime}
                            </span>
                            {ongoing && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-sans font-semibold text-indigo-600 dark:text-indigo-400">
                                  Sedang berlangsung
                                </span>
                              </>
                            )}
                          </div>
                          <p className="mt-1 truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                            {primaryTitle}
                          </p>
                          {(meta || block.location) && (
                            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400">
                              {meta && <span>{meta}</span>}
                              {block.location && (
                                <span className="inline-flex items-center gap-1">
                                  <MapPin className="h-3 w-3" />
                                  <span>{block.location}</span>
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingBlock(block);
                              setModalOpen(true);
                            }}
                            aria-label={`Edit ${primaryTitle}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(block)}
                            aria-label={`Hapus ${primaryTitle}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Add/Edit Schedule Modal */}
      <Modal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingBlock(null);
        }}
        title={editingBlock ? 'Edit Jadwal Pelajaran' : 'Tambah Jadwal Pelajaran'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
              {formError}
            </div>
          )}

          <div>
            <label
              htmlFor="sch-subject"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Mata Pelajaran *
            </label>
            <input
              id="sch-subject"
              type="text"
              value={subjectName}
              onChange={(e) => {
                setSubjectName(e.target.value);
                if (formError) setFormError('');
              }}
              placeholder="Contoh: Matematika / Bahasa Inggris"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              autoFocus
            />
            {subjectSuggestions.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {subjectSuggestions.map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => {
                      setSubjectName(name);
                      if (formError) setFormError('');
                    }}
                    className="rounded-md border border-slate-200 px-2 py-1 text-[11px] text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    {name}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Hari *
            </label>
            <div className="grid grid-cols-7 gap-1">
              {orderedDays.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDayOfWeek(d)}
                  className={`min-h-[36px] rounded-lg border text-xs font-medium transition-colors ${
                    dayOfWeek === d
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {DAY_SHORT_ID[d]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="sch-start"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Jam Mulai *
              </label>
              <input
                id="sch-start"
                type="time"
                value={startTime}
                onChange={(e) => {
                  setStartTime(e.target.value);
                  if (formError) setFormError('');
                }}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="sch-end"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Jam Selesai *
              </label>
              <input
                id="sch-end"
                type="time"
                value={endTime}
                onChange={(e) => {
                  setEndTime(e.target.value);
                  if (formError) setFormError('');
                }}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 border-t border-slate-200 pt-3.5 sm:grid-cols-2 dark:border-slate-800">
            <div>
              <label
                htmlFor="sch-loc"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Ruangan (Opsional)
              </label>
              <input
                id="sch-loc"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Contoh: Ruang 204"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="sch-title"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Keterangan (Opsional)
              </label>
              <input
                id="sch-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Praktikum / Materi"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                setModalOpen(false);
                setEditingBlock(null);
              }}
              className="min-h-[38px] rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-[38px] rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
            >
              Simpan
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
