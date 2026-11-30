# Services

Framework-agnostic domain logic for the Persona 3 Reload calendar planner. React components and the
store (`@store/main`) call into these services. The services don't depend on the UI, except that
events render their own `Card`.

All services are imported through the `@services/*` alias.

| Service        | Purpose                                                                 |
| -------------- | ----------------------------------------------------------------------- |
| `calendar`     | The whole in-game year: loads days, looks up dates, recalculates stats. |
| `day`          | One date: its events and the stats at the start and end of the day.     |
| `event`        | Everything that can happen in a time slot (social links, flags, etc.).  |
| `availability` | Composable rules that decide whether an event can happen.               |
| `stats`        | Immutable player state: character stats, social links, flags, and more. |
| `fixtures`     | Factory helpers for building test data.                                 |

How they fit together:

```
calendar/data/*.json ──deserialize──▶ Calendar ─┬─▶ Day ─┬─▶ BaseEvent ──uses──▶ AvailabilityBase[]
                                                │        └─ Stats (start / end of day)
                                                └─ calculateStats(): chains Stats day by day
```

---

## `calendar`

**Purpose:** holds the ordered list of `Day`s for the playable year. It deserializes the monthly
JSON data, finds a day and its neighbours, builds the `IsAvailableProps` that events need, and
recalculates stats for every day in order.

**Main API** (`Calendar`):

- `Calendar.deserialize(data: DaySerializedType[])` builds a calendar from JSON.
- `Calendar.calculateStats(calendar, startFrom?, throwIfNotAvailable = true, throwIfMultipleEvents = true)`
  walks the days in order and passes each day's end stats into the next day's start stats. Days
  before `startFrom` are kept as they are.
- `calendar.getDay(date)` returns `{ currentDay, previousDay, nextDay, weekAgoDay }` and their indexes.
- `calendar.getIsAvailableProps(date, time)` returns the context an event needs to check its rules.
- `calendar.replaceEvent(date, time, newEvent)` returns a new `Calendar` with that slot replaced.
- `calendar.updateSocialLinkIsRomantic(arcana, isRomantic)` and `calendar.serialize()`.

**Data:** `calendar/data/<month>.json` holds the default plan for each month, from April to January.
Each entry looks like `{ date, events: [{ name, props }] }`, where `name` is an `EventNames` value
and `props` holds at least `time`, `skipCheck` and `isChangeable`.

**Usage** (from `App.tsx`):

```ts
import { Calendar } from '@services/calendar';
import AprilData from '@services/calendar/data/april.json';

const calendar = Calendar.deserialize([...(AprilData as DaySerializedType[]) /* , ... */]);
setCalendar(Calendar.calculateStats(calendar, undefined, false, false));
```

Replacing an event (from `CenterPanel.tsx`):

```ts
const nextCalendar = calendar.replaceEvent(currentDay.date, event.time, newEvent);
const { currentDay: nextDay } = nextCalendar.getDay(currentDay.date);
```

---

## `day`

**Purpose:** a single date. It holds that date's events plus `statsAtStartOfDay` and
`statsAtEndOfDay`. It sorts events by time slot, filters out events that aren't available, and
applies each event's stats change in order.

**Main API** (`Day`):

- `Day.deserialize(data)` / `day.serialize()`
- `Day.calculateStats(day, isAvailableProps, stats, throwIfNotAvailable, throwIfMultipleEvents)`
  returns a new `Day` with the events' stat changes applied. It's called by `Calendar.calculateStats`.
- `Day.sortEvents(events)` orders events by `Times` slot (Exam Results, Morning, Edogawa Medicine,
  Day Free Time, Day, Evening Free Time, Evening, Night, Dark Hour).
- `Day.filterEvents(...)` drops unavailable or duplicate-slot events, or throws on them.
- `day.getEvent(time)`, `day.getEventByName(name)`, `day.replaceEvent(time, event)`
- `day.isFullMoon()`, `day.isExamDay()`, `day.isDayOff()`

**Usage** (from `CenterPanel.tsx`):

```ts
{currentDay.date.format('MMMM D, dddd')}
{day.isFullMoon() ? <SpecialDayIcon src={moonIcon} ... /> : null}
```

---

## `event`

**Purpose:** everything that can fill a time slot. Each event is a class that extends `BaseEvent`
and defines:

