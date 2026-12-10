import React, { useState, useRef, useEffect } from 'react';
import type { BulletItem, DayMeta } from '../../types/journal';
import styles from './DayCell.module.css';

interface DayCellProps {
  day: DayMeta;
  bullets: BulletItem[];
  onChange: (isoDate: string, bullets: BulletItem[]) => void;
}

export const DayCell: React.FC<DayCellProps> = ({ day, bullets, onChange }) => {
  const [drafts, setDrafts] = useState<BulletItem[]>(bullets);
  const [isEditing, setIsEditing] = useState(false);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const cellRef = useRef<HTMLElement | null>(null);
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  // Sync from storage only when not actively editing this cell
  useEffect(() => {
    if (!isEditing) {
      setDrafts(bullets);
    }
  }, [bullets, isEditing]);

  // Focus newly created or targeted bullet input
  useEffect(() => {
    if (focusedId && inputRefs.current[focusedId]) {
      const el = inputRefs.current[focusedId];
      el?.focus();
      // Place cursor at end of text
      const len = el?.value.length ?? 0;
      el?.setSelectionRange(len, len);
      setFocusedId(null);
    }
  }, [focusedId, drafts]);

  const hasEntries = drafts.some((b) => b.text.trim().length > 0);

  const exitCell = (currentDrafts: BulletItem[]) => {
    setIsEditing(false);
    const cleaned = currentDrafts.filter((b) => b.text.trim().length > 0);
    setDrafts(cleaned);
    onChange(day.isoDate, cleaned);
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  };

  // Clicking anywhere in the cell (header, empty space, or below bullets) opens typing
  const handleCellClick = (e: React.MouseEvent<HTMLElement>) => {
    // If user clicked directly on an existing input, let native focus handle it
    if ((e.target as HTMLElement).tagName === 'INPUT') {
      setIsEditing(true);
      return;
    }

    setIsEditing(true);

    if (drafts.length === 0) {
      const newId = crypto.randomUUID();
      setDrafts([{ id: newId, text: '' }]);
      setFocusedId(newId);
      return;
    }

    const last = drafts[drafts.length - 1];
    if (last.text.trim() !== '') {
      // Focus the last line at the end so you can keep typing or hit Enter
      setFocusedId(last.id);
    } else {
      setFocusedId(last.id);
    }
  };

  // Only exit when focus leaves the entire cell (clicking outside)
  const handleCellBlur = (e: React.FocusEvent<HTMLElement>) => {
    const nextFocused = e.relatedTarget as Node | null;
    if (nextFocused && cellRef.current?.contains(nextFocused)) {
      return; // Still moving between bullets inside this same cell
    }
    exitCell(drafts);
  };

  const handleTextChange = (id: string, value: string) => {
    const next = drafts.map((item) =>
      item.id === id ? { ...item, text: value } : item
    );
    setDrafts(next);
    onChange(day.isoDate, next);
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number,
    item: BulletItem
  ) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      // Pressing Enter on an empty last bullet exits the cell cleanly
      if (item.text.trim() === '' && index === drafts.length - 1) {
        exitCell(drafts);
        return;
      }
      if (item.text.trim() === '') return;

      const newId = crypto.randomUUID();
      const next = [
        ...drafts.slice(0, index + 1),
        { id: newId, text: '' },
        ...drafts.slice(index + 1),
      ];
      setDrafts(next);
      setFocusedId(newId);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      exitCell(drafts);
    } else if (e.key === 'Backspace' && item.text === '') {
      e.preventDefault();
      const next = drafts.filter((b) => b.id !== item.id);
      setDrafts(next);
      onChange(day.isoDate, next);

      if (index > 0) {
        setFocusedId(drafts[index - 1].id);
      } else if (next.length > 0) {
        setFocusedId(next[0].id);
      } else {
        setIsEditing(false);
      }
    } else if (e.key === 'ArrowUp' && index > 0) {
      e.preventDefault();
      setFocusedId(drafts[index - 1].id);
    } else if (e.key === 'ArrowDown' && index < drafts.length - 1) {
      e.preventDefault();
      setFocusedId(drafts[index + 1].id);
    }
  };

  return (
    <article
      ref={cellRef}
      tabIndex={-1}
      className={`${styles.cell} ${hasEntries || isEditing ? styles.frosted : ''} ${
        isEditing ? styles.editing : ''
      } ${day.isToday ? styles.today : ''}`}
      onClick={handleCellClick}
      onBlur={handleCellBlur}
    >
      <header className={styles.header}>
        <h2 className={styles.dateHeading}>{day.label}</h2>
        <span className={styles.weekday}>{day.weekday}</span>
      </header>

      <ul className={styles.bulletList}>
        {drafts.map((item, idx) => (
          <li key={item.id} className={styles.bulletRow}>
            <span className={styles.dot} aria-hidden="true">
              •
            </span>
            <input
              ref={(el) => {
                inputRefs.current[item.id] = el;
              }}
              type="text"
              value={item.text}
              placeholder="Write a note..."
              className={styles.bulletInput}
              onFocus={() => setIsEditing(true)}
              onChange={(e) => handleTextChange(item.id, e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, idx, item)}
            />
          </li>
        ))}
      </ul>

      {drafts.length === 0 && !isEditing && (
        <p className={styles.emptyHint}>Click to write...</p>
      )}
    </article>
  );
};