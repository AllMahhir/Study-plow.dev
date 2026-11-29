import React, {useRef, useState} from 'react';
import {
  Check,
  Download,
  Monitor,
  Moon,
  RotateCcw,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import {PWAInstallButton} from '../components/PWAComponents';
import {useStudyFlow} from '../context/StudyFlowContext';
import {useOnlineStatus, usePWAInstall} from '../hooks/usePWAInstall';
import {ThemeMode} from '../types/studyflow';

export const SettingsPage: React.FC = () => {
  const {
    settings,
    setTheme,
    updateSettings,
    exportData,
    importData,
    resetToDemoData,
    clearAllData,
    requestConfirm,
    tasks,
    subjects,
    notes,
    goals,
    schedules,
  } = useStudyFlow();

  const {isInstalled} = usePWAInstall();
  const isOnline = useOnlineStatus();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState(settings.profile.name);
  const [institution, setInstitution] = useState(settings.profile.institution);
  const [major, setMajor] = useState(settings.profile.major);
  const [dailyTarget, setDailyTarget] = useState(
    String(settings.profile.dailyFocusTargetMinutes),
  );

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      profile: {
        name: name.trim() || 'Pelajar StudyFlow',
        institution: institution.trim() || 'Sekolah / Kampus',
        major: major.trim() || 'Umum',
        dailyFocusTargetMinutes: Math.max(15, Math.min(720, Number(dailyTarget) || 120)),
      },
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    requestConfirm({
      title: 'Impor Data Cadangan',
      message:
        'Mengimpor file JSON akan menggantikan data StudyFlow Pro yang saat ini tersimpan di browser Anda. Lanjutkan?',
      confirmLabel: 'Ya, Impor Data',
      variant: 'primary',
      onConfirm: () => {
        importData(text);
      },
    });
    e.target.value = '';
  };

  const handleResetDemo = () => {
    requestConfirm({
      title: 'Pulihkan Data Contoh',
      message:
        'Seluruh data saat ini akan diganti dengan data contoh bawaan StudyFlow Pro. Lanjutkan?',
      confirmLabel: 'Pulihkan Contoh',
      variant: 'primary',
      onConfirm: resetToDemoData,
    });
  };

  const handleClearAll = () => {
    requestConfirm({
      title: 'Hapus Seluruh Data',
      message:
        'Semua tugas, mata pelajaran, jadwal, catatan, target, dan riwayat Pomodoro akan dihapus permanen. Pastikan Anda sudah melakukan Export JSON terlebih dahulu.',
      confirmLabel: 'Hapus Permanen',
      onConfirm: clearAllData,
    });
  };

  const themeOptions: {id: ThemeMode; label: string; icon: React.ComponentType<{className?: string}>}[] = [
    {id: 'light', label: 'Light Mode', icon: Sun},
    {id: 'dark', label: 'Dark Mode', icon: Moon},
    {id: 'system', label: 'System Mode', icon: Monitor},
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Pengaturan
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Kelola profil belajar, tampilan tema, preferensi kalender, serta cadangan data JSON
        </p>
      </div>

      {/* Profil Pengguna */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#12151C]">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Profil Pelajar
        </h3>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Informasi lokal yang ditampilkan pada ringkasan Dashboard
        </p>

        <form onSubmit={handleSaveProfile} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="prof-name"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Nama Lengkap / Panggilan
              </label>
              <input
                id="prof-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="prof-inst"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Sekolah / Universitas
              </label>
              <input
                id="prof-inst"
                type="text"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="prof-major"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Jurusan / Peminatan
              </label>
              <input
                id="prof-major"
                type="text"
                value={major}
                onChange={(e) => setMajor(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="prof-target"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Target Fokus Harian (Menit)
              </label>
              <input
                id="prof-target"
                type="number"
                min={15}
                max={720}
                step={15}
                value={dailyTarget}
                onChange={(e) => setDailyTarget(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="flex min-h-[40px] items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Simpan Profil</span>
            </button>
          </div>
        </form>
      </section>

      {/* Tema & Preferensi */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#12151C]">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Tampilan & Preferensi
        </h3>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Pilih mode warna antarmuka dan perilaku kalender
        </p>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {themeOptions.map((opt) => {
            const Icon = opt.icon;
            const active = settings.theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTheme(opt.id)}
                className={`flex min-h-[48px] items-center justify-between rounded-xl border px-4 py-3 text-left text-xs font-medium transition-colors ${
                  active
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/50 dark:text-indigo-300'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800/50'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4" />
                  <span>{opt.label}</span>
                </span>
                {active && <Check className="h-4 w-4" />}
              </button>
            );
          })}
        </div>

        <div className="mt-5 divide-y divide-slate-100 border-t border-slate-100 dark:divide-slate-800 dark:border-slate-800">
          <label className="flex cursor-pointer items-center justify-between gap-4 py-3.5">
            <div>
              <p className="text-xs font-medium text-slate-900 dark:text-slate-100">
                Mulai Minggu pada Hari Senin
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Berlaku untuk tampilan Kalender dan Jadwal Pelajaran
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.weekStartsOnMonday}
              onChange={(e) => updateSettings({weekStartsOnMonday: e.target.checked})}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between gap-4 py-3.5">
            <div>
              <p className="text-xs font-medium text-slate-900 dark:text-slate-100">
                Suara Pengingat Pomodoro
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Putar nada lembut saat sesi fokus atau istirahat berakhir
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.pomodoro.soundEnabled}
              onChange={(e) =>
                updateSettings({
                  pomodoro: {...settings.pomodoro, soundEnabled: e.target.checked},
                })
              }
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
          </label>
        </div>
      </section>

      {/* PWA & Offline */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#12151C]">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Aplikasi Web Progresif (PWA)
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {isInstalled
                ? 'StudyFlow Pro sudah terpasang dan berjalan dalam mode standalone.'
                : 'Pasang StudyFlow Pro ke layar utama agar dapat diakses cepat dan tetap berjalan saat offline.'}
            </p>
            <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
              Status Jaringan: {isOnline ? 'Terhubung (Online)' : 'Offline (Data Lokal Aktif)'}
            </p>
          </div>
          <div className="shrink-0">
            <PWAInstallButton compact />
          </div>
        </div>
      </section>

      {/* Pengelolaan Data (Export/Import/Reset) */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#12151C]">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Pengelolaan Data Lokal
        </h3>
        <p className="mt-0.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
          Tersimpan otomatis di Local Storage: {tasks.length} tugas · {subjects.length} mapel ·{' '}
          {schedules.length} jadwal · {notes.length} catatan · {goals.length} target
        </p>

        <div className="mt-4 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={exportData}
            className="flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Data (JSON)</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Import Data (JSON)</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={handleResetDemo}
            className="flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Pulihkan Data Contoh</span>
          </button>

          <button
            type="button"
            onClick={handleClearAll}
            className="flex min-h-[40px] items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-xs font-medium text-red-700 transition-colors hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-950/70"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Hapus Semua Data</span>
          </button>
        </div>
      </section>
    </div>
  );
};
