import React, {useEffect, useMemo, useState} from 'react';
import {ArrowLeft, FileText, Pin, Plus, Save, Search, Trash2} from 'lucide-react';
import {CustomSelect} from '../components/CustomSelect';
import {SubjectPicker} from '../components/SubjectPicker';
import {useStudyFlow} from '../context/StudyFlowContext';
import {formatRelativeTime} from '../lib/dateUtils';
import {Note, NoteCategory} from '../types/studyflow';

const NOTE_CATEGORIES: NoteCategory[] = [
  'Ringkasan Materi',
  'Latihan Soal',
  'Referensi',
  'Ide Proyek',
  'Lainnya',
];

export const NotesPage: React.FC = () => {
  const {notes, subjects, addNote, updateNote, deleteNote, requestConfirm, showToast} =
    useStudyFlow();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | NoteCategory>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(notes[0]?.id || null);
  const [mobileEditing, setMobileEditing] = useState(false);

  // Draft editor state
  const [draftTitle, setDraftTitle] = useState('');
  const [draftContent, setDraftContent] = useState('');
  const [draftSubjectId, setDraftSubjectId] = useState<string | null>(null);
  const [draftCustomSubjectName, setDraftCustomSubjectName] = useState<string | undefined>(
    undefined,
  );
  const [draftCategory, setDraftCategory] = useState<NoteCategory>('Ringkasan Materi');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...notes]
      .filter((n) => {
        if (categoryFilter !== 'all' && n.category !== categoryFilter) return false;
        if (subjectFilter !== 'all' && (n.subjectId || 'none') !== subjectFilter) return false;
        if (q) {
          const hay = `${n.title} ${n.content} ${n.category}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.updatedAt.localeCompare(a.updatedAt);
      });
  }, [notes, searchQuery, categoryFilter, subjectFilter]);

  const activeNote = useMemo(
    () => notes.find((n) => n.id === selectedNoteId) || null,
    [notes, selectedNoteId],
  );

  useEffect(() => {
    if (activeNote) {
      setDraftTitle(activeNote.title);
      setDraftContent(activeNote.content);
      setDraftSubjectId(activeNote.subjectId);
      setDraftCustomSubjectName(activeNote.customSubjectName);
      setDraftCategory(activeNote.category);
      setHasUnsavedChanges(false);
    }
  }, [activeNote?.id]);

  // Auto-select first note if selected was deleted
  useEffect(() => {
    if (selectedNoteId && !notes.some((n) => n.id === selectedNoteId)) {
      setSelectedNoteId(notes[0]?.id || null);
      setMobileEditing(false);
    }
  }, [notes, selectedNoteId]);

  const handleCreateNote = () => {
    const created = addNote({
      title: 'Catatan Baru',
      content: '',
      subjectId: subjectFilter !== 'all' && subjectFilter !== 'none' ? subjectFilter : subjects[0]?.id || null,
      category: categoryFilter !== 'all' ? categoryFilter : 'Ringkasan Materi',
      pinned: false,
    });
    setSelectedNoteId(created.id);
    setMobileEditing(true);
  };

  const handleSave = () => {
    if (!activeNote) return;
    if (!draftTitle.trim()) {
      showToast({type: 'error', title: 'Judul catatan tidak boleh kosong'});
      return;
    }
    updateNote(activeNote.id, {
      title: draftTitle.trim(),
      content: draftContent,
      subjectId: draftSubjectId,
      customSubjectName: draftSubjectId ? undefined : draftCustomSubjectName,
      category: draftCategory,
    });
    setHasUnsavedChanges(false);
    showToast({type: 'success', title: 'Catatan disimpan'});
  };

  const handleTogglePin = (note: Note) => {
    updateNote(note.id, {pinned: !note.pinned});
  };

  const handleDelete = (note: Note) => {
    requestConfirm({
      title: 'Hapus Catatan',
      message: `Hapus catatan "${note.title}"? Tindakan ini tidak dapat dibatalkan.`,
      confirmLabel: 'Hapus Catatan',
      onConfirm: () => deleteNote(note.id),
    });
  };

  const getSubject = (id: string | null) => subjects.find((s) => s.id === id);

  const wordCount = draftContent.trim() ? draftContent.trim().split(/\s+/).length : 0;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Catatan Belajar
          </h2>
          <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {notes.length} catatan tersimpan · Kelompokkan per mata pelajaran & kategori
          </p>
        </div>
        <button
          type="button"
          onClick={handleCreateNote}
          className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-700 whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Catatan Baru</span>
        </button>
      </div>

      {/* Master-Detail Split Layout */}
      <div className="grid min-h-[540px] grid-cols-1 overflow-hidden rounded-xl border border-slate-200 bg-white lg:grid-cols-12 dark:border-slate-800 dark:bg-[#12151C]">
        {/* Left List Pane */}
        <div
          className={`flex flex-col border-b border-slate-200 lg:col-span-4 lg:border-r lg:border-b-0 dark:border-slate-800 ${
            mobileEditing ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div className="space-y-2.5 border-b border-slate-200 p-3.5 dark:border-slate-800">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari catatan..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2 pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <CustomSelect
                ariaLabel="Filter kategori catatan"
                compact
                value={categoryFilter}
                onChange={(val) => setCategoryFilter(val as 'all' | NoteCategory)}
                options={[
                  {value: 'all', label: 'Semua Kategori'},
                  ...NOTE_CATEGORIES.map((c) => ({value: c, label: c})),
                ]}
              />

              <CustomSelect
                ariaLabel="Filter mapel catatan"
                compact
                value={subjectFilter}
                onChange={(val) => setSubjectFilter(val)}
                options={[
                  {value: 'all', label: 'Semua Mapel'},
                  {value: 'none', label: 'Umum / Manual'},
                  ...subjects.map((s) => ({
                    value: s.id,
                    label: s.name,
                    colorDot: s.color,
                  })),
                ]}
              />
            </div>
          </div>

          <div className="flex-1 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800/80">
            {filteredNotes.length === 0 ? (
              <div className="px-4 py-12 text-center">
                <FileText className="mx-auto h-7 w-7 text-slate-300 dark:text-slate-600" />
                <p className="mt-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                  Tidak ada catatan
                </p>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  Buat catatan baru untuk merangkum materi pelajaran Anda.
                </p>
              </div>
            ) : (
              filteredNotes.map((note) => {
                const subject = getSubject(note.subjectId);
                const isSelected = note.id === selectedNoteId;
                return (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => {
                      if (hasUnsavedChanges && activeNote) {
                        updateNote(activeNote.id, {
                          title: draftTitle.trim() || activeNote.title,
                          content: draftContent,
                          subjectId: draftSubjectId,
                          customSubjectName: draftSubjectId ? undefined : draftCustomSubjectName,
                          category: draftCategory,
                        });
                      }
                      setSelectedNoteId(note.id);
                      setMobileEditing(true);
                    }}
                    className={`w-full px-4 py-3 text-left transition-colors ${
                      isSelected
                        ? 'bg-indigo-50/70 dark:bg-indigo-950/35'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/30'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                        {note.title}
                      </p>
                      {note.pinned && (
                        <Pin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
                      )}
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                      {note.content || 'Belum ada isi catatan...'}
                    </p>
                    <div className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-400 dark:text-slate-500">
                      <span>
                        {subject ? subject.code || subject.name : note.customSubjectName || 'Umum'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{note.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{formatRelativeTime(note.updatedAt)}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Editor Pane */}
        <div
          className={`flex flex-col lg:col-span-8 ${
            mobileEditing ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {!activeNote ? (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
              <FileText className="h-10 w-10 text-slate-300 dark:text-slate-700" />
              <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-200">
                Pilih atau Buat Catatan
              </p>
              <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
                Pilih catatan dari daftar di samping atau buat catatan baru untuk mulai menulis.
              </p>
              <button
                type="button"
                onClick={handleCreateNote}
                className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" />
                <span>Buat Catatan Baru</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-1 flex-col">
              {/* Editor Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMobileEditing(false)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 lg:hidden dark:border-slate-700 dark:text-slate-300"
                    aria-label="Kembali ke daftar catatan"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>

                  <div className="w-44 sm:w-52">
                    <SubjectPicker
                      subjectId={draftSubjectId}
                      customSubjectName={draftCustomSubjectName}
                      onChange={(next) => {
                        setDraftSubjectId(next.subjectId);
                        setDraftCustomSubjectName(next.customSubjectName);
                        setHasUnsavedChanges(true);
                      }}
                      emptyLabel="Umum"
                      label="Pilih Mata Pelajaran"
                      compact
                    />
                  </div>

                  <div className="w-40">
                    <CustomSelect
                      ariaLabel="Pilih kategori catatan"
                      compact
                      value={draftCategory}
                      onChange={(val) => {
                        setDraftCategory(val as NoteCategory);
                        setHasUnsavedChanges(true);
                      }}
                      options={NOTE_CATEGORIES.map((c) => ({value: c, label: c}))}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleTogglePin(activeNote)}
                    aria-label={activeNote.pinned ? 'Lepas sematan' : 'Sematkan catatan'}
                    className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                      activeNote.pinned
                        ? 'border-indigo-200 bg-indigo-50 text-indigo-600 dark:border-indigo-900/60 dark:bg-indigo-950/50 dark:text-indigo-400'
                        : 'border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Pin className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(activeNote)}
                    aria-label="Hapus catatan"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={handleSave}
                    className="flex min-h-[36px] items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-indigo-700 whitespace-nowrap"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>{hasUnsavedChanges ? 'Simpan*' : 'Simpan'}</span>
                  </button>
                </div>
              </div>

              {/* Editor Inputs */}
              <div className="flex flex-1 flex-col p-5">
                <input
                  type="text"
                  value={draftTitle}
                  onChange={(e) => {
                    setDraftTitle(e.target.value);
                    setHasUnsavedChanges(true);
                  }}
                  placeholder="Judul catatan..."
                  className="w-full border-0 bg-transparent text-xl font-bold tracking-tight text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
                />

                <textarea
                  value={draftContent}
                  onChange={(e) => {
                    setDraftContent(e.target.value);
                    setHasUnsavedChanges(true);
                  }}
                  placeholder="Mulai tulis ringkasan materi, rumus, atau poin penting di sini..."
                  className="mt-4 min-h-[340px] w-full flex-1 resize-none border-0 bg-transparent text-sm leading-relaxed text-slate-700 placeholder:text-slate-400 focus:outline-none dark:text-slate-300"
                />

                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs tabular-nums text-slate-400 dark:border-slate-800/80 dark:text-slate-500">
                  <span>{wordCount} kata</span>
                  <span>Diperbarui {formatRelativeTime(activeNote.updatedAt)}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
