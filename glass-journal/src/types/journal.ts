export interface BulletItem {
  id: string;
  text: string;
}

export interface DayEntry {
  bullets: BulletItem[];
  beautifulThing?: string;
}

// Keyed by ISO date string: "2026-12-13"
export type JournalStore = Record<string, DayEntry>;

export interface DayMeta {
  isoDate: string;      // "2026-12-13"
  label: string;        // "13Dec'26"
  weekday: string;      // "Sun"
  dayNumber: number;    // 13
  isToday: boolean;
  isSunday: boolean;
}