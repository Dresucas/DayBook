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
    days.push({
      isoDate,
      label: formatJournalDate(date),
      weekday: WEEKDAYS_SHORT[date.getDay()],
      dayNumber: day,
      isToday: isoDate === todayIso,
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

/**
 * Direct web image URLs for moody dark-academia & warm lantern scenes.
 */
export const LANDSCAPES = [
  // Foggy Prague Charles Bridge with gothic tower & warm amber streetlamps
  'https://www.amazingczechia.com/wp-content/uploads/2018/07/charles-bridge-prague-10-night-fog.jpg',
  // Misty gothic street with glowing warm lamppost
  'https://images.stockcake.com/public/3/2/e/32e51565-e29c-4b85-899f-4f364aa45bee_large/foggy-gothic-street-stockcake.jpg',
  // Dark wood library desk with green banker's lamp & vintage globe
  'https://i.etsystatic.com/61215800/r/il/5a5956/7930628709/il_fullxfull.7930628709_lkl1.jpg',
  // Rain-slicked cobblestone alley & gaslit mist
  'https://images.stockcake.com/public/6/5/7/657a0073-a629-4494-9f62-b0a2f79c7a59_large/foggy-gaslit-alley-stockcake.jpg',
];

export function getDailyLandscapeIndex(): number {
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor(
    (now.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24)
  );
  return dayOfYear % LANDSCAPES.length;
}