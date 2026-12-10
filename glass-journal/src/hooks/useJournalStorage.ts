import { useState, useEffect, useCallback } from 'react';
import type { JournalStore, BulletItem, DayEntry } from '../types/journal';

const STORAGE_KEY = 'glass_journal_entries_v1';

function isBulletItem(item: unknown): item is BulletItem {
  if (!item || typeof item !== 'object') return false;
  const candidate = item as Partial<BulletItem>;
  return typeof candidate.id === 'string' && typeof candidate.text === 'string';
}

function normalizeStore(raw: unknown): JournalStore {
  if (!raw || typeof raw !== 'object') return {};
  const parsed = raw as Record<string, unknown>;
  const normalized: JournalStore = {};

  for (const [isoDate, value] of Object.entries(parsed)) {
    if (Array.isArray(value)) {
      const cleaned = value.filter(
        (b): b is BulletItem => isBulletItem(b) && b.text.trim().length > 0
      );
      if (cleaned.length > 0) {
        normalized[isoDate] = { bullets: cleaned };
      }
    } else if (value && typeof value === 'object') {
      const entry = value as Partial<DayEntry>;
      const cleanedBullets = Array.isArray(entry.bullets)
        ? entry.bullets.filter(
            (b): b is BulletItem => isBulletItem(b) && b.text.trim().length > 0
          )
        : [];
      const beautifulThing =
        typeof entry.beautifulThing === 'string' &&
        entry.beautifulThing.trim().length > 0
          ? entry.beautifulThing
          : undefined;

      if (cleanedBullets.length > 0 || beautifulThing) {
        normalized[isoDate] = {
          bullets: cleanedBullets,
          ...(beautifulThing ? { beautifulThing } : {}),
        };
      }
    }
  }

  return normalized;
}

export function useJournalStorage() {
  const [entries, setEntries] = useState<JournalStore>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? normalizeStore(JSON.parse(raw)) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch (err) {
      console.error('Failed to save journal to localStorage:', err);
    }
  }, [entries]);

  const updateDayEntry = useCallback(
    (isoDate: string, bullets: BulletItem[], beautifulThing?: string) => {
      setEntries((prev): JournalStore => {
        const cleanedBullets = bullets.filter((b) => b.text.trim().length > 0);
        const trimmedBeautiful = beautifulThing?.trim() ?? '';

        if (cleanedBullets.length === 0 && trimmedBeautiful.length === 0) {
          const next: JournalStore = { ...prev };
          delete next[isoDate];
          return next;
        }

        const nextEntry: DayEntry = {
          bullets: cleanedBullets,
          ...(trimmedBeautiful.length > 0
            ? { beautifulThing: beautifulThing }
            : {}),
        };

        return {
          ...prev,
          [isoDate]: nextEntry,
        };
      });
    },
    []
  );

  return { entries, updateDayEntry };
}