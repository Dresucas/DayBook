import React, { useState, useRef, useEffect } from 'react';
import type { BulletItem, DayEntry, DayMeta } from '../../types/journal';
import styles from './DayCell.module.css';

interface DayCellProps {
  day: DayMeta;
  entry?: DayEntry;
  onChange: (
    isoDate: string,
    bullets: BulletItem[],
    beautifulThing?: string
  ) => void;
}

export const DayCell: React.FC<DayCellProps> = ({ day, entry, onChange }) => {
  const initialBullets = entry?.bullets ?? [];
  const initialBeautiful = entry?.beautifulThing ?? '';

  const [drafts, setDrafts] = useState<BulletItem[]>(initialBullets);
  const [beautifulDraft, setBeautifulDraft] = useState<string>(initialBeautiful);
  const [isEditing, setIsEditing] = useState(false);
  const [focusedId, setFocusedId] = useState<string | null>(null);

  const cellRef = useRef<HTMLElement | null>(null);
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const beautifulRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!isEditing) {
      setDrafts(entry?.bullets ?? []);
      setBeautifulDraft(entry?.beautifulThing ?? '');
    }
  }, [entry, isEditing]);

  useEffect(() => {
    if (focusedId && inputRefs.current[focusedId]) {
      const el = inputRefs.current[focusedId];
      el?.focus();
      const len = el?.value.length ?? 0;
      el?.setSelectionRange(len, len);
      setFocusedId(null);
    }
  }, [focusedId, drafts]);

  const hasEntries =
    drafts.some((b) => b.text.trim().length > 0) ||
    beautifulDraft.trim().length > 0;

  const exitCell = (
    currentDrafts: BulletItem[],
    currentBeautiful: string
  ) => {
    setIsEditing(false);
    const cleaned = currentDrafts.filter((b) => b.text.trim().length > 0);
    const cleanedBeautiful = currentBeautiful.trim();
    setDrafts(cleaned);
    setBeautifulDraft(cleanedBeautiful);
    onChange(day.isoDate, cleaned, cleanedBeautiful);

    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  };

  const handleCellClick = (e: React.MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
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
    setFocusedId(last.id);
  };

  const handleCellBlur = (e: React.FocusEvent<HTMLElement>) => {
    const nextFocused = e.relatedTarget as Node | null;
    if (nextFocused && cellRef.current?.contains(nextFocused)) {
      return;
    }
    exitCell(drafts, beautifulDraft);
  };

  const handleTextChange = (id: string, value: string) => {
    const next = drafts.map((item) =>
      item.id === id ? { ...item, text: value } : item
    );
    setDrafts(next);
    onChange(day.isoDate, next, beautifulDraft);
  };

  const handleBeautifulChange = (value: string) => {
    setBeautifulDraft(value);
    onChange(day.isoDate, drafts, value);
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number,
    item: BulletItem
  ) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (item.text.trim() === '' && index === drafts.length - 1) {
        if (day.isSunday) {
          beautifulRef.current?.focus();
        } else {
          exitCell(drafts, beautifulDraft);
        }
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
      exitCell(drafts, beautifulDraft);
    } else if (e.key === 'Backspace' && item.text === '') {
      e.preventDefault();
      const next = drafts.filter((b) => b.id !== item.id);
      setDrafts(next);
      onChange(day.isoDate, next, beautifulDraft);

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

  const handleBeautifulKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      exitCell(drafts, beautifulDraft);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      exitCell(drafts, beautifulDraft);
    }
  };

  return (
    <article
      ref={cellRef}
      tabIndex={-1}
      className={`${styles.cell} ${hasEntries ? styles.frosted : ''} ${
        isEditing ? styles.editing : ''
      } ${day.isToday ? styles.today : ''} ${day.isSunday ? styles.sunday : ''}`}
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

      {day.isSunday && (
        <div
          className={styles.sundayBox}
          onClick={(e) => {
            e.stopPropagation();
            setIsEditing(true);
            beautifulRef.current?.focus();
          }}
        >
          <span className={styles.sundayLabel}>✦ One beautiful thing this week</span>
          <textarea
            ref={beautifulRef}
            rows={2}
            value={beautifulDraft}
            placeholder="Something quiet or good this week..."
            className={styles.sundayInput}
            onFocus={() => setIsEditing(true)}
            onChange={(e) => handleBeautifulChange(e.target.value)}
            onKeyDown={handleBeautifulKeyDown}
          />
        </div>
      )}
    </article>
  );
};