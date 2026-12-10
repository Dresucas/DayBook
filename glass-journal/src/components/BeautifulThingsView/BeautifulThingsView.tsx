import React, { useMemo } from 'react';
import type { JournalStore } from '../../types/journal';
import { formatIsoToLabel } from '../../utils/journalUtils';
import styles from './BeautifulThingsView.module.css';

interface BeautifulThingsViewProps {
  entries: JournalStore;
  onJumpToDate: (isoDate: string) => void;
}

interface SundayMoment {
  isoDate: string;
  label: string;
  text: string;
}

export const BeautifulThingsView: React.FC<BeautifulThingsViewProps> = ({
  entries,
  onJumpToDate,
}) => {
  const moments = useMemo<SundayMoment[]>(() => {
    return Object.entries(entries)
      .filter(([, entry]) => Boolean(entry.beautifulThing?.trim()))
      .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
      .map(([isoDate, entry]) => ({
        isoDate,
        label: formatIsoToLabel(isoDate),
        text: entry.beautifulThing!.trim(),
      }));
  }, [entries]);

  return (
    <section
      className={styles.anthology}
      aria-label="Sunday reflections anthology"
    >
      <div className={styles.inner}>
        <header className={styles.intro}>
          <p className={styles.subtitle}>
            A quiet record of fifty-two Sundays — everything worth keeping.
          </p>
          <span className={styles.counter}>
            {moments.length} {moments.length === 1 ? 'Sunday' : 'Sundays'} kept
          </span>
        </header>

        {moments.length === 0 ? (
          <div className={styles.emptyState}>
            <p className={styles.emptyTitle}>No Sunday reflections yet.</p>
            <p className={styles.emptyBody}>
              At the bottom of every Sunday cell in your calendar, jot down one
              beautiful thing from that week. They will gather here for you to
              read at the end of 2027.
            </p>
          </div>
        ) : (
          <ol className={styles.list}>
            {moments.map((moment, idx) => (
              <li key={moment.isoDate} className={styles.item}>
                <div className={styles.meta}>
                  <span className={styles.weekNum}>
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    className={styles.dateBtn}
                    onClick={() => onJumpToDate(moment.isoDate)}
                    title="Open this month"
                  >
                    {moment.label}
                  </button>
                </div>
                <p className={styles.quote}>“{moment.text}”</p>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
};