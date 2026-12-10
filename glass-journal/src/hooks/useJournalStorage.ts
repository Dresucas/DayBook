import { useState, useEffect, useCallback } from 'react';
import type { JournalStore, BulletItem } from '../types/journal';

const STORAGE_KEY = 'glass_journal_entries_v1';

export function useJournalStorage() {
  const [entries, setEntries] = useState<JournalStore>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as JournalStore) : {};
    } catch {
      return {};
    }
  });

  // Automatically persist to browser cache whenever entries change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch (err) {
      console.error('Failed to save journal to localStorage:', err);
    }
  }, [entries]);

  const updateDayBullets = useCallback((isoDate: string, bullets: BulletItem[]) => {
    setEntries((prev) => {
      const cleaned = bullets.filter((b) => b.text.trim().length > 0);
      if (cleaned.length === 0) {
        const next = { ...prev };
        delete next[isoDate];
        return next;
      }
      return {
        ...prev,
        [isoDate]: cleaned,
      };
    });
  }, []);

  return { entries, updateDayBullets };
}