import React, {useEffect, useMemo, useRef, useState} from 'react';
import {ArrowLeft, FileText, Pencil, Pin, Plus, Save, Search, Trash2} from 'lucide-react';
import {useStudyFlow} from '../context/StudyFlowContext';
import {formatRelativeTime} from '../lib/dateUtils';
import {Note} from '../types/studyflow';

export const NotesPage: React.FC = () => {
  const {notes, addNote, updateNote, deleteNote, requestConfirm, showToast} = useStudyFlow();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(notes[0]?.id || null);
  const [mobileEditing, setMobileEditing] = useState(false);

  // Draft editor state (judul & isi saja)
  const [draftTitle, setDraftTitle] = useState('');
  const [draftContent, setDraftContent] = useState('');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const titleInputRef = useRef<HTMLInputElement | null>(null);

  const pinnedCount = useMemo(() => notes.filter((n) => n.pinned).length, [notes]);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...notes]
      .filter((n) => {
        if (!q) return true;
        return `${n.title} ${n.content}`.toLowerCase().includes(q);
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.updatedAt.localeCompare(a.updatedAt);
      });
  }, [notes, searchQuery]);

  const activeNote = useMemo(
    () => notes.find((n) => n.id === selectedNoteId) || null,
    [notes, selectedNoteId],
  );

  useEffect(() => {
    if (activeNote) {
      setDraftTitle(activeNote.title);
      setDraftContent(activeNote.content);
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

  const commitUnsavedChanges = () => {
    if (hasUnsavedChanges && activeNote) {
      updateNote(activeNote.id, {
        title: draftTitle.trim() || activeNote.title,
        content: draftContent,
      });
      setHasUnsavedChanges(false);
    }
  };

  const handleSelectNote = (note: Note) => {
    if (note.id !== activeNote?.id) {
      commitUnsavedChanges();
    }
    setSelectedNoteId(note.id);
    setMobileEditing(true);
  };

  const handleCreateNote = () => {
    commitUnsavedChanges();
    const created = addNote({
      title: 'Catatan Baru',
      content: '',
      subjectId: null,
      category: 'Lainnya',
      pinned: false,
    });
    setSelectedNoteId(created.id);
    setMobileEditing(true);
    requestAnimationFrame(() => {
      titleInputRef.current?.focus();
      titleInputRef.current?.select();
    });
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
    });
    setHasUnsavedChanges(false);
    showToast({type: 'success', title: 'Catatan disimpan'});
  };

  const handleTogglePin = (note: Note) => {
    const nextPinned = !note.pinned;
    updateNote(note.id, {pinned: nextPinned});
    showToast({
      type: 'info',
      title: nextPinned ? 'Catatan disematkan' : 'Sematan catatan dilepas',
    });
  };

  const handleDelete = (note: Note) => {
    requestConfirm({
      title: 'Hapus Catatan',
      message: `Hapus catatan "${note.title}"? Tindakan ini tidak dapat dibatalkan.`,
      confirmLabel: 'Hapus Catatan',
      onConfirm: () => deleteNote(note.id),
    });
  };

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
            {notes.length} catatan tersimpan · {pinnedCount} disematkan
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
          <div className="border-b border-slate-200 p-3.5 dark:border-slate-800">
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
          </div>

          <div className="flex-1 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800/80">
            {filteredNotes.length === 0 ? (
              <div className="px-4 py-12 text-center">
                <FileText className="mx-auto h-7 w-7 text-slate-300 dark:text-slate-600" />
                <p className="mt-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                  Tidak ada catatan
                </p>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  Buat catatan baru untuk menulis ringkasan atau poin penting.
                </p>
              </div>
            ) : (
              filteredNotes.map((note) => {
                const isSelected = note.id === selectedNoteId;
                return (
                  <div
                    key={note.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => handleSelectNote(note)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSelectNote(note);
                      }
                    }}
                    className={`group cursor-pointer px-4 py-3 text-left transition-colors ${
                      isSelected
                        ? 'bg-indigo-50/70 dark:bg-indigo-950/35'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/30'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="min-w-0 flex-1 truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                        {note.title}
                      </p>
                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleTogglePin(note);
                          }}
                          aria-label={note.pinned ? 'Lepas sematan' : 'Sematkan catatan'}
                          className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
                            note.pinned
                              ? 'text-indigo-600 hover:bg-indigo-100 dark:text-indigo-400 dark:hover:bg-indigo-950/60'
                              : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200'
                          }`}
                        >
                          <Pin className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectNote(note);
                          }}
                          aria-label={`Edit ${note.title}`}
                          className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(note);
                          }}
                          aria-label={`Hapus ${note.title}`}
                          className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                      {note.content || 'Belum ada isi catatan...'}
                    </p>
                    <div className="mt-2 flex items-center gap-1.5 text-[11px] tabular-nums text-slate-400 dark:text-slate-500">
                      {note.pinned && (
                        <>
                          <span className="font-medium text-indigo-600 dark:text-indigo-400">
                            Disematkan
                          </span>
                          <span aria-hidden="true">·</span>
                        </>
                      )}
                      <span>{formatRelativeTime(note.updatedAt)}</span>
                    </div>
                  </div>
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
                    onClick={() => {
                      commitUnsavedChanges();
                      setMobileEditing(false);
                    }}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 lg:hidden dark:border-slate-700 dark:text-slate-300"
                    aria-label="Kembali ke daftar catatan"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {hasUnsavedChanges ? 'Perubahan belum disimpan' : 'Tersimpan'}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleTogglePin(activeNote)}
                    aria-label={activeNote.pinned ? 'Lepas sematan' : 'Sematkan catatan'}
                    className={`flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      activeNote.pinned
                        ? 'border-indigo-200 bg-indigo-50 text-indigo-600 dark:border-indigo-900/60 dark:bg-indigo-950/50 dark:text-indigo-400'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Pin className="h-3.5 w-3.5" />
                    <span>{activeNote.pinned ? 'Disematkan' : 'Sematkan'}</span>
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
                    className="flex min-h-[36px] items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-indigo-700 whitespace-nowrap"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>{hasUnsavedChanges ? 'Simpan*' : 'Simpan'}</span>
                  </button>
                </div>
              </div>

              {/* Editor Inputs */}
              <div className="flex flex-1 flex-col p-5">
                <input
                  ref={titleInputRef}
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
                  placeholder="Tulis isi catatan di sini..."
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
