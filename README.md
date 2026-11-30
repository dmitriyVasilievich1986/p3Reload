[![Deploy static content to Pages](https://github.com/dmitriyVasilievich1986/p3Reload/actions/workflows/static.yml/badge.svg)](https://github.com/dmitriyVasilievich1986/p3Reload/actions/workflows/static.yml)

# P3Reload Calendar

Customizable day-by-day calendar for **Persona 3 Reload**.

The app comes with a full playthrough plan from April 2009 to January 2010. For every in-game day
it shows what to do in each time slot: social links, stat-raising activities, school questions,
prerequisites, exams and more. It also tracks how the protagonist's stats grow as the plan unfolds.

**Live:** https://dmitriyvasilievich1986.github.io/p3Reload/

## Features

- **Day view:** every event of the selected day as a card, ordered by time slot (Morning, Day Free
  Time, Day, Evening, Dark Hour, and so on). Full moons, holidays and exam days are marked.
- **Editable plan:** select a changeable slot, then pick a replacement from the events available at
  that time. Stats for every following day are recalculated automatically.
- **Availability rules:** each event knows when it can happen (date, weekday, time slot, stats,
  social link ranks, earlier prerequisites), so only valid choices are offered.
- **Stats tracking:** Academics, Charm and Courage, social link ranks and points, episodes and dorm
  activities, with tooltips showing the change since the start of the day.
- **Social link guides:** level-up dialogue with the best answers. Answers can be hidden to avoid
  spoilers.
- **Prerequisite checklists:** flag events (e.g. Tower, Devil, Hierophant) list what to do before
  a social link unlocks.
- **Settings in the URL:** the protagonist's name and surname (used in dialogue), spoiler
  visibility, dark theme and the selected day are all URL search params, so any view can be
  shared or bookmarked.
- **Import and export:** download the current plan as JSON, or load one back from a file.

## Tech stack

| Area          | Tools                                                                                                                      |
| ------------- | -------------------------------------------------------------------------------------------------------------------------- |
| UI            | [React 19](https://react.dev/), [React Router 8](https://reactrouter.com/) (URL search params as state)                    |
| Language      | [TypeScript 7](https://www.typescriptlang.org/)                                                                            |
| State         | [Zustand 5](https://github.com/pmndrs/zustand) with devtools                                                               |
| Styling       | [Tailwind CSS 3](https://tailwindcss.com/) via PostCSS and Autoprefixer, `classnames`, dark mode via a `dark` class        |
| Dates & utils | [Day.js](https://day.js.org/), [Lodash](https://lodash.com/)                                                               |
| Toolchain     | [Vite+](https://viteplus.dev/) (`vp`): dev server and build (Vite/Rolldown), tests (Vitest), lint (Oxlint), format (Oxfmt) |
| Testing       | Vitest + jsdom, [Testing Library](https://testing-library.com/) (`react`, `user-event`, `jest-dom`)                        |
| CI/CD         | GitHub Actions: lint, test, and deploy to GitHub Pages from `master`                                                       |

## Getting started

Requirements: Node.js 24 (as used in CI) and npm 12 (pinned in `devEngines`).

```bash
npm install
cp example.env .env   # VITE_GAME_VERSION, shown in the left drawer footer
npm run dev           # start the dev server at /p3Reload
```

### Scripts

| Command           | What it does                                                     |
| ----------------- | ---------------------------------------------------------------- |
| `npm run dev`     | Start the Vite+ dev server (`vp dev`).                           |
| `npm run build`   | Type check (`tsc -b`) and build for production.                  |
| `npm run preview` | Preview the production build.                                    |
| `npm run lint`    | Format (`vp fmt`), lint with autofix, and type check.            |
| `vp test`         | Run the test suite (`vp test run` for a single run, as CI does). |

## Project structure

```
p3Reload/
├── .github/workflows/      # CI: lint.yml, test.yml, static.yml (GitHub Pages deploy)
├── scripts/                # One-off helper scripts (e.g. transformDateToDayJS.ts)
├── types/                  # Extra type declarations
├── src/
│   ├── main.tsx            # Entry point: React root + BrowserRouter (basename /p3Reload)
│   ├── App.tsx             # Loads calendar data into the store, applies the dark theme, lays out panels
│   ├── index.css           # Tailwind directives
│   ├── assets/             # SVG icons
│   ├── components/         # React UI components (see below)
│   ├── constants/          # Static game data: arcanas, times, places, flags, social link names, settings
│   ├── services/           # Domain logic: calendar, days, events, availability rules, stats
│   │   └── Readme.md       # Detailed guide to every service
│   ├── store/              # Zustand store (calendar, current day, selected event)
│   │   └── Readme.md       # Store guide
│   ├── utils/              # Small formatters (prices, modifiers)
│   └── test/setup.ts       # Vitest setup (jest-dom matchers)
├── vite.config.ts          # Vite+ config: aliases, lint/format rules, test setup, base path
├── tailwind.config.js
└── postcss.config.js
```

Path aliases (`@components`, `@constants`, `@services`, `@store`, `@assets`, ...) are defined in
`vite.config.ts` and `tsconfig.app.json`.

### Components

| Component                                                                    | Role                                                                                 |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `leftDrawer`                                                                 | Collapsible rail with search, month navigation, settings, theme switch and versions. |
| `monthContainer`                                                             | A month's list of dates. Clicking one sets the `day` URL param.                      |
| `leftPanel`                                                                  | End-of-day character, social link, episode and dorm activity stats.                  |
| `centerPanel`                                                                | The selected day: navigation header and the event cards.                             |
| `rightPanel`                                                                 | Replacement events available for the selected slot, with search.                     |
| `card`                                                                       | Event card shell: time badge, header, body rows and actions.                         |
| `questionCard`                                                               | Social link dialogue with answers and points (spoiler-aware).                        |
| `row`                                                                        | Body rows for cards: `LabelRow`, `TextRow`, `CheckboxRow`, `ModifiersRow`.           |
| `settings`                                                                   | Settings modal: names, spoilers, calendar import and export.                         |
| `badge`, `tooltip`, `separator`, `tabs`, `darkThemeSwitch`, `dateStepButton` | Shared UI building blocks.                                                           |

### How it works

1. `src/services/calendar/data/<month>.json` describes the default plan: each day lists events by
   name with their time slot.
2. On startup, `App` calls `Calendar.deserialize(...)`. That turns every entry into an event
   instance through `eventFactory`. Then `Calendar.calculateStats(...)` walks the days in order,
   applying each event's stats change and passing the result on to the next day.
3. The result is stored in `useMainStore`. The panels read the current day from it, and editing a
   slot replaces the event and recalculates the calendar.

See [`src/services/Readme.md`](src/services/Readme.md) and [`src/store/Readme.md`](src/store/Readme.md)
for the details.

## Testing

Tests sit next to the code as `*.test.ts(x)` and run in jsdom:

```bash
vp test              # watch mode
vp test run          # single run
vp test run src/components/separator   # a single folder
```

Testing Library's automatic cleanup isn't enabled, so component tests call `cleanup()` in
`afterEach`.
