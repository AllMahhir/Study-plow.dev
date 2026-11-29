import {
  ActivityItem,
  AppSettings,
  Note,
  PomodoroSessionLog,
  ScheduleBlock,
  StudyGoal,
  Subject,
  Task,
} from '../types/studyflow';
import {addDays, toISODate} from './dateUtils';

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  weekStartsOnMonday: true,
  enableNotifications: true,
  profile: {
    name: 'Pelajar StudyFlow',
    institution: 'Universitas / SMA',
    major: 'Ilmu Komputer & Sains',
    dailyFocusTargetMinutes: 120,
  },
  pomodoro: {
    focusMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
    sessionsBeforeLongBreak: 4,
    autoStartBreaks: false,
    soundEnabled: true,
  },
};

export function createSeedData(): {
  subjects: Subject[];
  tasks: Task[];
  schedules: ScheduleBlock[];
  notes: Note[];
  goals: StudyGoal[];
  pomodoroLogs: PomodoroSessionLog[];
  activities: ActivityItem[];
  settings: AppSettings;
} {
  const now = new Date();
  const todayISO = toISODate(now);
  const tomorrowISO = toISODate(addDays(now, 1));
  const in2DaysISO = toISODate(addDays(now, 2));
  const in4DaysISO = toISODate(addDays(now, 4));
  const in7DaysISO = toISODate(addDays(now, 7));
  const yesterdayISO = toISODate(addDays(now, -1));
  const twoDaysAgoISO = toISODate(addDays(now, -2));
  const threeDaysAgoISO = toISODate(addDays(now, -3));
  const fourDaysAgoISO = toISODate(addDays(now, -4));
  const fiveDaysAgoISO = toISODate(addDays(now, -5));

  const subjects: Subject[] = [
    {
      id: 'sub_algo',
      name: 'Struktur Data & Algoritma',
      code: 'CS201',
      category: 'Teknologi & Pemrograman',
      color: '#4F46E5',
      instructor: 'Dr. Hendra Wijaya',
      targetHoursPerWeek: 6,
      description: 'Graf, pohon biner, dynamic programming, dan analisis kompleksitas.',
      createdAt: addDays(now, -20).toISOString(),
    },
    {
      id: 'sub_calc',
      name: 'Kalkulus Lanjut',
      code: 'MA102',
      category: 'Sains & Matematika',
      color: '#0D9488',
      instructor: 'Prof. Ratna Sari',
      targetHoursPerWeek: 5,
      description: 'Integral lipat, deret tak hingga, dan persamaan diferensial.',
      createdAt: addDays(now, -20).toISOString(),
    },
    {
      id: 'sub_phys',
      name: 'Fisika Modern',
      code: 'PH204',
      category: 'Sains & Matematika',
      color: '#D97706',
      instructor: 'Dr. Bagus Pratama',
      targetHoursPerWeek: 4,
      description: 'Mekanika kuantum dasar, relativitas khusus, dan optik.',
      createdAt: addDays(now, -18).toISOString(),
    },
    {
      id: 'sub_eng',
      name: 'Penulisan Akademik',
      code: 'EN105',
      category: 'Bahasa & Humaniora',
      color: '#E11D48',
      instructor: 'Sarah Kusuma, M.A.',
      targetHoursPerWeek: 3,
      description: 'Struktur esai ilmiah, sitasi IEEE/APA, dan presentasi riset.',
      createdAt: addDays(now, -15).toISOString(),
    },
    {
      id: 'sub_uiux',
      name: 'Desain Interaksi & UI',
      code: 'DS210',
      category: 'Proyek & Praktikum',
      color: '#0284C7',
      instructor: 'Nadia Putri, M.Ds.',
      targetHoursPerWeek: 4,
      description: 'Sistem desain, tipografi antarmuka, dan riset kegunaan.',
      createdAt: addDays(now, -12).toISOString(),
    },
  ];

  const tasks: Task[] = [
    {
      id: 'tsk_1',
      title: 'Implementasi Algoritma Dijkstra & BFS di TypeScript',
      description: 'Selesaikan modul graf berbobot beserta unit test untuk kasus tepi.',
      subjectId: 'sub_algo',
      priority: 'high',
      status: 'in_progress',
      dueDate: todayISO,
      dueTime: '21:00',
      estimatedMinutes: 90,
      createdAt: addDays(now, -3).toISOString(),
    },
    {
      id: 'tsk_2',
      title: 'Kerjakan 12 Soal Latihan Integral Lipat Dua',
      description: 'Fokus pada perubahan koordinat polar dan batas integrasi non-persegi.',
      subjectId: 'sub_calc',
      priority: 'high',
      status: 'todo',
      dueDate: tomorrowISO,
      dueTime: '17:00',
      estimatedMinutes: 75,
      createdAt: addDays(now, -2).toISOString(),
    },
    {
      id: 'tsk_3',
      title: 'Ringkas Bab 4: Efek Fotolistrik & Dualisme Gelombang',
      description: 'Buat rangkuman rumus utama dan contoh perhitungan energi ambang.',
      subjectId: 'sub_phys',
      priority: 'medium',
      status: 'todo',
      dueDate: in2DaysISO,
      dueTime: '19:30',
      estimatedMinutes: 50,
      createdAt: addDays(now, -2).toISOString(),
    },
    {
      id: 'tsk_4',
      title: 'Revisi Draft Abstrak Paper Topik Efisiensi Belajar',
      description: 'Perbaiki struktur kalimat pasif dan tambahkan 3 referensi jurnal terbaru.',
      subjectId: 'sub_eng',
      priority: 'medium',
      status: 'todo',
      dueDate: in4DaysISO,
      estimatedMinutes: 60,
      createdAt: addDays(now, -1).toISOString(),
    },
    {
      id: 'tsk_5',
      title: 'Audit Kontras & Tipografi Wireframe Mobile',
      description: 'Pastikan seluruh komponen memenuhi rasio kontras WCAG AA 4.5:1.',
      subjectId: 'sub_uiux',
      priority: 'low',
      status: 'done',
      dueDate: yesterdayISO,
      estimatedMinutes: 45,
      createdAt: addDays(now, -4).toISOString(),
      completedAt: yesterdayISO + 'T16:20:00.000Z',
    },
    {
      id: 'tsk_6',
      title: 'Persiapan Kuis Deret Taylor & Maclaurin',
      description: 'Ulangi pembuktian konvergensi rasio dan latihan soal tahun lalu.',
      subjectId: 'sub_calc',
      priority: 'medium',
      status: 'done',
      dueDate: twoDaysAgoISO,
      estimatedMinutes: 60,
      createdAt: addDays(now, -5).toISOString(),
      completedAt: twoDaysAgoISO + 'T18:10:00.000Z',
    },
    {
      id: 'tsk_7',
      title: 'Susun Slide Presentasi Studi Kasus Navigasi Aplikasi',
      description: 'Siapkan 8 slide ringkas dengan perbandingan alur sebelum dan sesudah.',
      subjectId: 'sub_uiux',
      priority: 'low',
      status: 'todo',
      dueDate: in7DaysISO,
      estimatedMinutes: 80,
      createdAt: now.toISOString(),
    },
  ];

  const todayDow = now.getDay();
  const nextDow = (todayDow + 1) % 7;

  const schedules: ScheduleBlock[] = [
    {
      id: 'sch_1',
      title: 'Pertemuan Graf & Tree',
      subjectId: 'sub_algo',
      dayOfWeek: 1,
      startTime: '08:00',
      endTime: '10:00',
      location: 'Ruang 302',
      notes: 'Bawa catatan kompleksitas waktu Big-O.',
    },
    {
      id: 'sch_2',
      title: 'Kelas Integral Lipat',
      subjectId: 'sub_calc',
      dayOfWeek: 2,
      startTime: '13:30',
      endTime: '15:00',
      location: 'Ruang 204',
      notes: 'Persiapkan latihan soal bab 4.',
    },
    {
      id: 'sch_3',
      title: 'Praktikum Fisika Kuantum',
      subjectId: 'sub_phys',
      dayOfWeek: 3,
      startTime: '15:30',
      endTime: '17:00',
      location: 'Lab Fisika',
      notes: 'Fokus pada penurunan rumus kuantum.',
    },
    {
      id: 'sch_4',
      title: 'Menulis & Proofreading Esai',
      subjectId: 'sub_eng',
      dayOfWeek: 4,
      startTime: '10:00',
      endTime: '11:30',
      location: 'Ruang Bahasa 105',
      notes: 'Cek sitasi dan kohesi paragraf.',
    },
    {
      id: 'sch_5',
      title: 'Praktik Prototyping Desain UI',
      subjectId: 'sub_uiux',
      dayOfWeek: 5,
      startTime: '14:00',
      endTime: '16:00',
      location: 'Studio Desain',
      notes: 'Uji tata letak responsif desktop & mobile.',
    },
    {
      id: 'sch_6',
      title: 'Evaluasi Mingguan & Bank Soal',
      subjectId: 'sub_algo',
      dayOfWeek: todayDow === 0 || todayDow === 6 ? todayDow : 6,
      startTime: '09:30',
      endTime: '11:30',
      location: 'Ruang Kelas B',
      notes: 'Review materi pekan ini dan rapikan catatan.',
    },
    {
      id: 'sch_7',
      title: 'Pendalaman Materi & Latihan',
      subjectId: 'sub_calc',
      dayOfWeek: todayDow,
      startTime: '19:00',
      endTime: '20:30',
      location: 'Kelas Tambahan',
      notes: 'Target selesaikan minimal 6 soal integral lipat.',
    },
    {
      id: 'sch_8',
      title: 'Persiapan Materi Besok',
      subjectId: 'sub_phys',
      dayOfWeek: nextDow,
      startTime: '16:00',
      endTime: '17:30',
      location: 'Ruang 108',
      notes: 'Baca ringkasan bab sebelum kelas dimulai.',
    },
  ];

  const notes: Note[] = [
    {
      id: 'note_1',
      title: 'Perbandingan Kompleksitas Algoritma Pencarian Graf',
      content:
        '1. Breadth-First Search (BFS)\n- Kompleksitas waktu: O(V + E)\n- Struktur data: Queue (FIFO)\n- Cocok untuk mencari jalur terpendek pada graf tidak berbobot.\n\n2. Depth-First Search (DFS)\n- Kompleksitas waktu: O(V + E)\n- Struktur data: Stack / Rekursi\n- Cocok untuk deteksi siklus dan topological sort.\n\n3. Algoritma Dijkstra\n- Kompleksitas waktu: O((V + E) log V) dengan Min-Heap\n- Catatan penting: Tidak bekerja untuk bobot sisi negatif.',
      subjectId: 'sub_algo',
      category: 'Ringkasan Materi',
      pinned: true,
      createdAt: addDays(now, -4).toISOString(),
      updatedAt: addDays(now, -1).toISOString(),
    },
    {
      id: 'note_2',
      title: 'Rumus Cepat Integral Lipat Koordinat Polar',
      content:
        'Transformasi koordinat Kartesius ke Polar:\n• x = r cos(θ)\n• y = r sin(θ)\n• x² + y² = r²\n• Elemen luas: dA = r dr dθ\n\nLangkah pengerjaan:\n1. Gambar sketsa daerah integrasi R pada bidang xy.\n2. Tentukan batas sudut θ terlebih dahulu, lalu batas jari-jari r.\n3. Jangan pernah lupa faktor Jacobian "r" di dalam integrand.',
      subjectId: 'sub_calc',
      category: 'Ringkasan Materi',
      pinned: false,
      createdAt: addDays(now, -3).toISOString(),
      updatedAt: addDays(now, -2).toISOString(),
    },
    {
      id: 'note_3',
      title: 'Checklist Keterbacaan & Hierarki Antarmuka',
      content:
        'Prinsip desain antarmuka produktivitas:\n- Gunakan angka tabular (tabular-nums) untuk jam, timer, dan tabel analitik.\n- Pisahkan hierarki konten dengan spasi dan garis tipis 1px daripada menumpuk kotak.\n- Target sentuh mobile minimal 44x44px agar nyaman dijangkau ibu jari.',
      subjectId: 'sub_uiux',
      category: 'Referensi',
      pinned: false,
      createdAt: addDays(now, -2).toISOString(),
      updatedAt: now.toISOString(),
    },
  ];

  const goals: StudyGoal[] = [
    {
      id: 'goal_1',
      title: 'Selesaikan 30 Soal Latihan Graf & DP',
      description: 'Latihan rutin setiap sore untuk memantapkan persiapan ujian tengah semester.',
      subjectId: 'sub_algo',
      currentValue: 18,
      targetValue: 30,
      unit: 'soal',
      deadline: in7DaysISO,
      createdAt: addDays(now, -10).toISOString(),
    },
    {
      id: 'goal_2',
      title: 'Khatam 6 Bab Buku Kalkulus Lanjut',
      description: 'Membaca teori dan merangkum teorema kunci per bab.',
      subjectId: 'sub_calc',
      currentValue: 4,
      targetValue: 6,
      unit: 'bab',
      deadline: toISODate(addDays(now, 14)),
      createdAt: addDays(now, -14).toISOString(),
    },
    {
      id: 'goal_3',
      title: 'Akumulasi 12 Jam Fokus Pomodoro Minggu Ini',
      description: 'Menjaga ritme belajar konsisten tanpa menumpuk tugas di akhir pekan.',
      subjectId: null,
      currentValue: 8,
      targetValue: 12,
      unit: 'jam',
      deadline: in2DaysISO,
      createdAt: addDays(now, -5).toISOString(),
    },
  ];

  const pomodoroLogs: PomodoroSessionLog[] = [
    {
      id: 'pom_1',
      date: fiveDaysAgoISO,
      durationMinutes: 50,
      phase: 'focus',
      subjectId: 'sub_calc',
      taskId: 'tsk_6',
      completedAt: `${fiveDaysAgoISO}T15:30:00.000Z`,
    },
    {
      id: 'pom_2',
      date: fourDaysAgoISO,
      durationMinutes: 75,
      phase: 'focus',
      subjectId: 'sub_algo',
      taskId: 'tsk_1',
      completedAt: `${fourDaysAgoISO}T10:15:00.000Z`,
    },
    {
      id: 'pom_3',
      date: threeDaysAgoISO,
      durationMinutes: 50,
      phase: 'focus',
      subjectId: 'sub_phys',
      taskId: 'tsk_3',
      completedAt: `${threeDaysAgoISO}T16:45:00.000Z`,
    },
    {
      id: 'pom_4',
      date: twoDaysAgoISO,
      durationMinutes: 100,
      phase: 'focus',
      subjectId: 'sub_calc',
      taskId: 'tsk_6',
      completedAt: `${twoDaysAgoISO}T17:55:00.000Z`,
    },
    {
      id: 'pom_5',
      date: yesterdayISO,
      durationMinutes: 75,
      phase: 'focus',
      subjectId: 'sub_uiux',
      taskId: 'tsk_5',
      completedAt: `${yesterdayISO}T16:00:00.000Z`,
    },
    {
      id: 'pom_6',
      date: todayISO,
      durationMinutes: 50,
      phase: 'focus',
      subjectId: 'sub_algo',
      taskId: 'tsk_1',
      completedAt: `${todayISO}T09:40:00.000Z`,
    },
  ];

  const activities: ActivityItem[] = [
    {
      id: 'act_1',
      type: 'pomodoro_completed',
      title: 'Sesi fokus 50 menit selesai',
      detail: 'Struktur Data & Algoritma',
      timestamp: addDays(now, 0).toISOString(),
    },
    {
      id: 'act_2',
      type: 'note_saved',
      title: 'Catatan diperbarui',
      detail: 'Checklist Keterbacaan & Hierarki Antarmuka',
      timestamp: new Date(now.getTime() - 2 * 3600000).toISOString(),
    },
    {
      id: 'act_3',
      type: 'task_completed',
      title: 'Tugas diselesaikan',
      detail: 'Audit Kontras & Tipografi Wireframe Mobile',
      timestamp: new Date(now.getTime() - 20 * 3600000).toISOString(),
    },
    {
      id: 'act_4',
      type: 'goal_updated',
      title: 'Progress target meningkat',
      detail: 'Selesaikan 30 Soal Latihan Graf & DP (18/30 soal)',
      timestamp: new Date(now.getTime() - 26 * 3600000).toISOString(),
    },
  ];

  return {
    subjects,
    tasks,
    schedules,
    notes,
    goals,
    pomodoroLogs,
    activities,
    settings: DEFAULT_SETTINGS,
  };
}
