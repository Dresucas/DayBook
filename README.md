# Journal | StillDays

A quiet, local-first daily bullet journal and weekly reflection ledger built with React, TypeScript, and Vite. Designed with a minimalist obsidian-and-brass aesthetic, zero sign-up friction, and complete on-device privacy.

**Live App:** [stilldays.vercel.app](https://stilldays.vercel.app)

---

## Features

- **Zero Accounts & Local-First Privacy:** Opens straight into your active month grid and saves entries automatically to browser `localStorage` (`glass_journal_entries_v1`)—no servers, tracking, or sign-ups.
- **Keyboard-Driven Daily Bullets:** Click any date cell to start writing immediately. Press `Enter` to add a new bullet, `Backspace` on an empty bullet to remove it, `ArrowUp`/`ArrowDown` to move between lines, and `Esc` to exit cleanly.
- **Sunday "One Beautiful Thing" Ritual:** Every Sunday cell features a dedicated reflection prompt (`✦ One beautiful thing`) to capture one meaningful or quiet moment from the week.
- **2027 Sundays Anthology (`✦ Sundays`):** Gathers every weekly Sunday reflection chronologically into a single literary reading view, complete with clickable dates to jump back to that week.
- **Rolling Multi-Month Overview:** Click the **Journal | StillDays** title in the top bar to zoom out into an activity heatmap spanning from the current month through December 2027.

---

## Tech Stack

- **Framework:** React 18 + TypeScript
- **Build Tool:** Vite
- **Styling:** CSS Modules (`Newsreader` serif + `Plus Jakarta Sans` UI typography)
- **Icons:** Lucide React
- **Persistence:** Browser `localStorage` with automatic schema normalization

---

## Project Structure

```text
glass-journal/
├── index.html
├── package.json
└── src/
    ├── components/
    │   ├── BeautifulThingsView/   # Chronological Sunday reflections anthology
    │   ├── DayCell/               # Individual day cell + Sunday reflection footer
    │   └── YearOverview/          # Multi-month activity matrix view
    ├── hooks/
    │   └── useJournalStorage.ts   # localStorage persistence & migration
    ├── types/
    │   └── journal.ts             # Data models for entries, bullets, and day metadata
    ├── utils/
    │   └── journalUtils.ts        # Date formatting & rolling calendar helpers
    ├── App.tsx
    ├── App.module.css
    └── index.css