- `static name`: a unique `EventNames` key, used in the JSON data.
- `static availabilities`: a list of `AvailabilityBase` rules (see below).
- `calculateStats(props)`: returns the new `Stats` after the event happens.
- `render(props)`: returns the event's `Card`.

Instances carry `time`, `skipCheck` (bypass the availability rules) and `isChangeable` (the user
can swap this event out).

**Event groups** (`event/models/`):

| Folder                       | What it covers                                                 |
| ---------------------------- | -------------------------------------------------------------- |
| `socialLinkEvents`           | One class per arcana (`SocialLinkEventBase`) with level data.  |
| `flagEvents`                 | Prerequisite steps that record a flag (e.g. `TowerFlagEvent`). |
| `characterStatsModifyEvents` | Activities that raise Academics, Charm or Courage.             |
| `schoolQuestions`            | In-class questions and their answers.                          |
| `naganakiShrine`             | Shrine events that improve a social link.                      |
| `episodes`                   | Episode social links (e.g. Iori, Sanada).                      |
| `dormActivities`             | Dorm activities.                                               |
| `PCProgramEvents`            | PC programs.                                                   |
| `specialEvents`              | `Empty`, `Text`, `Tartarus`, `ExamResults`, `EdogawaMedicine`. |

**Main API:**

- `eventFactory(name, props)` creates an event instance from its name. This is how JSON data
  becomes events.
- `Events`: a map of every event class by name.
- `BaseEvent`: `isAvailable(props)`, `getName()`, `serialize()`.

**Usage** (from `CenterPanel.tsx`):

```ts
import { eventFactory, BaseEvent } from '@services/event';
import { SpecialEventsNames } from '@services/event/models/specialEvents/types';

const newEvent = eventFactory(SpecialEventsNames.Empty, {
  time: event.time,
  skipCheck: false,
  isChangeable: true,
});
```

**Adding a flag event** (pattern from `flagEvents/HierophantFlagEvent.tsx`):

```ts
export class HierophantFlagEvent extends BaseEvent {
  static readonly name: FlagEventsNamesType = FlagEventsNames.HierophantFlag;
  static readonly availabilities: AvailabilityBase[] = [
    new IsEventInHistoryAvailability({ name: Flags.HierophantFlag, isInHistory: false }),
    new DateAvailability({ operator: 'ge', value: dayjs('2009-04-25') }),
  ];

  calculateStats(this: HierophantFlagEvent, _props: IsAvailableProps): Stats {
    const additionalStats = this.stats.additionalStats.addEvent(Flags.HierophantFlag);
    return this.stats.updateAdditionalStats(additionalStats);
  }
  // render(...) returns a <Card />
}
```

Then:

1. Add the flag to `@constants/flags`.
2. Add the event name to `flagEvents/types.ts`.
3. Register the class in `flagEvents/index.ts`.
4. Use it from the calendar JSON.
5. Optionally, require it from a social link with
   `new IsEventInHistoryAvailability({ name: Flags.X, isInHistory: true })`.

---

## `availability`

**Purpose:** small rule objects that decide whether an event can happen. Each rule extends
`AvailabilityBase` and implements `isAvailable(props: IsAvailableProps): boolean`. An event is
available only when all of its `static availabilities` return `true`.

`IsAvailableProps` holds `{ time, date, stats, event, currentDay, previousDay, dayWeekBefore }`.

**Rules:**

| Rule                                 | Constructor props                                                                                                                                                     |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `TimeAvailability`                   | `{ times: TimesType[] }`                                                                                                                                              |
| `DateAvailability`                   | `{ operator: 'ge'\|'gt'\|'le'\|'lt'\|'eq'\|'neq', value: Dayjs }`, `{ operator: 'in'\|'notIn', value: Dayjs[] }`, or `{ operator: 'between', value: [Dayjs, Dayjs] }` |
| `DayOfWeekAvailability`              | `{ daysOfWeek: DayOfWeekType[] }`                                                                                                                                     |
| `DayOffAvailability`                 | `{ isAvailableOnADayOff?: boolean }`                                                                                                                                  |
| `ExamAvailability`                   | `{ isAvailableOnAnExamDay?: boolean }`                                                                                                                                |
| `CharacterStatsAvailability`         | `{ name, operator, level }`                                                                                                                                           |
| `SocialLinkLevelAvailability`        | `{ name: ArcanasType, operator, level }`                                                                                                                              |
| `IsLevelUpAvailable`                 | `{ name: ArcanasType, isLevelUpAvailable?: boolean }`                                                                                                                 |
| `IsEventInHistoryAvailability`       | `{ name: string, isInHistory?: boolean, previousDay?: boolean }`                                                                                                      |
| `isDormActivitiesLevelUpAvailable`   | `{ name, isLevelUpAvailable?: boolean }`                                                                                                                              |
| `TartarusAvailability`               | none                                                                                                                                                                  |
| `FalseAvailability`                  | none (always `false`)                                                                                                                                                 |
| `AndAvailability` / `OrAvailability` | `{ availabilities: AvailabilityBase[] }`, for combining rules                                                                                                         |

