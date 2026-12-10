import React from 'react';
import type { JournalStore } from '../../types/journal';
import { getMonthDays, getRollingYearMonths } from '../../utils/journalUtils';
import styles from './YearOverview.module.css';

interface YearOverviewProps {
  entries: JournalStore;
  activeYear: number;
  activeMonth: number;
  onSelectMonth: (year: number, month: number) => void;
}

export const YearOverview: React.FC<YearOverviewProps> = ({
  entries,
  activeYear,
  activeMonth,
  onSelectMonth,
}) => {
  const months = getRollingYearMonths();

  const getIntensityClass = (count: number) => {
    if (count === 0) return styles.level0;
    if (count === 1) return styles.level1;
    if (count === 2) return styles.level2;
    return styles.level3;
  };

  const getDayScore = (isoDate: string) => {
    const entry = entries[isoDate];
    if (!entry) return 0;
    return entry.bullets.length + (entry.beautifulThing?.trim() ? 1 : 0);
  };

  return (
    <section
      className={styles.yearGrid}
      aria-label="Current month and next 11 months"
    >
      {months.map((slot) => {
        const days = getMonthDays(slot.year, slot.month);
        const isCurrentView =
          slot.year === activeYear && slot.month === activeMonth;

        const loggedDaysCount = days.filter(
          (d) => getDayScore(d.isoDate) > 0
        ).length;

        return (
          <button
            key={`${slot.year}-${slot.month}`}
            type="button"
            className={`${styles.monthCard} ${
              isCurrentView ? styles.activeCard : ''
            } ${loggedDaysCount > 0 ? styles.hasActivity : ''}`}
            onClick={() => onSelectMonth(slot.year, slot.month)}
          >
            <div className={styles.cardHeader}>
              <span className={styles.monthLabel}>{slot.shortLabel}</span>
              <span className={styles.statLabel}>
                {loggedDaysCount > 0 ? `${loggedDaysCount}d` : ''}
              </span>
            </div>

            <div className={styles.miniMatrix} aria-hidden="true">
              {days.map((day) => {
                const count = getDayScore(day.isoDate);
                return (
                  <span
                    key={day.isoDate}
                    title={`${day.label}: ${count} ${
                      count === 1 ? 'note' : 'notes'
                    }`}
                    className={`${styles.daySquare} ${getIntensityClass(
                      count
                    )} ${day.isToday ? styles.todaySquare : ''}`}
                  />
                );
              })}
            </div>
          </button>
        );
      })}
    </section>
  );
};