export interface BulletItem {
  id: string;
  text: string;
}

// Keyed by ISO date string: "2026-12-10"
export type JournalStore = Record<string, BulletItem[]>;

export interface DayMeta {
  isoDate: string;      // "2026-12-10"
  label: string;        // "10Dec'26"
  weekday: string;      // "Thu"
  dayNumber: number;    // 10
  isToday: boolean;
}