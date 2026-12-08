import dayjs, { type Dayjs } from 'dayjs';
import { cloneElement, isValidElement, useEffect, useRef, type ReactElement } from 'react';
import { useSearchParams } from 'react-router';

import holidayIcon from '@assets/holiday.svg';
import moonIcon from '@assets/moon.svg';
import studyIcon from '@assets/study.svg';
import { type CardProps } from '@components/card';
import { DateStepButton, DateStepDirections } from '@components/dateStepButton';
import { Tooltip, TooltipPositions } from '@components/tooltip';
import { DEFAULT_DAY } from '@constants/dates';
import {
  DEFAULT_MAIN_CHAR_NAME_PARAM,
  DEFAULT_MAIN_CHAR_SURNAME_PARAM,
  SettingsParams,
} from '@constants/settings';
import { eventFactory, BaseEvent } from '@services/event';
import { SocialLinkEventBase } from '@services/event/models/socialLinkEvents/base';
import { SpecialEventsNames } from '@services/event/models/specialEvents/types';
import { useMainStore } from '@store/main';

import type { Day } from '@services/day';

function SpecialDayIcon({
  src,
  alt,
  tooltip,
  invert = false,
}: {
  src: string;
  alt: string;
  tooltip: string;
  invert?: boolean;
}) {
  return (
    <Tooltip content={tooltip} position={TooltipPositions.bottom}>
      <img src={src} alt={alt} className={invert ? 'size-6 dark:invert' : 'size-6'} />
    </Tooltip>
  );
}

function SpecialDayIcons({ day }: { day: Day }) {
  return (
    <>
      {day.isFullMoon() ? (
        <SpecialDayIcon src={moonIcon} alt="Full moon" tooltip="A full moon occurs on this day" />
      ) : null}
      {day.isDayOff() ? (
        <SpecialDayIcon
          src={holidayIcon}
          alt="Holiday"
          tooltip="School is closed on this day"
          invert
        />
      ) : null}
      {day.isExamDay() ? (
        <SpecialDayIcon
          src={studyIcon}
          alt="Exam day"
          tooltip="Exams are held on this day"
          invert
        />
      ) : null}
    </>
  );
}

/**
 * Center column of the main app body.
 */
