import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { DayCell } from './components/DayCell/DayCell';
import { YearOverview } from './components/YearOverview/YearOverview';
import { BeautifulThingsView } from './components/BeautifulThingsView/BeautifulThingsView';
import { useJournalStorage } from './hooks/useJournalStorage';
import { getMonthDays, getRollingYearMonths } from './utils/journalUtils';
import styles from './App.module.css';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

type ViewMode = 'month' | 'year' | 'anthology';

export function App() {
  const rollingMonths = useMemo(() => getRollingYearMonths(), []);
  const firstSlot = rollingMonths[0];
  const lastSlot = rollingMonths[rollingMonths.length - 1];

  const [cursor, setCursor] = useState({
    year: firstSlot.year,
    month: firstSlot.month,
  });
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const { entries, updateDayEntry } = useJournalStorage();

  const days = useMemo(
    () => getMonthDays(cursor.year, cursor.month),
    [cursor.year, cursor.month]
  );

  const sundayCount = useMemo(
    () =>
      Object.values(entries).filter((e) => Boolean(e.beautifulThing?.trim()))
        .length,
    [entries]
  );

  const isAtStart =
    cursor.year === firstSlot.year && cursor.month === firstSlot.month;
  const isAtEnd =
    cursor.year === lastSlot.year && cursor.month === lastSlot.month;

  const handlePrevMonth = () => {
    if (isAtStart) return;
    setCursor((prev) =>
      prev.month === 0
        ? { year: prev.year - 1, month: 11 }
        : { year: prev.year, month: prev.month - 1 }
    );
  };

  const handleNextMonth = () => {
    if (isAtEnd) return;
    setCursor((prev) =>
      prev.month === 11
        ? { year: prev.year + 1, month: 0 }
        : { year: prev.year, month: prev.month + 1 }
    );
  };

  const handleSelectMonthFromOverview = (year: number, month: number) => {
    setCursor({ year, month });
    setViewMode('month');
  };

  const handleJumpToDate = (isoDate: string) => {
    const [y, m] = isoDate.split('-').map(Number);
    setCursor({ year: y, month: m - 1 });
    setViewMode('month');
  };

  return (
    <div className={styles.viewport}>
      <main className={styles.container}>
        <header className={styles.topBar}>
          <button
            type="button"
            onClick={() =>
              setViewMode((prev) => (prev === 'year' ? 'month' : 'year'))
            }
            className={styles.titleToggle}
            title={
              viewMode === 'year'
                ? 'Return to month view'
                : `Zoom out (${firstSlot.shortLabel} – ${lastSlot.shortLabel})`
            }
          >
            {viewMode === 'year' ? (
              <h1 className={styles.monthTitle}>
                {firstSlot.shortLabel}{' '}
                <span className={styles.yearText}>— {lastSlot.shortLabel}</span>
              </h1>
            ) : viewMode === 'anthology' ? (
              <h1 className={styles.monthTitle}>
                Beautiful Things <span className={styles.yearText}>2027</span>
              </h1>
            ) : (
              <h1 className={styles.monthTitle}>
                {MONTH_NAMES[cursor.month]}{' '}
                <span className={styles.yearText}>{cursor.year}</span>
              </h1>
            )}
          </button>

          <nav className={styles.monthNav} aria-label="Journal controls">
            <button
              type="button"
              onClick={() =>
                setViewMode((prev) =>
                  prev === 'anthology' ? 'month' : 'anthology'
                )
              }
              className={`${styles.anthologyBtn} ${
                viewMode === 'anthology' ? styles.anthologyBtnActive : ''
              }`}
              title="Read all Sunday reflections"
            >
              ✦ Sundays{sundayCount > 0 ? ` (${sundayCount})` : ''}
            </button>

            {viewMode === 'month' && (
              <>
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  disabled={isAtStart}
                  className={styles.navBtn}
                  aria-label="Previous month"
                >
                  <ChevronLeft size={16} strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  disabled={isAtEnd}
                  className={styles.navBtn}
                  aria-label="Next month"
                >
                  <ChevronRight size={16} strokeWidth={1.75} />
                </button>
              </>
            )}
          </nav>
        </header>

        {viewMode === 'year' && (
          <YearOverview
            entries={entries}
            activeYear={cursor.year}
            activeMonth={cursor.month}
            onSelectMonth={handleSelectMonthFromOverview}
          />
        )}

        {viewMode === 'anthology' && (
          <BeautifulThingsView
            entries={entries}
            onJumpToDate={handleJumpToDate}
          />
        )}

        {viewMode === 'month' && (
          <section
            key={`${cursor.year}-${cursor.month}`}
            className={styles.grid}
            aria-label="Monthly journal grid"
          >
            {days.map((day) => (
              <DayCell
                key={day.isoDate}
                day={day}
                entry={entries[day.isoDate]}
                onChange={updateDayEntry}
              />
            ))}
          </section>
        )}
      </main>
    </div>
  );
}

export default App;