import React, {useEffect, useMemo, useState} from 'react';
import {Clock, MapPin, Pencil, Plus, Trash2} from 'lucide-react';
import {CustomSelect} from '../components/CustomSelect';
import {Modal} from '../components/Modal';
import {SubjectPicker} from '../components/SubjectPicker';
import {useStudyFlow} from '../context/StudyFlowContext';
import {DAY_NAMES_ID, formatMinutesHuman, getDurationMinutes} from '../lib/dateUtils';
import {ScheduleBlock} from '../types/studyflow';

export const SchedulePage: React.FC = () => {
  const {
    schedules,
    subjects,
    settings,
    addSchedule,
    updateSchedule,
    deleteSchedule,
    requestConfirm,
  } = useStudyFlow();

  const [viewMode, setViewMode] = useState<'week' | 'day'>('week');
  const [selectedDay, setSelectedDay] = useState<number>(() => new Date().getDay());

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBlock, setEditingBlock] = useState<ScheduleBlock | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState<string | null>(null);
  const [customSubjectName, setCustomSubjectName] = useState<string | undefined>(undefined);
  const [dayOfWeek, setDayOfWeek] = useState<number>(1);
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('09:30');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  const orderedDays = useMemo(() => {
    const base = [0, 1, 2, 3, 4, 5, 6];
    if (settings.weekStartsOnMonday) {
      return [1, 2, 3, 4, 5, 6, 0];
    }
    return base;
  }, [settings.weekStartsOnMonday]);

  const totalWeeklyMinutes = useMemo(
    () =>
      schedules.reduce(
        (acc, s) => acc + getDurationMinutes(s.startTime, s.endTime),
        0,
      ),
    [schedules],
  );

  const getSubject = (id: string | null) => subjects.find((s) => s.id === id);

  const getBlockDisplay = (block: ScheduleBlock) => {
    const subject = getSubject(block.subjectId);
    const subjectName = subject?.name || block.customSubjectName || '';
    const primaryTitle = subjectName || block.title || 'Mata Pelajaran';
    const trimmedTitle = block.title.trim();
    const optionalTopic =
      trimmedTitle && trimmedTitle.toLowerCase() !== primaryTitle.toLowerCase()
        ? trimmedTitle
        : '';
    return {subject, primaryTitle, optionalTopic};
  };

  useEffect(() => {
    if (!modalOpen) return;
    if (editingBlock) {
      setTitle(editingBlock.title);
      setSubjectId(editingBlock.subjectId);
      setCustomSubjectName(editingBlock.customSubjectName);
      setDayOfWeek(editingBlock.dayOfWeek);
      setStartTime(editingBlock.startTime);
      setEndTime(editingBlock.endTime);
      setLocation(editingBlock.location);
      setNotes(editingBlock.notes);
    } else {
      setTitle('');
      setSubjectId(subjects[0]?.id || null);
      setCustomSubjectName(undefined);
      setDayOfWeek(selectedDay);
      setStartTime('08:00');
      setEndTime('09:30');
      setLocation('');
      setNotes('');
    }
    setFormError('');
  }, [modalOpen, editingBlock, selectedDay, subjects]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const hasSubject = Boolean(subjectId || customSubjectName?.trim());
    if (!hasSubject && !title.trim()) {
      setFormError('Pilih atau tulis mata pelajaran terlebih dahulu.');
      return;
    }
    if (!startTime || !endTime || getDurationMinutes(startTime, endTime) <= 0) {
      setFormError('Jam selesai harus lebih lambat daripada jam mulai.');
      return;
    }

    const payload = {
      title: title.trim(),
      subjectId,
      customSubjectName: subjectId ? undefined : customSubjectName?.trim() || undefined,
      dayOfWeek,
      startTime,
      endTime,
      location: location.trim(),
      notes: notes.trim(),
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
      title: 'Hapus Jadwal Pelajaran',
      message: `Hapus jadwal "${primaryTitle}" pada hari ${DAY_NAMES_ID[block.dayOfWeek]}?`,
      confirmLabel: 'Hapus',
      onConfirm: () => deleteSchedule(block.id),
    });
  };

  const visibleDays = viewMode === 'week' ? orderedDays : [selectedDay];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Jadwal Pelajaran
          </h2>
          <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {schedules.length} pelajaran terjadwal · Total {formatMinutesHuman(totalWeeklyMinutes)}{' '}
            per minggu
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
            className="flex min-h-[40px] items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-700 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Jadwal</span>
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
              className={`min-h-[38px] rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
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

      {/* Days Grid / List */}
      <div
        className={`grid gap-4 ${
          viewMode === 'week' ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3' : 'grid-cols-1'
        }`}
      >
        {visibleDays.map((dow) => {
          const dayBlocks = schedules
            .filter((s) => s.dayOfWeek === dow)
            .sort((a, b) => a.startTime.localeCompare(b.startTime));
          const dayTotalMins = dayBlocks.reduce(
            (acc, b) => acc + getDurationMinutes(b.startTime, b.endTime),
            0,
          );
          const isToday = new Date().getDay() === dow;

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
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                    {dayTotalMins > 0 ? formatMinutesHuman(dayTotalMins) : 'Kosong'}
                  </span>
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
              </div>

              {dayBlocks.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center px-4 py-8 text-center">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Belum ada jadwal pelajaran.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {dayBlocks.map((block) => {
                    const {subject, primaryTitle, optionalTopic} = getBlockDisplay(block);
                    const duration = getDurationMinutes(block.startTime, block.endTime);

                    return (
                      <div
                        key={block.id}
                        className="flex items-start justify-between gap-3 px-4 py-3 transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/25"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300">
                            <Clock className="h-3.5 w-3.5 text-slate-400" />
                            <span>
                              {block.startTime} – {block.endTime}
                            </span>
                            <span className="text-slate-400">({formatMinutesHuman(duration)})</span>
                          </div>
                          <div className="mt-1 flex items-center gap-2">
                            {subject && (
                              <span
                                className="inline-block h-2.5 w-2.5 shrink-0 rounded-xs"
                                style={{backgroundColor: subject.color}}
                              />
                            )}
                            <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                              {primaryTitle}
                            </p>
                          </div>
                          {(optionalTopic || block.location) && (
                            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                              {optionalTopic && <span>{optionalTopic}</span>}
                              {block.location && (
                                <>
                                  {optionalTopic && <span aria-hidden="true">·</span>}
                                  <span className="inline-flex items-center gap-1">
                                    <MapPin className="h-3 w-3" />
                                    <span>{block.location}</span>
                                  </span>
                                </>
                              )}
                            </div>
                          )}
                          {block.notes && (
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                              {block.notes}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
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
        subtitle="Pilih mata pelajaran dan atur jam pelajaran. Kolom lainnya bersifat opsional."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
              {formError}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Mata Pelajaran *
            </label>
            <SubjectPicker
              subjectId={subjectId}
              customSubjectName={customSubjectName}
              onChange={(next) => {
                setSubjectId(next.subjectId);
                setCustomSubjectName(next.customSubjectName);
                if (formError) setFormError('');
              }}
              emptyLabel="Pilih atau tulis mata pelajaran..."
              label="Pilih Mata Pelajaran"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Hari *
            </label>
            <CustomSelect
              value={String(dayOfWeek)}
              onChange={(val) => setDayOfWeek(Number(val))}
              label="Pilih Hari"
              options={orderedDays.map((d) => ({
                value: String(d),
                label: DAY_NAMES_ID[d],
              }))}
            />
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

          <div className="space-y-3 border-t border-slate-200 pt-3.5 dark:border-slate-800">
            <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase dark:text-slate-500">
              Opsional
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="sch-title"
                  className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Topik / Keterangan
                </label>
                <input
                  id="sch-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Bab Integral / Praktikum"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="sch-loc"
                  className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Lokasi / Ruangan
                </label>
                <input
                  id="sch-loc"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Contoh: Ruang 204 / Lab"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="sch-notes"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Catatan
              </label>
              <input
                id="sch-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Perlengkapan, pengajar, atau catatan tambahan..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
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
              className="min-h-[40px] rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-[40px] rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
            >
              {editingBlock ? 'Simpan Perubahan' : 'Simpan Jadwal'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