export function CenterPanel() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { currentDay, calendar, selectedEvent, setCurrentDay, setSelectedEvent, setCalendar } =
    useMainStore();
  // Name defaults are filled in only until both params are first present in the
  // URL. Doing it on every change would refill the Settings inputs as soon as the
  // user empties them.
  const hasNameParamsRef = useRef(false);

  useEffect(() => {
    if (calendar === null) {
      return;
    }

    const dayParam = searchParams.get('day') ?? DEFAULT_DAY;
    const isNameParamMissing =
      !searchParams.has(SettingsParams.mainCharName) ||
      !searchParams.has(SettingsParams.mainCharSurname);
    // Don't lock this in on the first run: setSearchParams's updater can get a
    // stale `prev` when the effect re-runs before navigation lands, which would
    // overwrite the defaults. Keep applying them until they show up in the URL.
    if (!isNameParamMissing) {
      hasNameParamsRef.current = true;
    }
    const shouldApplyNameDefaults = !hasNameParamsRef.current && isNameParamMissing;

    if (!searchParams.has('day') || shouldApplyNameDefaults) {
      setSearchParams(
        (prev) => {
          if (!prev.has('day')) {
            prev.set('day', DEFAULT_DAY);
          }

          if (shouldApplyNameDefaults) {
            if (!prev.has(SettingsParams.mainCharName)) {
              prev.set(SettingsParams.mainCharName, DEFAULT_MAIN_CHAR_NAME_PARAM);
            }

            if (!prev.has(SettingsParams.mainCharSurname)) {
              prev.set(SettingsParams.mainCharSurname, DEFAULT_MAIN_CHAR_SURNAME_PARAM);
            }
          }

          return prev;
        },
        { replace: true }
      );
    }

    if (currentDay === null || !currentDay?.date.isSame(dayjs(dayParam), 'day')) {
      try {
        const { currentDay: day } = calendar.getDay(dayjs(dayParam));
        setCurrentDay(day);
      } catch {
        setCurrentDay(undefined);
      }
    }
  }, [calendar, currentDay, searchParams, setSearchParams, setCurrentDay]);

  if (currentDay === null) {
    return (
      <section
        aria-label="Center panel"
        className="min-h-0 min-w-0 flex-[2] overflow-y-auto border-slate-200 p-4 dark:border-slate-800"
      />
    );
  }

  if (currentDay === undefined) {
    return (
      <section
        aria-label="Center panel"
        className="min-h-0 min-w-0 flex-[2] overflow-y-auto border-slate-200 p-4 dark:border-slate-800"
      >
        <div className="text-center text-sm font-semibold text-slate-900 dark:text-slate-50">
          Date not found
        </div>
      </section>
    );
  }

  let previousDate: Dayjs | undefined;
  let nextDate: Dayjs | undefined;

  if (calendar !== null) {
    try {
      const { previousDayIndex, nextDayIndex } = calendar.getDay(currentDay.date);
      previousDate = calendar.days[previousDayIndex]?.date;
      nextDate = calendar.days[nextDayIndex]?.date;
    } catch {
      previousDate = undefined;
      nextDate = undefined;
    }
  }

  const onClearHandler = (event: BaseEvent) => {
    const newEvent = eventFactory(SpecialEventsNames.Empty, {
      time: event.time,
      skipCheck: false,
      isChangeable: true,
    });
    const nextCalendar = calendar!.replaceEvent(currentDay.date, event.time, newEvent);
    const { currentDay: nextDay } = nextCalendar.getDay(currentDay.date);
    setCalendar(nextCalendar);
    setCurrentDay(nextDay);
    setSelectedEvent(null);
  };

  const onRomanticHandler = (event: SocialLinkEventBase) => {
    const constructor = event.constructor as typeof SocialLinkEventBase;
    const nextCalendar = calendar!.updateSocialLinkIsRomantic(constructor.name, !event.isRomantic);
    const { currentDay: nextDay } = nextCalendar.getDay(currentDay.date);
    setCalendar(nextCalendar);
    setCurrentDay(nextDay);
  };

  return (
    <section
      aria-label="Center panel"
      className="min-h-0 min-w-0 flex-[2] overflow-y-auto border-slate-200 p-4 dark:border-slate-800"
    >
      {/* -top-4/-mt-4 cancel the section's p-4 so the header sits flush with the top
          edge and nothing scrolls into view above it. z-30 keeps it over the Card
          badges (z-10) and clear button (z-20), which share this stacking context. */}
      <header
        aria-label="Day navigation"
        className="sticky -top-4 z-30 -mx-4 -mt-4 mb-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2 border-b border-slate-200 bg-slate-100 px-4 py-2 dark:border-slate-800 dark:bg-slate-950"
      >
        <div className="flex justify-start">
          <DateStepButton date={previousDate} direction={DateStepDirections.left} />
        </div>
        <div className="flex items-center justify-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-slate-50">
          <span>{currentDay.date.format('MMMM D, dddd')}</span>
          <SpecialDayIcons day={currentDay} />
        </div>
        <div className="flex justify-end">
          <DateStepButton date={nextDate} direction={DateStepDirections.right} />
        </div>
      </header>

      {calendar !== null ? (
        <ul className="flex flex-col gap-4">
          {currentDay.events.map((event, index) => {
            const props = calendar.getIsAvailableProps(currentDay.date, event.time);
            const node = event.render(props);
            const isRomanticAvailable =
              event instanceof SocialLinkEventBase &&
              (event.constructor as typeof SocialLinkEventBase).isRomanticAvailable;
            const content =
              event.isChangeable && isValidElement(node)
                ? cloneElement(node as ReactElement<CardProps>, {
                    onClick: () =>
                      setSelectedEvent(
                        selectedEvent?.getName() === event.getName() &&
                          selectedEvent.time === event.time
                          ? null
                          : event
                      ),
                    isSelected:
                      selectedEvent?.getName() === event.getName() &&
                      selectedEvent.time === event.time,
                    onClear: () => onClearHandler(event),
                    ...(isRomanticAvailable
                      ? {
                          isRomantic: (event as SocialLinkEventBase).isRomantic,
                          isRomanticAction: () => onRomanticHandler(event as SocialLinkEventBase),
                        }
                      : {}),
                  })
                : node;

            return <li key={`${event.time}-${index}`}>{content}</li>;
          })}
        </ul>
      ) : null}
    </section>
  );
}
