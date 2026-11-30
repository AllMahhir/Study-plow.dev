export const DAY_NAMES_ID = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
] as const;

export const DAY_SHORT_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'] as const;

export const MONTH_NAMES_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
] as const;

export function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(baseDate: Date, days: number): Date {
  const d = new Date(baseDate);
  d.setDate(d.getDate() + days);
  return d;
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function formatShortDate(iso: string): string {
  if (!iso) return '-';
  const d = parseISODate(iso);
  return `${d.getDate()} ${MONTH_NAMES_ID[d.getMonth()].slice(0, 3)}`;
}

export function formatLongDate(iso: string): string {
  if (!iso) return '-';
  const d = parseISODate(iso);
  return `${DAY_NAMES_ID[d.getDay()]}, ${d.getDate()} ${MONTH_NAMES_ID[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatRelativeTime(isoTimestamp: string): string {
  const diffMs = Date.now() - new Date(isoTimestamp).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Baru saja';
  if (mins < 60) return `${mins} mnt lalu`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Kemarin';
  if (days < 7) return `${days} hari lalu`;
  return formatShortDate(isoTimestamp.slice(0, 10));
}

export function isTodayISO(iso: string): boolean {
  return iso === toISODate(new Date());
}

export function isOverdueISO(iso: string): boolean {
  const today = toISODate(new Date());
  return Boolean(iso) && iso < today;
}

export function getStartOfWeek(date: Date, weekStartsOnMonday: boolean): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const day = d.getDay();
  const diff = weekStartsOnMonday ? (day === 0 ? -6 : 1 - day) : -day;
  d.setDate(d.getDate() + diff);
  return d;
}

export function getWeekDays(anchorDate: Date, weekStartsOnMonday: boolean): Date[] {
  const start = getStartOfWeek(anchorDate, weekStartsOnMonday);
  return Array.from({length: 7}, (_, i) => addDays(start, i));
}

export function getMonthCalendarCells(
  year: number,
  month: number,
  weekStartsOnMonday: boolean,
): {date: Date; isCurrentMonth: boolean}[] {
  const firstDay = new Date(year, month, 1);
  const start = getStartOfWeek(firstDay, weekStartsOnMonday);
  const cells: {date: Date; isCurrentMonth: boolean}[] = [];

  for (let i = 0; i < 42; i++) {
    const cellDate = addDays(start, i);
    cells.push({
      date: cellDate,
      isCurrentMonth: cellDate.getMonth() === month,
    });
  }
  return cells;
}

export function getDurationMinutes(startTime: string, endTime: string): number {
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  return Math.max(0, eh * 60 + em - (sh * 60 + sm));
}

export function isScheduleOngoing(
  dayOfWeek: number,
  startTime: string,
  endTime: string,
  now: Date = new Date(),
): boolean {
  if (dayOfWeek !== now.getDay()) return false;
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  if (Number.isNaN(sh) || Number.isNaN(sm) || Number.isNaN(eh) || Number.isNaN(em)) {
    return false;
  }
  const startMinutes = sh * 60 + sm;
  const endMinutes = eh * 60 + em;
  return nowMinutes >= startMinutes && nowMinutes < endMinutes;
}

export function formatMinutesHuman(totalMinutes: number): string {
  if (totalMinutes < 60) return `${totalMinutes} mnt`;
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return m === 0 ? `${h} jam` : `${h}j ${m}m`;
}

export function createId(prefix = 'sf'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}
