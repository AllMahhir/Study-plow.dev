import React, {useRef} from 'react';
import {Download, Monitor, Moon, Sun, Trash2, Upload} from 'lucide-react';
import {useStudyFlow} from '../context/StudyFlowContext';
import {validateBackupPayload} from '../lib/storage';
import {ThemeMode} from '../types/studyflow';

const THEME_OPTIONS: {value: ThemeMode; label: string; icon: React.ComponentType<{className?: string}>}[] = [
  {value: 'light', label: 'Terang', icon: Sun},
  {value: 'dark', label: 'Gelap', icon: Moon},
  {value: 'system', label: 'Sistem', icon: Monitor},
];

export const SettingsPage: React.FC = () => {
  const {
    tasks,
    schedules,
    notes,
    settings,
    setTheme,
    exportData,
    importData,
    clearAllData,
    requestConfirm,
    showToast,
  } = useStudyFlow();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const rawText = await file.text();
      const parsed = JSON.parse(rawText);
      const preview = validateBackupPayload(parsed);

      requestConfirm({
        title: 'Impor Data Backup',
        message: `Pulihkan ${preview.tasks.length} tugas, ${preview.schedules.length} jadwal, dan ${preview.notes.length} catatan? Data saat ini akan diganti dengan isi file ini.`,
        confirmLabel: 'Impor Data',
        variant: 'primary',
        onConfirm: () => {
          importData(rawText);
        },
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'File tidak valid',
        description: err instanceof Error ? err.message : 'Pastikan Anda memilih file backup JSON StudyFlow.',
      });
    }
  };

  const handleClearAll = () => {
    requestConfirm({
      title: 'Hapus Semua Data',
      message: 'Seluruh tugas, jadwal pelajaran, dan catatan akan dihapus permanen dari perangkat ini.',
      confirmLabel: 'Hapus Semua',
      variant: 'danger',
      onConfirm: clearAllData,
    });
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Pengaturan
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Transfer data antar perangkat dan atur tampilan aplikasi.
        </p>
      </div>

      {/* Transfer Data */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#12151C]">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Transfer Data
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          Ekspor data ke file JSON untuk cadangan atau memindahkan tugas, jadwal pelajaran, dan catatan ke perangkat lain.
        </p>

        <p className="mt-3 text-xs font-medium tabular-nums text-slate-600 dark:text-slate-300">
          Data tersimpan: {tasks.length} tugas · {schedules.length} jadwal · {notes.length} catatan
        </p>

        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={exportData}
            className="flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-700 whitespace-nowrap"
          >
            <Download className="h-4 w-4 shrink-0" />
            <span>Ekspor Data (.json)</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Upload className="h-4 w-4 shrink-0" />
            <span>Impor Data (.json)</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileSelected}
            className="hidden"
          />
        </div>
      </section>

      {/* Tema */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#12151C]">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Tampilan
        </h3>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Pilih mode warna yang nyaman digunakan.
        </p>

        <div className="mt-4 grid grid-cols-3 gap-2">
          {THEME_OPTIONS.map((option) => {
            const Icon = option.icon;
            const active = settings.theme === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setTheme(option.value)}
                className={`flex min-h-[42px] items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/50 dark:text-indigo-300'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{option.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Hapus Data */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#12151C]">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Reset Data
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Kosongkan seluruh tugas, jadwal, dan catatan dari perangkat ini.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClearAll}
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-red-200 px-3.5 py-2 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 whitespace-nowrap shrink-0 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/40"
          >
            <Trash2 className="h-3.5 w-3.5 shrink-0" />
            <span>Hapus Semua</span>
          </button>
        </div>
      </section>
    </div>
  );
};
