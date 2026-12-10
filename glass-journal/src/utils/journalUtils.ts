import type { DayMeta } from '../types/journal';

const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/**
 * Formats a Date object as "10Dec'26"
 */
export function formatJournalDate(date: Date): string {
  const day = date.getDate();
  const month = MONTHS_SHORT[date.getMonth()];
  const year = String(date.getFullYear()).slice(-2);
  return `${day}${month}'${year}`;
}

export function formatIsoToLabel(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  return formatJournalDate(new Date(y, m - 1, d));
}

export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getMonthDays(year: number, monthIndex: number): DayMeta[] {
  const todayIso = toIsoDate(new Date());
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const days: DayMeta[] = [];

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, monthIndex, day);
    const isoDate = toIsoDate(date);
    const dayOfWeek = date.getDay();
    days.push({
      isoDate,
      label: formatJournalDate(date),
      weekday: WEEKDAYS_SHORT[dayOfWeek],
      dayNumber: day,
      isToday: isoDate === todayIso,
      isSunday: dayOfWeek === 0,
    });
  }

  return days;
}

export interface MonthSlot {
  year: number;
  month: number; // 0-11
  shortLabel: string; // e.g. "Dec '26"
}

/**
 * Generates a rolling 12-month window: current month + next 11 months
 */
export function getRollingYearMonths(baseDate: Date = new Date()): MonthSlot[] {
  const list: MonthSlot[] = [];
  const startYear = baseDate.getFullYear();
  const startMonth = baseDate.getMonth();

  for (let offset = 0; offset < 12; offset++) {
    const d = new Date(startYear, startMonth + offset, 1);
    const y = d.getFullYear();
    const m = d.getMonth();
    const shortYear = String(y).slice(-2);
    list.push({
      year: y,
      month: m,
      shortLabel: `${MONTHS_SHORT[m]} '${shortYear}`,
    });
  }

  return list;
}