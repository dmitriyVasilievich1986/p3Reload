# Store

Global client state lives in [Zustand](https://github.com/pmndrs/zustand) stores. There is currently
one store, `main`, imported through the `@store/*` alias.

Settings such as the protagonist's name, spoiler visibility, dark theme and the selected day are
**not** kept here. They live in URL search params, so they stay shareable and bookmarkable (see
`@constants/settings`). The store only holds runtime state built from those params and the
calendar data.

| Store  | Hook           | Purpose                                                                        |
| ------ | -------------- | ------------------------------------------------------------------------------ |
| `main` | `useMainStore` | The loaded calendar, the day being viewed, and the event selected for editing. |

---

## `main` (`useMainStore`)

**Purpose:** shares the planner's working state between the panels. `App` loads the calendar,
`CenterPanel` resolves the current day from the `day` URL param, `RightPanel` swaps events, and
`LeftPanel` shows the current day's stats.

The store is wrapped in Zustand's `devtools` middleware, so each setter shows up by name
(`setCalendar`, `setCurrentDay`, and so on) in Redux DevTools.

### State

| Field           | Type                       | Meaning                                                                                                                                  |
| --------------- | -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `calendar`      | `Calendar \| null`         | The full calendar with stats calculated. `null` until `App` loads it.                                                                    |
| `currentDay`    | `Day \| null \| undefined` | The day being viewed. `null` means not resolved yet. `undefined` means the `day` param matches no calendar day (shows "Date not found"). |
| `selectedEvent` | `BaseEvent \| null`        | The event card selected in the center panel. The right panel offers replacements for its slot.                                           |
| `isLoading`     | `boolean`                  | A general loading flag. It defaults to `false` and nothing in the app sets it yet.                                                       |

### Actions

`setCalendar(calendar)`, `setCurrentDay(day)`, `setSelectedEvent(event)`, `setIsLoading(isLoading)`.
Each one replaces its field.

The services are immutable, so whenever you change the calendar, **set all three together**: the
new calendar, the matching new `Day` from it, and a selected event from that new day (or `null`).
Otherwise the panels keep pointing at stale objects.

### Usage

Loading the calendar once (from `App.tsx`):

```tsx
import { useMainStore } from '@store/main';

const { calendar, setCalendar } = useMainStore();

useEffect(() => {
  if (calendar === null) {
    const calendar = Calendar.deserialize([...(AprilData as DaySerializedType[]) /* , ... */]);
    setCalendar(Calendar.calculateStats(calendar, undefined, false, false));
  }
}, [calendar, setCalendar]);
```

Reading the current day (from `LeftPanel.tsx`):

```tsx
const { currentDay } = useMainStore();

if (currentDay == null) {
  return <section aria-label="Left panel" className={sectionClassName} />;
}
const { characterStats, socialLinkStats } = currentDay.statsAtEndOfDay;
```

Replacing an event and keeping all three fields in sync (from `RightPanel.tsx`):

```tsx
const { selectedEvent, calendar, currentDay, setCalendar, setCurrentDay, setSelectedEvent } =
  useMainStore();

setCalendar(nextCalendar);
setCurrentDay(nextDay);
setSelectedEvent(nextDay.getEvent(selectedEvent.time));
```

Importing a calendar from a file (from `Settings.tsx`):

```tsx
setCalendar(importedCalendar);
setCurrentDay(null); // CenterPanel resolves it again from the `day` URL param
setSelectedEvent(null);
```

### Testing

Outside React, read and reset the store with `getState` / `setState` (from `CenterPanel.test.tsx`):

```ts
beforeEach(() => {
  useMainStore.setState({
    isLoading: false,
    calendar: null,
    currentDay: null,
    selectedEvent: null,
  });
});

useMainStore.getState().setCalendar(new Calendar({ days: [day] }));
expect(useMainStore.getState().currentDay).toBe(day);
```

Reset the store in `beforeEach` or `afterEach`. Zustand state is a module-level singleton, so it
carries over between tests.