**Usage** (from `socialLinkEvents/moon/Moon.tsx`):

```ts
static readonly availabilities: AvailabilityBase[] = [
  new IsLevelUpAvailable({ name: Arcanas.Moon, isLevelUpAvailable: true }),
  new TimeAvailability({ times: [Times.Day] }),
  new OrAvailability({
    availabilities: [
      new DayOffAvailability({ isAvailableOnADayOff: false }),
      new SocialLinkLevelAvailability({ name: Arcanas.Moon, operator: 'ge', level: 1 }),
    ],
  }),
];
```

---

## `stats`

**Purpose:** the player's state at a point in time. Every class is immutable: update methods return
a new instance, and `Stats` puts the pieces together.

| Class                 | Holds                                             | Key methods                                                                                                                  |
| --------------------- | ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `Stats`               | All of the below                                  | `updateCharacterStats`, `updateSocialLinkStats`, `updateAdditionalStats`, `updateEpisodesStats`, `updateDormActivitiesStats` |
| `CharacterStats`      | Academics, Charm, Courage points                  | `modify(modifiers)`, `getCharmModifier()`, `static getCharacterStatsLevelFromPoints(name, points)`                           |
| `SocialLinkStats`     | Level, points and romance state per arcana        | `increaseLevel(...)`, `increasePoints(...)`, `updateIsRomantic(...)`, `getIsNewLevel(...)`                                   |
| `SocialLinkLevel`     | One social link rank: points needed and questions | `getPointsWithModifier(modifier)`, `getIsCardNeeded(...)`                                                                    |
| `AdditionalStats`     | Event history (flags) and the after-exam modifier | `addEvent(name)`, `isEventHappened(name)`, `updateAfterExamModifier(...)`                                                    |
| `EpisodesStats`       | Episode link levels                               | `increaseLevel(linkName, amount?)`                                                                                           |
| `DormActivitiesStats` | Dorm activity levels                              | `increaseLevel(linkName, amount?)`                                                                                           |

**Usage** (from `specialEvents/EdogawaMedicineEvent.tsx`):

```ts
calculateStats(this: EdogawaMedicineEvent, _props: IsAvailableProps): Stats {
  const characterStats = this.stats.characterStats.modify(
    (this.constructor as typeof EdogawaMedicineEvent).modifiers
  );
  return this.stats.updateCharacterStats(characterStats);
}
```

Reading stats for the UI (from `LeftPanel.tsx`):

```ts
const { characterStats, socialLinkStats } = currentDay.statsAtEndOfDay;
const level = CharacterStats.getCharacterStatsLevelFromPoints(statName, characterStats[statName]);
```

---

## `fixtures`

**Purpose:** test-only factories with sensible defaults, so tests only spell out what matters.

`createTimeFixture`, `createDateFixture`, `createCharacterStatsFixture`, `createSocialLinkStatsFixture`,
`createAdditionalStatsFixture`, `createEpisodesStatsFixture`, `createDormActivitiesStatsFixture`,
`createStatsFixture`, `createEventFixture`, `createDayFixture`, `createIsAvailablePropsFixture`.

**Usage** (from `LeftPanel.test.tsx`):

```ts
import { createDayFixture, createStatsFixture } from '@services/fixtures';

const day = createDayFixture({
  statsAtStartOfDay: createStatsFixture({ socialLinkStats: createMagicianSocialLinkStats(12) }),
  statsAtEndOfDay: createStatsFixture({ socialLinkStats: createMagicianSocialLinkStats(20) }),
});
```
